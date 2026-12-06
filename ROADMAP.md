# Roadmap

## Before launch
- [ ] Review the drafted content in `src/config/servers.js`: features, commands, and rules for both servers
- [ ] Make `quackshire.mulek.cc` work: the site already shows it. Needs a DNS record and a forward to Quackshire's port on CT 560 (the old `mc.mulek.cc:25566` forward was removed on 2026-11-01). An SRV record (`_minecraft._tcp.quackshire.mulek.cc`) lets it stay on a non-default port without players typing one.
- [ ] Get Quackshire onto the same Minecraft version as Featherlands (the site already says both run `VERSION` in `servers.js`; Quackshire is on 1.21.10 as of 2026-11-22)
- [ ] Split `mc.mulek.cc` between the website and Featherlands. Today it's a CNAME to `gw.mulek.cc` (the home line), which is what players join; the website will run on the VPS (Dokploy). Plan: add SRV `_minecraft._tcp.mc.mulek.cc` → `gw.mulek.cc` port 25565 first, check a join works, then point `mc.mulek.cc` itself at the VPS. The Java client follows the SRV record, browsers follow the A record.
- [ ] Create the GitHub repo, push, and add a Dokploy app for `mc.mulek.cc` with the `.env` variables (build and runtime)
- [ ] Add `mc.mulek.cc` to the hCaptcha site key's allowed domains
- [ ] Send one real whitelist request end to end
- [ ] Link the site from mulek.cc (the Quackshire write-up's intro, and maybe the Featherlands one)

## Upkeep
- [ ] Drop the `unifont` 0.7.4 pin in `package.json` `resolutions` once the Dokploy build gets Node 22.19 or newer (Nixpacks gives 22.11; unifont 0.7.5 pulls in undici 8, which refuses older Node)

## Next
- [ ] Link the Featherlands BlueMap live map once it is publicly reachable (wanted, not just maybe)
- [ ] Live server status on each card: online or offline, player count, from a server-list ping
- [ ] Photos or a short video for the join guide (launcher installations, Add Server)
- [ ] Role requests (alongside the whitelist form)
- [ ] Link preview image (og:image) and an apple-touch-icon
