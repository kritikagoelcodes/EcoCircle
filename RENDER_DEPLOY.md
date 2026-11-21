# EcoCircle Free Deployment — Render + MongoDB Atlas

## 1. MongoDB Atlas
Create a Free cluster, then create a database user.
Under Network Access, allow connections from Render. For a simple demo, `0.0.0.0/0` works; use a strong database password.
Copy the Node.js driver connection string from Atlas.

Example shape only:
`mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

If the password contains characters such as `@`, `:`, `/`, `?`, or `#`, URL-encode it before putting it in the URI.

## 2. Replace the GitHub project
Upload/commit this folder to the existing `EcoCircle` repository.
Do not add `.env`.

## 3. Render settings
Build Command:
`npm install --include=dev && npm run build`

Start Command:
`npm start`

Health Check Path:
`/api/health`

No persistent disk is needed.

## 4. Render Environment Variables
Add:
`NODE_ENV=production`
`MONGODB_URI=<Atlas URI>`
`MONGODB_DB=ecocircle`
`ADMIN_EMAIL=<your chosen admin email>`
`ADMIN_PASSWORD=<your 12+ character admin password>`

Delete the old `DATA_DIR` variable if it still exists.

After the first successful deploy, copy the Render HTTPS URL and add:
`APP_URL=https://YOUR-ECOCIRCLE-SERVICE.onrender.com`
Then redeploy once.

## 5. Verify
Open:
`https://YOUR-ECOCIRCLE-SERVICE.onrender.com/api/health`

Expected JSON includes:
`"success": true`
and
`"database": "mongodb-connected"`

Then test signup, login, admin login, recycler verification, pickup creation, a post with an uploaded image, product creation, cart, and order cancellation.
