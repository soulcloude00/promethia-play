// Promethia Play: six mini-games. Promo hints are questions, never the answer.
import { STORY, VOICE, WORDS, FEELINGS, MARKET } from './data.js';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const starsFrom = (good, total) => good / total >= 0.85 ? 3 : good / total >= 0.6 ? 2 : 1;

// ---------- shared mic (live loudness only, nothing recorded) ----------
async function openMic() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } });
  const ac = new (window.AudioContext || window.webkitAudioContext)(); const src = ac.createMediaStreamSource(stream); const an = ac.createAnalyser(); an.fftSize = 1024; src.connect(an);
  const buf = new Float32Array(an.fftSize); let floor = -60;
  const db = () => { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; return 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-8); };
  return { async calibrate() { const xs = []; const t0 = performance.now(); while (performance.now() - t0 < 1200) { xs.push(db()); await new Promise(r => setTimeout(r, 40)); } xs.sort((a, b) => a - b); floor = Math.max(-75, Math.min(-25, xs[Math.floor(xs.length / 2)])); },
    level() { return Math.max(0, Math.min(1, (db() - (floor + 8)) / 32)); }, close() { stream.getTracks().forEach(t => t.stop()); ac.close().catch(() => {}); } };
}

// =============== 1. STORY SPARK ===============
function storySpark(c) {
  const { h, panel } = c; let step = 0, mistakes = 0; const picks = [null, null, null]; let swapped = false;
  const decks = [STORY.hero, STORY.place, STORY.problem]; const names = ['Who', 'Where', 'Uh-oh!']; const colors = ['#18a34a', '#0ea5e9', '#f26b21'];
  const api = c.mount('cards', { onPick: i => draw(i) }); c.say('g_story');
  const fill = t => t.replace('{h}', picks[0][1]).replace('{p}', picks[1][1]).replace('{x}', picks[2][1]);
  function draw(i) { if (step !== 0 || picks[i]) return; picks[i] = pick(decks[i]); api?.flip(i, picks[i][0], picks[i][1], colors[i]); c.sfx('pop'); renderDraw(); }
  function renderDraw() { c.dots(4, 0); const n = picks.filter(Boolean).length;
    c.promo(n < 3 ? 'Tap the 3 magic cards to draw your story parts!' : 'Ooh, what a mix! Want to swap one card, or build your story?');
    c.hint(() => c.promo('What kind of story would YOU want to hear? Any mix can work. Weird is fun!'));
    panel.innerHTML = ''; const row = h('div', { class: 'opts three' });
    picks.forEach((p, i) => row.append(h('button', { class: 'opt card-btn' + (p ? ' right' : ''), 'data-card': i, onclick: () => { if (!p) draw(i); else if (!swapped && n === 3) { swapped = true; picks[i] = pick(decks[i].filter(x => x !== p)); api?.flip(i, picks[i][0], picks[i][1], colors[i]); c.sfx('pop'); renderDraw(); } } },
      h('small', {}, names[i]), h('span', { class: 'ce' }, p ? p[0] : '❔'), h('span', {}, p ? p[1] : 'Tap to draw'))));
    panel.append(row); if (n === 3) panel.append(h('p', { class: 'muted small center' }, swapped ? 'Swap used!' : 'Tip: tap a card once to swap it (1 swap).'), h('button', { class: 'btn primary', id: 'build', onclick: () => { step = 1; mountain(); } }, 'Build my story ➜')); }
  function mountain() { c.dots(4, 1); const beats = STORY.beats.map((b, i) => ({ ...b, i, text: fill(b.t) })); const order = shuffle(beats); let next = 0; let hintI = 0;
    c.promo('Put the story mountain in order: tap the part that comes first!'); c.hint(() => c.promo(STORY.hints[Math.min(next, 2)]));
    const slots = h('div', { class: 'mountain' }, beats.map((b, i) => h('div', { class: 'mslot', 'data-slot': i, style: `--c:${b.c}` }, h('small', {}, `${i + 1}. ${b.tag}`), h('span', {}, '…'))));
    const grid = h('div', { class: 'opts' });
    order.forEach(b => grid.append(h('button', { class: 'opt beat', 'data-beat': b.i, style: `--c:${b.c}`, onclick: e => {
      if (b.i === next) { c.sfx('good'); const s = slots.children[next]; s.querySelector('span').textContent = b.text; s.classList.add('filled'); e.currentTarget.remove(); next++;
        if (next === 4) setTimeout(hooks, 700); else c.promo(['Nice! What happens next?', 'Yes! Now, how do they try to fix it?', 'Almost at the top... I mean, the end!'][next - 1]); }
      else { c.sfx('soft'); mistakes++; e.currentTarget.classList.add('shake'); setTimeout(() => e.currentTarget?.classList.remove('shake'), 500); c.promo(STORY.hints[Math.min(next, 2)]); } } }, b.text)));
    panel.innerHTML = ''; panel.append(slots, grid); }
  function hooks() { c.dots(4, 2); c.promo('Last trick: pick a HOOK to open your story. Which one makes you lean in?'); c.hint(() => c.promo('If you were in the audience, which first line would make you stop and listen?'));
    panel.innerHTML = ''; const grid = h('div', { class: 'opts' });
    STORY.hooks.forEach(k => grid.append(h('button', { class: 'opt', 'data-hook': k.type, onclick: () => { c.sfx('good'); tell(k); } }, h('b', {}, `${k.e} ${k.type}`), h('br'), `"${k.t}"`))); panel.append(grid); }
  function tell(k) { c.dots(4, 3); const story = [k.t, ...STORY.beats.map(b => fill(b.t))];
    c.promo('Now tell it OUT LOUD to someone at home, or to a mirror. Add your own twists!'); c.hint(() => c.promo('Where could you add a pause, or a funny voice for your hero?'));
    panel.innerHTML = ''; const timer = h('div', { class: 'tellring', style: '--p:0' }, h('b', {}, '45'), h('small', {}, 'sec'));
    let t = 45, iv = setInterval(() => { t--; timer.querySelector('b').textContent = t; timer.style.setProperty('--p', (45 - t) / 45); if (t <= 0) { clearInterval(iv); } }, 1000); cleanup.push(() => clearInterval(iv));
    panel.append(h('div', { class: 'storybox' }, story.map((s, i) => h('p', { class: i === 0 ? 'hook' : '' }, s))), timer,
      h('p', { class: 'center muted small' }, 'How did telling it feel?'),
      h('div', { class: 'row' }, ['😬', '🙂', '🤩'].map(e => h('button', { class: 'btn ghost emo', onclick: () => { clearInterval(iv); finish(e); } }, e))),
      h('button', { class: 'btn primary', id: 'told', onclick: () => { clearInterval(iv); finish('🙂'); } }, 'I told it! 🎉')); }
  function finish(feel) { c.done(mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1, { learned: 'A story climbs a mountain: start, problem, try, ending. And a hook pulls people in!', title: feel === '😬' ? 'Brave! Nerves mean you care.' : undefined }); }
  const cleanup = []; renderDraw(); return () => cleanup.forEach(f => f());
}

