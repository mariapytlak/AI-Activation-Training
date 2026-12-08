/* QA Audit Flow – rendering and walkthrough logic. Content lives in data.js. */
(function () {
  'use strict';
  const D = window.FLOW_DATA;
  const NS = 'http://www.w3.org/2000/svg';
  const STEPS = D.steps, DUR = D.secondsPerStop, TOTAL = STEPS.length * DUR;
  const $ = id => document.getElementById(id);
  const svg = $('flow'), gE = $('edges'), gN = $('nodes'), token = $('token');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stepIndexOf = nodeId => STEPS.findIndex(s => s.node === nodeId);

  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function svgText(parent, attrs, text) { el('text', attrs, parent).textContent = text; }
  function makeClickable(target, idx) {
    target.addEventListener('click', () => go(idx, true));
    target.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(idx, true); }
    });
  }

  /* ---------- Build diagram ---------- */
  const edgeEls = {};
  for (const k in D.edges) edgeEls[k] = el('path', { d: D.edges[k], class: 'edge' }, gE);
  D.edgeLabels.forEach(l => svgText(gE, { x: l.x, y: l.y, class: 'elabel', fill: l.c, 'text-anchor': 'middle' }, l.t));

  const startC = el('circle', { cx: 70, cy: 110, r: 18, class: 'term', tabindex: '0', role: 'button', 'aria-label': 'Start: overview' }, gN);
  makeClickable(startC, 0);
  const endC = el('circle', { cx: 230, cy: 588, r: 18, class: 'term' }, gN);
  el('circle', { cx: 230, cy: 588, r: 10, fill: '#200430' }, gN);

  const nodeEls = {};
  D.nodes.forEach(n => {
    const idx = stepIndexOf(n.id);
    const gapCount = STEPS[idx].gaps.length;
    const g = el('g', { class: 'node', tabindex: '0', role: 'button', 'aria-label': n.t.join(' '), style: '--c:' + D.colors[n.o] }, gN);

    if (n.diamond) {
      const pts = `${n.x},${n.y - 58} ${n.x + 88},${n.y} ${n.x},${n.y + 58} ${n.x - 88},${n.y}`;
      el('polygon', { points: pts, class: 'halo' }, g);
      el('polygon', { points: pts, class: 'box' }, g);
    } else {
      const r = { x: n.x - 102, y: n.y - 38, width: 204, height: 76, rx: 10 };
      el('rect', { ...r, class: 'halo' }, g);
      el('rect', { ...r, class: 'box' }, g);
      el('rect', { x: r.x, y: r.y, width: 204, height: 7, rx: 3, class: 'strip' }, g);
    }
    n.t.forEach((line, i) =>
      svgText(g, { x: n.x, y: n.y + (i - (n.t.length - 1) / 2) * 19 + 6, 'text-anchor': 'middle' }, line));

    if (gapCount) {
      const bx = n.diamond ? n.x + 62 : n.x + 96, by = n.diamond ? n.y - 46 : n.y - 38;
      const b = el('g', { class: 'gapb' }, g);
      el('title', {}, b).textContent = `${gapCount} gap${gapCount > 1 ? 's' : ''} at this step – click to see`;
      el('circle', { cx: bx, cy: by, r: 12 }, b);
      svgText(b, { x: bx, y: by + 4, 'text-anchor': 'middle' }, '!' + gapCount);
    }
    nodeEls[n.id] = g;
    makeClickable(g, idx);
  });

  /* ---------- Panel ---------- */
  const chip = o => `<span class="chip" style="background:${D.colors[o]}">${D.owners[o]}</span>`;
  function gapHtml(id) {
    const [title, problem, fix] = D.gaps[id];
    return `<div class="gap"><b>${id} · ${title}.</b> ${problem}<span class="fix">→ Fix: ${fix}</span></div>`;
  }
  function summaryHtml(kind) {
    if (kind === 'gaps') {
      return `<div class="sec"><h3>All gaps, with proposed fixes</h3></div>
              <div class="gaplist">${Object.keys(D.gaps).map(gapHtml).join('')}</div>`;
    }
    return `<div class="sec"><h3>What the flow delivers</h3><ul class="tight">
        <li><b>Fair scoring:</b> audits can be challenged before they reach the agent.</li>
        <li><b>Action, not just a score:</b> each accepted audit leads to coaching and an agreed plan.</li>
        <li><b>Accountability:</b> the agent's acknowledgment in the system leaves a record.</li>
        <li><b>Clear roles:</b> QA scores, the TL reviews and coaches, and the agent acknowledges and improves.</li></ul></div>
      <div class="sec val"><p>In one sentence: every audit either ends in a corrected score or in a coaching conversation with agreed next steps.</p></div>`;
  }
  function stepHtml(s) {
    let h = `<div class="sec"><h3>What happens</h3><p>${s.what}</p></div>`;
    if (s.choice) h += `<div class="choice"><button type="button" class="yes" data-go="${s.choice.yes}">YES → Dispute</button><button type="button" class="no" data-go="${s.choice.no}">NO → Coaching</button></div>`;
    h += `<div class="sec val"><h3>Value</h3><p>${s.val}</p></div>`;
    if (s.gaps.length) h += `<div class="sec"><h3>Watch out</h3>${s.gaps.map(gapHtml).join('')}</div>`;
    return h;
  }

  /* ---------- State & render ---------- */
  let cur = 0, playing = false, elapsed = 0, last = null, raf = null, tokRaf = null;

  function render() {
    const s = STEPS[cur];
    $('pcount').textContent = `Stop ${cur + 1} of ${STEPS.length}`;
    $('pphase').textContent = s.ph;
    $('pbar').style.width = ((cur + 1) / STEPS.length * 100) + '%';

    const body = s.summary ? summaryHtml(s.summary) : stepHtml(s);
    $('pbody').innerHTML = `<div class="fade"><h2 id="ptitle">${s.title}</h2>` +
      (s.chips.length ? `<div class="chips">${s.chips.map(chip).join('')}</div>` : '') + body + '</div>';
    $('pbody').querySelectorAll('[data-go]').forEach(b =>
      b.addEventListener('click', () => go(stepIndexOf(b.dataset.go), true)));

    const visited = new Set(), done = new Set();
    STEPS.slice(0, cur).forEach(p => { visited.add(p.node); p.edges.forEach(e => done.add(e)); });
    for (const id in nodeEls) {
      nodeEls[id].classList.toggle('active', s.node === id || s.node === 'all');
      nodeEls[id].classList.toggle('visited', visited.has(id));
    }
    startC.classList.toggle('active', s.node === 'start');
    endC.classList.toggle('active', !!s.endActive);
    for (const k in edgeEls) {
      edgeEls[k].classList.toggle('active', s.edges.includes(k));
      edgeEls[k].classList.toggle('done', done.has(k) && !s.edges.includes(k));
    }
    runToken(s.edges);
    updTimer();
  }

  function runToken(list) {
    cancelAnimationFrame(tokRaf);
    token.style.opacity = 0;
    if (!list.length || reducedMotion) return;
    let i = 0, t0 = null;
    const per = 900;
    function frame(ts) {
      if (!t0) t0 = ts;
      const p = edgeEls[list[i]], k = Math.min((ts - t0) / per, 1);
      const pt = p.getPointAtLength(p.getTotalLength() * k);
      token.setAttribute('cx', pt.x); token.setAttribute('cy', pt.y); token.style.opacity = 1;
      if (k >= 1) {
        i++; t0 = null;
        if (i >= list.length) { setTimeout(() => { token.style.opacity = 0; }, 350); return; }
      }
      tokRaf = requestAnimationFrame(frame);
    }
    tokRaf = requestAnimationFrame(frame);
  }

  /* ---------- Navigation & playback ---------- */
  function go(i, manual) {
    if (manual && playing) setPlay(false);       // manual navigation pauses autoplay
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    elapsed = 0;
    render();
  }
  const fmt = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function updTimer() { $('timer').textContent = fmt(cur * DUR + elapsed) + ' / ' + fmt(TOTAL); }

  function tick(ts) {
    if (!playing) return;
    if (last !== null) elapsed += (ts - last) / 1000;
    last = ts;
    if (elapsed >= DUR) {
      if (cur < STEPS.length - 1) go(cur + 1);
      else { elapsed = DUR; setPlay(false); }
    }
    updTimer();
    raf = requestAnimationFrame(tick);
  }
  function setPlay(on) {
    playing = on; last = null;
    $('play').textContent = on ? '❚❚ Pause' : '▶ Play';
    if (on) {
      if (cur === STEPS.length - 1 && elapsed >= DUR) go(0);
      raf = requestAnimationFrame(tick);
    } else cancelAnimationFrame(raf);
  }

  $('play').addEventListener('click', () => setPlay(!playing));
  $('next').addEventListener('click', () => go(cur + 1, true));
  $('prev').addEventListener('click', () => go(cur - 1, true));
  $('restart').addEventListener('click', () => { go(0, true); setPlay(true); });
  $('gapsToggle').addEventListener('change', e => svg.classList.toggle('showgaps', e.target.checked));
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,button,.node,.term')) return;
    if (e.key === 'ArrowRight') go(cur + 1, true);
    else if (e.key === 'ArrowLeft') go(cur - 1, true);
    else if (e.key === ' ') { e.preventDefault(); setPlay(!playing); }
  });

  render();
})();
