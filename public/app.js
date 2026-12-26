const state = {
  products: [],
  config: { contactEmail: "", socialLinks: {} },
  cart: loadCart(),
  enquiryText: ""
};

const productGrid = document.querySelector("#product-grid");
const cartRoot = document.querySelector("#cart-root");
const enquiryRoot = document.querySelector("#enquiry-root");
let toastTimer;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("inflate-sports-cart") || "[]");
    return Array.isArray(saved)
      ? saved.filter((item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.size === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 99
      )
      : [];
  } catch {
    return [];
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function imageSrcset(thumbnail, thumbnailWidth, full, fullWidth) {
  if (
    Number.isInteger(thumbnailWidth) &&
    Number.isInteger(fullWidth) &&
    thumbnailWidth > 0 &&
    fullWidth > thumbnailWidth
  ) {
    return `${thumbnail} ${thumbnailWidth}w, ${full} ${fullWidth}w`;
  }
  return "";
}

function formatPrice(product) {
  if (!Number.isInteger(product.priceCents) || product.priceCents < 1) return "Price to be confirmed";
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: product.currency || "EUR"
  }).format(product.priceCents / 100);
}

function mountCart() {
  if (!cartRoot) return;
  cartRoot.innerHTML = `
    <div class="drawer-backdrop" id="drawer-backdrop" hidden></div>
    <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping bag" aria-hidden="true">
      <div class="drawer-heading"><div><div class="eyebrow eyebrow-dark">INFLATE SPORTS / YOUR BAG</div><h2>Selected gear <span id="drawer-count">(0)</span></h2></div><button class="icon-button" id="cart-close" aria-label="Close shopping bag">×</button></div>
      <div class="cart-items" id="cart-items"></div>
      <div class="cart-bottom"><div class="cart-total"><span>Estimated total</span><strong id="cart-subtotal">—</strong></div><p class="cart-note" id="cart-note">This preview does not accept payment.</p><button class="button button-red checkout-button" id="checkout-button" disabled>Create order enquiry <span aria-hidden="true">↗</span></button><button class="continue-shopping" id="continue-shopping">Continue exploring</button></div>
    </aside>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  `;
}

function mountEnquiry() {
  if (!enquiryRoot) return;
  enquiryRoot.innerHTML = `
    <div class="enquiry-backdrop" id="enquiry-backdrop" hidden></div>
    <section class="enquiry-modal" id="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title" aria-hidden="true">
      <button class="icon-button enquiry-close" id="enquiry-close" aria-label="Close order enquiry">×</button>
      <div id="enquiry-form-view">
        <div class="eyebrow eyebrow-dark"><span class="red-dot"></span> NO PAYMENT / NO ORDER PLACED</div>
        <h2 id="enquiry-title">Prepare an<br><span>order enquiry.</span></h2>
        <p class="enquiry-intro">This is a checkout demonstration. It creates a draft on your device only; no payment is taken and nothing is sent to the store.</p>
        <div class="enquiry-items" id="enquiry-items"></div>
        <form id="order-enquiry-form" class="enquiry-form">
          <label>Your name<input name="name" autocomplete="name" maxlength="120" required></label>
          <label>Email address<input name="email" type="email" autocomplete="email" maxlength="254" required></label>
          <label>Country (optional)<input name="country" autocomplete="country-name" maxlength="80"></label>
          <label>Note to the team (optional)<textarea name="note" rows="3" maxlength="1000"></textarea></label>
          <button class="button button-red" type="submit">Create enquiry draft <span>↗</span></button>
        </form>
      </div>
      <div id="enquiry-result" hidden>
        <div class="eyebrow eyebrow-dark"><span class="red-dot"></span> YOUR DRAFT IS READY</div>
        <h2>Nothing was<br><span>submitted.</span></h2>
        <p class="enquiry-intro">Copy this enquiry and send it to the store when contact details are available. No order has been placed and no payment was taken.</p>
        <textarea class="order-preview" id="order-preview" rows="12" readonly aria-label="Order enquiry draft"></textarea>
        <div class="enquiry-actions"><button class="button button-red" id="copy-enquiry">Copy enquiry</button><a class="button button-outline" id="email-enquiry" href="#" hidden>Open email draft</a></div>
        <div class="form-status" id="enquiry-status" role="status" aria-live="polite"></div>
      </div>
    </section>
  `;
}

function cartDetails() {
  return state.cart
    .map((item) => ({
      ...item,
      product: state.products.find((product) => product.id === item.id)
    }))
    .filter((item) => item.product);
}

