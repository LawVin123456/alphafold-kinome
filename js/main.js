/* AlphaFold Kinome 網頁版簡報：翻頁、目錄、影片 */
(function () {
  'use strict';
  var deck = document.getElementById('deck');
  var slides = Array.prototype.slice.call(deck.querySelectorAll('.slide'));
  var total = slides.length;
  var cur = 0;
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var tocBtn = document.getElementById('tocbtn');
  var pgno = document.getElementById('pgno');
  var bar = document.getElementById('bar');
  var toc = document.getElementById('toc');
  var tocClose = document.getElementById('tocclose');
  var video = document.getElementById('video');
  var BASE_TITLE = 'AlphaFold Kinome';

  function clampPage(n) { n = parseInt(n, 10); if (isNaN(n)) return 1; return Math.min(total, Math.max(1, n)); }
  function pageFromHash() {
    var m = /^#?(\d+)$/.exec(location.hash || '');
    return m ? clampPage(m[1]) : 1;
  }
  function show(n, opts) {
    n = clampPage(n);
    var changed = (n - 1) !== cur;
    cur = n - 1;
    slides.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
    pgno.textContent = n + ' / ' + total;
    bar.style.width = (n / total * 100) + '%';
    prevBtn.disabled = n === 1;
    nextBtn.disabled = n === total;
    document.title = n + '/' + total + '｜' + slides[cur].getAttribute('data-title') + '｜' + BASE_TITLE;
    if (video && !slides[cur].contains(video) && !video.paused) { try { video.pause(); } catch (e) {} }
    if (changed && (!opts || !opts.keepScroll)) window.scrollTo(0, 0);
    Array.prototype.forEach.call(toc.querySelectorAll('button[data-go]'), function (b) {
      if (+b.getAttribute('data-go') === n) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
  }
  function go(n) {
    n = clampPage(n);
    if (('#' + n) !== location.hash) { location.hash = '#' + n; }
    show(n);
  }
  window.addEventListener('hashchange', function () { var n = pageFromHash(); if (n - 1 !== cur) show(n); });
  prevBtn.addEventListener('click', function () { go(cur); });
  nextBtn.addEventListener('click', function () { go(cur + 2); });

  /* 鍵盤左右鍵 */
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (!toc.hidden) { if (ev.key === 'Escape') { closeToc(); ev.preventDefault(); } return; }
    var t = ev.target;
    if (t && (t.closest && t.closest('video, input, textarea, select'))) return;
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { go(cur + 2); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { go(cur); ev.preventDefault(); }
    else if (ev.key === 'Home') { go(1); ev.preventDefault(); }
    else if (ev.key === 'End') { go(total); ev.preventDefault(); }
  });

  /* 手機左右滑動：起點在影片、影片控制列、目錄或底部導覽列內就不翻頁 */
  function noSwipe(el) { return !!(el && el.closest && el.closest('video, .video-fig, .noswipe, .toc, #controls, .topbar, input, textarea, select')); }
  var tx = 0, ty = 0, tt = 0, tracking = false;
  document.addEventListener('touchstart', function (ev) {
    tracking = false;
    if (ev.touches.length !== 1 || !toc.hidden) return;
    if (noSwipe(ev.target)) return;
    tx = ev.touches[0].clientX; ty = ev.touches[0].clientY; tt = Date.now(); tracking = true;
  }, { passive: true });
  document.addEventListener('touchmove', function (ev) {
    if (tracking && ev.touches.length !== 1) tracking = false;
  }, { passive: true });
  document.addEventListener('touchend', function (ev) {
    if (!tracking) return; tracking = false;
    if (!toc.hidden) return;
    var t = ev.changedTouches[0];
    var dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5 || Date.now() - tt > 900) return;
    if (dx < 0) go(cur + 2); else go(cur);
  }, { passive: true });
  document.addEventListener('touchcancel', function () { tracking = false; }, { passive: true });

  /* 目錄 */
  var lastFocus = null;
  function openToc() { lastFocus = document.activeElement; toc.hidden = false; tocBtn.setAttribute('aria-expanded', 'true'); var c = toc.querySelector('button[aria-current]') || tocClose; c.focus(); }
  function closeToc() { toc.hidden = true; tocBtn.setAttribute('aria-expanded', 'false'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  tocBtn.addEventListener('click', openToc);
  tocClose.addEventListener('click', closeToc);
  toc.addEventListener('click', function (ev) { if (ev.target === toc) closeToc(); });
  toc.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('button[data-go]');
    if (b) { var n = +b.getAttribute('data-go'); closeToc(); go(n); }
  });
  toc.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Tab') return;
    var f = toc.querySelectorAll('button, a'); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === first) { last.focus(); ev.preventDefault(); }
    else if (!ev.shiftKey && document.activeElement === last) { first.focus(); ev.preventDefault(); }
  });

  show(pageFromHash(), { keepScroll: true });
  if (!/^#\d+$/.test(location.hash)) { try { history.replaceState(null, '', '#1'); } catch (e) {} }
})();
