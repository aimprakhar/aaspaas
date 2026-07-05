-- ============================================================================
-- Aaspaas seed data: the 14 demo profiles + sample posts/groups/banners
-- ----------------------------------------------------------------------------
-- Run this AFTER schema.sql. Safe to re-run (ON CONFLICT DO NOTHING).
-- These profiles are marked is_seed = true and have no phone number, so they
-- can never log in — they exist purely so Browse/Groups/the feed aren't empty.
-- ============================================================================

insert into profiles (id, name, category, gender, diet_cooked, languages, bio, rating, verified, price, avatar_photo, gallery, lat, lng, onboarded, is_seed)
values
  ('00000000-0000-0000-0000-000000000001', 'Ravi Kumar', 'Cook', 'Male', 'Veg', ARRAY['English','Hindi','Telugu'], 'Home-style South Indian and North Indian vegetarian cooking, 8 years experience with families in Banjara Hills.', 4.8, true, '₹400/day', 'https://picsum.photos/seed/u1-face/300/300', ARRAY['https://picsum.photos/seed/u1-a/500/500','https://picsum.photos/seed/u1-b/500/500'], 17.4156, 78.4347, true, true),
  ('00000000-0000-0000-0000-000000000002', 'Sunita Reddy', 'Cook', 'Female', 'Both', ARRAY['Telugu','Hindi'], 'Multi-cuisine cook, comfortable with both veg and non-veg. Available mornings.', 4.6, true, '₹350/day', 'https://picsum.photos/seed/u2-face/300/300', ARRAY['https://picsum.photos/seed/u2-a/500/500','https://picsum.photos/seed/u2-b/500/500'], 17.4483, 78.3915, true, true),
  ('00000000-0000-0000-0000-000000000003', 'Mohammed Imran', 'Cook', 'Male', 'Non-Veg', ARRAY['English','Urdu','Hindi'], 'Specialist in Hyderabadi biryani and Mughlai cuisine. Trained in a 5-star kitchen.', 4.9, true, '₹500/day', 'https://picsum.photos/seed/u3-face/300/300', ARRAY['https://picsum.photos/seed/u3-a/500/500','https://picsum.photos/seed/u3-b/500/500'], 17.4399, 78.4983, true, true),
  ('00000000-0000-0000-0000-000000000004', 'Anjali Sharma', 'Tutor', 'Female', null, ARRAY['English','Hindi'], 'Maths and Science tutor for classes 6–10, CBSE and ICSE boards.', 4.7, false, '₹600/session', 'https://picsum.photos/seed/u4-face/300/300', ARRAY['https://picsum.photos/seed/u4-a/500/500','https://picsum.photos/seed/u4-b/500/500'], 17.4400, 78.3489, true, true),
  ('00000000-0000-0000-0000-000000000005', 'Rajesh Naidu', 'Driver', 'Male', null, ARRAY['English','Telugu'], 'Full-time personal driver, 12 years experience, own commercial license.', 4.5, true, '₹18,000/month', 'https://picsum.photos/seed/u5-face/300/300', ARRAY['https://picsum.photos/seed/u5-a/500/500','https://picsum.photos/seed/u5-b/500/500'], 17.4849, 78.4138, true, true),
  ('00000000-0000-0000-0000-000000000006', 'Priya Menon', 'Cook', 'Female', 'Veg', ARRAY['English','Tamil','Hindi'], 'Pure vegetarian, Jain-friendly cooking. No onion-garlic on request.', 4.9, true, '₹450/day', 'https://picsum.photos/seed/u6-face/300/300', ARRAY['https://picsum.photos/seed/u6-a/500/500','https://picsum.photos/seed/u6-b/500/500'], 17.4030, 78.4830, true, true),
  ('00000000-0000-0000-0000-000000000007', 'Suresh Yadav', 'Electrician', 'Male', null, ARRAY['Hindi','Telugu'], 'Wiring, fittings, and appliance repair. Same-day service.', 4.4, true, '₹300/visit', 'https://picsum.photos/seed/u7-face/300/300', ARRAY['https://picsum.photos/seed/u7-a/500/500','https://picsum.photos/seed/u7-b/500/500'], 17.3687, 78.5247, true, true),
  ('00000000-0000-0000-0000-000000000008', 'Fatima Khan', 'Babysitter', 'Female', null, ARRAY['English','Urdu','Hindi'], 'Certified in early childhood care, 6 years with infants and toddlers.', 4.8, true, '₹15,000/month', 'https://picsum.photos/seed/u8-face/300/300', ARRAY['https://picsum.photos/seed/u8-a/500/500','https://picsum.photos/seed/u8-b/500/500'], 17.4610, 78.3600, true, true),
  ('00000000-0000-0000-0000-000000000009', 'Vikram Singh', 'Cook', 'Male', 'Veg', ARRAY['English','Hindi'], 'North Indian vegetarian thali specialist, previously cooked for a corporate canteen.', 4.3, false, '₹380/day', 'https://picsum.photos/seed/u9-face/300/300', ARRAY['https://picsum.photos/seed/u9-a/500/500','https://picsum.photos/seed/u9-b/500/500'], 17.4374, 78.4487, true, true),
  ('00000000-0000-0000-0000-000000000010', 'Lakshmi Devi', 'Housekeeping', 'Female', null, ARRAY['Telugu','Hindi'], 'Full-house cleaning and laundry, own transport.', 4.6, true, '₹250/visit', 'https://picsum.photos/seed/u10-face/300/300', ARRAY['https://picsum.photos/seed/u10-a/500/500','https://picsum.photos/seed/u10-b/500/500'], 17.3460, 78.5530, true, true),
  ('00000000-0000-0000-0000-000000000011', 'Arjun Rao', 'Yoga Instructor', 'Male', null, ARRAY['English','Telugu','Hindi'], 'Certified Hatha and Vinyasa instructor, home sessions available.', 4.9, true, '₹500/session', 'https://picsum.photos/seed/u11-face/300/300', ARRAY['https://picsum.photos/seed/u11-a/500/500','https://picsum.photos/seed/u11-b/500/500'], 17.4966, 78.3591, true, true),
  ('00000000-0000-0000-0000-000000000012', 'Kavya Iyer', 'Beautician', 'Female', null, ARRAY['English','Tamil','Hindi'], 'Home salon services — haircuts, facials, bridal packages.', 4.7, true, '₹800/visit', 'https://picsum.photos/seed/u12-face/300/300', ARRAY['https://picsum.photos/seed/u12-a/500/500','https://picsum.photos/seed/u12-b/500/500'], 17.4064, 78.5590, true, true),
  ('00000000-0000-0000-0000-000000000013', 'Manoj Pillai', 'Carpenter', 'Male', null, ARRAY['English','Hindi'], 'Custom furniture, repairs, and modular kitchen fittings.', 4.5, false, '₹450/day', 'https://picsum.photos/seed/u13-face/300/300', ARRAY['https://picsum.photos/seed/u13-a/500/500','https://picsum.photos/seed/u13-b/500/500'], 17.4326, 78.4071, true, true),
  ('00000000-0000-0000-0000-000000000014', 'Deepak Chowdary', 'Cook', 'Male', 'Veg', ARRAY['English','Telugu'], 'Andhra-style vegetarian cooking, spice level adjusted to taste.', 4.6, true, '₹370/day', 'https://picsum.photos/seed/u14-face/300/300', ARRAY['https://picsum.photos/seed/u14-a/500/500','https://picsum.photos/seed/u14-b/500/500'], 17.4400, 78.4650, true, true)
