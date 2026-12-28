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
const key = "study-memory-pairs-v1";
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
let deck, first, steps, busy, matched, timer;
function stats() {
  $("#stats").textContent = "Ходы: " + steps + " · Рекорд: " + read("—");
}
function init() {
  clearTimeout(timer);
  steps = 0;
  matched = 0;
  first = null;
  busy = false;
  stats();
  $("p[role]").textContent = "";
  deck = [..."★◆▲●✿☂♬☀★◆▲●✿☂♬☀"];
  for (let i = 15; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  $("section").innerHTML = deck
    .map((_, i) => '<button aria-label="Карточка ' + (i + 1) + '">?</button>')
    .join("");
  all("section button").forEach(
    (b, i) =>
      (b.onclick = () => {
        if (busy || b.disabled) return;
        b.textContent = deck[i];
        b.ariaLabel = deck[i];
        b.disabled = true;
        if (first === null) {
          first = i;
          return;
        }
        const a = all("section button")[first];
        steps++;
        stats();
        if (deck[first] === deck[i]) {
          matched++;
          first = null;
          if (matched === 8) {
            save(Math.min(steps, read(Infinity)));
            stats();
            $("p[role]").textContent = "Все пары найдены!";
          }
        } else {
          busy = true;
          timer = setTimeout(() => {
            for (const el of [a, b]) {
              el.disabled = false;
              el.textContent = "?";
              el.ariaLabel =
                "Карточка " + (all("section button").indexOf(el) + 1);
            }
            first = null;
            busy = false;
          }, 750);
        }
      }),
  );
}
$(".row button").onclick = init;
init();
