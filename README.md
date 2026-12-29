# YN TECH New Year 2027

## Firebase setup (project yn-tech-portfolio)
1. Project settings > Your apps > Web. Copy apiKey and appId into `firebase.js`.
2. Build > Firestore Database > Create database (production mode). Paste `firestore.rules` into Rules and Publish.
   If this project already has Firestore rules, merge these blocks instead of replacing them.
3. Authentication > Sign-in method > enable Email/Password. Users > Add user (your admin).
4. Copy that user's UID. In Firestore create collection `admins`, document ID = the UID, any field (e.g. role: "admin").
5. Open `/admin.html`, sign in, add social links and three videos, then Save.

## Deploy on Vercel
Push these files to GitHub, then Vercel > Add New > Project > import > Framework "Other" > Deploy.
Add the Vercel domain under Authentication > Settings > Authorized domains.

## Test before sharing
Submit once (success), then again with the same username, then with the same contact (both rejected).
Test locally with `npx serve` (opening index.html as a file will not work).

## Good to know
- Follow and watch ticks are self-declared. Check winners manually.
- The countdown uses the visitor's device clock against midnight IST.
- Consider enabling Firebase App Check to reduce bot entries.
- To delete an entry, remove both its `registrations` and `contacts` documents.