function saveCart() {
  try {
    localStorage.setItem("inflate-sports-cart", JSON.stringify(state.cart));
  } catch {
    showToast("Your browser could not save the bag between visits.");
  }
  renderCart();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function addToCart(product, size) {
  if (!product.sizes.includes(size)) return;
  const existing = state.cart.find((item) => item.id === product.id && item.size === size);
  if (existing) {
    if (existing.quantity >= 99) return showToast("Maximum quantity per size is 99.");
    existing.quantity += 1;
  } else {
    state.cart.push({ id: product.id, size, quantity: 1 });
  }
  saveCart();
  showToast(`${product.name} · ${size} added to your bag.`);
}

function productPageUrl(product) {
  return `product-${encodeURIComponent(product.id)}.html`;
}

function renderProducts() {
  if (!productGrid) return;
  if (!state.products.length) {
    productGrid.innerHTML = '<div class="loading-card">The collection could not be loaded. Refresh to try again.</div>';
    return;
  }

  productGrid.innerHTML = state.products.map((product, index) => `
    <article class="product-card" data-category="${escapeHtml(product.category)}">
      <a class="product-image-wrap" href="${productPageUrl(product)}" aria-label="View ${escapeHtml(product.name)}">
        <img class="product-image" src="${escapeHtml(product.image)}" srcset="${escapeHtml(imageSrcset(product.image, product.imageWidth, product.imageLarge, product.imageLargeWidth))}" sizes="(max-width: 620px) 46vw, (max-width: 900px) 46vw, 30vw" alt="${escapeHtml(product.name)} product photo" loading="lazy" decoding="async">
        <span class="product-tag">${escapeHtml(product.tag)}</span>
        <span class="product-index">IS / ${String(index + 1).padStart(2, "0")}</span>
      </a>
      <div class="product-info">
        <div class="product-category">${escapeHtml(product.category)}</div>
        <div class="product-title-row"><h3><a href="${productPageUrl(product)}">${escapeHtml(product.name)}</a></h3></div>
        <p class="product-description">${escapeHtml(product.description)}</p>
        <div class="product-meta"><span>PRICE</span><strong>${escapeHtml(formatPrice(product))}</strong></div>
        <div class="product-meta product-sizes"><span>SIZE OPTIONS · PREVIEW</span><strong>${product.sizes.map(escapeHtml).join(" / ")}</strong></div>
        <a class="product-link" href="${productPageUrl(product)}">View product <span aria-hidden="true">↗</span></a>
      </div>
    </article>
  `).join("");
}

function renderProductDetail() {
  const root = document.querySelector("#product-detail");
  if (!root) return;
  const productId = document.body.dataset.productId;
  const product = state.products.find((item) => item.id === productId);
  if (!product) {
    root.innerHTML = '<div class="loading-card">Product could not be found. <a href="index.html#collection">Return to the collection.</a></div>';
    return;
  }

  document.title = `${product.name} — INFLATE Sports`;
  const breadcrumb = document.querySelector("#breadcrumb-name");
  if (breadcrumb) breadcrumb.textContent = product.name.toUpperCase();
  const gallery = product.gallery?.length
    ? product.gallery
    : [{ thumbnail: product.image, full: product.imageLarge || product.image }];
  const firstSrcset = imageSrcset(gallery[0].thumbnail, gallery[0].thumbnailWidth, gallery[0].full, gallery[0].fullWidth);
  root.innerHTML = `
    <div class="detail-gallery">
      <div class="detail-visual"><img id="detail-main-image" src="${escapeHtml(gallery[0].full)}" srcset="${escapeHtml(firstSrcset)}" sizes="(max-width: 620px) 90vw, 48vw" alt="${escapeHtml(product.name)} product photo 1" fetchpriority="high" decoding="async"><span class="detail-stamp">INFLATE<br>SPORTS</span><span class="detail-index">PRODUCT / ${escapeHtml(product.tag)}</span></div>
      <div class="detail-thumbnails" role="group" aria-label="${escapeHtml(product.name)} photos">
        ${gallery.map((image, index) => `<button class="detail-thumbnail${index === 0 ? " is-active" : ""}" type="button" data-gallery-thumb="${index}" aria-label="Show photo ${index + 1} of ${gallery.length}" aria-pressed="${index === 0}"><img src="${escapeHtml(image.thumbnail)}" alt="" loading="lazy" decoding="async"></button>`).join("")}
      </div>
    </div>
    <div class="detail-copy">
      <div class="eyebrow eyebrow-dark"><span class="red-dot"></span> ${escapeHtml(product.category.toUpperCase())}</div>
      <h1>${escapeHtml(product.name)}</h1>
      <div class="detail-price">${escapeHtml(formatPrice(product))}</div>
      <p class="detail-description">${escapeHtml(product.description)}</p>
      <div class="preview-notice detail-preview">CATALOGUE PREVIEW <span>Confirm pricing, size availability, specifications and stock before sale.</span></div>
      <label class="size-label" for="product-size">Select size <span>Preview options; verify before sale</span></label>
      <select id="product-size" class="size-select">${product.sizes.map((size) => `<option value="${escapeHtml(size)}">${escapeHtml(size)}</option>`).join("")}</select>
      <button class="button button-red detail-add" id="detail-add">Add to bag <span aria-hidden="true">+</span></button>
      <p class="detail-footnote">The bag prepares an enquiry only. No order or payment is submitted.</p>
      <div class="detail-accordion"><details><summary>Product details <span>+</span></summary><p>${escapeHtml(product.description)}</p></details><details><summary>Fit & sizing <span>+</span></summary><p>Size choices are preview options only. Confirm the real size range and fit notes with the store before ordering.</p></details><details><summary>Shipping & returns <span>+</span></summary><p>Shipping destinations, delivery estimates and return terms are not yet configured. Check the store policies before ordering when sales open.</p></details></div>
    </div>
  `;
  const mainImage = root.querySelector("#detail-main-image");
  root.querySelectorAll("[data-gallery-thumb]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.galleryThumb);
      const image = gallery[index];
      if (!image) return;
      mainImage.src = image.full;
      mainImage.srcset = imageSrcset(image.thumbnail, image.thumbnailWidth, image.full, image.fullWidth);
      mainImage.alt = `${product.name} product photo ${index + 1}`;
      root.querySelectorAll("[data-gallery-thumb]").forEach((thumbnail) => {
        const selected = thumbnail === button;
        thumbnail.classList.toggle("is-active", selected);
        thumbnail.setAttribute("aria-pressed", String(selected));
      });
    });
  });
  document.querySelector("#detail-add").addEventListener("click", () => {
    addToCart(product, document.querySelector("#product-size").value);
    setDrawer(true);
  });
}

