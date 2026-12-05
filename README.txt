NOOR-E-AIN MADANI ACADEMY — RESPONSIVE WEBSITE DEMO

Open index.html in a modern browser. Public website and admin dashboard are on the same page.
Admin demo login: username admin | password Noor@12345

Included:
- Responsive layout for mobile, tablet and desktop
- Automatic horizontal image slider
- Multiple banner image upload in admin (IndexedDB)
- Course cards with editable fees and click-to-register
- Ladies-only eligibility declaration
- Online/offline student registration
- Unique NMA-YYYY-0001 roll numbers
- Student portal lookup by roll number and registered mobile
- Downloadable registration receipt
- UPI intent payment button
- Admin admission/payment status management
- CSV export of student list

IMPORTANT PRODUCTION LIMITATIONS:
This is a front-end prototype. Student records and settings are stored in the current browser localStorage; banner images use IndexedDB. They do not sync across devices or different visitors, and clearing browser data may remove them. Demo admin credentials are visible in source and are not secure.
UPI intent only opens a UPI app; it cannot verify payment automatically. Admin must verify UTR against the bank/UPI account before marking payment Paid.
For public launch, connect a secure backend/database, server-side admin authentication, shared file storage, and a payment gateway with server-side verification/webhooks. Configure actual fees, UPI ID, contact number, offline address and class timings before launch.
