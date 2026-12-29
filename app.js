(() => {
const S = window.SITE, $ = q => document.querySelector(q);
const preview = new URLSearchParams(location.search).has("preview");
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const safeUrl = u => /^https:\/\//i.test(u || "") ? u : "";

// Header, footer, logo
$("#year").textContent = new Date().getFullYear();
for (const [name, url] of [["Facebook", S.facebook], ["Instagram", S.instagram], ["eBay", S.ebayStore]]) {
  if (!safeUrl(url)) continue;
  const a = el("a", "", name); a.href = url; a.target = "_blank"; a.rel = "noopener"; $("#social").append(a);
}
if (safeUrl(S.ebayStore)) { $("#store").href = S.ebayStore; $("#store").hidden = false; }
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("show"));
$("#nav").onclick = e => { if (e.target.closest("a")) { $("#nav").classList.remove("show"); $("#menu").setAttribute("aria-expanded", false); } };

// Card pile background and collection fans
const scry = n => "https://api.scryfall.com/cards/named?format=image&version=normal&exact=" + encodeURIComponent(n);
const wiki = n => "https://en.wikipedia.org/wiki/Special:FilePath/" + encodeURIComponent(n) + "?width=300";
const CARDS = {
  mtg: ["Black Lotus","Lightning Bolt","Sol Ring","Serra Angel","Shivan Dragon","Counterspell","Llanowar Elves","Birds of Paradise","Wrath of God","Dark Ritual","Atraxa, Praetors' Voice","Sheoldred, the Apocalypse"].map(scry),
  pokemon: [4,2,15,10,6,16,14,1,8,58,44,46].map(n => `https://images.pokemontcg.io/base1/${n}.png`),
  sports: ["HonusWagnerCard.jpg","King Kelly 0554fu.jpg","Evers baseball card.jpg","Clark Griffith, Cincinnati Reds, baseball card portrait LCCN2008676458.jpg","T202 Chase Wolter 1912.png"].map(wiki)
};
if (S.myCards.length) CARDS.sports = [...S.myCards, ...CARDS.sports];

function cardImg(src) {
  const img = el("img"); img.alt = ""; img.decoding = "async"; img.referrerPolicy = "strict-origin-when-cross-origin";
  img.onerror = () => img.remove(); img.src = src; return img;
}
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let extra = []; // eBay listing photos join the pile
function drawPile() {
  seed = 7;
  const deck = [...CARDS.mtg, ...CARDS.pokemon, ...CARDS.sports, ...CARDS.sports, ...extra.slice(0, 12)]
    .map(src => [rand(), src]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const w = innerWidth < 700 ? 110 : 170, cols = Math.ceil(innerWidth / (w * .68)) + 1, rows = Math.ceil(innerHeight / (w * .9)) + 1;
  const nodes = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const img = cardImg(deck[nodes.length % deck.length]);
    Object.assign(img.style, { width: w + "px", left: (c + rand() * .8 - .7) * w * .68 + "px", top: (r + rand() * .8 - .7) * w * .9 + "px",
      transform: `rotate(${rand() * 80 - 40}deg)`, zIndex: Math.floor(rand() * 50) });
    nodes.push(img);
  }
  $("#pile").replaceChildren(...nodes);
}
let lastW = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lastW) { lastW = innerWidth; drawPile(); } });
drawPile();
document.querySelectorAll("[data-fan]").forEach(f => f.append(...CARDS[f.dataset.fan].slice(0, 3).map(cardImg)));

// Kentucky teams and listing categories
const TEAMS = {
  schools: { "Kentucky":["university of kentucky","uk wildcats","kentucky wildcats"], "Louisville":["louisville cardinals","university of louisville"], "Western Kentucky":["western kentucky","wku"], "Eastern Kentucky":["eastern kentucky","eku colonels"], "Northern Kentucky":["northern kentucky","nku"], "Murray State":["murray state"], "Morehead State":["morehead state"], "Bellarmine":["bellarmine"], "Kentucky State":["kentucky state"] },
  pros: { "Louisville Bats":["louisville bats"], "Bowling Green Hot Rods":["hot rods"], "Lexington Legends":["lexington legends"], "Florence Y'alls":["florence y'alls","florence yalls"], "Louisville City FC":["louisville city"], "Racing Louisville FC":["racing louisville"], "Lexington SC":["lexington sc","lexington sporting"], "Louisville Kings":["louisville kings"], "Kentucky Barrels":["kentucky barrels"] }
};
const KY = ["kentucky","louisville","murray state","morehead state","bellarmine","wku","nku","lexington legends","hot rods","florence y'alls","florence yalls","lexington sc"];
const has = (text, words) => words.some(w => new RegExp("(^|[^a-z])" + w + "($|[^a-z])").test(text));
function category(title) {
  const t = title.toLowerCase();
  if (has(t, ["pokemon","pokémon"])) return "pokemon";
  if (has(t, ["mtg","magic the gathering","magic: the gathering"])) return "mtg";
  if (has(t, KY)) return "ky";
  // Looks like a sports card from outside Kentucky: not shown on the site
  if (has(t, ["topps","panini","bowman","donruss","prizm","upper deck","fleer","nfl","nba","mlb","nhl","rookie","rc"])) return null;
  return "other";
}

