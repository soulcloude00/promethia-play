// Finger-friendly drag and drop (pointer events + a ghost that follows the finger). Taps still work as clicks.
// draggable(el, { targets: () => [elements], drop: (target, el) => true|false, onStart, onEnd })
export function draggable(el, opts) {
  el.classList.add('dnd-item'); let st = null;
  const cleanup = () => { document.querySelectorAll('.dnd-over').forEach(x => x.classList.remove('dnd-over')); };
  const targetAt = (x, y) => { const list = opts.targets(); let best = null;
    const hit = document.elementFromPoint(x, y); if (hit) best = list.find(t => t === hit || t.contains(hit)) || null;
    if (!best) { // forgiving: nearest target within 40px of the finger
      let bd = 40; for (const t of list) { const r = t.getBoundingClientRect(); const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom); const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = t; } } }
    return best; };
  el.addEventListener('pointerdown', e => { if (el.disabled || e.button > 0) return; st = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false }; try { el.setPointerCapture(e.pointerId); } catch {} });
  el.addEventListener('pointermove', e => { if (!st || e.pointerId !== st.id) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.drag) { if (Math.hypot(dx, dy) < 8) return; st.drag = true; const r = el.getBoundingClientRect(); st.r = r;
      const g = el.cloneNode(true); g.removeAttribute('id'); g.classList.add('dnd-ghost'); g.classList.remove('selected'); g.style.width = r.width + 'px'; g.style.height = r.height + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.transformOrigin = `${st.x - r.left}px ${st.y - r.top}px`; document.body.append(g); st.g = g;
      el.classList.add('dnd-src'); opts.onStart?.(el); }
    e.preventDefault(); st.g.style.transform = `translate(${dx}px, ${dy - (opts.lift || 0)}px) rotate(${Math.max(-6, Math.min(6, dx / 30))}deg) scale(${opts.ghostScale || 1.06})`;
    cleanup(); const t = targetAt(e.clientX, e.clientY); if (t) t.classList.add('dnd-over'); st.over = t; });
  const end = (e, cancel) => { if (!st || (e && e.pointerId !== st.id)) return; const s = st; st = null; if (!s.drag) return;
    // swallow the click that follows a drag
    const swallow = ev => { ev.stopPropagation(); ev.preventDefault(); }; el.addEventListener('click', swallow, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', swallow, { capture: true }), 50);
    cleanup(); const t = cancel ? null : s.over; const ok = t ? opts.drop(t, el) : false; const g = s.g;
    if (ok) { const r = t.getBoundingClientRect(); g.classList.add('dnd-snap'); g.style.transform = `translate(${r.left + r.width / 2 - s.r.left - s.r.width / 2}px, ${r.top + r.height / 2 - s.r.top - s.r.height / 2}px) scale(.5)`; g.style.opacity = '0'; setTimeout(() => g.remove(), 220); }
    else { g.classList.add('dnd-back'); g.style.transform = 'translate(0,0) rotate(0) scale(1)'; setTimeout(() => { g.remove(); el.classList.remove('dnd-src'); }, 320); }
    if (ok) el.classList.remove('dnd-src'); opts.onEnd?.(el, ok); };
  el.addEventListener('pointerup', e => end(e, false)); el.addEventListener('pointercancel', e => end(e, true));
  return el;
}
