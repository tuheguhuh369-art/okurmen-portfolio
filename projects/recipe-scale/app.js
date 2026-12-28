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
const key = "study-recipe-scale-v1";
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
let list = read([
  { title: "Мука", amount: 150, unit: "г" },
  { title: "Молоко", amount: 250, unit: "мл" },
  { title: "Яйца", amount: 2, unit: "шт." },
]);
function draw() {
  save(list);
  const factor = +$("#b").value / +$("#a").value;
  $("#list").innerHTML = !all(".grid input").every(
    (x) => x.value && x.checkValidity(),
  )
    ? "Введите число от 1 до 100"
    : list
        .map(
          (x) =>
            '<div class="row"><b>' +
            esc(x.title) +
            "</b><span>" +
            fmt(x.amount) +
            " " +
            x.unit +
            " · на выходе <strong>" +
            fmt(x.amount * factor) +
            " " +
            x.unit +
            '</strong></span><button class="del">Убрать</button></div>',
        )
        .join("");
  all(".del").forEach(
    (b, i) =>
      (b.onclick = () => {
        list.splice(i, 1);
        draw();
      }),
  );
}
all(".grid input").forEach((el) => (el.oninput = draw));
bind("form", (x, f) => {
  list.push(x);
  f.reset();
  draw();
});
draw();
