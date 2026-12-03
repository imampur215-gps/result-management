// ============================================
// ধারাবাহিক মূল্যায়ন ট্যাব
// চারটি ক্ষেত্রের নম্বর এখানে এন্ট্রি হয়; মোট নম্বর স্বয়ংক্রিয়ভাবে
// রেজাল্ট এন্ট্রির "ধারাবাহিক" ঘরে (data.results) যুক্ত হয়।
// ডেটা: data.cas (ধারাবাহিক-১) ও data.cas2 (ধারাবাহিক-২)[শিক্ষার্থীর আইডি][বিষয়][প্রান্তিক ০–২] = [ক্ষেত্র১..৪]
// রেজাল্টের ধারাবাহিক = দুটি মোটের গড়
// (ব্যাকআপ/ইমপোর্টে data এর সাথেই যায়)
// ============================================
(function () {
  'use strict';

  const FIELD_LABELS = ['পাঠ্যপুস্তকের কাজ', 'শ্রেণিকাজে সক্রিয়তা', 'ভাষাদক্ষতা / বোধগম্যতা', 'ক্লাস টেস্ট'];
  const TERM_LABELS = ['১ম প্রান্তিক', '২য় প্রান্তিক', '৩য় প্রান্তিক (চূড়ান্ত)'];
  const SENIOR_LABEL = { math: 'প্রাথমিক গণিত', religion: 'ধর্ম ও নৈতিক শিক্ষা' };
  const ASM_LABELS = ['ধারাবাহিক মূল্যায়ন-১', 'ধারাবাহিক মূল্যায়ন-২'];
  const STORE = ['cas', 'cas2'];
  const UI_KEY = 'irmps_cas_ui_v1';

  const ui = { cls: 1, subject: 'english', term: 0, asm: 0, search: '', ready: false };

  const $ = id => document.getElementById(id);
  const bn = n => (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) ? '—' : bnDigits(String(Math.round(Number(n) * 10) / 10));
  const cellStr = v => (v === null || v === undefined) ? '' : bn(v);
  const toEn = s => String(s).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const parseCell = str => { const s = toEn(str).replace(/\s/g, ''); if (s === '' || s === '.') return null; const n = parseFloat(s); return Number.isNaN(n) ? null : n; };

  /* ---------- শ্রেণি অনুযায়ী কাঠামো ---------- */
  const fieldMax = cls => cls <= 2 ? [20, 5, 5, 20] : [10, 5, 5, 10];
  const contMax = cls => fieldMax(cls).reduce((a, b) => a + b, 0);       // ৫০ / ৩০ (রেজাল্ট এন্ট্রির ধারাবাহিক পূর্ণমানের সমান)
  const subjectsOf = cls => getCompulsorySubjects(cls);
  function subjName(cls, sub) { return cls >= 3 && SENIOR_LABEL[sub.id] ? SENIOR_LABEL[sub.id] : sub.name; }
  const studentsOf = cls => data.students.filter(s => s.class == cls && isActiveStudent(s)).sort((a, b) => a.roll - b.roll);

  /* ---------- ডেটা ---------- */
  function ensureCas(a) { const k = STORE[a || 0]; if (!data[k] || typeof data[k] !== 'object') data[k] = {}; return data[k]; }
  function getTerm(stuId, subId, ti, a) {
    const st = data[STORE[a || 0]];
    const c = st && st[stuId] && st[stuId][subId];
    return (c && c[ti]) ? c[ti] : [null, null, null, null];
  }
  function setField(stuId, subId, ti, idx, val, a) {
    const cas = ensureCas(a);
    if (!cas[stuId]) cas[stuId] = {};
    if (!cas[stuId][subId]) cas[stuId][subId] = [[null, null, null, null], [null, null, null, null], [null, null, null, null]];
    cas[stuId][subId][ti][idx] = val;
  }
  /** অনুপস্থিতি: data.casAbs[শিক্ষার্থী][বিষয়][প্রান্তিক] = [ধারাবাহিক-১, ধারাবাহিক-২] */
  function isAbs(stuId, subId, ti, a) {
    const x = data.casAbs && data.casAbs[stuId] && data.casAbs[stuId][subId] && data.casAbs[stuId][subId][ti];
    return !!(x && x[a || 0]);
  }
  function setAbs(stuId, subId, ti, a, on) {
    if (!data.casAbs || typeof data.casAbs !== 'object') data.casAbs = {};
    const c = data.casAbs;
    if (!c[stuId]) c[stuId] = {}; if (!c[stuId][subId]) c[stuId][subId] = [[false, false], [false, false], [false, false]];
    c[stuId][subId][ti][a] = !!on;
    if (!c[stuId][subId].some(p => p[0] || p[1])) { delete c[stuId][subId]; if (!Object.keys(c[stuId]).length) delete c[stuId]; }
  }
  function totalOf(t) { let s = 0, any = false; t.forEach(v => { if (v !== null && v !== undefined) { s += Number(v); any = true; } }); return any ? s : null; }
  /** দুটি ধারাবাহিকের মোট ও গড় (একটি থাকলে সেটিই; দুটি থাকলে গড়) */
  function combo(stuId, subId, ti) {
    const a1 = isAbs(stuId, subId, ti, 0), a2 = isAbs(stuId, subId, ti, 1);
    const t1 = a1 ? null : totalOf(getTerm(stuId, subId, ti, 0)), t2 = a2 ? null : totalOf(getTerm(stuId, subId, ti, 1));
    let avg = null;
    if (t1 !== null && t2 !== null) avg = Math.round(((t1 + t2) / 2) * 100) / 100;
    else if (t1 !== null) avg = t1; else if (t2 !== null) avg = t2;
    return { t1, t2, avg, absAll: avg === null && (a1 || a2) };
  }
  function overMax(cls, t) { const m = fieldMax(cls); return t.some((v, i) => v !== null && v !== undefined && v > m[i]); }

  /** এক্সেল থেকে আনা প্রাথমিক নম্বর — যে শিক্ষার্থীর কোনো ডেটা নেই শুধু তাদের জন্য (class+roll মিলিয়ে) */
  function seedFromBase() {
    const cas = ensureCas(); let seeded = 0;
    data.students.forEach(s => {
      if (cas[s.id]) return;
      const byCls = CAS_BASE[s.class]; if (!byCls) return;
      let got = false; const rec = {};
      Object.keys(byCls).forEach(subId => {
        const t = byCls[subId][s.roll];
        if (t) { rec[subId] = JSON.parse(JSON.stringify(t)); got = true; }
      });
      if (got) { cas[s.id] = rec; seeded++; }
    });
    return seeded;
  }

  /* ---------- রেজাল্ট এন্ট্রির সাথে সিঙ্ক ---------- */
  function resultEntry(stuId, subId, ti) {
    const r = data.results[`${stuId}_${ti + 1}`];
    return r ? r[subId] : undefined;
  }
  /** একটি ঘরের মোট রেজাল্টে লেখে। overwrite=false হলে ফাঁকা ঘরেই বসায়। ফেরত: true = লেখা হয়েছে */
  function syncOne(stu, subId, ti, overwrite) {
    const cmb = combo(stu.id, subId, ti), total = cmb.avg;
    const key = `${stu.id}_${ti + 1}`;
    let ent = resultEntry(stu.id, subId, ti);
    if (total === null && cmb.absAll) {        // ধারাবাহিক ট্যাবে অনুপস্থিত → সামষ্টিক পেইজের ধারাবাহিকেও অনুপস্থিত
      if (!overwrite && ent && (ent.continuousAbsent || (ent.continuous !== null && ent.continuous !== undefined && ent.continuous !== ''))) return false;
      if (!data.results[key]) data.results[key] = {};
      if (!ent) ent = data.results[key][subId] = { continuous: null, summative: null };
      ent.continuous = null; ent.continuousAbsent = true; ent.continuousSrc = 'cas';
      if (ent.summative === undefined) ent.summative = null;
      return true;
    }
    if (total === null) {
      // ক্যাস থেকে বসানো মান ছিল, এখন সব ফাঁকা — সেটি সরিয়ে দিই (হাতে দেওয়া মানে হাত দিই না)
      if (overwrite && ent && ent.continuousSrc === 'cas') {
        ent.continuous = null; delete ent.continuousSrc; delete ent.continuousAbsent;
        if (ent.summative == null && !ent.summativeAbsent && !ent.continuousAbsent) delete data.results[key][subId];
        return true;
      }
      return false;
    }
    if (overMax(stu.class, getTerm(stu.id, subId, ti, 0)) || overMax(stu.class, getTerm(stu.id, subId, ti, 1))) return false;   // সর্বোচ্চের বেশি নম্বর থাকলে সিঙ্ক হয় না
    if (!overwrite && ent && (ent.continuousAbsent || (ent.continuous !== null && ent.continuous !== undefined && ent.continuous !== ''))) return false;
    if (!data.results[key]) data.results[key] = {};
    if (!ent) ent = data.results[key][subId] = { continuous: null, summative: null };
    ent.continuous = total; ent.continuousSrc = 'cas'; delete ent.continuousAbsent;
    if (ent.summative === undefined) ent.summative = null;
    return true;
  }
  function syncAll(overwrite) {
    let n = 0;
    data.students.forEach(stu => {
      const rec = (data.cas && data.cas[stu.id]) || (data.cas2 && data.cas2[stu.id]) || (data.casAbs && data.casAbs[stu.id]); if (!rec) return;
      subjectsOf(stu.class).forEach(sub => { for (let ti = 0; ti < 3; ti++) if (syncOne(stu, sub.id, ti, overwrite)) n++; });
    });
    return n;
  }
  /** এই দৃশ্যে (শ্রেণি/বিষয়/প্রান্তিক) ক্যাসের মোট ≠ রেজাল্টের ধারাবাহিক — কয়টি */
  function mismatches() {
    let diff = 0, err = 0;
    studentsOf(ui.cls).forEach(stu => {
      const cmb = combo(stu.id, ui.subject, ui.term), total = cmb.avg;
      if (total === null && cmb.absAll) { const ea = resultEntry(stu.id, ui.subject, ui.term); if (!(ea && ea.continuousAbsent)) diff++; return; }
      if (total === null) return;
      if (overMax(stu.class, getTerm(stu.id, ui.subject, ui.term, 0)) || overMax(stu.class, getTerm(stu.id, ui.subject, ui.term, 1))) { err++; return; }
      const e = resultEntry(stu.id, ui.subject, ui.term);
      const rc = e && !e.continuousAbsent && e.continuous !== '' && e.continuous != null ? Number(e.continuous) : null;
      if (rc !== total) diff++;
    });
    return { diff, err };
  }

  let saveTimer = null;
  function persistSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveData(); }, 250); }

  /* ---------- UI ---------- */
  function loadUi() {
    try { const u = JSON.parse(localStorage.getItem(UI_KEY) || 'null'); if (u) { ui.cls = u.cls || 1; ui.subject = u.subject || 'english'; ui.term = u.term >= 0 && u.term < 3 ? u.term : 0; ui.asm = u.asm === 1 ? 1 : 0; } } catch (e) { }
  }
  function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify({ cls: ui.cls, subject: ui.subject, term: ui.term, asm: ui.asm })); } catch (e) { } }

  function buildShell() {
    const root = $('page-cas'); if (!root || root.dataset.built) return;
    root.dataset.built = '1';
    root.innerHTML = `
      <div class="cas-chips" id="casClasses"></div>
      <div class="cas-chips" id="casSubjects"></div>
      <div class="cas-terms" id="casTerms"></div>
      <div class="cas-terms cas-asms" id="casAsms"></div>
      <div class="cas-bar">
        <input type="text" id="casSearch" class="form-input cas-search" placeholder="🔎 নাম বা রোল দিয়ে খুঁজুন" autocomplete="off">
        <button class="btn btn-secondary btn-sm" id="casPdfSubj">⬇ এই বিষয়ের PDF</button>
        <button class="btn btn-secondary btn-sm" id="casPdfAll">⬇ সব বিষয়ের PDF</button>
      </div>
      <div class="cas-meta"><span id="casMetaL"></span><span id="casMetaR"></span></div>
      <div class="cas-scheme" id="casScheme"></div>
      <div class="cas-sync" id="casSync"></div>
      <div class="cas-wrap" id="casWrap"></div>
      <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">
        <button class="btn btn-primary btn-sm" id="casSyncAll">🔄 সব ঘর রেজাল্ট এন্ট্রিতে আবার সিঙ্ক করুন</button>
        <small style="opacity:.75">প্রতিটি ঘর বদলালে মোট নিজে থেকেই রেজাল্ট এন্ট্রির ধারাবাহিকে যুক্ত হয়।</small>
      </div>`;

    $('casClasses').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; ui.cls = +b.dataset.c; ui.search = ''; $('casSearch').value = ''; fixSubject(); saveUi(); renderAll(); });
    $('casSubjects').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; ui.subject = b.dataset.s; saveUi(); renderSubjects(); renderGrid(); });
    $('casTerms').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; ui.term = +b.dataset.t; saveUi(); renderTerms(); renderGrid(); });
    $('casAsms').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; ui.asm = +b.dataset.a; saveUi(); renderAsms(); renderGrid(); });
    $('casSearch').addEventListener('input', e => { ui.search = e.target.value; renderGrid(); });
    $('casPdfSubj').addEventListener('click', () => printPdf(false));
    $('casPdfAll').addEventListener('click', () => printPdf(true));
    $('casSyncAll').addEventListener('click', () => {
      if (!confirm('ধারাবাহিক মূল্যায়ন ট্যাবের সব মোট নম্বর রেজাল্ট এন্ট্রির "ধারাবাহিক" ঘরে বসানো হবে।\nসেখানে হাতে দেওয়া আলাদা মান থাকলে তা বদলে যাবে। চালিয়ে যাবেন?')) return;
      const n = syncAll(true); saveData(); renderGrid();
      showToast(`${bnDigits(n)}টি ঘর রেজাল্ট এন্ট্রিতে সিঙ্ক হয়েছে`, 'success');
    });
    setupGrid();
  }

  function fixSubject() {
    const ids = subjectsOf(ui.cls).map(s => s.id);
    if (ids.indexOf(ui.subject) < 0) ui.subject = ids.indexOf('english') >= 0 ? 'english' : ids[0];
  }
  function renderClasses() {
    $('casClasses').innerHTML = [1, 2, 3, 4, 5].map(c => `<button class="cas-chip${c === ui.cls ? ' on' : ''}" data-c="${c}">${CLASS_NAMES[c]}</button>`).join('');
  }
  function renderSubjects() {
    $('casSubjects').innerHTML = subjectsOf(ui.cls).map(s => `<button class="cas-chip cas-subj${s.id === ui.subject ? ' on' : ''}" data-s="${s.id}">${esc(subjName(ui.cls, s))}</button>`).join('');
    const a = $('casSubjects').querySelector('.on'); if (a && a.scrollIntoView) { try { a.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { } }
  }
  function renderTerms() {
    $('casTerms').innerHTML = TERM_LABELS.map((n, i) => `<button class="cas-term${i === ui.term ? ' on' : ''}" data-t="${i}">${n}</button>`).join('');
    const tl = TERM_LABELS[ui.term].replace(' (চূড়ান্ত)', '');
    if ($('casPdfSubj')) $('casPdfSubj').textContent = `⬇ ${tl} · এই বিষয়ের PDF`;
    if ($('casPdfAll')) $('casPdfAll').textContent = `⬇ ${tl} · সব বিষয়ের PDF`;
  }
  function renderAsms() {
    $('casAsms').innerHTML = ASM_LABELS.map((n, i) => `<button class="cas-term${i === ui.asm ? ' on' : ''}" data-a="${i}">${n}</button>`).join('');
  }
  function subjLabel() { const s = subjectsOf(ui.cls).find(x => x.id === ui.subject); return s ? subjName(ui.cls, s) : ''; }

  function rowHtml(stu, r) {
    const t = getTerm(stu.id, ui.subject, ui.term, ui.asm), m = fieldMax(ui.cls), total = totalOf(t), bad = overMax(ui.cls, t);
    const ab = isAbs(stu.id, ui.subject, ui.term, ui.asm), cm = combo(stu.id, ui.subject, ui.term);
    let h = `<tr data-id="${stu.id}" class="${ab ? 'abrow' : ''}"><td class="cas-c-roll">${bn(stu.roll)}</td><td class="cas-c-name"><button class="cas-name" title="${esc(stu.name)}">${esc(stu.name)}</button></td>`;
    for (let i = 0; i < 4; i++) {
      const v = t[i], isBad = !ab && v !== null && v !== undefined && v > m[i];
      h += `<td class="cas-in${isBad ? ' bad' : ''}${ab ? ' abs' : ''}"><input class="cas-cell" type="text" inputmode="decimal" autocomplete="off" data-r="${r}" data-c="${i}" value="${ab ? '' : cellStr(v)}" ${ab ? 'disabled' : ''} ${ab && i === 0 ? 'placeholder="অনু."' : ''} aria-label="${esc(stu.name)} — ${FIELD_LABELS[i]}"></td>`;
    }
    h += `<td class="cas-tot${bad ? ' err' : ''}">${ab ? '—' : (total === null ? '' : bn(total))}</td><td class="cas-abs"><span class="cas-sel${ab ? ' off' : ''}">${ab ? 'অনুপস্থিত' : 'উপস্থিত'} <i>▾</i></span></td><td class="cas-avg">${cm.absAll ? 'অনু.' : bn(cm.avg)}</td></tr>`;
    return h;
  }
  function renderGrid() {
    const wrap = $('casWrap');
    const all = studentsOf(ui.cls);
    if (!all.length) {
      wrap.innerHTML = `<div class="cas-empty">${CLASS_NAMES[ui.cls]}-এ কোনো সক্রিয় শিক্ষার্থী নেই।<br>আগে "শিক্ষার্থী" ট্যাব থেকে শিক্ষার্থী যোগ করুন।</div>`;
      renderMeta(0, 0); $('casSync').style.display = 'none'; return;
    }
    let list = all; const q = ui.search.trim();
    if (q) { const qe = toEn(q); list = all.filter(s => s.name.indexOf(q) >= 0 || String(s.roll).indexOf(qe) >= 0); }
    if (!list.length) { wrap.innerHTML = '<div class="cas-empty">কোনো শিক্ষার্থী পাওয়া যায়নি</div>'; updateFooterAndMeta(); return; }
    const m = fieldMax(ui.cls);
    let h = '<table class="cas-xl" id="casGrid"><thead><tr><th class="cas-c-roll">রোল</th><th class="cas-c-name">নাম</th>';
    FIELD_LABELS.forEach((l, i) => { h += `<th>${l}<small>(${bn(m[i])})</small></th>`; });
    h += `<th>ধারাবাহিক-${bn(ui.asm + 1)}<br>মোট<small>(${bn(contMax(ui.cls))})</small></th><th>অনুপস্থিতি<small>ধারাবাহিক-${bn(ui.asm + 1)}</small></th><th>দুটির গড়<small>→ সামষ্টিক</small></th></tr></thead><tbody>`;
    list.forEach((s, r) => { h += rowHtml(s, r); });
    h += '</tbody><tfoot><tr><td class="cas-c-roll cas-c-foot" colspan="2">গড় (নম্বর দেওয়া শিক্ষার্থীদের)</td>';
    for (let i = 0; i < 4; i++) h += `<td data-f="${i}"></td>`;
    h += '<td data-f="tot"></td><td></td><td data-f="avg"></td></tr></tfoot></table>';
    wrap.innerHTML = h;
    updateFooterAndMeta();
  }
  function updateFooterAndMeta() {
    const all = studentsOf(ui.cls), sums = [0, 0, 0, 0], cnt = [0, 0, 0, 0]; let ts = 0, tc = 0, as = 0, ac = 0;
    all.forEach(s => {
      const av = combo(s.id, ui.subject, ui.term).avg; if (av !== null) { as += av; ac++; }
      if (isAbs(s.id, ui.subject, ui.term, ui.asm)) return;
      const t = getTerm(s.id, ui.subject, ui.term, ui.asm);
      t.forEach((v, i) => { if (v !== null && v !== undefined) { sums[i] += Number(v); cnt[i]++; } });
      const tot = totalOf(t); if (tot !== null) { ts += tot; tc++; }
    });
    const set = (f, s, n) => { const el = document.querySelector('#casGrid [data-f="' + f + '"]'); if (el) el.textContent = n ? bn(s / n) : ''; };
    for (let i = 0; i < 4; i++) set(i, sums[i], cnt[i]);
    set('tot', ts, tc); set('avg', as, ac);
    renderMeta(tc, all.length);
    const mm = mismatches(), el = $('casSync');
    el.style.display = '';
    if (mm.err) { el.className = 'cas-sync warn'; el.textContent = `⚠ ${bnDigits(mm.err)} জনের কোনো ঘরে নম্বর সর্বোচ্চের বেশি (লাল ঘর) — ঠিক না করা পর্যন্ত রেজাল্ট এন্ট্রিতে সিঙ্ক হবে না।` + (mm.diff ? ` অন্য ${bnDigits(mm.diff)} জনের মান রেজাল্ট এন্ট্রির সাথে আলাদা।` : ''); }
    else if (mm.diff) { el.className = 'cas-sync warn'; el.textContent = `⚠ ${bnDigits(mm.diff)} জনের মোট রেজাল্ট এন্ট্রির ধারাবাহিক ঘরের সাথে মেলে না (সেখানে হাতে অন্য মান দেওয়া থাকতে পারে)। নিচের "আবার সিঙ্ক" বাটনে চাপলে মিলে যাবে।`; }
    else { el.className = 'cas-sync'; el.textContent = '✓ এই তালিকার সব মোট নম্বর রেজাল্ট এন্ট্রির ধারাবাহিক ঘরের সাথে মিলে আছে।'; }
  }
  function renderMeta(done, total) {
    $('casMetaL').innerHTML = `<b>${CLASS_NAMES[ui.cls]}</b> — ${esc(subjLabel())} · ${TERM_LABELS[ui.term]}`;
    $('casMetaR').textContent = `নম্বর দেওয়া হয়েছে: ${bnDigits(done)}/${bnDigits(total)} জন`;
    $('casScheme').textContent = `প্রতিটি ধারাবাহিক মূল্যায়ন মোট ${bnDigits(contMax(ui.cls))} (${fieldMax(ui.cls).map(bnDigits).join('+')}); দুটির গড় সামষ্টিক মূল্যায়নের "ধারাবাহিক" ঘরে যায়`;
  }
  function renderAll() { renderClasses(); renderSubjects(); renderTerms(); renderAsms(); renderGrid(); }

  /* ---------- গ্রিডের ইভেন্ট (এক্সেলের মতো) ---------- */
  function focusCell(r, c) { const el = document.querySelector('#casGrid input.cas-cell[data-r="' + r + '"][data-c="' + c + '"]'); if (el) { el.focus(); return true; } return false; }
  function stuOf(tr) { return data.students.find(s => s.id === tr.dataset.id); }
  function refreshRow(tr) {
    const stu = stuOf(tr); if (!stu) return;
    const t = getTerm(stu.id, ui.subject, ui.term, ui.asm), ab = isAbs(stu.id, ui.subject, ui.term, ui.asm), tot = totalOf(t), cell = tr.querySelector('.cas-tot'), cm = combo(stu.id, ui.subject, ui.term);
    cell.textContent = ab ? '—' : (tot === null ? '' : bn(tot)); cell.classList.toggle('err', !ab && overMax(ui.cls, t));
    tr.classList.toggle('abrow', ab);
    tr.querySelectorAll('td.cas-in').forEach((td, i) => { td.classList.toggle('abs', ab); if (ab) td.classList.remove('bad'); const inp = td.querySelector('input'); inp.disabled = ab; inp.placeholder = ab && i === 0 ? 'অনু.' : ''; if (ab) inp.value = ''; else inp.value = cellStr(t[i]); });
    const sel = tr.querySelector('.cas-sel'); if (sel) { sel.className = 'cas-sel' + (ab ? ' off' : ''); sel.innerHTML = (ab ? 'অনুপস্থিত' : 'উপস্থিত') + ' <i>▾</i>'; }
    const ac = tr.querySelector('.cas-avg'); if (ac) ac.textContent = cm.absAll ? 'অনু.' : bn(cm.avg);
  }
  function setupGrid() {
    const wrap = $('casWrap');
    wrap.addEventListener('click', e => {
      const sel = e.target.closest('.cas-sel'); if (!sel || !window.samPick) return;
      const tr = sel.closest('tr'), stu = stuOf(tr); if (!stu) return;
      const cur = isAbs(stu.id, ui.subject, ui.term, ui.asm) ? 'a' : 'p';
      window.samPick(sel, `${ASM_LABELS[ui.asm]} — ${stu.name}`, [{ v: 'p', label: 'উপস্থিত', cls: 'g' }, { v: 'a', label: 'অনুপস্থিত', cls: 'l' }], cur, v => {
        setAbs(stu.id, ui.subject, ui.term, ui.asm, v === 'a');
        syncOne(stu, ui.subject, ui.term, true);
        refreshRow(tr); updateFooterAndMeta(); persistSoon();
      });
    });
    wrap.addEventListener('input', e => {
      const el = e.target; if (!el.classList || !el.classList.contains('cas-cell')) return;
      const cleaned = el.value.replace(/[^0-9০-৯.]/g, ''); if (cleaned !== el.value) el.value = cleaned;
      const tr = el.closest('tr'), stu = stuOf(tr), idx = +el.dataset.c, v = parseCell(el.value);
      setField(stu.id, ui.subject, ui.term, idx, v, ui.asm);
      el.parentNode.classList.toggle('bad', v !== null && v > fieldMax(ui.cls)[idx]);
      el.dataset.dirty = '1';
      syncOne(stu, ui.subject, ui.term, true);
      refreshRow(tr); updateFooterAndMeta(); persistSoon();
    });
    wrap.addEventListener('focusin', e => {
      const el = e.target; if (!el.classList || !el.classList.contains('cas-cell')) return;
      try { el.select(); } catch (x) { }
      setTimeout(() => { if (document.activeElement === el && !el.dataset.dirty) { try { el.select(); } catch (x) { } } }, 0);
    });
    wrap.addEventListener('focusout', e => {
      const el = e.target; if (!el.classList || !el.classList.contains('cas-cell') || !el.dataset.dirty) return;
      delete el.dataset.dirty;
      const tr = el.closest('tr'), stu = stuOf(tr), idx = +el.dataset.c, max = fieldMax(ui.cls)[idx];
      let v = parseCell(el.value);
      if (v !== null && v > max) { v = max; setField(stu.id, ui.subject, ui.term, idx, v, ui.asm); showToast(`এই ঘরে সর্বোচ্চ ${bnDigits(max)} নম্বর দেওয়া যায়`, 'warning'); }
      el.value = cellStr(v); el.parentNode.classList.remove('bad');
      syncOne(stu, ui.subject, ui.term, true);
      refreshRow(tr); updateFooterAndMeta(); persistSoon();
    });
    wrap.addEventListener('keydown', e => {
      const el = e.target; if (!el.classList || !el.classList.contains('cas-cell')) return;
      const r = +el.dataset.r, c = +el.dataset.c; let moved = null;
      if (e.key === 'Enter') moved = e.shiftKey ? focusCell(r - 1, c) : (focusCell(r + 1, c) || (el.blur(), true));
      else if (e.key === 'ArrowDown') moved = focusCell(r + 1, c);
      else if (e.key === 'ArrowUp') moved = focusCell(r - 1, c);
      else if (e.key === 'ArrowRight') moved = focusCell(r, c + 1);
      else if (e.key === 'ArrowLeft') moved = focusCell(r, c - 1);
      if (moved !== null) e.preventDefault();
    });
  }

  /* ---------- A4 PDF (ব্রাউজার প্রিন্ট → PDF সেভ; বাকি রিপোর্টের মতোই) ----------
     নির্বাচিত প্রান্তিকের জন্যই আলাদা PDF হয় (ধারাবাহিক মূল্যায়ন-১ ও ২ আলাদা পাতায়)। */
  function pdfPage(cls, sub, ti, a) {
    const m = fieldMax(cls), list = studentsOf(cls);
    let h = `<div class="cas-pdf-page"><div class="cas-pdf-head"><h2>${esc(schoolInfo.name || '')}</h2><p>${esc(schoolInfo.address || '')} · শিক্ষাবর্ষ ${esc(schoolInfo.year || '')}</p></div>`;
    h += `<div class="cas-pdf-title">ধারাবাহিক মূল্যায়ন নম্বরপত্র — ${CLASS_NAMES[cls]} — ${esc(subjName(cls, sub))} — ${TERM_LABELS[ti]} — ${ASM_LABELS[a]}</div>`;
    h += '<table><thead><tr><th class="c-roll">রোল</th><th class="c-name">নাম</th>';
    FIELD_LABELS.forEach((l, i) => { h += `<th>${l}<br>(${bnDigits(m[i])})</th>`; });
    h += `<th>ধারাবাহিক মোট<br>(${bnDigits(contMax(cls))})</th><th>দুটির গড়</th></tr></thead><tbody>`;
    list.forEach(s => {
      const ab = isAbs(s.id, sub.id, ti, a), t = getTerm(s.id, sub.id, ti, a), tot = totalOf(t), cm = combo(s.id, sub.id, ti);
      h += `<tr><td>${bn(s.roll)}</td><td class="nm">${esc(s.name)}</td>`;
      for (let i = 0; i < 4; i++) h += `<td>${ab ? (i === 0 ? 'অনুপস্থিত' : '') : cellStr(t[i])}</td>`;
      h += `<td><b>${ab ? '—' : (tot === null ? '' : bn(tot))}</b></td><td>${cm.absAll ? 'অনুপস্থিত' : bn(cm.avg)}</td></tr>`;
    });
    h += '</tbody></table>';
    h += '<div class="cas-pdf-sign"><div><span>বিষয় শিক্ষকের স্বাক্ষর</span></div><div><span>শ্রেণি শিক্ষকের স্বাক্ষর</span></div><div><span>প্রধান শিক্ষকের স্বাক্ষর</span></div></div></div>';
    return h;
  }
  async function printPdf(allSubjects) {
    const list = studentsOf(ui.cls);
    if (!list.length) { showToast('এই শ্রেণিতে কোনো শিক্ষার্থী নেই', 'warning'); return; }
    const subs = allSubjects ? subjectsOf(ui.cls) : subjectsOf(ui.cls).filter(s => s.id === ui.subject);
    const ti = ui.term;                                   // শুধু নির্বাচিত প্রান্তিক
    let html = '';
    subs.forEach(sub => { for (let a = 0; a < 2; a++) html += pdfPage(ui.cls, sub, ti, a); });
    try { if (typeof whenAnnualFontReady === 'function') await whenAnnualFontReady(); } catch (e) { }
    const area = $('printArea'); area.innerHTML = html;
    // সারির উচ্চতা শিক্ষার্থীর সংখ্যা অনুযায়ী: কম হলে ঢিলেঢালা, বেশি হলে ঘন
    const n = list.length, fs = n <= 24 ? 12.5 : n <= 30 ? 11.5 : n <= 38 ? 10.5 : 10;
    const signPad = n <= 24 ? 26 : n <= 30 ? 20 : 14;
    const lineH = fs * 1.25 * 0.3528, pad = Math.max(0.4, Math.min(2.4, ((n <= 24 ? 188 : n <= 30 ? 194 : 200) / n - lineH - 0.4) / 2)).toFixed(2);
    let st = $('casPrintStyle'); if (st) st.remove();
    st = document.createElement('style'); st.id = 'casPrintStyle';
    st.textContent = `
      @page { size: A4 portrait; margin: 10mm; }
      @media print {
        html, body { height: auto !important; min-height: 0 !important; overflow: visible !important; margin: 0 !important; padding: 0 !important; background: #fff !important; }
        body > *:not(#printArea) { display: none !important; }
        #printArea { display: block !important; position: static !important; width: auto !important; margin: 0 !important; padding: 0 !important; }
        #printArea .cas-pdf-page { font-family: 'AcKalpurush','Kalpurush','Noto Sans Bengali',sans-serif !important; color: #000 !important; background: #fff !important; page-break-after: always !important; break-after: page !important; page-break-inside: avoid !important; break-inside: avoid !important; }
        #printArea .cas-pdf-page:last-child { page-break-after: auto !important; break-after: auto !important; }
        #printArea .cas-pdf-page * { font-family: inherit !important; box-sizing: border-box !important; }
        #printArea .cas-pdf-head { text-align: center !important; border-bottom: 0.6mm solid #000 !important; padding: 0 0 2mm !important; margin: 0 0 3mm !important; }
        #printArea .cas-pdf-head h2 { font-size: 19pt !important; margin: 0 !important; font-weight: 700 !important; line-height: 1.35 !important; }
        #printArea .cas-pdf-head p { font-size: 11.5pt !important; margin: 0.5mm 0 0 !important; }
        #printArea .cas-pdf-title { font-size: 13pt !important; font-weight: 700 !important; text-align: center !important; margin: 0 0 3.5mm !important; padding: 0 !important; line-height: 1.4 !important; }
        #printArea .cas-pdf-page table { width: 100% !important; border-collapse: collapse !important; table-layout: fixed !important; margin: 0 !important; }
        #printArea .cas-pdf-page thead { display: table-header-group !important; }
        #printArea .cas-pdf-page tr { page-break-inside: avoid !important; break-inside: avoid !important; }
        #printArea .cas-pdf-page th, #printArea .cas-pdf-page td { border: 0.35mm solid #000 !important; padding: ${pad}mm 1.2mm !important; text-align: center !important; vertical-align: middle !important; font-size: ${fs}pt !important; line-height: 1.25 !important; margin: 0 !important; }
        #printArea .cas-pdf-page th { background: #e5e7eb !important; font-weight: 700 !important; font-size: ${Math.min(fs, 11.5)}pt !important; padding: 1.8mm 1mm !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        #printArea .cas-pdf-page th.c-roll { width: 9% !important; }
        #printArea .cas-pdf-page th.c-name { width: 27% !important; }
        #printArea .cas-pdf-page td.nm { text-align: left !important; padding-left: 2mm !important; }
        #printArea .cas-pdf-sign { display: flex !important; justify-content: space-between !important; align-items: flex-end !important; gap: 10mm !important; margin: 0 !important; padding: ${signPad}mm 6mm 0 !important; page-break-inside: avoid !important; break-inside: avoid !important; }
        #printArea .cas-pdf-sign > div { flex: 1 1 0 !important; border-top: 0.35mm solid #000 !important; text-align: center !important; padding: 1.5mm 0 0 !important; margin: 0 !important; font-size: 12pt !important; font-weight: 600 !important; }
        #printArea .cas-pdf-sign > div span { display: inline !important; }
      }`;
    document.head.appendChild(st);
    showToast('প্রিন্ট ডায়ালগে "PDF হিসেবে সংরক্ষণ" নির্বাচন করুন', 'success');
    setTimeout(() => {
      window.print();
      setTimeout(() => { const s2 = $('casPrintStyle'); if (s2) s2.remove(); area.innerHTML = ''; }, 800);
    }, 350);
  }

  /* ---------- প্রবেশ ---------- */
  window.casOpen = function () {
    if (!ui.ready) { loadUi(); buildShell(); ui.ready = true; }
    const seeded = seedFromBase();
    if (seeded) {
      const n = syncAll(false);                 // এক্সেলের নম্বর শুধু ফাঁকা ধারাবাহিক ঘরে বসে
      saveData();
      showToast(`${bnDigits(seeded)} জন শিক্ষার্থীর এক্সেল-নম্বর আনা হয়েছে; ${bnDigits(n)}টি ঘর রেজাল্ট এন্ট্রিতে যুক্ত হয়েছে`, 'success');
    }
    fixSubject(); renderAll();
  };
  window.casRefresh = function () { if (ui.ready && $('page-cas').classList.contains('active')) renderAll(); };
})();
