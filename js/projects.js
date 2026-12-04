/**
 * Projektdaten für den Bereich "Projekte".
 * Neue Projekte einfach als weiteres Objekt in die Liste eintragen.
 * Die Filterknöpfe entstehen automatisch aus den Werten von "category".
 *
 * Quelle der Praxis-Einträge: Lebenslauf und Arbeitszeugnisse.
 * Studienprojekte der BFH können mit category: "Studium" ergänzt werden.
 */
const PROJECTS = [
  {
    title: "Portfolio-Webseite",
    category: "Web",
    summary: "Diese responsive Portfolioseite mit HTML, CSS und JavaScript.",
    description:
      "Eigene Portfolioseite mit Projektfilter, Detailansicht und clientseitiger Formularprüfung, veröffentlicht über GitHub Pages.",
    tags: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
    links: [{ label: "Quellcode auf GitHub", url: "https://github.com/Ervin-14/portfolio-page" }],
  },
  {
    title: "Dashboards in BMC Helix",
    category: "Praxis",
    summary: "Dashboards nach Auftrag erstellt, analysiert und optimiert (die Mobiliar).",
    description:
      "Als IT-Nachwuchs bei der Mobiliar habe ich Dashboards in BMC Helix nach Auftrag erstellt und analysiert. Dazu gehörten auch Formulare in BMC Helix, die Pflege der BMC-Remedy-Datenbanken, Test-Releases mit eigenen Testfällen sowie die Dokumentation in Jira und Confluence.",
    tags: ["BMC Helix", "BMC Remedy", "Jira", "Confluence"],
    links: [],
  },
  {
    title: "REST-API-Calls und Incident-Management",
    category: "Praxis",
    summary: "REST-API-Calls mit Postman und Mitarbeit im Incident- und Change-Management (die Mobiliar).",
    description:
      "Im IT-Betrieb der Mobiliar habe ich REST-API-Calls mit Postman durchgeführt und im Incident- und Change-Management mitgearbeitet. Ausserdem habe ich die CMDB gepflegt und einen Monat im Service Desk gearbeitet.",
    tags: ["Postman", "REST-API", "CMDB", "ITSM"],
    links: [],
  },
  {
    title: "Projekt OMS",
    category: "Praxis",
    summary: "Tests in der Syrius-Testumgebung und Jira-Tickets für Optimierungen (Visana).",
    description:
      "Bei Visana habe ich im Projekt OMS in der Syrius-Testumgebung gearbeitet, neue Korrespondenzen kontrolliert und Jira-Tickets für Optimierungen inklusive Testfällen und Dokumentation erstellt.",
    tags: ["Syrius", "Testing", "Jira"],
    links: [],
  },
];