function renderCart() {
  const list = document.querySelector("#cart-items");
  if (!list) return;
  const items = cartDetails();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = count; });
  document.querySelector("#drawer-count").textContent = `(${count})`;

  if (!items.length) {
    list.innerHTML = '<div class="cart-empty">Your bag is ready.<br>Explore the INFLATE Sports collection.</div>';
    document.querySelector("#cart-subtotal").textContent = "—";
    document.querySelector("#cart-note").textContent = "Add gear to prepare an order enquiry.";
    document.querySelector("#checkout-button").disabled = true;
    return;
  }

  list.innerHTML = items.map(({ product, size, quantity }) => `
    <div class="cart-row">
      <img src="${escapeHtml(product.image)}" alt="" loading="lazy" decoding="async">
      <div class="cart-row-info"><h3>${escapeHtml(product.name)}</h3><p>Size ${escapeHtml(size)} · ${escapeHtml(formatPrice(product))}</p>
        <div class="quantity-control"><button data-quantity="${escapeHtml(product.id)}" data-size="${escapeHtml(size)}" data-change="-1" aria-label="Remove one">−</button><span>${quantity}</span><button data-quantity="${escapeHtml(product.id)}" data-size="${escapeHtml(size)}" data-change="1" aria-label="Add one">+</button></div>
      </div>
      <button class="cart-remove" data-remove="${escapeHtml(product.id)}" data-size="${escapeHtml(size)}" aria-label="Remove ${escapeHtml(product.name)} size ${escapeHtml(size)}">Remove</button>
    </div>
  `).join("");

  const priced = items.every(({ product }) => Number.isInteger(product.priceCents) && product.priceCents > 0);
  const subtotal = items.reduce((sum, { product, quantity }) => sum + (product.priceCents || 0) * quantity, 0);
  document.querySelector("#cart-subtotal").textContent = priced
    ? new Intl.NumberFormat("en-IE", { style: "currency", currency: items[0].product.currency || "EUR" }).format(subtotal / 100)
    : "Prices to be confirmed";
  document.querySelector("#checkout-button").disabled = false;
  document.querySelector("#cart-note").textContent = priced
    ? "Demo only. No payment is taken; prices and shipping must be confirmed by the store."
    : "Demo only. Prices and shipping will be confirmed by the store; no payment is taken.";
}

