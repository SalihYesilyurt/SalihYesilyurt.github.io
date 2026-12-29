// Tüm sayfalarda ortak: tema seçimi. <head> içinde yüklenir ki sayfa yanlış temayla açılıp yanıp sönmesin.
(() => {
  const root = document.documentElement;
  root.setAttribute("data-theme", localStorage.getItem("theme") === "light" ? "light" : "dark");

  document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("themeToggle");
    const updateIcon = () => {
      toggle.textContent = root.getAttribute("data-theme") === "light" ? "🌙" : "☀️";
    };
    updateIcon();

    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      updateIcon();
    });
  });
})();
