import { isPrivateRoute, parseHash, pathFor, safeNext } from "./router.js";
import { renderHome, setHeroTop } from "./screens/home.js";
import { renderMarket } from "./screens/market.js";
import { renderCategory, renderDepartment, renderManufacturer, renderSearch } from "./screens/listing.js";
import { renderProduct } from "./screens/product.js";
import { renderCart } from "./screens/cart.js";
import { bindCheckout, refreshCheckoutPoints, renderCheckout, validateCheckout } from "./screens/checkout.js";
import { renderConfirmation } from "./screens/confirmation.js";
import { bindLogin, openAuth } from "./screens/login.js";
import { renderContact, validateContact } from "./screens/contact.js";
import { legalTitle, renderLegal } from "./screens/legal.js";
import { bindAccount, renderAccount, renderAccountClub, renderAccountDetails, renderAccountService, renderOrderDetail, renderOrders } from "./screens/account.js";
import { bindShell, closePanels, renderCategoryNav, setCategoryBand, updateAccountSlot, updateCartBadge } from "./components/shell.js";
import { mountCartDock, updateCartDock } from "./components/cart-dock.js";
import { bindServiceDialogs, renderServicePage, serviceTitle } from "./components/service-dialogs.js";
import { adSettings, bindThemeOptions, getTheme } from "./components/theme-options.js";
import { replayAdSlots, updateAdSlots } from "./components/ad-slots.js";
import { setHeroSlider } from "./components/hero-slider.js";
import { renderSupplierNav } from "./components/mega-menu.js";
import { mountPromoCarousels } from "./components/promo-carousel.js";
import { bindNewsletter } from "./components/newsletter-popup.js";
import { bindCookieNotice } from "./components/cookie-notice.js";
import { mountLottieIcons } from "./components/topbar-icons.js";
import { bindPhotoReveal } from "./components/photo-reveal.js";
import { mountParticleField } from "./components/particles.js";
import { mountCarousels } from "./components/carousel.js";
import { mountCatalog } from "./components/catalog-rail.js";
import { openProductPopup } from "./components/product-popup.js";
import { mountProductGalleries, mountProductTabs } from "./components/product-view.js";
import { announce, confirmAction } from "./components/toast.js";
import { flyToCart, playHero, pulseAdd, revealLogo, rollQty, shimmerButtons, sparkAt } from "./motion.js";
import { addItem, applyCoupon, cartTotals, clearCart, getCart, removeCoupon, removeItem, setQty, subscribe } from "./state/cart.js";
import { createOrderId, saveOrder } from "./state/orders.js";
import { getSession, subscribeSession, takeExpiredNotice } from "./state/session.js";
import { getCommerce } from "./data/commerce.js";
import { getProduct } from "./data/catalog.js";
import { prefersReducedMotion } from "./lib/format.js";
import { paintAddButton } from "./components/product-card.js";
const app = document.querySelector("#app");
let checkoutDraft = null;
let contactDraft = null;

function syncCartChecks() {
  document.querySelectorAll(".buy-add[data-add]:not(.is-added)").forEach((button) => {
    if (paintAddButton(button)) mountLottieIcons(button);
  });
}

function centerActiveChip() {
  const chip = app.querySelector(".listing-chip[aria-current]");
  const list = chip?.closest(".listing-chips");
  if (!list || list.scrollWidth <= list.clientWidth) return;
  const chipBox = chip.getBoundingClientRect();
  const listBox = list.getBoundingClientRect();
  list.scrollLeft += chipBox.left + chipBox.width / 2 - (listBox.left + listBox.width / 2);
}

let accountJump = false;

function jumpToAccountMain() {
  accountJump = false;
  const main = app.querySelector(".account-main");
  const side = app.querySelector(".account-side");
  if (!main || !side || main.getBoundingClientRect().top < side.getBoundingClientRect().bottom) return;
  const header = document.querySelector(".site-header")?.offsetHeight || 0;
  const top = main.getBoundingClientRect().top + window.scrollY - header - 12;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? "instant" : "smooth" });
}

