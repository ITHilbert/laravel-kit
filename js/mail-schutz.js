/* laravel-kit mail-schutz: macht aus [data-kit-mail] einen mailto-Link (Spec mail-schutz). Klassisches Skript ohne Abhängigkeiten. */
(function (w, d) {
  'use strict';
  var A = 'data-kit-mail';

  function adresse(k) {
    if (!/^(?:[0-9a-f]{2}){2,}$/i.test(k)) return null;
    var s = parseInt(k.slice(0, 2), 16), b = [];
    if (!s) return null;
    for (var i = 2; i < k.length; i += 2) b.push(parseInt(k.slice(i, i + 2), 16) ^ s);
    try {
      var a = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(b));
    } catch (e) {
      return null;
    }
    return a.indexOf('@') > 0 ? a : null;
  }

  function eins(el) {
    var a = adresse(el.getAttribute(A) || ''), l = el;
    if (!a) return;
    if (el.tagName !== 'A') {
      if (!el.parentNode) return;
      l = d.createElement('a');
      for (var i = 0; i < el.attributes.length; i++) l.setAttribute(el.attributes[i].name, el.attributes[i].value);
      while (el.firstChild) l.appendChild(el.firstChild);
      el.parentNode.replaceChild(l, el);
    }
    var b = l.getAttribute(A + '-betreff'), v = l.getAttribute(A + '-aria');
    l.setAttribute('href', 'mailto:' + a + (b ? '?subject=' + encodeURIComponent(b) : ''));
    (l.querySelector('[' + A + '-text]') || l).textContent = l.getAttribute(A + '-anzeige') || a;
    if (v) l.setAttribute('aria-label', v.split('{adresse}').join(a));
    [A, A + '-betreff', A + '-anzeige', A + '-aria'].forEach(function (n) { l.removeAttribute(n); });
  }

  function init(wurzel) {
    var r = wurzel || d;
    if (r.matches && r.matches('[' + A + ']')) eins(r);
    var n = r.querySelectorAll('[' + A + ']');
    for (var i = 0; i < n.length; i++) eins(n[i]);
  }

  w.kitMailSchutz = { init: init };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { init(d); });
  else init(d);
})(window, document);
