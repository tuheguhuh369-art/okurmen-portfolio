import { initial } from "./catalog.js";
const enc = new TextEncoder();
const hex = (b) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
const hash = async (value) =>
  hex(await crypto.subtle.digest("SHA-256", enc.encode(value)));
async function derive(password, salt, iterations) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: enc.encode(salt), iterations, hash: "SHA-256" },
      key,
      256,
    ),
  );
}
function check(ok, error = "invalid", status = 400) {
  if (!ok) throw Object.assign(new Error(error), { status });
}
function str(value, n, min = 1) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.trim().length <= n,
  );
  return value.trim();
}
function num(n, max, min = 0) {
  check(Number.isSafeInteger(n) && n >= min && n <= max);
  return n;
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let flag = 0;
  for (let i = 0; i < a.length; i++) flag |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return flag === 0;
}
const uid = () => crypto.randomUUID();
const localDate = (stamp) =>
  new Date(stamp + 21600000).toISOString().slice(0, 10);
const pending = (o) => o.kind === "book" && o.status === "new";
// The only data crossing the trust boundary is the explicitly selected view.
function view(d, u, privateDemo) {
  return {
    products: d.products,
    reviews: d.reviews,
    user: u
      ? { name: u.name, email: u.email, role: u.role, favs: u.favs }
      : null,
    orders: d.orders
      .filter((o) => u && (u.role === "admin" || o.owner === u.id))
      .map(({ owner, ...o }) => ({ ...o, mine: owner === u.id })),
    today: localDate(Date.now()),
    until: localDate(Date.now() + 14 * 86400000),
    firstAdmin: privateDemo && !d.users.length,
  };
}
export async function api(
  req,
  db,
  { privateDemo = false, adminCode = "", iterations = 600000 } = {},
) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  const reply = (value, status = 200) =>
    Response.json(value, { status, headers });
  try {
    const write = req.method === "POST";
    check(write || req.method === "GET", "invalid", 405);
    if (write) {
      check(
        req.headers.get("content-type")?.split(";")[0] === "application/json" &&
          req.headers.get("x-jol") === "1",
        "denied",
        403,
      );
      check(
        !["cross-site", "same-site"].includes(
          req.headers.get("sec-fetch-site"),
        ),
        "denied",
        403,
      );
    }
    const raw = write ? await req.text() : "{}";
    check(raw.length < 16000);
    const b = JSON.parse(raw);
    check(b && typeof b === "object");
    const d = (await db.read()) || initial();
    const now = Date.now();
    const sid = await hash(
      (req.headers.get("cookie") || "").match(
        /(?:^|;\s*)jol_sid=([^;]+)/,
      )?.[1] || "",
    );
    d.sessions = d.sessions.filter((s) => s.exp > now);
    const session = d.sessions.find((s) => s.key === sid);
    let u = d.users.find((x) => x.id === session?.id);
    const get = (id) => {
      const p = d.products.find((x) => x.id === id);
      check(p, "missing", 404);
      return p;
    };
    function release(o) {
      for (const item of o.items) {
        const p = d.products.find((x) => x.id === item.id);
        if (p) p.stock += item.qty;
      }
    }
    let dirty = false;
    for (const o of d.orders)
      if (pending(o) && o.date < localDate(now)) {
        release(o);
        o.status = "expired";
        dirty = true;
      }
    const cookie = (t, max) => {
      headers["Set-Cookie"] =
        "jol_sid=" +
        t +
        "; HttpOnly; Path=/; SameSite=Lax; Max-Age=" +
        max +
        (req.url.startsWith("https:") ? "; Secure" : "");
    };
    if (write) {
      const a = b.action;
      if (a === "register" || a === "login") {
        const email = str(b.email, 100).toLowerCase();
        check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
        check(
          typeof b.password === "string" &&
            b.password.length >= 8 &&
            b.password.length <= 96,
        );
        u = d.users.find((x) => x.email === email);
        if (a === "register") {
          check(!u, "duplicate", 409);
          const name = str(b.name, 36);
          const admin =
            (privateDemo && !d.users.length) ||
            !!(adminCode && b.code && same(adminCode, str(b.code, 160)));
          check(!b.code || admin, "denied", 403);
          const salt = uid();
          u = {
            id: uid(),
            name,
            email,
            salt,
            iterations,
            digest: await derive(b.password, salt, iterations),
            role: admin ? "admin" : "user",
            favs: [],
          };
          d.users.push(u);
        } else {
          const candidate = await derive(
            b.password,
            u?.salt || uid(),
            u?.iterations || iterations,
          );
          check(u && same(u.digest, candidate), "credentials", 401);
        }
        const token = uid() + uid();
        d.sessions = d.sessions.filter((s) => s.key !== sid);
        d.sessions.push({
          key: await hash(token),
          id: u.id,
          exp: now + 86400000,
        });
        cookie(token, 86400);
      } else if (a === "logout") {
        d.sessions = d.sessions.filter((s) => s.key !== sid);
        u = null;
        cookie("", 0);
      } else {
        check(u, "loginFirst", 401);
        if (a === "favorite") {
          const p = get(b.id);
          u.favs = u.favs.includes(p.id)
            ? u.favs.filter((x) => x !== p.id)
            : [...u.favs, p.id];
        } else if (a === "review") {
          const p = get(b.id);
          d.reviews = d.reviews.filter(
            (r) => r.id !== p.id || r.authorId !== u.id,
          );
          d.reviews.unshift({
            id: p.id,
            authorId: u.id,
            author: u.name,
            rating: num(b.rating, 5, 1),
            text: str(b.text, 500, 2),
            time: now,
          });
        } else if (a === "order" || a === "book") {
          check(
            Array.isArray(b.items) &&
              b.items.length >= 1 &&
              b.items.length <= 50,
          );
          check(new Set(b.items.map((i) => i.id)).size === b.items.length);
          const book = a === "book";
          if (book) {
            check(
              b.items.length === 1 &&
                /^\d{4}-\d\d-\d\d$/.test(b.date) &&
                b.date > localDate(now) &&
                b.date <= localDate(now + 14 * 86400000) &&
                new Date(b.date).toISOString().slice(0, 10) === b.date,
              "badDate",
            );
          }
          const items = b.items.map((i) => {
            const p = get(i.id);
            const qty = num(i.qty, 99, 1);
            check(qty <= p.stock, "stockError", 409);
            check(p.price === i.price, "priceError", 409);
            p.stock -= qty;
            return { id: p.id, name: p.name, price: p.price, qty };
          });
          d.orders.unshift({
            id: uid(),
            owner: u.id,
            customer: u.name,
            kind: a,
            items,
            total: items.reduce((s, i) => s + i.qty * i.price, 0),
            status: "new",
            date: book ? b.date : localDate(now),
            time: now,
          });
        } else if (a === "status") {
          const o = d.orders.find((x) => x.id === b.id);
          check(o && o.status === "new", "conflict", 409);
          check(
            u.role === "admin" ||
              (o.owner === u.id && b.status === "cancelled"),
            "denied",
            403,
          );
          check(["done", "cancelled"].includes(b.status));
          if (b.status === "cancelled") release(o);
          o.status = b.status;
        } else {
          check(u.role === "admin", "denied", 403);
          if (a === "save") {
            const p = b.id ? get(b.id) : { id: uid() };
            check(Array.isArray(b.desc) && b.desc.length === 3);
            Object.assign(p, {
              name: str(b.name, 58),
              spec: str(b.spec, 75),
              desc: b.desc.map((t) => str(t, 420)),
              cat: num(b.cat, 3),
              price: num(b.price, 999999, 1),
              img: num(b.img, 11),
              stock: num(b.stock, 999),
            });
            if (!b.id) d.products.unshift(p);
          } else if (a === "delete") {
            get(b.id);
            check(
              !d.orders.some(
                (o) => o.status === "new" && o.items.some((i) => i.id === b.id),
              ),
              "busy",
              409,
            );
            d.products = d.products.filter((p) => p.id !== b.id);
            d.reviews = d.reviews.filter((r) => r.id !== b.id);
            for (const usr of d.users)
              usr.favs = usr.favs.filter((id) => id !== b.id);
          } else check(false);
        }
      }
    }
    if (write || dirty) {
      const prev = d.rev++;
      if (!(await db.save(prev, d))) {
        delete headers["Set-Cookie"];
        return reply({ error: "conflict" }, 409);
      }
    }
    return reply(view(d, u, privateDemo));
  } catch (e) {
    delete headers["Set-Cookie"];
    return reply(
      {
        error: e.status
          ? e.message
          : e instanceof SyntaxError
            ? "invalid"
            : "unavailable",
      },
      e.status || (e instanceof SyntaxError ? 400 : 503),
    );
  }
}
