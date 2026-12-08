# CLAUDE.md

Site for the mulek.cc Minecraft servers (Featherlands survival, Quackshire creative). Sister site to the `mulek.cc` repo.

- Don't commit, branch, or push unless the user asks. Commits use Conventional Commits. `ROADMAP.md` is the running to-do list; update it with each change.
- Yarn 1 (`yarn.lock`). If `yarn` isn't on PATH, `npx --yes yarn@1 <cmd>` works. No tests or linter.
- Every page sets `export const prerender = true`; only `src/pages/api/whitelist.js` runs on the server. Env setup: see `README.md` and `.env.example`.
- All server facts and rules come from `src/config/servers.js`. Never put lab IPs, internal hostnames, or VLANs on the site; the only address shown is the public `mc.mulek.cc`.
- Styling: Tailwind v4 with tokens in `src/styles/global.css` (`@theme`). Element defaults are in `@layer base` so the component classes (`.mc-btn`, `.block-panel`, `.grass-strip`, `.address`, `.tag`, `.field`, `.page`) can override them. Dark only. Fonts are bundled via Fontsource (Pixelify Sans for headings, Lexend for body); no third-party font requests.
- Original look only: blocky and Minecraft-inspired, but no Mojang textures, logos, or the Minecraft font. Keep the "Not an official Minecraft product" line in the footer.
- Copy style: plain and friendly, Oxford comma, players are the audience.

## Deployment

- **Pushing to `main` deploys.** Dokploy (project `minecraft`, app `mc-mulek-cc`) builds with Nixpacks on every push to `main`, same setup as mulek.cc. The branch was `master` until December 2026.
- **Work on `dev`; only `main` deploys.** Day-to-day work happens on `dev`. When a round of changes is ready, it goes to `main` through a PR from `dev`, and merging that PR is what deploys. PRs use `.github/pull_request_template.md`: a plain-English title naming the biggest changes, then what's in the release, the commit list, and an after-deploy checklist. Merge with "Create a merge commit". All three sites (`mulek.cc`, `mc.mulek.cc`, `wow.mulek.cc`) work this way.
- Nixpacks gives Node 22.11. `package.json` pins `unifont` 0.7.4 under `resolutions` because 0.7.5 pulls in undici 8, which refuses Node older than 22.19 and fails `yarn install --frozen-lockfile`. Check the build log after dependency bumps.
- DNS: `mc.mulek.cc` is a CNAME to `proxy.mulek.cc` (the VPS, for the website). Minecraft clients follow the SRV record `_minecraft._tcp.mc.mulek.cc` instead, which points at `gw.mulek.cc:25565` (home). Home is behind CGNAT until the ISP's static IP arrives, so that path doesn't work from outside yet (see ROADMAP.md).
- If a Dokploy domain is added before its DNS points at the VPS, Traefik's single Let's Encrypt attempt fails and is never retried (the site serves `TRAEFIK DEFAULT CERT`). Delete and re-add the domain in the app's Domains tab; the certificate arrives within seconds. Redeploying doesn't help.
- Env vars are copied from the mulek.cc app (hCaptcha key accepts mc.mulek.cc; whitelist emails go to info@mulek.cc). Tested end to end 2026-12-06.
