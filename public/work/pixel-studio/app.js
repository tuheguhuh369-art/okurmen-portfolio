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
const key = "study-pixel-studio-v1";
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
const c = $("canvas"),
  g = c.getContext("2d"),
  color = $("input");
let stack = [],
  down = false,
  last;
function remember() {
  stack.push(g.getImageData(0, 0, 32, 32));
  if (stack.length > 50) stack.shift();
}
function store() {
  save(c.toDataURL());
}
function mark(e) {
  const r = c.getBoundingClientRect(),
    x = Math.floor(((e.clientX - r.left) * 32) / r.width),
    y = Math.floor(((e.clientY - r.top) * 32) / r.height);
  g.fillStyle = color.value;
  const [a, b] = last || [x, y],
    n = Math.max(1, Math.abs(x - a), Math.abs(y - b));
  for (let i = 0; i <= n; i++)
    g.fillRect(
      Math.round(a + ((x - a) * i) / n),
      Math.round(b + ((y - b) * i) / n),
      1,
      1,
    );
  last = [x, y];
}
g.fillStyle = "white";
g.fillRect(0, 0, 32, 32);
if (read(null)) {
  const img = new Image();
  img.onload = () => g.drawImage(img, 0, 0);
  img.src = read(null);
}
c.onpointerdown = (e) => {
  remember();
  down = true;
  c.setPointerCapture(e.pointerId);
  mark(e);
};
c.onpointermove = (e) => {
  if (down) mark(e);
};
c.onlostpointercapture = () => {
  down = false;
  last = null;
  store();
};
for (const hex of [
  "#172644",
  "#e65034",
  "#efaf18",
  "#298573",
  "#3170ce",
  "#bc49a8",
  "#9c83ef",
  "#8fd7ff",
]) {
  const b = document.createElement("button");
  b.style.background = hex;
  b.ariaLabel = hex;
  b.onclick = () => (color.value = hex);
  $("#palette").append(b);
}
$("#erase").onclick = () => (color.value = "#ffffff");
$("#undo").onclick = () => {
  if (stack.length) {
    g.putImageData(stack.pop(), 0, 0);
    store();
  }
};
$("#clear").onclick = () => {
  remember();
  g.fillStyle = "white";
  g.fillRect(0, 0, 32, 32);
  store();
};
$("#png").onclick = () => {
  const out = document.createElement("canvas");
  out.width = out.height = 1024;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, 0, 0, 1024, 1024);
  const a = document.createElement("a");
  a.download = "mosaic.png";
  a.href = out.toDataURL();
  a.click();
};
