import { adSlots } from "./ad-slots.js";
import { mountLottieIcons } from "./topbar-icons.js";
import { esc } from "../lib/format.js";

const KEY = "ashmoret-theme";
const CHANGES_KEY = "ashmoret-recent-changes";
const REV = 25;
const adKey = (id) => `ad-${id}`;
const adDefaults = { ...Object.fromEntries(adSlots.map((slot) => [adKey(slot.id), slot.enabled])), adTimers: false };
const defaults = { header: "v2", hero: "v4", heroEffect: "v2", categories: "v2", featured: "v1", banners: "v2", mobileMenu: "v2", mobileCarousel: "v2", railCols: "6", listingCols: "5", suppliers: "v1", palette: "v3", logo: "v1", wideHeader: true, listingCenter: true, ...adDefaults };
const logos = {
  v1: { src: "assets/images/brand/logo-market-en-v1.png?v=3", width: 800, height: 217 },
  v6: { src: "assets/images/brand/logo-market-en-v6.png?v=8", width: 1024, height: 212 },
  v7: { src: "assets/images/brand/logo-market-en-v7.png?v=1", width: 1024, height: 216 },
  v8: { src: "assets/images/brand/logo-market-en-v8.png?v=1", width: 1024, height: 214 },
  v9: { src: "assets/images/brand/logo-market-en-v9.png?v=1", width: 1024, height: 219 },
};
const desktop = window.matchMedia("(min-width: 1024px)");

const gearIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;

const groupIcon = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const groupIcons = {
  header: groupIcon(`<rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M3 9h18M6.5 6.5h3M15 6.5h2.5"></path>`),
  hero: groupIcon(`<rect x="3" y="5" width="18" height="14" rx="2"></rect><circle cx="15.5" cy="9.5" r="1.5"></circle><path d="m3 16 5-4.5 4 3.5 3-2 6 4"></path>`),
  heroEffect: groupIcon(`<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M9 9.5l-2.5 2.5L9 14.5M15 9.5l2.5 2.5-2.5 2.5"></path>`),
  categories: groupIcon(`<rect x="3" y="4" width="7" height="7" rx="1.5"></rect><rect x="14" y="4" width="7" height="7" rx="1.5"></rect><rect x="3" y="13" width="7" height="7" rx="1.5"></rect><rect x="14" y="13" width="7" height="7" rx="1.5"></rect>`),
  featured: groupIcon(`<circle cx="7" cy="8" r="3"></circle><circle cx="17" cy="8" r="3"></circle><circle cx="7" cy="17" r="3"></circle><circle cx="17" cy="17" r="3"></circle>`),
  banners: groupIcon(`<rect x="3" y="5" width="8" height="14" rx="1.5"></rect><rect x="13" y="5" width="8" height="14" rx="1.5"></rect><path d="m9 2-2 2 2 2M15 18l2 2-2 2"></path>`),
  mobileMenu: groupIcon(`<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"></rect><path d="M9.5 8h5M9.5 11h5M9.5 14h5"></path>`),
  mobileCarousel: groupIcon(`<rect x="7" y="5" width="10" height="14" rx="1.5"></rect><path d="M4 7v10M20 7v10"></path>`),
  railCols: groupIcon(`<rect x="2.5" y="6" width="4" height="12" rx="1"></rect><rect x="8.5" y="6" width="4" height="12" rx="1"></rect><rect x="14.5" y="6" width="4" height="12" rx="1"></rect><path d="M21 8v8"></path>`),
  listingCols: groupIcon(`<rect x="3" y="5" width="4" height="14" rx="1"></rect><rect x="8" y="5" width="4" height="14" rx="1"></rect><rect x="13" y="5" width="4" height="14" rx="1"></rect><rect x="18" y="5" width="3" height="14" rx="1"></rect>`),
  suppliers: groupIcon(`<path d="M3 9 4.5 4h15L21 9"></path><path d="M4 9v11h16V9"></path><path d="M3 9h18"></path><path d="M9.5 20v-5.5h5V20"></path>`),
  palette: groupIcon(`<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.8-1.9 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.2 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5c0-3.9-4-6.8-9-6.8z"></path><circle cx="7.5" cy="11" r="1.2"></circle><circle cx="10.5" cy="7" r="1.2"></circle><circle cx="15" cy="7.5" r="1.2"></circle>`),
  logo: groupIcon(`<path d="M3 4h2l2.4 10.2a1.5 1.5 0 0 0 1.5 1.1h8.6a1.5 1.5 0 0 0 1.4-1.1L21 8H6.2"></path><circle cx="9.5" cy="19.5" r="1.3"></circle><circle cx="17" cy="19.5" r="1.3"></circle>`),
  wideHeader: groupIcon(`<path d="M3 12h18"></path><path d="m7 8-4 4 4 4M17 8l4 4-4 4"></path>`),
  listingHero: groupIcon(`<rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M8 8h8M6 12h12M9 16h6"></path>`),
  adLayout: groupIcon(`<rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M3 7h18M7 17h10"></path><path d="M15 11h3v3h-3z"></path>`),
  recentChanges: groupIcon(`<circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 1.8"></path>`),
};

