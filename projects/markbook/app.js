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
const key = "study-markbook-v1";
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
const grades = read([]);
function draw() {
  save(grades);
  const w = grades.reduce((s, g) => s + Number(g.w), 0),
    avg = grades.reduce((s, g) => s + g.w * g.score, 0) / (w || 1);
  $(".num").textContent = fmt(avg) + " / 100";
  $("progress").value = avg;
  $("section").innerHTML = grades
    .map(
      (g) =>
        '<div class="row"><b>' +
        esc(g.title) +
        "</b>" +
        g.score +
        " баллов · вес " +
        g.w +
        '<button class="del">Удалить</button></div>',
    )
    .join("");
  all(".del").forEach(
    (b, i) =>
      (b.onclick = () => {
        grades.splice(i, 1);
        draw();
      }),
  );
}
bind("form", (x, f) => {
  grades.push(x);
  f.reset();
  draw();
});
draw();
