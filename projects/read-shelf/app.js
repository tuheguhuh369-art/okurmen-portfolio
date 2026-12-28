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
const key = "study-read-shelf-v1";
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
let books = read([]);
function draw() {
  save(books);
  const f = $("select").selectedIndex;
  $("section").innerHTML =
    books
      .map((b, i) =>
        f && f !== (b.n === b.pages ? 2 : 1)
          ? ""
          : `<div data-i="${i}" class="box"><h2>${esc(b.title)}</h2><progress max="${b.pages}" value="${b.n}"></progress><div class="line"><label>Прочитано из ${b.pages}<input type="number" value="${b.n}" min="0" max="${b.pages}"></label><b>${Math.floor((b.n / b.pages) * 100)}%</b><button class="del">Удалить</button></div></div>`,
      )
      .join("") || "<p>Список пуст</p>";
  all(".box").forEach((el) => {
    const i = +el.dataset.i;
    el.onchange = (e) => {
      if (e.target.checkValidity()) books[i].n = +e.target.value;
      draw();
    };
    el.querySelector("button").onclick = () => {
      books.splice(i, 1);
      draw();
    };
  });
}
bind("form", ({ title, pages }, f) => {
  books.push({ title, pages: +pages, n: 0 });
  f.reset();
  $("select").selectedIndex = 0;
  draw();
});
$("select").onchange = draw;
draw();
