'use strict';
// Anonymous play data: which stage, how long, how many deaths, phone or computer. No name and no player id: the number of a visit is made up when the page opens
// and forgotten when it closes. Only on the real site, only while it is switched on in the settings.
const STATS = (() => {
  const URL_ = 'https://dsajgvtrafycvonqxmbb.supabase.co/rest/v1/nerofumo_events', KEY = 'sb_publishable_K1KW5vyTegzzGzFarQ3yqQ_swd8NZfZ', // this key can only add rows, never read them
    SITES = ['hossys.github.io'], loc = typeof location === 'object' ? location : {}, here = SITES.includes(loc.hostname), test = /[?&]test\b/.test(loc.search || ''), build = ((document.currentScript && document.currentScript.src || '').split('?v=')[1] || '').slice(0, 12) || null;
  let on = true; try { const v = localStorage.getItem('soot2_stats'); on = v === null ? !(navigator.globalPrivacyControl || navigator.doNotTrack === '1') : v === 'true'; } catch (e) { }
  const visit = here ? (crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16))) : null;
  let n = 0, queue = [], now = null, timer = 0, told = false, newly = false;
  const device = () => matchMedia('(pointer:coarse)').matches ? Math.min(screen.width, screen.height) < 600 ? 'phone' : 'tablet' : 'computer';
  const add = (kind, o = {}) => { if (!here || !on || n > 4900) return; queue.push({ visit, n: n++, kind, chapter: null, stage: null, secs: null, deaths: null, causes: null, first: null, device: null, build: null, test, ...o }); if (queue.length > 200) queue.shift(); if (!timer) timer = setTimeout(send, 15000); };
  function send() { clearTimeout(timer); timer = 0; if (!queue.length || !on) return; const q = queue.splice(0, 60), again = () => { queue = q.concat(queue).slice(-200); if (!timer) timer = setTimeout(send, 60000); }; try { fetch(URL_, { method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(q) }).then(r => { if (r.status >= 500) again(); }, again); } catch (e) { } if (queue.length) send(); }
  const sum = first => ({ chapter: now.chapter, stage: now.stage, secs: Math.min(36000, Math.round(now.secs)), deaths: Math.min(2000, now.deaths), causes: now.deaths ? now.causes : null, first });
  const api = { here, get on() { return on; },
    // he comes to a stage. If he was in another one until now, he has passed that one
    at(chapter, c) { if (!told) { told = true; add('start', { first: fresh, device: device(), build }); } if (now && now.chapter === chapter && now.stage === c + 1) return; if (now) add('stage', sum(newly)); newly = false; now = { chapter, stage: c + 1, secs: 0, deaths: 0, causes: {} }; },
    newly() { newly = true; }, tick(s) { if (now) now.secs += Math.min(1, s); }, died(kind) { if (!now) return; now.deaths++; now.causes[kind] = (now.causes[kind] || 0) + 1; },
    left(gone) { if (now && now.secs > 1) add('left', sum(null)); if (gone) now = null; send(); },
    end(first) { if (now) add('stage', sum(first)); now = null; add('end', { first }); send(); },
    turn(v) { if (!v) { queue = []; clearTimeout(timer); timer = 0; } on = v; try { localStorage.setItem('soot2_stats', String(v)); } catch (e) { } } };
  let fresh = true; try { fresh = !localStorage.getItem('soot2_save') && !localStorage.getItem('soot2_done'); } catch (e) { }
  if (here) { document.addEventListener('visibilitychange', () => { if (document.hidden) api.left(); }); addEventListener('pagehide', () => send()); }
  return api;
})();
