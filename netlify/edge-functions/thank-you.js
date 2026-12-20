// Saiba Hair Salon & Spa — /thank-you/ appointment confirmation page
//
// There is deliberately no thank-you/index.html in the site: the page exists
// only as the output of this function, so no static copy can be opened around
// the access check below.
//
// Access (see netlify/THANK-YOU.md):
//   1. Vagaro redirects to /thank-you/?k=<THANKYOU_KEY>
//   2. A correct key sets a signed 30-minute cookie, then redirects to the
//      clean /thank-you/ URL so the key leaves the address bar.
//   3. /thank-you/ is shown only with a valid, unexpired cookie.
//   4. Everything else goes to the homepage.
//
// This limits who sees the page. It does NOT prove that a booking happened.

const PAGE_PATH = "/thank-you/";
const COOKIE = "saiba_ty";
const TTL_SECONDS = 30 * 60;
const MIN_KEY_LENGTH = 24;

// Used only if _data/contact.json (edited through /admin/) cannot be read.
const FALLBACK_CONTACT = {
  phone_display: "(857) 264-0009",
  phone_tel: "+18572640009",
  maps_url: "https://maps.google.com/?q=135+Massachusetts+Ave,+Lexington,+MA+02420",
  facebook_url: "https://www.facebook.com/share/1F3pM3eAGK/?mibextid=wwXIfr",
  instagram_url: "https://www.instagram.com/saibasalon",
};

const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

const PAGE_CSP =
  "default-src 'none'; img-src 'self'; style-src 'self' https://fonts.googleapis.com; " +
  "font-src https://fonts.gstatic.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

const env = (name) => (globalThis.Netlify?.env.get(name) ?? "").trim();
const encoder = new TextEncoder();

function redirect(location, cookie) {
  const headers = new Headers(PRIVATE_HEADERS);
  headers.set("Location", location);
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

function hmacKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

const toHex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)));

// Constant-time comparison: verify one value's signature against the other.
async function sameSecret(given, expected) {
  const key = await hmacKey(expected);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(expected));
  return crypto.subtle.verify("HMAC", await hmacKey(given || "-"), signature, encoder.encode(given || "-"));
}

async function makeCookie(secret) {
  const expires = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode("thank-you:" + expires));
  return `${COOKIE}=${expires}.${toHex(signature)}; Path=/thank-you; Max-Age=${TTL_SECONDS}; HttpOnly; Secure; SameSite=Lax`;
}

