# Run it locally — nothing missing

This zip is the **exact same portfolio as the live hosted version** (Premium Futuristic 3D Developer Portfolio, v3): the same dark futuristic design, the same 3D cartoon avatar in the hero, both real photos in About, 27 skills in 6 categories, 8 services, empty Projects, timeline, Contact with email `mibraryounasali@gmail.com` and WhatsApp `03069789224`, backend inbox, Manage editing, and the 3D Virtual Office Assistant. Nothing was added or removed.

## What you need

- **Node.js 18 or newer only.** No Composer, no PHP, no database server, no internet needed after unzipping.
- `node_modules/` is already inside the zip, so no install step is needed. If it is ever missing, the start scripts run `npm install` for you (that one step needs internet).

## How to run (one click)

**Windows:** double-click `run.bat`
**Mac / Linux:** double-click `run.sh`, or in a terminal run `./run.sh`

Your browser opens at **http://localhost:3000**. Keep the window open while you use the site. Stop with Ctrl + C.

## Manual way (if the scripts do not work)

1. Unzip the folder.
2. Open a terminal in the project folder.
3. Run `node server.js` (run `npm install` first only if you see a "cannot find module 'express'" error).
4. Open http://localhost:3000

## Do NOT do this

- Do **not** open `public/index.html` directly in the browser. The page will load, but the contact form, inbox and Manage will not work, because they need the Node.js server running.
- Do **not** move files out of their folders. Everything the site needs (photos, avatar, 3D libraries, data) is already inside.

## What to check

- Hero: 3D cartoon avatar, typing roles, 3-slide carousel.
- 3D Office: press **Start Tour** — the assistant stands, waves and speaks the welcome (English by default, Urdu from the language selector). The five options walk him to each department.
- About: Formal / Traditional photo slider with both real photos.
- Skills: 27 skills in 6 categories (proficiency blank, editable).
- Services: 8 cards. Projects: empty on purpose — add only real work from Manage.
- Contact: send a test message, then open **Inbox** to see it. **Manage** edits profile, skills, services, projects and timeline. Changes are saved in `data/portfolio.json` and `data/messages.json`.
- If anything looks wrong, check the terminal window for an error message and tell me what it says.

## Going live later

See `DEPLOY.md`. In short: this needs a **Node.js host** (not a plain static host), because the contact inbox and Manage need the server. The three simplest options are in that file.
