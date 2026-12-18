const DATA_URL = "./data/practice-data.csv";
const REQUIRED = ["service_id","name","duration_min","price","available_slot"];
let services = [];
const grid = document.querySelector("#service-grid");
const search = document.querySelector("#search");
const slotFilter = document.querySelector("#slot-filter");
const sort = document.querySelector("#sort");
const count = document.querySelector("#service-count");
const empty = document.querySelector("#empty-state");
const dialog = document.querySelector("#booking-dialog");
let selectedService = null;

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines.shift().split(",").map(x => x.trim());
  if (!REQUIRED.every(field => headers.includes(field))) throw new Error("Input CSV is missing one or more required columns.");
  return lines.filter(line => line.trim()).map(line => {
    const values = line.split(",");
    return Object.fromEntries(headers.map((h,i) => [h, (values[i] ?? "").trim()]));
  });
}
function validateRows(rows) {
  if (!rows.length) throw new Error("No service records found. Please provide a non-empty CSV.");
  const ids = new Set();
  rows.forEach((row, index) => {
    if (REQUIRED.some(field => !row[field])) throw new Error(`Record ${index+1} has a missing required value.`);
    if (ids.has(row.service_id)) throw new Error(`Duplicate service ID: ${row.service_id}`);
    ids.add(row.service_id);
    if (!/^\d+$/.test(row.duration_min) || Number(row.duration_min) <= 0) throw new Error(`Record ${index+1}: duration_min must be a positive whole number.`);
    if (!/^\d+(\.\d{1,2})?$/.test(row.price) || Number(row.price) < 0) throw new Error(`Record ${index+1}: price must be a non-negative number.`);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(row.available_slot)) throw new Error(`Record ${index+1}: available_slot must use HH:MM 24-hour time.`);
  });
  return rows;
}
const money = value => "₹" + Number(value).toLocaleString("en-IN");
function render() {
  const q = search.value.trim().toLowerCase();
  let filtered = services.filter(s => (s.name.toLowerCase().includes(q) || s.service_id.toLowerCase().includes(q)) && (slotFilter.value === "all" || s.available_slot === slotFilter.value));
  if (sort.value === "price-low") filtered.sort((a,b) => Number(a.price)-Number(b.price));
  if (sort.value === "duration") filtered.sort((a,b) => Number(a.duration_min)-Number(b.duration_min));
  count.textContent = `${filtered.length} ${filtered.length === 1 ? "service" : "services"} available`;
  grid.innerHTML = filtered.map((s,i) => `<article class="service-card">
    <div class="card-top"><span class="service-symbol" aria-hidden="true">${["✦","◈","✧"][i%3]}</span><span class="slot-pill">● ${s.available_slot}</span></div>
    <h3>${escapeHTML(s.name)}</h3><span class="service-id">${escapeHTML(s.service_id)}</span>
    <div class="card-meta"><span>◷ ${Number(s.duration_min)} min</span><span>◉ Available slot</span></div>
    <div class="card-bottom"><span class="price">${money(s.price)} <small>/ service</small></span><button class="book-btn" data-id="${escapeHTML(s.service_id)}" aria-label="Book ${escapeHTML(s.name)}, ${escapeHTML(s.service_id)}">Book now →</button></div>
  </article>`).join("");
  empty.hidden = filtered.length !== 0;
  grid.hidden = filtered.length === 0;
  grid.setAttribute("aria-busy","false");
}
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
async function init() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error("Could not load the supplied practice-data.csv file.");
    services = validateRows(parseCSV(await response.text()));
    render();
  } catch (error) {
    grid.hidden = true; grid.setAttribute("aria-busy","false");
    empty.hidden = false;
    empty.innerHTML = `<div class="empty-icon">!</div><h3>Services could not be loaded</h3><p>${escapeHTML(error.message)}</p>`;
    count.textContent = "Catalogue unavailable";
  }
}
[search,slotFilter,sort].forEach(el => el.addEventListener("input",render));
document.querySelector("#clear-filters").addEventListener("click",()=>{search.value="";slotFilter.value="all";sort.value="default";render();});
grid.addEventListener("click", event => {
  const button = event.target.closest("[data-id]");
  if (!button) return;
  selectedService = services.find(s => s.service_id === button.dataset.id);
  if (!selectedService) return;
  document.querySelector("#booking-summary").innerHTML = `<strong>${escapeHTML(selectedService.name)}</strong>Service ID: ${escapeHTML(selectedService.service_id)}<br>Duration: ${Number(selectedService.duration_min)} minutes<br>Available slot: ${escapeHTML(selectedService.available_slot)}<br>Price: ${money(selectedService.price)}`;
  document.querySelector("#booking-result").hidden = true;
  document.querySelector("#confirm-booking").hidden = false;
  dialog.showModal();
});
document.querySelector("#confirm-booking").addEventListener("click", event => {
  event.preventDefault();
  if (!selectedService) return;
  const result = document.querySelector("#booking-result");
  result.textContent = `Demo booking confirmed for ${selectedService.service_id}. No real reservation was made.`;
  result.hidden = false;
  document.querySelector("#confirm-booking").hidden = true;
});
init();