const groups = [
  {
    name: "hero",
    title: "הגדרות Hero",
    options: [
      ["v1", "V1", "אייטם מקודם, ובצד סליידר באנר אחד עם תמונות מתחלפות וקישור."],
      ["v2", "V2", "סליידר תמונות מתחלפות עם נקודות דפדוף, ומתחתיו קרוסלת הקטגוריות."],
      ["v3", "V3", "שלושת הבאנרים למעלה, ומתחתיהם קרוסלת הקטגוריות עם הכותרת «קטגוריות נבחרות»."],
      ["v4", "V4 · ברירת מחדל", "כמו V3, ובצד במקום שני באנרים משניים, באנר אחד עם תמונות מתחלפות וקישור."],
    ],
  },
  {
    name: "heroEffect",
    title: "אפקט סלייד Hero",
    options: [
      ["v1", "V1", "החלקה אופקית בין השקופיות."],
      ["v2", "V2 · Fade · ברירת מחדל", "מעבר עמעום רך בין השקופיות, במקום החלקה."],
    ],
    note: "חל על הסליידר הגדול ב־Hero V1, V3 ו־V4.",
  },
  {
    name: "mobileCarousel",
    title: "קרוסלת מוצרים במובייל",
    options: [
      ["v1", "Grid 2", "שני מוצרים זה לצד זה, עם חיצי ניווט."],
      ["v2", "Centered Peek · ברירת מחדל", "מוצר אחד במרכז, עם הצצה למוצר הקודם והבא משני הצדדים. ניווט בהחלקה."],
    ],
    note: "חל על קרוסלות המוצרים במסכים צרים מ־768 פיקסלים. בטאבלט ובמחשב התצוגה נשארת כמו שהיא.",
  },
  {
    name: "railCols",
    title: "מוצרים בסלייד קרוסלה",
    options: [
      ["5", "5", "חמישה מוצרים בכל סלייד."],
      ["6", "6 · ברירת מחדל", "שישה מוצרים בכל סלייד."],
    ],
    note: "חל על קרוסלות המוצרים במסכים מ־1280 פיקסלים. קרוסלת «מוצרים דומים» בעמוד מוצר נשארת עם 4.",
  },
  {
    name: "listingCols",
    title: "מוצרים בשורה בעמוד קטגוריה",
    options: [
      ["5", "5 · ברירת מחדל", "חמישה מוצרים בכל שורה."],
      ["6", "6", "שישה מוצרים בכל שורה."],
    ],
    note: "חל על רשת המוצרים בעמודי קטגוריה, מחלקה וחיפוש במסכים מ־1280 פיקסלים.",
  },
  {
    name: "palette",
    title: "פלטת צבעים",
    options: [
      ["grey", "אפורים", "גווני האפור של ה־Grey box.", ["#1f1f1f", "#e9e9e9", "#fff"]],
      ["v1", "V1", `כהה <bdi dir="ltr">#282B4A</bdi>, בהיר <bdi dir="ltr">#EEEBDA</bdi> ולבן.`, ["#282B4A", "#EEEBDA", "#fff"]],
      ["v2", "V2", `כהה <bdi dir="ltr">#00357B</bdi>, בהיר <bdi dir="ltr">#EEEBDA</bdi> ולבן.`, ["#00357B", "#EEEBDA", "#fff"]],
      ["v3", "V3 · ספר מותג · ברירת מחדל", `כחול <bdi dir="ltr">#237DFF</bdi>, מנטה <bdi dir="ltr">#78F5C8</bdi>, ורוד <bdi dir="ltr">#FF9BC8</bdi>, צהוב <bdi dir="ltr">#FFF055</bdi> ואפור <bdi dir="ltr">#23233A</bdi>.`, ["#237DFF", "#78F5C8", "#FF9BC8", "#FFF055", "#23233A"]],
      ["v4", "V4", `סגול <bdi dir="ltr">#293896</bdi>, מנטה <bdi dir="ltr">#78F5C8</bdi>, ורוד <bdi dir="ltr">#FF9BC8</bdi>, צהוב <bdi dir="ltr">#FFF055</bdi> ואפור <bdi dir="ltr">#23233A</bdi>.`, ["#293896", "#78F5C8", "#FF9BC8", "#FFF055", "#23233A"]],
    ],
  },
  {
    name: "logo",
    title: "לוגו",
    options: [
      ["v1", "V1 · ברירת מחדל", "MARKET מקבוצת אשמורת, עם עגלה וקופסה."],
      ["v6", "V6", "MARKET מקבוצת אשמורת, עם קופסה, סרט ורוד וסמן."],
      ["v7", "V7", "MARKET מקבוצת אשמורת, קופסה בקו כחול מלא."],
      ["v8", "V8", "MARKET מקבוצת אשמורת, קופסה כחולה עם לב."],
      ["v9", "V9", "MARKET מקבוצת אשמורת, קופסה חומה פתוחה עם לב."],
    ],
    note: "הלוגו מתחלף בהדר, בתפריט המובייל ובפוטר. כל הלוגואים משויכים לפלטת צבעים V3.",
    link: ["https://leonavit.github.io/logos-blocks/", "לינק ללוגואים"],
  },
  {
    name: "listingHero",
    title: "חלק עליון עמוד קטגוריה",
    toggles: [
      ["listingCenter", "מרכוז", "פירורי הלחם, הכותרת ובועות תתי הקטגוריות במרכז (ברירת מחדל). כבוי: מיושרים לימין."],
    ],
  },
  {
    name: "adLayout",
    title: "הגדרות פריסת באנרים",
    toggles: [
      [adKey("top-strip"), "סטריפ עליון", "פס צר מעל ההדר. נפתח בגלישה ודוחף את התוכן למטה."],
      [adKey("corner-peek"), "פינה מבצבצת", "בלוק בפינה הימנית התחתונה: קודם מבצבצת לשונית ואז הוא נכנס. במובייל בר בתחתית המסך."],
      [adKey("bottom-center"), "באנר תחתון", "באנר רחב בתחתית ובמרכז המסך, עולה מלמטה."],
      [adKey("interstitial"), "מסך מלא", "פופאפ עם שכבה כהה. מהדף השני בביקור ואחרי 4 שניות לפחות. <span class=\"theme-warn\">כבוי במובייל.</span>"],
      [adKey("pre-footer"), "לפני הפוטר", "סטריפ בתוך הדף, ממש מעל הפוטר."],
      ["adTimers", "טיימר סגירה", "דולק: ספירה לאחור וקו התקדמות. כבוי: נסגר רק ב־X."],
    ],
    action: ["data-ads-replay", "הצג שוב"],
    note: "בכל ביקור מוצג רק באנר פולשני אחד, פינה או מסך מלא. כדי לראות את המסך המלא, כבו את הפינה ולחצו «הצג שוב». באנרים צפים לא מוצגים בתשלום, בהתחברות, באישור הזמנה ובעמודים המשפטיים.",
  },
];

