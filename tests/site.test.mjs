import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const basePath = "/";
const siteOrigin = "https://addcrumbs.com";

const requiredRoutes = [
  "",
  "preview/",
  "features-preview/",
  "features/",
  "sample-article/",
  "field-notes/",
  "help/",
  "help/getting-started/",
  "help/choose-where-crumbs-appears/",
  "help/chatgpt/",
  "help/markdown-reader/",
  "help/json-reader/",
  "help/shortcuts/",
  "help/troubleshooting/",
  "changelog/",
  "privacy/",
  "contact/",
  "getting-started/",
  "markdown-reader/",
  "shortcuts/",
  "troubleshooting/",
];

async function exists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(entryPath) : entryPath;
    }),
  );
  return files.flat();
}

function routeForHtml(filePath) {
  const relative = path.relative(dist, filePath).split(path.sep).join("/");
  return relative === "index.html"
    ? basePath
    : `${basePath}${relative.replace(/index\.html$/, "")}`;
}

function targetFileForUrl(url) {
  const relative = decodeURIComponent(url.pathname.slice(basePath.length));
  if (!relative || relative.endsWith("/"))
    return path.join(dist, relative, "index.html");
  return path.join(dist, relative);
}

test("all public routes are generated", async () => {
  for (const route of requiredRoutes) {
    const filePath = path.join(dist, route, "index.html");
    assert.equal(
      await exists(filePath),
      true,
      `Missing generated route: ${basePath}${route}`,
    );
  }
});

test("launch pages are indexable and legacy pages redirect", async () => {
  const files = (await readdir(dist)).filter((file) =>
    /^sitemap-\d+\.xml$/.test(file),
  );
  const sitemap = (
    await Promise.all(
      files.map((file) => readFile(path.join(dist, file), "utf8")),
    )
  ).join("");

  for (const route of ["", "features/"]) {
    const html = await readFile(path.join(dist, route, "index.html"), "utf8");
    assert.doesNotMatch(html, /<meta name="robots" content="noindex"/);
    assert.ok(
      html.includes(`<link rel="canonical" href="${siteOrigin}/${route}"`),
    );
    assert.ok(sitemap.includes(`<loc>${siteOrigin}/${route}</loc>`));
  }

  for (const [route, target] of [
    ["preview", "/"],
    ["features-preview", "/features/"],
    ["field-notes", "/sample-article/"],
    ...[
      "getting-started",
      "markdown-reader",
      "shortcuts",
      "troubleshooting",
    ].map((route) => [route, `/help/${route}/`]),
  ]) {
    const html = await readFile(path.join(dist, route, "index.html"), "utf8");
    assert.match(html, /<meta name="robots" content="noindex"/);
    assert.ok(html.includes(`content="0;url=${target}"`));
    assert.ok(
      html.includes(`<link rel="canonical" href="${siteOrigin}${target}"`),
    );
    assert.ok(!sitemap.includes(`${siteOrigin}/${route}/`));
  }
});

test("retired onboarding is absent and robots advertises the sitemap", async () => {
  assert.equal(await exists(path.join(dist, "onboarding")), false);
  const robots = await readFile(path.join(dist, "robots.txt"), "utf8");
  assert.ok(robots.includes(`Sitemap: ${siteOrigin}/sitemap-index.xml`));
  assert.ok(await exists(path.join(dist, "sitemap-index.xml")));
  const help = await readFile(path.join(dist, "help/index.html"), "utf8");
  assert.match(
    help,
    /<title>Guides and troubleshooting \| Crumbs Help<\/title>/,
  );
});

test("the build contains no stale repository base paths", async () => {
  const htmlFiles = (await walk(dist)).filter((file) => file.endsWith(".html"));
  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    assert.doesNotMatch(
      html,
      /https:\/\/k-veloso\.github\.io|["'=]\/crumbs-app\//,
    );
    assert.equal(
      html.includes("/crumbs-help/"),
      false,
      `${file} contains /crumbs-help/`,
    );
    assert.equal(
      html.includes("/crumbs-site/"),
      false,
      `${file} contains /crumbs-site/`,
    );
  }
});