// eBay listings
const CATS = { all:"All", mtg:"Magic", pokemon:"Pokémon", ky:"Kentucky Sports", other:"More" };
let items = [], cat = "all", team = null, shown = 12;
const chip = (label, on, click) => { const b = el("button", "chip", label); b.type = "button"; b.setAttribute("aria-pressed", on); b.onclick = click; return b; };
function setShop(c, t = null) { cat = c; team = t; shown = 12; $("#search").value = ""; drawItems(); }
const WIKI = {
  "Kentucky":"Kentucky Wildcats", "Louisville":"Louisville Cardinals", "Western Kentucky":"Western Kentucky Hilltoppers and Lady Toppers",
  "Eastern Kentucky":"Eastern Kentucky Colonels", "Northern Kentucky":"Northern Kentucky Norse", "Murray State":"Murray State Racers",
  "Morehead State":"Morehead State Eagles", "Bellarmine":"Bellarmine Knights", "Kentucky State":"Kentucky State Thorobreds",
  "Louisville Bats":"Louisville Bats", "Bowling Green Hot Rods":"Bowling Green Hot Rods", "Lexington Legends":"Lexington Legends",
  "Florence Y'alls":"Florence Y'alls", "Louisville City FC":"Louisville City FC", "Racing Louisville FC":"Racing Louisville FC",
  "Lexington SC":"Lexington SC", "Louisville Kings":"Louisville Kings", "Kentucky Barrels":"Kentucky Barrels"
};
const logos = { ...S.teamLogos };
function drawTeams() {
  for (const [box, list] of Object.entries(TEAMS))
    $("#" + box).replaceChildren(...Object.entries(list).map(([name]) => {
      const b = chip("", team === name, () => { setShop("ky", name); $("#shop").scrollIntoView(); });
      b.className = "team";
      if (logos[name]) { const img = el("img"); img.alt = ""; img.onerror = () => img.remove(); img.src = logos[name]; b.append(img); }
      b.append(el("span", "", name));
      return b;
    }));
}
// Logos come from each team's Wikipedia page; a team without one shows its name.
async function loadLogos() {
  try {
    const q = new URLSearchParams({ action:"query", format:"json", origin:"*", redirects:"1", prop:"pageimages", piprop:"thumbnail|name",
      pithumbsize:"200", pilicense:"any", pilimit:"50", titles:Object.values(WIKI).join("|") });
    const { query } = await (await fetch("https://en.wikipedia.org/w/api.php?" + q)).json();
    const moved = Object.fromEntries([...(query.normalized || []), ...(query.redirects || [])].map(m => [m.from, m.to]));
    const pages = Object.values(query.pages);
    for (const [name, title] of Object.entries(WIKI)) {
      let t = title; for (let i = 0; i < 3 && moved[t]; i++) t = moved[t];
      const p = pages.find(p => p.title === t);
      if (!logos[name] && p?.thumbnail && /logo|wordmark|crest|\.svg/i.test(p.pageimage)) logos[name] = p.thumbnail.source;
    }
    drawTeams();
  } catch {}
}
loadLogos();
function drawItems() {
  drawTeams();
  $("#shop-filters").replaceChildren(...Object.entries(CATS).map(([k, v]) => chip(v, cat === k && !team, () => setShop(k))));
  if (team) $("#shop-filters").append(chip(team + " ✕", true, () => setShop("ky")));
  const q = $("#search").value.trim().toLowerCase(), words = team && { ...TEAMS.schools, ...TEAMS.pros }[team];
  let list = items.filter(i => (cat === "all" || i.cat === cat) && (!words || has(i.title.toLowerCase(), words)) && i.title.toLowerCase().includes(q));
  const dir = $("#sort").value;
  if (dir) list = [...list].sort((a, b) => dir === "up" ? a.price - b.price : b.price - a.price);
  $("#items").replaceChildren(...list.slice(0, shown).map(i => {
    const c = el("article", "card");
    if (safeUrl(i.image)) { const img = el("img"); img.src = i.image; img.alt = i.title; img.loading = "lazy"; c.append(img); }
    c.append(el("h3", "", i.title), el("p", "price", new Intl.NumberFormat("en-US", { style:"currency", currency:i.currency || "USD" }).format(i.price)));
    if (i.auction) c.append(el("small", "", "Auction: current bid when last updated"));
    if (safeUrl(i.url)) { const a = el("a", "btn small", "View on eBay"); a.href = i.url; a.target = "_blank"; a.rel = "noopener"; c.append(a); }
    return c;
  }));
  if (!list.length) $("#items").append(el("p", "empty", items.length ? "Nothing matches right now. Send us a message and tell us what you're hunting." : "Listings are on the way. Check back soon."));
  $("#more").hidden = list.length <= shown;
}
$("#search").oninput = () => { shown = 12; drawItems(); };
$("#sort").onchange = drawItems;
$("#more").onclick = () => { shown += 12; drawItems(); };
document.querySelectorAll("[data-jump]").forEach(b => b.onclick = () => { setShop(b.dataset.jump); $("#shop").scrollIntoView(); });

