# Growth Quest

A family app for a child's daily routine, rewards and growth: routines earn stars (double when done without a reminder), growth activities earn XP, plus a maths sprint, a chess thinking card, calm-down steps, three jars (spend, save, give) and the research behind each feature.

It is a progressive web app: open it in Safari on iPhone or iPad, tap **Share → Add to Home Screen**, and it runs full screen and offline. With Firebase set up, every device signed in to the same family account stays in sync.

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