test("internal links and assets resolve in the static build", async () => {
  const htmlFiles = (await walk(dist)).filter((file) => file.endsWith(".html"));
  const failures = [];

  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    const route = routeForHtml(file);
    const references = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(
      (match) => match[1],
    );

    for (const reference of references) {
      if (
        reference.startsWith("#") ||
        reference.startsWith("data:") ||
        reference.startsWith("mailto:") ||
        reference.startsWith("tel:") ||
        reference.startsWith("javascript:")
      ) {
        continue;
      }

      const url = new URL(reference, `${siteOrigin}${route}`);
      if (url.origin !== siteOrigin) continue;

      const target = targetFileForUrl(url);
      if (!(await exists(target)))
        failures.push(`${route} has a missing target: ${reference}`);
    }
  }

  assert.deepEqual(failures, []);
});

test("landing and help pages include the controlled outline demo", async () => {
  const landing = await readFile(path.join(dist, "index.html"), "utf8");
  const help = await readFile(path.join(dist, "help", "index.html"), "utf8");
  assert.ok(help.includes(`<link rel="canonical" href="${siteOrigin}/help/"`));
  const scripts = await Promise.all(
    (await walk(path.join(dist, "_astro")))
      .filter((file) => file.endsWith(".js"))
      .map((file) => readFile(file, "utf8")),
  );
  const bundledScripts = scripts.join("\n");

  assert.match(landing, /data-crumbs-demo-root/);
  assert.match(landing, /data-crumbs-demo-activate/);
  assert.match(landing, /data-crumbs-demo-heading/);
  const subheadings = landing.match(
    /<h3\b[^>]*data-crumbs-demo-level="3"[^>]*>/g,
  );
  assert.equal(subheadings?.length, 11);
  for (const slug of [
    "getting-started",
    "chatgpt",
    "markdown-reader",
    "json-reader",
  ]) {
    assert.ok(landing.includes(`id="guide-${slug}"`));
    assert.ok(landing.includes(`href="/help/${slug}/"`));
  }

  assert.match(
    landing,
    /class="crumbs-demo-lockup" role="img" aria-label="Crumbs"/,
  );
  assert.match(landing, /data-crumbs-demo-depth="3"/);
  assert.match(landing, /class="crumbs-demo-settings"/);
  assert.match(landing, /data-crumbs-demo-settings-close/);
  assert.match(landing, /data-tooltip="Toast"/);
  assert.match(landing, /data-tooltip="Matcha"/);
  assert.doesNotMatch(landing, />Dock side</);
  assert.doesNotMatch(landing, />Glazed theme</);
  assert.match(help, /crumbs-demo-outline-data/);
  assert.match(help, /Tip: try a different way to navigate/);
  assert.match(help, /The Crumbs extension is hidden on this site/);
  assert.match(bundledScripts, /\(min-width: 900px\)/);
  assert.match(bundledScripts, /crumbs-extension-host/);
  assert.match(bundledScripts, /\.crumbs-root/);
});

test("legacy guide routes identify their new help-center destinations", async () => {
  const mappings = {
    "getting-started": "help/getting-started",
    "markdown-reader": "help/markdown-reader",
    shortcuts: "help/shortcuts",
    troubleshooting: "help/troubleshooting",
  };

  for (const [legacy, destination] of Object.entries(mappings)) {
    const html = await readFile(path.join(dist, legacy, "index.html"), "utf8");
    assert.match(html, new RegExp(`${basePath}${destination}/`));
  }
});

