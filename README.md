# Site Induction Desk (Firebase version)

Visitor QR -> language -> details -> unskippable induction -> selfie -> "request submitted".
Staff (Google sign-in) approve from `#admin`, then send the pass by WhatsApp (click-to-chat) or copy-message.

## Files
- `index.html` - the whole app
- `firebase-config.js` - YOUR Firebase web config and the staff email list (edit this)
- `firebase-shim.js` - connects the page to Firebase (no need to edit)
- `firestore.rules` - security rules (edit the staff emails, then publish)
- `firebase.json` - hosting settings
- `induction-sample.mp4` - placeholder video. Replace with `induction-en.mp4`, `induction-hi.mp4`, `induction-mr.mp4` and set the names in `CONFIG.videos` inside `index.html`.

## Setup (about 15 minutes)
1. console.firebase.google.com -> Add project.
2. Build -> Authentication -> Get started. Enable **Anonymous** (visitors) and **Google** (staff).
3. Build -> Firestore Database -> Create database (production mode, pick a region close to you, e.g. Mumbai `asia-south1`).
4. Firestore -> Rules: paste `firestore.rules` (with your staff emails) and Publish.
5. Project settings -> Your apps -> Web (`</>`) -> copy the config into `firebase-config.js`, and put the staff emails in `STAFF_EMAILS`.
6. Authentication -> Settings -> Authorized domains: add your Hosting domain (`yourproject.web.app` is added automatically).
7. Install and deploy:
   ```
   npm i -g firebase-tools
   firebase login
   firebase use --add        # choose your project
   firebase deploy --only hosting,firestore:rules
   ```
8. Open `https://yourproject.web.app/#admin`, sign in with a staff Google account, and use the Door QR panel to make the QR (it points at the page's own address).

## Known limits (trial)
- Selfies are stored in Firestore as small JPEGs (about 30-60 KB), so Firebase Storage and the paid Blaze plan are not needed for the trial.
- Induction time is recorded by the visitor's browser. A determined visitor could falsify it. Checking it on a server needs Cloud Functions (Blaze plan).
- Passes are not sent automatically. Staff use the WhatsApp button. Automatic sending needs Cloud Functions plus the WhatsApp Business API, an SMS service or an email service.
- Hindi and Marathi text was machine-written; have a native speaker review it.
- Visitor names, phone numbers and photos are personal data: use test data for the trial and get approval before real visitors. Decide how long to keep them.
- The security rules were written but not run against the Firebase emulator. Test them in the Firebase console Rules Playground (a visitor must NOT be able to write `approvals`).
