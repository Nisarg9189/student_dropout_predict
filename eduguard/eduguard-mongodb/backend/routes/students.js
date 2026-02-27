const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { authenticate, authorize } = require('../middleware/auth');


router.use(authenticate);

// GET /api/students
router.get('/', async (req, res) => {
  try {
    const { search, risk, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (risk && risk !== 'all') {
      const riskMap = { low: 0, medium: 1, high: 2 };
      if (riskMap[risk] !== undefined) filter.dropout = riskMap[risk];
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { school: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [students, total] = await Promise.all([
      Student.find(filter).sort({ dropout: -1, createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Student.countDocuments(filter),
    ]);

    res.json({
      students,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch students.' });
  }
});

// GET /api/students/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [total, high, medium, low, gpaAvg, attendanceAvg, recentHighRisk, warningDist, scatterData] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ dropout: 2 }),
      Student.countDocuments({ dropout: 1 }),
      Student.countDocuments({ dropout: 0 }),
      Student.aggregate([{ $group: { _id: null, avg: { $avg: '$gpa_current' } } }]),
      Student.aggregate([{ $group: { _id: null, avg: { $avg: '$attendance_rate' } } }]),
      Student.find({ dropout: 2 }).sort('-createdAt').limit(6)
        .select('name school dropout attendance_rate gpa_current academic_warning_count'),
      Student.aggregate([
        { $group: { _id: '$academic_warning_count', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $limit: 8 },
      ]),
      Student.find({}).select('name attendance_rate gpa_current dropout').limit(120),
    ]);

    res.json({
      counts: { total, high, medium, low },
      averages: {
        gpa: gpaAvg[0]?.avg?.toFixed(2) || '0.00',
        attendance: attendanceAvg[0]?.avg?.toFixed(1) || '0.0',
      },
      recentHighRisk,
      warningDist,
      scatterData,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch dashboard data.' });
  }
});

// GET /api/students/analytics/feature-stats
router.get('/analytics/feature-stats', async (req, res) => {
  try {
    const stats = await Student.aggregate([
      {
        $group: {
          _id: '$dropout',
          count: { $sum: 1 },
          avgGpa: { $avg: '$gpa_current' },
          avgAttendance: { $avg: '$attendance_rate' },
          avgCredits: { $avg: '$credits_completed' },
          avgWarnings: { $avg: '$academic_warning_count' },
          avgAdvisorMeetings: { $avg: '$advisor_meeting_count' },
          avgGpaTrend: { $avg: '$gpa_trend' },
          avgAttendanceTrend: { $avg: '$attendance_trend' },
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch feature stats.' });
  }
});

// GET /api/students/:id
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch student.' });
  }
});

// POST /api/students
router.post('/', authorize('admin', 'teacher'), async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/students/:id
router.put('/:id', authorize('admin', 'teacher'), async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    res.json(student);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/students/:id/dropout — called by your ML model
router.patch('/:id/dropout', authorize('admin'), async (req, res) => {
  try {
    const { dropout } = req.body;
    if (![0, 1, 2].includes(dropout)) {
      return res.status(400).json({ error: 'dropout must be 0, 1, or 2.' });
    }
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { dropout, dropout_predicted_at: new Date() },
      { new: true }
    );
    if (!student) return res.status(404).json({ error: 'Student not found.' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update dropout.' });
  }
});

// DELETE /api/students/:id
router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete student.' });
  }
});

module.exports = router;