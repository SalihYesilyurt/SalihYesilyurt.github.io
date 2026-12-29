const EDIT_URL = "https://github.com/SalihYesilyurt/SalihYesilyurt.github.io/edit/main/Ak%C4%B1%C5%9F/journal.txt";
const DRAFT_KEY = "akis-taslak";

const params = new URLSearchParams(location.search);
const stream = document.getElementById("stream");

// ---------- Okuma ----------

// journal.txt -> [{date, time, text}], en yeni üstte
function parse(source) {
  const entries = [];
  for (const line of source.split(/\r?\n/)) {
    const stamp = line.match(/^(\d{4}-\d{2}-\d{2})(?: (\d{2}:\d{2}))?\s*$/);
    if (stamp) {
      entries.push({ date: stamp[1], time: stamp[2] || "", lines: [] });
    } else if (entries.length) {
      entries[entries.length - 1].lines.push(line);
    }
  }
  return entries
    .map(({ date, time, lines }) => ({ date, time, text: lines.join("\n").trim() }))
    .filter(e => e.text)
    .reverse() // aynı dakikadakilerde dosyada sonra gelen üstte kalsın
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const TOKEN = /(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)]|(?<![\p{L}\p{N}_])#[\p{L}\p{N}_]+)/u;
const tagsOf = text => text.split(TOKEN).filter((_, i) => i % 2).filter(t => t[0] === "#").map(normalizeTag);

function normalizeTag(tag) {
  return tag.replace(/^#/, "").toLocaleLowerCase("tr");
}

// Bağlantıları ve #etiketleri tıklanabilir yapar
function renderText(text) {
  return el("p", {}, ...text.split(TOKEN).map((part, i) => {
    if (i % 2 === 0) return part;
    const href = part[0] === "#" ? `?tag=${encodeURIComponent(normalizeTag(part))}` : part;
    return el("a", { href }, part);
  }));
}

function formatDay(date) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("tr-TR", {
    day: "numeric", month: "long", year: "numeric", weekday: "long"
  });
}

function render(entries) {
  const days = new Map();
  for (const entry of entries) {
    if (!days.has(entry.date)) days.set(entry.date, []);
    days.get(entry.date).push(entry);
  }

  stream.replaceChildren(...[...days].map(([date, items]) =>
    el("section", { className: "stream-day" },
      el("h2", {}, el("a", { href: `?date=${date}` }, formatDay(date))),
      el("ol", {}, ...items.map(({ time, text }) => {
        const item = el("li", { className: "thought" });
        if (time) item.append(el("time", { dateTime: `${date}T${time}` }, time));
        item.append(renderText(text));
        return item;
      })))));

  if (!entries.length) stream.append(el("p", { className: "note" }, "Burada kayıt yok."));
}

// Filtreler adreste durur, böylece bir gün ya da etiket paylaşılabilir
const date = params.get("date");
const tag = params.get("tag");
const picker = document.getElementById("datePicker");

if (date) picker.value = date;
if (tag) document.getElementById("activeFilter").textContent = `#${tag}`;
document.getElementById("clearFilter").hidden = !date && !tag;
picker.addEventListener("change", () => {
  location.search = picker.value ? `?date=${picker.value}` : "";
});

fetch("journal.txt", { cache: "no-cache" })
  .then(res => {
    if (!res.ok) throw new Error(res.status);
    return res.text();
  })
  .then(source => render(parse(source).filter(e =>
    (!date || e.date === date) && (!tag || tagsOf(e.text).includes(normalizeTag(tag))))))
  .catch(() => {
    stream.replaceChildren(el("p", { className: "note" }, "Akış yüklenemedi. Sayfayı yenilemeyi dene."));
  });

// ---------- Yazma (?yaz) ----------

if (params.has("yaz")) {
  const form = document.getElementById("composer");
  const thought = document.getElementById("thought");
  const status = document.getElementById("composerStatus");

  form.hidden = false;
  thought.value = localStorage.getItem(DRAFT_KEY) || "";
  thought.focus();
  // Taslak, kutu elle temizlenene kadar bu tarayıcıda saklanır
  thought.addEventListener("input", () => localStorage.setItem(DRAFT_KEY, thought.value));

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    try {
      await navigator.clipboard.writeText(`\n${stamp}\n${thought.value.trim()}\n`);
    } catch {
      status.textContent = "Kopyalanamadı. Tarayıcının pano iznini kontrol et; taslağın duruyor.";
      return;
    }
    status.replaceChildren("Kopyalandı. Sekme açılmadıysa: ", el("a", { href: EDIT_URL, target: "_blank" }, "GitHub'da aç"));
    window.open(EDIT_URL, "_blank");
  });
}
