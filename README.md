# MediLife

**Your Health, Organized. Your Care, Connected.**

MediLife is a healthcare management platform for medical records, appointments, documents, medication follow-ups and clinic administration.

## Structure

- `index.html`, `css/`, `js/` — static frontend
- `server/` — Express API, MongoDB models and authentication
- `scripts/build-frontend.js` — creates the Render static build in `dist/`
- `render.yaml` — optional Render Blueprint for both services

## Security and access

- `mednourbensalem3@gmail.com` is the only administrator. The API enforces this on every request.
- `ADMIN_EMAIL` sets the primary administrator. If it is unset, the API uses the address above.
- A new public registration always creates an inactive patient. It gets no token.
- Only the primary administrator can list users, create accounts, change a role, or activate/deactivate an account.
- The administrator cannot create another admin, change the primary admin role, or deactivate the primary admin.
- Existing admin accounts with another email are demoted to patient at startup.
- Login tokens are checked against the live MongoDB user on every request. A role change or deactivation applies immediately.
- Passwords are hashed with bcrypt. API responses never include the password hash.
- Login and registration are rate-limited. CORS allows only the origins in `CORS_ORIGINS`.
- Clinical screens still use sample records in browser storage; account access and user management use the API and Atlas.

## Local run

Frontend:

```bash
python3 -m http.server 3000
```

Backend:

```bash
cd server
npm ci
cp .env.example .env
# Fill .env with local values. Never commit it.
npm start
```

Open `http://localhost:3000`. The frontend uses the same origin by default. To use another API locally, set `window.MEDILIFE_API_URL` in `js/config.js`.

## Render environment variables

### Backend web service (root directory: `server`)

| Name | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | At least 32 random characters; keep it secret |
| `JWT_EXPIRES_IN` | `8h` |
| `ADMIN_EMAIL` | `mednourbensalem3@gmail.com` |
| `ADMIN_PASSWORD` | Strong temporary password. Used only if the admin account does not exist yet. Remove it after the first successful start. |
| `ADMIN_NAME` | Optional display name for a new admin account |
| `CORS_ORIGINS` | The exact frontend origin, for example `https://medilife-web.onrender.com`. Separate several origins with commas. No trailing slash. |
| `TRUST_PROXY` | `1` (Render terminates TLS in front of the service) |
| `PORT` | Set by Render. Do not set it manually. |

Build command: `npm ci`
Start command: `npm start`
Health check path: `/api/health`

### Frontend static site

| Name | Value |
| --- | --- |
| `MEDILIFE_API_URL` | Backend origin, for example `https://medilife-api.onrender.com`. Do not add `/api`. |

Build command: `node scripts/build-frontend.js`
Publish directory: `dist`

The build writes the API URL into `dist/js/config.js`. It does not copy `server/`.

## Deploy steps

1. Deploy the backend from the `server` directory.
2. Add every backend variable in the table. Set `CORS_ORIGINS` after you know the frontend URL.
3. Wait for `/api/health` to return `{"status":"OK"}`.
4. Create a Render Static Site from the repository root with the frontend build command and `dist` publish directory.
5. Set `MEDILIFE_API_URL` to the backend origin, then deploy the frontend.
6. Set `CORS_ORIGINS` on the backend to the frontend origin and redeploy if Render asks.
7. Sign in as `mednourbensalem3@gmail.com`. Open **Users & roles** to approve registrations and change access.
8. Remove `ADMIN_PASSWORD` from Render after the admin account exists.

If you cannot sign in to an existing admin account, run this once from a trusted machine with the Atlas URI and `ADMIN_PASSWORD` set:

```bash
cd server
node scripts/setAdminPassword.js
```

It changes only the password of `ADMIN_EMAIL`. It never prints the password. Remove `ADMIN_PASSWORD` from the environment afterwards.

`render.yaml` can create both services. If the backend is already deployed, keep that service and set the variables manually instead of applying a second backend.

## MongoDB Atlas

- Use the existing free Atlas cluster and database `medilife`.
- Add the Render egress addresses to **Network Access**. If your Render plan has no fixed outbound IP, allow `0.0.0.0/0` only as a temporary testing rule and keep a strong database password.
- Back up the database before the first secured deployment.
