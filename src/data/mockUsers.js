// Preset options shown in profile setup and the Browse filter. The actual
// 14 demo profiles that used to live in this file have moved to
// database/seed.sql, loaded straight into Postgres — the app no longer
// carries its own parallel copy of seed data.

export const CATEGORIES = [
  'Cook',
  'Tutor',
  'Driver',
  'Electrician',
  'Plumber',
  'Babysitter',
  'Beautician',
  'Yoga Instructor',
  'Housekeeping',
  'Carpenter',
]

export const LANGUAGES = ['English', 'Hindi', 'Telugu', 'Urdu', 'Tamil']
