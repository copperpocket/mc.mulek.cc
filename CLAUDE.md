# CLAUDE.md

Site for the mulek.cc Minecraft servers (Featherlands survival, Quackshire creative). Sister site to the `mulek.cc` repo.

- Don't commit, branch, or push unless the user asks. Commits use Conventional Commits. `ROADMAP.md` is the running to-do list; update it with each change.
- Yarn 1 (`yarn.lock`). If `yarn` isn't on PATH, `npx --yes yarn@1 <cmd>` works. No tests or linter.
- Every page sets `export const prerender = true`; only `src/pages/api/whitelist.js` runs on the server. Env setup: see `README.md` and `.env.example`.
- All server facts and rules come from `src/config/servers.js`. Never put lab IPs, internal hostnames, or VLANs on the site; the only address shown is the public `mc.mulek.cc`.
- Styling: Tailwind v4 with tokens in `src/styles/global.css` (`@theme`). Element defaults are in `@layer base` so the component classes (`.mc-btn`, `.block-panel`, `.grass-strip`, `.address`, `.tag`, `.field`, `.page`) can override them. Dark only. Fonts are bundled via Fontsource (Pixelify Sans for headings, Lexend for body); no third-party font requests.
- Original look only: blocky and Minecraft-inspired, but no Mojang textures, logos, or the Minecraft font. Keep the "Not an official Minecraft product" line in the footer.
- Copy style: plain and friendly, Oxford comma, players are the audience.