test("production glass surfaces retain the standard backdrop filter", async () => {
  const files = (await walk(path.join(dist, "_astro"))).filter((file) =>
    file.endsWith(".css"),
  );
  const css = (
    await Promise.all(files.map((file) => readFile(file, "utf8")))
  ).join("\n");
  for (const selector of [
    "crumbs-demo-panel",
    "crumbs-demo-quick-buttons button",
    "crumbs-demo-settings",
  ]) {
    const escaped = selector.replaceAll(" ", "\\s*");
    const rule = css.match(new RegExp(`\\.${escaped}\\{([^}]+)\\}`));
    assert.ok(rule, `Missing ${selector} rule`);
    assert.match(
      rule[1],
      /(?:^|;)backdrop-filter:var\(--crumbs-glass-filter\)/,
      `${selector} lost its standard backdrop-filter during the build`,
    );
  }
});

test("marketing pages share navigation and preserve install attribution", async () => {
  for (const [route, campaign] of [
    ["", "landing_page"],
    ["features", "features_page"],
    ["sample-article", "site"],
    ["contact", "site"],
    ["privacy", "site"],
    ["changelog", "site"],
  ]) {
    const html = await readFile(path.join(dist, route, "index.html"), "utf8");
    const header = html.split('<nav class="header-nav"')[1].split("<main")[0];
    for (const path of ["features", "help"])
      assert.ok(header.includes(`href="/${path}/"`), route);
    assert.equal(
      header.includes('href="/changelog/"'),
      route !== "" && route !== "features",
      route,
    );
    assert.ok(
      html
        .split('<footer class="site-footer">')[1]
        .includes('href="/changelog/"'),
      route,
    );
    assert.ok(
      header.includes(
        `utm_campaign=${campaign}&amp;utm_content=header_install`,
      ),
      route,
    );
  }
});

test("help pages omit GitHub repository links", async () => {
  for (const route of requiredRoutes.filter((route) =>
    route.startsWith("help/"),
  )) {
    const html = await readFile(path.join(dist, route, "index.html"), "utf8");
    assert.doesNotMatch(
      html,
      /Crumbs on GitHub|href="https:\/\/github.com\/k-veloso\/crumbs-app(?:\/|")/,
      route,
    );
  }
});

test("the sample article serves a responsive WebP trail illustration", async () => {
  const html = await readFile(
    path.join(dist, "sample-article/index.html"),
    "utf8",
  );
  const image = html.match(/<img[^>]+crumb-trail[^>]*>/)?.[0];
  assert.ok(image);
  assert.match(image, /src="[^"]+\.webp"/);
  assert.match(image, /srcset="[^"]+\.webp 1760w/);
  assert.match(image, /loading="lazy"/);
  assert.doesNotMatch(image, /\.jpe?g/);
});