async function hasValidCookie(request, secret) {
  const match = (request.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d{10})\\.([0-9a-f]{64})(?=;|$)`));
  if (!match) return false;
  const expires = Number(match[1]);
  const now = Math.floor(Date.now() / 1000);
  if (expires <= now || expires > now + TTL_SECONDS) return false;
  return crypto.subtle.verify("HMAC", await hmacKey(secret), fromHex(match[2]), encoder.encode("thank-you:" + expires));
}

function cameFromVagaro(request) {
  try {
    const { protocol, hostname } = new URL(request.headers.get("referer"));
    return protocol === "https:" && (hostname === "vagaro.com" || hostname.endsWith(".vagaro.com"));
  } catch {
    return false;
  }
}

export default async function thankYou(request) {
  const url = new URL(request.url);
  const secret = env("THANKYOU_KEY");

  // Fail closed: with no key (or a guessable one) nobody gets the page.
  if (secret.length < MIN_KEY_LENGTH || !["GET", "HEAD"].includes(request.method)) return redirect("/");

  // One canonical URL. The query string is kept so the key survives.
  if (url.pathname !== PAGE_PATH) return redirect(PAGE_PATH + url.search);

  if (url.searchParams.has("k")) {
    return (await sameSecret(url.searchParams.get("k"), secret))
      ? redirect(PAGE_PATH, await makeCookie(secret))
      : redirect("/");
  }

  let newCookie = null;
  if (!(await hasValidCookie(request, secret))) {
    // Optional fallback, off by default. A referrer can be faked or missing.
    if (env("THANKYOU_ALLOW_VAGARO_REFERRER") !== "true" || !cameFromVagaro(request)) return redirect("/");
    newCookie = await makeCookie(secret);
  }

  const headers = new Headers(PRIVATE_HEADERS);
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("Content-Security-Policy", PAGE_CSP);
  if (newCookie) headers.set("Set-Cookie", newCookie);
  return new Response(renderPage(await loadContact(url)), { status: 200, headers });
}

async function loadContact(url) {
  try {
    const response = await fetch(new URL("/_data/contact.json", url.origin), { signal: AbortSignal.timeout(1500) });
    if (response.ok) return { ...FALLBACK_CONTACT, ...(await response.json()) };
  } catch {
    // fall through to the built-in values
  }
  return FALLBACK_CONTACT;
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const webUrl = (value, fallback) => escapeHtml(/^https:\/\//i.test(String(value).trim()) ? String(value).trim() : fallback);

const ICONS = {
  directions: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
};

const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

const SPRIG = `<svg viewBox="0 0 120 320" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true" focusable="false"><path d="M60 318C58 240 66 150 60 40"/><path d="M60 40c-12-12-12-26 0-38 12 12 12 26 0 38z"/><path d="M61 90c4-24 20-38 44-40-2 24-18 40-44 40zM62 130c-4-24-22-36-46-36 4 24 22 38 46 36zM63 178c6-22 22-34 44-34-4 22-20 36-44 34zM62 222c-6-22-22-34-44-32 4 22 20 34 44 32zM60 268c6-20 20-30 40-30-4 20-18 32-40 30z"/></svg>`;

function renderPage(contact) {
  const tel = String(contact.phone_tel).replace(/[^\d+]/g, "");
  const action = (href, iconName, label, external) =>
    `<li><a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${icon(iconName)}<span>${label}</span>${external ? '<span class="ty-sr"> (opens in a new tab)</span>' : ""}</a></li>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow, noarchive" />
<meta name="theme-color" content="#022111" />
<title>Thank You — Saiba Hair Salon &amp; Spa</title>
<link rel="icon" type="image/png" sizes="32x32" href="/assets/images/favicon-32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/assets/images/favicon-16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/assets/images/favicon-180.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&amp;family=DM+Sans:wght@300;400;500;700&amp;family=Playfair+Display:ital@0;1&amp;display=swap" rel="stylesheet" />
<link rel="stylesheet" href="/assets/css/styles.css" />
<link rel="stylesheet" href="/assets/css/thank-you.css" />
</head>
<body class="ty-page">

<header class="ty-header">
  <a class="ty-logo" href="/">
    <img src="/assets/images/hero-logo.png" alt="Saiba Hair Salon &amp; Spa — homepage" width="964" height="451" />
  </a>
</header>

<main class="ty-main">
  <div class="ty-sprig ty-sprig--left">${SPRIG}</div>
  <div class="ty-sprig ty-sprig--right">${SPRIG}</div>

  <div class="ty-card">
    <div class="ty-icon">
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="11" width="30" height="28" rx="3"/><path d="M9 19h30M17 7v8M31 7v8"/><path class="ty-check" d="M17 29l5 5 9-10"/></svg>
    </div>
    <h1 class="ty-title">Thank You!</h1>
    <h2 class="ty-subtitle">Your Appointment Is Booked.</h2>
    <p class="ty-tagline">A little time for yourself. A little extra care from us.</p>
    <p class="ty-text">Thank you for choosing Saiba Hair Salon &amp; Spa. We&rsquo;re delighted to be part of your self-care journey and look forward to welcoming you.</p>
    <p class="ty-text">Please check your Vagaro confirmation for your appointment details.</p>
    <a class="btn-book ty-home" href="/">Return to Homepage</a>
    <nav aria-label="Contact and social links">
      <ul class="ty-actions">
        ${action(webUrl(contact.maps_url, FALLBACK_CONTACT.maps_url), "directions", "Get Directions", true)}
        ${action("tel:" + escapeHtml(tel), "phone", "Call the Salon", false)}
        ${action(webUrl(contact.instagram_url, FALLBACK_CONTACT.instagram_url), "instagram", "Follow Us on Instagram", true)}
        ${action(webUrl(contact.facebook_url, FALLBACK_CONTACT.facebook_url), "facebook", "Follow Us on Facebook", true)}
      </ul>
    </nav>
    <p class="ty-motto">Love All &middot; Serve All.</p>
  </div>
</main>

<footer class="ty-footer">
  <div class="footer-logo">Saiba Hair Salon &amp; Spa</div>
  <div class="footer-copy">© 2025 Saiba Salon · Lexington, MA</div>
</footer>

</body>
</html>`;
}

export const config = { path: ["/thank-you", "/thank-you/*"] };
