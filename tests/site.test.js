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
  assert.equal(products.length, 32);
  assert.deepEqual(products.reduce((counts, product) => {
    counts[product.category] = (counts[product.category] || 0) + 1;
    return counts;
  }, {}), {
    "Racing suits": 3,
    "Motorcycle jackets": 4,
    "Casual jackets": 17,
    "Bags": 8
  });
  const ridingJackets = new Set(["jacket-1", "jacket-2", "jacket-3", "jacket-20"]);
  for (const product of products) {
    assert.ok(product.name && product.description && product.tag);
    assert.equal(product.priceCents, null, `${product.id} has no invented price`);
    assert.equal(product.sizesConfirmed, false);
    assert.ok(product.sizes.length > 0);
    assert.ok(fs.existsSync(path.join(site, product.image)), `${product.image} exists`);
    assert.ok(fs.existsSync(path.join(site, product.imageLarge)), `${product.imageLarge} exists`);
    assert.ok(product.gallery.length > 0, `${product.id} has a photo gallery`);
    assert.equal(product.image, product.gallery[0].thumbnail, `${product.id} card image starts its gallery`);
    assert.equal(product.imageLarge, product.gallery[0].full, `${product.id} detail image starts its gallery`);
    assert.equal(product.imageWidth, product.gallery[0].thumbnailWidth);
    assert.equal(product.imageLargeWidth, product.gallery[0].fullWidth);
    for (const photo of product.gallery) {
      assert.ok(Number.isInteger(photo.thumbnailWidth) && photo.thumbnailWidth > 0);
      assert.ok(Number.isInteger(photo.fullWidth) && photo.fullWidth > 0);
      for (const imagePath of [photo.thumbnail, photo.full]) {
        assert.ok(!imagePath.endsWith(".svg"), `${product.id} uses supplied photos, not concept art`);
        assert.ok(fs.existsSync(path.join(site, imagePath)), `${imagePath} exists`);
      }
    }
    if (product.id.startsWith("jacket-")) {
      assert.equal(product.category, ridingJackets.has(product.id) ? "Motorcycle jackets" : "Casual jackets");
    }
    assert.ok(fs.existsSync(path.join(site, `product-${product.id}.html`)), `${product.id} page exists`);
    assert.ok(
      fs.readFileSync(path.join(site, `product-${product.id}.html`), "utf8").includes(`data-product-id="${product.id}"`),
      `${product.id} page loads its product`
    );
  }
  assert.ok(products.every((product) => product.category !== "Leather pants"), "no unpictured sample pants remain");
});

test("product photos are optimized JPEG variants with uncropped light-background styling", () => {
  const imageRoot = path.join(site, "images", "products");
  const imageFiles = [];
  function collectImages(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) collectImages(target);
      else imageFiles.push(target);
    }
  }
  collectImages(imageRoot);
  assert.equal(imageFiles.length, 554);
  for (const imageFile of imageFiles) {
    assert.equal(path.extname(imageFile), ".jpg");
    assert.ok(fs.statSync(imageFile).size < 600 * 1024, `${path.relative(site, imageFile)} is under 600 KB`);
  }
  const styles = fs.readFileSync(path.join(site, "styles.css"), "utf8");
  assert.match(styles, /\.product-image\s*\{[^}]*object-fit:\s*contain/);
  assert.match(styles, /\.detail-visual\s*>\s*img\s*\{[^}]*object-fit:\s*contain/);
  assert.match(styles, /\.category-tile img\s*\{[^}]*object-fit:\s*contain/);
  assert.match(styles, /\.hero-photo-stack \.hero-photo > img\s*\{[^}]*object-fit:\s*contain/);
  assert.match(styles, /\.about-art img\s*\{[^}]*object-fit:\s*contain/);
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

test("site header and footer brand links use the supplied logo image", () => {
  assert.ok(fs.existsSync(path.join(site, "images", "logo.png")));
  for (const page of pages) {
    const html = fs.readFileSync(path.join(site, page), "utf8");
    const brandLinks = [...html.matchAll(/<a class="brand[^"]*"[^>]*>.*?<\/a>/g)]
      .map(([brandLink]) => brandLink);
    for (const brandLink of brandLinks) {
      assert.match(brandLink, /<img class="brand-logo" src="images\/logo\.png" alt="INFLATE Sports">/);
      assert.doesNotMatch(brandLink, /brand-symbol|brand-name/);
    }
  }
});

test("homepage product categories use photos and match the catalog filters", () => {
  const homepage = fs.readFileSync(path.join(site, "index.html"), "utf8");
  assert.doesNotMatch(homepage, /images\/[^"]+\.svg/);
  for (const category of ["Racing suits", "Motorcycle jackets", "Casual jackets", "Bags"]) {
    assert.ok(homepage.includes(`data-category-jump="${category}"`), `${category} has a photo category tile`);
    assert.ok(homepage.includes(`data-filter="${category}"`), `${category} has a product filter`);
  }
  assert.match(homepage, /images\/products\/[^"]+-\d+\/\d+-thumb\.jpg/);
});

test("every local link, stylesheet, script, and image resolves within the static site", () => {
  for (const page of pages) {
    const html = fs.readFileSync(path.join(site, page), "utf8");
    assert.doesNotMatch(html, /\bsrc="[^"]+\.svg(?:[?#][^"]*)?"/i, `${page} uses photographic image assets`);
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
