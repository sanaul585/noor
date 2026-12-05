Noor-e-Ain Madani Academy — Firebase-connected registration update

Files: index.html, firebase.js, firebase-config.js, firebase-bridge.js, firestore.rules, storage.rules, assets/.

See FIREBASE-SETUP.md before deployment. Enable Firebase Email/Password Authentication, create an admin user, create Firestore, publish firestore.rules, and upload all files/folders together to the GitHub Pages site root.

Registration is saved to Firestore without requiring payment. It records registration date, generates a unique roll number, and marks payment Unpaid. UPI is optional and is opened only by the Pay Fee button.