// =============== 2. VOICE GYM ===============
function voiceGym(c) {
  const { h, panel } = c; const api = c.mount('balloon'); let mic = null, tapMode = false, held = false, raf = 0, idx = 0, score = 0; c.say('g_voice');
  const cleanup = () => { cancelAnimationFrame(raf); mic?.close(); mic = null; };
  function intro() { c.dots(VOICE.length, 0); c.promo('Your voice is your superpower! I only listen to how LOUD you are. Nothing is recorded.');
    c.hint(() => c.promo('Ready? What does a confident speaker do before the first word? (Hint: think balloon...)'));
    panel.innerHTML = ''; panel.append(h('div', { class: 'privacy' }, '🔒 The mic meter works only on this phone. No recording, no upload.'),
      h('button', { class: 'btn primary', id: 'micon', onclick: startMic }, '🎤 Turn on mic meter'), h('button', { class: 'btn ghost', id: 'tapmode', onclick: () => { tapMode = true; run(); } }, '👆 No mic? Use tap mode')); }
  async function startMic() { try { mic = await openMic(); panel.innerHTML = ''; panel.append(h('p', { class: 'center lead' }, '🤫 Shh... measuring the room')); c.promo('Stay quiet for one second...'); await mic.calibrate(); run(); }
    catch (e) { c.toast('Mic not available. Let\'s use tap mode!'); tapMode = true; run(); } }
  function level() { if (tapMode) return held ? (VOICE[idx].id === 'lion' ? 0.85 : 0.45) : 0; return mic ? mic.level() : 0; }
  function run() { const ch = VOICE[idx]; c.dots(VOICE.length, idx); api?.reset(); api?.setBand(0, 0); let prog = 0, elapsed = 0, phase = 0, pt = 0, speechT = 0, silentT = 0, startT = null, attempts = 0, done = false;
    c.promo(`${ch.e} ${ch.name}: ${ch.goal}`); c.hint(() => c.promo(ch.tip));
    const bar = h('div', { class: 'bar big' }, h('i', { style: 'width:0%' })); const status = h('p', { class: 'center status' }, tapMode ? 'Hold the button while you speak' : 'Speak when ready!');
    const steps = ch.id === 'pause' ? h('div', { class: 'psteps' }, ['🗣️ Part 1', '⏸️ Pause', '🗣️ Part 2'].map(s => h('span', {}, s))) : null;
    panel.innerHTML = ''; panel.append(...[h('div', { class: 'readline' }, ch.line), steps, bar, status].filter(Boolean));
    if (tapMode) { const b = h('button', { class: 'holdbtn', id: 'hold', 'aria-label': 'Hold to speak' }, '🎤 Hold');
      const on = e => { e.preventDefault(); held = true; b.classList.add('on'); }, off = () => { held = false; b.classList.remove('on'); };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('contextmenu', e => e.preventDefault()); panel.append(b); }
    panel.append(h('button', { class: 'btn ghost small', onclick: () => win(1) }, 'Skip this one'));
    if (ch.id === 'steady') api?.setBand(0.25, 0.65);
    let last = performance.now();
    const loop = () => { raf = requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; if (done) return; elapsed += dt; const L = level(); api?.setLevel(L);
      if (ch.id === 'lion') { if (L > 0.6) prog += dt / 1.2; status.textContent = L > 0.6 ? '🦁 ROAR! Keep going!' : L > 0.15 ? 'Louder! From the belly!' : status.textContent; }
      if (ch.id === 'steady') { if (L >= 0.25 && L <= 0.65) { prog += dt / 4; status.textContent = '🎈 Perfect, steady!'; } else if (L > 0.65) { prog = Math.max(0, prog - dt * 0.3); status.textContent = 'Whoa, too loud! Bring it down.'; api?.pop(); } else if (L > 0.08) status.textContent = 'A little louder...'; }
      if (ch.id === 'pause') { const sp = L > 0.15; if (phase === 0) { speechT = sp ? speechT + dt : speechT; if (speechT > 0.6 && !sp) { silentT += dt; if (silentT > 0.25) { phase = 1; silentT = 0; } } else if (sp) silentT = 0; }
        else if (phase === 1) { if (!sp) { silentT += dt; status.textContent = `⏸️ Pausing... ${silentT.toFixed(1)}s`; if (silentT >= 1.6) { phase = 2; speechT = 0; status.textContent = 'Now say part 2!'; } } else { if (silentT < 1.6) { status.textContent = 'Pause a bit longer! Count "one mango, two mango".'; silentT = 0; } } }
        else if (phase === 2) { if (sp) speechT += dt; if (speechT > 0.4) phase = 3; }
        prog = phase / 3; steps && [...steps.children].forEach((s, i) => s.classList.toggle('on', i < phase)); }
      if (ch.id === 'pace') { const sp = L > 0.15; if (sp) { if (startT == null) startT = elapsed; speechT = elapsed; status.textContent = `🗣️ Reading... ${(elapsed - startT).toFixed(1)}s`; }
        if (startT != null && !sp && elapsed - speechT > 1.2) { const d = speechT - startT; attempts++; startT = null;
          if (d < 1.5) { status.textContent = 'Keep reading the whole line!'; }
          else if (d < 6.5 && attempts < 3) { status.textContent = `${d.toFixed(1)}s, whoa, speedy! 🐇 Try once more, a bit slower.`; c.sfx('soft'); }
          else if (d > 14 && attempts < 3) { status.textContent = `${d.toFixed(1)}s, a little slow. 🐌 Try once more?`; c.sfx('soft'); }
          else { prog = 1; status.textContent = `${d.toFixed(1)}s, just right! 🐢✨`; } } else if (startT == null && attempts === 0) prog = 0; }
      prog = Math.min(1, prog); bar.firstChild.style.width = (prog * 100) + '%'; api?.setHeight(prog);
      if (prog >= 1) { done = true; win(elapsed < 12 ? 3 : elapsed < 25 ? 2 : 1); } };
    loop(); }
  function win(s) { cancelAnimationFrame(raf); score += s; c.sfx('good'); c.track('voice', 1); c.promo(['Good try! 💪', 'Nice voice! 🎉', 'WOW! Superstar voice! 🌟'][s - 1]);
    setTimeout(() => { idx++; if (idx < VOICE.length) run(); else { cleanup(); c.done(Math.round(score / VOICE.length), { learned: 'Strong voice from the belly, steady volume, a powerful pause, and a just-right pace.' }); } }, 900); }
  if (c.test) window.__vg = () => ({ held, idx, tapMode, raf });
  intro(); return cleanup;
}

