const picker = document.getElementById("datePicker");
const entry = document.getElementById("entry");

let journal = {};

// JSON'u yükle
fetch("journal.json")
  .then(res => res.json())
  .then(data => {
    journal = data;
    initFromURL();
  })
  .catch(() => {
    entry.innerHTML = "<p>Error loading journal.</p>";
  });

// Tarih seçilince
picker.addEventListener("change", () => {
  const date = picker.value;
  const text = journal[date];

  entry.innerHTML = text
    ? `<p>${text}</p>`
    : `<p class="empty">No entry for this day.</p>`;

  // URL state (share edilebilir)
  history.replaceState(null, "", `?date=${date}`);
});

// URL'den tarih okuma (?date=YYYY-MM-DD)
function initFromURL() {
  const params = new URLSearchParams(window.location.search);
  const urlDate = params.get("date");

  if (urlDate) {
    picker.value = urlDate;
    picker.dispatchEvent(new Event("change"));
  } else {
    // default bugün
    picker.valueAsDate = new Date();
    picker.dispatchEvent(new Event("change"));
  }
}
