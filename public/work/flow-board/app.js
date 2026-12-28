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
const key = "study-flow-board-v1";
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
let cards = read([
  { id: 1, title: "Проверить на телефоне", stage: 0, priority: "Высокий" },
  { id: 2, title: "Собрать корзину", stage: 1, priority: "Обычный" },
  { id: 3, title: "Нарисовать макет", stage: 2, priority: "Обычный" },
]);
const stages = ["План", "В работе", "Готово"];
function draw() {
  save(cards);
  const done = cards.filter((c) => c.stage === 2).length;
  $("progress").value = done / (cards.length || 1);
  $("#stat").textContent = "Готово " + done + " из " + cards.length;
  $(".columns").innerHTML = stages
    .map(
      (title, i) =>
        '<section data-stage="' +
        i +
        '"><h3>' +
        title +
        "</h3>" +
        cards
          .filter(
            (c) =>
              c.stage === i &&
              c.title.toLowerCase().includes($("#filter").value.toLowerCase()),
          )
          .map(
            (c) =>
              `<article draggable="true" data-id="${c.id}"><small>${esc(c.priority)}</small><h3>${esc(c.title)}</h3><select aria-label="Этап">${stages.map((s, k) => "<option " + (k === i ? "selected" : "") + ">" + s + "</option>").join("")}</select><button class="del">Удалить</button></article>`,
          )
          .join("") +
        "</section>",
    )
    .join("");
  all("article").forEach((el) => {
    const c = cards.find((c) => c.id === +el.dataset.id);
    el.ondragstart = (e) => e.dataTransfer.setData("text/plain", c.id);
    el.querySelector("select").onchange = (e) => {
      c.stage = e.target.selectedIndex;
      draw();
    };
    el.querySelector("button").onclick = () => {
      cards = cards.filter((x) => x !== c);
      draw();
    };
  });
  all("section").forEach((el) => {
    el.ondragover = (e) => e.preventDefault();
    el.ondrop = (e) => {
      e.preventDefault();
      const card = cards.find(
        (c) => c.id === +e.dataTransfer.getData("text/plain"),
      );
      if (card) card.stage = +el.dataset.stage;
      draw();
    };
  });
}
bind("form", ({ task, priority }, f) => {
  if (!task.trim()) return;
  cards.push({ title: task.trim(), priority, id: Date.now(), stage: 0 });
  f.reset();
  $("#filter").value = "";
  draw();
});
$("#filter").oninput = draw;
draw();