// =============== 3. WORD QUEST ===============
function wordQuest(c) {
  const { h, panel } = c; const api = c.mount('gems'); const qs = shuffle(WORDS).slice(0, 8); let i = 0, first = 0, combo = 0; c.say('g_words'); c.dots(qs.length, 0);
  function render() { const q = qs[i]; let miss = false; c.dots(qs.length, i); const lab = { swap: '💪 Power-up the word', part: '🧩 Word parts', clue: '🔍 Clue hunter' }[q.type];
    c.promo(q.type === 'swap' ? 'Which word makes this sentence stronger?' : q.type === 'part' ? 'Snap the word parts together!' : 'Use the clues around the word!'); c.hint(() => c.promo(q.hint));
    const sent = q.type === 'swap' ? h('p', { class: 'wsent' }, ...q.q.split(q.weak).flatMap((p, k, arr) => k < arr.length - 1 ? [p, h('mark', {}, q.weak)] : [p])) : h('p', { class: 'wsent' }, q.q);
    const grid = h('div', { class: 'opts' }); shuffle(q.opts.map((o, k) => k)).forEach(k => grid.append(h('button', { class: 'opt', 'data-ok': c.test && k === q.a ? '1' : null, onclick: e => {
      if (k === q.a) { c.sfx('good'); e.currentTarget.classList.add('right'); api?.add(); c.state().gems++; if (!miss) { first++; combo++; } grid.querySelectorAll('button').forEach(b => b.disabled = true);
        if (combo >= 3) c.toast(`🔥 Combo x${combo}!`, 1200); setTimeout(() => { if (++i < qs.length) render(); else end(); }, 750); }
      else { c.sfx('soft'); miss = true; combo = 0; e.currentTarget.classList.add('wrong'); e.currentTarget.disabled = true; api?.shake(); c.promo('Hmm! ' + q.hint); } } }, q.opts[k])));
    panel.innerHTML = ''; panel.append(h('div', { class: 'qtag' }, lab, h('span', { class: 'chip' }, `💎 ${i}`)), sent, grid); }
  function end() { c.save(); c.done(starsFrom(first, qs.length), { learned: 'Strong words paint pictures, word parts unlock meaning, and clues reveal new words.' }); }
  render();
}

