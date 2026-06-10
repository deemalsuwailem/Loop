import { getProfileData, getUserRole } from './global-state';

export interface Event {
  id: string;
  title: string;
  category: string;
  organizer: string;
  organizerId: string;
  date: string;
  dateRaw: string;
  time: string;
  endTime: string;
  location: string;
  building: string;
  capacity: number;
  registered: number;
  description: string;
  approvalStatus: 'Approved' | 'Pending' | 'Rejected';
  rejectionReason?: string;
  tags: string[];
  fundingGoal?: number;
  fundingReceived?: number;
  imageUrl?: string;
}

export interface Organizer {
  id: string;
  name: string;
  description: string;
  email: string;
  twitter?: string;
  linkedin?: string;
  followersCount: number;
  eventCount: number;
}

export interface AppNotification {
  id: string;
  type: 'reminder' | 'update' | 'registration';
  title: string;
  message: string;
  time: string;
  unread: boolean;
}

export interface Update {
  id: string;
  organizerId: string;
  organizerName: string;
  date: string;
  content: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  displayName: string;
  universityId: string;
  email: string;
  role: 'STUDENT' | 'ORGANIZER' | 'EXTERNAL_ORGANIZER' | 'ADMIN';
  college: string;
}

// ─── Buildings ───────────────────────────────────────────────────────────────
export const BUILDINGS = [
  {
    id: 'A11',
    name: 'Building A11 – CCSIT',
    color: '#745296',
    coordinates: { latitude: 26.3948879, longitude: 50.1957014 },
  },
  {
    id: 'B3',
    name: 'Building B3 – Engineering',
    color: '#527196',
    coordinates: { latitude: 26.3959382, longitude: 50.1976795 },
  },
  {
    id: 'Auditorium',
    name: 'Main Auditorium',
    color: '#529671',
    coordinates: { latitude: 26.3941957, longitude: 50.1884775 },
  },
  {
    id: 'Library',
    name: 'Library – Central',
    color: '#965252',
    coordinates: { latitude: 26.3938744, longitude: 50.190058 },
  },
  {
    id: 'Business',
    name: 'Business School (A7)',
    color: '#967152',
    coordinates: { latitude: 26.3923844, longitude: 50.1938601 },
  },
];

// ─── Organizers ──────────────────────────────────────────────────────────────

export const ORGANIZERS: Organizer[] = [
  {
    id: 'org-001',
    name: 'CCSIT',
    description:
      'College of Computer Science and Information Technology at IAU. We organize tech events, hackathons, workshops, and seminars to foster innovation and practical learning among students.',
    email: 'ccsit@iau.edu.sa',
    twitter: 'https://x.com/CCSIT_IAU',
    linkedin: 'https://linkedin.com/school/iau',
    followersCount: 234,
    eventCount: 12,
  },
  {
    id: 'org-002',
    name: 'Engineering Faculty',
    description:
      'The Engineering Faculty at IAU organizing technical events, design competitions, and workshops to develop practical engineering skills.',
    email: 'engineering@iau.edu.sa',
    linkedin: 'https://linkedin.com/school/iau-engineering',
    followersCount: 189,
    eventCount: 8,
  },
  {
    id: 'org-003',
    name: 'Business School',
    description:
      'The Business School at IAU promoting entrepreneurship, finance, and business education through events, pitch competitions, and networking sessions.',
    email: 'business@iau.edu.sa',
    twitter: 'https://x.com/IAU_Business',
    followersCount: 156,
    eventCount: 6,
  },
];

// ─── Events ───────────────────────────────────────────────────────────────────

