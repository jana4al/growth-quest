# Growth Quest

A family app for a child's daily routine, rewards and growth: a short daily list, stars for routines once a parent approves the tick (+1 if done without a reminder), levels based on all stars ever earned (about a year to the top), plus a math lab with fifteen games, US 2nd grade skills and a short daily mission, stories, general knowledge with one small topic a day, calm-down steps, three jars (spend, save, give) and the research behind each feature.

Open it in Safari on iPhone or iPad, tap **Share → Add to Home Screen**. It runs full screen and offline.

## Parent and child
Without sync it works on one device, with a parent PIN for child mode.

With sync, a parent signs in with email and password, adds each child, and gets a 6-digit code (works once, for 10 minutes). The child's device enters the code and shows only the child's view. The database lets a child's device tick and ask; stars from notes, rewards approval, schedule and settings need the parent. A parent can disconnect a device at any time.

## Set up sync (once)
1. Create a project at supabase.com.
2. SQL Editor: paste all of `supabase/setup.sql` and Run.
3. Authentication → URL Configuration: set Site URL to the app's address.
4. Authentication → sign-in settings: turn on **Allow anonymous sign-ins** (used by the child codes).
5. Put the Project URL and publishable key into `config.js`. Never the secret key.

## Files
- `index.html`, `app.js`: the screens
- `logic.js`: default schedule and the rules that turn events into stars and levels
- `store.js`: saving, sync, sign-in and child codes
- `lab.js`, `maths.js`, `grade2.js`: the math lab (a friend he names, fifteen games, 38 skills of US 2nd grade, a daily mission, the parent report) and the questions and answers behind it
- `read.js`, `stories.js`: the Stories page (one new story a day, four questions, a report for parents) and the 38 stories
- `world.js`, `topics.js`: My World, general knowledge (one new topic a day in six areas, old facts asked again after 3, 7 and 30 days, cards that turn gold, a report for parents) and the 30 topics
- `cheer.js`: opening a note from a parent, praise (envelope, confetti, stars, the proud wall) or a plain message (calm, no stars), and his answer back
- `setup.js`: the questions for a new child, and the first plan made from the answers
- `words.js`: he, she or they, and what the child calls the grown-ups
- `privacy.html`: what the app saves, in plain words
- `mic.js`: speak a note instead of typing it (uses the browser's own voice typing, with the keyboard mic as backup)
- `supabase/setup.sql`: tables and access rules
- `vendor/supabase.js`: supabase-js 2.121.0, bundled
- `sw.js`, `manifest.webmanifest`, `icons/`: install and offline support
