const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

const root = path.resolve(__dirname, "..");
const site = path.join(root, "public");
const pages = fs.readdirSync(site).filter((file) => file.endsWith(".html"));
const products = JSON.parse(fs.readFileSync(path.join(site, "data", "products.json"), "utf8"));

test("GitHub Pages artifact contains all required static pages", () => {
  for (const page of ["index.html", "about.html", "contact.html", "faq.html", "404.html"]) {
    assert.ok(fs.existsSync(path.join(site, page)), `${page} exists`);
  }
  assert.ok(pages.length >= 11, "home, content, and product detail pages are present");
  assert.ok(fs.existsSync(path.join(root, ".github", "workflows", "pages.yml")));
});

test("catalog products have editable prices, size options, images, and individual pages", () => {
  assert.equal(products.length, 6);
  assert.deepEqual(new Set(products.map((product) => product.category)), new Set([
    "Racing suits", "Motorcycle jackets", "Leather pants"
  ]));
  for (const product of products) {
    assert.ok(product.name && product.description && product.tag);
    assert.equal(product.priceCents, null, `${product.id} has no invented price`);
    assert.equal(product.isSampleData, true);
    assert.ok(product.sizes.length > 0);
    assert.ok(fs.existsSync(path.join(site, product.image)), `${product.image} exists`);
    assert.ok(fs.existsSync(path.join(site, `product-${product.id}.html`)), `${product.id} page exists`);
  }
});

test("homepage hero uses supplied jacket photographs instead of the rider illustration", () => {
  const homepage = fs.readFileSync(path.join(site, "index.html"), "utf8");
  assert.doesNotMatch(homepage, /images\/hero-racer\.svg/);
  for (const image of [
    "inflate-jacket-front.jpg",
    "inflate-jacket-back.jpg",
    "inflate-jacket-profile.jpg"
  ]) {
    assert.ok(homepage.includes(`images/${image}`), `${image} is used in the homepage hero`);
    assert.ok(fs.existsSync(path.join(site, "images", image)), `${image} exists`);
  }
});

test("every local link, stylesheet, script, and image resolves within the static site", () => {
  for (const page of pages) {
    const html = fs.readFileSync(path.join(site, page), "utf8");
    for (const [, value] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(value)) continue;
      const [localPath, hash] = value.split("#");
      const [filePath] = localPath.split("?");
      const target = filePath ? path.resolve(site, filePath) : path.join(site, page);
      assert.ok(target === site || target.startsWith(`${site}${path.sep}`), `${page} link stays in site`);
      assert.ok(fs.existsSync(target), `${page} link ${value} resolves`);
      if (hash) {
        const targetHtml = fs.readFileSync(target, "utf8");
        assert.match(targetHtml, new RegExp(`(?:id|name)="${hash.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`), `${page} anchor ${value} exists`);
      }
    }
  }
});

test("site has no backend runtime or payment secrets", () => {
  assert.equal(fs.existsSync(path.join(root, "server.js")), false);
  assert.equal(fs.existsSync(path.join(root, "package.json")), false);
  assert.equal(fs.existsSync(path.join(root, ".env.example")), false);
  assert.doesNotMatch(fs.readFileSync(path.join(site, "app.js"), "utf8"), /\/api\/|sk_(?:live|test)_/);
});
