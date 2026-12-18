// Ohne JavaScript bleibt alles sichtbar (siehe .no-js in style.css)
const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Heller und dunkler Modus =====
const themeButton = document.querySelector("#theme-button");

function showTheme() {
  const isDark = root.classList.contains("dark");
  themeButton.setAttribute("aria-pressed", isDark);
}

themeButton.addEventListener("click", () => {
  root.classList.toggle("dark");
  localStorage.setItem("theme", root.classList.contains("dark") ? "dark" : "light");
  showTheme();
});
showTheme();

// ===== Menü auf dem Handy =====
const menuButton = document.querySelector("#menu-button");
const menu = document.querySelector("#menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.setAttribute("aria-label", open ? "Menü schliessen" : "Menü öffnen");
}

menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (event) => {
  if (event.target.matches("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

// ===== Fortschrittsbalken oben und Knopf "Nach oben" =====
const progress = document.querySelector(".progress");
const toTop = document.querySelector("#to-top");

function onScroll() {
  const max = root.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  toTop.classList.toggle("visible", scrollY > 600);
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ===== Aktuellen Bereich im Menü markieren =====
const menuLinks = document.querySelectorAll(".menu a");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      menuLinks.forEach((link) => {
        const active = link.getAttribute("href") === "#" + entry.target.id;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
menuLinks.forEach((link) => sectionObserver.observe(document.querySelector(link.getAttribute("href"))));

// ===== Zahlen hochzählen =====
function countUp(element) {
  const target = Number(element.dataset.target);
  if (reduceMotion) return;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / 1200, 1);
    element.textContent = Math.round(target * progress);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ===== Bereiche beim Scrollen einblenden =====
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      entry.target.querySelectorAll(".count").forEach(countUp);
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

// ===== Projekte aus data/projects.json laden und anzeigen =====
const projectList = document.querySelector("#project-list");
const filterButtons = document.querySelectorAll("[data-filter]");
const projectCount = document.querySelector("#project-count");

// Hilfsfunktion: Element mit Klasse und Text erstellen (textContent schützt vor HTML im Text)
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createProjectCard(project) {
  const card = createElement("article", "card project");
  card.dataset.category = project.category;
  card.append(
    createElement("p", "tag", project.label),
    createElement("h3", "", project.title),
    createElement("p", "", project.summary)
  );

  if (project.details) {
    const details = createElement("details");
    const text = createElement("p", "", project.details + " ");
    if (project.link) {
      const link = createElement("a", "", project.link.text);
      link.href = project.link.url;
      text.append(link);
    }
    details.append(createElement("summary", "", "Mehr erfahren"), text);
    card.append(details);
  }
  return card;
}

function filterProjects(filter) {
  const cards = projectList.querySelectorAll(".project");
  let visible = 0;
  cards.forEach((card) => {
    const show = filter === "alle" || card.dataset.category === filter;
    card.hidden = !show;
    if (show) visible++;
  });
  filterButtons.forEach((button) => button.setAttribute("aria-pressed", button.dataset.filter === filter));
  projectCount.textContent = `${visible} Projekte angezeigt`;
}

async function loadProjects() {
  try {
    const response = await fetch("data/projects.json");
    if (!response.ok) throw new Error(response.status);
    const projects = await response.json();
    projectList.replaceChildren(...projects.map(createProjectCard));
  } catch {
    projectList.replaceChildren(createElement("p", "note", "Die Projekte konnten nicht geladen werden."));
  } finally {
    projectList.removeAttribute("aria-busy");
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => filterProjects(button.dataset.filter));
});
loadProjects();

// ===== Diagramm: ECTS nach Modulgruppe (Chart.js, Daten aus data/ects.json) =====
let ectsChart;

function chartColors() {
  const style = getComputedStyle(root);
  return {
    text: style.getPropertyValue("--text").trim(),
    surface: style.getPropertyValue("--surface").trim(),
  };
}

async function loadEctsChart() {
  try {
    const response = await fetch("data/ects.json");
    if (!response.ok) throw new Error(response.status);
    const data = await response.json();

    // Tabelle für Screenreader füllen
    const tbody = document.querySelector("#ects-table tbody");
    tbody.replaceChildren(
      ...data.groups.map((group) => {
        const row = document.createElement("tr");
        row.append(createElement("td", "", group.name), createElement("td", "", String(group.ects)));
        return row;
      })
    );

    if (typeof Chart === "undefined") return; // Bibliothek nicht geladen: Tabelle bleibt sichtbar
    document.querySelector("#ects-table").classList.add("visually-hidden");

    const colors = chartColors();
    ectsChart = new Chart(document.querySelector("#ects-chart"), {
      type: "doughnut",
      data: {
        labels: data.groups.map((group) => group.name),
        datasets: [
          {
            data: data.groups.map((group) => group.ects),
            backgroundColor: ["#1f6f55", "#2a9d78", "#5cc49c", "#9ad9be", "#c9a227", "#e3c76b", "#8aa39a"],
            borderColor: colors.surface,
            borderWidth: 3,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        animation: reduceMotion ? false : { duration: 1000 },
        plugins: {
          legend: { position: "bottom", labels: { color: colors.text, boxWidth: 14 } },
          tooltip: { callbacks: { label: (item) => ` ${item.label}: ${item.raw} ECTS` } },
        },
      },
    });
  } catch {
    document.querySelector(".chart-box").replaceChildren(createElement("p", "note", "Das Diagramm konnte nicht geladen werden."));
  }
}
loadEctsChart();

// Diagrammfarben beim Wechsel des Farbschemas anpassen
themeButton.addEventListener("click", () => {
  if (!ectsChart) return;
  const colors = chartColors();
  ectsChart.options.plugins.legend.labels.color = colors.text;
  ectsChart.data.datasets[0].borderColor = colors.surface;
  ectsChart.update();
});

// ===== E-Mail-Adresse kopieren =====
document.querySelector("#copy-button").addEventListener("click", async () => {
  const status = document.querySelector("#copy-status");
  try {
    await navigator.clipboard.writeText("ervinismajli@hotmail.com");
    status.textContent = "E-Mail-Adresse kopiert.";
  } catch {
    status.textContent = "Kopieren nicht möglich, bitte von Hand markieren.";
  }
});

// ===== Kontaktformular prüfen und E-Mail-Programm öffnen =====
const form = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

const rules = {
  name: { check: (value) => value.length >= 2, message: "Bitte gib deinen Namen ein (mindestens 2 Zeichen)." },
  email: {
    check: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value),
    message: "Bitte gib eine gültige E-Mail-Adresse ein, z. B. name@beispiel.ch.",
  },
  message: { check: (value) => value.length >= 10, message: "Bitte schreib eine Nachricht mit mindestens 10 Zeichen." },
};

function validateField(field) {
  const rule = rules[field.name];
  const valid = rule.check(field.value.trim());
  document.querySelector(`#${field.id}-error`).textContent = valid ? "" : rule.message;
  field.setAttribute("aria-invalid", !valid);
  return valid;
}

const fields = [...form.elements].filter((element) => element.name in rules);

fields.forEach((field) => {
  // Erst beim Verlassen prüfen, danach bei jeder Eingabe neu
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const results = fields.map(validateField);
  const firstInvalid = fields[results.indexOf(false)];

  if (firstInvalid) {
    formStatus.textContent = "Bitte korrigiere die markierten Felder.";
    firstInvalid.focus();
    return;
  }

  const subject = encodeURIComponent("Nachricht von " + document.querySelector("#name").value.trim());
  const body = encodeURIComponent(`${document.querySelector("#message").value.trim()}\n\nAntwort an: ${document.querySelector("#email").value.trim()}`);
  window.location.href = `mailto:ervinismajli@hotmail.com?subject=${subject}&body=${body}`;
  formStatus.textContent = "Dein E-Mail-Programm wird geöffnet.";
  form.reset();
});
