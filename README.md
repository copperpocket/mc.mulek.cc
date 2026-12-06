# mc.mulek.cc

Website for the mulek.cc Minecraft servers: how to join, what to expect, the rules, and a whitelist request form.
Astro 5 + Tailwind v4, built with the Node standalone adapter. Every page is prerendered; only `/api/whitelist` runs on the server.

```sh
yarn install
yarn dev     # http://localhost:4321
yarn build   # dist/
yarn start   # node dist/server/entry.mjs
```

## Editing content

Server details (address, version, features, commands) and the shared rules all live in `src/config/servers.js`.
A version bump or a new rule is one edit there.

## Whitelist form

`/api/whitelist` checks the username with Mojang, verifies hCaptcha, and emails the request (with the console
commands to approve it). It needs the variables in `.env.example` at build time and at runtime; without them it
logs one `[whitelist] ... disabled` line and answers 503. The hCaptcha site key must list `mc.mulek.cc` as an
allowed domain. Rate limit: 5 valid requests per IP per hour, in memory, keyed on the last `X-Forwarded-For` entry.

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