let state = load();
let markers = null;
let onHeroChange = () => {};
let onSuppliersChange = () => {};
let onAdsChange = () => {};
let onAdsReplay = () => {};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return {
      rev: REV,
      header: defaults.header,
      hero: saved.rev >= 22 && ["v1", "v2", "v3", "v4"].includes(saved.hero) ? saved.hero : defaults.hero,
      heroEffect: saved.rev >= 8 && saved.heroEffect === "v1" ? "v1" : defaults.heroEffect,
      categories: defaults.categories,
      featured: defaults.featured,
      banners: defaults.banners,
      mobileMenu: defaults.mobileMenu,
      mobileCarousel: saved.rev >= 7 && saved.mobileCarousel === "v1" ? "v1" : defaults.mobileCarousel,
      railCols: saved.rev >= 12 && ["5", "6"].includes(saved.railCols) ? saved.railCols : defaults.railCols,
      listingCols: saved.rev >= 13 && ["5", "6"].includes(saved.listingCols) ? saved.listingCols : defaults.listingCols,
      suppliers: defaults.suppliers,
      palette: saved.rev >= 25 && ["grey", "v1", "v2", "v3", "v4"].includes(saved.palette) ? saved.palette : defaults.palette,
      logo: saved.rev >= 25 && ["v1", "v6", "v7", "v8", "v9"].includes(saved.logo) ? saved.logo : defaults.logo,
      wideHeader: defaults.wideHeader,
      listingCenter: saved.rev >= 10 && saved.listingCenter === false ? false : defaults.listingCenter,
      ...Object.fromEntries(Object.keys(adDefaults).map((key) => [key, saved.rev >= 11 && typeof saved[key] === "boolean" ? saved[key] : adDefaults[key]])),
    };
  } catch {
    return { rev: REV, ...defaults };
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
}

