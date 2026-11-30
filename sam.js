// ============================================
// সামষ্টিক মূল্যায়ন পেইজ — এক্সেল-স্টাইল শ্রেণিভিত্তিক গ্রিড
// আবশ্যিক বিষয়ের সামষ্টিক নম্বর + সামষ্টিক অনুপস্থিতি + উপস্থিতি + ব্যক্তিগত ও সামাজিক গুণাবলী
// ডেটা আগের মতোই data.results[`${শিক্ষার্থী}_${প্রান্তিক}`] এ থাকে (পুরনো ফর্মের সাথে সম্পূর্ণ সামঞ্জস্য)
// ============================================
(function () {
  'use strict';
  const UI_KEY = 'irmps_sam_ui_v1';
  const ui = { cls: 3, term: 1, subject: 'english', ready: false };
  const $ = id => document.getElementById(id);
  const bn = n => (n === null || n === undefined || n === '' || Number.isNaN(Number(n))) ? '—' : bnDigits(String(Math.round(Number(n) * 10) / 10));
  const cellStr = v => (v === null || v === undefined) ? '' : bn(v);
  const toEn = s => String(s).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const parseNum = str => { const s = toEn(str).replace(/\s/g, ''); if (s === '' || s === '.') return null; const n = parseFloat(s); return Number.isNaN(n) ? null : n; };

  // গুণাবলীর সংক্ষিপ্ত লেখা ও রঙ (০ = ভালো, ১ = মধ্যম, ২ = উন্নতি দরকার)
  const SHORT = {
    'যত্ন নেয়া প্রয়োজন': 'যত্ন চাই', 'পরিচ্ছন্ন নয়': 'নয়',
    'অভ্যাসে পরিণত হয়েছে': 'অভ্যাস', 'মাঝে মাঝে করে': 'মাঝে মাঝে', 'অনিহা রয়েছে': 'অনিহা',
    'সদস্য ও নিয়মিত': 'নিয়মিত', 'সদস্য ও নিয়মিত নয়': 'অনিয়মিত', 'অংশগ্রহণে অনীহা': 'অনীহা'
  };
  const RANK = { cleanliness: [0, 1, 2], dailyAssembly: [0, 1, 2], nationalDay: [0, 1, 2], values: [2, 1, 0], cooperation: [2, 1, 0], scouting: [0, 1, 2] };
  const nf = x => String(x).normalize('NFC');
  const SHORT_N = {}; Object.keys(SHORT).forEach(k => { SHORT_N[nf(k)] = SHORT[k]; });
  const short = o => SHORT_N[nf(o)] || o;
  const qCls = (f, o) => { const i = f.options.findIndex(x => nf(x) === nf(o)); return i < 0 ? 'e' : 'gml'[(RANK[f.id] || [0, 1, 2])[i]]; };

  const studentsOf = cls => data.students.filter(s => s.class == cls && isActiveStudent(s)).sort((a, b) => a.roll - b.roll);
  const subjectsOf = cls => getCompulsorySubjects(cls);
  const coOf = cls => getCoSubjects(cls);
  const isCo = () => coOf(ui.cls).some(x => x.id === ui.subject);
  const SENIOR = { math: 'প্রাথমিক গণিত' };
  const subName = s => (ui.cls >= 3 && SENIOR[s.id]) || s.name;
  const maxes = cls => isCo() ? { c: 50, s: 50 } : (cls <= 2 ? { c: 50, s: 50 } : { c: 30, s: 70 });
  const key = stu => `${stu.id}_${ui.term}`;
  function entry(stu, sub, create) {
    let r = data.results[key(stu)];
    if (!r) { if (!create) return null; r = data.results[key(stu)] = {}; }
    let e = r[sub];
    if (!e && create) e = r[sub] = { continuous: null, summative: null };
    return e || null;
  }
  function quals(stu, create) {
    let r = data.results[key(stu)];
    if (!r) { if (!create) return {}; r = data.results[key(stu)] = {}; }
    if (!r.qualities) { if (!create) return {}; r.qualities = {}; }
    return r.qualities;
  }
  function prune(stu) {
    const r = data.results[key(stu)]; if (!r) return;
    Object.keys(r).forEach(k => {
      if (k === 'qualities') { Object.keys(r.qualities).forEach(q => { if (r.qualities[q] === '' || r.qualities[q] == null || r.qualities[q] === undefined) delete r.qualities[q]; }); if (!Object.keys(r.qualities).length) delete r.qualities; return; }
      const e = r[k];
      if (e && e.continuous == null && e.summative == null && !e.continuousAbsent && !e.summativeAbsent) delete r[k];
    });
    if (!Object.keys(r).length) delete data.results[key(stu)];
  }
  let saveTimer = null;
  function persistSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { saveData(); if (typeof updateDashboard === 'function') { try { updateDashboard(); } catch (e) { } } }, 300); }
  function workingDays() { return data.termWorkingDays && data.termWorkingDays[ui.term] != null ? data.termWorkingDays[ui.term] : null; }

  /* ---------- ছোট ড্রপডাউন তালিকা (বাকি ট্যাবও ব্যবহার করে) ---------- */
  let popEl = null;
  function closePop() { if (popEl) { popEl.remove(); popEl = null; } document.removeEventListener('mousedown', outside, true); document.removeEventListener('touchstart', outside, true); }
  function outside(e) { if (popEl && !popEl.contains(e.target)) closePop(); }
  window.samPick = function (anchor, title, opts, cur, cb, extras) {
    closePop();
    const p = document.createElement('div'); p.className = 'sam-pop';
    let h = title ? `<h4>${esc(title)}</h4>` : '';
    opts.forEach((o, i) => { h += `<div class="sam-opt ${o.cls || ''}${o.v === cur ? ' cur' : ''}" data-i="${i}">${o.v === cur ? '✓ ' : ''}${esc(o.label)}</div>`; });
    (extras || []).forEach((x, i) => { h += `<div class="sam-opt ex" data-x="${i}">${esc(x.label)}</div>`; });
    p.innerHTML = h; document.body.appendChild(p); popEl = p;
    const r = anchor.getBoundingClientRect(), mobile = window.innerWidth <= 600;
    if (mobile) { p.classList.add('sheet'); }
    else {
      const w = p.offsetWidth, ph = p.offsetHeight;
      let left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8), top = r.bottom + 4;
      if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 4);
      p.style.left = left + 'px'; p.style.top = top + 'px';
    }
    p.addEventListener('click', e => {
      const el = e.target.closest('.sam-opt'); if (!el) return;
      if (el.dataset.x !== undefined) { const x = extras[+el.dataset.x]; closePop(); x.fn(); return; }
      const o = opts[+el.dataset.i]; closePop(); cb(o.v);
    });
    setTimeout(() => { document.addEventListener('mousedown', outside, true); document.addEventListener('touchstart', outside, true); }, 0);
  };

  /* ---------- কাঠামো ---------- */
  function loadUi() { try { const u = JSON.parse(localStorage.getItem(UI_KEY) || 'null'); if (u) { ui.cls = u.cls >= 1 && u.cls <= 5 ? u.cls : 3; ui.term = [1, 2, 3].indexOf(u.term) >= 0 ? u.term : 1; ui.subject = u.subject || 'english'; } } catch (e) { } }
  function saveUi() { try { localStorage.setItem(UI_KEY, JSON.stringify({ cls: ui.cls, term: ui.term, subject: ui.subject })); } catch (e) { } }
  function fixSubject() { const ids = subjectsOf(ui.cls).concat(coOf(ui.cls)).map(s => s.id); if (ids.indexOf(ui.subject) < 0) ui.subject = ids.indexOf('english') >= 0 ? 'english' : ids[0]; }

  function buildShell() {
    const page = $('page-results'); if (!page || page.dataset.samBuilt) return; page.dataset.samBuilt = '1';
    const wrap = document.createElement('div'); wrap.id = 'samWrap';
    wrap.innerHTML = `
      <div id="samBack" class="sam-back"><button class="btn btn-secondary" id="samBackBtn">← গ্রিডে ফিরুন</button></div>
      <div id="samMain">
        <div class="sam-chips" id="samClasses"></div>
        <div class="sam-seg" id="samTerms"></div>
        <div class="sam-chips" id="samSubjects"></div>
        <div class="sam-info">
          <span class="sam-wd"><label>📅 <span id="samWdLbl"></span> মোট কার্যদিবস</label><input type="text" inputmode="numeric" id="samWd" autocomplete="off" placeholder="দিন"><em>দিন</em><small>বদলালে উপস্থিতির হার (%) নিজে হিসাব হয়</small></span>
          <span class="sam-tag" id="samScheme"></span>
        </div>
        <div class="sam-tag link" id="samAutoTag">🔗 ধারাবাহিক ঘর "ধারাবাহিক মূল্যায়ন" ট্যাবের দুটির গড় থেকে আসে (সেখানেই বদলান)</div>
        <div class="sam-legend"><span class="q g">● সবুজ লেখা = সর্বোচ্চ মান</span><span class="q m">● কমলা লেখা = মধ্যম</span><span class="q l">● লাল লেখা = উন্নতি দরকার</span><span class="q e">＋ ধূসর = ফাঁকা</span></div>
        <div class="sam-grid" id="samGridWrap"></div>
        <div class="sam-bar">
          <button class="btn btn-primary btn-sm" id="samSave">💾 সংরক্ষণ</button>
          <button class="btn btn-secondary btn-sm" id="samDefault">⚡ ফাঁকা গুণাবলীতে ডিফল্ট (সর্বোচ্চ মান) বসান</button>
        </div>
        <div class="sam-note">সামষ্টিক নম্বর ঘরে টাইপ করুন — Enter / ↑ ↓ দিয়ে ঘরে ঘরে যাওয়া যায়। নাম চাপলে ওই শিক্ষার্থীর পুরো ফর্ম খোলে। উপস্থিতি ও গুণাবলী শিক্ষার্থীর প্রান্তিকভিত্তিক, তাই সব বিষয়ের ট্যাবে একই থাকে।</div>
      </div>`;
    page.insertBefore(wrap, page.firstChild);
    $('samClasses').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; ui.cls = +b.dataset.c; fixSubject(); saveUi(); renderAll(); });
    $('samTerms').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; ui.term = +b.dataset.t; saveUi(); renderTerms(); renderGrid(); syncWd(); });
    $('samSubjects').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; ui.subject = b.dataset.s; saveUi(); renderSubjects(); renderGrid(); });
    $('samWd').addEventListener('input', e => {
      const el = e.target; const c = el.value.replace(/[^0-9০-৯.]/g, ''); if (c !== el.value) el.value = c;
      if (!data.termWorkingDays) data.termWorkingDays = {};
      const v = parseNum(el.value);
      if (v === null) delete data.termWorkingDays[ui.term]; else data.termWorkingDays[ui.term] = v;
      persistSoon(); refreshAttendance();
    });
    $('samWd').addEventListener('blur', e => { const v = workingDays(); e.target.value = v == null ? '' : bn(v); });
    $('samBackBtn').addEventListener('click', closeDetail);
    $('samDefault').addEventListener('click', fillDefaults);
    $('samSave').addEventListener('click', () => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); clearTimeout(saveTimer); saveData(); if (typeof updateDashboard === 'function') { try { updateDashboard(); } catch (e) { } } showToast('✓ সামষ্টিক মূল্যায়নের তথ্য সংরক্ষণ করা হয়েছে', 'success'); });
    setupGrid();
  }
  function syncWd() { const v = workingDays(); $('samWd').value = v == null ? '' : bn(v); $('samWdLbl').textContent = TERM_SHORT[ui.term] + (ui.term === 3 ? ' মূল্যায়নের' : ' প্রান্তিকের'); }
  function renderClasses() { $('samClasses').innerHTML = [1, 2, 3, 4, 5].map(c => `<button class="sam-chip${c === ui.cls ? ' on' : ''}" data-c="${c}">${CLASS_NAMES[c]}</button>`).join(''); }
  function renderTerms() { $('samTerms').innerHTML = [1, 2, 3].map(t => `<b data-t="${t}" class="${t === ui.term ? 'on' : ''}">${t === 3 ? '৩য় (চূড়ান্ত)' : bnDigits(t) + (t === 1 ? 'ম' : 'য়') + ' প্রান্তিক'}</b>`).join(''); }
  function renderSubjects() { $('samSubjects').innerHTML = subjectsOf(ui.cls).map(s => `<button class="sam-chip${s.id === ui.subject ? ' on' : ''}" data-s="${s.id}">${esc(subName(s))}</button>`).join('') + '<span class="sam-sep">সহ-পাঠ্যক্রমিক ▸</span>' + coOf(ui.cls).map(s => `<button class="sam-chip co${s.id === ui.subject ? ' on' : ''}" data-s="${s.id}">${esc(s.name)}</button>`).join(''); const a = $('samSubjects').querySelector('.on'); if (a && a.scrollIntoView) { try { a.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { } } }

  /* ---------- গ্রিড ---------- */
  function contInfo(stu) {
    const e = entry(stu, ui.subject, false); if (!e) return { v: null, abs: false };
    const abs = isAbsentMark(e.continuous, e.continuousAbsent);
    return { v: abs ? null : numericMark(e.continuous, e.continuousAbsent), abs };
  }
  function summInfo(stu) {
    const e = entry(stu, ui.subject, false); if (!e) return { v: null, abs: false };
    const abs = isAbsentMark(e.summative, e.summativeAbsent);
    return { v: abs ? null : numericMark(e.summative, e.summativeAbsent), abs };
  }
  function absLabel(c, s) {
    if (!isCo()) return s.abs ? 'অনুপস্থিত' : 'উপস্থিত';
    if (c.abs && s.abs) return 'উভয়ে অনুপস্থিত'; if (c.abs) return 'ধারাবাহিকে অনু.'; if (s.abs) return 'সামষ্টিকে অনু.'; return 'উপস্থিত';
  }
  function totalOf(c, s) { if (c.v === null && s.v === null) return null; return (c.v || 0) + (s.v || 0); }
  function rowHtml(stu, r) {
    const co = isCo(), cTh = getContPassThreshold(ui.cls), sTh = getSummPassThreshold(ui.cls), mx = maxes(ui.cls);
    const c = contInfo(stu), s = summInfo(stu), tot = totalOf(c, s), q = quals(stu, false);
    const bad = co ? (tot !== null && tot > 50) : ((c.v !== null && c.v < cTh) || (s.v !== null && s.v < sTh));
    let h = `<tr data-id="${stu.id}" class="${(c.abs || s.abs) ? 'abrow' : ''}"><td class="sc-r">${bn(stu.roll)}</td><td class="sc-n"><button class="sam-name" title="${esc(stu.name)} — পুরো ফর্ম খুলুন">${esc(stu.name)}</button></td>`;
    if (co) {
      h += `<td class="sc-in${c.abs ? ' abs' : ''}" data-k="cin"><input class="sam-cell" type="text" inputmode="decimal" autocomplete="off" data-r="${r}" data-c="0" data-k="c" value="${c.abs ? '' : cellStr(c.v)}" ${c.abs ? 'disabled placeholder="অনু."' : ''} aria-label="${esc(stu.name)} — ধারাবাহিক"></td>`;
    } else {
      h += `<td class="sc-auto${c.abs ? ' abs' : ''}${c.v !== null && c.v < cTh ? ' low' : ''}" data-k="c">${c.abs ? 'অনু.' : bn(c.v)}</td>`;
    }
    h += `<td class="sc-in${s.abs ? ' abs' : ''}${!co && s.v !== null && s.v < sTh ? ' low' : ''}"><input class="sam-cell" type="text" inputmode="decimal" autocomplete="off" data-r="${r}" data-c="1" data-k="s" value="${s.abs ? '' : cellStr(s.v)}" ${s.abs ? 'disabled placeholder="অনু."' : ''} aria-label="${esc(stu.name)} — সামষ্টিক"></td>`;
    h += `<td class="sc-tot${bad ? ' bad' : ''}" data-k="t">${tot === null ? '—' : bn(tot)}</td>`;
    h += `<td class="sc-abs" data-k="a"><span class="sam-sel${(co ? (c.abs || s.abs) : s.abs) ? ' off' : ''}" data-a="1">${absLabel(c, s)} <i>▾</i></span></td>`;
    const wd = workingDays();
    h += `<td class="sc-att" data-k="p"><input class="sam-cell att" type="text" inputmode="numeric" autocomplete="off" data-r="${r}" data-c="2" value="${cellStr(q.presentDays)}" aria-label="${esc(stu.name)} — উপস্থিতির দিন"><small>${wd > 0 && q.presentDays != null ? bn(Math.round(q.presentDays / wd * 1000) / 10) + '%' : ''}</small></td>`;
    QUALITY_FIELDS.forEach((f, i) => {
      const v = q[f.id];
      h += `<td class="sc-q${i === 0 ? ' first' : ''}" data-f="${f.id}">${v ? `<span class="sam-qv ${qCls(f, v)}">${esc(short(v))}</span>` : '<span class="sam-qv e">＋</span>'}</td>`;
    });
    h += `<td class="sc-sk last"><input class="sam-cell sk" type="text" autocomplete="off" data-r="${r}" data-c="3" value="${esc(q.specialSkill || '')}" placeholder="—" aria-label="${esc(stu.name)} — বিশেষ পারদর্শিতা"></td></tr>`;
    return h;
  }
  function renderGrid() {
    const w = $('samGridWrap'), list = studentsOf(ui.cls), m = maxes(ui.cls);
    const co = isCo();
    $('samScheme').textContent = co ? 'সহ-পাঠ্যক্রমিক: ধারাবাহিক + সামষ্টিক = সর্বোচ্চ ৫০ (পাস/ফেল নেই)' : `সামষ্টিক সর্বোচ্চ ${bnDigits(m.s)} · সামষ্টিক পাস ${bnDigits(getSummPassThreshold(ui.cls))} · ধারাবাহিক পাস ${bnDigits(getContPassThreshold(ui.cls))}`;
    $('samAutoTag').style.display = co ? 'none' : '';
    if (!list.length) { w.innerHTML = `<div class="sam-empty">${CLASS_NAMES[ui.cls]}-এ কোনো সক্রিয় শিক্ষার্থী নেই।<br>আগে "শিক্ষার্থী" ট্যাব থেকে শিক্ষার্থী যোগ করুন।</div>`; return; }
    let h = '<table class="sam-xl" id="samGrid"><thead><tr class="grp"><th class="sc-r g0"></th><th class="sc-n g0"></th><th colspan="5" class="g0"></th><th colspan="7" class="gq">🌟 ব্যক্তিগত ও সামাজিক গুণাবলী</th></tr><tr>';
    h += `<th class="sc-r">রোল</th><th class="sc-n">নাম</th><th>ধারাবাহিক<small>${co ? '(সর্বোচ্চ ৫০)' : '(' + bn(m.c) + ') স্বয়ংক্রিয়'}</small></th><th>সামষ্টিক<small>(${bn(m.s)})</small></th><th>মোট<small>(${co ? '৫০' : '১০০'})</small></th><th>${co ? 'অনুপস্থিতি' : 'সামষ্টিক<br>অনুপস্থিতি'}</th><th>উপস্থিতি<small id="samWdHead"></small></th>`;
    QUALITY_FIELDS.forEach((f, i) => { h += `<th class="${i === 0 ? 'first' : ''}">${esc(f.label.replace(/^[ক-হ]\.\s*/, ''))}</th>`; });
    h += '<th class="last">বিশেষ পারদর্শিতা</th></tr></thead><tbody>';
    list.forEach((s, r) => { h += rowHtml(s, r); });
    h += '</tbody><tfoot><tr><td class="sc-r"></td><td class="sc-n">গড়</td><td data-f="c"></td><td data-f="s"></td><td data-f="t"></td><td data-f="a"></td><td colspan="8"></td></tr></tfoot></table>';
    w.innerHTML = h; updateFooter(); refreshHead();
  }
  function refreshHead() { const el = $('samWdHead'); if (el) { const v = workingDays(); el.textContent = v != null ? `(${bn(v)} দিন)` : '(কার্যদিবস দিন)'; } }
  function updateFooter() {
    const list = studentsOf(ui.cls); let cs = 0, cn = 0, ss = 0, sn = 0, ts = 0, tn = 0, ab = 0;
    list.forEach(stu => { const c = contInfo(stu), s = summInfo(stu), t = totalOf(c, s); if (c.v !== null) { cs += c.v; cn++; } if (s.v !== null) { ss += s.v; sn++; } if (t !== null) { ts += t; tn++; } if (s.abs || (isCo() && c.abs)) ab++; });
    const set = (f, txt) => { const el = document.querySelector('#samGrid tfoot [data-f="' + f + '"]'); if (el) el.textContent = txt; };
    set('c', cn ? bn(cs / cn) : ''); set('s', sn ? bn(ss / sn) : ''); set('t', tn ? bn(ts / tn) : ''); set('a', ab ? bnDigits(ab) + ' জন' : '');
  }
  function refreshRow(tr) {
    const stu = data.students.find(x => x.id === tr.dataset.id); if (!stu) return;
    const co = isCo(), cTh = getContPassThreshold(ui.cls), sTh = getSummPassThreshold(ui.cls);
    const c = contInfo(stu), s = summInfo(stu), tot = totalOf(c, s);
    const bad = co ? (tot !== null && tot > 50) : ((c.v !== null && c.v < cTh) || (s.v !== null && s.v < sTh));
    tr.classList.toggle('abrow', c.abs || s.abs);
    const sc = tr.querySelector('input[data-k="s"]').closest('td'); sc.classList.toggle('abs', s.abs); sc.classList.toggle('low', !co && s.v !== null && s.v < sTh);
    const inp = sc.querySelector('input'); inp.disabled = s.abs; inp.placeholder = s.abs ? 'অনু.' : ''; if (s.abs) inp.value = '';
    if (co) { const ci = tr.querySelector('input[data-k="c"]'), ct = ci.closest('td'); ct.classList.toggle('abs', c.abs); ci.disabled = c.abs; ci.placeholder = c.abs ? 'অনু.' : ''; if (c.abs) ci.value = ''; }
    else { const ca = tr.querySelector('[data-k="c"]'); ca.classList.toggle('abs', c.abs); ca.classList.toggle('low', c.v !== null && c.v < cTh); ca.textContent = c.abs ? 'অনু.' : bn(c.v); }
    const t = tr.querySelector('[data-k="t"]'); t.textContent = tot === null ? '—' : bn(tot); t.classList.toggle('bad', bad);
    const a = tr.querySelector('.sam-sel'); a.className = 'sam-sel' + ((co ? (c.abs || s.abs) : s.abs) ? ' off' : ''); a.innerHTML = absLabel(c, s) + ' <i>▾</i>';
    updateFooter();
  }
  function refreshAttendance() {
    const wd = workingDays();
    document.querySelectorAll('#samGrid tbody tr').forEach(tr => {
      const stu = data.students.find(x => x.id === tr.dataset.id); if (!stu) return;
      const q = quals(stu, false), sm = tr.querySelector('.sc-att small');
      if (sm) sm.textContent = wd > 0 && q.presentDays != null ? bn(Math.round(q.presentDays / wd * 1000) / 10) + '%' : '';
    });
    refreshHead();
  }
  function setQuality(stu, f, v, tr) {
    const q = quals(stu, true); if (v) q[f.id] = v; else delete q[f.id];
    prune(stu);
    const td = tr.querySelector(`.sc-q[data-f="${f.id}"]`);
    td.innerHTML = v ? `<span class="sam-qv ${qCls(f, v)}">${esc(short(v))}</span>` : '<span class="sam-qv e">＋</span>';
    persistSoon();
  }
  function fillColumn(f, v) {
    if (!confirm(`"${f.label.replace(/^[ক-হ]\.\s*/, '')}" কলামে এই শ্রেণির সব শিক্ষার্থীর মান "${v}" হবে (আগের মান বদলে যাবে)। চালিয়ে যাবেন?`)) return;
    studentsOf(ui.cls).forEach(stu => { quals(stu, true)[f.id] = v; });
    persistSoon(); renderGrid(); showToast('কলামটি পূরণ হয়েছে', 'success');
  }
  function fillDefaults() {
    let n = 0;
    studentsOf(ui.cls).forEach(stu => {
      QUALITY_FIELDS.forEach(f => { const q = quals(stu, false); if (!q[f.id]) { const best = f.options[(RANK[f.id] || [0, 1, 2]).indexOf(0)]; quals(stu, true)[f.id] = best; n++; } });
    });
    persistSoon(); renderGrid(); showToast(n ? `${bnDigits(n)}টি ফাঁকা ঘরে সর্বোচ্চ মান বসানো হয়েছে` : 'কোনো ফাঁকা ঘর নেই', n ? 'success' : 'warning');
  }

  /* ---------- ইভেন্ট ---------- */
  function focusCell(r, c) { const el = document.querySelector(`#samGrid input.sam-cell[data-r="${r}"][data-c="${c}"]:not(:disabled)`); if (el) { el.focus(); return true; } return false; }
  function setupGrid() {
    const w = $('samGridWrap');
    w.addEventListener('input', e => {
      const el = e.target; if (!el.classList || !el.classList.contains('sam-cell')) return;
      const tr = el.closest('tr'), stu = data.students.find(x => x.id === tr.dataset.id); if (!stu) return;
      if (el.classList.contains('sk')) { const q = quals(stu, true); const v = el.value.trim(); if (v) q.specialSkill = v; else delete q.specialSkill; prune(stu); persistSoon(); return; }
      const c = el.value.replace(/[^0-9০-৯.]/g, ''); if (c !== el.value) el.value = c;
      const v = parseNum(el.value); el.dataset.dirty = '1';
      if (el.classList.contains('att')) { const q = quals(stu, true); if (v === null) delete q.presentDays; else q.presentDays = v; prune(stu); refreshAttendance(); persistSoon(); return; }
      const e2 = entry(stu, ui.subject, true);
      if (el.dataset.k === 'c') { e2.continuous = v; delete e2.continuousAbsent; delete e2.continuousSrc; } else { e2.summative = v; delete e2.summativeAbsent; }
      prune(stu); refreshRow(tr); persistSoon();
    });
    w.addEventListener('focusin', e => { const el = e.target; if (el.classList && el.classList.contains('sam-cell')) { try { el.select(); } catch (x) { } } });
    w.addEventListener('focusout', e => {
      const el = e.target; if (!el.classList || !el.classList.contains('sam-cell') || !el.dataset.dirty) return; delete el.dataset.dirty;
      const tr = el.closest('tr'), stu = data.students.find(x => x.id === tr.dataset.id); if (!stu) return;
      let v = parseNum(el.value);
      if (el.classList.contains('att')) { const wd = workingDays(); if (v !== null && wd > 0 && v > wd) { v = wd; quals(stu, true).presentDays = v; showToast('উপস্থিতি মোট কার্যদিবসের বেশি হতে পারে না', 'warning'); refreshAttendance(); persistSoon(); } el.value = cellStr(v); return; }
      const isC = el.dataset.k === 'c', mx = isC ? maxes(ui.cls).c : maxes(ui.cls).s;
      if (v !== null && v > mx) { v = mx; const e2 = entry(stu, ui.subject, true); if (isC) e2.continuous = v; else e2.summative = v; showToast(`${isC ? 'ধারাবাহিকে' : 'সামষ্টিকে'} সর্বোচ্চ ${bnDigits(mx)} নম্বর দেওয়া যায়`, 'warning'); persistSoon(); }
      el.value = cellStr(v); refreshRow(tr);
    });
    w.addEventListener('keydown', e => {
      const el = e.target; if (!el.classList || !el.classList.contains('sam-cell')) return;
      const r = +el.dataset.r, c = +el.dataset.c; let moved = null;
      if (e.key === 'Enter') moved = e.shiftKey ? focusCell(r - 1, c) : (focusCell(r + 1, c) || (el.blur(), true));
      else if (e.key === 'ArrowDown') moved = focusCell(r + 1, c);
      else if (e.key === 'ArrowUp') moved = focusCell(r - 1, c);
      else if (!el.classList.contains('sk') && e.key === 'ArrowRight') moved = focusCell(r, c + 1);
      else if (!el.classList.contains('sk') && e.key === 'ArrowLeft') moved = focusCell(r, c - 1);
      if (moved !== null) e.preventDefault();
    });
    w.addEventListener('click', e => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return;
      const stu = data.students.find(x => x.id === tr.dataset.id); if (!stu) return;
      if (e.target.closest('.sam-name')) { openDetail(stu); return; }
      const sel = e.target.closest('.sam-sel');
      if (sel) {
        const co = isCo(), c0 = contInfo(stu), s0 = summInfo(stu);
        const apply = v => {
          const e2 = entry(stu, ui.subject, true);
          const ca = v === 'c' || v === 'b', sa = v === 'a' || v === 'b';
          if (co) { if (ca) { e2.continuousAbsent = true; e2.continuous = null; delete e2.continuousSrc; } else { delete e2.continuousAbsent; } }
          if (sa) { e2.summativeAbsent = true; e2.summative = null; } else { delete e2.summativeAbsent; }
          prune(stu); refreshRow(tr); persistSoon();
        };
        if (!co) {
          window.samPick(sel, 'সামষ্টিক — ' + stu.name, [{ v: 'p', label: 'উপস্থিত', cls: 'g' }, { v: 'a', label: 'অনুপস্থিত', cls: 'l' }], s0.abs ? 'a' : 'p', apply);
        } else {
          const cur = c0.abs && s0.abs ? 'b' : c0.abs ? 'c' : s0.abs ? 'a' : 'p';
          window.samPick(sel, stu.name, [{ v: 'p', label: 'উপস্থিত', cls: 'g' }, { v: 'c', label: 'ধারাবাহিকে অনুপস্থিত', cls: 'l' }, { v: 'a', label: 'সামষ্টিকে অনুপস্থিত', cls: 'l' }, { v: 'b', label: 'উভয়ে অনুপস্থিত', cls: 'l' }], cur, apply);
        }
        return;
      }
      const qc = e.target.closest('.sc-q');
      if (qc) {
        const f = QUALITY_FIELDS.find(x => x.id === qc.dataset.f), cur = quals(stu, false)[f.id] || '';
        const opts = f.options.map(o => ({ v: o, label: o, cls: qCls(f, o) }));
        const best = f.options[(RANK[f.id] || [0, 1, 2]).indexOf(0)];
        window.samPick(qc, `${stu.name} — ${f.label.replace(/^[ক-হ]\.\s*/, '')}`, opts, cur, v => setQuality(stu, f, v, tr),
          [{ label: cur ? '↓ এই কলামের সবাইকে "' + short(cur) + '" দিন' : '↓ এই কলামের সবাইকে "' + short(best) + '" দিন', fn: () => fillColumn(f, cur || best) }].concat(cur ? [{ label: '✕ এই ঘর ফাঁকা করুন', fn: () => setQuality(stu, f, '', tr) }] : []));
      }
    });
  }

  /* ---------- পুরনো শিক্ষার্থী-ভিত্তিক ফর্ম (বিস্তারিত) ---------- */
  function openDetail(stu) {
    $('page-results').classList.add('sam-detail');
    $('resultClass').value = String(ui.cls); onResultClassChange();
    $('resultTerm').value = String(ui.term); updateWorkingDaysBar();
    $('resultStudent').value = stu.id; onResultStudentChange();
    window.scrollTo(0, 0);
  }
  function closeDetail() { $('page-results').classList.remove('sam-detail'); renderAll(); }

  function renderAll() { renderClasses(); renderTerms(); renderSubjects(); syncWd(); renderGrid(); }
  window.samOpen = function () {
    if (!ui.ready) { loadUi(); buildShell(); ui.ready = true; }
    $('page-results').classList.remove('sam-detail');
    fixSubject(); renderAll();
  };
  window.samRefresh = function () { if (ui.ready && $('page-results').classList.contains('active') && !$('page-results').classList.contains('sam-detail')) renderAll(); };
})();
