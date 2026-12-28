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
const key = "study-text-lens-v1";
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
function draw() {
  const s = $("textarea").value,
    words = s.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) || [],
    m = new Map();
  words.forEach((w) => m.set(w, (m.get(w) || 0) + 1));
  $("section").innerHTML = [
    ["Слова", words.length],
    ["Символы", [...s].length],
    ["Уникальные", m.size],
    ["Минуты", Math.ceil(words.length / 180)],
  ]
    .map(
      ([k, v]) =>
        '<div class="box">' + k + '<span class="num">' + v + "</span></div>",
    )
    .join("");
  $("#top").innerHTML =
    [...m]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([k, v]) => '<div class="row"><b>' + esc(k) + "</b>" + v + "</div>")
      .join("") || "Пока нет слов";
}
$("textarea").oninput = draw;
$("button").onclick = () => {
  $("textarea").value = "";
  draw();
};
draw();
