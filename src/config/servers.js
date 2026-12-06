// Everything the site says about each server lives here, so a version bump or a new rule is one edit.
// `address` is what players type into Minecraft. Never put internal IPs or hostnames here.

export const HOST = "mc.mulek.cc";

// Both servers run the same Minecraft Java release, kept on the latest one when plugins allow.
export const VERSION = "26.3";

export const servers = [
  {
    slug: "featherlands",
    name: "Featherlands",
    mode: "Survival",
    tagline: "A long-running survival world with jobs, player shops, and plenty of room to explore.",
    address: HOST, // default port 25565
    version: VERSION,
    edition: "Java Edition",
    color: "grass",
    summary:
      "Featherlands is our main survival world. Gather, build, and trade with other players. Earn coins by working jobs, then spend them in shops run by other players.",
    features: [
      { title: "Classic survival", text: "Normal survival gameplay: mobs, hunger, and the Nether and End to conquer." },
      { title: "Jobs and coins", text: "Pick a job like miner, farmer, or builder and get paid in coins for the work you already do." },
      { title: "Player shops", text: "Set up a shopkeeper to sell your goods, or browse other players' shops for what you need." },
      { title: "Homes and teleports", text: "Set homes, head back to spawn, and ask friends for a teleport with /tpa." },
      { title: "Random teleport", text: "Use /rtp to land somewhere new and unclaimed, far from spawn." },
    ],
    commands: [
      ["/spawn", "Go back to spawn"],
      ["/sethome <name>", "Save your current spot as a home"],
      ["/home <name>", "Teleport to one of your homes"],
      ["/tpa <player>", "Ask to teleport to another player"],
      ["/rtp", "Teleport to a random spot in the wild"],
      ["/jobs browse", "See the jobs you can join"],
      ["/balance", "Check how many coins you have"],
    ],
  },
  {
    slug: "quackshire",
    name: "Quackshire",
    mode: "Creative",
    tagline: "A relaxed creative world for building whatever you can imagine.",
    // Planned name, not live yet: needs DNS and a forward to Quackshire (see ROADMAP.md).
    address: "quackshire.mulek.cc",
    version: VERSION,
    edition: "Java Edition",
    color: "water",
    summary:
      "Quackshire is our creative server. There's no survival, no mobs to fight, and unlimited blocks. It's a place to build, plan big projects, and show them off.",
    features: [
      { title: "Unlimited blocks", text: "Creative mode with every block in the game, so you can focus on building." },
      { title: "Peaceful", text: "No hostile mobs or hunger getting in the way of your build." },
      { title: "Shared town", text: "Build next to friends and help grow the town of Quackshire." },
    ],
    commands: [
      ["/spawn", "Go back to spawn"],
      ["/tpa <player>", "Ask to teleport to another player"],
    ],
  },
];

export const getServer = (slug) => servers.find((s) => s.slug === slug);

// Rules shared by both servers.
export const rules = [
  { title: "Be kind", text: "No harassment, hate speech, or bullying, in chat or in builds. Everyone here should feel welcome." },
  { title: "No griefing or stealing", text: "Don't break, change, or take from builds and chests that aren't yours unless the owner says it's okay." },
  { title: "No cheats", text: "No hacked clients, x-ray, or duplication glitches. Performance mods and minimaps are fine." },
  { title: "Keep chat friendly", text: "Keep it mostly family friendly, and don't spam or advertise other servers." },
  { title: "Don't lag the server", text: "Huge redstone clocks and big mob farms slow things down for everyone. Ask first if you're unsure." },
  { title: "Listen to the admins", text: "If an admin asks you to stop something, please stop. You can always talk it over afterward." },
];
