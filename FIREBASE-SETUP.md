# Noor-e-Ain Madani Academy — Firebase setup

This package is a Firebase integration starter, not a live connected database yet. Your Firebase Web App configuration has now been added to `firebase-config.js`. The Firebase project and web app must still be enabled/configured in the Firebase Console. I cannot create/own the project or accept your Google password from chat.

## 1. Create your Firebase project
1. Open https://console.firebase.google.com/ and sign in with your Google account.
2. Click **Add project**, name it `noor-e-ain-madani-academy`.
3. Google Analytics can be disabled for this first setup if you prefer.
4. In Project Overview, click the Web `</>` icon, register app name `Noor-e-Ain Website`.
5. Your supplied Web App config is already saved in `firebase-config.js`. Do not share service-account private keys.

## 2. Enable Firebase services
1. Authentication → Get started → Sign-in method → enable **Email/Password**.
2. Firestore Database → Create database → choose production mode and a region close to your students (for example Mumbai if available).
3. Storage → Get started → choose the same region where possible.
4. In Firestore Rules, paste `firestore.rules`; in Storage Rules, paste `storage.rules`.

## 3. Create the first admin securely
1. Authentication → Users → Add user. Enter your own admin email and a strong password.
2. Copy that user's **UID**.
3. Firestore → create collection `admins`, document ID exactly equal to that UID; add field `role` (string) = `admin`.
4. Do not create public admin registration. Only trusted project owner should add admin records.

## 4. Important security / production note
The included rules are a starter. Public student creation plus a client-generated counter is not sufficiently abuse-proof for a public admissions site. Before public launch, move roll-number allocation and registration validation to a Firebase Cloud Function (Admin SDK), add App Check / rate limiting, validate phone and age, and implement a student identity verification flow. Never expose private service-account keys in browser code.

## 5. Hosting
For a simple static deployment, use Firebase Hosting:
- Install Node.js, then run `npm install -g firebase-tools`
- Run `firebase login`
- In this folder run `firebase init hosting`, choose the existing project, set public directory to `.`, configure as a single-page app = No.
- Run `firebase deploy --only hosting`

## Current integration status
- `firebase.js` provides modular Firebase Auth, Firestore, and Storage functions for student registration, roll allocation, course/settings/banner CRUD, and fee records.
- The existing `index.html` is preserved as the current UI prototype. Its old browser-localStorage UI is not yet fully rewired to these Firebase functions. Do not use it to collect real student data until the UI wiring and server-side roll-number function are completed.
- UPI deep links are not payment verification. Use a payment gateway (e.g. Razorpay) with server-side webhook verification before marking a payment paid.


## Required steps before publishing this updated version

1. In Firebase Console, enable **Authentication → Email/Password** and create an admin user under Authentication → Users. Use that email/password in the website Admin Login. Do not use the old demo credentials.
2. Create **Firestore Database** in production mode, then open Rules and publish the contents of `firestore.rules` from this package.
3. In Authentication → Settings → Authorized domains, ensure your GitHub Pages domain (for example `sanau1585.github.io`) is listed.
4. Upload the contents of this folder to the GitHub Pages repository root (the `index.html`, `firebase.js`, `firebase-config.js`, `firebase-bridge.js`, `firestore.rules`, and `assets` folder must be together).
5. Registration writes a student document directly to Firestore and generates a unique roll number from the Firestore document ID. Registration does not open UPI automatically. Payment is optional and starts only when the student chooses the Pay Fee button. Admin can update payment status after login.

**Important:** Firestore Rules in this starter allow any authenticated Firebase user to act as an admin. Before collecting real student information, restrict admin access to your own admin account (for example, with a custom claim or an explicit allowlist). Public student lookup and Firebase Storage banner uploads are not part of this registration fix yet. UPI deep links do not verify payment automatically; check the UTR/payment in your bank or UPI app before marking Paid.
