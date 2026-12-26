# INFLATE SPORTS — GitHub Pages storefront

A static, responsive motorcycle apparel storefront for INFLATE SPORTS. It includes a motorsports-inspired homepage, category browsing, six individual suit/jacket/pants product pages, an About Us page, Contact, FAQ, and a size-aware local shopping bag.

**This project is static HTML, CSS, JavaScript and JSON.** GitHub Pages serves it directly; the deployed site does not run Node.js, a backend, a database, SMTP, Stripe, or a paid web server. The only Node.js reference is the optional repository-file checker and GitHub Actions' build runner.

The homepage jacket gallery uses the owner-supplied INFLATE Sports front, rear and profile photographs. The catalog illustrations and included product copy and sizing remain collection concepts, not verified products or photographic catalog assets. Prices are intentionally unset (`null`) because real prices and inventory were not provided. The cart and demo order-enquiry flow work in the browser, but they do not place orders or collect payment.

## What works in this static version

- Responsive black, white and red INFLATE SPORTS branding with mobile navigation and reduced-motion support.
- Homepage product-photography gallery featuring the supplied jacket front, rear and profile references.
- Product category browsing and individual detail pages for racing suits, leather jackets and leather pants.
- Editable product names, descriptions, size options and EUR prices in `public/data/products.json`.
- Shopping bag with size-specific quantities stored in the visitor's browser using `localStorage`.
- Demo checkout that creates an order-enquiry draft on the visitor's device. It can open an email draft if a store email is configured, or the customer can copy the enquiry. **Nothing is sent to the website and no payment is taken.**
- Contact form that prepares an email draft on the customer's device. Without a configured contact email, it copies the message locally for the customer to send themselves.
- FAQ and About Us pages, configurable official social links, and a GitHub Actions Pages deployment workflow.

## Publish with GitHub Pages

1. Create a GitHub repository for the storefront. Upload/push the project files, including `.github/workflows/pages.yml` and the `public/` folder. This workspace isn't itself a Git repository, so no remote or GitHub Pages setting has been changed for you.
2. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Ensure the default branch is named `main`, or edit the `branches: [main]` line in `.github/workflows/pages.yml` to match your branch.
4. The workflow checks the static files and deploys the contents of `public/` after a push to `main`. You can also start it from the repository's **Actions** tab with **Run workflow**.
5. Once the workflow succeeds, the Pages settings and deployment run show the public URL. GitHub Pages serves the site directly; no Node installation, app server or paid hosting is needed.

To preview the site locally, serve `public/` over HTTP so the browser can load the JSON catalog:

```powershell
py -m http.server 8000 --directory public
```

Then open `http://localhost:8000`. On macOS/Linux, use `python3 -m http.server 8000 --directory public`. This is only a local static-file preview server, not part of the deployed app.

The local static checks can be run with Node.js 18+ using:

```sh
node --test tests/site.test.js
```

Node is only a development/test tool here; it is not part of the deployed storefront.

## Connect `inflatesports.me` through Namecheap

First publish the Pages site. GitHub recommends verifying ownership of the domain in account settings, then adding the custom domain in repository settings **before** changing DNS.

1. (Recommended) In your GitHub account **Settings → Pages → Add a domain**, request verification for `inflatesports.me`. GitHub will show a unique TXT record name and value for your account. Add exactly that TXT record in Namecheap Advanced DNS, wait for it to appear, then finish verification in GitHub. Do not guess or reuse another account's TXT value.
2. In the repository **Settings → Pages → Custom domain**, enter `inflatesports.me`, and save. This workflow deploys a custom artifact; the domain is configured in the GitHub setting.
3. In Namecheap, open **Domain List → Manage → Advanced DNS**. Keep the existing nameservers unless you intentionally change DNS providers. Create these four `A` records for the apex:

   | Type | Host | Value | TTL |
   |---|---|---|---|
   | A | `@` | `185.199.108.153` | Automatic |
   | A | `@` | `185.199.109.153` | Automatic |
   | A | `@` | `185.199.110.153` | Automatic |
   | A | `@` | `185.199.111.153` | Automatic |

4. Recommended IPv6 records (optional): add four `AAAA` records with Host `@` pointing to `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, and `2606:50c0:8003::153`.
5. To support `www.inflatesports.me`, add a `CNAME` record with Host `www` and Value `<YOUR-GITHUB-USERNAME>.github.io` (or your GitHub organization’s Pages host). Use the GitHub Pages default hostname shown for your account, without a repository path.
6. Remove conflicting existing records for `@` or `www` only if they point elsewhere. Keep MX/TXT records used by domain email. Do not add a wildcard record.
7. Wait for DNS propagation (it can take up to 24 hours). Confirm the domain is active in **Settings → Pages**, then enable **Enforce HTTPS** when GitHub offers it.

These are GitHub Pages' published DNS targets; Namecheap is only the DNS editor in this setup, not the web host. If DNS is managed somewhere other than Namecheap's Advanced DNS, make the equivalent record changes at the active DNS provider.

Official reference: [Managing a custom domain for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Update store content

### Products, pricing and sizes

Edit `public/data/products.json`:

- Replace all sample product names/descriptions/sizes and `images/*.svg` concept art with your confirmed products, actual size chart and own product photography.
- Change `priceCents` from `null` to the real EUR amount in cents (for example `4590` is €45.90) only after setting your price.
- Keep all price, sizing, material and protection claims accurate. The current item copy and six-size ranges are marked sample data; do not present them as verified specs or stock.

The SVGs are original illustrations made for this starter, not commercial product photography. Replace them with images you own or have permission to use before launch.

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
public/product-*.html            Individual product pages
public/about.html                About Us
public/contact.html              Device-side contact email draft
public/faq.html                  Customer FAQ
public/app.js                    Cart, filters, product data, enquiry draft
public/styles.css                Responsive theme and layout
public/data/products.json        Editable static product catalog
public/data/store-config.json    Contact email and official social URLs
public/images/                   SVG catalog concepts and supplied jacket photographs
tests/site.test.js               Dependency-free static-site checks
```
