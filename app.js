// User interface: advisor, live weather, field records
const $ = id => document.getElementById(id);
const num = id => Math.max(0, parseFloat($(id).value) || 0);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
const store = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch { return false; } };
const LABELS = ["Monitor only", "Non-chemical control", "Spray advised", "Act urgently"];
const TINTS = ["#14804a", "#1176c4", "#e08a00", "#c81e4a"];

let crop = 0, pest = 0, current;
let records = load("cg-records");
const custom = load("cg-pests");                 // [{crop, data:[name,type,unit,etl,source]}]
custom.forEach(c => CROPS[c.crop]?.[3].push(c.data));

// ---------- Crop and pest selection ----------
function selectPest() {
  const [, , unit, etl, src] = CROPS[crop][3][pest];
  $("etl").value = etl;
  $("count").value = +(etl * 0.8).toFixed(1);    // example reading
  $("countLabel").textContent = `Your field reading (${unit})`;
  $("source").textContent = src ? `source: ${src}` : "sample value, please verify";
  $("saveMsg").textContent = "";
  update();
}

function showPests() {
  $("pestList").innerHTML = "";
  CROPS[crop][3].forEach((p, i) => {
    const b = document.createElement("button");
    b.textContent = p[0];
    b.onclick = () => { pest = i; selectPest(); };
    $("pestList").appendChild(b);
  });
  document.querySelectorAll(".crop").forEach((b, i) =>
    b.querySelector("small").textContent = `${CROPS[i][3].length} pests and diseases`);
  selectPest();
}

CROPS.forEach(([name, icon, color], i) => {
  const b = document.createElement("button");
  b.className = "crop";
  b.style.setProperty("--c", color);
  b.innerHTML = `<span>${icon}</span><b>${name}</b><small></small>`;
  b.onclick = () => { crop = i; pest = 0; showPests(); };
  $("cropGrid").appendChild(b);
});

$("addForm").onsubmit = e => {
  e.preventDefault();
  const data = [$("newName").value.trim(), $("newType").value, $("newUnit").value.trim(), num("newEtl"), "your entry"];
  if (!data[0] || !data[2] || !data[3]) return;
  CROPS[crop][3].push(data);
  custom.push({ crop, data });
  store("cg-pests", custom);
  pest = CROPS[crop][3].length - 1;
  e.target.reset();
  showPests();
};

// ---------- Decision ----------
function update() {
  const [cropName, icon, , pests] = CROPS[crop];
  const [name, type] = pests[pest];
  const temp = num("temp"), hum = num("humidity"), damage = num("damage"), wind = num("wind");
  const percent = num("count") / (num("etl") || 1) * 100;
  const ratio = Math.min(250, percent);
  const weather = 100 * Math.min(trap(temp, TYPES[type].t), trap(hum, TYPES[type].h));
  const result = infer(ratio, damage, weather);

  let score = result.score;
  if ($("friends").checked && ratio < 150) score = Math.max(0, score - 15); // natural control
  const level = score < 30 ? 0 : score < 55 ? 1 : score < 80 ? 2 : 3;
  const delay = $("rain").checked ? "rain" : wind > 15 ? "wind" : "";
  current = { crop: cropName, pest: name, reading: num("count"), etl: num("etl"), damage, temp, humidity: hum, score: Math.round(score), level };

  $("oDamage").textContent = damage + "%";
  $("oTemp").textContent = temp + " °C";
  $("oHumidity").textContent = hum + "%";
  $("oWind").textContent = wind + " km/h";
  $("rName").textContent = `${icon} ${cropName}: ${name}`;
  $("rBadge").textContent = LABELS[level];
  $("rBadge").style.background = TINTS[level];
  $("rScore").textContent = current.score;
  $("gauge").style.setProperty("--p", score);
  $("rRatio").textContent = Math.round(percent) + "%";
  $("rWeather").textContent = Math.round(weather) + "%";
  $("rWindow").textContent = level < 2 ? "Not needed" : delay ? "Wait: " + delay : "Suitable";

  const kind = type === "fungal" ? "fungicide" : "insecticide";
  const actions = [
    ["No pesticide needed now.", "Check the field again in 3 to 4 days."],
    [TYPES[type].tip, "Check the field again in 2 days."],
    [`Use ${kind === "insecticide" ? "an" : "a"} ${kind} registered for ${name} on ${cropName.toLowerCase()}, at the label dose.`, TYPES[type].tip],
    [`Treat within 24 hours with a registered ${kind} at the label dose.`, "Ask your Krishi Vigyan Kendra to confirm the problem."]
  ][level];
  if (level >= 2) actions.push(delay ? "Postpone spraying until the weather is calm and dry." : "Spray in the early morning or evening.");
  $("rActions").innerHTML = actions.map(a => `<li>${esc(a)}</li>`).join("");

  $("cRatio").innerHTML = chart(SETS.ratio, 0, 250, ratio);
  $("cDamage").innerHTML = chart(SETS.damage, 0, 100, damage);
  $("cWeather").innerHTML = chart(SETS.weather, 0, 100, weather);
  $("cOutput").innerHTML = chart(SETS.action, 0, 100, result.score, result.shape);
  $("rules").innerHTML = "<tr><th>IF pest level</th><th>AND damage</th><th>AND weather</th><th>THEN</th><th>Strength</th></tr>" +
    result.fired.map(x => `<tr><td>${x.r}</td><td>${x.d}</td><td>${x.w}</td><td><b>${x.out}</b></td>
      <td><span class="meter" style="width:${x.s * 60}px"></span>${x.s.toFixed(2)}</td></tr>`).join("");

  const total = num("dose") * num("area"), litres = num("water") * num("area"), tank = num("tank") || 1;
  $("mix").textContent = level < 2 ? "No spray is advised for these readings."
    : total && litres ? `Product: ${+total.toFixed(1)} ml or g in ${+litres.toFixed(0)} L of water (${Math.ceil(litres / tank)} tank loads, ${+(total * Math.min(tank, litres) / litres).toFixed(2)} ml or g in each full tank).`
    : "Enter the label dose to get the mixing quantity.";

  document.querySelectorAll(".crop").forEach((b, i) => b.setAttribute("aria-pressed", i === crop));
  document.querySelectorAll(".pest-list button").forEach((b, i) => b.setAttribute("aria-pressed", i === pest));
}

