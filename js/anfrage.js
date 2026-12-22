/* Anfrageformular (termin.html): Produkt aus ?produkt= vorausfüllen, prüfen, über die EmailJS-REST-API senden. */
(() => {
  "use strict";
  const form = document.getElementById("anfrage-form");
  if (!form) return;

  // Public by design: EmailJS identifies the account with these IDs. The template must
  // have a fixed recipient (office@dual-kaelte.at) so the IDs cannot relay mail elsewhere.
  const EMAILJS = {
    url: "https://api.emailjs.com/api/v1.0/email/send",
    service_id: "service_ja02fgi",
    template_id: "template_tk14gwp",
    user_id: "VaQ_PnlLN756oJY4H",
  };
  const $ = (id) => document.getElementById(id);
  const value = (id) => $(id).value.trim();
  const status = $("anfrage-status");
  const button = form.querySelector('button[type="submit"]');
  const errorBox = $("anfrage-fehler");

  const produkt = (new URLSearchParams(location.search).get("produkt") || "")
    .trim()
    .slice(0, 200);
  if (produkt) {
    $("f-produkt").value = produkt;
    $("f-anliegen").value = "Produktanfrage";
  }

  const pad = (n) => String(n).padStart(2, "0");
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  $("f-datum").min =
    `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;

  const rules = [
    ["f-anliegen", (v) => v !== "", "Bitte wählen Sie ein Anliegen."],
    ["f-vorname", (v) => v.length > 0, "Bitte geben Sie Ihren Vornamen an."],
    ["f-nachname", (v) => v.length > 0, "Bitte geben Sie Ihren Nachnamen an."],
    ["f-telefon", (v) => /^\+?[\d\s/()-]{6,}$/.test(v), "Bitte geben Sie eine Telefonnummer an, z. B. +43 660 1234567."],
    ["f-email", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Bitte geben Sie eine gültige E-Mail-Adresse an."],
    ["f-adresse", (v) => v.length > 0, "Bitte geben Sie den Einsatzort an."],
  ];

  const setError = (id, message) => {
    const field = $(id);
    const error = $(`${id}-err`);
    field.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
    error.hidden = !message;
  };

  const validate = () => {
    let first = null;
    for (const [id, ok, message] of rules) {
      const valid = ok(value(id));
      setError(id, valid ? "" : message);
      if (!valid && !first) first = id;
    }
    const consent = $("f-datenschutz").checked;
    setError("f-datenschutz", consent ? "" : "Bitte bestätigen Sie die Datenschutzinformationen.");
    if (!consent && !first) first = "f-datenschutz";
    return first;
  };

  const germanDate = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    return m ? `${m[3]}.${m[2]}.${m[1]}` : "nach Absprache";
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.elements.website.value) return; // honeypot filled: a bot, send nothing
    errorBox.hidden = true;
    const first = validate();
    if (first) {
      status.textContent = "Bitte prüfen Sie die markierten Felder.";
      $(first).focus();
      return;
    }

    const product = value("f-produkt");
    const concern = value("f-anliegen");
    const vorname = value("f-vorname");
    const ref = `KT-${100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)}`;
    const note = value("f-nachricht");
    const template_params = {
      service: product ? `Produktanfrage: ${product}` : concern,
      datum: germanDate(value("f-datum")),
      uhrzeit: "wird telefonisch abgestimmt",
      name: `${vorname} ${value("f-nachname")}`,
      vorname,
      telefon: value("f-telefon"),
      email: value("f-email"),
      reply_to: value("f-email"),
      adresse: value("f-adresse"),
      objekttyp: value("f-objekttyp") || "Nicht angegeben",
      nachricht:
        [product && `Produkt: ${product}`, `Anliegen: ${concern}`, note || "Keine Nachricht"]
          .filter(Boolean)
          .join("\n"),
      referenz: ref,
      produkt: product || "–",
    };

    button.disabled = true; // until the answer arrives: no double submissions
    status.textContent = "Anfrage wird gesendet …";
    try {
      const response = await fetch(EMAILJS.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: EMAILJS.service_id,
          template_id: EMAILJS.template_id,
          user_id: EMAILJS.user_id,
          template_params,
        }),
      });
      if (!response.ok) throw new Error(`EmailJS ${response.status}`); // success body is plain "OK"
      form.hidden = true;
      $("anfrage-ref").textContent = ref;
      status.textContent = "";
      const done = $("anfrage-ok");
      done.hidden = false;
      done.focus();
    } catch (error) {
      console.error("Anfrage nicht gesendet:", error);
      status.textContent = "";
      errorBox.hidden = false;
      button.disabled = false;
      errorBox.focus();
    }
  });
})();
