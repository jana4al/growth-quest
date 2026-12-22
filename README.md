# Growth Quest

A family app for a child's daily routine, rewards and growth: a short daily list, stars for routines (+1 when a parent confirms it was done without a reminder), levels based on good days (about a year to the top), plus a maths sprint, a chess thinking card, calm-down steps, three jars (spend, save, give) and the research behind each feature.

It is a progressive web app: open it in Safari on iPhone or iPad, tap **Share → Add to Home Screen**, and it runs full screen and offline. With Firebase set up, every device signed in to the same family account stays in sync.

## Parent and child mode
Set a parent PIN in Parent settings to turn on child mode. In child mode the child can tick today's tasks, use maths, chess, feelings and goals, ask for rewards and claim "I did it myself" (a parent confirms). Reward requests and save-jar withdrawals wait for a parent's approval (stars are held meanwhile). Settings, bonuses, other days and the give jar need parent mode. Parent mode locks again when the app is closed or after 5 minutes idle, unless the device is marked as a parent's device.

## Set up sync (once)
1. In the [Firebase console](https://console.firebase.google.com) create a project.
2. Authentication → Sign-in method → enable **Email/Password**.
3. Firestore Database → Create database (production mode). In **Rules**, paste `firestore.rules` and publish.
4. Project settings → Your apps → Web → register an app and copy its `firebaseConfig` into `config.js`.

Without a config the app still works, saving on the device only.

## Files
- `index.html`, `app.js`: the app
- `store.js`: saving and sync (Firebase Auth + Firestore with offline cache)
- `vendor/firebase.js`: Firebase JS SDK 11.10.0, bundled
- `sw.js`, `manifest.webmanifest`, `icons/`: install and offline support