// =============== 4. FEELINGS DETECTIVE ===============
function feelings(c) {
  const { h, panel } = c; const api = c.mount('face'); c.say('g_feelings');
  const safety = shuffle(FEELINGS.filter(f => f.safety)).slice(0, 2), normal = shuffle(FEELINGS.filter(f => !f.safety)).slice(0, 3); const cases = shuffle([...normal, ...safety]);
  let i = 0, first = 0, total = 0;
  function render() { const f = cases[i]; c.dots(cases.length, i); api?.setFace(f.face); askFeel(f); }
  function ask(f, prompt, opts, ans, hint, then, isKind) { let miss = false; total++; c.promo(prompt); c.hint(() => c.promo(hint));
    const grid = h('div', { class: 'opts' }); shuffle(opts.map((o, k) => k)).forEach(k => grid.append(h('button', { class: 'opt' + (isKind ? ' long' : ''), 'data-ok': c.test && k === ans ? '1' : null, onclick: e => {
      if (k === ans) { c.sfx('good'); e.currentTarget.classList.add('right'); if (!miss) first++; grid.querySelectorAll('button').forEach(b => b.disabled = true); setTimeout(then, 800); }
      else { c.sfx('soft'); miss = true; e.currentTarget.classList.add('wrong'); e.currentTarget.disabled = true; c.promo('Look again, detective! ' + hint); } } }, opts[k])));
    panel.innerHTML = ''; panel.append(h('div', { class: 'case' + (f.safety ? ' safety' : '') }, f.safety ? h('b', {}, '🛡️ Safety case') : h('b', {}, '🕵️ Case ' + (i + 1)), h('p', {}, f.s)), grid); }
  function askFeel(f) { ask(f, 'Look at the clues. How might they feel?', f.opts, f.a, f.hint, () => askKind(f)); }
  function askKind(f) { if (f.face === 'sad' || f.face === 'worried') api?.setFace(f.face);
    ask(f, f.safety ? 'What is the SAFE thing to do?' : 'What would help the most?', f.kind, f.ka, f.safety ? 'Would a safe grown-up want to know about this?' : 'Which answer would make YOU feel better if it were you?', () => {
      if (f.safety) { c.state().shields++; c.save(); c.toast('🛡️ Safety shield +1'); } else api?.setFace('happy');
      setTimeout(() => { if (++i < cases.length) render(); else c.done(starsFrom(first, total), { learned: 'Faces and bodies give feeling clues. Kind words help. If something feels wrong, tell a trusted grown-up.' }); }, 600); }, true); }
  render();
}

