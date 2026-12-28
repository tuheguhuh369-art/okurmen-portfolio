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
const key = "study-world-clock-v1";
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
const cities = [
  ["Бишкек", "Asia/Bishkek"],
  ["Берлин", "Europe/Berlin"],
  ["Лондон", "Europe/London"],
  ["Токио", "Asia/Tokyo"],
  ["Нью-Йорк", "America/New_York"],
  ["Дубай", "Asia/Dubai"],
];
function draw() {
  const time = $("input").value
    ? new Date($("input").value + "+06:00")
    : new Date();
  $("section").innerHTML = cities
    .map(([name, timeZone]) => {
      const fmt = (options) =>
        time.toLocaleString("ru-RU", { timeZone, ...options });
      return (
        '<div class="box">' +
        name +
        '<span class="num">' +
        fmt({ hour: "2-digit", minute: "2-digit" }) +
        "</span>" +
        fmt({ day: "numeric", month: "short", weekday: "short" }) +
        "</div>"
      );
    })
    .join("");
}
$("input").oninput = draw;
$("button").onclick = () => {
  $("input").value = "";
  draw();
};
setInterval(draw, 15000);
draw();
