// Per-URL indexability report for the live site, as Googlebot Smartphone sees it.
// Complements `validate:site -- --url` (which gates deploys) with a row per URL for
// Search Console triage: use it on the whole sitemap, or on an exported list such as
// Search Console's "Crawled - currently not indexed" report.
//
// Usage:
//   npm run audit:indexing                                  # every URL in the live sitemap
//   npm run audit:indexing -- --urls exported-urls.txt      # one URL per line (CSV first column ok)
//   npm run audit:indexing -- --base https://bestcardsforme.com --json report.json
//
// Per URL: redirect chain and final status, www and trailing-slash variants, X-Robots-Tag,
// meta robots, canonical (and whether it is self-referencing), title, meta description,
// H1 count, structured data, visible word count, soft-404 text, sitemap membership and
// inbound links from other sitemap pages. Exits 1 if any URL has an indexing blocker.
// Behind a proxy, run with NODE_USE_ENV_PROXY=1 (Node 22.21+).
import fs from "node:fs";

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : undefined;
};
const base = (arg("--base") || "https://bestcardsforme.com").replace(/\/$/, "");
const urlsFile = arg("--urls");
const jsonOut = arg("--json");
const UA =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) " +
  "Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const apexHost = new URL(base).host;
const wwwHost = apexHost.startsWith("www.") ? apexHost : `www.${apexHost}`;

async function get(url) {
  const res = await fetch(url, { redirect: "manual", headers: { "user-agent": UA } });
  const body = res.status >= 300 && res.status < 400 ? "" : await res.text();
  return { status: res.status, headers: res.headers, body };
}

async function follow(url, limit = 5) {
  const chain = [];
  let current = url;
  for (let i = 0; i <= limit; i += 1) {
    const res = await get(current);
    chain.push({ status: res.status, url: current });
    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      current = new URL(location, current).toString();
      continue;
    }
    return { chain, ...res };
  }
  return { chain, status: 0, headers: new Headers(), body: "" };
}

const pathOf = (url) => new URL(url).pathname.replace(/\/$/, "") || "/";
const textOf = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const sitemap = await get(`${base}/sitemap.xml`);
const sitemapUrls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const sitemapPaths = new Set(sitemapUrls.map(pathOf));

let targets = sitemapUrls;
if (urlsFile) {
  targets = fs
    .readFileSync(urlsFile, "utf8")
    .split(/\r?\n/)
    .map((line) => line.split(",")[0].replace(/^"|"$/g, "").trim())
    .filter((line) => /^https?:\/\//.test(line));
}

async function audit(url) {
  const page = await follow(url);
  const final = page.chain.at(-1);
  const html = page.body;
  const text = textOf(html);
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  const metaRobots = [...html.matchAll(/<meta name="(?:robots|googlebot)" content="([^"]+)"/g)].map((m) => m[1]);
  const links = new Set(
    [...html.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1].replace(/\/$/, "") || "/"),
  );
  const u = new URL(url);
  const wwwUrl = `${u.protocol}//${wwwHost}${u.pathname}${u.search}`;
  const www = u.host === apexHost ? await follow(wwwUrl) : null;
  const slash = u.pathname !== "/" && !u.pathname.endsWith("/") ? (await get(`${url}/`)).status : null;
  const robots = [page.headers.get("x-robots-tag"), ...metaRobots].filter(Boolean).join(", ");
  const finalUrl = final.url;
  const selfCanonical = canonical.length === 1 && pathOf(canonical[0]) === pathOf(finalUrl) && new URL(canonical[0]).host === apexHost;

  const blockers = [];
  if (final.status !== 200) blockers.push(`final status ${final.status}`);
  // A redirecting URL is never indexed itself; Google indexes (or not) where it lands.
  if (page.chain.length > 1) blockers.push(`redirects (${page.chain.map((c) => c.status).join(" > ")}) to ${finalUrl}`);
  if (/noindex|none/i.test(robots)) blockers.push(`robots: ${robots}`);
  if (canonical.length !== 1) blockers.push(`${canonical.length} canonical tags`);
  else if (!selfCanonical) blockers.push(`canonical points to ${canonical[0]}`);
  if (/this page could not be found|page not found/i.test(text)) blockers.push("soft-404 text");
  if (!sitemapPaths.has(pathOf(finalUrl))) blockers.push("not in sitemap");

  const warnings = [];
  if (www && !(www.chain[0].status === 308 || www.chain[0].status === 301)) warnings.push(`www variant ${www.chain[0].status}`);
  if (www && www.chain.at(-1).url !== url && pathOf(www.chain.at(-1).url) !== pathOf(url)) warnings.push("www does not land on this URL");
  if (slash !== null && slash !== 308 && slash !== 301) warnings.push(`trailing-slash variant ${slash}`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) warnings.push(`${h1} H1`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  if (!title) warnings.push("no title");
  if (!/<meta name="description"/.test(html)) warnings.push("no meta description");

  return {
    url,
    finalUrl,
    chain: page.chain.map((c) => c.status),
    www: www ? www.chain.map((c) => c.status) : null,
    slash,
    robots: robots || null,
    canonical: canonical[0] ?? null,
    title,
    h1,
    jsonLd: (html.match(/application\/ld\+json/g) || []).length,
    words: text.split(" ").length,
    links: [...links],
    blockers,
    warnings,
  };
}

const rows = [];
const queue = [...targets];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      try {
        rows.push(await audit(url));
      } catch (error) {
        rows.push({ url, blockers: [`fetch failed: ${error.cause?.code || error.message}`], warnings: [], links: [] });
      }
    }
  }),
);

// Inbound links are counted from sitemap pages only (the crawlable site).
const pageRows = urlsFile ? await Promise.all(sitemapUrls.map((u) => audit(u).catch(() => ({ url: u, links: [] })))) : rows;
const inbound = new Map();
for (const row of pageRows) {
  const from = pathOf(row.url);
  for (const to of row.links) if (to !== from) inbound.set(to, (inbound.get(to) || 0) + 1);
}
for (const row of rows) {
  row.inbound = inbound.get(pathOf(row.url)) || 0;
  if (pathOf(row.url) !== "/" && row.inbound === 0 && row.blockers.length === 0) row.warnings.push("no inbound internal links");
}

rows.sort((a, b) => b.blockers.length - a.blockers.length || a.url.localeCompare(b.url));
console.log(`Indexing audit of ${rows.length} URL(s) from ${urlsFile || `${base}/sitemap.xml`} as Googlebot Smartphone, ${new Date().toISOString()}`);
console.log(`Sitemap: HTTP ${sitemap.status}, ${sitemapUrls.length} URLs`);
console.log("");
console.log("status | www | slash | inbound | words | url | blockers / warnings");
for (const row of rows) {
  const notes = [...row.blockers.map((b) => `BLOCKER: ${b}`), ...row.warnings].join("; ") || "ok";
  console.log(
    `${(row.chain || []).join(">") || "-"} | ${row.www?.join(">") ?? "-"} | ${row.slash ?? "-"} | ${row.inbound} | ${row.words ?? "-"} | ${row.url} | ${notes}`,
  );
}

if (jsonOut) fs.writeFileSync(jsonOut, `${JSON.stringify({ base, generatedAt: new Date().toISOString(), rows }, null, 2)}\n`);

const blocked = rows.filter((row) => row.blockers.length > 0);
console.log("");
console.log(`${blocked.length} URL(s) with indexing blockers, ${rows.filter((r) => r.warnings.length).length} with warnings.`);
process.exit(blocked.length > 0 ? 1 : 0);
