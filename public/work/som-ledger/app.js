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
const key = "study-som-ledger-v1";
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
let data = read([]),
  shown = [];
$("#month").value = today.slice(0, 7);
$("[name=day]").value = today;
function draw() {
  save(data);
  shown = data
    .filter((x) => x.day.startsWith($("#month").value))
    .sort((a, b) => b.day.localeCompare(a.day));
  const sums = {};
  let income = 0,
    out = 0;
  for (const x of shown) {
    if (x.cat === "Доход") income += x.cents;
    else {
      out += x.cents;
      sums[x.cat] = (sums[x.cat] || 0) + x.cents;
    }
  }
  $("#totals").innerHTML = [
    ["Остаток", income - out],
    ["Доходы", income],
    ["Расходы", out],
  ]
    .map(
      ([n, s]) =>
        '<div class="box">' +
        n +
        '<span class="num">' +
        fmt(s / 100) +
        "</span></div>",
    )
    .join("");
  $("#chart").innerHTML = Object.entries(sums)
    .map(
      ([k, v]) =>
        k +
        " · " +
        fmt(v / 100) +
        ' сом<progress max="' +
        out +
        '" value="' +
        v +
        '"></progress>',
    )
    .join("");
  $("#rows").innerHTML =
    shown
      .map(
        (x) =>
          `<div class="row"><span>${esc(x.day)} · ${esc(x.cat)}</span><b>${fmt(x.cents / 100)} сом</b><button class="del" data-id="${x.id}">Удалить</button></div>`,
      )
      .join("") || "<p>За этот месяц записей нет.</p>";
  all(".del").forEach(
    (b) =>
      (b.onclick = () => {
        data = data.filter((x) => x.id !== +b.dataset.id);
        draw();
      }),
  );
  $("#export").disabled = !shown.length;
}
bind("form", ({ cat, amount, day }) => {
  data.push({ cat, day, cents: Math.round(+amount * 100), id: Date.now() });
  $("#month").value = day.slice(0, 7);
  $("[name=amount]").value = "";
  draw();
});
$("#month").onchange = draw;
$("#export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\uFEFFДата;Категория;Сом\n" +
          shown.map((x) => [x.day, x.cat, x.cents / 100].join(";")).join("\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = "som-" + $("#month").value + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
draw();
