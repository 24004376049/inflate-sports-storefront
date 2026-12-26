# INFLATE SPORTS — GitHub Pages storefront

A static, responsive storefront for INFLATE SPORTS with 32 individual product pages, photo galleries, category filters, About Us, Contact, FAQ, and a local shopping bag.

**This project is static HTML, CSS, JavaScript and JSON.** GitHub Pages serves it directly; the deployed site does not run Node.js, a backend, a database, SMTP, Stripe, or a paid web server. There is no startup file. The GitHub Actions workflow uses Node.js 20 only for static checks before deployment.

The homepage keeps the supplied INFLATE Sports jacket gallery. The 32 product groups use all 277 supplied still photos from the Jackets, Suits and Bags folders; short videos, the standalone `Size.jpeg` guide and unrelated PDF were not published. Images contained inside selected product folders remain in those product galleries. Photos were resized and recompressed as uncropped JPEGs on a light display surface. Prices are intentionally unset (`null`), and the displayed size options are explicitly unconfirmed. The cart and demo order-enquiry flow work in the browser, but they do not place orders or collect payment.

## What works in this static version

- Responsive black, white and red INFLATE SPORTS branding with mobile navigation and reduced-motion support.
- Homepage product-photography gallery featuring the supplied jacket front, rear and profile references.
- Product category browsing and a gallery page for each of 3 racing suits, 4 motorcycle jackets, 17 casual jackets and 8 bags.
- Editable product names, descriptions, size options and EUR prices in `public/data/products.json`. Prices remain blank and sizes unconfirmed until the owner supplies real store details.
- Shopping bag with size-specific quantities stored in the visitor's browser using `localStorage`.
- Demo checkout that creates an order-enquiry draft on the visitor's device. It can open an email draft if a store email is configured, or the customer can copy the enquiry. **Nothing is sent to the website and no payment is taken.**
- Contact form that prepares an email draft on the customer's device. Without a configured contact email, it copies the message locally for the customer to send themselves.
- FAQ and About Us pages, configurable official social links, and a GitHub Actions Pages deployment workflow.

## Publish with GitHub Pages

The GitHub repository and Pages workflow are already configured. The workflow at `.github/workflows/pages.yml` runs the static tests with Node.js 20 and deploys `public/` whenever changes are pushed to `main`.

Current project URL: `http://inflatesports.me/inflate-sports-storefront/`. GitHub currently reports HTTPS as not enforced; see the domain steps below.

1. Push changes to the repository's `main` branch.
2. Open **Actions** and wait for **Deploy INFLATE Sports to GitHub Pages** to succeed.
3. Use the deployment URL shown in the successful workflow run. GitHub Pages serves the site directly; there is no runtime server or paid hosting requirement.

To preview the site locally, serve `public/` over HTTP so the browser can load the JSON catalog:

```powershell
py -m http.server 8000 --directory public
```

Then open `http://localhost:8000`. On macOS/Linux, use `python3 -m http.server 8000 --directory public`. This is only a local static-file preview server, not part of the deployed app.

The local static checks require Node.js 20, matching the GitHub Actions workflow:

```sh
node --test tests/site.test.js
```

Node is only a development/test tool here; it is not part of the deployed storefront.

## Custom domain and HTTPS

The custom domain is connected to the account-level GitHub Pages site, which serves this project under `/inflate-sports-storefront/`. Do not enter `inflatesports.me` as the custom domain for this project repository: the apex domain is owned by the account-level Pages repository `24004376049.github.io`.

Namecheap's DNS already points `inflatesports.me` to GitHub Pages. No DNS edits are needed for this project-path deployment. HTTPS is not yet enforced because GitHub's certificate must be ready for the domain first:

1. Open **Settings → Pages** in `24004376049.github.io`.
2. Wait until GitHub reports that the certificate for `inflatesports.me` is ready.
3. Enable **Enforce HTTPS** on that Pages settings page. Do not force it while the certificate is invalid or still provisioning.

Official reference: [Managing a custom domain for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Update store content

### Products, pricing and sizes

Edit `public/data/products.json`:

- Update product names and descriptions, set real EUR prices in cents (for example `4590` is €45.90), and replace the unconfirmed `sizes` only with sizes actually available.
- Each `gallery` references the resized photographs under `public/images/products/`; preserve both the thumbnail and full-size paths when editing a product.
- Keep price, sizing, material and protection claims accurate. The current prices are unset and the displayed sizes are not confirmed inventory.

### Contact email and social profiles

Edit `public/data/store-config.json`:

- Set `contactEmail` to the real store inbox. Customers' browsers will open an email draft; the website itself does not receive their form data.
- Add official `https://` profile URLs to the Instagram, Facebook, TikTok or YouTube fields. Unknown profile links are left blank rather than pointing to generic or invented accounts.

### Brand and policies

Review the draft About Us copy and FAQ. Add accurate business identity, shipping/returns information, privacy notices, and any Italian/EU consumer, tax, cookie or legal details needed for the real store. None are invented in this starter.

## Payments and order management

This static site has no payment processor integration and never accepts a card or marks an enquiry as a paid order. A browser-only site cannot safely keep a Stripe secret key or verify payment/order state.

For real online sales, choose one of these paths:

- Use a hosted commerce platform/payment-link product that manages checkout and order records, and link its secure hosted checkout from this storefront; or
- Add a secure serverless function or backend for Stripe Checkout Session creation, signature-verified webhooks, order persistence and fulfillment notifications. Keep all secret credentials only in the provider's server-side secret settings.

Also decide real prices, stock handling, shipping destinations/rates, tax treatment, returns and consumer terms, customer-service processes, and payout account setup before accepting paid orders.

## Project layout

```text
.github/workflows/pages.yml      GitHub Actions deployment
public/index.html                Home and product collection
public/product-*.html            32 product pages and redirects from retired sample URLs
public/about.html                About Us
public/contact.html              Device-side contact email draft
public/faq.html                  Customer FAQ
public/app.js                    Cart, filters, product data, enquiry draft
public/styles.css                Responsive theme and layout
public/data/products.json        Editable static product catalog
public/data/store-config.json    Contact email and official social URLs
public/images/                   Supplied logo/jacket photographs and optimized product galleries
tests/site.test.js               Dependency-free static-site checks
```
