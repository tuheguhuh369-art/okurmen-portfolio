import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Sun,
  Moon,
  FileText,
  Code2,
  Command,
  Braces,
  Terminal,
  Star,
  Heart,
  Layers,
  MousePointer2,
  Menu,
  X,
  Mountain,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
const github = "https://github.com/tuheguhuh369-art";
const shop =
  import.meta.env.VITE_SHOP_URL ||
  (import.meta.env.DEV ? "http://127.0.0.1:5173/" : "/shop/");
const resume = "./Nurdinov-CV.pdf";
const projects = [
  [
    "jol",
    "JOL Outdoor",
    "Магазин снаряжения",
    "Outdoor shop",
    "Поиск снаряжения, бронь и заказ с самовывозом. Сервер проверяет цены, остатки и права доступа.",
    "Gear search, reservations and pickup orders. The API checks prices, stock and access rights.",
    "React · Redux Toolkit · Node.js",
  ],
  [
    "flow-board",
    "Flow",
    "Доска задач",
    "Kanban board",
    "Перетаскивание карточек, приоритеты и фильтр по названию.",
    "Drag cards across columns, set priorities and find tasks by name.",
    "Drag & Drop · LocalStorage",
  ],
  [
    "som-ledger",
    "Som",
    "Бюджет в сомах",
    "Budget tracker",
    "Фильтр по месяцу, диаграмма расходов и экспорт операций.",
    "Monthly filters, spending charts and data export.",
    "JavaScript · CSV",
  ],
  [
    "pixel-studio",
    "Mosaic",
    "Пиксельный редактор",
    "Pixel editor",
    "Рисование пальцем, отмена действий и экспорт в PNG.",
    "Touch drawing, an undo history and PNG export.",
    "Canvas · Pointer Events",
  ],
  [
    "tactic-lab",
    "Tactic",
    "Футбольная доска",
    "Football tactics",
    "Настройка схем и состава с сохранением позиций игроков.",
    "Custom formations and lineups with saved player positions.",
    "JavaScript · Pointer Events",
  ],
  [
    "lexi-cards",
    "Lexi",
    "Флеш-карточки",
    "Flashcards",
    "Собственный словарь и очередь повторения сложных слов.",
    "A personal deck and a review queue for difficult words.",
    "JavaScript · LocalStorage",
  ],
  [
    "palette-kit",
    "Hue",
    "Генератор палитр",
    "Palette maker",
    "Подбор оттенков с фиксацией цвета и выгрузкой в CSS.",
    "Pin colours, generate shades and download CSS variables.",
    "JavaScript · CSS",
  ],
];
function Keyboard() {
  const caps = [
    Command,
    "<",
    Braces,
    Star,
    "N",
    "N",
    Terminal,
    "/>",
    Heart,
    Code2,
    Layers,
    MousePointer2,
  ];
  return (
    <div className="keys" aria-hidden="true">
      <div className="board">
        {caps.map((K, i) => (
          <span key={i} className={"k" + i}>
            {typeof K === "string" ? K : <K />}
          </span>
        ))}
      </div>
    </div>
  );
}
function Artwork({ i }) {
  const shapes = ["", "▦", "◔", "✿", "◉", "Aa", "◒"];
  if (!i)
    return (
      <div className="art mountains">
        <b>
          <Mountain /> JOL
        </b>
      </div>
    );
  if (i === 1)
    return (
      <div className="art a1">
        {[[60, 40], [75], [48, 62]].map((list, j) => (
          <div className="col" key={j}>
            {list.map((n) => (
              <i style={{ height: n }} key={n} />
            ))}
          </div>
        ))}
      </div>
    );
  if (i === 2)
    return (
      <div className="art a2">
        <div className="chart" />
        {[35, 60, 42, 83, 66, 110].map((n) => (
          <i style={{ height: n }} key={n} />
        ))}
      </div>
    );
  if (i === 3)
    return (
      <div className="art a3">
        <div className="pixels">
          {"0010010001111110111111111101101111111111011111100011110000100100"
            .split("")
            .map((x, k) => (
              <i style={{ opacity: +x }} key={k} />
            ))}
        </div>
      </div>
    );
  if (i === 4)
    return (
      <div className="art a4">
        <div className="pitch">
          {[
            [50, 86],
            [15, 65],
            [38, 65],
            [62, 65],
            [85, 65],
            [25, 41],
            [50, 45],
            [75, 41],
            [20, 17],
            [50, 12],
            [80, 17],
          ].map(([x, y]) => (
            <i key={x + "-" + y} style={{ left: x + "%", top: y + "%" }} />
          ))}
        </div>
      </div>
    );
  if (i === 6)
    return (
      <div className="art a6">
        {["#fc7859", "#fcbd40", "#fff8c9", "#88ccbb", "#174352"].map((c, j) => (
          <i
            key={c}
            style={{
              background: c,
              transform: "rotate(" + (j - 2) * 14 + "deg)",
            }}
          />
        ))}
      </div>
    );
  return (
    <div className="art a5">
      <b>{shapes[i]}</b>
    </div>
  );
}
function Project({ entry, i, en }) {
  const [slug, title, ru, eng, ruDesc, enDesc, tools] = entry;
  return (
    <article>
      <a
        href={i ? "./work/" + slug + "/index.html" : shop}
        aria-label={title}
        target="_blank"
        rel="noreferrer"
      >
        <Artwork i={i} />
      </a>
      <div className="body">
        <small>{tools}</small>
        <h3>
          {title} <span> / {en ? eng : ru}</span>
        </h3>
        <p>{en ? enDesc : ruDesc}</p>
        <a
          className="link"
          target="_blank"
          rel="noreferrer"
          href={i ? "./work/" + slug + "/index.html" : shop}
        >
          {en ? "Open project" : "Открыть проект"}
        </a>
      </div>
    </article>
  );
}
function App() {
  const [en, lang] = useState(localStorage.folioLang === "en");
  const [dark, theme] = useState(localStorage.folioTheme === "dark");
  const [menu, toggle] = useState(false);
  const tr = (r, e) => (en ? e : r);
  useEffect(() => {
    document.documentElement.dataset.mode = dark ? "dark" : "light";
    document.documentElement.lang = en ? "en" : "ru";
    localStorage.folioLang = en ? "en" : "ru";
    localStorage.folioTheme = dark ? "dark" : "light";
  }, [dark, en]);
  const links = [
    ["work", "Проекты", "Projects"],
    ["about", "Обо мне", "About"],
    ["contact", "Контакты", "Contact"],
  ];
  return (
    <>
      <header>
        <a href="#" className="brand">
          nn<span>.</span>
        </a>
        <nav className={menu ? "open" : ""}>
          {links.map(([id, r, e]) => (
            <a key={id} href={"#" + id} onClick={() => toggle(false)}>
              {tr(r, e)}
            </a>
          ))}
        </nav>
        <div className="tools">
          <button onClick={() => lang(!en)}>{en ? "RU" : "EN"}</button>
          <button aria-label={tr("Тема", "Theme")} onClick={() => theme(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            className="burger"
            onClick={() => toggle(!menu)}
            aria-expanded={menu}
            aria-label={tr("Меню", "Menu")}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hi">
            <div className="role">
              <Code2 /> Frontend Developer
            </div>
            <h1>
              {tr("Нуржигит", "Nurzhigit")}
              <br />
              {tr("Нурдинов", "Nurdinov")}
              <span>.</span>
            </h1>
            <p>
              {tr(
                "Изучаю фронтенд в Бишкеке. Делаю интерфейсы на React и JavaScript для учёбы, спорта и путешествий.",
                "I study frontend development in Bishkek. I build React and JavaScript interfaces for study, sports and travel.",
              )}
            </p>
            <div className="actions">
              <a className="button" href="#work">
                {tr("Мои проекты", "My projects")}
              </a>
              <a href={resume} target="_blank" rel="noreferrer">
                <FileText size={19} />
                {tr("Резюме", "Résumé")} PDF
              </a>
            </div>
          </div>
          <Keyboard />
        </section>
        <section id="work">
          <h2>{tr("Избранные проекты", "Selected work")}</h2>
          <div className="works">
            {projects.map((entry, i) => (
              <Project key={entry[0]} {...{ entry, i, en }} />
            ))}
          </div>
        </section>
        <section id="about">
          <h2>{tr("Обо мне", "About me")}</h2>
          <div>
            <h3>{tr("Студент IT-колледжа", "IT college student")}</h3>
            <p>
              {tr(
                "Учусь по специальности «Программист». В проектах уделяю внимание тому, как интерфейс работает на телефоне и что видит пользователь при ошибке. В свободное время интересуюсь футболом, поэтому сделал доску для расстановки игроков.",
                "I study programming at college. I focus on mobile layouts and helpful error messages. I also enjoy football, which inspired my interactive tactics board.",
              )}
            </p>
            <h3>{tr("Технологии проектов", "Project stack")}</h3>
            <p>
              HTML · CSS · JavaScript · React · Vite · Redux Toolkit · Fetch API
              · Git
            </p>
          </div>
        </section>
        <footer id="contact">
          <h2>{tr("Контакты", "Contact")}</h2>
          <a href={github} target="_blank" rel="noreferrer">
            GitHub · tuheguhuh369-art
          </a>
          <a href={resume} download>
            {tr("Скачать резюме", "Download CV")}
          </a>
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
