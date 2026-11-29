/* Artech Digital — blog pages. Plain JavaScript, no libraries.
   1. "Load more posts" on /blog (every post is already in the page; this only reveals them)
   2. "Copy link" on post pages */
(function () {
  'use strict';

  /* 1. Load more posts --------------------------------------------------- */
  var more = document.querySelector('[data-load-more]');
  if (more) {
    var step = parseInt(more.getAttribute('data-load-more'), 10) || 9;
    var status = document.querySelector('[data-load-more-status]');
    var total = document.querySelectorAll('.post-grid__item').length;
    more.addEventListener('click', function () {
      var waiting = document.querySelectorAll('.post-grid__item[data-more][hidden]');
      var next = Array.prototype.slice.call(waiting, 0, step);
      next.forEach(function (item) { item.hidden = false; });
      /* Keyboard and screen-reader users continue from the first new post */
      var firstLink = next[0] && next[0].querySelector('a');
      if (firstLink) firstLink.focus({ preventScroll: true });
      var shown = total - (waiting.length - next.length);
      if (status) status.textContent = 'Showing ' + shown + ' of ' + total + ' posts';
      if (waiting.length <= step) more.hidden = true;
    });
  }

  /* 2. Copy link ---------------------------------------------------------- */
  var copy = document.querySelector('[data-copy-link]');
  if (copy) {
    var label = copy.textContent;
    var copyStatus = document.querySelector('[data-copy-status]');
    var timer;
    var say = function (text, buttonText) {
      if (copyStatus) copyStatus.textContent = text;
      copy.textContent = buttonText;
      clearTimeout(timer);
      timer = setTimeout(function () { copy.textContent = label; if (copyStatus) copyStatus.textContent = ''; }, 2500);
    };
    var fallback = function (url) {
      var field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(field);
      if (ok) say('Link copied', 'Link copied');
      else say('Could not copy. The link is ' + url, 'Copy failed');
    };
    copy.addEventListener('click', function () {
      var url = copy.getAttribute('data-copy-link');
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(function () { say('Link copied', 'Link copied'); }, function () { fallback(url); });
      } else {
        fallback(url);
      }
    });
  }
})();
