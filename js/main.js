/* Portfolio – Interaktionen
 * 1. Mobile Navigation
 * 2. Aktiven Navigationspunkt beim Scrollen markieren
 * 3. Projekte rendern, filtern, Details im Dialog
 * 4. Kontaktformular prüfen
 */

/* ---------- 1. Mobile Navigation ---------- */
function initNavigation() {
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("nav-menu");
  const label = toggle.querySelector(".visually-hidden");

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    label.textContent = open ? "Menü schliessen" : "Menü öffnen";
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Menü nach Klick auf einen Link oder mit Escape schliessen
  menu.addEventListener("click", (event) => {
    if (event.target.matches("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* ---------- 2. Aktiver Navigationspunkt ---------- */
function initActiveSection() {
  const links = document.querySelectorAll(".nav__link");
  const sections = [...links]
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("is-active", isActive);
          if (isActive) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- 3. Projekte ---------- */
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function renderTags(list, tags) {
  list.replaceChildren(...tags.map((tag) => createElement("li", "tag", tag)));
}

function initProjects(projects) {
  const list = document.getElementById("project-list");
  const filter = document.querySelector(".filter");
  const count = document.getElementById("project-count");
  const dialog = document.getElementById("project-dialog");

  // Karten erzeugen
  const cards = projects.map((project, index) => {
    const item = createElement("li", "card project");
    item.dataset.category = project.category;

    item.append(
      createElement("p", "project__category", project.category),
      createElement("h3", "card__title", project.title),
      createElement("p", "project__summary", project.summary)
    );

    const tags = createElement("ul", "tag-list");
    renderTags(tags, project.tags);

    const button = createElement("button", "btn btn--small", "Details ansehen");
    button.type = "button";
    button.setAttribute("aria-label", `Details zu ${project.title} ansehen`);
    button.addEventListener("click", () => openDialog(projects[index]));

    item.append(tags, button);
    return item;
  });
  list.replaceChildren(...cards);

  // Filterknöpfe aus den Kategorien erzeugen
  const categories = ["Alle", ...new Set(projects.map((p) => p.category))];
  const buttons = categories.map((category) => {
    const button = createElement("button", "filter__button", category);
    button.type = "button";
    button.setAttribute("aria-pressed", String(category === "Alle"));
    button.addEventListener("click", () => applyFilter(category));
    return button;
  });
  filter.replaceChildren(...buttons);

  function applyFilter(category) {
    let visible = 0;
    cards.forEach((card) => {
      const show = category === "Alle" || card.dataset.category === category;
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.textContent === category));
    });
    count.textContent = `${visible} ${visible === 1 ? "Projekt" : "Projekte"} angezeigt`;
  }

  // Detaildialog
  function openDialog(project) {
    document.getElementById("dialog-category").textContent = project.category;
    document.getElementById("dialog-title").textContent = project.title;
    document.getElementById("dialog-description").textContent = project.description;
    renderTags(document.getElementById("dialog-tags"), project.tags);

    const links = document.getElementById("dialog-links");
    links.replaceChildren(
      ...project.links.map((link) => {
        const anchor = createElement("a", "btn btn--ghost btn--small", link.label);
        anchor.href = link.url;
        return anchor;
      })
    );
    dialog.showModal();
  }

  dialog.querySelector(".dialog__close").addEventListener("click", () => dialog.close());
  // Klick auf den abgedunkelten Hintergrund schliesst den Dialog
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* ---------- 4. Kontaktformular ---------- */
// Öffentliche Kontaktadresse: Formular öffnet eine vorausgefüllte E-Mail an diese Adresse
const CONTACT_EMAIL = "ervinismajli@hotmail.com";

function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");

  const messages = {
    name: "Bitte gib deinen Namen ein (mindestens 2 Zeichen).",
    email: "Bitte gib eine gültige E-Mail-Adresse ein.",
    message: "Bitte schreib eine Nachricht (mindestens 10 Zeichen).",
  };

  const validateField = (field) => {
    const error = document.getElementById(`${field.id}-error`);
    const valid = field.checkValidity();
    error.textContent = valid ? "" : messages[field.name];
    field.setAttribute("aria-invalid", String(!valid));
    return valid;
  };

  const fields = [...form.elements].filter((el) => el.name in messages);

  // Nach dem ersten Verlassen eines Feldes live prüfen
  fields.forEach((field) => {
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
      status.textContent = "Bitte korrigiere die markierten Felder.";
      firstInvalid.focus();
      return;
    }

    if (!CONTACT_EMAIL) {
      status.textContent = "Danke! (Hinweis: Die Kontaktadresse ist noch nicht hinterlegt.)";
      return;
    }

    // Statische Seite ohne Server: Nachricht im eigenen E-Mail-Programm öffnen
    const data = new FormData(form);
    const subject = encodeURIComponent(`Portfolio-Anfrage von ${data.get("name")}`);
    const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")} – ${data.get("email")}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    status.textContent = "Dein E-Mail-Programm wird geöffnet …";
    form.reset();
  });
}

/* ---------- Start ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
initNavigation();
initActiveSection();
initProjects(PROJECTS);
initContactForm();
