/**
 * PAULYON — app.js v2
 * Initialisation : données -> rendu -> filtres -> panier -> i18n.
 * Les données viennent de /data.json et /traduction.json.
 */

if (localStorage.getItem("theme") === "light") {
  document.documentElement.classList.add("light-theme");
}

const state = {
  translations: {},
  dataConfig: {},
  currentLanguage: localStorage.getItem("lang") || "fr",
  cart: JSON.parse(localStorage.getItem("cart") || "[]"),
  activeCategory: "all",
  searchQuery: ""
};

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */

/** Libellé traduit avec repli français (composants rendus par JS). */
function t(key, fallback) {
  const dict = state.translations[state.currentLanguage] || state.translations.fr || {};
  return dict[key] || state.translations.fr?.[key] || fallback;
}

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function formatPrice(value, currency) {
  const cur = currency || "HTG";
  const n = Number(value);
  if (!n || n <= 0) return "À confirmer";
  const formatted = new Intl.NumberFormat("fr-FR").format(n);
  return `${formatted} ${cur}`;
}

function waNumber() {
  const raw = state.dataConfig.generalSettings?.whatsappNumber || "50941172815";
  return String(raw).replace(/[^\d]/g, "");
}

async function loadJSON(path) {
  try {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status} sur ${path}`);
    return await res.json();
  } catch (err) {
    console.error(`⚠️ Impossible de charger ${path}:`, err.message);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Navigation / UI                                                     */
/* ------------------------------------------------------------------ */

function toggleSidebar() {
  document.getElementById("sidebar")?.classList.toggle("open");
  document.getElementById("sidebarOverlay")?.classList.toggle("active");
}

function closeAllMenus() {
  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("sidebarOverlay")?.classList.remove("active");
}

function attachNavigationListeners() {
  document.getElementById("hamburgerBtn")?.addEventListener("click", toggleSidebar);
  document.getElementById("sidebarOverlay")?.addEventListener("click", closeAllMenus);
}

function renderSocialLinks() {
  const links = (state.dataConfig.socialLinks || []).filter((s) => s.url);
  document.querySelectorAll("[data-social-slot]").forEach((slot) => {
    slot.innerHTML = links
      .map(
        (s) =>
          `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.platform)}"><i class="${esc(s.iconClass)}"></i></a>`
      )
      .join("");
  });
}

function renderStats() {
  const products = state.dataConfig.products?.length || 0;
  const services = state.dataConfig.services?.length || 0;
  const langs = state.dataConfig.languages?.length || 0;
  const map = {
    "stat-products": products,
    "stat-services": services,
    "stat-languages": langs
  };
  Object.entries(map).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  });
  const sub = document.getElementById("stat-languages-sub");
  if (sub) {
    sub.textContent = (state.dataConfig.languages || [])
      .map((l) => l.short || l.code.toUpperCase())
      .join(" · ");
  }
}

/* ------------------------------------------------------------------ */
/* Internationalisation                                                */
/* ------------------------------------------------------------------ */

function setLanguage(lang) {
  state.currentLanguage = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.setAttribute("lang", lang);

  const dict = state.translations[lang] || state.translations.fr || {};
  const settings = state.dataConfig.generalSettings;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!dict[key]) return;
    el.innerHTML = dict[key]
      .replace("[YEAR]", settings?.copyrightYear || new Date().getFullYear())
      .replace("[SITE_NAME]", settings?.siteName || "PAULYON")
      .replace("[EMAIL]", settings?.emailContact || "contact.paulyon@gmail.com");
  });

  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const spec = el.getAttribute("data-i18n-attr") || "";
    spec.split(";").forEach((part) => {
      const [attrName, key] = part.split(":").map((x) => (x || "").trim());
      if (attrName && key && dict[key]) el.setAttribute(attrName, dict[key]);
    });
  });

  document.querySelectorAll("[data-lang-btn]").forEach((b) => {
    b.classList.toggle("active", b.getAttribute("data-lang-btn") === lang);
    b.setAttribute("aria-pressed", String(b.getAttribute("data-lang-btn") === lang));
  });
}

function initLanguageSwitcher() {
  const wrap = document.getElementById("langSwitcher");
  if (!wrap) return;
  const langs = state.dataConfig.languages || [{ code: "fr", short: "FR" }];
  wrap.innerHTML = langs
    .map(
      (l) =>
        `<button type="button" class="lang-btn" data-lang-btn="${esc(l.code)}" title="${esc(l.name || l.code)}">${esc(l.short || l.code.toUpperCase())}</button>`
    )
    .join("");
  wrap.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLanguage(btn.getAttribute("data-lang-btn"));
      renderProductCards();
    });
  });
  setLanguage(state.currentLanguage);
}