function loadChanges() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHANGES_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim()) : [];
  } catch {
    return [];
  }
}

let recentChanges = loadChanges();

function saveChanges() {
  try {
    localStorage.setItem(CHANGES_KEY, JSON.stringify(recentChanges));
  } catch {
    /* storage unavailable */
  }
}

function changesFieldsMarkup() {
  const saved = recentChanges.map((change, index) => `<div class="theme-change-row">
    <input type="text" class="theme-change-input" data-change-input="${index}" value="${esc(change)}" aria-label="שינוי ${index + 1}">
    <button type="button" class="theme-change-remove" data-change-remove="${index}" aria-label="הסרת השינוי ${index + 1}">×</button>
  </div>`).join("");
  return `${saved}<div class="theme-change-row is-draft">
    <input type="text" class="theme-change-input" data-change-draft placeholder="כתיבת שינוי…" aria-label="כתיבת שינוי חדש">
    <button type="button" class="theme-change-add" data-change-add>+ הוספה</button>
  </div>`;
}

function changesGroupMarkup(num) {
  return `<fieldset class="theme-group theme-changes">
    <legend><span class="theme-group-num" aria-hidden="true">${num}</span><span class="theme-legend-icon">${groupIcons.recentChanges}</span>שינויים אחרונים</legend>
    <p class="theme-note">כותבים שינוי ולוחצים «+ הוספה». אחרי כל הוספה נפתח שדה נוסף מתחת.</p>
    <div class="theme-changes-fields" data-changes-fields>${changesFieldsMarkup()}</div>
    <button class="btn theme-action" type="button" data-changes-show>הצג פופאפ</button>
  </fieldset>`;
}

function paintChangesFields(panel, focusDraft = false) {
  const box = panel.querySelector("[data-changes-fields]");
  if (!box) return;
  box.innerHTML = changesFieldsMarkup();
  if (focusDraft) box.querySelector("[data-change-draft]")?.focus();
}

function commitDraftChange(panel) {
  const draft = panel.querySelector("[data-change-draft]");
  const value = draft?.value.trim();
  if (!value) {
    draft?.focus();
    return false;
  }
  recentChanges.push(value);
  saveChanges();
  paintChangesFields(panel, true);
  return true;
}

let changesDialog = null;
let changesList = null;
let changesTrigger = null;

