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
const key = "study-lexi-cards-v1";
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
let words = read(
  [
    ["trail", "тропа"],
    ["backpack", "рюкзак"],
    ["summit", "вершина"],
    ["tent", "палатка"],
    ["lake", "озеро"],
  ].map(([term, answer]) => ({ term, answer })),
);
let flipped = false;
function draw() {
  save(words);
  const active = words.find((x) => !x.done);
  const done = words.filter((x) => x.done).length;
  $("#count").textContent = "Выучено " + done + " из " + words.length;
  $("progress").max = words.length || 1;
  $("progress").value = done;
  $("#card").textContent = active
    ? flipped
      ? active.answer
      : active.term
    : words.length
      ? "Все слова выучены!"
      : "Добавьте слово";
  $("#card").title = "Показать перевод";
  all("#ok,#later,#card").forEach((b) => (b.disabled = !active));
  $("#deck").innerHTML = words
    .map(
      (w, i) =>
        '<div class="row"><span>' +
        esc(w.term) +
        " · " +
        esc(w.answer) +
        '</span><button class="del" data-i="' +
        i +
        '">Удалить</button></div>',
    )
    .join("");
  all(".del").forEach(
    (b) =>
      (b.onclick = () => {
        words.splice(+b.dataset.i, 1);
        flipped = false;
        draw();
      }),
  );
}
$("#card").onclick = () => {
  flipped = !flipped;
  draw();
};
$("#again").onclick = () => {
  words.forEach((x) => (x.done = false));
  flipped = false;
  draw();
};
$("#ok").onclick = () => {
  words.find((x) => !x.done).done = true;
  flipped = false;
  draw();
};
$("#later").onclick = () => {
  words.push(
    words.splice(
      words.findIndex((x) => !x.done),
      1,
    )[0],
  );
  flipped = false;
  draw();
};
bind("form", ({ term, answer }, f) => {
  if (!term.trim() || !answer.trim()) return;
  words.push({ term, answer });
  f.reset();
  draw();
});
draw();
