export function renderDashboard() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Revenue Recovery Desk</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f6f7f9;
      --panel: #ffffff;
      --text: #17202a;
      --muted: #667085;
      --line: #d7dde5;
      --blue: #1457d9;
      --green: #157347;
      --amber: #9a6700;
      --red: #b42318;
      --shadow: 0 1px 2px rgba(16, 24, 40, 0.08);
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    header {
      border-bottom: 1px solid var(--line);
      background: var(--panel);
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      max-width: 1180px;
      margin: 0 auto;
      padding: 18px 20px;
    }

    h1 {
      margin: 0;
      font-size: 20px;
      line-height: 1.2;
      letter-spacing: 0;
    }

    h2 {
      margin: 0 0 12px;
      font-size: 15px;
      letter-spacing: 0;
    }

    h3 {
      margin: 0;
      font-size: 14px;
      letter-spacing: 0;
    }

    main {
      max-width: 1180px;
      margin: 0 auto;
      padding: 20px;
    }

    .muted {
      color: var(--muted);
    }

    .grid {
      display: grid;
      gap: 14px;
    }

    .metrics {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .layout {
      grid-template-columns: minmax(0, 1.7fr) minmax(320px, 0.9fr);
      align-items: start;
    }

    section,
    .metric,
    .lead,
    .event {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
      box-shadow: var(--shadow);
    }

    section {
      padding: 16px;
    }

    .metric {
      min-height: 92px;
      padding: 14px;
    }

    .metric strong {
      display: block;
      margin-top: 8px;
      font-size: 24px;
      line-height: 1.1;
      letter-spacing: 0;
    }

    .toolbar,
    .actions,
    .lead-head,
    .row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .toolbar {
      justify-content: space-between;
      margin-bottom: 14px;
    }

    button,
    input,
    select {
      min-height: 36px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: #fff;
      color: var(--text);
      font: inherit;
    }

    input,
    select {
      width: 100%;
      padding: 7px 10px;
    }

    button {
      cursor: pointer;
      padding: 7px 11px;
      font-weight: 600;
    }

    button.primary {
      border-color: var(--blue);
      background: var(--blue);
      color: #fff;
    }

    button.secondary {
      border-color: #9bb7f5;
      color: var(--blue);
    }

    button.success {
      border-color: var(--green);
      color: var(--green);
    }

    button.warning {
      border-color: #d19b18;
      color: var(--amber);
    }

    .field {
      display: grid;
      gap: 5px;
      min-width: 180px;
      flex: 1;
    }

    label {
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
    }

    .lead {
      display: grid;
      gap: 12px;
      padding: 14px;
    }

    .lead + .lead {
      margin-top: 12px;
    }

    .lead-head {
      justify-content: space-between;
      align-items: flex-start;
    }

    .status {
      display: inline-flex;
      align-items: center;
      min-height: 26px;
      padding: 2px 8px;
      border-radius: 999px;
      background: #edf2ff;
      color: #1849a9;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .status.booked {
      background: #e8f5ee;
      color: var(--green);
    }

    .status.needs_human {
      background: #fff4df;
      color: var(--amber);
    }

    .status.opted_out,
    .status.disqualified {
      background: #ffebe9;
      color: var(--red);
    }

    .details {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      color: var(--muted);
    }

    .detail {
      min-height: 44px;
      padding: 8px;
      border: 1px solid #edf0f4;
      border-radius: 6px;
      background: #fafbfc;
      overflow-wrap: anywhere;
    }

    .timeline {
      display: grid;
      gap: 8px;
    }

    .message {
      padding: 8px 10px;
      border-left: 3px solid var(--line);
      background: #fafbfc;
      overflow-wrap: anywhere;
    }

    .message.inbound {
      border-color: var(--blue);
    }

    .message.outbound {
      border-color: var(--green);
    }

    .message.internal {
      border-color: var(--amber);
    }

    .event {
      padding: 10px;
      margin-bottom: 8px;
      overflow-wrap: anywhere;
    }

    .empty {
      padding: 24px;
      border: 1px dashed var(--line);
      border-radius: 8px;
      background: #fff;
      color: var(--muted);
      text-align: center;
    }

    .toast {
      position: fixed;
      right: 16px;
      bottom: 16px;
      max-width: 360px;
      padding: 12px 14px;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 10px 30px rgba(16, 24, 40, 0.18);
      opacity: 0;
      transform: translateY(8px);
      transition: 160ms ease;
      pointer-events: none;
    }

    .toast.show {
      opacity: 1;
      transform: translateY(0);
    }

    @media (max-width: 860px) {
      .metrics,
      .layout,
      .details {
        grid-template-columns: 1fr;
      }

      .header-inner {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div>
        <h1>Revenue Recovery Desk</h1>
        <div class="muted">Missed-call recovery MVP</div>
      </div>
      <div class="actions">
        <button class="secondary" id="reset-demo" title="Reset local demo data">Reset Demo</button>
        <form method="post" action="/logout">
          <button type="submit" title="Sign out">Sign Out</button>
        </form>
      </div>
    </div>
  </header>

  <main>
    <div class="grid metrics" id="metrics"></div>

    <div class="grid layout" style="margin-top: 14px;">
      <div class="grid">
        <section>
          <div class="toolbar">
            <h2>Recovered Leads</h2>
            <select id="status-filter" aria-label="Filter leads by status">
              <option value="">All statuses</option>
              <option value="contacted">Contacted</option>
              <option value="qualifying">Qualifying</option>
              <option value="needs_human">Needs human</option>
              <option value="booked">Booked</option>
              <option value="opted_out">Opted out</option>
            </select>
          </div>
          <div id="leads"></div>
        </section>
      </div>

      <aside class="grid">
        <section>
          <h2>Business Settings</h2>
          <form id="settings-form" class="grid">
            <div class="field">
              <label for="settings-account-name">Business name</label>
              <input id="settings-account-name" name="accountName">
            </div>
            <div class="field">
              <label for="settings-phone">Recovery phone</label>
              <input id="settings-phone" name="phone">
            </div>
            <div class="field">
              <label for="settings-value">Average job value</label>
              <input id="settings-value" name="averageJobValue" type="number" min="0" step="1">
            </div>
            <div class="field">
              <label for="settings-template">Missed-call SMS</label>
              <input id="settings-template" name="missedCallSms">
            </div>
            <button class="secondary" type="submit">Save Settings</button>
          </form>
        </section>

        <section>
          <h2>Demo Webhooks</h2>
          <div class="grid">
            <div class="field">
              <label for="demo-phone">Customer phone</label>
              <input id="demo-phone" value="+15555551212">
            </div>
            <button class="primary" id="simulate-call">Simulate Missed Call</button>
            <div class="field">
              <label for="demo-message">Customer reply</label>
              <input id="demo-message" value="My AC is not cooling today at 123 Main St 10001">
            </div>
            <button class="secondary" id="simulate-sms">Simulate SMS Reply</button>
          </div>
        </section>

        <section>
          <h2>Recent Audit Events</h2>
          <div id="events"></div>
        </section>
      </aside>
    </div>
  </main>

  <div class="toast" id="toast"></div>

  <script>
    let state = null;

    const money = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    });

    function escapeHtml(value) {
      return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[char]));
    }

    function toast(message) {
      const element = document.getElementById("toast");
      element.textContent = message;
      element.classList.add("show");
      window.setTimeout(() => element.classList.remove("show"), 2200);
    }

    async function api(path, options = {}) {
      const response = await fetch(path, {
        headers: { "Content-Type": "application/json" },
        ...options
      });
      const payload = await response.json();
      if (!response.ok || payload.ok === false) {
        throw new Error(payload.reason || payload.error || "Request failed");
      }
      return payload;
    }

    async function load() {
      state = await api("/api/state");
      render();
    }

    function renderMetrics(report) {
      const metrics = [
        ["Missed calls", report.missedCallsCaptured],
        ["Leads contacted", report.leadsContacted],
        ["Booked leads", report.bookedLeads],
        ["Estimated value", money.format(report.estimatedBookedOpportunityValue)]
      ];

      document.getElementById("metrics").innerHTML = metrics.map(([label, value]) => (
        '<div class="metric"><span class="muted">' + escapeHtml(label) + '</span><strong>' + escapeHtml(value) + '</strong></div>'
      )).join("");
    }

    function renderLeads(leads) {
      const filter = document.getElementById("status-filter").value;
      const visible = filter ? leads.filter((lead) => lead.status === filter) : leads;
      const root = document.getElementById("leads");

      if (!visible.length) {
        root.innerHTML = '<div class="empty">No leads yet. Simulate a missed call to create the first one.</div>';
        return;
      }

      root.innerHTML = visible.map((lead) => {
        const contact = lead.contact || {};
        const messages = (lead.messages || []).slice(-4).map((message) => (
          '<div class="message ' + escapeHtml(message.direction) + '"><strong>' + escapeHtml(message.direction) + '</strong> ' +
          '<span class="muted">' + escapeHtml(new Date(message.createdAt).toLocaleString()) + '</span><br>' +
          escapeHtml(message.body || message.deliveryStatus) + '</div>'
        )).join("");

        return '<article class="lead">' +
          '<div class="lead-head">' +
            '<div><h3>' + escapeHtml(contact.phone || "Unknown caller") + '</h3><div class="muted">' + escapeHtml(lead.source) + ' | updated ' + escapeHtml(new Date(lead.updatedAt).toLocaleString()) + '</div></div>' +
            '<span class="status ' + escapeHtml(lead.status) + '">' + escapeHtml(lead.status.replaceAll("_", " ")) + '</span>' +
          '</div>' +
          '<div class="details">' +
            '<div class="detail"><strong>Service</strong><br>' + escapeHtml(lead.serviceType || "unknown") + '</div>' +
            '<div class="detail"><strong>Urgency</strong><br>' + escapeHtml(lead.urgency || "unknown") + '</div>' +
            '<div class="detail"><strong>Address</strong><br>' + escapeHtml(lead.serviceAddress || contact.postalCode || "unknown") + '</div>' +
            '<div class="detail"><strong>Value</strong><br>' + escapeHtml(money.format(lead.estimatedValue || 0)) + '</div>' +
          '</div>' +
          '<div class="actions">' +
            '<button class="success" data-book="' + escapeHtml(lead.id) + '">Mark Booked</button>' +
            '<button class="warning" data-status="' + escapeHtml(lead.id) + '" data-next="needs_human">Needs Human</button>' +
            '<button data-status="' + escapeHtml(lead.id) + '" data-next="closed">Close</button>' +
          '</div>' +
          '<div class="timeline">' + (messages || '<div class="muted">No SMS messages yet.</div>') + '</div>' +
        '</article>';
      }).join("");
    }

    function renderEvents(events) {
      const root = document.getElementById("events");
      if (!events.length) {
        root.innerHTML = '<div class="empty">No audit events yet.</div>';
        return;
      }

      root.innerHTML = events.map((event) => (
        '<div class="event"><strong>' + escapeHtml(event.action) + '</strong><br>' +
        '<span class="muted">' + escapeHtml(new Date(event.createdAt).toLocaleString()) + '</span></div>'
      )).join("");
    }

    function render() {
      renderMetrics(state.report);
      renderSettings();
      renderLeads(state.leads);
      renderEvents(state.recentAuditEvents);
    }

    function renderSettings() {
      const account = state.accounts[0] || {};
      const location = state.locations[0] || {};
      document.getElementById("settings-account-name").value = account.name || "";
      document.getElementById("settings-phone").value = location.phone || "";
      document.getElementById("settings-value").value = account.averageJobValue || 0;
      document.getElementById("settings-template").value = (location.templates && location.templates.missedCallSms) || "";
    }

    document.addEventListener("click", async (event) => {
      const bookId = event.target.dataset.book;
      const statusId = event.target.dataset.status;

      try {
        if (bookId) {
          await api('/api/leads/' + bookId + '/bookings', {
            method: "POST",
            body: JSON.stringify({ notes: "Marked booked from dashboard." })
          });
          toast("Lead marked booked.");
          await load();
        }

        if (statusId) {
          await api('/api/leads/' + statusId + '/status', {
            method: "POST",
            body: JSON.stringify({ status: event.target.dataset.next })
          });
          toast("Lead status updated.");
          await load();
        }
      } catch (error) {
        toast(error.message);
      }
    });

    document.getElementById("status-filter").addEventListener("change", render);

    document.getElementById("settings-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);

      try {
        await api("/api/settings", {
          method: "PATCH",
          body: JSON.stringify({
            accountName: form.get("accountName"),
            locationName: form.get("accountName"),
            phone: form.get("phone"),
            averageJobValue: form.get("averageJobValue"),
            missedCallSms: form.get("missedCallSms")
          })
        });
        toast("Settings saved.");
        await load();
      } catch (error) {
        toast(error.message);
      }
    });

    document.getElementById("simulate-call").addEventListener("click", async () => {
      try {
        await api("/api/demo/missed-call", {
          method: "POST",
          body: JSON.stringify({ from: document.getElementById("demo-phone").value })
        });
        toast("Missed call captured.");
        await load();
      } catch (error) {
        toast(error.message);
      }
    });

    document.getElementById("simulate-sms").addEventListener("click", async () => {
      try {
        await api("/api/demo/sms", {
          method: "POST",
          body: JSON.stringify({
            from: document.getElementById("demo-phone").value,
            body: document.getElementById("demo-message").value
          })
        });
        toast("Customer reply captured.");
        await load();
      } catch (error) {
        toast(error.message);
      }
    });

    document.getElementById("reset-demo").addEventListener("click", async () => {
      try {
        await api("/api/demo/reset", { method: "POST", body: "{}" });
        toast("Demo data reset.");
        await load();
      } catch (error) {
        toast(error.message);
      }
    });

    load().catch((error) => toast(error.message));
  </script>
</body>
</html>`;
}
