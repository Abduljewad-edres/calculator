// =====================
// DARK MODE TOGGLE
// =====================
const themeToggle = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", savedTheme);
if (themeToggle) themeToggle.textContent = savedTheme === "dark" ? "Light Mode" : "Dark Mode";


if (themeToggle) {
themeToggle.addEventListener("click", () => {
const current = document.documentElement.getAttribute("data-theme");
const next = current === "dark" ? "light" : "dark";
document.documentElement.setAttribute("data-theme", next);
localStorage.setItem("theme", next);
themeToggle.textContent = next === "dark" ? "Light Mode" : "Dark Mode";
});
}


// =====================
// LANGUAGE SWITCHER
// =====================
const langSelect = document.getElementById("language-select");
const savedLang = localStorage.getItem("lang") || "en";
applyLanguage(savedLang);
if (langSelect) langSelect.value = savedLang;


if (langSelect) {
langSelect.addEventListener("change", () => {
localStorage.setItem("lang", langSelect.value);
applyLanguage(langSelect.value);
});
}


// =====================
// TRANSLATIONS
// =====================
const translations = {
en: {
homeTitle: "Welcome to My Portfolio",
aboutTitle: "About Me",
servicesTitle: "My Services",
contactTitle: "Contact Me",
aboutText: "I am a software engineering student building modern web projects."
},
am: {
homeTitle: "እንኳን ወደ ድረገፄ በደህና መጡ",
aboutTitle: "ስለ እኔ",
servicesTitle: "አገልግሎቼ",
contactTitle: "አግኙኝ",
aboutText: "ዘመናዊ ድረ-ገፆችን የማበርታት ተማሪ ነኝ።"
},
or: {
homeTitle: "Baga Nagaan Dhuftan",
aboutTitle: "Waa'ee Koo",
servicesTitle: "Tajaajilawwan Koo",
contactTitle: "Naa Qunnamaa",
aboutText: "Projektoota websaayitii yeroo ammaa hojjechuu barataa software engineering ti."
}
};


function applyLanguage(lang) {
document.querySelectorAll("[data-text]").forEach(el => {
const key = el.getAttribute("data-text");
if (translations[lang] && translations[lang][key]) {
el.textContent = translations[lang][key];
}
});
}