export const EVENTS: Event[] = [
  {
    id: 'evt-001',
    title: 'Hackathon',
    category: 'Computer',
    organizer: 'CCSIT',
    organizerId: 'org-001',
    date: 'May 12, 2026',
    dateRaw: '2026-05-12',
    time: '09:00 AM',
    endTime: '12:00 PM',
    location: 'Building A11, CCSIT',
    building: 'Building A11',
    capacity: 50,
    registered: 20,
    description:
      "Join us for an exciting 3-hour hackathon where students team up to build innovative tech solutions. Whether you're a beginner or experienced, this is your chance to learn, collaborate, and showcase your skills. Prizes will be awarded to the top three teams. Laptops are required, and all necessary software will be provided on-site.",
    approvalStatus: 'Approved',
    tags: ['Open to All', 'Team Event'],
    fundingGoal: 5000,
    fundingReceived: 2500,
  },
  {
    id: 'evt-002',
    title: 'AI Workshop',
    category: 'Technology',
    organizer: 'CCSIT',
    organizerId: 'org-001',
    date: 'May 13, 2026',
    dateRaw: '2026-05-13',
    time: '10:00 AM',
    endTime: '01:00 PM',
    location: 'Hall B, CCSIT',
    building: 'Hall B',
    capacity: 30,
    registered: 15,
    description:
      'Explore the fundamentals of Artificial Intelligence and Machine Learning in this hands-on workshop. Learn about neural networks, data processing, and how to build your first AI model using Python and TensorFlow.',
    approvalStatus: 'Approved',
    tags: ['Workshop', 'IAU Internal'],
    fundingGoal: 3000,
    fundingReceived: 1200,
  },
  {
    id: 'evt-003',
    title: 'Cyber Security Seminar',
    category: 'Computer',
    organizer: 'CCSIT',
    organizerId: 'org-001',
    date: 'May 14, 2026',
    dateRaw: '2026-05-14',
    time: '09:00 AM',
    endTime: '11:00 AM',
    location: 'Auditorium, Building C',
    building: 'Auditorium',
    capacity: 100,
    registered: 35,
    description:
      'A deep dive into the latest cybersecurity threats and defense strategies. Industry professionals will present real-world case studies, covering topics from ethical hacking to network security best practices.',
    approvalStatus: 'Approved',
    tags: ['Seminar', 'Open to All'],
    fundingGoal: 8000,
    fundingReceived: 5000,
  },
  {
    id: 'evt-004',
    title: 'Engineering Design Expo',
    category: 'Engineering',
    organizer: 'Engineering Faculty',
    organizerId: 'org-002',
    date: 'May 15, 2026',
    dateRaw: '2026-05-15',
    time: '10:00 AM',
    endTime: '04:00 PM',
    location: 'Engineering Building, Main Hall',
    building: 'Engineering Building',
    capacity: 200,
    registered: 80,
    description:
      'Annual showcase of senior engineering projects. Teams present their capstone designs to faculty judges, industry representatives, and fellow students. Prizes for top innovations.',
    approvalStatus: 'Rejected',
    rejectionReason: 'The project description is too vague. Please provide a more detailed breakdown of the event schedule and student requirements.',
    tags: ['Exhibition', 'IAU Internal'],
  },
  {
    id: 'evt-005',
    title: 'Startup Pitch Competition',
    category: 'Business',
    organizer: 'Business School',
    organizerId: 'org-003',
    date: 'May 16, 2026',
    dateRaw: '2026-05-16',
    time: '01:00 PM',
    endTime: '05:00 PM',
    location: 'Business School, Conference Room A',
    building: 'Business School',
    capacity: 60,
    registered: 24,
    description:
      'Present your startup idea to a panel of investors and experienced entrepreneurs. Get mentorship, feedback, and a chance to win seed funding. Open to all IAU students and external participants.',
    approvalStatus: 'Pending',
    tags: ['Competition', 'Open to All'],
  },
  {
    id: 'evt-006',
    title: 'Health & Wellness Fair',
    category: 'Health',
    organizer: 'CCSIT',
    organizerId: 'org-001',
    date: 'May 3, 2026',
    dateRaw: '2026-05-03',
    time: '09:00 AM',
    endTime: '03:00 PM',
    location: 'Campus Main Square',
    building: 'Main Square',
    capacity: 300,
    registered: 0,
    description:
      'A day of wellness activities including fitness demos, nutritional consultations, mental health talks, and health screenings. Free for all campus community members.',
    approvalStatus: 'Rejected',
    rejectionReason: 'Event clashes with the University Annual Convocation. Please reschedule to a later date.',
    tags: ['Fair', 'Open to All'],
  },
  {
    id: 'evt-007',
    title: 'Design Sprint Workshop',
    category: 'Art',
    organizer: 'Business School',
    organizerId: 'org-003',
    date: 'April 28, 2026',
    dateRaw: '2026-04-28',
    time: '09:00 AM',
    endTime: '05:00 PM',
    location: 'Creative Hub, Building D',
    building: 'Creative Hub',
    capacity: 25,
    registered: 10,
    description:
      'A full-day design sprint using the Google Design Sprint methodology. Teams will tackle a real-world problem and produce a tested prototype in one day.',
    approvalStatus: 'Rejected',
    rejectionReason: 'The proposed location is currently undergoing maintenance during the requested dates. Please choose an alternative venue.',
    tags: ['Workshop', 'Team Event'],
  },
];

// ─── Notifications ────────────────────────────────────────────────────────────

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-001',
    type: 'reminder',
    title: 'Event Reminder',
    message: 'Hackathon starts in 30 minutes. Head to Building A11.',
    time: '8:30 AM',
    unread: true,
  },
  {
    id: 'notif-002',
    type: 'update',
    title: 'New Update from CCSIT',
    message: 'Registration for the Hackathon is now open! Limited to 50 participants.',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'notif-003',
    type: 'registration',
    title: 'Registration Confirmed',
    message: 'You have successfully registered for the AI Workshop on March 22.',
    time: 'Yesterday',
    unread: false,
  },
  {
    id: 'notif-004',
    type: 'reminder',
    title: 'Event Tomorrow',
    message: 'Cyber Security Seminar is scheduled for tomorrow at 09:00 in the Auditorium.',
    time: 'Mar 4',
    unread: false,
  },
  {
    id: 'notif-005',
    type: 'update',
    title: 'New Event Posted',
    message: 'Engineering Faculty posted a new event: Engineering Design Expo on April 10.',
    time: 'Mar 2',
    unread: false,
  },
];

