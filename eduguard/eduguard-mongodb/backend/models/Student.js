const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  // Website fields
  name:            { type: String, required: true, trim: true },
  email:           { type: String, trim: true, lowercase: true },
  school:          { type: String, default: 'Main Campus' },
  department:      { type: String, default: 'General' },
  enrollment_date: { type: Date, default: Date.now },
  grade_level:     { type: Number, min: 1, max: 12 },

  // ML model input fields
  age:                     { type: Number },
  gpa_current:             { type: Number, min: 0, max: 4 },
  gpa_history:             { type: Number, min: 0, max: 4 },
  attendance_rate:         { type: Number, min: 0, max: 100 },
  enrollment_gap_months:   { type: Number, default: 0 },
  credits_completed:       { type: Number, default: 0 },
  academic_warning_count:  { type: Number, default: 0 },
  advisor_meeting_count:   { type: Number, default: 0 },
  dropout_duration:        { type: Number, default: 0 },
  gender_Male:             { type: Number, default: 0 },
  gender_Other:            { type: Number, default: 0 },
  gpa_mean:                { type: Number },
  gpa_std:                 { type: Number },
  gpa_trend:               { type: Number },
  attendance_mean:         { type: Number },
  attendance_std:          { type: Number },
  attendance_trend:        { type: Number },

  // ML model output — this is what your model writes
  // 0 = No risk (Low)
  // 1 = Medium risk
  // 2 = High risk
  dropout:              { type: Number, enum: [0, 1, 2], default: 0 },
  dropout_predicted_at: { type: Date, default: Date.now },

}, { timestamps: true });

studentSchema.index({ school: 1 });
studentSchema.index({ dropout: 1 });
studentSchema.index({ name: 'text' });

module.exports = mongoose.model('Student', studentSchema);