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
const key = "study-palette-kit-v1";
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
let model = read({ base: "#315ccc", colors: [], locks: [] });
$("input").value = model.base;
function tone(hex, k) {
  return (
    "#" +
    hex
      .slice(1)
      .match(/../g)
      .map((part) => {
        const n = parseInt(part, 16);
        return Math.round(k < 0 ? n * (1 + k) : n + (255 - n) * k)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}
function draw() {
  model.base = $("input").value;
  [0.82, 0.45, 0, -0.28, -0.58].forEach((k, i) => {
    if (!model.locks[i]) model.colors[i] = tone(model.base, k);
  });
  save(model);
  $("section").innerHTML = model.colors
    .map(
      (c, i) =>
        `<div><div class="tone" style="background:${c}"></div><button class="copy secondary">${c}</button><button class="lock">${model.locks[i] ? "Отпустить" : "Закрепить"}</button></div>`,
    )
    .join("");
  $("pre").textContent =
    ":root {\n" +
    model.colors
      .map((c, i) => "  --shade-" + (i + 1) + ": " + c + ";")
      .join("\n") +
    "\n}";
  all(".lock").forEach(
    (b, i) =>
      (b.onclick = () => {
        model.locks[i] = !model.locks[i];
        draw();
      }),
  );
  all(".copy").forEach(
    (b, i) =>
      (b.onclick = async () => {
        try {
          await navigator.clipboard.writeText(model.colors[i]);
          $("#msg").textContent = "Скопировано " + model.colors[i];
        } catch {
          $("#msg").textContent =
            "Выделите код ниже для копирования: " + model.colors[i];
        }
      }),
  );
}
$("input").oninput = draw;
$("#random").onclick = () => {
  $("input").value =
    "#" +
    Math.floor(Math.random() * 16777216)
      .toString(16)
      .padStart(6, "0");
  draw();
};
$("#css").onclick = () => {
  const a = document.createElement("a");
  a.href =
    "data:text/css;charset=utf-8," + encodeURIComponent($("pre").textContent);
  a.download = "palette.css";
  a.click();
};
draw();