on conflict (id) do nothing;

insert into groups (id, name, description, tags, cover_seed, owner_id, created_at)
values
  ('10000000-0000-0000-0000-000000000001', 'Hyderabad Home Cooks', 'A circle for home cooks and food-lovers around the city to swap recipes, tips, and the occasional potluck.', ARRAY['Cooking','Food','Meetups'], 'group-cooks', '00000000-0000-0000-0000-000000000003', now() - interval '20 days'),
  ('10000000-0000-0000-0000-000000000002', 'Early Risers Yoga', 'Weekend outdoor yoga sessions across Hyderabad parks. All levels, instructors and enthusiasts both welcome.', ARRAY['Yoga','Fitness','Outdoors'], 'group-yoga', '00000000-0000-0000-0000-000000000011', now() - interval '12 days'),
  ('10000000-0000-0000-0000-000000000003', 'Kids & Caregivers Kondapur', 'For nannies, babysitters and parents around Kondapur/Gachibowli to trade schedules, referrals and tips.', ARRAY['Childcare','Parenting','Local'], 'group-kids', '00000000-0000-0000-0000-000000000008', now() - interval '5 days')
on conflict (id) do nothing;

insert into group_members (group_id, user_id)
values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000006'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000009'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000014'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000008'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000010')
on conflict do nothing;

insert into posts (id, author_id, group_id, text, image, created_at)
values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', null, 'Did a trial thali for a family in Banjara Hills today — they asked for less oil and more millets. Always happy to adapt the menu!', 'https://picsum.photos/seed/post1/700/450', now() - interval '2 hours'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004', null, 'Two seats open for weekend Maths batches (class 9–10, CBSE). DM if interested.', null, now() - interval '5 hours'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000002', 'Sunday 7am session at KBR park — bring your own mat, first timers welcome.', 'https://picsum.photos/seed/post3/700/450', now() - interval '20 hours'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000012', null, 'Booked out for bridal season till mid-month, taking waitlist requests for haircuts and facials.', null, now() - interval '30 hours'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'Sharing my dum biryani method at Saturday''s meetup — bring a dish if you want feedback.', 'https://picsum.photos/seed/post5/700/450', now() - interval '48 hours'),
  ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000008', null, 'Looking for other nannies/babysitters in Kondapur for a weekly meetup — swap notes and childcare tips.', null, now() - interval '60 hours')
on conflict (id) do nothing;

insert into post_likes (post_id, user_id)
values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000006'),
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000009'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000008'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000012'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000002'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000006'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000009'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000014'),
  ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000010')
on conflict do nothing;

insert into banners (title, subtitle, color, active)
values
  ('Welcome to Aaspaas', 'Find people nearby, by what they do and who they are.', '#0F4C4C', true),
  ('New: Groups are live', 'Start or join a circle around a shared interest near you.', '#C7842A', true),
  ('Verify your profile', 'Verified profiles get more callback requests.', '#8C3B2E', false);

-- ============================================================================
-- Done. See the README for creating your first admin account.
-- ============================================================================