// ─── Updates ──────────────────────────────────────────────────────────────────

export const UPDATES: Update[] = [
  {
    id: 'upd-001',
    organizerId: 'org-001',
    organizerName: 'CCSIT',
    date: '10/03/2026',
    content:
      'Registration for the Hackathon is now open! Limited to 50 participants. Register through the app before slots run out.',
  },
  {
    id: 'upd-002',
    organizerId: 'org-001',
    organizerName: 'CCSIT',
    date: '08/03/2026',
    content:
      'The slides from our last AI Workshop are now available in the resources section. Check them out!',
  },
  {
    id: 'upd-003',
    organizerId: 'org-002',
    organizerName: 'Engineering Faculty',
    date: '05/03/2026',
    content:
      'Reminder: Project submissions for the Engineering Design Expo are due by April 1. Submit your abstracts via the faculty portal.',
  },
  {
    id: 'upd-004',
    organizerId: 'org-003',
    organizerName: 'Business School',
    date: '01/03/2026',
    content:
      'Calling all entrepreneurs! The Startup Pitch Competition is now accepting applications. Limited to 20 teams. Apply now!',
  },
];

// ─── Demo Users ───────────────────────────────────────────────────────────────

export const DEMO_USERS: UserProfile[] = [
  {
    id: 'usr-001',
    fullName: 'Jane Doe',
    displayName: 'Jane',
    universityId: 'U2200001111',
    email: '2200001111@iau.edu.sa',
    role: 'STUDENT',
    college: 'CCSIT',
  },
  {
    id: 'usr-002',
    fullName: 'John Smith',
    displayName: 'John',
    universityId: 'N/A',
    email: 'jsmith@iau.edu.sa',
    role: 'ORGANIZER',
    college: 'CCSIT',
  },
  {
    id: 'usr-003',
    fullName: 'External Corp',
    displayName: 'External',
    universityId: 'N/A',
    email: 'sponsor@gmail.com',
    role: 'EXTERNAL_ORGANIZER',
    college: 'N/A',
  },
  {
    id: 'admin-001',
    fullName: 'IAU Administrator',
    displayName: 'Admin',
    universityId: 'ADMIN-001',
    email: 'admin@iau.edu.sa',
    role: 'ADMIN',
    college: 'Administration',
  },
];

// ─── Default registered/saved event IDs (demo data) ─────────────────────────

export const DEFAULT_REGISTERED_IDS = ['evt-001', 'evt-002', 'evt-003', 'evt-004', 'evt-005'];
export const DEFAULT_SAVED_IDS = ['evt-001', 'evt-004'];

// ─── Helper functions ─────────────────────────────────────────────────────────

export const getEventById = (id: string): Event | undefined =>
  EVENTS.find((e) => e.id === id);

export const getOrganizerById = (id: string): Organizer | undefined => {
  const found = ORGANIZERS.find((o) => o.id === id);
  if (found) return found;

  const role = getUserRole();
  const isOrganizer = role === 'ORGANIZER' || role === 'EXTERNAL_ORGANIZER';
  if (isOrganizer) {
    const profile = getProfileData();
    return {
      id: id || 'dynamic-org',
      name: profile.displayName || 'Campus Organizer',
      description: profile.description || 'Loop Campus Wellness & Fitness Organizer',
      email: profile.email || 'organizer@iau.edu.sa',
      followersCount: 0,
      eventCount: 0,
    };
  }
  return undefined;
};

export const getEventsByOrganizer = (organizerId: string): Event[] =>
  EVENTS.filter((e) => e.organizerId === organizerId);

export const getUpdatesByOrganizer = (organizerId: string): Update[] =>
  UPDATES.filter((u) => u.organizerId === organizerId);

export const getApprovedEvents = (): Event[] =>
  EVENTS.filter((e) => e.approvalStatus === 'Approved');

export const getPendingEvents = (): Event[] =>
  EVENTS.filter((e) => e.approvalStatus === 'Pending');

export const getEventsByCategory = (category: string): Event[] =>
  EVENTS.filter((e) => e.category === category && e.approvalStatus === 'Approved');

export const getAdminStats = () => ({
  pendingEvents: EVENTS.filter((e) => e.approvalStatus === 'Pending').length,
  totalEvents: EVENTS.length,
  totalOrganizers: ORGANIZERS.length,
  totalUsers: 1240, // Simulated total for demo
  totalCapacity: EVENTS.reduce((sum, e) => sum + e.capacity, 0),
});
