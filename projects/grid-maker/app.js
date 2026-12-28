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
const key = "study-grid-maker-v1";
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
  const [c, g, h] = all("input").map((x) => +x.value);
  const rules =
    "display: grid;\ngrid-template-columns: repeat(" +
    c +
    ", minmax(0, 1fr));\ngap: " +
    g +
    "px;\ngrid-auto-rows: " +
    h +
    "px;";
  $("section").style.cssText = rules;
  $("pre").textContent = ".grid {\n  " + rules.replaceAll("\n", "\n  ") + "\n}";
  $("button").textContent = "Скопировать CSS";
}
$("section").innerHTML = Array.from(
  { length: 9 },
  (_, i) => "<b>" + (i + 1) + "</b>",
).join("");
all("input").forEach((el) => (el.oninput = draw));
$("button").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("pre").textContent);
    $("button").textContent = "Скопировано";
  } catch {
    $("button").textContent = "Выделите код вручную";
  }
};
draw();