function setDrawer(open) {
  const drawer = document.querySelector("#cart-drawer");
  if (!drawer) return;
  drawer.classList.toggle("is-open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  document.querySelector("#drawer-backdrop").hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) document.querySelector("#cart-close").focus();
}

function setEnquiry(open) {
  const modal = document.querySelector("#enquiry-modal");
  if (!modal) return;
  modal.classList.toggle("is-open", open);
  modal.setAttribute("aria-hidden", String(!open));
  document.querySelector("#enquiry-backdrop").hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    document.querySelector("#enquiry-form-view").hidden = false;
    document.querySelector("#enquiry-result").hidden = true;
    document.querySelector("#enquiry-items").innerHTML = cartDetails().map(({ product, size, quantity }) =>
      `<div class="enquiry-item"><span>${quantity} × ${escapeHtml(product.name)} / ${escapeHtml(size)}</span><strong>${escapeHtml(formatPrice(product))}</strong></div>`
    ).join("");
    document.querySelector("#order-enquiry-form").reset();
    document.querySelector("#order-enquiry-form [name=name]").focus();
  }
}

function createOrderEnquiry(values) {
  const reference = `IS-${Date.now().toString(36).toUpperCase()}`;
  const items = cartDetails().map(({ product, size, quantity }) =>
    `- ${quantity} × ${product.name} | Size ${size} | ${formatPrice(product)}`
  );
  return [
    "INFLATE SPORTS — ORDER ENQUIRY (DEMO ONLY)",
    `Reference: ${reference}`,
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Country: ${values.country.trim() || "Not provided"}`,
    "",
    "Requested items:",
    ...items,
    "",
    "Price, availability, shipping, taxes and delivery are to be confirmed by INFLATE Sports.",
    "This enquiry is not an order. No payment was taken.",
    "",
    `Customer note: ${values.note.trim() || "None"}`
  ].join("\n");
}

function makeMailto(address, subject, body) {
  const encodedAddress = encodeURIComponent(address).replace(/%40/gi, "@");
  return `mailto:${encodedAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function copyText(text, textarea) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Use the focused textarea fallback when clipboard permission is unavailable.
  }
  if (textarea) {
    textarea.focus();
    textarea.select();
    return Boolean(document.execCommand && document.execCommand("copy"));
  }
  return false;
}

function setupCart() {
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-cart-open]")) setDrawer(true);
    if (event.target.closest("#cart-close, #continue-shopping, #drawer-backdrop")) setDrawer(false);
    if (event.target.closest("#checkout-button")) {
      if (cartDetails().length) {
        setDrawer(false);
        setEnquiry(true);
      }
    }
    if (event.target.closest("#enquiry-close, #enquiry-backdrop")) setEnquiry(false);

    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) {
      state.cart = state.cart.filter((item) =>
        item.id !== removeButton.dataset.remove || item.size !== removeButton.dataset.size
      );
      saveCart();
    }

    const quantityButton = event.target.closest("[data-quantity]");
    if (quantityButton) {
      const item = state.cart.find((entry) =>
        entry.id === quantityButton.dataset.quantity && entry.size === quantityButton.dataset.size
      );
      if (!item) return;
      item.quantity += Number(quantityButton.dataset.change);
      if (item.quantity > 99) item.quantity = 99;
      if (item.quantity < 1) state.cart = state.cart.filter((entry) => entry !== item);
      saveCart();
    }

    if (event.target.closest("#copy-enquiry")) {
      copyText(state.enquiryText, document.querySelector("#order-preview")).then((copied) => {
        document.querySelector("#enquiry-status").textContent = copied
          ? "Enquiry copied. Nothing has been sent to the store."
          : "Select and copy the enquiry text above. Nothing has been sent to the store.";
      });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setDrawer(false);
      setEnquiry(false);
    }
  });

  const orderForm = document.querySelector("#order-enquiry-form");
  orderForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(orderForm).entries());
    state.enquiryText = createOrderEnquiry(values);
    document.querySelector("#order-preview").value = state.enquiryText;
    document.querySelector("#enquiry-form-view").hidden = true;
    document.querySelector("#enquiry-result").hidden = false;
    const emailLink = document.querySelector("#email-enquiry");
    if (isValidEmail(state.config.contactEmail)) {
      emailLink.href = makeMailto(state.config.contactEmail, "INFLATE Sports order enquiry", state.enquiryText);
      emailLink.hidden = false;
      document.querySelector("#enquiry-status").textContent = "Open the email draft and send it yourself. No payment is taken.";
    } else {
      emailLink.hidden = true;
      document.querySelector("#enquiry-status").textContent = "The store email is not configured. Copy this draft and contact the store when its email address is available.";
    }
    document.querySelector("#copy-enquiry").focus();
  });
}

