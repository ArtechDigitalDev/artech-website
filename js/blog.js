/* Artech Digital - blog pages. Plain JavaScript, no libraries.
   1. "Load more posts" on /blog (every post is already in the page; this only reveals them)
   2. "Copy link" on post pages
   3. Industry tags on /projects (show one industry's case studies) */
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

  /* 3. Case study filter ----------------------------------------------------
     /projects: a tag shows only that industry's case studies; "All", or the same tag again, brings every one
     back. The choice is kept in the address (?industry=law), so a filtered list can be shared and is still
     there after "back" from a case study. */
  var filter = document.querySelector('[data-case-filter]');
  if (filter) {
    var tags = Array.prototype.slice.call(filter.querySelectorAll('[data-industry]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('.cases__item[data-industry]'));
    var grid = cards.length ? cards[0].parentElement : null;
    var filterStatus = document.querySelector('[data-case-filter-status]');
    var known = tags.map(function (tag) { return tag.getAttribute('data-industry'); });
    var apply = function (industry, byVisitor) {
      if (known.indexOf(industry) < 0) industry = '';
      var shown = 0;
      var label = '';
      cards.forEach(function (card) {
        var match = !industry || card.getAttribute('data-industry') === industry;
        card.hidden = !match;
        if (match) shown += 1;
        if (industry || byVisitor) {
          /* A card still waiting for its scroll entrance (js/main.js section 8) is shown at once: it is what
             the visitor asked for, and the grid fades in as a whole. */
          card.classList.remove('reveal', 'reveal--cell', 'is-in');
          card.style.removeProperty('--reveal-delay');
        }
      });
      tags.forEach(function (tag) {
        var on = tag.getAttribute('data-industry') === industry;
        tag.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (!on) return;
        label = tag.getAttribute('data-label');
        /* Phones: the tags are one row that scrolls sideways, so the chosen tag is brought to the middle */
        if (filter.scrollWidth > filter.clientWidth) {
          var box = tag.getBoundingClientRect();
          var left = filter.scrollLeft + box.left - filter.getBoundingClientRect().left - (filter.clientWidth - box.width) / 2;
          var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          filter.scrollTo({ left: left, behavior: byVisitor && !calm ? 'smooth' : 'auto' });
        }
      });
      if (byVisitor && grid) {
        grid.classList.remove('is-filtered');
        void grid.offsetWidth;                  /* restarts the fade */
        grid.classList.add('is-filtered');
      }
      if (byVisitor && filterStatus) {
        filterStatus.textContent = industry
          ? 'Showing ' + shown + ' of ' + cards.length + ' case studies: ' + label
          : 'Showing all ' + cards.length + ' case studies';
      }
      return industry;
    };
    var fromAddress = '';
    try { fromAddress = (new URLSearchParams(window.location.search).get('industry') || '').toLowerCase(); } catch (e) { fromAddress = ''; }
    filter.hidden = false;                      /* shown first: a tag is measured when it is chosen */
    var chosen = apply(fromAddress, false);
    filter.addEventListener('click', function (event) {
      var tag = event.target.closest('[data-industry]');
      if (!tag) return;
      var wanted = tag.getAttribute('data-industry');
      chosen = apply(wanted === chosen ? '' : wanted, true);
      try {
        var url = new URL(window.location.href);
        if (chosen) url.searchParams.set('industry', chosen); else url.searchParams.delete('industry');
        window.history.replaceState(null, '', url);
      } catch (e) { /* the list is filtered all the same */ }
    });
  }
})();
