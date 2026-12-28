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
const key = "study-tactic-lab-v1";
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
const pitch = $("#pitch"),
  scheme = $("select"),
  numbers = $("#num"),
  nameField = $("input");
let model = read({ shape: "4-3-3", team: [] });
scheme.value = model.shape;
for (let i = 1; i <= 11; i++) numbers.add(new Option(i, i));
function arrange() {
  let team = [];
  model.shape = scheme.value;
  [1, ...scheme.value.split("-").map(Number)].forEach((n, row) => {
    for (let i = 0; i < n; i++)
      team.push({
        name: model.team[team.length]?.name || "",
        x: (100 * (i + 1)) / (n + 1),
        y: [89, 66, 40, 13][row],
      });
  });
  model.team = team;
  draw();
}
function draw() {
  pitch.innerHTML = "";
  model.team.forEach((p, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1;
    const label = document.createElement("span");
    label.textContent = p.name;
    b.append(label);
    pitch.append(b);
    const position = () => {
      b.style.left = p.x + "%";
      b.style.top = p.y + "%";
    };
    position();
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      numbers.value = i + 1;
      nameField.value = p.name;
    };
    b.onpointermove = (e) => {
      if (!b.hasPointerCapture(e.pointerId)) return;
      const r = pitch.getBoundingClientRect();
      p.x = Math.max(8, Math.min(92, (100 * (e.clientX - r.left)) / r.width));
      p.y = Math.max(6, Math.min(90, (100 * (e.clientY - r.top)) / r.height));
      position();
    };
    b.onlostpointercapture = () => save(model);
    b.onclick = () => {
      numbers.value = i + 1;
      nameField.value = p.name;
    };
  });
  save(model);
}
numbers.onchange = () => (nameField.value = model.team[numbers.value - 1].name);
bind("form", ({ player }) => {
  model.team[numbers.value - 1].name = player.trim();
  draw();
});
scheme.onchange = arrange;
$("#reset").onclick = arrange;
if (!model.team.length) arrange();
else draw();
numbers.onchange();
