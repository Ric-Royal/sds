"use strict";

const byId = id => document.getElementById(id);
const form = byId("calculator");
const submit = byId("submit");
const fields = ["before", "after", "reported"].map(byId);
const endpoint = byId("endpoint");
const result = byId("result");
const unit = () => form.elements.namedItem("unit").value;
let active;

function refresh() {
  active?.abort();
  active = undefined;
  submit.disabled = false;
  submit.textContent = "Check change";
  result.hidden = true;
  const points = unit() === "percentage_points";
  byId("suffix").textContent = points ? "pp" : "%";
  document.querySelectorAll(".rate").forEach(label => { label.hidden = !points; });
  fields.forEach(field => field.setCustomValidity(""));
}

function show(tone, message, reason) {
  result.dataset.tone = tone;
  byId("verdict").textContent = message;
  byId("explanation").textContent = reason;
  result.hidden = false;
}

form.addEventListener("input", refresh);
form.addEventListener("reset", () => requestAnimationFrame(refresh));
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (active) return;
  const args = { unit: unit() };
  for (const field of fields) {
    const value = field.value.trim();
    if (!/^-?[0-9]{1,18}(?:\.[0-9]{1,8})?$/.test(value)) {
      field.setCustomValidity("Use up to 18 whole digits and 8 decimal places. Leave out commas and % signs.");
      field.reportValidity();
      return;
    }
    args[field.id] = value;
  }

  const request = new AbortController();
  active = request;
  submit.disabled = true;
  submit.textContent = "Checking…";
  result.hidden = true;
  const timer = setTimeout(() => request.abort(), 12000);
  try {
    const response = await fetch("/v1/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "check_change", arguments: args }),
      signal: request.signal,
      credentials: "omit",
      redirect: "error",
    });
    const data = await response.json();
    if (active !== request) return;
    if (!response.ok || data.error) {
      show("error", "Check unavailable", data.error || "Try again later.");
    } else if (data.status === "undefined") {
      show("review", "Relative change unavailable", data.reason);
    } else if (["match", "revise"].includes(data.status) && typeof data.expected === "string" && data.unit === args.unit) {
      const label = args.unit === "percent" ? "%" :
        /^-?1(?:\.0+)?$/.test(data.expected) ? " percentage point" : " percentage points";
      const matches = data.status === "match";
      show(matches ? "match" : "review",
        (matches ? "Matches your report · " : "Revise the figure · ") + data.expected + label,
        data.reason);
    } else {
      throw new Error("Unexpected response");
    }
  } catch {
    if (active === request) show("error", "Check unavailable", "No result received. Check your connection and try again.");
  } finally {
    clearTimeout(timer);
    if (active === request) {
      active = undefined;
      submit.disabled = false;
      submit.textContent = "Check change";
    }
  }
});

byId("inputs").disabled = false;
refresh();
endpoint.value = new URL("/mcp", location.origin).href;
const testMcp = byId("test-mcp");
testMcp.disabled = false;
testMcp.addEventListener("click", async () => {
  const status = byId("test-status");
  status.textContent = "Connecting to the MCP server…";
  testMcp.disabled = true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  const version = "2025-06-18";
  async function rpc(id, method, params) {
    const response = await fetch("/mcp", {
      method: "POST", credentials: "omit", redirect: "error", signal: controller.signal,
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream",
        ...(id === 1 ? {} : { "MCP-Protocol-Version": version }) },
      body: JSON.stringify({jsonrpc: "2.0", id, method, params}),
    });
    if (id === undefined && response.status === 202) return;
    const data = await response.json();
    if (!response.ok || data.id !== id || !data.result || data.result.isError) throw new Error();
    return data.result;
  }
  try {
    const hello = await rpc(1, "initialize", { protocolVersion: version, capabilities: {},
      clientInfo: { name: "pressureml-browser-test", version: "1.0.0" } });
    if (hello.protocolVersion !== version) throw new Error();
    await rpc(undefined, "notifications/initialized", {});
    const catalog = await rpc(2, "tools/list", {});
    if (!["check_quote", "check_change", "audit_response", "assess_claim"].every(name => catalog.tools.some(t => t.name === name))) throw new Error();
    const a = await rpc(3, "tools/call", {name:"check_quote", arguments:{
      quote:"rose by 25%", excerpts:["No change.", "Summary\nThe rate rose by 25%."], citation:1 }});
    const b = await rpc(4, "tools/call", {name:"check_change", arguments:{
      before:"20", after:"25", reported:"5", unit:"percent" }});
    if (a.structuredContent.quote_status !== "wrong_passage" ||
        a.structuredContent.matching_positions.join() !== "2" ||
        b.structuredContent.status !== "revise" || b.structuredContent.expected !== "25") throw new Error();
    status.textContent = "Both MCP examples passed. The quote was in passage 2 instead of 1. The relative increase was 25% instead of 5%.";
  } catch {
    status.textContent = "The connection test did not complete. Try again later.";
  } finally {
    clearTimeout(timer);
    testMcp.disabled = false;
  }
});
endpoint.addEventListener("click", () => endpoint.select());
byId("copy").disabled = false;
byId("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(endpoint.value);
    byId("copy-status").textContent = "MCP URL copied.";
  } catch {
    endpoint.focus();
    endpoint.select();
    byId("copy-status").textContent = "URL selected. Use your device’s Copy command.";
  }
});