/* ------------------------------------------------------------------ */
/* Rendu produits / services                                           */
/* ------------------------------------------------------------------ */

function productCard(product, compact) {
  const cur = state.dataConfig.generalSettings?.currentCurrency;
  const priceText = formatPrice(product.price, cur);
  const hasImage = Boolean(product.imagePath);
  const img = hasImage
    ? `<img src="${esc(product.imagePath)}" alt="${esc(product.name)}" loading="lazy" decoding="async" onerror="this.remove()">`
    : "";

  return `
    <article class="card">
      <div class="card-img">
        ${img}
        <i class="${esc(product.iconClass)} ${esc(product.colorClass)}" style="font-size:36px; opacity:.3;"></i>
        ${product.badge ? `<div class="card-icon-badge">${esc(product.badge)}</div>` : ""}
      </div>
      <div class="card-body">
        <p class="card-name">${esc(product.name)}</p>
        <p class="card-desc">${esc(product.description)}</p>
        <div class="card-footer">
          <div class="card-price">
            <span>${compact ? esc(t("price-from","À partir de")) : esc(t("price-from","À partir de"))}</span>
            ${esc(priceText)}
          </div>
          <div class="card-actions">
            <button class="btn btn-ghost btn-sm btn-contact" data-name="${esc(product.name)}">${esc(t("btn-devis","Devis"))}</button>
            <button class="btn btn-primary btn-sm btn-add-cart" data-name="${esc(product.name)}" data-price="${Number(product.price) || 0}" aria-label="Ajouter ${esc(product.name)} au panier">
              <i class="fa-solid fa-cart-plus"></i>
            </button>
          </div>
        </div>
      </div>
    </article>`;
}

function serviceCard(service) {
  const cur = state.dataConfig.generalSettings?.currentCurrency;
  return `
    <article class="card service-card">
      <div style="padding: 20px 20px 0 20px;">
        <i class="${esc(service.iconClass)} ${esc(service.colorClass)}" style="font-size: 2.5rem; margin-bottom:15px; display:block;"></i>
        <h3 class="card-name">${esc(service.title)}</h3>
        <p class="card-desc" style="margin-top:10px;">${esc(service.details)}</p>
      </div>
      <div class="card-body" style="padding-top:0;">
        <div class="card-footer" style="margin-top:15px;">
          <div class="card-price"><span>${esc(t("price-standard","Tarif standard"))}</span>${esc(formatPrice(service.price, cur))}</div>
          <div class="card-actions">
            <button class="btn btn-ghost btn-sm btn-contact" data-name="${esc(service.title)}">${esc(t("btn-reserve","Réserver"))}</button>
            <button class="btn btn-primary btn-sm btn-add-cart" data-name="${esc(service.title)}" data-price="${Number(service.price) || 0}" aria-label="Ajouter ${esc(service.title)} au panier">
              <i class="fa-solid fa-calendar-check"></i>
            </button>
          </div>
        </div>
      </div>
    </article>`;
}

/**
 * Vrai si le conteneur doit etre rendu par JS.
 * Au premier appel on detecte des cartes deja presentes dans le HTML
 * (case des services ecrits a la main) et on ne les ecrase jamais.
 */
function keepStatic(grid) {
  if (grid.dataset.hydrated === "1") return false;
  grid.dataset.hydrated = "1";
  return Boolean(grid.querySelector(".card, .service-card"));
}

function renderEmpty(container, message) {
  container.innerHTML = `<div class="empty-state">${esc(message)}</div>`;
}

function renderProductCards() {
  const all = state.dataConfig.products;
  if (!all) return;

  const grid = document.querySelector("#products-section .cards-container");
  if (grid && !keepStatic(grid)) {
    const q = state.searchQuery.trim().toLowerCase();
    const list = all.filter((p) => {
      const matchSearch =
        !q ||
        (p.name || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q);
      const matchCategory = state.activeCategory === "all" || p.category === state.activeCategory;
      return matchSearch && matchCategory;
    });

    renderEmpty(grid, list.length ? "" : t("products-empty", "Aucun produit ne correspond à votre recherche."));
    if (list.length) grid.innerHTML = list.map((p) => productCard(p, false)).join("");
    attachCardListeners(grid);

    const count = document.getElementById("productsCount");
    if (count) count.textContent = t("products-count", "{n} produits").replace("{n}", list.length);
  }

  const preview = document.getElementById("home-products");
  if (preview) {
        preview.innerHTML = all.slice(0, 4).map((p) => productCard(p, true)).join("");
    attachCardListeners(preview);
  }
}

