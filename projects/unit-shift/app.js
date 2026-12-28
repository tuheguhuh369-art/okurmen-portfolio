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
const key = "study-unit-shift-v1";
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
const map = {
  Длина: { м: 1, км: 1000, см: 0.01, миля: 1609.344 },
  Объём: { л: 1, мл: 0.001, "м³": 1000 },
  Масса: { кг: 1, г: 0.001, т: 1000 },
};
const opts = (obj) =>
  Object.keys(obj)
    .map((k) => "<option>" + k + "</option>")
    .join("");
$("#type").innerHTML = opts(map);
function draw() {
  const units = map[$("#type").value];
  const result =
    (+$("#value").value * units[$("#from").value]) / units[$("#to").value];
  $("output").textContent =
    $("#value").value && Number.isFinite(result)
      ? Number(result.toPrecision(9)) + " " + $("#to").value
      : "Введите число";
}
function change() {
  $("#from").innerHTML = $("#to").innerHTML = opts(map[$("#type").value]);
  $("#to").selectedIndex = 1;
  draw();
}
$("#type").onchange = change;
all("#from,#to,#value").forEach((el) => (el.oninput = draw));
$("button").onclick = () => {
  const a = $("#from"),
    b = $("#to");
  [a.value, b.value] = [b.value, a.value];
  draw();
};
change();