// Events
let events = [];
const when = e => new Date(`${e.date}T${e.time || "00:00"}:00`);
function addToCalendar(e) {
  const clean = s => String(s || "").replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const d = e.date.replace(/-/g, "");
  const start = e.time ? `DTSTART:${d}T${e.time.replace(":", "")}00` : `DTSTART;VALUE=DATE:${d}`;
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Colonels Collectibles//EN","BEGIN:VEVENT",`UID:${d}-${Math.random().toString(36).slice(2)}@colonelscollectibles.com`,`DTSTAMP:${stamp}`,start,`SUMMARY:${clean(e.title)}`,`LOCATION:${clean(e.location)}`,`DESCRIPTION:${clean(e.description)}`,"END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a = el("a"); a.href = URL.createObjectURL(new Blob([ics], { type:"text/calendar" })); a.download = "event.ics"; a.click();
}
function drawEvents() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const upcoming = events.filter(e => when(e) >= today).sort((a, b) => when(a) - when(b));
  $("#next").hidden = !upcoming.length;
  if (upcoming.length) {
    const days = Math.round((new Date(upcoming[0].date + "T00:00:00") - today) / 864e5);
    $("#next").replaceChildren(el("span", "", "Next up: " + upcoming[0].title), el("strong", "", days === 0 ? "Today!" : days === 1 ? "Tomorrow!" : `In ${days} days`));
  }
  const list = upcoming;
  $("#event-list").replaceChildren(...list.map(e => {
    const c = el("article", "card");
    c.append(el("p", "price", when(e).toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric" })), el("h3", "", e.title),
      el("small", "", [e.time && when(e).toLocaleTimeString("en-US", { hour:"numeric", minute:"2-digit" }), e.location].filter(Boolean).join(" · ")),
      el("p", "", e.description));
    if (safeUrl(e.link)) { const a = el("a", "", "Details"); a.href = e.link; a.target = "_blank"; a.rel = "noopener"; c.append(a); }
    const b = el("button", "btn small ghost", "Add to calendar"); b.onclick = () => addToCalendar(e); c.append(b);
    return c;
  }));
  if (!list.length) $("#event-list").append(el("p", "empty", "No upcoming shows posted yet."));
}

// Load data. Add ?preview to the address to see labeled sample content.
const load = url => fetch(url, { cache:"no-cache" }).then(r => r.ok ? r.json() : Promise.reject()).catch(() => null);
const soon = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
const useItems = list => { items = list.map(i => ({ ...i, price:Number(i.price), cat:category(i.title) })).filter(i => i.cat); drawItems();
  extra = items.map(i => safeUrl(i.image)).filter(Boolean); if (extra.length) drawPile(); };
if (preview) {
  events = [["SAMPLE: Card Show", 10], ["SAMPLE: Collectors Expo", 31]]
    .map(([title, n]) => ({ title, date:soon(n), time:"10:00", location:"Sample location", description:"Placeholder, not a real show." }));
  drawEvents();
  useItems([["SAMPLE MTG single",12.5],["SAMPLE Pokémon slab",80],["SAMPLE Kentucky Wildcats card",25],["SAMPLE Louisville Bats card",6]].map(([title, price]) => ({ title, price })));
  $("#updated").textContent = "Preview mode: these are sample listings.";
} else {
  drawEvents(); drawItems();
  load("data/events.json").then(d => { if (Array.isArray(d)) { events = d; drawEvents(); } });
  load("data/items.json").then(d => {
    if (!d) return;
    useItems(d.items || []);
    if (d.updated) $("#updated").textContent = "Updated " + new Date(d.updated).toLocaleString("en-US", { dateStyle:"medium", timeStyle:"short" }) + ". eBay has the live price and availability.";
  });
}

// Contact form (FormSubmit emails the message; no server needed)
$("#form").onsubmit = async e => {
  e.preventDefault();
  const form = e.target, btn = form.querySelector("button"), status = $("#status");
  const data = Object.fromEntries(new FormData(form));
  data._subject = "Website: " + data.topic;
  btn.disabled = true; status.textContent = "Sending...";
  try {
    const r = await fetch("https://formsubmit.co/ajax/" + atob(S.formKey), { method:"POST", headers:{ "Content-Type":"application/json", Accept:"application/json" }, body:JSON.stringify(data) });
    const res = await r.json();
    if (!r.ok || String(res.success) !== "true") throw new Error();
    form.reset(); status.textContent = "Message sent. We'll be in touch.";
  } catch {
    status.textContent = "That didn't send. Please try again in a few minutes.";
  }
  btn.disabled = false;
};
})();
