/*
  НАСТРОЙКИ САЙТА — измени значения ниже под свой праздник.
  Дата должна быть в формате YYYY-MM-DDTHH:MM:SS, например 2026-12-20T18:00:00.
*/
const CONFIG = {
  eventDate: "2026-12-09T20:00:00+03:00",
  eventTimeText: "09.12.2026 · 20:00",
  venueName: "Frantsuza Bistrot",
  venueAddress: "наб. Адмирала Лазарева, 22, Санкт-Петербург",
  mapUrl: "https://yandex.ru/maps/?text=Frantsuza%20Bistrot%2C%20наб.%20Адмирала%20Лазарева%2C%2022%2C%20Санкт-Петербург",
  gifts: [
    { name: "Подарок №1", description: "Добавь сюда пожелание" },
    { name: "Подарок №2", description: "Добавь сюда пожелание" },
    { name: "Подарок №3", description: "Добавь сюда пожелание" }
  ]
};

const $ = (id) => document.getElementById(id);
const storage = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};
const pad = (n) => String(n).padStart(2, "0");
const eventDate = new Date(CONFIG.eventDate);

function formatDate(date) {
  if (Number.isNaN(date.getTime())) return "Укажи дату";
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(date);
}
function initDetails() {
  const valid = !Number.isNaN(eventDate.getTime());
  $("hero-date").textContent = valid ? formatDate(eventDate) : "Укажи дату";
  $("hero-time").textContent = CONFIG.eventTimeText;
  $("detail-date").innerHTML = valid ? `${pad(eventDate.getDate())}.<br>${pad(eventDate.getMonth()+1)}.${eventDate.getFullYear()}` : "ДАТА<br>СКОРО";
  $("detail-time").textContent = CONFIG.eventTimeText;
  $("venue-name").textContent = CONFIG.venueName;
  $("venue-address").textContent = CONFIG.venueAddress;
  $("map-link").href = CONFIG.mapUrl;
  $("transport-note").textContent = CONFIG.transportNote;
  $("year").textContent = new Date().getFullYear();
}
function updateCountdown() {
  const diff = eventDate.getTime() - Date.now();
  if (Number.isNaN(diff)) return;
  const total = Math.max(0, diff);
  $("days").textContent = Math.floor(total / 86400000);
  $("hours").textContent = pad(Math.floor(total / 3600000) % 24);
  $("minutes").textContent = pad(Math.floor(total / 60000) % 60);
  $("seconds").textContent = pad(Math.floor(total / 1000) % 60);
  if (diff <= 0) document.querySelector(".hero-kicker").lastChild.textContent = " ПРАЗДНИК УЖЕ НАЧАЛСЯ";
}
function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

// Вишлист: нажатие меняет состояние подарка в текущем браузере.
function renderGifts() {
  const booked = storage.get("bober-gifts", []);
  $("gift-list").innerHTML = CONFIG.gifts.map((gift, i) => {
    const isBooked = booked.includes(i);
    return `<div class="gift-row"><div><strong>${escapeHtml(gift.name)}</strong><small>${escapeHtml(gift.description)}</small></div><button data-gift="${i}" ${isBooked ? "disabled" : ""}>${isBooked ? "УЖЕ ЗАНЯТО" : "БЕРУ! +"}</button></div>`;
  }).join("");
  document.querySelectorAll("[data-gift]").forEach(btn => btn.addEventListener("click", () => {
    const items = storage.get("bober-gifts", []); const i = Number(btn.dataset.gift);
    if (!items.includes(i)) items.push(i); storage.set("bober-gifts", items); renderGifts(); toast("Подарок отмечен!");
  }));
}
$("rsvp-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const record = {
    name: $("rsvp-name").value.trim(),
    answer: $("rsvp-answer").value,
    comment: $("rsvp-comment").value.trim(),
    date: new Date().toISOString()
  };
  if (!record.name) return;
  const replies = storage.get("bober-rsvps", []); replies.push(record); storage.set("bober-rsvps", replies);
  $("rsvp-status").textContent = "Спасибо! Ответ сохранён в этом браузере.";
  $("rsvp-form").reset(); toast("Ответ принят!");
});

initDetails(); updateCountdown(); setInterval(updateCountdown, 1000); renderGifts();
