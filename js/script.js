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

// ===== Projekte filtern =====
const filterButtons = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll(".project");
const projectCount = document.querySelector("#project-count");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let visible = 0;

    projects.forEach((project) => {
      const show = filter === "alle" || project.dataset.category === filter;
      project.hidden = !show;
      if (show) visible++;
    });

    filterButtons.forEach((other) => other.setAttribute("aria-pressed", other === button));
    projectCount.textContent = `${visible} Projekte angezeigt`;
  });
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

// ===== Kontaktformular: öffnet das E-Mail-Programm =====
document.querySelector("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#name").value;
  const message = document.querySelector("#message").value;
  const subject = encodeURIComponent("Nachricht von " + name);
  const body = encodeURIComponent(message);

  window.location.href = `mailto:ervinismajli@hotmail.com?subject=${subject}&body=${body}`;
  document.querySelector("#form-status").textContent = "Dein E-Mail-Programm wird geöffnet.";
});
