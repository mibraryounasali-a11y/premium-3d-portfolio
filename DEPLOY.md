# Going live — what you need

This portfolio is **not a static website**. The contact inbox, Manage panel and briefs need the Node.js server (`server.js`), so a plain static host (GitHub Pages, Netlify Drop for static files) will **not** work — the pages would load, but messages would not save.

What you need is a **Node.js host**: a place that runs `node server.js` all the time. You upload this whole folder, the host installs nothing extra (Node 18+ is enough; `node_modules/` is already included), and it starts the server with `npm start`.

## Option 1 — Render (easiest, free to start)

- What it is: a hosting service with a free plan for small Node.js apps.
- What you do: create a free account, connect your GitHub repo (or upload the folder), choose "Web Service", set the start command to `npm start`. Render gives you a public link like `your-portfolio.onrender.com`.
- What it needs: a GitHub account (to push this folder) or a direct upload; a free Render account.
- Note: on the free plan the site sleeps after a while of no visitors and takes about a minute to wake up on the first visit. The inbox and Manage still work once it is awake.
- Cost: free to start; paid plans exist if you want it always awake and a custom domain.

## Option 2 — Railway (simple, free trial credit)

- What it is: a hosting service that runs Node.js apps with very little setup.
- What you do: create an account, create a new project from your GitHub repo (or upload), Railway detects Node.js, set the start command to `npm start`. It gives you a public link.
- What it needs: a GitHub account and a Railway account; new accounts usually include some free trial credit.
- Cost: free trial credit, then pay-as-you-go (a small portfolio like this costs very little per month).

## Option 3 — A VPS (full control, cheapest long term)

- What it is: your own small virtual server, for example from Hostinger, DigitalOcean or Hetzner.
- What you do: rent the smallest server, install Node.js 18+, upload this folder, run `node server.js` with a process manager (PM2) so it stays running, and point your domain to the server.
- What it needs: a server (usually a few dollars a month), a domain name if you want your own address, and basic comfort with a terminal.
- Cost: usually $4–6 per month for the smallest server, plus the domain (about $10 a year).

## What to decide

1. Which option do you want — Render, Railway, or a VPS?
2. Do you have a domain name already, or should the site use the free link the host gives you (for example `your-portfolio.onrender.com`)?

Tell me your choice and I will prepare the exact steps (and, if you want, the files) for that host. Nothing is published yet — this zip is only for your local computer.

## Admin login and real email messages

- The site has an Admin button. On first use it asks you to create your admin password. After that, Inbox and Manage open only after login. On Render you can instead set the `ADMIN_PASSWORD` environment variable in the service settings.
- Contact form messages are saved in the inbox and emailed to mibraryounasali@gmail.com in real time. Email delivery uses the first route that works: Web3Forms (set the WEB3FORMS_KEY environment variable; free key from https://web3forms.com), then SMTP (set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS; for Gmail create a Google App Password), then FormSubmit as fallback (its first message needs a one-time activation click in the owner Gmail). Set WEB3FORMS_KEY on Render for the most reliable delivery.

## Payments: Bank Transfer, JazzCash, Easypaisa

- The Pay section creates a real payment order. Status updates in real time on the page: Pending, Paid, Failed, Under Review, or Awaiting Verification for bank transfers.
- Bank Transfer: add bank name, account title, account number and IBAN in Admin > Payment Settings. Clients pay with the order reference and press I Have Paid; verify the amount in your bank app, then Mark Paid in Admin > Payments.
- JazzCash: add Merchant ID, merchant password and integrity salt in Admin > Payment Settings. Keep Sandbox mode on for testing, switch it off for live payments. Orders become Paid only after JazzCash returns a verified secure hash with response code 000 and the exact order amount; a different amount goes to Under Review.
- Easypaisa: add Store ID and hash key in Admin > Payment Settings. Keep Sandbox mode on for testing. Confirm the signature format against your Easypaisa merchant sandbox docs during the first test payment.
- Merchant passwords and keys are stored server-side only and are never shown to visitors. Set them in the admin dashboard yourself; do not put them in the code or in GitHub.
- Set PUBLIC_URL to your live site URL so gateway return pages come back to the right address.

## Split deployment (frontend on Vercel, backend on Render)

1. Backend on Render: deploy this repo root as a Web Service (render.yaml included). Set env: ADMIN_PASSWORD (your admin password), WEB3FORMS_KEY (free key from web3forms.com for real email), PUBLIC_URL (the Vercel frontend URL after step 2). Note the Render URL, e.g. https://premium-3d-portfolio.onrender.com. Check https://<render-url>/api/health returns ok and version PORTFOLIO-v2.0.
2. Frontend on Vercel: import the same GitHub repo, set Root Directory to `frontend`, framework preset Other, no build command. Before deploying, edit frontend/config.js and set window.API_BASE to the Render URL from step 1, commit, then deploy. The Vercel URL is the public portfolio link.
3. After Vercel deploys, set PUBLIC_URL on Render to the Vercel URL (used for JazzCash/Easypaisa return links) and redeploy the backend.
4. Verify live: page loads, CV downloads, contact message arrives in Gmail (needs WEB3FORMS_KEY), Admin login works, JazzCash/NayaPay order reaches Awaiting Verification and admin marks Paid.
