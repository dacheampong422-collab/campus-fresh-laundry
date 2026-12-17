// Change these for each business you sell the site to.
const CONFIG = {
  whatsapp: "233538425422", // owner's number: 233 then 9 digits
  items: [
    { name: "Wash and fold a shirt", price: 5, type: "wash" },
    { name: "Wash and fold trousers", price: 8, type: "wash" },
    { name: "Wash a bedsheet", price: 15, type: "wash" },
    { name: "Iron a shirt", price: 3, type: "iron" },
    { name: "Iron trousers", price: 4, type: "iron" }
  ]
};
const $ = (selector) => document.querySelector(selector);

// 1. Mobile menu
$("#menu").addEventListener("click", () => {
  const open = $("#nav").classList.toggle("open");
  $("#menu").setAttribute("aria-expanded", open);
});

// 2. Saved theme
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("#theme").textContent = theme === "dark" ? "Light mode" : "Dark mode";
}
let saved;
try { saved = localStorage.getItem("theme"); } catch (e) {}
setTheme(saved || "light");
$("#theme").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

// 3. Price list and filter (prices page only)
function showPrices(filter) {
  $("#prices").innerHTML = CONFIG.items
    .filter((item) => filter === "all" || item.type === filter)
    .map((item) => `<tr><td>${item.name}</td><td>GH₵${item.price}</td></tr>`)
    .join("");
}
if ($("#prices")) {
  showPrices("all");
  const buttons = document.querySelectorAll("[data-filter]");
  buttons.forEach((button) => button.addEventListener("click", () => {
    buttons.forEach((b) => b.setAttribute("aria-pressed", b === button));
    showPrices(button.dataset.filter);
  }));
}

// 4 and 5. Live total, form check and WhatsApp order (order page only)
const form = $("#order");
if (form) {
  $("#items").innerHTML = CONFIG.items.map((item, i) =>
    `<label for="item${i}">${item.name} (GH₵${item.price})</label>
     <input id="item${i}" type="number" min="0" max="100" step="1" value="0">`).join("");

  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  $("#date").min = today;

  const quantity = (i) => Math.max(0, Math.floor(Number($("#item" + i).value) || 0));
  const total = () => CONFIG.items.reduce((sum, item, i) => sum + item.price * quantity(i), 0);
  form.addEventListener("input", () => {
    $("#total").textContent = `Estimated total: GH₵${total()}`;
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = (id) => $("#" + id).value.trim();
    let error = "";
    if (value("name").length < 2) error = "Enter your name.";
    else if (!/^(0|\+?233)\d{9}$/.test(value("phone").replace(/\s/g, ""))) error = "Enter a Ghana number, like 024 123 4567.";
    else if (!value("hostel")) error = "Enter your hostel and room.";
    else if (!value("date") || value("date") < today) error = "Pick today or a later date.";
    else if (total() === 0) error = "Add at least one item.";
    $("#error").textContent = error;
    if (error) return;

    const lines = CONFIG.items
      .map((item, i) => quantity(i) ? `${quantity(i)} x ${item.name}` : "")
      .filter(Boolean);
    const message = [
      "New pickup order",
      `Name: ${value("name")}`, `Phone: ${value("phone")}`,
      `Hostel: ${value("hostel")}`, `Date: ${value("date")}`,
      ...lines, `Estimated total: GH₵${total()}`, `Notes: ${value("notes") || "none"}`
    ].join("\n");
    location.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
  });
}
