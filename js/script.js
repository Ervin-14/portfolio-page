// Heller und dunkler Modus
const themeButton = document.querySelector("#theme-button");

function setTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  themeButton.textContent = isDark ? "Hell" : "Dunkel";
}

setTheme(localStorage.getItem("theme") === "dark");

themeButton.addEventListener("click", () => {
  const isDark = !document.documentElement.classList.contains("dark");
  setTheme(isDark);
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// Projekte filtern
const filterButtons = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll(".project");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    projects.forEach((project) => {
      project.hidden = filter !== "alle" && project.dataset.category !== filter;
    });

    filterButtons.forEach((other) => {
      other.setAttribute("aria-pressed", other === button);
    });
  });
});

// Kontaktformular: öffnet das E-Mail-Programm mit der fertigen Nachricht
const form = document.querySelector("#contact-form");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.querySelector("#name").value;
  const message = document.querySelector("#message").value;
  const subject = encodeURIComponent("Nachricht von " + name);
  const body = encodeURIComponent(message);

  window.location.href = `mailto:ervinismajli@hotmail.com?subject=${subject}&body=${body}`;
  document.querySelector("#form-status").textContent = "Dein E-Mail-Programm wird geöffnet.";
});