// ---------- Live weather (Open-Meteo, needs internet) ----------
async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

$("weatherForm").onsubmit = async e => {
  e.preventDefault();
  const q = $("city").value.trim(), msg = $("weatherMsg");
  if (!q) { msg.textContent = "Type a town or district first."; return; }
  msg.textContent = "Loading…";
  try {
    const place = (await getJSON(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(q)}`)).results?.[0];
    if (!place) { msg.textContent = "Town not found. Try a nearby bigger town."; return; }
    const w = await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=precipitation_probability&forecast_hours=6`);
    $("temp").value = Math.round(w.current.temperature_2m);
    $("humidity").value = Math.round(w.current.relative_humidity_2m);
    $("wind").value = Math.round(w.current.wind_speed_10m);
    const chance = Math.max(0, ...w.hourly.precipitation_probability);
    $("rain").checked = chance >= 50;
    msg.textContent = `${place.name}, ${place.admin1 || place.country}: weather loaded. Chance of rain in 6 h: ${chance}%.`;
    update();
  } catch {
    msg.textContent = "Could not load weather. Check your internet, or set the sliders by hand.";
  }
};

// ---------- Field records (saved in this browser) ----------
function showRecords() {
  $("counts").innerHTML = LABELS.map((l, i) =>
    `<div style="--c:${TINTS[i]}"><b>${records.filter(r => r.level === i).length}</b>${l}</div>`).join("");

  const last = records.slice(-20), w = 600 / Math.max(last.length, 8);
  $("trend").innerHTML = last.length ? `<svg viewBox="0 0 600 130">${last.map((r, i) =>
    `<rect x="${i * w + 3}" y="${110 - r.score}" width="${w - 6}" height="${r.score}" rx="4" fill="${TINTS[r.level]}"/>
     <text x="${i * w + w / 2}" y="125" font-size="11" text-anchor="middle">${+r.score}</text>`).join("")}</svg>`
    : "<p>No records yet. Save a decision from the Advisor tab.</p>";

  $("history").innerHTML = "<tr><th>Date</th><th>Crop</th><th>Pest</th><th>Reading / ETL</th><th>Score</th><th>Decision</th><th></th></tr>" +
    records.map((r, i) => `<tr><td>${esc(r.date)}</td><td>${esc(r.crop)}</td><td>${esc(r.pest)}</td><td>${+r.reading} / ${+r.etl}</td>
      <td>${+r.score}</td><td>${LABELS[r.level]}</td><td><button data-del="${i}" aria-label="Delete record">✕</button></td></tr>`).reverse().join("");
}

$("save").onclick = () => {
  records.push({ date: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }), ...current });
  $("saveMsg").textContent = store("cg-records", records) ? "Saved to field records." : "Saved for this visit only.";
  showRecords();
};
$("history").onclick = e => {
  const i = e.target.dataset.del;
  if (i === undefined) return;
  records.splice(+i, 1);
  store("cg-records", records);
  showRecords();
};
let armed = false;
$("clear").onclick = e => {
  if (!armed) { armed = true; e.target.textContent = "Click again to delete all"; return; }
  armed = false; e.target.textContent = "Delete all records";
  records = []; store("cg-records", records); showRecords();
};
$("export").onclick = () => {
  const cols = ["date", "crop", "pest", "reading", "etl", "damage", "temp", "humidity", "score", "level"];
  const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const csv = [cols.join(","), ...records.map(r => cols.map(c => cell(c === "level" ? LABELS[r.level] : r[c])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "field-records.csv";
  a.click();
  URL.revokeObjectURL(a.href);
};

// ---------- Tabs ----------
function route() {
  const id = ["advisor", "analysis", "records", "sources"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "advisor";
  document.querySelectorAll(".view").forEach(v => v.hidden = v.id !== id);
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.hash === "#" + id));
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
["form", "calc"].forEach(id => $(id).addEventListener("input", update));
$("form").addEventListener("submit", e => e.preventDefault());
showPests();
showRecords();
route();