function setupFilters() {
  function applyFilter(category) {
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.filter === category);
    });
    document.querySelectorAll(".product-card").forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
    document.querySelector("#collection")?.scrollIntoView({ behavior: "smooth" });
  }

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
  });
  document.querySelectorAll("[data-category-jump]").forEach((link) => {
    link.addEventListener("click", () => applyFilter(link.dataset.categoryJump));
  });
}

function setupNavigation() {
  const toggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector("#main-navigation");
  if (!toggle || !navigation) return;
  const closeMenu = () => {
    navigation.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation menu");
  };
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    navigation.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  });
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

function isValidEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setupContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;
  if (new URLSearchParams(window.location.search).get("topic") === "custom") {
    form.elements.subject.value = "Custom racing apparel enquiry";
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.querySelector("#contact-status");
    const fallback = document.querySelector("#contact-copy-wrap");
    const fallbackText = document.querySelector("#contact-copy");
    const fields = Object.fromEntries(new FormData(form).entries());
    const message = [
      "INFLATE SPORTS WEBSITE ENQUIRY",
      `Name: ${fields.name.trim()}`,
      `Email: ${fields.email.trim()}`,
      `Subject: ${fields.subject.trim()}`,
      "",
      fields.message.trim()
    ].join("\n");

    if (isValidEmail(state.config.contactEmail)) {
      window.location.href = makeMailto(state.config.contactEmail, fields.subject.trim(), message);
      status.textContent = "Your email app should open with a draft. Review it and press Send there; nothing is sent automatically.";
      return;
    }

    fallbackText.value = message;
    fallback.hidden = false;
    const copied = await copyText(message, fallbackText);
    status.textContent = copied
      ? "Message copied. The store email is not configured, so nothing was sent."
      : "The store email is not configured. Select and copy the message below; nothing was sent.";
  });
}

function renderSocialLinks() {
  const root = document.querySelector("#social-links");
  if (!root) return;
  const entries = Object.entries(state.config.socialLinks || {}).filter(([, url]) =>
    typeof url === "string" && /^https:\/\/[^\s]+$/i.test(url)
  );
  root.replaceChildren();
  if (!entries.length) {
    const label = document.createElement("span");
    label.className = "social-empty";
    label.textContent = "SOCIAL PROFILES COMING SOON";
    root.append(label);
    return;
  }
  for (const [label, url] of entries) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    root.append(link);
  }
}

async function loadStore() {
  try {
    const [productsResponse, configResponse] = await Promise.all([
      fetch("data/products.json"),
      fetch("data/store-config.json")
    ]);
    if (!productsResponse.ok || !configResponse.ok) throw new Error("Store data could not be loaded.");
    const products = await productsResponse.json();
    const config = await configResponse.json();
    if (!Array.isArray(products) || !products.length) throw new Error("Product catalog is empty.");
    state.products = products;
    state.config = {
      contactEmail: typeof config.contactEmail === "string" ? config.contactEmail : "",
      socialLinks: config.socialLinks && typeof config.socialLinks === "object" ? config.socialLinks : {}
    };
    const total = document.querySelector("#product-total");
    if (total) total.textContent = String(products.length).padStart(2, "0");
    renderProducts();
    renderProductDetail();
    renderCart();
    renderSocialLinks();
    const contactAddress = document.querySelector("#contact-address");
    if (contactAddress && isValidEmail(state.config.contactEmail)) {
      const link = document.createElement("a");
      link.href = `mailto:${state.config.contactEmail}`;
      link.textContent = state.config.contactEmail;
      contactAddress.replaceChildren(link);
    }
  } catch {
    if (productGrid) productGrid.innerHTML = '<div class="loading-card">The collection could not be loaded. Refresh to try again.</div>';
    const detail = document.querySelector("#product-detail");
    if (detail) detail.innerHTML = '<div class="loading-card">Product details could not be loaded. Refresh to try again.</div>';
    showToast("Store data could not be loaded. Please try again later.");
  }
}

mountCart();
mountEnquiry();
setupCart();
setupFilters();
setupNavigation();
setupContactForm();
document.querySelectorAll("[data-year]").forEach((element) => { element.textContent = new Date().getFullYear(); });
loadStore();
