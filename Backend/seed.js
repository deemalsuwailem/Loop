/**
 * Seed script — populates MongoDB with all demo data from store/data.ts
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose     = require('mongoose');
const bcrypt       = require('bcryptjs');
const connectDB    = require('./src/config/db');
const User         = require('./src/models/User');
const Event        = require('./src/models/Event');
const Organizer    = require('./src/models/Organizer');
const Update       = require('./src/models/Update');
const Notification = require('./src/models/Notification');

// ─── Demo data mirrored from store/data.ts ────────────────────────────────────

const DEMO_USERS = [
  { firstName: 'Jane',     lastName: 'Doe',           displayName: 'Jane',     email: '2200001111@iau.edu.sa', role: 'STUDENT',           universityId: '2200001111', organization: 'CCSIT' },
  { firstName: 'John',     lastName: 'Smith',         displayName: 'John',     email: 'jsmith@iau.edu.sa',     role: 'ORGANIZER',         universityId: 'N/A',        organization: 'CCSIT' },
  { firstName: 'External', lastName: 'Corp',          displayName: 'External', email: 'sponsor@gmail.com',      role: 'EXTERNAL_ORGANIZER',universityId: 'N/A',        organization: 'N/A'   },
  { firstName: 'IAU',      lastName: 'Administrator', displayName: 'Admin',   email: 'admin@iau.edu.sa',       role: 'ADMIN',             universityId: 'ADMIN-001',  organization: 'Administration' },
];

const DEMO_ORGANIZERS = [
  { legacyId: 'org-001', name: 'CCSIT',             description: 'College of Computer Science and Information Technology at IAU.', email: 'ccsit@iau.edu.sa',       twitter: 'https://x.com/CCSIT_IAU',       linkedin: 'https://linkedin.com/school/iau',             followersCount: 234, eventCount: 12 },
  { legacyId: 'org-002', name: 'Engineering Faculty',description: 'The Engineering Faculty at IAU organizing technical events.',   email: 'engineering@iau.edu.sa',  twitter: null,                            linkedin: 'https://linkedin.com/school/iau-engineering', followersCount: 189, eventCount: 8  },
  { legacyId: 'org-003', name: 'Business School',   description: 'The Business School at IAU promoting entrepreneurship.',        email: 'business@iau.edu.sa',    twitter: 'https://x.com/IAU_Business',    linkedin: null,                                         followersCount: 156, eventCount: 6  },
];

// Organizer name → legacyId map for event seeding
const ORG_MAP = { 'CCSIT': 'org-001', 'Engineering Faculty': 'org-002', 'Business School': 'org-003' };

const DEMO_EVENTS = [
  { title: 'Hackathon',              category: 'Computer',    organizer: 'CCSIT',             date: 'May 12, 2026',   dateRaw: '2026-05-12', time: '09:00 AM', endTime: '12:00 PM', location: 'Building A11, CCSIT',             building: 'Building A11', capacity: 50,  registered: 20, description: 'Join us for an exciting 3-hour hackathon where students team up to build innovative tech solutions.', approvalStatus: 'Approved', tags: ['Open to All', 'Team Event'], fundingGoal: 5000, fundingReceived: 2500 },
  { title: 'AI Workshop',            category: 'Technology',  organizer: 'CCSIT',             date: 'May 13, 2026',   dateRaw: '2026-05-13', time: '10:00 AM', endTime: '01:00 PM', location: 'Hall B, CCSIT',                   building: 'Hall B',       capacity: 30,  registered: 15, description: 'Explore the fundamentals of AI and ML in this hands-on workshop.', approvalStatus: 'Approved', tags: ['Workshop', 'IAU Internal'], fundingGoal: 3000, fundingReceived: 1200 },
  { title: 'Cyber Security Seminar', category: 'Computer',    organizer: 'CCSIT',             date: 'May 14, 2026',   dateRaw: '2026-05-14', time: '09:00 AM', endTime: '11:00 AM', location: 'Auditorium, Building C',          building: 'Auditorium',   capacity: 100, registered: 35, description: 'A deep dive into cybersecurity threats and defense strategies.', approvalStatus: 'Approved', tags: ['Seminar', 'Open to All'], fundingGoal: 8000, fundingReceived: 5000 },
  { title: 'Engineering Design Expo',category: 'Engineering', organizer: 'Engineering Faculty',date: 'May 15, 2026',   dateRaw: '2026-05-15', time: '10:00 AM', endTime: '04:00 PM', location: 'Engineering Building, Main Hall', building: 'Engineering Building', capacity: 200, registered: 80, description: 'Annual showcase of senior engineering projects.', approvalStatus: 'Rejected', rejectionReason: 'The project description is too vague.', tags: ['Exhibition', 'IAU Internal'] },
  { title: 'Startup Pitch Competition',category: 'Business',  organizer: 'Business School',   date: 'May 16, 2026',   dateRaw: '2026-05-16', time: '01:00 PM', endTime: '05:00 PM', location: 'Business School, Conference Room A', building: 'Business School', capacity: 60, registered: 24, description: 'Present your startup idea to a panel of investors.', approvalStatus: 'Pending', tags: ['Competition', 'Open to All'] },
  { title: 'Health & Wellness Fair', category: 'Health',      organizer: 'CCSIT',             date: 'May 3, 2026',    dateRaw: '2026-05-03', time: '09:00 AM', endTime: '03:00 PM', location: 'Campus Main Square',              building: 'Main Square',  capacity: 300, registered: 0,  description: 'A day of wellness activities.', approvalStatus: 'Rejected', rejectionReason: 'Event clashes with University Annual Convocation.', tags: ['Fair', 'Open to All'] },
  { title: 'Design Sprint Workshop', category: 'Art',         organizer: 'Business School',   date: 'April 28, 2026', dateRaw: '2026-04-28', time: '09:00 AM', endTime: '05:00 PM', location: 'Creative Hub, Building D',        building: 'Creative Hub', capacity: 25,  registered: 10, description: 'A full-day design sprint using Google Design Sprint methodology.', approvalStatus: 'Rejected', rejectionReason: 'The proposed location is undergoing maintenance.', tags: ['Workshop', 'Team Event'] },
];

const DEMO_UPDATES = [
  { legacyOrgId: 'org-001', organizerName: 'CCSIT',             date: '10/03/2026', content: 'Registration for the Hackathon is now open! Limited to 50 participants.' },
  { legacyOrgId: 'org-001', organizerName: 'CCSIT',             date: '08/03/2026', content: 'The slides from our last AI Workshop are now available in the resources section.' },
  { legacyOrgId: 'org-002', organizerName: 'Engineering Faculty',date: '05/03/2026', content: 'Reminder: Project submissions for the Engineering Design Expo are due by April 1.' },
  { legacyOrgId: 'org-003', organizerName: 'Business School',   date: '01/03/2026', content: 'Calling all entrepreneurs! The Startup Pitch Competition is now accepting applications.' },
];

// ─── Seed ────────────────────────────────────────────────────────────────────

const seed = async () => {
  await connectDB();

  // Clear existing
  await Promise.all([
    User.deleteMany(), Event.deleteMany(), Organizer.deleteMany(),
    Update.deleteMany(), Notification.deleteMany(),
  ]);
  console.log('🗑  Cleared existing collections');

  // Seed users (hash passwords)
  const hashedPw = await bcrypt.hash('Password123!', 10);
  const users = await User.insertMany(
    DEMO_USERS.map((u) => ({ ...u, password: hashedPw }))
  );
  console.log(`👤 Seeded ${users.length} users`);

  // Map user by role for linking
  const userByEmail = {};
  users.forEach((u) => { userByEmail[u.email] = u; });

  const organizerUser   = userByEmail['jsmith@iau.edu.sa'];
  const externalOrgUser = userByEmail['sponsor@gmail.com'];

  // Seed organizers (link first 2 demo organizers to user accounts)
  const organizers = await Organizer.insertMany(
    DEMO_ORGANIZERS.map((o, i) => ({
      ...o,
      userId: i === 0 ? organizerUser._id : i === 2 ? externalOrgUser._id : null,
    }))
  );
  console.log(`🏢 Seeded ${organizers.length} organizers`);

  // Build legacyId → Organizer._id map
  const orgByLegacy = {};
  organizers.forEach((o) => { orgByLegacy[o.legacyId] = o; });

  // Seed events — link organizer userId
  const events = await Event.insertMany(
    DEMO_EVENTS.map((e) => {
      const legacyId = ORG_MAP[e.organizer];
      const org = orgByLegacy[legacyId];
      return {
        ...e,
        organizerName: e.organizer,
        organizer: org?.userId || null,
      };
    })
  );
  console.log(`📅 Seeded ${events.length} events`);

  // Link student to first 5 events (registered) and first 2 (saved)
  const student = userByEmail['2200001111@iau.edu.sa'];
  student.registeredEvents = events.slice(0, 5).map((e) => e._id);
  student.savedEvents      = events.slice(0, 2).map((e) => e._id);
  await student.save();

  // Seed updates — link to organizer userId
  await Update.insertMany(
    DEMO_UPDATES.map((u) => ({
      organizerName: u.organizerName,
      organizerId:   orgByLegacy[u.legacyOrgId]?.userId || null,
      content:       u.content,
      date:          u.date,
    }))
  );
  console.log(`📢 Seeded ${DEMO_UPDATES.length} updates`);

  // Seed sample notifications for the student
  await Notification.insertMany([
    { userId: student._id, type: 'reminder',     title: 'Event Reminder',          message: 'Hackathon starts in 30 minutes. Head to Building A11.', time: '8:30 AM',    unread: true  },
    { userId: student._id, type: 'update',        title: 'New Update from CCSIT',   message: 'Registration for the Hackathon is now open!',           time: '2 hours ago',unread: true  },
    { userId: student._id, type: 'registration',  title: 'Registration Confirmed',  message: 'You have successfully registered for the AI Workshop.',  time: 'Yesterday',  unread: false },
    { userId: student._id, type: 'reminder',      title: 'Event Tomorrow',          message: 'Cyber Security Seminar tomorrow at 09:00 in the Auditorium.', time: 'Mar 4', unread: false },
    { userId: student._id, type: 'update',        title: 'New Event Posted',        message: 'Engineering Faculty posted: Engineering Design Expo.',   time: 'Mar 2',      unread: false },
  ]);
  console.log('🔔 Seeded notifications');

  console.log('\n✅ Seed complete!');
  console.log('──────────────────────────────────────');
  console.log('Demo login credentials (all use Password123!):');
  console.log('  STUDENT:           2200001111@iau.edu.sa');
  console.log('  ORGANIZER:         jsmith@iau.edu.sa');
  console.log('  EXTERNAL_ORG:      sponsor@gmail.com');
  console.log('  ADMIN:             admin@iau.edu.sa');
  console.log('──────────────────────────────────────');

  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
