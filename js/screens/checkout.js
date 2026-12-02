import { getProduct } from "../data/catalog.js";
import { getCommerce } from "../data/commerce.js";
import { cartTotals, getCart } from "../state/cart.js";
import { couponForm, deliveryAmount, savedNote } from "./cart.js";
import { esc, money } from "../lib/format.js";
import { itemCountLabel, orderLines } from "../components/order-lines.js";

const lockIcon = `<svg class="pay-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>`;
const DEMO_POINTS_BALANCE = 50;

const payPrograms = [
  ["ashmoret", "מחזיקי כרטיס אשראי אשמורת בלבד"],
  ["general", "כלל הלקוחות"],
];

const cardFields = ["ccName", "ccId", "ccNumber", "ccExp", "ccCvv"];

function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

export function pointsEarn(total = cartTotals().goods) {
  return roundMoney(Math.max(1, total * 0.05));
}

export function pointsRedeemAmount(total = cartTotals().total) {
  return roundMoney(Math.min(DEMO_POINTS_BALANCE, total));
}

function cardFieldsFilled(form) {
  if (!form) return false;
  return cardFields.every((name) => String(new FormData(form).get(name) || "").trim());
}

function selectPayTab(tab, focus) {
  const tabs = [...tab.closest("[role=tablist]").querySelectorAll("[data-pay-tab]")];
  tabs.forEach((item) => {
    const on = item === tab;
    item.setAttribute("aria-selected", String(on));
    item.tabIndex = on ? 0 : -1;
  });
  const panel = document.getElementById("pay-panel");
  panel?.setAttribute("aria-labelledby", tab.id);
  const input = panel?.querySelector("[data-pay-program]");
  if (input) input.value = tab.dataset.payTab;
  if (tab.dataset.payTab !== "ashmoret") {
    const redeem = panel?.querySelector("[data-points-redeem]");
    if (redeem) redeem.checked = false;
  }
  syncCheckoutPoints(tab.closest("form") || document.getElementById("checkout-form"));
  if (focus) tab.focus();
}

function syncCheckoutPoints(form = document.getElementById("checkout-form")) {
  if (!form?.matches("#checkout-form")) return;
  const program = form.querySelector("[data-pay-program]")?.value || "ashmoret";
  const points = form.querySelector("[data-checkout-points]");
  const redeem = form.querySelector("[data-points-redeem]");
  const ready = program === "ashmoret" && cardFieldsFilled(form);
  if (points) points.hidden = !ready;
  if (!ready && redeem) redeem.checked = false;

  const totals = cartTotals();
  const earn = pointsEarn(totals.goods);
  const redeemCap = pointsRedeemAmount(totals.total);
  const using = Boolean(ready && redeem?.checked);
  const redeemValue = using ? redeemCap : 0;
  const payTotal = roundMoney(Math.max(0, totals.total - redeemValue));

  const earnEl = form.querySelector("[data-points-earn]");
  if (earnEl) earnEl.innerHTML = money(earn);
  const balanceEl = form.querySelector("[data-points-balance]");
  if (balanceEl) balanceEl.textContent = moneyTextish(redeemCap);

  const summary = document.querySelector(".checkout-summary");
  if (!summary) return;
  let row = summary.querySelector("[data-points-summary]");
  if (using) {
    if (!row) {
      row = document.createElement("div");
      row.className = "cart-discount";
      row.dataset.pointsSummary = "";
      summary.querySelector(".summary-totals .is-total")?.before(row);
    }
    row.innerHTML = `<dt>מימוש נקודות</dt><dd>−${money(redeemValue)}</dd>`;
  } else {
    row?.remove();
  }
  const totalDd = summary.querySelector(".summary-totals .is-total dd");
  if (totalDd) totalDd.innerHTML = money(payTotal);
  const submit = summary.querySelector(".checkout-submit");
  if (submit) submit.innerHTML = checkoutSubmitLabel(payTotal);
  const hidden = form.querySelector("[data-points-redeem-value]");
  if (hidden) hidden.value = String(redeemValue);
}

function checkoutSubmitLabel(payTotal) {
  if (payTotal <= 0) return `${lockIcon}מימוש`;
  return `${lockIcon}תשלום ${money(payTotal)}`;
}

function moneyTextish(amount) {
  return `₪${Number(amount).toFixed(2)}`;
}

export function refreshCheckoutPoints() {
  syncCheckoutPoints();
}

