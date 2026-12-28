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
const key = "study-chordless-type-v1";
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
const phrases = [
  "Каждый большой проект начинается с первой строки кода.",
  "В горах Кыргызстана утро начинается с тишины.",
  "A small step today makes tomorrow easier.",
  "Билим алуу ийне менен кудук казгандай.",
];
let index = -1,
  start = 0;
const input = $("textarea");
function render() {
  const s = input.value,
    target = phrases[index];
  if (s && !start) start = performance.now();
  const correct = [...s].filter((x, i) => x === target[i]).length;
  $("#phrase").innerHTML = [...target]
    .map(
      (x, i) =>
        '<span class="' +
        (i >= s.length ? "" : s[i] === x ? "right" : "wrong") +
        '">' +
        esc(x) +
        "</span>",
    )
    .join("");
  $("b[role]").textContent =
    correct +
    " / " +
    target.length +
    " · точность " +
    (s ? Math.round((correct / s.length) * 100) : 100) +
    "%";
  if (s === target) {
    const speed = Math.round(
      (60000 * s.length) / Math.max(1000, performance.now() - start),
    );
    input.disabled = true;
    save(Math.max(read(0), speed));
    $("#result").textContent =
      "Скорость " + speed + " зн./мин · Рекорд " + read(0);
  }
}
function next() {
  index = (index + 1) % phrases.length;
  input.value = "";
  input.disabled = false;
  input.maxLength = phrases[index].length;
  start = 0;
  $("#result").textContent = "";
  render();
}
input.oninput = render;
input.onpaste = (e) => e.preventDefault();
$("button").onclick = next;
next();
