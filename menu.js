'use strict';
// The words around the game: title menu, chapters, pause, chapter cards. The game calls UI; UI calls GAME.
const UI = (() => {
  const $ = s => document.querySelector(s), get = k => { try { return JSON.parse(localStorage.getItem('soot2_' + k)); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem('soot2_' + k, JSON.stringify(v)); } catch (e) { } };
  const FRESH = (document.currentScript.src.split('?')[1] || '').replace(/^(.)/, '?$1'), COUNT = {}, FIRST = {}; let total = 0; for (const n of ORDER) { FIRST[n] = total; total += COUNT[n] = LEVELS[n]().checks.length; }
  let lang = get('lang') || ((navigator.language || '').toLowerCase().startsWith('fa') ? 'fa' : 'en'), T = TEXT[lang], open = null, from = null;
  // How far he has been is kept chapter by chapter, by name, so that an update may put a new chapter anywhere without anyone losing his place.
  let done = get('done'); if (!done) { done = {}; const OLD = { forest: 13, swamp: 11, valley: 11, village: 11, street: 10, house: 5, under: 12, factory: 12, roofs: 10, snow: 5 }, r = get('reach') ?? (get('save') ? 100 : 0); let f = 0; for (const n in OLD) { if (r > f) done[n] = Math.min(OLD[n], r - f); f += OLD[n]; } put('done', done); }
  const did = n => Math.min(COUNT[n], done[n] || 0), free = n => n === ORDER[0] || did(n) > 0 || ORDER.slice(ORDER.indexOf(n) + 1).some(q => did(q)), fresh_ = n => !did(n) && ORDER.slice(ORDER.indexOf(n) + 1).some(q => did(q));
  // where 'continue' leads: to his last place, and after the very end to the first chapter he has not seen yet
  const place = () => { const s = get('save'), z = ORDER[ORDER.length - 1], n = s && s.level === z && s.check >= COUNT[z] - 1 && ORDER.find(fresh_); return n ? { level: n, check: 0 } : s; };
  const nth = n => ORDER.indexOf(n) + 1, name = n => NAMES[n][lang === 'fa' ? 1 : 0], at = (n, c) => FIRST[n] + c + 1;
  const item = (id, main, small) => `<button data-go="${id}"><b>${main}</b>${small ? `<i>${small}</i>` : ''}</button>`;
  const sound = () => item('sound', `${T.sound} <u>${Snd_().muted ? T.off : T.on}</u>`), Snd_ = () => GAME.sound, where = (n, c) => `${T.chapter(nth(n))} · ${name(n)}`;
  function words() { document.documentElement.lang = lang; T = TEXT[lang]; const u = $('#ui'); u.dir = T.dir; u.className = lang; const h = $('h1'); h.textContent = T.title; h.className = h.className.replace(/\bfa\b/, '').trim(); if (lang === 'fa') h.classList.add('fa'); $('#pause').setAttribute('aria-label', TEXT.en.home); }
  function paint() { // whichever page is open
    const box = $('#page'); box.hidden = !open; box.className = open || ''; if (!open) { box.innerHTML = ''; return; } const s = place();
    if (open === 'main') box.innerHTML = `<nav>${s && LEVELS[s.level] && (s.level !== ORDER[0] || s.check) ? item('cont', T.cont, `${T.stage} ${T.num(at(s.level, s.check))}`) : ''}${item('fresh', T.fresh)}${item('chapters', T.chapters, (k => k ? `<em>${T.num(k)} ${T.new}</em>` : '')(ORDER.filter(fresh_).length))}${sound()}${item('lang', TEXT[lang === 'fa' ? 'en' : 'fa'].dir === 'rtl' ? `<span class="fa">${T.other}</span>` : `<span class="en">${T.other}</span>`)}</nav>`;
    if (open === 'pause') { const S = GAME.S; box.innerHTML = `<header><small>${T.chapter(nth(S.name))}</small><strong>${name(S.name)}</strong><small>${T.stage} ${T.num(at(S.name, S.check))} ${T.of} ${T.num(total)}</small></header><nav>${item('resume', T.resume)}${item('again', T.again)}${item('chapters', T.chapters)}${sound()}${item('home', T.home)}</nav>`; }
    if (open === 'chapters') box.innerHTML = `<div class="bar">${item('back', T.back)}<strong>${T.chapters}</strong></div><div class="grid">${ORDER.map(n => { const ok = free(n); return `<button class="ch" data-ch="${n}" ${ok ? '' : 'disabled'}><span class="pic" ${ok ? `style="background-image:url(assets/ch_${n}.webp${FRESH})"` : ''}></span><small>${T.chapter(nth(n))}${fresh_(n) ? ` <em>${T.new}</em>` : ''}</small><b>${ok ? name(n) : '· · ·'}</b><span class="line"><span style="width:${did(n) / COUNT[n] * 100}%"></span></span></button>`; }).join('')}</div>`;
    const first = box.querySelector('nav button'); if (first && !GAME.S.touch) first.focus({ preventScroll: true });
  }
  // An open page finds out by itself that there is an update, and takes it when it is back at the menu
  const newer = () => { if (!FRESH) return; fetch('version.json', { cache: 'no-store' }).then(r => r.json()).then(j => { let was; try { was = sessionStorage.getItem('soot2_v'); if (j.v && '?v=' + j.v !== FRESH && was !== j.v && GAME.S.mode === 'menu') { sessionStorage.setItem('soot2_v', j.v); location.reload(); } } catch (e) { } }).catch(() => { }); };
  const show = p => { if (p === 'main' && open !== 'chapters') newer(); open = p; paint(); $('#pause').hidden = !!p || GAME.S.mode !== 'play'; document.querySelector('#app').classList.toggle('paged', !!p); };
  const act = { cont() { const s = place(); GAME.go(s.level, s.check || 0, true); }, fresh() { GAME.fresh(); }, chapters() { from = open; show('chapters'); }, back() { show(from || 'main'); }, sound() { const s = Snd_(); s.start(); s.mute(!s.muted); paint(); }, lang() { lang = lang === 'fa' ? 'en' : 'fa'; put('lang', lang); words(); paint(); }, resume() { GAME.pause(false); }, again() { GAME.again(); }, home() { GAME.home(); } };
  document.addEventListener('click', e => { const b = e.target.closest('#ui button'); if (!b || b.disabled || GAME.S.busy) return; if (b.dataset.ch) GAME.go(b.dataset.ch, 0, true); else act[b.dataset.go]?.(); });
  document.addEventListener('keydown', e => { if (!open) return; const l = [...document.querySelectorAll('#page button:not([disabled])')], i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowRight: T.dir === 'rtl' ? -1 : 1, ArrowUp: -1, ArrowLeft: T.dir === 'rtl' ? 1 : -1 }[e.code]; if (d) { e.preventDefault(); l[(i + d + l.length) % l.length]?.focus(); } if (e.code === 'Escape' && open === 'chapters') { e.stopImmediatePropagation(); act.back(); } });
  let clock = 0; const flash = (el, ms) => { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(el.t_); el.t_ = setTimeout(() => el.classList.remove('on'), ms); };
  return { words, show, get open() { return open; }, total, at, nth,
    reached(n, c) { if (c + 1 > (done[n] || 0)) { done[n] = c + 1; put('done', done); } },
    card(n) { const c = $('#card'); c.innerHTML = `<small>${T.chapter(nth(n))}</small><strong>${name(n)}</strong>`; c.className = lang; flash(c, 4200); },
    stage(n, c) { const e = $('#mark'); e.innerHTML = `${T.num(at(n, c))}<i> ${T.of} ${T.num(total)}</i>`; flash(e, 2600); },
    end(done) { const c = $('#card'); c.innerHTML = `<strong>${T.end}</strong>`; c.className = lang + ' end'; flash(c, 6000); setTimeout(done, 5200); } };
})();