test("changelog offers the shared outline toggle without a demo prompt", async () => {
  const html = await readFile(
    path.join(dist, "changelog", "index.html"),
    "utf8",
  );
  assert.match(html, /data-crumbs-demo-root/);
  assert.match(html, /data-crumbs-demo-trigger/);
  assert.match(html, /<h2 id="v100/);
  assert.match(html, /<h3 id="page-outlines"/);
  assert.doesNotMatch(html, /data-crumbs-demo-activate/);
  assert.doesNotMatch(html, /crumbs-demo-help-prompt/);
});

test("help guides show labeled extension icons without adding interactive controls", async () => {
  for (const guide of [
    "getting-started",
    "chatgpt",
    "markdown-reader",
    "json-reader",
    "shortcuts",
    "troubleshooting",
  ]) {
    const html = await readFile(
      path.join(dist, "help", guide, "index.html"),
      "utf8",
    );
    assert.match(html, /class="help-control /, guide);
    assert.match(
      html,
      /data-help-icon="[^"]+" aria-hidden="true" focusable="false"/,
      guide,
    );
    assert.doesNotMatch(html, /<HelpControl|\*\*Settings\*\*/, guide);
  }
  const gettingStarted = await readFile(
    path.join(dist, "help", "getting-started", "index.html"),
    "utf8",
  );
  for (const icon of [
    "settings",
    "pin",
    "unpin",
    "search",
    "copy",
    "top",
    "bottom",
    "info",
  ]) {
    assert.ok(gettingStarted.includes(`data-help-icon="${icon}"`), icon);
  }
  assert.match(gettingStarted, /id="copy-a-section-link"/);
});

test("both reader guides identify the Rendered and Raw view icons", async () => {
  for (const guide of ["markdown-reader", "json-reader"]) {
    const html = await readFile(
      path.join(dist, "help", guide, "index.html"),
      "utf8",
    );
    assert.match(
      html,
      /<strong>Rendered<\/strong><svg[^>]+data-help-icon="view-rendered"/,
      guide,
    );
    assert.match(
      html,
      /<strong>Raw<\/strong><svg[^>]+data-help-icon="view-raw"/,
      guide,
    );
  }
});

test("structured data describes public pages and excludes redirects and 404", async () => {
  const sitemap = await readFile(path.join(dist, "sitemap-0.xml"), "utf8");
  for (const file of (await walk(dist)).filter((file) =>
    file.endsWith(".html"),
  )) {
    const route = routeForHtml(file);
    const url = siteOrigin + route;
    const html = await readFile(file, "utf8");
    const scripts = [
      ...html.matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
      ),
    ];
    const listed = sitemap.includes(`<loc>${url}</loc>`);
    assert.equal(
      html.split("https://static.cloudflareinsights.com/beacon.min.js").length -
        1,
      listed ? 1 : 0,
      route,
    );
    assert.equal(scripts.length, listed ? 1 : 0, route);
    if (!listed) continue;
    const data = JSON.parse(scripts[0][1]);
    assert.equal(data["@context"], "https://schema.org");
    const byType = (type) =>
      data["@graph"].find((node) => node["@type"] === type);
    if (route === "/") {
      assert.equal(byType("WebSite").url, url);
      const app = byType("SoftwareApplication");
      assert.equal(app.name, "Crumbs");
      assert.equal(app.offers.price, 0);
      assert.equal(app.isAccessibleForFree, true);
      assert.ok(html.includes(app.downloadUrl + "?utm_source="));
      assert.equal(new URL(app.downloadUrl).search, "");
    } else {
      const trail = byType("BreadcrumbList").itemListElement;
      assert.equal(trail.at(-1).item, url);
      assert.equal(trail[0].item, siteOrigin + "/");
      if (route.startsWith("/help/") && route !== "/help/")
        assert.equal(trail[1].item, siteOrigin + "/help/");
      if (route === "/sample-article/")
        assert.equal(byType("Article").url, url);
    }
  }
});

test("sitemap pages have distinct metadata and accessible preview images", async () => {
  const titles = new Set();
  const descriptions = new Set();
  const sitemap = await readFile(path.join(dist, "sitemap-0.xml"), "utf8");
  for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const route = new URL(url).pathname;
    const html = await readFile(path.join(dist, route, "index.html"), "utf8");
    assert.ok(html.includes(`rel="canonical" href="${url}"`), route);
    assert.doesNotMatch(html, /name="robots" content="[^"]*noindex/i, route);
    assert.equal(html.match(/<h1\b/g)?.length, 1, route);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/name="description" content="([^"]+)"/)?.[1];
    assert.ok(title && !titles.has(title), route);
    assert.ok(description && !descriptions.has(description), route);
    titles.add(title);
    descriptions.add(description);
    const image = new URL(
      html.match(/property="og:image" content="([^"]+)"/)?.[1],
    );
    assert.equal(image.origin, siteOrigin);
    assert.ok(await exists(path.join(dist, image.pathname)), route);
    assert.match(html, /property="og:image:alt" content="[^"]+"/, route);
    assert.ok(
      html.includes(`name="twitter:image" content="${image.href}"`),
      route,
    );
  }
  const missing = await readFile(path.join(dist, "404.html"), "utf8");
  assert.match(missing, /name="robots" content="noindex"/);
});
