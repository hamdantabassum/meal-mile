# MealMile

Links donors, volunteers and families in Karachi so good food is not thrown away.
Built at CodeStorm, Hack Day Karachi 2026 (Food and welfare track).

## What it does
- Donors post extra food with a pickup time and a "good until" time.
- Verified volunteers claim a pickup and track it: claimed, picked up, delivered.
- Families ask for food or medical help privately.
- A coordinator approves matches. Gemini suggests the best nearby request.

## Privacy
Family name, phone, address and details are stored separately and protected by
`firestore.rules`. A volunteer can read them only while delivering to that family.
Gemini receives only food, servings, time left, family size and distance.

## Run
    npm install
    npm run dev

`npm run demo` opens every page without signing in, with made-up data kept in the browser and
matching by distance only.

## Connect Firebase and Gemini
1. Create a Firebase project and add a Web app.
2. Enable Authentication (Google) and Firestore.
3. In AI Logic, choose "Gemini Developer API". If App Check is enforced, create a
   reCAPTCHA Enterprise key and register the debug token for local development.
4. Copy `.env.example` to `.env.local`, fill in the values, restart `npm run dev`.
5. Deploy: `npm run build`, then `npx firebase-tools deploy --project <project-id>`
6. Coordinator (the admin, who signs in at `/admin.html`): sign in, open "Donate food" once, then in the Firestore console set
   `users/<your uid>.role` to `coordinator`.

## Test
    npm test