// =============== 5. MARKET DAY ===============
function market(c) {
  const { h, panel } = c; const api = c.mount('stall'); c.say('g_market'); let starsSum = 0;
  // Round 1: needs vs wants
  function sortRound() { c.dots(3, 0); const items = shuffle(MARKET.sort).slice(0, 6); let k = 0, first = 0;
    const render = () => { const [e, n, t] = items[k]; let miss = false; c.promo(`Need or want? ${e} ${n}`); c.hint(() => c.promo('Could you live happily without it for a whole month? Then what is it?'));
      api?.setItems([e]); panel.innerHTML = '';
      panel.append(h('div', { class: 'sortcard' }, h('span', { class: 'ce' }, e), h('b', {}, n), h('small', {}, `${k + 1} / ${items.length}`)),
        h('div', { class: 'row bins' }, [['need', '🍞 Need'], ['want', '🎁 Want']].map(([v, l]) => h('button', { class: 'bin', 'data-bin': v, 'data-ok': c.test && v === t ? '1' : null, onclick: ev => {
          if (v === t) { c.sfx('good'); if (!miss) first++; ev.currentTarget.classList.add('right'); setTimeout(() => { if (++k < items.length) render(); else { starsSum += starsFrom(first, items.length); picnic(); } }, 500); }
          else { c.sfx('soft'); miss = true; ev.currentTarget.classList.add('wrong'); setTimeout(() => ev.currentTarget?.classList.remove('wrong'), 500); c.promo('Hmm, think again. Could you live without it for a month?'); } } }, l)))); };
    render(); }
  // Round 2: picnic budget
  function picnic() { c.dots(3, 1); const P = MARKET.picnic; const cart = new Set(); let checks = 0;
    c.promo(P.task); c.hint(() => c.promo(P.hint));
    const total = () => [...cart].reduce((a, i) => a + P.items[i].p, 0);
    const render = () => { const t = total(); panel.innerHTML = ''; api?.setItems([...cart].map(i => P.items[i].e));
      panel.append(h('div', { class: 'budget' }, h('b', {}, `₹${t} / ₹${P.budget}`), h('div', { class: 'bar' + (t > P.budget ? ' over' : '') }, h('i', { style: `width:${Math.min(100, t / P.budget * 100)}%` }))),
        h('div', { class: 'shopgrid' }, P.items.map((it, i) => h('button', { class: 'shopitem' + (cart.has(i) ? ' on' : ''), 'data-item': i, onclick: () => { cart.has(i) ? cart.delete(i) : cart.add(i); c.sfx('pop'); render(); } }, h('span', { class: 'se' }, it.e), h('small', {}, it.n), h('span', { class: 'price' }, `₹${it.p}`)))),
        h('button', { class: 'btn primary', id: 'checkplan', onclick: check }, '✅ Check my plan')); };
    const check = () => { checks++; const t = total(); const items = [...cart].map(i => P.items[i]); const food = items.some(i => i.need === 'food'), drink = items.some(i => i.need === 'drink');
      if (t > P.budget) { c.sfx('soft'); c.promo(`You're ₹${t - P.budget} over budget. Which item could be a "want" you skip?`); return; }
      if (!food) { c.sfx('soft'); c.promo('Your friends will get hungry! What could everyone eat?'); return; }
      if (!drink) { c.sfx('soft'); c.promo('It\'s hot outside! What will 4 friends sip?'); return; }
      c.sfx('good'); api?.coinRain(Math.ceil((P.budget - t) / 10) + 3); starsSum += checks === 1 ? 3 : checks === 2 ? 2 : 1;
      c.promo(`Great plan! You have ₹${P.budget - t} left over${P.budget - t >= 20 ? ' to save!' : '.'}`); setTimeout(lemonade, 1600); };
    render(); }
  // Round 3: lemonade price
  function lemonade() { c.dots(3, 2); const L = MARKET.lemonade; const demand = { 5: 20, 10: 16, 15: 11, 20: 6, 30: 1 }; const tries = []; let best = 0;
    c.promo(L.task + ' You get 3 days to find the best price.'); c.hint(() => c.promo('Does selling MORE cups always mean making MORE money? Compare your days!'));
    const render = () => { panel.innerHTML = ''; api?.setItems(['🍋', '🥤']);
      panel.append(...[h('p', { class: 'center' }, `Day ${Math.min(tries.length + 1, 3)} of 3 · cost ₹${L.cost} per cup`),
        h('div', { class: 'row wrap' }, Object.keys(demand).map(p => h('button', { class: 'btn ghost price-btn', 'data-price': p, disabled: tries.length >= 3, onclick: () => sell(Number(p)) }, `₹${p}`))),
        tries.length ? h('table', { class: 'ltable' }, h('tr', {}, h('th', {}, 'Price'), h('th', {}, 'Cups sold'), h('th', {}, 'Profit')), tries.map(t => h('tr', {}, h('td', {}, `₹${t.p}`), h('td', {}, t.n), h('td', {}, h('b', {}, `₹${t.profit}`))))) : null,
        tries.length >= 3 ? h('button', { class: 'btn primary', id: 'lemdone', onclick: finish }, 'See results ➜') : null].filter(Boolean)); };
    const sell = p => { const n = demand[p]; const profit = n * (p - L.cost); tries.push({ p, n, profit }); best = Math.max(best, profit); c.sfx(profit > 0 ? 'coin' : 'soft'); api?.coinRain(Math.ceil(profit / 15));
      c.promo(profit === 0 ? `${n} cups sold but ₹0 profit! Why do you think that happened?` : `${n} cups × ₹${p - L.cost} profit each = ₹${profit}. Try another price?`); render(); };
    const finish = () => { starsSum += best >= 110 ? 3 : best >= 80 ? 2 : 1; c.done(Math.round(starsSum / 3), { learned: best >= 110 ? 'You found it! Not too cheap, not too pricey: ₹15 earned the most profit.' : 'Profit = (price − cost) × cups sold. The cheapest or priciest price isn\'t always best!' }); };
    render(); }
  sortRound();
}

