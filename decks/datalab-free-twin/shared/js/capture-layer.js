/**
 * Pilot request + gated report download. Posts JSON to stub or configured endpoint.
 * Spam guard: honeypot + client rate limit (60 s). Colombia Ley 1581 consent checkbox.
 */

const RATE_MS = 60_000;
const STORAGE_KEY = "cth-twin-lead-ts";

function rateLimited() {
  const prev = Number(sessionStorage.getItem(STORAGE_KEY) || 0);
  if (Date.now() - prev < RATE_MS) return true;
  return false;
}

function markRate() {
  sessionStorage.setItem(STORAGE_KEY, String(Date.now()));
}

function buildPayload(form, cfg) {
  const fd = new FormData(form);
  return {
    type: form.dataset.captureType || "pilot",
    territory_id: cfg.id,
    territory_name: cfg.name,
    use_case: fd.get("use_case") || "",
    name: fd.get("name") || "",
    organisation: fd.get("organisation") || "",
    email: fd.get("email") || "",
    message: fd.get("message") || "",
    consent_law1581: fd.get("consent") === "on",
    source_twin_url: cfg.sourceTwinUrl || location.href,
    page_url: location.href,
    submitted_at: new Date().toISOString(),
  };
}

async function resolveEndpoint(cfg) {
  const meta = document.querySelector('meta[name="cth-lead-endpoint"]');
  if (meta?.content) return meta.content;
  const globalEp = window.__CTH_LEAD_ENDPOINT__;
  if (globalEp) return globalEp;
  const stub = cfg.capture?.leadEndpointStub;
  if (stub && stub.startsWith("/")) return stub;
  return stub || "/api/territory-lead";
}

