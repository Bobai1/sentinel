const ENDPOINTS = [
  "https://perseus.ltd/api/v1/incidents?limit=12",
  "/api/v1/incidents?limit=12",
];

function sector(entityType) {
  const type = String(entityType || "").toLowerCase();
  if (type === "infrastructure") return "Infrastructure";
  if (type === "cex") return "Fintech";
  if (type === "protocol" || type === "bridge" || type === "wallet_users" || type === "individual" || type === "other") {
    return "Crypto";
  }
  return type ? type : "—";
}

function money(value) {
  if (value == null || Number.isNaN(Number(value))) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function cell(text) {
  const td = document.createElement("td");
  td.textContent = text;
  return td;
}

async function fetchIncidents() {
  let lastError = null;
  for (const url of ENDPOINTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(String(response.status));
      return await response.json();
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error("unavailable");
}

function renderRows(body, incidents) {
  body.replaceChildren();
  if (!incidents.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.className = "waiting";
    td.textContent = "The API answered, and this window has no incidents.";
    tr.append(td);
    body.append(tr);
    return;
  }
  for (const incident of incidents) {
    const tr = document.createElement("tr");
    tr.append(
      cell(incident.date || "—"),
      cell(incident.entity || "—"),
      cell(sector(incident.entity_type)),
      cell(money(incident.loss_usd)),
      cell(incident.classification || "—"),
      cell(String(incident.status || "—").replaceAll("_", " ")),
    );
    body.append(tr);
  }
}

function renderFallback(body) {
  body.replaceChildren();
  const tr = document.createElement("tr");
  const td = document.createElement("td");
  td.colSpan = 6;
  td.className = "waiting";
  td.textContent = "The public incident feed did not respond. No rows have been filled in.";
  tr.append(td);
  body.append(tr);
}

export async function mountRegister() {
  const body = document.querySelector("#register-body");
  const note = document.querySelector("#register-note");
  if (!body) return;
  try {
    const payload = await fetchIncidents();
    const incidents = Array.isArray(payload.data) ? payload.data : [];
    renderRows(body, incidents);
    const total = payload.pagination && payload.pagination.total;
    const history = payload.access && payload.access.history;
    const parts = [];
    if (typeof total === "number") parts.push(`${incidents.length} of ${total} in this window`);
    if (history) parts.push(history);
    if (parts.length && note) {
      note.textContent = `Public incidents API, no key. ${parts.join(". ")}.`;
    }
  } catch {
    renderFallback(body);
    if (note) {
      note.textContent = "The public incident feed did not respond. The live register is still on perseus.ltd.";
    }
  }
}