// =============== 6. FOCUS LANTERNS ===============
function focusLanterns(c) {
  const { h, panel } = c; let target = 'orange', hits = 0, wrong = 0, running = false, t = 0, spawnT = 0, raf = 0, switched = false; const DUR = 40;
  const api = c.mount('lake', { onHit: kind => { if (!running) return; if (kind === target) { hits++; c.sfx('pop'); } else { wrong++; c.sfx('soft'); flash(); } upd(); } }); c.say('g_focus');
  if (c.test) window.__focus = { api, target: () => target, running: () => running };
  const cleanup = () => { cancelAnimationFrame(raf); running = false; };
  const score = h('div', { class: 'fscore' }); const rule = h('div', { class: 'frule' }); const tbar = h('div', { class: 'bar' }, h('i', { style: 'width:100%' }));
  const upd = () => { score.innerHTML = `✅ ${hits} &nbsp; ❌ ${wrong}`; };
  const flash = () => { rule.classList.remove('flash'); void rule.offsetWidth; rule.classList.add('flash'); };
  function intro() { c.dots(2, 0); c.promo('Tap only the AWAKE orange lanterns 🏮. Let the sleepy blue ones float away. Watch out, the rule may switch!');
    c.hint(() => c.promo('Before you tap, ask yourself: is it the right colour? A tiny pause helps!'));
    panel.innerHTML = ''; panel.append(h('div', { class: 'row' }, h('div', { class: 'legend' }, '🧡 Tap'), h('div', { class: 'legend blue' }, '💙 Don\'t tap')), h('button', { class: 'btn primary big', id: 'fstart', onclick: go }, '▶ Start (40 sec)')); }
  function go() { running = true; t = 0; spawnT = 0; hits = 0; wrong = 0; switched = false; target = 'orange'; panel.innerHTML = ''; rule.textContent = '🧡 Tap ORANGE'; rule.className = 'frule'; upd(); panel.append(rule, tbar, score);
    let last = performance.now(); const loop = () => { raf = requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; if (!running) return; t += dt; spawnT -= dt;
      if (!switched && t > DUR / 2) { switched = true; target = 'blue'; rule.textContent = '🔄 SWITCH! Now tap BLUE'; rule.className = 'frule blue flash'; c.sfx('level'); c.promo('Switch! Now the blue ones are the targets!'); }
      if (spawnT <= 0) { api?.spawn(Math.random() < 0.55 ? target : (target === 'orange' ? 'blue' : 'orange'), 1.4 + t / DUR * 1.2); spawnT = Math.max(0.45, 0.9 - t / DUR * 0.4); }
      tbar.firstChild.style.width = Math.max(0, (1 - t / DUR) * 100) + '%'; if (t >= DUR) end(); }; loop(); }
  function end() { running = false; cancelAnimationFrame(raf); api?.clear(); const acc = hits / Math.max(1, hits + wrong); const stars = hits >= 14 && acc >= 0.8 ? 3 : hits >= 8 && acc >= 0.6 ? 2 : 1; breathe(stars, acc); }
  function breathe(stars, acc) { c.dots(2, 1); c.say('breath'); c.promo('Great focus! Now 2 calm balloon breaths. Breathe in as it grows, out as it shrinks.');
    c.hint(() => c.promo('Speakers do this before going on stage. How does your body feel after?'));
    const ball = h('div', { class: 'breath' }, h('span', {}, 'In...')); panel.innerHTML = ''; panel.append(h('p', { class: 'center' }, `You got ${hits} right with ${Math.round(acc * 100)}% accuracy!`), ball, h('button', { class: 'btn ghost small', id: 'skipbreath', onclick: fin }, 'Skip'));
    let n = 0; const iv = setInterval(() => { n++; ball.firstChild.textContent = n % 2 ? 'Out...' : 'In...'; ball.classList.toggle('out', n % 2 === 1); if (n >= 4) fin(); }, 4000);
    let fired = false; function fin() { if (fired) return; fired = true; clearInterval(iv); c.done(stars, { learned: 'Stop-and-check beats rushing. When rules change, good thinkers switch. Calm breaths reset your brain.' }); } }
  intro(); return cleanup;
}

export const GAMES = {
  story: { title: 'Story Spark', start: storySpark }, voice: { title: 'Voice Gym', start: voiceGym }, words: { title: 'Word Quest', start: wordQuest },
  feelings: { title: 'Feelings Detective', start: feelings }, market: { title: 'Market Day', start: market }, focus: { title: 'Focus Lanterns', start: focusLanterns },
};
