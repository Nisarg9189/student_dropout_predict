require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student');
const User = require('./models/User');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/eduguard';

const firstNames = ['Aarav','Arjun','Ravi','Vikram','Karan','Rohan','Priya','Sneha','Anjali','Meera','Divya','Pooja','Sana','Aisha','Thomas','Sarah','Emily','David','Rahul','Nisha','Siddharth','Aditya','Kavya','Ananya','Zara','Omar','Fatima','Riya','Kiran','Neha'];
const lastNames = ['Sharma','Patel','Kumar','Singh','Reddy','Mehta','Joshi','Iyer','Gupta','Nair','Khan','Ahmed','Verma','Mishra','Rao','Bhat','Arora','Chopra','Kapoor','Bose'];
const schools = ['Greenwood High', 'Sunrise Academy', 'Heritage School'];
const departments = ['Science', 'Commerce', 'Arts', 'Engineering', 'Mathematics'];

function rName() {
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

function rFloat(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function generateStudent(dropoutLevel) {
  const isHigh = dropoutLevel === 2;
  const isMed  = dropoutLevel === 1;

  const gpa_current  = isHigh ? rFloat(1.0, 2.2) : isMed ? rFloat(2.0, 2.9) : rFloat(2.8, 4.0);
  const gpa_history  = isHigh ? rFloat(1.2, 2.4) : isMed ? rFloat(2.1, 3.0) : rFloat(2.9, 4.0);
  const gpa_mean     = parseFloat(((gpa_current + gpa_history) / 2).toFixed(2));
  const gpa_std      = rFloat(0.1, isHigh ? 0.8 : 0.3);
  const gpa_trend    = isHigh ? rFloat(-0.5, 0.0) : isMed ? rFloat(-0.2, 0.1) : rFloat(0.0, 0.3);

  const attendance_rate  = isHigh ? rFloat(40, 68) : isMed ? rFloat(65, 80) : rFloat(78, 100);
  const attendance_mean  = parseFloat(Math.max(0, Math.min(100, attendance_rate + rFloat(-5, 5))).toFixed(2));
  const attendance_std   = rFloat(2, isHigh ? 15 : 8);
  const attendance_trend = isHigh ? rFloat(-10, 0) : isMed ? rFloat(-5, 3) : rFloat(-2, 5);

  const academic_warning_count = isHigh ? Math.floor(rFloat(2, 7)) : isMed ? Math.floor(rFloat(1, 3)) : 0;
  const advisor_meeting_count  = isHigh ? Math.floor(rFloat(0, 2)) : isMed ? Math.floor(rFloat(1, 4)) : Math.floor(rFloat(2, 8));
  const credits_completed      = isHigh ? Math.floor(rFloat(10, 45)) : isMed ? Math.floor(rFloat(30, 70)) : Math.floor(rFloat(50, 120));
  const enrollment_gap_months  = isHigh ? Math.floor(rFloat(3, 18)) : isMed ? Math.floor(rFloat(0, 6)) : 0;
  const dropout_duration       = isHigh ? Math.floor(rFloat(1, 12)) : 0;
  const age                    = Math.floor(rFloat(16, 24));
  const isMale  = Math.random() > 0.5;
  const isOther = !isMale && Math.random() > 0.85;
  const name    = rName();

  return {
    name,
    email: `${name.toLowerCase().replace(/ /g, '.')}${Math.floor(Math.random()*99)}@student.edu`,
    school: schools[Math.floor(Math.random() * schools.length)],
    department: departments[Math.floor(Math.random() * departments.length)],
    grade_level: Math.floor(rFloat(9, 12)),
    enrollment_date: new Date(Date.now() - Math.random() * 3 * 365 * 24 * 60 * 60 * 1000),
    age,
    gpa_current,
    gpa_history,
    gpa_mean,
    gpa_std,
    gpa_trend,
    attendance_rate,
    attendance_mean,
    attendance_std,
    attendance_trend,
    enrollment_gap_months,
    credits_completed,
    academic_warning_count,
    advisor_meeting_count,
    dropout_duration,
    gender_Male:  isMale ? 1 : 0,
    gender_Other: isOther ? 1 : 0,
    dropout: dropoutLevel,
    dropout_predicted_at: new Date(),
  };
}

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB\n🌱 Seeding...\n');

    await Student.deleteMany({});
    await User.deleteMany({});
    console.log('✅ Cleared existing data');

    const hash = await bcrypt.hash('password123', 12);
    await User.insertMany([
      { name: 'Dr. Kavitha Rao',  email: 'admin@eduguard.ai',       password_hash: hash, role: 'admin',     school: 'Greenwood High', avatar: 'KR' },
      { name: 'Mr. Suresh Iyer',  email: 'teacher@school.edu',      password_hash: hash, role: 'teacher',   school: 'Greenwood High', avatar: 'SI' },
      { name: 'Ms. Priti Joshi',  email: 'counselor@school.edu',    password_hash: hash, role: 'counselor', school: 'Sunrise Academy', avatar: 'PJ' },
    ]);
    console.log('✅ Created 3 users');

    const students = [];
    for (let i = 0; i < 450; i++) students.push(generateStudent(0));
    for (let i = 0; i < 188; i++) students.push(generateStudent(1));
    for (let i = 0; i < 112; i++) students.push(generateStudent(2));
    students.sort(() => Math.random() - 0.5);

    await Student.insertMany(students);
    console.log(`✅ Created 750 students`);
    console.log(`   dropout=0 (Low):    450`);
    console.log(`   dropout=1 (Medium): 188`);
    console.log(`   dropout=2 (High):   112`);

    console.log('\n🔐 Login credentials:');
    console.log('   admin@eduguard.ai      / password123');
    console.log('   teacher@school.edu     / password123');
    console.log('   counselor@school.edu   / password123\n');

    await mongoose.disconnect();
    console.log('✅ Done!\n');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();