function ensureChangesDialog() {
  if (changesDialog) return changesDialog;
  changesDialog = document.createElement("dialog");
  changesDialog.className = "auth-dialog changes-dialog";
  changesDialog.setAttribute("aria-labelledby", "changes-dialog-title");
  changesDialog.innerHTML = `<div class="auth-dialog-bar">
      <h2 id="changes-dialog-title" class="text-xl font-extrabold">שינויים אחרונים שבוצעו באתר</h2>
      <button class="auth-close" type="button" data-changes-close aria-label="סגירת הפופאפ">×</button>
    </div>
    <div data-changes-list></div>
    <button class="btn mt-5 changes-close-btn" type="button" data-changes-close>סגירה</button>`;
  changesList = changesDialog.querySelector("[data-changes-list]");
  changesDialog.addEventListener("click", (event) => {
    if (event.target === changesDialog || event.target.closest("[data-changes-close]")) changesDialog.close();
  });
  changesDialog.addEventListener("close", () => {
    changesTrigger?.focus?.();
    changesTrigger = null;
  });
  document.body.appendChild(changesDialog);
  return changesDialog;
}

function changeTextMarkup(change) {
  const words = change.trim().split(/\s+/);
  const head = words.slice(0, 2).join(" ");
  const tail = words.slice(2).join(" ");
  return tail ? `<strong>${esc(head)}</strong> ${esc(tail)}` : `<strong>${esc(head)}</strong>`;
}

function showChangesPopup(panel) {
  const draft = panel.querySelector("[data-change-draft]");
  if (draft?.value.trim()) commitDraftChange(panel);
  recentChanges = recentChanges.map((change) => change.trim()).filter(Boolean);
  saveChanges();
  paintChangesFields(panel);
  const dialog = ensureChangesDialog();
  changesList.innerHTML = recentChanges.length
    ? `<ul class="changes-list">${recentChanges.map((change) => `<li><span class="change-check" data-lottie="check-in-reveal" data-lottie-play="once" aria-hidden="true"></span><span class="change-text">${changeTextMarkup(change)}</span></li>`).join("")}</ul>`
    : `<p class="changes-empty">עדיין לא הוזנו שינויים.</p>`;
  mountLottieIcons(dialog);
  changesTrigger = panel.querySelector("[data-changes-show]");
  if (!dialog.open) dialog.showModal();
  dialog.querySelector("[data-changes-close]")?.focus();
}

export function getTheme() {
  return state;
}

export function adSettings() {
  return {
    enabled: Object.fromEntries(adSlots.map((slot) => [slot.id, state[adKey(slot.id)] === true])),
    timers: state.adTimers === true,
  };
}

function applyPalette() {
  const root = document.documentElement;
  if (state.palette === "grey") delete root.dataset.palette;
  else root.dataset.palette = state.palette;
  const surface = getComputedStyle(root).getPropertyValue("--color-surface").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", surface);
}

function applyLogo() {
  const logo = logos[state.logo] || logos.v1;
  document.documentElement.dataset.logo = state.logo;
  document.querySelectorAll("[data-site-logo]").forEach((img) => {
    if (img.getAttribute("src") === logo.src) return;
    img.src = logo.src;
    img.width = logo.width;
    img.height = logo.height;
  });
}

function applyMobileMenu() {
  document.documentElement.dataset.mobileMenu = state.mobileMenu;
  if (state.mobileMenu !== "v2") document.documentElement.classList.remove("is-menu-cover");
}

function applyListingHero() {
  document.documentElement.toggleAttribute("data-listing-center", state.listingCenter);
}

function applyMobileCarousel() {
  document.documentElement.dataset.mobileCarousel = state.mobileCarousel;
}

function applyRailCols() {
  document.documentElement.dataset.railCols = state.railCols;
}

function applyListingCols() {
  document.documentElement.dataset.listingCols = state.listingCols;
}

function applyHeader() {
  const search = document.getElementById("search-slot");
  const nav = document.querySelector("[data-main-nav]");
  const topSlot = document.getElementById("topbar-search");
  const tagline = document.getElementById("topbar-tagline");
  const tools = document.querySelector(".header-bar .header-tools");
  if (!search || !nav || !topSlot || !tools) return;
  if (!markers) {
    markers = { search: document.createComment("search-slot"), nav: document.createComment("main-nav") };
    search.before(markers.search);
    nav.before(markers.nav);
  }
  nav.megaClose?.();
  document.documentElement.toggleAttribute("data-header-wide", state.wideHeader);
  const moved = state.header === "v2" && desktop.matches;
  document.documentElement.dataset.headerLayout = moved ? "v2" : "v1";
  if (tagline) tagline.hidden = moved;
  if (moved) topSlot.append(search);
  else markers.search.after(search);
  if (moved && state.suppliers !== "v2") tools.before(nav);
  else markers.nav.after(nav);
}