function renderServiceCards() {
  const all = state.dataConfig.services;
  if (!all) return;

  const grid = document.querySelector("#services-section .cards-container");
  if (grid && !keepStatic(grid)) {
    grid.innerHTML = all.map(serviceCard).join("");
    attachCardListeners(grid);
  }

  const preview = document.getElementById("home-services");
  if (preview) {
    preview.innerHTML = all.slice(0, 3).map(serviceCard).join("");
    attachCardListeners(preview);
  }
}

/* ------------------------------------------------------------------ */
/* Filtres produits                                                    */
/* ------------------------------------------------------------------ */

function initFiltersAndSearch() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");

  if (categoryFilter) {
    const cats = state.dataConfig.categories || [];
    categoryFilter.innerHTML = cats
      .map((c) => `<option value="${esc(c.value)}">${esc(c.label)}</option>`)
      .join("");
    categoryFilter.addEventListener("change", (e) => {
      state.activeCategory = e.target.value;
      renderProductCards();
    });
  }

  searchInput?.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderProductCards();
  });
}

/* ------------------------------------------------------------------ */
/* Panier + commande WhatsApp                                          */
/* ------------------------------------------------------------------ */

function attachCardListeners(container) {
  container.querySelectorAll(".btn-add-cart").forEach((button) => {
    button.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      addToCart(btn.dataset.name, btn.dataset.price);
      const original = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check"></i>';
      btn.classList.add("is-done");
      setTimeout(() => {
        btn.innerHTML = original;
        btn.classList.remove("is-done");
      }, 1200);
    });
  });

  container.querySelectorAll(".btn-contact").forEach((button) => {
    button.addEventListener("click", (e) => {
      const name = e.target.closest("button").dataset.name;
      openWhatsApp(
        `Bonjour ${state.dataConfig.generalSettings?.siteName || "PAULYON"} ! Bonjour, je souhaite un renseignement sur : ${name}.`
      );
    });
  });
}

function addToCart(name, price) {
  state.cart.push({ name, price: Number(price) || 0 });
  localStorage.setItem("cart", JSON.stringify(state.cart));
  updateCartUI();
}

function updateCartUI() {
  const count = state.cart.length;
  document.querySelectorAll("#cart-count").forEach((badge) => {
    badge.textContent = count;
    badge.style.display = count > 0 ? "flex" : "none";
  });
  const label = document.getElementById("cartTotalLabel");
  if (label) {
    const cur = state.dataConfig.generalSettings?.currentCurrency || "HTG";
    const total = state.cart.reduce((s, i) => s + (Number(i.price) || 0), 0);
    label.textContent = count
      ? `${count} article${count > 1 ? "s" : ""} · ${formatPrice(total, cur)}`
      : t("cart-empty", "Panier vide");
  }
}

function clearCart() {
  state.cart = [];
  localStorage.removeItem("cart");
  updateCartUI();
}

function openWhatsApp(text) {
  window.open(`https://wa.me/${waNumber()}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
}

function orderWhatsApp() {
  if (state.cart.length === 0) {
    const settings = state.dataConfig.generalSettings;
    openWhatsApp(
      `Bonjour ${settings?.siteName || "PAULYON"} ! Je souhaite passer une commande : pouvez-vous m'aider ?`
    );
    return;
  }
  const settings = state.dataConfig.generalSettings;
  const cur = settings?.currentCurrency || "HTG";
  const total = state.cart.reduce((s, i) => s + (Number(i.price) || 0), 0);
  const items = state.cart
    .map((i) => `- ${i.name} - ${i.price > 0 ? formatPrice(i.price, cur) : "Prix à confirmer"}`)
    .join("\n");

  openWhatsApp(
    `Bonjour ${settings?.siteName || "PAULYON"} ! Je souhaite commander les articles suivants :\n\n${items}\n\n*Total estimé : ${formatPrice(total, cur)}*\n\nMerci de valider ma commande !`
  );
}

/* ------------------------------------------------------------------ */
/* Initialisation                                                      */
/* ------------------------------------------------------------------ */

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const [translations, config] = await Promise.all([
      loadJSON("/traduction.json"),
      loadJSON("/data.json")
    ]);

    state.translations = translations || {};
    state.dataConfig = config || {};

    if (!config) renderEmpty(document.querySelector(".cards-container"), t("products-error", "Produits temporairement indisponibles."));

    renderSocialLinks();
    renderStats();
    initLanguageSwitcher();
    initFiltersAndSearch();
    renderProductCards();
    renderServiceCards();
    attachNavigationListeners();
    updateCartUI();

    document.getElementById("orderBtn")?.addEventListener("click", orderWhatsApp);
    document.querySelectorAll("[data-order-now]").forEach((b) => b.addEventListener("click", orderWhatsApp));
  } catch (error) {
    console.error("🔥 ERREUR D'INITIALISATION :", error);
  }
});

window.orderWhatsApp = orderWhatsApp;
window.setLanguage = setLanguage;
