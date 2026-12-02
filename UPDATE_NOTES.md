# EcoCircle — Patiala directory update

## Added
- 7 local recycler contacts transcribed from the two supplied recycler screenshots.
- 30 home-service contacts across plumbing, electrical work, carpentry, painting, AC repair and pest control.
- Home services at `/services` and `/explore/workers`, linked in the main navigation and Explore.
- Waste recyclers at `/explore/recyclers`, `/recycle` and `/explore/nearby`.
- Name, specialty and locality search; category filters; empty state and reset controls.
- Click-to-call, Google Maps directions and the supplied IPCA website link.
- Responsive, light UI with bundled photos (no external image dependency at runtime).
- Existing registered recyclers and worker accounts remain visible alongside local contacts when the API is available. Registered recycler profiles retain their existing pickup flow.

## Run
Use Node.js 24 or later. In this folder:

```powershell
npm install --include=dev
Copy-Item .env.example .env
# Set your existing MongoDB URI and admin credentials in .env.
npm run build
npm start
```

See README.md and RENDER_DEPLOY.md for the existing MongoDB and Render setup. No new environment variables are needed. This ZIP includes the rebuilt dist and compiled API. Never commit your .env credentials.

## Updating contact details
Edit `client/data/localDirectory.js`, then run `npm run build` and restart or redeploy. These supplied public-directory entries ship with the application; they are not registered user accounts and do not require database seeding. They are available even when the API cannot be reached. No live database has been changed.

## Listing accuracy
Contact details reproduce the user-supplied screenshots. They have not been independently verified. Missing telephone numbers are explicitly shown as unavailable. No ratings, opening status, verified badges or availability promises have been invented. References to registration or 24/7 services describe the supplied listing only. Category photographs are illustrative and do not depict or endorse the named businesses. Local contacts use direct calls/directions, not the registered-business pickup workflow.

## Image sources
Bundled category photos from images.unsplash.com (downloaded for this project):
- Home care / pest control: photo-1581578731548-c64695cc6952
- Recycling bins: photo-1532996122724-e3c354a0b15b
- Carpentry tools: photo-1504148455328-c376907d081c
- Painting: photo-1562259949-e8e7689d7828
- Plumbing: photo-1607472586893-edb57bdc0e39
- Electrical maintenance: photo-1621905251189-08b45d6a269e
- Repair work: photo-1581092921461-eab62e97a780

The complete original application and MongoDB backend are included. No deployment has been performed.

## Validation
Production build and existing MongoDB/source smoke tests pass. Contact-data checks confirm 7 recyclers, 30 service providers, five providers per service category, and correctly formatted supplied phone numbers. Browser interaction/layout checks could not run because the available Chromium executable was incomplete and its download was blocked. Live MongoDB integration was not tested without deployment credentials.
