# Roadmap

## Before launch
- [ ] Review the drafted content in `src/config/servers.js`: features, commands, and rules for both servers
- [ ] Make Featherlands reachable from the internet. The SRV record works (`_minecraft._tcp.mc.mulek.cc` → `gw.mulek.cc:25565`, checked 2026-12-06), but home is behind CGNAT, so nothing outside can reach 25565 at `gw.mulek.cc`; only LAN and VPN-to-home joins work. Waiting on the ISP's static IP (or a new provider): then forward TCP 25565 on OPNsense to Featherlands and test a join from outside with `mc.mulek.cc`. Fallback if that stalls: a WireGuard relay through the VPS with the SRV target changed to `proxy.mulek.cc`.
- [ ] Make `quackshire.mulek.cc` work: the site already shows it. Needs a DNS record and a forward to Quackshire's port on CT 560 (the old `mc.mulek.cc:25566` forward was removed on 2026-11-01). An SRV record (`_minecraft._tcp.quackshire.mulek.cc`) lets it stay on a non-default port without players typing one.
- [ ] Get Quackshire onto the same Minecraft version as Featherlands (the site already says both run `VERSION` in `servers.js`; Quackshire is on 1.21.10 as of 2026-11-22)
- [x] Split `mc.mulek.cc` between the website and Featherlands. Today it's a CNAME to `gw.mulek.cc` (the home line), which is what players join; the website will run on the VPS (Dokploy). Plan: add SRV `_minecraft._tcp.mc.mulek.cc` → `gw.mulek.cc` port 25565 first, check a join works, then point `mc.mulek.cc` itself at the VPS. The Java client follows the SRV record, browsers follow the A record. Done 2026-12-06: `mc` is a CNAME to `proxy.mulek.cc`.
- [x] Create the GitHub repo, push, and add a Dokploy app for `mc.mulek.cc` with the `.env` variables (build and runtime). Done 2026-12-06 (Dokploy project `minecraft`, app `mc-mulek-cc`). If a domain is added before its DNS points at the VPS, Traefik's one Let's Encrypt attempt fails and isn't retried; delete and re-add the domain to retry.
- [x] Add `mc.mulek.cc` to the hCaptcha site key's allowed domains
- [x] Send one real whitelist request end to end (2026-12-06: email arrived; the existing hCaptcha key already accepts mc.mulek.cc)
- [ ] Link the site from mulek.cc (the Quackshire write-up's intro, and maybe the Featherlands one)

## Upkeep
- [x] Same workflow as mulek.cc: work on `dev`, release to `main` through a PR from `.github/pull_request_template.md` (December 2026); the branch was renamed from `master`
- [ ] Drop the `unifont` 0.7.4 pin in `package.json` `resolutions` once the Dokploy build gets Node 22.19 or newer (Nixpacks gives 22.11; unifont 0.7.5 pulls in undici 8, which refuses older Node)

## Next
- [ ] Link the Featherlands BlueMap live map once it is publicly reachable (wanted, not just maybe)
- [ ] Live server status on each card: online or offline, player count, from a server-list ping
- [ ] Photos or a short video for the join guide (launcher installations, Add Server)
- [ ] Role requests (alongside the whitelist form)
- [ ] Link preview image (og:image) and an apple-touch-icon