function navigate(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

function redirectAuth(route) {
  const session = getSession();
  if (route.name === "login") {
    if (session) {
      const dest = safeNext(route.query.next) || "#/account";
      if (location.hash !== dest) {
        location.hash = dest;
        return true;
      }
      return false;
    }
    openAuth({
      next: route.query.next || "",
      expired: route.query.expired === "1" || takeExpiredNotice(),
    });
    if (location.hash !== "#/") {
      location.hash = "#/";
      return true;
    }
    return false;
  }
  if (!session && (route.name === "checkout" || isPrivateRoute(route.name))) {
    const next = route.name === "checkout"
      ? "/checkout"
      : location.hash.replace(/^#/, "").split("?")[0];
    openAuth({ next, expired: takeExpiredNotice() });
    const back = route.name === "checkout" ? "#/cart" : "#/";
    if (location.hash !== back) {
      location.hash = back;
      return true;
    }
  }
  return false;
}

function render({ focus = true, scrollTop = false } = {}) {
  const productPop = document.getElementById("product-pop");
  if (productPop?.open) productPop.close();
  const route = parseHash();
  if (redirectAuth(route)) return;
  if (route.name !== "checkout") checkoutDraft = null;
  if (route.name !== "contact") contactDraft = null;
  app.innerHTML = view(route);
  document.title = titleFor(route);
  setCategoryBand(route.name === "home");
  setHeroSlider(route.name === "home" && getTheme().hero === "v2");
  setHeroTop(route.name === "home" && heroOnTop());
  if (route.name === "home") renderCategoryNav("");
  closePanels();
  mountCarousels(app);
  mountLottieIcons(app);
  mountPromoCarousels(app, document.getElementById("hero-top"));
  shimmerButtons(document);
  mountCatalog(app);
  mountProductGalleries(app);
  mountProductTabs(app);
  centerActiveChip();
  mountParticleField(app);
  updateAccountSlot();
  updateCartDock(route.name);
  playHero(heroOnTop() ? document.getElementById("hero-top") : app);
  updateAdSlots(route, adSettings());
  if (route.name === "checkout") refreshCheckoutPoints();
  if (scrollTop) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  if (accountJump) jumpToAccountMain();
  const input = document.getElementById("search-input");
  if (route.name === "search" && document.activeElement !== input) input.value = route.query.q || "";
  if (!focus || document.getElementById("auth-dialog")?.open) return;
  const heading = app.querySelector("h1");
  if (heading) heading.setAttribute("tabindex", "-1");
  (heading || app).focus({ preventScroll: true });
}

function heroOnTop() {
  return ["v3", "v4"].includes(getTheme().hero);
}

function view(route) {
  if (route.name === "home") return renderHome();
  if (route.name === "market") return renderMarket();
  if (route.name === "category") return renderCategory(route.slug, route.query);
  if (route.name === "department") return renderDepartment(route.id, route.query);
  if (route.name === "manufacturer") return renderManufacturer(route.slug, route.query);
  if (route.name === "product") return renderProduct(route.id);
  if (route.name === "search") return renderSearch(route.query);
  if (route.name === "cart") return renderCart();
  if (route.name === "checkout") return renderCheckout(checkoutDraft?.errors, checkoutDraft?.values);
  if (route.name === "order") return renderConfirmation(route.id);
  if (route.name === "account") return renderAccount();
  if (route.name === "account-details") return renderAccountDetails();
  if (route.name === "account-club") return renderAccountClub();
  if (route.name === "account-service") return renderAccountService();
  if (route.name === "orders") return renderOrders();
  if (route.name === "account-order") return renderOrderDetail(route.id);
  if (route.name === "contact") return renderContact(contactDraft || {});
  if (route.name === "legal") return renderLegal(route.slug);
  if (route.name === "delivery" || route.name === "service") return renderServicePage(route.name);
  return renderHome();
}

function titleFor(route) {
  const suffix = "אשמורת MARKET";
  if (route.name === "market") return `כל היצרנים · ${suffix}`;
  if (route.name === "category") return `קטגוריה · ${suffix}`;
  if (route.name === "department") return `מחלקה · ${suffix}`;
  if (route.name === "manufacturer") return `יצרן · ${suffix}`;
  if (route.name === "product") return `מוצר · ${suffix}`;
  if (route.name === "search") return `חיפוש · ${suffix}`;
  if (route.name === "cart") return `סל הקניות · ${suffix}`;
  if (route.name === "checkout") return `תשלום · ${suffix}`;
  if (route.name === "order") return `אישור הזמנה · ${suffix}`;
  if (route.name === "account" || route.name === "account-details" || route.name === "account-club" || route.name === "account-service") return `האזור האישי · ${suffix}`;
  if (route.name === "orders" || route.name === "account-order") return `הזמנות · ${suffix}`;
  if (route.name === "contact") return `יצירת קשר · ${suffix}`;
  if (route.name === "legal") return `${legalTitle(route.slug)} · ${suffix}`;
  if (route.name === "delivery" || route.name === "service") return `${serviceTitle(route.name)} · ${suffix}`;
  return suffix;
}

document.addEventListener("click", async (event) => {
  const accountLink = event.target.closest(".account-menu a[href]");
  if (accountLink) {
    accountJump = true;
    if (accountLink.getAttribute("href") === location.hash) jumpToAccountMain();
  }

  const popLink = event.target.closest("[data-product-pop]");
  if (popLink && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    openProductPopup(popLink.dataset.productPop);
    return;
  }

  const showAll = event.target.closest("[data-show-all]");
  if (showAll) {
    const route = parseHash();
    const params = new URLSearchParams(route.query);
    params.set("all", "1");
    const next = `#${pathFor(route)}?${params.toString()}`;
    const y = window.scrollY;
    if (location.hash !== next) history.replaceState(null, "", next);
    render({ focus: false, scrollTop: false });
    window.scrollTo({ top: y, left: 0, behavior: "instant" });
    return;
  }

  const qtyBtn = event.target.closest("[data-qty]");
  if (qtyBtn) {
    const input = qtyBtn.closest("[data-buy]")?.querySelector("[data-qty-input]");
    if (!input) return;
    const direction = Number(qtyBtn.dataset.qty);
    const next = Math.max(1, Math.min(99, Number(input.value || 1) + direction));
    if (String(next) !== input.value) rollQty(input, direction);
    input.value = String(next);
    return;
  }

  if (event.target.closest("[data-coupon-remove]")) {
    removeCoupon();
    return;
  }

  const step = event.target.closest("[data-cart-step]");
  if (step) {
    const item = getCart().items.find((row) => row.id === step.dataset.id);
    if (!item) return;
    const direction = Number(step.dataset.cartStep);
    const next = Math.max(1, Math.min(99, item.qty + direction));
    if (next === item.qty) return;
    setQty(item.id, next);
    document.querySelectorAll(`[data-cart-step="1"][data-id="${CSS.escape(item.id)}"]`).forEach((plus) => rollQty(plus.previousElementSibling, direction));
    return;
  }

  const remove = event.target.closest("[data-remove]");
  if (remove) {
    const product = getProduct(remove.dataset.remove);
    const message = product ? `להסיר את ${product.name} מהסל?` : "להסיר את הפריט מהסל?";
    const yes = await confirmAction(message, { within: remove.closest(".cart-dock-body"), highlight: product?.name });
    if (yes) removeItem(remove.dataset.remove);
    return;
  }

  const add = event.target.closest("[data-add]");
  if (add) {
    const product = getProduct(add.dataset.add);
    if (!product || !getCommerce(product.id)) return;
    const input = add.closest("[data-buy]")?.querySelector("[data-qty-input]");
    const qty = Math.max(1, Math.min(99, Number(input?.value || 1)));
    add.classList.add("is-added");
    addItem(product.id, qty);
    updateCartBadge(true);
    pulseAdd(add);
    sparkAt(event, add);
    flyToCart(add);
    window.clearTimeout(Number(add.dataset.addedTimer));
    add.dataset.addedTimer = String(window.setTimeout(() => {
      add.classList.remove("is-added");
      syncCartChecks();
    }, 1000));
    announce(`${product.name} נוסף לסל`);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-qty-input]")) {
    const next = Math.max(1, Math.min(99, Number(event.target.value || 1)));
    event.target.value = String(Number.isFinite(next) ? next : 1);
    return;
  }
  const form = event.target.closest("[data-listing-form]");
  if (!form) return;
  const route = parseHash();
  const params = new URLSearchParams();
  if (route.query.q) params.set("q", route.query.q);
  const data = new FormData(form);
  ["category", "brand"].forEach((key) => {
    const value = String(data.get(key) || "");
    if (value) params.set(key, value);
  });
  const sort = String(data.get("sort") || "");
  if (sort === "offers") params.set("offers", "1");
  else if (sort) params.set("sort", sort);
  const query = params.toString();
  navigate(`#${pathFor(route)}${query ? `?${query}` : ""}`);
});

document.addEventListener("submit", (event) => {
  if (event.target.matches("[data-listing-form]")) event.preventDefault();
  const form = event.target;
  if (form.matches("[data-coupon-form]")) {
    event.preventDefault();
    const input = form.elements.code;
    if (applyCoupon(input.value)) return;
    const message = form.querySelector("[data-coupon-message]");
    message.textContent = "יש להזין קוד קופון.";
    message.classList.add("is-error");
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }
  if (form.id === "contact-form") {
    event.preventDefault();
    const { values, errors } = validateContact(form);
    if (Object.keys(errors).length) {
      contactDraft = { values, errors, sent: false };
      render();
      app.querySelector("[aria-invalid='true']")?.focus();
      return;
    }
    contactDraft = { sent: true };
    render();
    return;
  }
  if (form.id !== "checkout-form") return;
  event.preventDefault();
  const { data, errors } = validateCheckout(form);
  if (Object.keys(errors).length) {
    checkoutDraft = { errors, values: data };
    render();
    app.querySelector("[aria-invalid='true']")?.focus();
    return;
  }
  const items = getCart().items
    .map((item) => {
      const product = getProduct(item.id);
      const commerce = getCommerce(item.id);
      if (!product || !commerce) return null;
      return { id: product.id, name: product.name, qty: item.qty, price: commerce.price };
    })
    .filter(Boolean);
  const totals = cartTotals();
  const pointsRedeem = data.cardProgram === "ashmoret" && data.redeemPoints === "1"
    ? Math.min(Number(data.pointsRedeemValue) || 0, totals.total)
    : 0;
  const order = {
    id: createOrderId(),
    createdAt: new Date().toISOString(),
    customer: {
      name: data.name.trim(),
      phone: data.phone,
      city: data.city.trim(),
      street: data.street.trim(),
      house: data.house.trim(),
      note: String(data.note || "").trim(),
    },
    items,
    subtotal: totals.goods,
    discount: totals.discount,
    coupon: totals.coupon?.code || null,
    delivery: totals.delivery,
    pointsRedeem,
    total: Math.round((totals.total - pointsRedeem) * 100) / 100,
  };
  saveOrder(order);
  clearCart();
  navigate(`#/order/${order.id}`);
});

bindShell(navigate);
bindPhotoReveal();
bindThemeOptions({
  heroChange: () => render({ focus: false }),
  suppliersChange: () => {
    renderSupplierNav();
    render({ focus: false });
  },
  adsChange: () => updateAdSlots(parseHash(), adSettings()),
  adsReplay: () => replayAdSlots(parseHash(), adSettings()),
});
bindLogin(navigate);
bindServiceDialogs();
bindNewsletter();
bindCookieNotice();
mountLottieIcons();
bindAccount(render);
bindCheckout();
mountCartDock();
subscribeSession(() => updateAccountSlot());
subscribe(() => {
  updateCartBadge(true);
  updateCartDock();
  syncCartChecks();
  const route = parseHash();
  if (route.name === "cart" || route.name === "checkout") render({ focus: false });
});
window.addEventListener("hashchange", () => render({ scrollTop: true }));
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
render();
revealLogo();
