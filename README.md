# EcoCircle — MongoDB Atlas edition

This edition keeps the existing EcoCircle React UI and Node API, but replaces the local SQLite database and local upload folder with MongoDB Atlas. Accounts, sessions, posts, recyclers, pickups, products, carts, orders, challenges, admin data and uploaded images are persistent even when the Render Free web service restarts.

## What is connected
- React frontend and Node backend are served by one Render Web Service.
- MongoDB Atlas stores application data.
- MongoDB GridFS stores uploaded JPG/PNG/WebP/GIF images (up to 5 MB each).
- Email/password authentication uses HttpOnly cookie sessions stored in MongoDB.
- The initial admin is seeded from ADMIN_EMAIL and ADMIN_PASSWORD.

## Local setup
1. Install Node.js 24+.
2. Copy `.env.example` to `.env`.
3. Create a MongoDB Atlas cluster and paste the connection string into `MONGODB_URI`.
4. Set a strong `ADMIN_PASSWORD` (12+ characters).
5. Run:
   `npm install`
   `npm run build`
   `npm start`
6. Open http://localhost:5001.

## Environment variables
- `MONGODB_URI` — required MongoDB Atlas connection string.
- `MONGODB_DB` — database name; defaults to `ecocircle`.
- `ADMIN_EMAIL` — initial administrator email.
- `ADMIN_PASSWORD` — initial administrator password, minimum 12 characters.
- `NODE_ENV` — set to `production` on Render.
- `APP_URL` — exact Render service HTTPS URL after the first deploy.
- `PORT` — supplied automatically by Render.

The admin settings create the admin only if that email does not already exist. Changing ADMIN_PASSWORD later does not reset an existing admin password.

## Render Free deployment
Use one Web Service. No persistent disk and no `DATA_DIR` are required.

- Runtime: Node
- Branch: main
- Root Directory: blank
- Build Command: `npm install --include=dev && npm run build`
- Start Command: `npm start`
- Health Check Path: `/api/health`

Set these Environment Variables before deploying:
- `NODE_ENV=production`
- `MONGODB_URI=<your Atlas connection string>`
- `MONGODB_DB=ecocircle`
- `ADMIN_EMAIL=<your admin email>`
- `ADMIN_PASSWORD=<12+ character password>`

After Render creates the service URL, add:
- `APP_URL=https://YOUR-SERVICE.onrender.com`

Then redeploy once.

## MongoDB Atlas checklist
1. Create a free Atlas project/cluster.
2. Create a database user with a strong password.
3. Network Access: allow your Render service to connect. For a simple demo deployment, Atlas can allow `0.0.0.0/0`; keep the database username/password strong and never commit the URI.
4. Click Connect → Drivers → Node.js and copy the `mongodb+srv://...` connection string.
5. Replace the password placeholder and put the full URI only in `.env` locally and Render Environment Variables in production.

## Main flows retained
- Sign up/login/logout, cookie sessions, profile editing and role controls.
- Recycler registration, admin verification, pickup requests and status progression.
- Community posts, uploaded images, likes and comments.
- Marketplace products, stock, cart and orders with cancellation stock restoration.
- Challenges, workers and environmental-impact summaries.
- Admin users, recycler verification, pickup/post/product moderation and dashboard statistics.

## Important security notes
- Never commit `.env` or your Atlas connection string.
- Normal sign-up cannot create an admin account.
- Admin role changes are server-side protected.
- Uploaded image bytes are stored in MongoDB GridFS rather than Render's temporary filesystem.
