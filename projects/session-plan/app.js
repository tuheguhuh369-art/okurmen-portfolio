const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const fmt = (n) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(n);
const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const key = "study-session-plan-v1";
function read(fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const save = (data) => localStorage.setItem(key, JSON.stringify(data));
function bind(selector, fn) {
  $(selector).onsubmit = (e) => {
    e.preventDefault();
    fn(Object.fromEntries(new FormData(e.currentTarget)), e.currentTarget);
  };
}
const dateString = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const today = dateString(new Date());
$("input").min = today;
const initial = read(null);
if (initial) {
  $("input").value = initial.date;
  $("textarea").value = initial.topics;
}
function plan({ topics, date }) {
  const list = topics
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const days = 1 + (Date.parse(date) - Date.parse(today)) / 86400000;
  const count = Math.min(list.length, days);
  if (count < 1) {
    $("section").textContent = "Обновите дату и список тем.";
    return;
  }
  save({ topics, date });
  $("section").innerHTML = Array.from({ length: count }, (_, i) => {
    const offset = count === 1 ? 0 : Math.round((i * (days - 1)) / (count - 1));
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return (
      '<div class="box"><b>' +
      dateString(d) +
      "</b><ul>" +
      list
        .slice(
          Math.floor((i * list.length) / count),
          Math.floor(((i + 1) * list.length) / count),
        )
        .map((s) => "<li>" + esc(s) + "</li>")
        .join("") +
      "</ul></div>"
    );
  }).join("");
}
bind("form", plan);
if (initial) plan(initial);
