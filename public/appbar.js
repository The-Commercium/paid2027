/*
 * Commercium app bar: a slim "get the app" bar at the top of the page for phone visitors.
 * One file shared by the app sites (sebakapp.com, 369.zone, slideforge.cloud, threeseal.com).
 * Source of truth: commercium-site shared/appbar/appbar.js; shared/appbar/sync.sh copies it into each site.
 *
 *   <script src="/appbar.js" defer
 *     data-name="369 Zone" data-icon="/apple-touch-icon.png"
 *     data-ios="https://apps.apple.com/app/id6766279258"
 *     data-android="https://play.google.com/store/apps/details?id=com.commercium.tesla"></script>
 *
 * Optional: data-sub-ios, data-sub-android, data-get, data-close (localised labels);
 *           data-bg, data-ink, data-muted, data-line, data-btn, data-btn-ink (colours, CSS variables work).
 *
 * Who sees it: Android phones (when data-android is set) and iPhones outside Safari (Chrome, and the
 * in-app browsers of Instagram, TikTok and Facebook). iPhone Safari is skipped when the page carries an
 * apple-itunes-app meta tag, because Apple draws its own Smart App Banner there. Desktops never see it.
 * Closing hides it for 14 days on that browser. Google Play links get a utm referrer for the Play Console.
 * Styles are set through the CSSOM, so a strict style-src or script-src 'self' CSP needs no change.
 */
(function () {
  var me = document.currentScript;
  if (!me) return;
  var d = me.dataset, ua = navigator.userAgent, url, sub;
  var key = 'appbar-hidden:' + (d.name || location.host);
  try { if (+localStorage.getItem(key) > Date.now()) return; } catch (e) {}

  if (/Android/i.test(ua)) {
    url = d.android;
    sub = d.subAndroid || 'Get it on Google Play';
  } else if (/iPhone|iPod/.test(ua)) {
    var safari = /Version\/[\d.]+.*Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
    if (safari && document.querySelector('meta[name="apple-itunes-app"]')) return;
    url = d.ios;
    sub = d.subIos || 'Download on the App Store';
  }
  if (!url) return;
  if (/play\.google\.com/.test(url) && !/[?&]referrer=/.test(url)) {
    url += (url.indexOf('?') < 0 ? '?' : '&') + 'referrer=' +
      encodeURIComponent('utm_source=' + location.hostname + '&utm_medium=appbar');
  }

  function el(tag, css, text) {
    var n = document.createElement(tag);
    for (var k in css) n.style.setProperty(k, css[k]);
    if (text) n.textContent = text;
    return n;
  }

  var bar = el('div', {
    display: 'flex', 'align-items': 'center', gap: '12px', 'box-sizing': 'border-box', width: '100%',
    padding: '10px 14px', 'padding-top': 'calc(10px + env(safe-area-inset-top, 0px))',
    background: d.bg || '#ffffff', color: d.ink || '#111111',
    'border-bottom': '1px solid ' + (d.line || 'rgba(0,0,0,.1)'),
    'font-family': 'inherit', 'line-height': '1.25', position: 'relative', 'z-index': '60',
  });
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', d.name || 'App');

  var close = el('button', {
    flex: 'none', width: '28px', height: '44px', margin: '0 0 0 -6px', padding: '0', border: '0',
    background: 'none', color: d.muted || '#777777', 'font-size': '22px', 'line-height': '1', cursor: 'pointer',
  }, '×');
  close.type = 'button';
  close.setAttribute('aria-label', d.close || 'Close');

  var icon = el('img', { flex: 'none', width: '44px', height: '44px', 'border-radius': '11px' });
  icon.src = d.icon || '/apple-touch-icon.png';
  icon.alt = '';
  icon.width = icon.height = 44;

  var text = el('span', { flex: '1', 'min-width': '0', display: 'flex', 'flex-direction': 'column', gap: '2px' });
  var name = el('b', {
    'font-size': '15px', 'font-weight': '600', 'white-space': 'nowrap', overflow: 'hidden', 'text-overflow': 'ellipsis',
  }, d.name || document.title);
  var line = el('small', { 'font-size': '12.5px', color: d.muted || '#666666' }, sub);
  text.appendChild(name);
  text.appendChild(line);

  var get = el('a', {
    flex: 'none', padding: '8px 18px', 'border-radius': '999px', background: d.btn || '#111111',
    color: d.btnInk || '#ffffff', 'text-decoration': 'none', 'font-weight': '600', 'font-size': '14px',
  }, d.get || 'Get');
  get.href = url;
  get.target = '_blank';
  get.rel = 'noopener';

  close.addEventListener('click', function () {
    bar.remove();
    try { localStorage.setItem(key, String(Date.now() + 12096e5)); } catch (e) {}
  });

  bar.appendChild(close);
  bar.appendChild(icon);
  bar.appendChild(text);
  bar.appendChild(get);

  function mount() {
    var b = document.body, first = b.firstElementChild;
    // Keep a "skip to content" link first in the tab order.
    while (first && first.matches('a[href^="#"]')) first = first.nextElementSibling;
    b.insertBefore(bar, first);
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
