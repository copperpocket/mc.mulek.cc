import nodemailer from 'nodemailer';
import { servers } from '@/config/servers.js';

// Field limits, mirrored as maxlength on the form in whitelist.astro
const MAX_EMAIL = 254;
const MAX_NOTE = 1000;
const MAX_BODY_LENGTH = 32 * 1024; // the captcha token is a few KB; anything bigger isn't a real submission

// Each IP gets RATE_LIMIT valid requests per RATE_WINDOW_MS. Kept in memory, so it resets when the server restarts.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const attempts = new Map(); // ip -> timestamps of recent requests

// --- Config check, runs once when the server first loads this endpoint ---
const env = {
  SMTP_HOST: import.meta.env.SMTP_HOST,
  SMTP_USER: import.meta.env.SMTP_USER,
  SMTP_PASS: import.meta.env.SMTP_PASS,
  HCAPTCHA_SECRET_KEY: import.meta.env.HCAPTCHA_SECRET_KEY,
};
const missing = Object.keys(env).filter((key) => !env[key]);
if (missing.length) {
  console.error(`[whitelist] Whitelist form is disabled. Missing environment variables: ${missing.join(', ')}`);
}

// Where requests are sent. The SMTP account must be allowed to send as MAIL_FROM.
const MAIL_TO = import.meta.env.WHITELIST_MAIL_TO || 'info@mulek.cc';
const MAIL_FROM = import.meta.env.WHITELIST_MAIL_FROM || 'info@mulek.cc';

const port = parseInt(import.meta.env.SMTP_PORT) || 2525;
const transporter = missing.length
  ? null
  : nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465 || port === 8465, // only true for "implicit TLS" ports
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      requireTLS: true,
      proxy: false,
    });

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,16}$/; // Minecraft Java usernames
const SERVER_CHOICES = new Set([...servers.map((s) => s.slug), 'both']);

const reply = (status, message, headers = {}) =>
  new Response(JSON.stringify({ success: status === 200, message }), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

// The site runs behind Dokploy's reverse proxy, which appends the real client address
// as the last X-Forwarded-For entry. Earlier entries come from the client and can be faked.
function clientIp(request, clientAddress) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',').pop().trim();
  return clientAddress;
}

// Records this attempt and returns how many seconds to wait if the IP is over the limit
function rateLimited(ip) {
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);

  if (attempts.size > 1000) {
    for (const [key, times] of attempts) {
      if (now - times[times.length - 1] >= RATE_WINDOW_MS) attempts.delete(key);
    }
  }

  if (recent.length >= RATE_LIMIT) {
    attempts.set(ip, recent);
    return Math.ceil((recent[0] + RATE_WINDOW_MS - now) / 1000);
  }
  recent.push(now);
  attempts.set(ip, recent);
  return 0;
}

// Looks the username up with Mojang so a typo is caught before it reaches us.
// Returns { name, uuid } when found, null when Mojang says it doesn't exist, and 'unknown' if the lookup failed.
async function lookupPlayer(username) {
  try {
    const res = await fetch(`https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404 || res.status === 204) return null;
    if (!res.ok) return 'unknown';
    const profile = await res.json();
    return { name: profile.name, uuid: profile.id };
  } catch {
    return 'unknown';
  }
}

export const POST = async ({ request, clientAddress }) => {
  if (!transporter) {
    return reply(503, 'Whitelist requests are temporarily unavailable. Please try again later.');
  }

  if (Number(request.headers.get('content-length')) > MAX_BODY_LENGTH) {
    return reply(413, 'That request is too long.');
  }

  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_LENGTH) {
      return reply(413, 'That request is too long.');
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return reply(400, 'Invalid request.');
    }

    const fields = [data?.username, data?.server, data?.email, data?.note, data?.captcha];
    if (!fields.every((field) => typeof field === 'string')) {
      return reply(400, 'Please fill in all fields.');
    }

    const username = data.username.trim();
    const server = data.server;
    const email = data.email.trim();
    const note = data.note.trim();

    if (!username || !email || !note) {
      return reply(400, 'Please fill in all fields.');
    }
    if (!USERNAME_PATTERN.test(username)) {
      return reply(400, 'Minecraft usernames are 3 to 16 letters, numbers, or underscores.');
    }
    if (!SERVER_CHOICES.has(server)) {
      return reply(400, 'Please pick a server.');
    }
    if (email.length > MAX_EMAIL || !EMAIL_PATTERN.test(email)) {
      return reply(400, 'Please enter a valid email address.');
    }
    if (note.length > MAX_NOTE) {
      return reply(400, `Please keep your note under ${MAX_NOTE} characters.`);
    }
    if (!data.captcha) {
      return reply(400, 'Please complete the captcha.');
    }

    // Only count requests that pass validation, so typos don't use up a visitor's attempts
    const retryAfter = rateLimited(clientIp(request, clientAddress));
    if (retryAfter) {
      return reply(429, 'Too many requests. Please try again later.', { 'Retry-After': String(retryAfter) });
    }

    // --- hCaptcha verification ---
    const response = await fetch('https://hcaptcha.com/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ response: data.captcha, secret: env.HCAPTCHA_SECRET_KEY }).toString(),
    });
    const verification = await response.json();
    if (!verification.success) {
      console.error('[whitelist] hCaptcha rejected the request. Error codes:', verification['error-codes']);
      return reply(403, 'Captcha verification failed. Please try again.');
    }

    // --- Username check ---
    const player = await lookupPlayer(username);
    if (player === null) {
      return reply(400, `We couldn't find a Minecraft account called "${username}". Check the spelling in your launcher.`);
    }
    const verified = player !== 'unknown';
    const name = verified ? player.name : username;

    const serverName = server === 'both' ? 'Both servers' : servers.find((s) => s.slug === server).name;
    const commands = (server === 'both' ? servers : servers.filter((s) => s.slug === server))
      .map((s) => `  ${s.name}: whitelist add ${name}`)
      .join('\n');

    await transporter.sendMail({
      from: MAIL_FROM,
      replyTo: email,
      to: MAIL_TO,
      subject: `Whitelist request: ${name} (${serverName})`,
      text:
        `Username: ${name}${verified ? ` (UUID ${player.uuid})` : ' (could not check with Mojang)'}\n` +
        `Server: ${serverName}\n` +
        `Email: ${email}\n\n` +
        `How they know us:\n${note}\n\n` +
        `To approve, run in the server console:\n${commands}\n`,
    });

    return reply(200, `Thanks! We got your request for ${name} and will email you once you're whitelisted.`);
  } catch (error) {
    console.error('[whitelist] Failed to send request:', error);
    return reply(500, 'Something went wrong sending your request. Please try again later.');
  }
};
