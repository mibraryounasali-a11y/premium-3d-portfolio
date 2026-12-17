# Premium Futuristic 3D Developer Portfolio

Portfolio for **Muhammad Ibrar**, Full Stack Developer, BS Information Technology student at Baba Guru Nanak University, Roll No. **BSITF23E35**.

This is the **exact local copy of the live hosted portfolio (v3)** — same design, same content, same features. See `LOCAL-RUN.md` for how to run it, and `DEPLOY.md` for how to put it live.

## What is inside

- Dark futuristic design: deep black, dark navy and charcoal, with electric blue, neon purple, cyan and violet gradients, glassmorphism cards, neon glow, particles, scroll progress, back to top, loading screen, sticky glass navigation.
- Hero: 3D cartoon avatar generated from the photo (`public/assets/avatar-3d.jpg`), animated typing roles, 3-slide carousel, floating tech badges, stats.
- 3D Virtual Office Assistant (`public/js/office.js`, Three.js + GSAP, both vendored locally in `public/js/` — no CDN): starts seated at Reception, Start Tour makes him stand, wave and speak the welcome in English (default) or Urdu, 10 animation states, walks to 6 departments, floating control panel (Talk, Listen Again, language, Mute, Skip Introduction, Restart Tour), lip sync and blinking, speech only after you click.
- About: both real photos with a Formal / Traditional slider (`public/assets/photo-formal.png`, `public/assets/photo-traditional.jpg`).
- Skills: 27 skills in 6 categories, proficiency left blank and editable.
- Services: 8 cards. Projects: empty on purpose — add only real work from Manage.
- Experience timeline: 5 entries (BS IT at BGNU plus editable placeholders).
- Contact: form saved to the inbox, email `mibraryounasali@gmail.com`, WhatsApp `03069789224` (clickable mailto / wa.me links).
- Project brief builder: builds a ready-to-copy brief and saves it.

## Stack

- Node.js + Express on port 3000. No external database.
- Data in JSON files under `data/`: `portfolio.json` (profile, 27 skills, 8 services, projects, timeline), `messages.json` (contact messages, starts empty), `briefs.json` (project briefs, starts empty).
- Frontend in `public/`: `index.html`, `styles.css`, `app.js`, `js/office.js`, `js/three.module.js`, `js/gsap.min.js`, `assets/`.

## How to run

See `LOCAL-RUN.md`. In short: double-click `run.bat` (Windows) or `./run.sh` (Mac/Linux), then open http://localhost:3000. Only Node.js 18+ is needed; `node_modules/` is already included.

## How to use it

- Contact: fill in Name, Email, Subject and Message. The message is saved to `data/messages.json`.
- Inbox: click Inbox in the navigation. Read messages, mark them as read, reply by email link, or delete them.
- Manage: click Manage in the navigation. Edit the profile (name, title, bio, email, WhatsApp, university, roll number), add a skill, add a service, add a project, and view saved project briefs.
- Add a project: in Manage, fill in title, description, category and optional link, then press Add project. It appears in the Work section and is saved in `data/portfolio.json`.
- Work starts empty on purpose. No fictional projects are included. Add only real work.
- Skills: proficiency is left blank and editable. Do not assume a level without input.
- Stats and timeline: placeholders only. Do not invent years of experience or achievements.

## Backend

Node.js + Express (`server.js`), JSON storage (`data/`).

APIs: `GET /api/portfolio`, `POST /api/profile`, `POST /api/contact`, `GET /api/messages`, `POST /api/messages/:id/read`, `DELETE /api/messages/:id`, `POST` and `GET /api/briefs`, `POST` and `DELETE /api/projects/:id`, `POST` and `DELETE /api/skills/:id`, `POST` and `DELETE /api/services/:id`, `POST` and `DELETE /api/timeline/:id`, `GET /api/health`.

## Going live

See `DEPLOY.md`. This needs a Node.js host, not a plain static host, because of the backend inbox and Manage.