export function bindCheckout() {
  document.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-pay-tab]");
    if (tab) selectPayTab(tab, false);
  });
  document.addEventListener("keydown", (event) => {
    const tab = event.target.closest?.("[data-pay-tab]");
    if (!tab) return;
    const tabs = [...tab.closest("[role=tablist]").querySelectorAll("[data-pay-tab]")];
    const index = tabs.indexOf(tab);
    const keys = { ArrowLeft: index + 1, ArrowRight: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    selectPayTab(tabs[(keys[event.key] + tabs.length) % tabs.length], true);
  });
  document.addEventListener("input", (event) => {
    const form = event.target.closest?.("#checkout-form");
    if (!form) return;
    if (event.target.matches("[name^='cc'], [data-points-redeem], [data-pay-program]")) syncCheckoutPoints(form);
  });
  document.addEventListener("change", (event) => {
    const form = event.target.closest?.("#checkout-form");
    if (!form) return;
    if (event.target.matches("[data-points-redeem], [data-pay-program]")) syncCheckoutPoints(form);
  });
}

export function renderCheckout(errors = {}, values = {}) {
  const rows = getCart().items.filter((item) => getProduct(item.id) && getCommerce(item.id));
  if (!rows.length) {
    return `<article class="wrap py-16 text-center"><h1 class="text-3xl font-extrabold">הסל ריק</h1><a class="btn mt-6" href="#/">לדף הבית</a></article>`;
  }
  const totals = cartTotals();
  const program = payPrograms.some(([id]) => id === values.cardProgram) ? values.cardProgram : payPrograms[0][0];
  const lines = rows.map((item) => {
    const product = getProduct(item.id);
    return { product, name: product.name, weight: product.weight, qty: item.qty, total: getCommerce(item.id).price * item.qty };
  });
  const field = (name, label, type = "text", extra = "") => `<label class="field">
    <span class="text-sm font-semibold">${label}</span>
    <input name="${name}" type="${type}" autocomplete="${extra}" value="${esc(values[name] || "")}" aria-invalid="${errors[name] ? "true" : "false"}" ${errors[name] ? `aria-describedby="${name}-error"` : ""}>
    ${errors[name] ? `<span id="${name}-error" class="field-error">${esc(errors[name])}</span>` : ""}
  </label>`;
  const payField = (name, label, attrs) => `<label class="field">
    <span class="text-sm font-semibold">${label}</span>
    <input name="${name}" ${attrs} dir="ltr" value="${esc(values[name] || "")}" aria-invalid="${errors[name] ? "true" : "false"}" ${errors[name] ? `aria-describedby="${name}-error"` : ""}>
    ${errors[name] ? `<span id="${name}-error" class="field-error">${esc(errors[name])}</span>` : ""}
  </label>`;

  return `<article class="wrap checkout-page py-8">
    <h1 class="text-3xl font-extrabold">תשלום</h1>
    <div class="checkout-layout mt-6">
      <form id="checkout-form" class="checkout-main" novalidate>
        <section class="checkout-card" aria-labelledby="checkout-delivery-title">
          <h2 id="checkout-delivery-title" class="checkout-card-title">פרטי משלוח</h2>
          <div class="form-row">
            ${field("firstName", "שם פרטי", "text", "given-name")}
            ${field("lastName", "שם משפחה", "text", "family-name")}
          </div>
          <div class="form-row">
            ${field("phone", "טלפון", "tel", "tel")}
            ${field("city", "עיר", "text", "address-level2")}
          </div>
          <div class="form-row">
            ${field("street", "רחוב", "text", "address-line1")}
            ${field("house", "מספר בית", "text", "on")}
          </div>
          <label class="field">
            <span class="text-sm font-semibold">הערות לשליח</span>
            <textarea name="note">${esc(values.note || "")}</textarea>
          </label>
        </section>
        <section class="checkout-card" aria-labelledby="checkout-payment-title">
          <div class="checkout-pay-head">
            <h2 id="checkout-payment-title" class="checkout-card-title">תשלום בכרטיס אשראי</h2>
            <span class="pay-secure">${lockIcon}תשלום מאובטח · Hyp</span>
          </div>
          <img class="pay-cards" src="assets/images/payment-methods.png" alt="כרטיסים נתמכים: Visa, CB, American Express, Maestro, Mastercard, PayPal" width="282" height="25">
          <div class="pay-box">
            <div class="pay-tabs" role="tablist" aria-label="סוג לקוח">
              ${payPrograms.map(([id, label]) => `<button type="button" role="tab" id="pay-tab-${id}" aria-controls="pay-panel" aria-selected="${id === program}" tabindex="${id === program ? "0" : "-1"}" data-pay-tab="${id}">${id === "ashmoret" ? `<img class="pay-tab-icon" src="assets/images/brand/ashmoret-icon.png" alt="" width="170" height="150">` : ""}${label}</button>`).join("")}
            </div>
            <div class="hyp-frame" id="pay-panel" role="tabpanel" aria-labelledby="pay-tab-${program}">
              <input type="hidden" name="cardProgram" value="${program}" data-pay-program>
              <span class="proto-label" aria-hidden="true">טופס Hyp · הדגמה</span>
              <div class="form-row">
                ${payField("ccName", "שם בעל הכרטיס", `type="text" autocomplete="cc-name"`)}
                ${payField("ccId", "תעודת זהות של בעל הכרטיס", `type="text" inputmode="numeric" autocomplete="off" maxlength="9"`)}
              </div>
              ${payField("ccNumber", "מספר כרטיס", `type="text" inputmode="numeric" autocomplete="cc-number" maxlength="23" placeholder="0000 0000 0000 0000"`)}
              <div class="form-row">
                ${payField("ccExp", "תוקף", `type="text" inputmode="numeric" autocomplete="cc-exp" maxlength="5" placeholder="MM/YY"`)}
                ${payField("ccCvv", "CVV", `type="password" inputmode="numeric" autocomplete="cc-csc" maxlength="4"`)}
              </div>
              <div class="checkout-points" data-checkout-points hidden>
                <div class="checkout-points-row">
                  <span>צבירת נקודות</span>
                  <strong data-points-earn>${money(pointsEarn(totals.goods))}</strong>
                </div>
                <label class="checkout-points-redeem">
                  <span class="checkout-points-check">
                    <input type="checkbox" name="redeemPoints" value="1" data-points-redeem ${values.redeemPoints === "1" || values.redeemPoints === true ? "checked" : ""}>
                    <span>מימוש נקודות</span>
                  </span>
                  <span class="checkout-points-balance" dir="ltr" data-points-balance>₪${pointsRedeemAmount(totals.total).toFixed(2)}</span>
                </label>
                <input type="hidden" name="pointsRedeemValue" value="0" data-points-redeem-value>
              </div>
            </div>
          </div>
          <p class="text-sm text-muted">הדגמה בלבד: לא מתבצע חיוב, ופרטי הכרטיס לא נשמרים. אפשר להקליד כל ערך.</p>
        </section>
      </form>
      <aside class="checkout-card checkout-summary" aria-labelledby="checkout-summary-title">
        <div class="checkout-summary-head">
          <h2 id="checkout-summary-title" class="checkout-card-title">ההזמנה</h2>
          <span>${itemCountLabel(lines)}</span>
        </div>
        ${orderLines(lines, { scroll: true })}
        ${couponForm(totals.coupon, "", { id: "checkout-coupon-code" })}
        <dl class="summary-totals">
          <div><dt>מוצרים</dt><dd>${money(totals.goods)}</dd></div>
          ${totals.freeShipping ? `<div class="cart-discount"><dt>קופון ${esc(totals.coupon.code)}</dt><dd>משלוח חינם</dd></div>` : ""}
          <div><dt>עלות משלוח</dt><dd>${deliveryAmount(totals)}</dd></div>
          <div class="is-total"><dt>לתשלום</dt><dd>${money(totals.total)}</dd></div>
        </dl>
        ${savedNote(totals.saved)}
        <button class="btn checkout-submit" type="submit" form="checkout-form">${checkoutSubmitLabel(totals.total)}</button>
      </aside>
    </div>
  </article>`;
}

const required = {
  firstName: "נא למלא שם פרטי.",
  lastName: "נא למלא שם משפחה.",
  phone: "נא למלא טלפון.",
  city: "נא למלא עיר.",
  street: "נא למלא רחוב.",
  house: "נא למלא מספר בית.",
  ccName: "נא למלא את השם שעל הכרטיס.",
  ccId: "נא למלא תעודת זהות.",
  ccNumber: "נא למלא מספר כרטיס.",
  ccExp: "נא למלא תוקף.",
  ccCvv: "נא למלא CVV.",
};

export function validateCheckout(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const errors = {};
  Object.entries(required).forEach(([name, message]) => {
    if (!String(data[name] || "").trim()) errors[name] = message;
  });
  const firstName = String(data.firstName || "").trim();
  const lastName = String(data.lastName || "").trim();
  return { data: { ...data, name: `${firstName} ${lastName}`.trim(), phone: String(data.phone || "").trim() }, errors };
}