function panelMarkup() {
  return `<div class="theme-panel-head">
    <h2 id="theme-panel-title" class="text-xl font-extrabold">אפשרויות תבנית</h2>
    <button class="auth-close" type="button" data-theme-close aria-label="סגירת אפשרויות התבנית">×</button>
  </div>
  <div class="theme-panel-body">
    ${groups.map((group, index) => `<fieldset class="theme-group">
      <legend><span class="theme-group-num" aria-hidden="true">${index + 1}</span><span class="theme-legend-icon">${groupIcons[group.name]}</span>${group.title}</legend>
      ${(group.options || []).map(([value, label, text, swatches]) => `<label class="theme-option">
        <input type="radio" name="${group.name}" value="${value}" ${state[group.name] === value ? "checked" : ""} data-theme-option>
        <span><strong>${label}</strong><small>${text}</small>${swatches ? `<span class="theme-swatches" aria-hidden="true">${swatches.map((color) => `<span style="background:${color}"></span>`).join("")}</span>` : ""}</span>
      </label>`).join("")}
      ${group.checkbox ? `<label class="theme-option">
        <input type="checkbox" name="${group.checkbox[0]}" ${state[group.checkbox[0]] ? "checked" : ""} data-theme-toggle>
        <span><strong class="theme-option-title"><span class="theme-legend-icon">${groupIcons[group.checkbox[0]]}</span>${group.checkbox[1]}</strong><small>${group.checkbox[2]}</small></span>
      </label>` : ""}
      ${(group.toggles || []).map(([name, label, text]) => `<label class="theme-option">
        <input type="checkbox" name="${name}" ${state[name] ? "checked" : ""} data-theme-toggle>
        <span><strong>${label}</strong><small>${text}</small></span>
      </label>`).join("")}
      ${group.action ? `<button class="btn btn-line theme-action" type="button" ${group.action[0]}>${group.action[1]}</button>` : ""}
      ${group.note ? `<p class="theme-note">${group.note}</p>` : ""}
      ${group.link ? `<p class="theme-note"><a class="theme-link" href="${group.link[0]}" target="_blank" rel="noopener noreferrer">${group.link[1]}</a></p>` : ""}
    </fieldset>`).join("")}
    ${changesGroupMarkup(groups.length + 1)}
    <button class="btn btn-line theme-reset" type="button" data-theme-reset>איפוס לברירת מחדל</button>
  </div>`;
}

function syncInputs(panel) {
  panel.querySelectorAll("[data-theme-option]").forEach((input) => {
    input.checked = state[input.name] === input.value;
  });
  panel.querySelectorAll("[data-theme-toggle]").forEach((input) => {
    input.checked = state[input.name] === true;
  });
}

function setOption(name, value, panel) {
  if (state[name] === value) return;
  state = { ...state, [name]: value };
  save();
  syncInputs(panel);
  if (name === "header" || name === "wideHeader" || name === "suppliers") applyHeader();
  if (name === "hero" || name === "heroEffect" || name === "categories" || name === "featured" || name === "banners") onHeroChange();
  if (name === "mobileMenu") applyMobileMenu();
  if (name === "mobileCarousel") {
    applyMobileCarousel();
    onHeroChange();
  }
  if (name === "railCols") {
    applyRailCols();
    onHeroChange();
  }
  if (name === "listingCols") applyListingCols();
  if (name === "suppliers") onSuppliersChange();
  if (name === "palette") applyPalette();
  if (name === "logo") {
    applyLogo();
    setOption("palette", "v3", panel);
  }
  if (name === "listingCenter") applyListingHero();
  if (name in adDefaults) onAdsChange();
}

