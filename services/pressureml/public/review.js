"use strict";

(() => {
  const get = id => document.getElementById(id);
  const form = get("review"), report = get("report"), consent = get("consent");
  const run = get("run"), progress = get("progress"), sources = get("sources");
  const preview = get("document"), file = get("local-file"), note = get("file-status");
  const initialNote = note.textContent, selection = get("selection-status");
  const passages = () => Array.from(sources.querySelectorAll("textarea"));
  const requests = new Set();
  const text = (tag, value, className) => {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  let revision = 0, fileVersion = 0, pdfTask;
  function invalidate() {
    revision++;
    for (const request of requests) request.abort();
    requests.clear();
    report.replaceChildren();
    report.hidden = true;
    run.disabled = false;
    progress.textContent = "";
    consent.checked = false;
  }
  form.addEventListener("input", event => {
    if (event.target === consent && consent.checked) return;
    if (event.target.closest(".local-reader")) return;
    invalidate();
  });

  function addPassage(value = "") {
    const number = passages().length + 1;
    if (number > 8) return;
    const wrap = document.createElement("div");
    const label = text("label", "Passage [" + number + "]");
    const input = document.createElement("textarea");
    label.htmlFor = input.id = "passage-" + number;
    input.rows = 3;
    input.placeholder = "Paste a short excerpt or select it from the preview.";
    input.value = value;
    // Reject long pasted text on submission instead of silently clipping evidence.
    const remove = text("button", "Remove last passage", "link remove");
    remove.type = "button";
    remove.onclick = () => {
      invalidate();
      wrap.remove();
      get("add").disabled = false;
      get("add").focus();
    };
    wrap.append(label, input, remove);
    sources.append(wrap);
    get("add").disabled = number === 8;
    return input;
  }
  get("add").onclick = () => { invalidate(); addPassage()?.focus(); };

  function closeFile() {
    fileVersion++;
    if (pdfTask) pdfTask.destroy().catch(() => {});
    pdfTask = undefined;
    file.value = preview.value = selection.textContent = get("term").value = "";
    get("preview").hidden = true;
    note.textContent = initialNote;
  }
  get("close-file").onclick = closeFile;
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    closeFile();
    const token = fileVersion;
    if (f.size > 20 * 1024 * 1024 || !/\.(pdf|txt)$/i.test(f.name)) {
      note.textContent = "Choose a PDF or TXT file up to 20 MB.";
      return;
    }
    note.textContent = "Reading locally…";
    const max = 1000000;
    let content = "", truncated = false, task;
    try {
      if (/\.txt$/i.test(f.name)) {
        content = await f.slice(0, max).text();
        truncated = f.size > max;
      } else {
        const pdf = await import("/pdf.mjs");
        const data = await f.arrayBuffer();
        if (token !== fileVersion) return;
        pdf.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";
        task = pdfTask = pdf.getDocument({ data, isEvalSupported:false, useWorkerFetch:false,
          useSystemFonts:false, disableFontFace:true, useWasm:false });
        const doc = await task.promise;
        const pages = Math.min(doc.numPages, 200);
        truncated = pages < doc.numPages;
        for (let n = 1; n <= pages; n++) {
          if (token !== fileVersion) return;
          note.textContent = "Reading page " + n + " of " + pages + " locally…";
          const page = await doc.getPage(n);
          const {items} = await page.getTextContent();
          const body = items.map(item => item.str + (item.hasEOL ? "\n" : " ")).join("").trim();
          if (body) content += "\n\n— Page " + n + " —\n" + body;
          page.cleanup();
          if (content.length >= max) { truncated = true; break; }
        }
      }
      if (token !== fileVersion) return;
      if (!content.trim()) throw new Error();
      preview.value = content.slice(0, max).trim();
      preview.setSelectionRange(0,0);
      preview.scrollTop = 0;
      get("preview").hidden = false;
      note.textContent = (truncated ? "Partial preview. Limit of 200 pages or 1 MB of text. " : "") +
        "Select only the words you want to add. Check for missed pages or table errors.";
    } catch {
      if (token === fileVersion) note.textContent = "Could not read selectable text. Try an unlocked PDF, a text file or paste the passage.";
    } finally {
      if (task && task === pdfTask) {
        pdfTask = undefined;
        task.destroy().catch(() => {});
      }
    }
  };
  get("find").onclick = () => {
    const query = get("term").value.trim();
    if (!query) { get("term").focus(); return; }
    const match = new RegExp(query.replace(/[$.*+?^{}()|[\]\\]/g, "\\$&"), "giu");
    match.lastIndex = preview.selectionEnd;
    const hit = match.exec(preview.value) || match.exec(preview.value);
    if (!hit) { selection.textContent = "No match. Try fewer words."; return; }
    preview.focus();
    preview.setSelectionRange(hit.index,hit.index + hit[0].length);
    selection.textContent = "Match selected. Extend it to include the context.";
  };
  get("term").onkeydown = event => {
    if (event.key === "Enter") {event.preventDefault(); get("find").click();}
  };
  get("select").onclick = () => {
    const chosen = preview.value.slice(preview.selectionStart, preview.selectionEnd).trim();
    if (!chosen || Array.from(chosen).length > 2000) {
      selection.textContent = "Highlight 1 to 2,000 characters in the local preview.";
      return;
    }
    const target = passages().find(node => !node.value.trim()) || addPassage();
    if (!target) { selection.textContent = "All eight passages are full."; return; }
    invalidate();
    target.value = chosen;
    selection.textContent = "Added to passage " + (passages().indexOf(target) + 1) + ".";
    target.focus();
  };

  function clearReview() {
    invalidate();
    form.reset();
    closeFile();
    sources.replaceChildren();
    addPassage();
  }
  get("clear").onclick = () => { clearReview(); get("task").focus(); };
  window.addEventListener("pagehide",clearReview);
  get("example").onclick = () => {
    if ([get("task"), get("response"), get("justification"), ...passages()].some(node=>node.value) ||
        preview.value || file.files.length) {
      if (!confirm("Replace the current review and local preview with a fictional example?")) return;
    }
    clearReview();
    get("task").value = "What happened to attendance in the 2025 school pilot and why?";
    get("response").value = 'Attendance rose from 80% to 92% in 2025 [1]. The report says "all schools improved" [2].';
    get("justification").value = "The breakfast programme caused the increase in every school [1].";
    passages()[0].value = "Attendance rose from 80% to 92% in 2025. The pilot covered three schools.";
    addPassage("Two of the three schools improved. The study did not establish a cause.");
    progress.textContent = "Fictional example loaded. Check the quotation and the claim about cause.";
    form.scrollIntoView();
  };

  async function call(name, args) {
    const request = new AbortController();
    requests.add(request);
    const timer = setTimeout(() => request.abort(), 60000);
    try {
      const response = await fetch("/v1/verify", {
        method:"POST", credentials:"omit", redirect:"error", cache:"no-store", signal:request.signal,
        headers:{"Content-Type":"application/json"}, body:JSON.stringify({name, arguments:args})
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error();
      return data;
    } finally {
      requests.delete(request);
      clearTimeout(timer);
    }
  }

  function details(container, heading, words) {
    const item = document.createElement("details");
    item.append(text("summary",heading), text("p",words,"excerpt"));
    container.append(item);
  }
  function hasAssessment(data) {
    return Boolean(data?.candidate && Array.isArray(data.evidence));
  }
  function showAssessment(output, data, excerpts) {
    const comparison = document.createElement("div");
    if (data.candidate === "contradict" || data.candidate === "defer") {
      comparison.className = "issue";
      comparison.dataset.tone = data.candidate === "contradict" ? "hold" : "review";
    }
    comparison.append(text("strong","Source comparison · " + data.candidate), text("p",data.reason));
    output.replaceChildren(comparison);
    for (const evidence of data.evidence) {
      const i = /^P([1-8])$/.exec(evidence.locator)?.[1];
      if (i && excerpts[i-1]) details(output,"[" + i + "] " + evidence.stance,excerpts[i-1]);
    }
    if (data.limit) output.append(text("p",data.limit,"note"));
  }
  function deeper(card, raw, excerpts, onChecked) {
    const claim = raw.replace(/\[\s*[Pp]?\d+(?:\s*,\s*[Pp]?\d+)*\s*\]/g," ")
      .replace(/\s+/g," ").replace(/\s+([.,;!?])/g,"$1").trim();
    if (!claim || !excerpts.length) return;
    if (Array.from(claim).length > 450) {
      card.append(text("p","For a deeper check, split this statement into claims up to 450 characters.","note"));
      return;
    }
    const button = text("button", "Assess this claim against all passages →", "link");
    button.type = "button";
    const output = document.createElement("div");
    output.setAttribute("role","status");
    card.append(button,output);
    button.onclick = async () => {
      if (!consent.checked || !card.isConnected) return;
      const token = revision;
      button.disabled = true;
      output.textContent = "Reading the evidence…";
      try {
        const data = await call("assess_claim", {claim,excerpts});
        if (token !== revision) return;
        if (!hasAssessment(data)) throw new Error();
        showAssessment(output,data,excerpts);
        button.remove();
        onChecked();
      } catch {
        if (token === revision) output.textContent = "The reader could not complete this check. Retry later or inspect the passages manually.";
      } finally { button.disabled = false; }
    };
  }
  function display(data, args) {
    const {summary:s, findings, claims} = data;
    if (!s || !Array.isArray(claims) || !Array.isArray(findings)) throw new Error();
    const span = (str, range) => Array.from(str).slice(range.start,range.end).join("");
    const issue = (container, f) => {
      const entry = text("div","","issue");
      entry.dataset.tone = f.severity;
      entry.append(text("strong",f.message), text("p",f.action));
      container.append(entry);
    };
    report.replaceChildren(text("p","Review findings · Human decision required","label"),
      text("h2",s.claim_count + " statements · " + s.hold_count + " on hold"),
      text("p",data.limit,"note"));
    const total = claims.length + (s.omitted_count || 0);
    let checked = claims.filter(row => hasAssessment(row.assessment)).length;
    const coverage = document.createElement("p");
    function showCoverage() {
      const partial = checked < total;
      coverage.className = partial ? "issue" : "note";
      coverage.textContent = (partial ? "Limited coverage. " : "") + "Deeper checks completed for " +
        checked + " of " + total + " statements. Source support alone cannot approve an answer.";
    }
    showCoverage();
    report.append(coverage);
    if (s.omitted_count || s.findings_truncated) report.append(text("p",
      "Partial review. " + s.omitted_count + " statements skipped. Showing " + findings.length +
      " of " + s.finding_count + " findings. Review smaller sections.","issue"));
    findings.filter(f => !f.claim_id).forEach(f => issue(report,f));
    for (const row of claims) {
      const card = document.createElement("article");
      const raw = span(args[row.section],row);
      const status = row.status === "hold" ? "Hold" : row.status === "wording_match" ? "Wording match only" : "Needs review";
      card.append(text("p",row.id + " · " + row.section + " · " + status, "label"), text("h3",raw));
      findings.filter(f => f.claim_id === row.id).forEach(f => issue(card,f));
      const range = row.evidence_span;
      if (range && args.sources[range.source-1]) {
        card.append(text("p","Closest cited sentence [" + range.source + "]","note"),
          text("p",span(args.sources[range.source-1],range),"excerpt"));
      }
      const related = new Map();
      for (const [kind,ids] of [["Cited",row.citations],["Quote found",row.quote_candidates],
                                ["Possible conflict",row.conflicts],["Related",row.candidates]]) {
        for (const i of ids || []) {
          if (!related.has(i)) related.set(i,[]);
          related.get(i).push(kind);
        }
      }
      for (const [i,labels] of related) {
        const title = "[" + i + "] " + labels.join(" · ");
        if (args.sources[i-1]) details(card,title,args.sources[i-1]);
        else card.append(text("p",title + " · Passage missing","note"));
      }
      if (hasAssessment(row.assessment)) {
        const comparison = document.createElement("div");
        showAssessment(comparison,row.assessment,args.sources);
        card.append(comparison);
      } else {
        deeper(card,raw,args.sources,() => { checked++; showCoverage(); });
      }
      report.append(card);
    }
    report.hidden = false;
    report.focus();
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (!consent.checked || run.disabled) return;
    const inputs = passages();
    while (inputs.length && !inputs.at(-1).value.trim()) inputs.pop();
    for (const [id, limit] of [["task",1000],["response",8000],["justification",2000]]) {
      if (Array.from(get(id).value).length > limit) {
        progress.textContent = "Shorten the highlighted field to " + limit + " characters or fewer. Nothing has been submitted.";
        get(id).focus();
        return;
      }
    }
    for (const input of [get("task"),get("response"), ...inputs]) {
      if (!input.value.trim() || (inputs.includes(input) && Array.from(input.value).length > 2000)) {
        progress.textContent = "Fill the question and answer. Keep each passage within 2,000 characters and leave no gaps in numbering.";
        input.focus();
        return;
      }
    }
    const args = {task:get("task").value, response:get("response").value,
      justification:get("justification").value, sources:inputs.map(input=>input.value)};
    const token = ++revision;
    run.disabled = true;
    report.hidden = true;
    report.replaceChildren();
    progress.textContent = "Checking submitted text…";
    try {
      const data = await call("audit_response",args);
      if (token !== revision) return;
      display(data,args);
      progress.textContent = "Review complete. Compare findings against the original sources.";
    } catch {
      if (token === revision) progress.textContent = "No review returned. Check your connection and text limits, or retry later.";
    } finally { if (token === revision) run.disabled = false; }
  };
  clearReview();
  get("example").disabled = false;
})();
