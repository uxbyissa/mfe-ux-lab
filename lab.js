/* Lab driver injected into every built shell (cloud demo).
   Runs before Angular: sets <base>, picks the first route, captures errors,
   then (when asked) walks the 3 pages in order and measures the primary button. */
(function () {
  var dir = location.pathname.replace(/[^/]*$/, '');
  var b = document.createElement('base'); b.href = dir; document.head.appendChild(b);

  var errs = window.__labErrors = [];
  var oe = console.error.bind(console);
  function txt(a) { try { return a && a.message ? a.message : typeof a === 'string' ? a : String(a); } catch (e) { return '?'; } }
  console.error = function () { errs.push(Array.prototype.map.call(arguments, txt).join(' ')); oe.apply(null, arguments); };
  addEventListener('error', function (e) { errs.push(txt(e.error || e.message)); });
  addEventListener('unhandledrejection', function (e) { errs.push(txt(e.reason)); });

  var q = new URLSearchParams(location.search);
  var plan = null;
  try { plan = JSON.parse(sessionStorage.getItem('labPlan') || 'null'); } catch (e) {}
  if (q.get('tag')) plan = { tag: q.get('tag'), mode: q.get('mode') || 'one', i: +(q.get('i') || 0), order: (q.get('order') || 'products,cart,account').split(','), speed: q.get('speed') || 'watch', back: q.get('back') || '../../' };
  var start = (plan && plan.order[0]) || q.get('start') || 'products';
  history.replaceState(null, '', dir + start);
  if (!plan) return;

  var AR = { products: 'المنتجات', cart: 'السلة', account: 'الحساب' };
  var SEL = { products: 'mfe-products-page', cart: 'mfe-cart-page', account: 'mfe-account-page' };
  var NEW = { bg: 'rgb(124, 58, 237)', radius: '12px' }, OLD = { bg: 'rgb(37, 99, 235)', radius: '4px' };
  var ORDERS = [['products','cart','account'],['products','account','cart'],['cart','products','account'],['cart','account','products'],['account','products','cart'],['account','cart','products']];
  var slow = plan.speed === 'watch';
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function deepAll(root, sel, out) {
    out = out || [];
    root.querySelectorAll(sel).forEach(function (e) { out.push(e); });
    root.querySelectorAll('*').forEach(function (e) { if (e.shadowRoot) deepAll(e.shadowRoot, sel, out); });
    return out;
  }
  function inPage(route, sel) {
    var pg = deepAll(document, SEL[route])[0];
    return pg ? deepAll(pg, sel) : [];
  }

  var bar, css = document.createElement('style');
  css.textContent = '#labbar{position:fixed;inset:auto 0 0 0;z-index:99999;pointer-events:none;font:600 15px/1.5 "IBM Plex Sans Arabic",Tahoma,sans-serif;direction:rtl;color:#fff;padding:12px max(5vw,16px) calc(12px + env(safe-area-inset-bottom,0px));white-space:pre-line;box-shadow:0 -6px 20px rgba(0,0,0,.25)}#labbar a,#labbar button{pointer-events:auto}#labbar .acts{margin-top:8px;display:flex;gap:8px;flex-wrap:wrap}#labbar a{display:inline-block;background:#fff;color:#111;border-radius:8px;padding:8px 14px;text-decoration:none;font-weight:700;min-height:40px}.labhl{outline:4px solid #ffb400!important;outline-offset:3px!important}';
  document.head.appendChild(css);
  function say(text, color, actions) {
    if (!bar) { bar = document.createElement('div'); bar.id = 'labbar'; document.body.appendChild(bar); }
    bar.style.background = color;
    bar.textContent = text;
    if (actions) {
      var d = document.createElement('div'); d.className = 'acts';
      actions.forEach(function (a) { var el = document.createElement('a'); el.href = a[1]; el.textContent = a[0]; d.appendChild(el); });
      bar.appendChild(d);
    }
  }

  async function measure(route) {
    var t0 = Date.now(), ok = false;
    while (Date.now() - t0 < 7000) { if (inPage(route, '[data-ui="heading"]').length) { ok = true; break; } await wait(150); }
    var btn = null, ver = '-';
    if (ok) {
      await wait(250);
      var el = inPage(route, '[data-ui="btn-primary"]')[0];
      if (el) { var cs = getComputedStyle(el); btn = { bg: cs.backgroundColor, radius: cs.borderRadius }; if (slow) { el.classList.add('labhl'); } }
      var vs = inPage(route, '[data-ds-version]').map(function (e) { return e.getAttribute('data-ds-version'); });
      vs = vs.filter(function (v, i) { return vs.indexOf(v) === i; });
      if (vs.length) ver = vs.join('|');
    }
    var look = !btn ? 'none' : btn.bg === NEW.bg && btn.radius === NEW.radius ? 'new' : btn.bg === OLD.bg && btn.radius === OLD.radius ? 'old' : 'other';
    return { route: route, rendered: ok, look: look, btn: btn, version: ver };
  }

  async function run() {
    await wait(300);
    var order = plan.order, head = (plan.mode === 'all' ? 'ترتيب ' + (plan.i + 1) + ' من 6:  ' : 'الترتيب:  ') + order.map(function (r) { return AR[r]; }).join('  ←  ');
    say(head + '\nبفتح ' + AR[order[0]] + '…', '#33415c');
    var pages = [];
    for (var i = 0; i < order.length; i++) {
      var route = order[i];
      if (i > 0) {
        var a = Array.prototype.find.call(document.querySelectorAll('nav a'), function (x) { return (x.getAttribute('href') || '').replace(/\/$/, '').endsWith('/' + route); });
        say(head + '\nبضغط على "' + AR[route] + '" بالقائمة…', '#33415c');
        if (slow) await wait(700);
        if (a) a.click();
      }
      var p = await measure(route);
      pages.push(p);
      var lookTxt = p.look === 'new' ? 'جديد: بنفسجي 12px' : p.look === 'old' ? 'قديم: أزرق 4px' : p.btn ? p.btn.bg + ' ' + p.btn.radius : '?';
      var line = p.rendered ? 'صفحة ' + (i + 1) + ': ' + AR[route] + ' ظهرت ✓   ·   الزر الأساسي ' + lookTxt + (p.version !== '-' ? '   ·   ui-lib ' + p.version : '')
        : 'صفحة ' + (i + 1) + ': ' + AR[route] + ' ما ظهرت ✕   ·   ' + (errs[errs.length - 1] || 'ما تحمّلت').split('\n')[0].slice(0, 140);
      say(head + '\n' + line, p.rendered ? (p.look === 'new' ? '#1B7A43' : '#8A5A00') : '#B3261E');
      if (slow) await wait(1800); else await wait(200);
    }
    var state = plan.tag.split('-').slice(1).join('-');
    var target = state === 'base' ? 'old' : 'new', outcome;
    if (pages.some(function (p) { return !p.rendered; })) outcome = 'broken';
    else if (pages.every(function (p) { return p.look === target; })) outcome = 'consistent';
    else if (pages.every(function (p) { return p.look === pages[0].look; })) outcome = 'outdated';
    else outcome = 'inconsistent';
    var cart = pages.filter(function (p) { return p.route === 'cart'; })[0];
    var silent = /^[CD]-r1/.test(plan.tag) && cart && cart.rendered && cart.version === '1.1.0';
    var err = (errs.filter(function (e) { return /Unsatisf|version|Error/i.test(e); })[0] || errs[0] || '').split('\n')[0].slice(0, 240);
    var res = { order: order, pages: pages, outcome: outcome, silent: silent, error: err };
    var all = {};
    try { all = JSON.parse(localStorage.getItem('labResults') || '{}'); } catch (e) {}
    var key = plan.tag;
    all[key] = all[key] || { tag: key, orders: {} };
    all[key].orders[order.join('>')] = res; all[key].at = Date.now();
    try { localStorage.setItem('labResults', JSON.stringify(all)); } catch (e) {}
    var verdict = { consistent: 'متسق ✓', broken: 'مكسور ✕', inconsistent: 'غير متسق', outdated: 'قديم بالتساوي' }[outcome];
    var color = outcome === 'consistent' ? '#1B7A43' : outcome === 'broken' ? '#B3261E' : '#8A5A00';
    var msg = head + '\nالنتيجة: ' + verdict + (silent ? '  ·  السلة انرفعت بصمت لـ 1.1.0 (فريقها ما حدّث)' : '') + (outcome === 'broken' && err ? '\nالخطأ: ' + err : '');
    var back = plan.back + '#' + plan.tag;
    if (plan.mode === 'all' && plan.i < 5) {
      say(msg + '\nالترتيب الجاي بعد لحظة…', color);
      await wait(slow ? 2200 : 400);
      var next = { tag: plan.tag, mode: 'all', i: plan.i + 1, order: ORDERS[plan.i + 1], speed: plan.speed, back: plan.back };
      try { sessionStorage.setItem('labPlan', JSON.stringify(next)); } catch (e) {}
      location.replace(dir + 'index.html?tag=' + next.tag + '&mode=all&i=' + next.i + '&order=' + next.order.join(',') + '&speed=' + next.speed + '&back=' + encodeURIComponent(next.back));
      return;
    }
    try { sessionStorage.removeItem('labPlan'); } catch (e) {}
    if (plan.mode === 'all') { say(msg + '\nخلصت الست ترتيبات. برجع للوحة…', color); await wait(slow ? 1800 : 500); location.href = back; return; }
    say(msg, color, [['رجوع للوحة النتائج', back]]);
  }
  try { sessionStorage.removeItem('labPlan'); } catch (e) {}
  if (document.readyState === 'complete') run(); else addEventListener('load', run);
})();