async function postLead(payload, endpoint) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Lead ${res.status}${text ? `: ${text.slice(0, 120)}` : ""}`);
  }
  return res.json().catch(() => ({}));
}

function wireDialog(dialog, cfg) {
  const form = dialog.querySelector("form");
  const status = dialog.querySelector("[data-capture-status]");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    status.textContent = "";
    status.className = "capture-status";
    if (form.querySelector('[name="website"]')?.value) {
      dialog.close();
      return;
    }
    if (rateLimited()) {
      status.textContent = "Espere un momento antes de enviar otra solicitud.";
      status.classList.add("capture-status--err");
      return;
    }
    if (!form.querySelector('[name="consent"]')?.checked) {
      status.textContent = "Debe autorizar el tratamiento de datos (Ley 1581).";
      status.classList.add("capture-status--err");
      return;
    }
    const payload = buildPayload(form, cfg);
    try {
      const endpoint = await resolveEndpoint(cfg);
      await postLead(payload, endpoint);
      markRate();
      status.textContent = "Recibimos su solicitud. Un asesor de CleantechHUB responderá pronto.";
      status.classList.add("capture-status--ok");
      form.reset();
    } catch (err) {
      console.warn(err);
      status.textContent =
        "No pudimos enviar la solicitud en este entorno. Si es un piloto local, active el sink en tools/local-lead-sink.mjs.";
      status.classList.add("capture-status--err");
    }
  });
}

function consentHtml() {
  return (
    '<label class="capture-consent">' +
    '<input type="checkbox" name="consent" required />' +
    "<span>Autorizo a CleantechHUB (ESAL) a contactarme sobre este piloto y a tratar mis datos según la " +
    '<a href="https://cleantechhub.net/privacidad/" target="_blank" rel="noopener">política de privacidad</a> ' +
    "y la Ley 1581 de 2012 (Habeas Data).</span></label>"
  );
}

function pilotFormFields(cfg) {
  return (
    `<h2>Solicitar piloto para su territorio</h2>` +
    `<p>Territorio de referencia: <strong>${cfg.name}</strong></p>` +
    '<label for="cap-name">Nombre</label><input id="cap-name" name="name" required autocomplete="name" />' +
    '<label for="cap-org">Organización</label><input id="cap-org" name="organisation" autocomplete="organization" />' +
    '<label for="cap-email">Correo</label><input id="cap-email" name="email" type="email" required autocomplete="email" />' +
    '<label for="cap-territory">Territorio de interés</label><input id="cap-territory" name="territory" value="' +
    (cfg.name || "") +
    '" />' +
    '<label for="cap-use">Caso de uso</label><select id="cap-use" name="use_case" required>' +
    '<option value="">Seleccione…</option>' +
    "<option>Inundación / riesgo hídrico</option>" +
    "<option>Calidad del aire</option>" +
    "<option>Planificación urbana / patrimonio</option>" +
    "<option>Agricultura / uso del suelo</option>" +
    "<option>Otro</option></select>" +
    '<label for="cap-msg">Mensaje (opcional)</label><textarea id="cap-msg" name="message"></textarea>' +
    consentHtml()
  );
}

function reportFormFields(cfg) {
  return (
    "<h2>Descargar informe detallado</h2>" +
    "<p>Ingrese su correo para recibir el enlace del informe del territorio.</p>" +
    '<label for="rep-email">Correo</label><input id="rep-email" name="email" type="email" required autocomplete="email" />' +
    '<input type="hidden" name="use_case" value="report-download" />' +
    consentHtml()
  );
}

export function mountCaptureLayer(cfg) {
  const bar = document.createElement("div");
  bar.className = "capture-bar";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Solicitud de piloto");
  bar.innerHTML =
    '<span style="flex:1;min-width:200px;font-size:0.9rem">CTH Datalab · gemelo territorial abierto</span>' +
    '<button type="button" class="btn-capture" data-open-capture="pilot">Solicitar piloto para su territorio</button>' +
    (cfg.capture?.reportGated
      ? '<button type="button" class="btn-capture btn-capture--ghost" data-open-capture="report">Descargar informe detallado</button>'
      : "");

  const pilotDialog = document.createElement("dialog");
  pilotDialog.className = "capture-dialog";
  pilotDialog.id = "capture-pilot";
  pilotDialog.innerHTML =
    `<form class="capture-form" data-capture-type="pilot">` +
    pilotFormFields(cfg) +
    '<div class="capture-honeypot" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>' +
    '<div class="capture-actions"><button type="button" class="btn-capture btn-capture--ghost" data-close>Cancelar</button>' +
    '<button type="submit" class="btn-capture">Enviar solicitud</button></div>' +
    '<p class="capture-status" data-capture-status></p></form>';

  const reportDialog = document.createElement("dialog");
  reportDialog.className = "capture-dialog";
  reportDialog.id = "capture-report";
  reportDialog.innerHTML =
    `<form class="capture-form" data-capture-type="report">` +
    reportFormFields(cfg) +
    '<div class="capture-honeypot" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>' +
    '<div class="capture-actions"><button type="button" class="btn-capture btn-capture--ghost" data-close>Cancelar</button>' +
    '<button type="submit" class="btn-capture">Continuar</button></div>' +
    '<p class="capture-status" data-capture-status></p></form>';

  const app = document.getElementById("app");
  app.insertBefore(bar, app.firstChild);
  document.body.appendChild(pilotDialog);
  document.body.appendChild(reportDialog);

  wireDialog(pilotDialog, cfg);
  wireDialog(reportDialog, cfg);

  bar.querySelector('[data-open-capture="pilot"]')?.addEventListener("click", () => pilotDialog.showModal());
  bar.querySelector('[data-open-capture="report"]')?.addEventListener("click", () => reportDialog.showModal());
  for (const d of [pilotDialog, reportDialog]) {
    d.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => d.close()));
  }

  const reportForm = reportDialog.querySelector("form");
  if (reportForm) {
    const prior = reportForm.onsubmit;
    reportForm.addEventListener("submit", async (ev) => {
      await new Promise((r) => setTimeout(r, 0));
      const status = reportDialog.querySelector("[data-capture-status]");
      if (status?.classList.contains("capture-status--ok")) {
        const url = cfg.capture?.reportPdfUrl;
        if (url) window.open(url, "_blank", "noopener");
      }
    });
  }
}