export function bindThemeOptions({ heroChange, suppliersChange, adsChange, adsReplay } = {}) {
  onHeroChange = heroChange || onHeroChange;
  onSuppliersChange = suppliersChange || onSuppliersChange;
  onAdsChange = adsChange || onAdsChange;
  onAdsReplay = adsReplay || onAdsReplay;

  const gear = document.createElement("button");
  gear.type = "button";
  gear.className = "theme-gear";
  gear.setAttribute("aria-label", "אפשרויות תבנית");
  gear.setAttribute("aria-expanded", "false");
  gear.setAttribute("aria-controls", "theme-panel");
  gear.innerHTML = gearIcon;

  const panel = document.createElement("aside");
  panel.id = "theme-panel";
  panel.className = "theme-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "false");
  panel.setAttribute("aria-labelledby", "theme-panel-title");
  panel.inert = true;
  panel.innerHTML = panelMarkup();

  document.body.append(gear, panel);

  const toggle = (open) => {
    panel.classList.toggle("is-open", open);
    panel.inert = !open;
    gear.setAttribute("aria-expanded", String(open));
    if (open) panel.querySelector("[data-theme-option]:checked")?.focus();
    else gear.focus();
  };

  gear.addEventListener("click", () => toggle(!panel.classList.contains("is-open")));
  panel.addEventListener("click", (event) => {
    if (event.target.closest("[data-theme-close]")) toggle(false);
    if (event.target.closest("[data-ads-replay]")) onAdsReplay();
    if (event.target.closest("[data-theme-reset]")) {
      Object.keys(adDefaults).forEach((key) => setOption(key, adDefaults[key], panel));
      setOption("header", defaults.header, panel);
      setOption("hero", defaults.hero, panel);
      setOption("heroEffect", defaults.heroEffect, panel);
      setOption("categories", defaults.categories, panel);
      setOption("featured", defaults.featured, panel);
      setOption("banners", defaults.banners, panel);
      setOption("mobileMenu", defaults.mobileMenu, panel);
      setOption("mobileCarousel", defaults.mobileCarousel, panel);
      setOption("railCols", defaults.railCols, panel);
      setOption("listingCols", defaults.listingCols, panel);
      setOption("suppliers", defaults.suppliers, panel);
      setOption("palette", defaults.palette, panel);
      setOption("logo", defaults.logo, panel);
      setOption("wideHeader", defaults.wideHeader, panel);
      setOption("listingCenter", defaults.listingCenter, panel);
    }
  });
  panel.addEventListener("change", (event) => {
    const input = event.target.closest("[data-theme-option]");
    if (input) setOption(input.name, input.value, panel);
    const toggle = event.target.closest("[data-theme-toggle]");
    if (toggle) setOption(toggle.name, toggle.checked, panel);
  });
  panel.addEventListener("click", (event) => {
    if (event.target.closest("[data-change-add]")) {
      commitDraftChange(panel);
      return;
    }
    const remove = event.target.closest("[data-change-remove]");
    if (remove) {
      recentChanges.splice(Number(remove.dataset.changeRemove), 1);
      saveChanges();
      paintChangesFields(panel, true);
      return;
    }
    if (event.target.closest("[data-changes-show]")) showChangesPopup(panel);
  });
  panel.addEventListener("input", (event) => {
    const input = event.target.closest("[data-change-input]");
    if (!input) return;
    recentChanges[Number(input.dataset.changeInput)] = input.value;
    saveChanges();
  });
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    if (event.target.closest("[data-change-draft]")) {
      event.preventDefault();
      commitDraftChange(panel);
    } else if (event.target.closest("[data-change-input]")) {
      event.preventDefault();
      panel.querySelector("[data-change-draft]")?.focus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("is-open")) toggle(false);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!panel.classList.contains("is-open")) return;
    if (panel.contains(event.target) || gear.contains(event.target) || event.target.closest(".changes-dialog")) return;
    panel.classList.remove("is-open");
    panel.inert = true;
    gear.setAttribute("aria-expanded", "false");
  });

  desktop.addEventListener("change", applyHeader);
  applyHeader();
  applyMobileMenu();
  applyMobileCarousel();
  applyRailCols();
  applyListingCols();
  applyListingHero();
  applyPalette();
  applyLogo();
}
