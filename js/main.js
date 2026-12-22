/* Artech Digital - home page behaviour. Plain JavaScript, no libraries.
   1. Menu drop-down (tablet and phone)
   2. Sliders (case studies, latest posts)
   3. Calendly booking widget, loaded only when the visitor gets near it
   4. Subscribe form
   5. Contact form
   6. Analytics (only on artech-digital.com)
   7. Client logos: the strip waits until it is on screen, so visitors see the newest logos first
   8. Entrances: blocks below the fold rise in as they scroll into view (styles: section 21 of styles.css),
      and the large numbers in "Shipped, not slides" count up from 0 the first time they are seen
   9. Client videos: a cover image with a play button; the hosted player loads only on click */
(function () {
  'use strict';

  /* 1. Menu ------------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    header.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  if (header && toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('click', function (event) {
      if (!header.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setMenu(false);
    });
    window.matchMedia('(min-width: 992px)').addEventListener('change', function () { setMenu(false); });
  }

  /* A menu item with a list under it ("Industries"): the button opens and closes the list; a click
     elsewhere or Escape closes it. On phones the list simply sits inside the open menu. */
  Array.prototype.forEach.call(document.querySelectorAll('[data-nav-group]'), function (group) {
    var button = group.querySelector('.site-nav__toggle');
    var setGroup = function (open) { group.classList.toggle('is-open', open); button.setAttribute('aria-expanded', String(open)); };
    button.addEventListener('click', function (event) {
      event.stopPropagation();
      setGroup(button.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('click', function (event) { if (!group.contains(event.target)) setGroup(false); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { setGroup(false); button.focus(); }
    });
  });

  /* 2. Sliders ----------------------------------------------------------
     Markup: [data-slider="cards|pages|reviews"] wraps a [data-slider-viewport], its
     [data-slider-track] and the [data-slider-prev] / [data-slider-next] buttons.
       cards - slides keep their own width, the arrows move one slide (latest posts)
       pages - three per view (two on tablets, one on phones), the arrows move a full view (case studies)
       reviews - as pages, and the track takes the height of the tallest visible review
     An arrow with nothing left on its side is marked aria-disabled; when every slide fits,
     the slider gets .is-static and the stylesheet hides both arrows. */
  function createSlider(root) {
    var kind = root.getAttribute('data-slider');
    var viewport = root.querySelector('[data-slider-viewport]');
    var track = root.querySelector('[data-slider-track]');
    var prev = root.querySelector('[data-slider-prev]');
    var next = root.querySelector('[data-slider-next]');
    var slides = Array.prototype.slice.call(track.children);
    var paged = kind === 'pages' || kind === 'reviews';
    var snaps = [0];
    var index = 0;
    var offset = 0;

    function perView() {
      /* pages and reviews: the number per view is set in the stylesheet (--per-view) */
      return paged ? (parseInt(getComputedStyle(viewport).getPropertyValue('--per-view'), 10) || 1) : 1;
    }

    function measure() {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var step = perView();
      if (paged) {
        /* equal columns, worked out from the whole-pixel width of the viewport */
        var width = (Math.floor(viewport.getBoundingClientRect().width) - gap * (step - 1)) / step;
        slides.forEach(function (slide) { slide.style.width = width + 'px'; });
      }
      var first = slides[0].getBoundingClientRect().left;
      var end = slides[slides.length - 1].getBoundingClientRect().right;
      var max = Math.max(0, end - first - viewport.clientWidth);
      /* few cards on a wide window: the last card is already fully on screen, so there is nothing to slide */
      if (end + offset <= document.documentElement.clientWidth) max = 0;
      snaps = [];
      for (var i = 0; i < slides.length; i += step) {
        var x = slides[i].getBoundingClientRect().left - first;
        if (x >= max - 0.5) break;
        snaps.push(x);
      }
      snaps.push(max);
      index = Math.min(index, snaps.length - 1);
    }

    function fitHeight() {
      if (kind !== 'reviews') return;
      var start = index * perView();
      var tallest = 0;
      slides.slice(start, start + perView()).forEach(function (slide) {
        tallest = Math.max(tallest, slide.offsetHeight);
      });
      if (tallest) track.style.height = tallest + 'px';
    }

    function move(x) {
      offset = x;
      track.style.transform = 'translate3d(' + (-x) + 'px, 0, 0)';
    }

    /* Pictures in slides off to the side load lazily, which is too late once an arrow brings them in.
       From the moment the slider is near the screen, the pictures of the view on show and of the
       views an arrow would bring next are loaded ahead. */
    var near = !('IntersectionObserver' in window);
    function warm() {
      if (!near) return;
      var width = viewport.clientWidth;
      var first = slides[0].getBoundingClientRect().left;
      slides.forEach(function (slide) {
        var x = slide.getBoundingClientRect().left - first;
        if (x < snaps[index] - width - 1 || x > snaps[index] + 2 * width) return;
        Array.prototype.forEach.call(slide.querySelectorAll('img[loading="lazy"]'), function (image) { image.loading = 'eager'; });
      });
    }
    if (!near) {
      var nearWatch = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        nearWatch.disconnect();
        near = true;
        warm();
      }, { rootMargin: '600px 0px' });
      nearWatch.observe(root);
    }

    function go(to) {
      index = Math.max(0, Math.min(to, snaps.length - 1));
      move(snaps[index]);
      fitHeight();
      warm();
      prev.setAttribute('aria-disabled', String(index === 0));
      next.setAttribute('aria-disabled', String(index === snaps.length - 1));
      root.classList.toggle('is-static', snaps.length === 1);   /* everything fits: no arrows */
    }

    function refresh() {
      measure();
      go(index);
    }

    prev.addEventListener('click', function () { go(index - 1); });
    next.addEventListener('click', function () { go(index + 1); });

    /* Keyboard: a card reached with Tab is brought into view. (A mouse click also focuses a card,
       but must not move the row under the pointer, so only keyboard focus counts.) */
    track.addEventListener('focusin', function (event) {
      var keyboard = false;
      try { keyboard = event.target.matches(':focus-visible'); } catch (error) { keyboard = true; }
      if (!keyboard) return;
      var slide = event.target;
      while (slide && slide.parentNode !== track) slide = slide.parentNode;
      if (!slide) return;
      var box = slide.getBoundingClientRect();
      var view = viewport.getBoundingClientRect();
      if (box.left >= view.left - 1 && box.right <= view.right + 1) return;
      var x = box.left - slides[0].getBoundingClientRect().left;
      var target = 0;
      snaps.forEach(function (snap, i) { if (snap <= x + 0.5) target = i; });
      go(target);
    });
    /* The section clips the row. A browser may still scroll that clipped box sideways to show a
       focused or searched-for card, which would shift the whole section: put it back. */
    var clip = root.parentNode;
    while (clip && clip !== document.body && getComputedStyle(clip).overflowX === 'visible') clip = clip.parentNode;
    if (clip && clip !== document.body) {
      clip.addEventListener('scroll', function () { if (clip.scrollLeft) clip.scrollLeft = 0; });
    }

    /* Drag with mouse, pen or finger */
    var drag = null;
    var justDragged = false;
    track.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      drag = { x: event.clientX, y: event.clientY, from: offset, moved: false, time: Date.now() };
    });
    window.addEventListener('pointermove', function (event) {
      if (!drag) return;
      var dx = event.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
        drag.moved = true;
        track.classList.add('is-dragging');
      }
      var x = drag.from - dx;
      var max = snaps[snaps.length - 1];
      if (x < 0) x = x / 3;                       /* soft resistance past either end */
      if (x > max) x = max + (x - max) / 3;
      move(x);
    });
    function release(event) {
      if (!drag) return;
      var finished = drag;
      drag = null;
      if (!finished.moved) return;
      track.classList.remove('is-dragging');
      justDragged = true;
      setTimeout(function () { justDragged = false; }, 0);
      var dx = event.clientX - finished.x;
      var quick = Date.now() - finished.time < 300 && Math.abs(dx) > 20;
      var target = index;
      if (quick) {
        target = index + (dx < 0 ? 1 : -1);
      } else {
        var best = Infinity;
        snaps.forEach(function (snap, i) {
          var distance = Math.abs(snap - offset);
          if (distance < best) { best = distance; target = i; }
        });
      }
      go(target);
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    /* A drag must not open the card underneath it */
    track.addEventListener('click', function (event) {
      if (justDragged) event.preventDefault();
    }, true);
    track.addEventListener('dragstart', function (event) { event.preventDefault(); });

    if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(viewport);
    window.addEventListener('resize', refresh);
    window.addEventListener('load', refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);

    /* First layout without the height animation */
    track.style.transitionDuration = '0s';
    refresh();
    requestAnimationFrame(function () { track.style.transitionDuration = ''; });
  }
  /* A slider with no slides (e.g. no blog posts yet) is skipped, so the rest of the page still works */
  Array.prototype.forEach.call(document.querySelectorAll('[data-slider]'), function (root) {
    var track = root.querySelector('[data-slider-track]');
    if (track && track.children.length) createSlider(root);
  });

  /* 3. Calendly ----------------------------------------------------------
     Calendly takes a few seconds to draw its calendar, so a grey copy of it (in the page's own HTML) holds
     the space until Calendly says it is ready, then the real one fades in over it. To have it ready by the
     time a visitor gets there, the connection to Calendly opens once the page is idle, and the calendar
     itself loads either a little after the page has finished loading or when the visitor is two screens
     away, whichever comes first. Visitors on Data Saver or a 2G connection only get it when they scroll near. */
  var calendar = document.querySelector('[data-calendly]');
  if (calendar) {
    var calendarLoaded = false;
    var whenIdle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 200); };
    var showCalendar = function () {
      if (calendar.classList.contains('is-ready')) return;
      calendar.classList.add('is-ready');
      var status = calendar.querySelector('[data-calendar-status]');
      if (status) status.textContent = 'Booking calendar loaded';
    };
    var loadCalendar = function () {
      if (calendarLoaded) return;
      calendarLoaded = true;
      var frame = document.createElement('iframe');
      var url = calendar.getAttribute('data-calendly');
      frame.src = url + (url.indexOf('?') > -1 ? '&' : '?') + 'embed_domain=' + encodeURIComponent(location.hostname || 'localhost') + '&embed_type=Inline';
      frame.title = 'Select a date and time';
      // Calendly posts a message once its calendar is on screen; if that never comes, show the frame anyway
      frame.addEventListener('load', function () { setTimeout(showCalendar, 2500); });
      setTimeout(showCalendar, 10000);
      calendar.appendChild(frame);
    };
    window.addEventListener('message', function (event) {
      if (!/^https:\/\/([a-z0-9-]+\.)?calendly\.com$/.test(event.origin)) return;
      var name = event.data && event.data.event;
      if (name === 'calendly.event_type_viewed' || name === 'calendly.profile_page_viewed' || name === 'calendly.page_height') showCalendar();
    });
    whenIdle(function () {
      ['https://calendly.com', 'https://assets.calendly.com'].forEach(function (origin) {
        var hint = document.createElement('link');
        hint.rel = 'preconnect';
        hint.href = origin;
        hint.crossOrigin = '';
        document.head.appendChild(hint);
      });
    });
    var net = navigator.connection || {};
    if (!net.saveData && !/(^|-)2g$/.test(net.effectiveType || '')) {
      var preload = function () { setTimeout(function () { whenIdle(loadCalendar); }, 1500); };
      if (document.readyState === 'complete') preload(); else window.addEventListener('load', preload);
    }
    if ('IntersectionObserver' in window) {
      var watcher = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          watcher.disconnect();
          loadCalendar();
        }
      }, { rootMargin: '1600px 0px' });
      watcher.observe(calendar);
    } else {
      loadCalendar();
    }
  }

  /* 4. Subscribe form -----------------------------------------------------
     Posts the email address as JSON to the address in data-endpoint (Web3Forms,
     as the contact form in part 5 does), which emails each sign-up to the site
     owner's inbox. On success the field gives way to the thank-you message; on
     any failure the error line (with the email address) shows and the typed
     address stays. Spam: the same hidden box and three-second wait as part 5. */
  var form = document.querySelector('[data-subscribe]');
  if (form) {
    var footerOpened = Date.now();
    var joinButton = form.querySelector('[type="submit"]');
    var joinLabel = joinButton.value;
    var joinError = form.querySelector('.subscribe__error');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (joinButton.disabled) return;
      joinError.hidden = true;
      var endpoint = form.getAttribute('data-endpoint');

      var data = {};
      var trapped = Date.now() - footerOpened < 3000;
      Array.prototype.forEach.call(form.elements, function (field) {
        if (!field.name) return;
        if (field.type === 'checkbox') { if (field.checked) trapped = true; return; }
        data[field.name] = field.value.trim();
      });
      if (trapped || !endpoint || !data.email) { joinError.hidden = false; return; }

      joinButton.disabled = true;
      joinButton.value = joinButton.getAttribute('data-sending') || joinLabel;
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json().catch(function () { return {}; });
      }).then(function (result) {
        if (result && result.success === false) throw new Error('rejected');
        form.querySelector('.subscribe__row').hidden = true;
        form.querySelector('.subscribe__message').hidden = false;
      }).catch(function () {
        joinError.hidden = false;
      }).then(function () {
        joinButton.disabled = false;
        joinButton.value = joinLabel;
      });
    });
  }

  /* 5. Contact form ---------------------------------------------------------
     Posts the fields as JSON to the address in data-endpoint. On success the form
     gives way to the thank-you message; on any failure the error line (with the
     email address) shows and the visitor's text stays in the fields.
     Spam: a hidden box that people never tick, and nothing is sent in the first
     three seconds after the page opens. Both show the error line, never a false
     "sent", so a real person caught by mistake still gets the email address. */
  var contact = document.querySelector('[data-contact-form]');
  if (contact) {
    var opened = Date.now();
    var sendButton = contact.querySelector('[type="submit"]');
    var sendLabel = sendButton.textContent;
    var sendError = contact.querySelector('[data-contact-error]');
    var sendDone = document.querySelector('[data-contact-done]');

    /* From the first try to send, fields that still need an answer are outlined (see the stylesheet). */
    sendButton.addEventListener('click', function () { contact.classList.add('is-checked'); });

    contact.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sendButton.disabled) return;
      sendError.hidden = true;
      var endpoint = contact.getAttribute('data-endpoint');

      var data = {};
      var trapped = Date.now() - opened < 3000;
      Array.prototype.forEach.call(contact.elements, function (field) {
        if (!field.name) return;
        if (field.type === 'checkbox') { if (field.checked) trapped = true; return; }
        data[field.name] = field.value.trim();
      });
      if (trapped || !endpoint) { sendError.hidden = false; return; }

      sendButton.disabled = true;
      sendButton.textContent = sendButton.getAttribute('data-sending') || sendLabel;
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json().catch(function () { return {}; });
      }).then(function (result) {
        if (result && result.success === false) throw new Error('rejected');
        sendDone.style.minHeight = contact.offsetHeight + 'px';   /* the panel keeps its height */
        contact.hidden = true;
        sendDone.hidden = false;
        sendDone.focus();
      }).catch(function () {
        sendError.hidden = false;
      }).then(function () {
        sendButton.disabled = false;
        sendButton.textContent = sendLabel;
      });
    });
  }

  /* 6. Analytics --------------------------------------------------------------
     Google Analytics 4, the property the Webflow site used. It loads only on
     artech-digital.com, so preview and test addresses send nothing.
     A booking made in the Calendly calendar is reported as the event
     "calendly_booking". To count it as a conversion, mark that event as a key
     event in Google Analytics (Admin > Events). */
  var ANALYTICS_ID = 'G-P224QRCRFW';
  var AHREFS_KEY = '1BnaIm4p8DrQwe7B2PN1vQ';
  if (/(^|\.)artech-digital\.com$/.test(location.hostname)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ANALYTICS_ID);
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ANALYTICS_ID;
    document.head.appendChild(tag);
    window.addEventListener('message', function (event) {
      if (!/^https:\/\/([a-z0-9-]+\.)?calendly\.com$/.test(event.origin)) return;
      if (event.data && event.data.event === 'calendly.event_scheduled') window.gtag('event', 'calendly_booking');
    });

    /* Ahrefs Web Analytics (added 14 Dec 2026): Ahrefs' own visitor count for the project "Artech-digital".
       Same rule as above: it loads only on artech-digital.com. Ahrefs asks for a script tag with the
       project's data-key in the head; the tag is built here so that every page gets it from one place.
       The key is the project's site key (Ahrefs > Project settings > Web Analytics). */
    var ahrefsTag = document.createElement('script');
    ahrefsTag.async = true;
    ahrefsTag.src = 'https://analytics.ahrefs.com/analytics.js';
    ahrefsTag.setAttribute('data-key', AHREFS_KEY);
    document.head.appendChild(ahrefsTag);
  }

  /* 7. Client logos ----------------------------------------------------- */
  // The logos scroll in a loop, newest first. Started on page load, the loop would have moved on by the time a
  // visitor scrolls down to it, so it waits until it is half on screen, holds 2.5 s so the first logos can be read, then starts.
  var brands = document.querySelector('.brands');
  if (brands && 'IntersectionObserver' in window) {
    brands.classList.add('is-waiting');
    var brandWatcher = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      brandWatcher.disconnect();
      setTimeout(function () { brands.classList.remove('is-waiting'); }, 2500);
    }, { threshold: 0.5 });
    brandWatcher.observe(brands);
  }

  /* 8. Entrances --------------------------------------------------------- */
  // Each block below the fold starts 12px low and transparent, and settles when it scrolls into view.
  // Cells of one strip follow each other 60ms apart (at most 5 steps). Blocks already on screen at load,
  // hidden ones, and every block for visitors who ask for reduced motion are left alone, so nothing flickers
  // or stays hidden. After its entrance a block gets its own transitions back (hover tints and so on).
  var motionOK = 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionOK) {
    var BLOCKS = [
      '.split-head', '.team__head', '.audience__head', '.compare__head', '.faq__head',
      '.contact__intro', '.tools__head', '.compare__frame', '.after', '.message', '.showcase .slider', '.cases .slider',
      '.industry-block__title', '.industry-project__panel', '.industry-figure', '.industry-cta',
      '.company-text__body', '.blog-heading'
    ];
    var CELLS = [
      '.proof__item', '.team-type', '.service', '.cases__item', '.member', '.step', '.faq__item',
      '.tool-card', '.wall__item', '.industry-card', '.industry-problem__item', '.shot', '.post-grid > *'
    ];
    var FADES = ['.brands'];
    var cellSel = CELLS.join(',');
    var fadeSel = FADES.join(',');
    var fold = window.innerHeight;
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        revealer.unobserve(entry.target);
        entry.target.classList.add('is-in');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    var settle = function (event) {
      if (event.target !== this || event.propertyName !== 'opacity') return;
      this.classList.remove('reveal', 'reveal--cell', 'reveal--fade', 'is-in');
      this.style.removeProperty('--reveal-delay');
      this.removeEventListener('transitionend', settle);
    };
    document.querySelectorAll(BLOCKS.concat(CELLS, FADES).join(',')).forEach(function (el) {
      if (el.parentElement.closest('.reveal')) return;              // inside a block that already moves
      var box = el.getBoundingClientRect();
      if (!box.height || box.top < fold) return;                    // hidden, or on screen at load
      var cell = el.matches(cellSel);
      el.classList.add('reveal');
      if (cell) {
        el.classList.add('reveal--cell');
        var step = Array.prototype.indexOf.call(el.parentElement.children, el);
        el.style.setProperty('--reveal-delay', Math.min(step, 5) * 60 + 'ms');
      }
      if (el.matches(fadeSel)) el.classList.add('reveal--fade');
      el.addEventListener('transitionend', settle);
      revealer.observe(el);
    });

    // The timeline on a service or industry page ("How it works in practice") plays once: the steps arrive in
    // order and each line draws to the next step (styles.css, sections 19 and 21). It starts when the top of
    // the list is 15% up the screen, so the first step is seen arriving.
    document.querySelectorAll('.industry-steps__list').forEach(function (list) {
      if (list.getBoundingClientRect().top < fold) return;
      list.classList.add('is-waiting');
      var starter = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        starter.disconnect();
        list.classList.remove('is-waiting');
      }, { rootMargin: '0px 0px -15% 0px' });
      starter.observe(list);
    });

    // The ivy in the "150+" review cell grows once: stem first, then the leaves (styles.css, reviews section).
    document.querySelectorAll('.ivy').forEach(function (vine) {
      if (vine.getBoundingClientRect().top < fold) return;
      vine.classList.add('is-waiting');
      var grower = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        grower.disconnect();
        vine.classList.remove('is-waiting');
      }, { threshold: 0.4 });
      grower.observe(vine);
    });

    // "Shipped, not slides": numbers of 10 or more count up from 0 once, the first time the strip is half on
    // screen (0 to 560M in jumps of 20 to 30, +0% to +50% and 0 to 26 one by one). A "before → after" figure
    // like "40 → 2 min" stays as it is: it comes with its own spoken copy, and counting its first half would mislead.
    // Screen readers get the final figure from a hidden copy; the counting digits are hidden from them.
    var proofGrid = document.querySelector('.proof__grid');
    if (proofGrid) {
      var counters = [];
      proofGrid.querySelectorAll('.proof__value').forEach(function (el) {
        if (el.children.length) return;
        var match = el.textContent.trim().match(/^([^\d]*)(\d+)(.*)$/);
        if (!match || +match[2] < 10) return;
        var full = el.textContent.trim();
        var shown = document.createElement('span');
        shown.setAttribute('aria-hidden', 'true');
        shown.textContent = match[1] + '0' + match[3];
        var spoken = document.createElement('span');
        spoken.className = 'visually-hidden';
        spoken.textContent = full;
        el.textContent = '';
        el.classList.add('is-counting');
        el.append(shown, spoken);
        counters.push({ el: el, shown: shown, before: match[1], end: +match[2], after: match[3] });
      });
      // Each number climbs through its own list of steps: big ones in uneven jumps of 20 to 30 (0, 23, 51, 74 ...),
      // small ones one by one. All lists play over the same time and slow down near the end, so they land together.
      counters.forEach(function (c) {
        var steps = [0], n = 0;
        while (n < c.end) {
          n += c.end >= 100 ? 20 + Math.floor(Math.random() * 11) : 1;
          steps.push(Math.min(n, c.end));
        }
        c.steps = steps;
      });
      var countUp = function () {
        var start = performance.now(), length = 1600;
        var tick = function (now) {
          var t = Math.min((now - start) / length, 1);
          var eased = 1 - Math.pow(1 - t, 3);                     // fast start, slow finish
          counters.forEach(function (c) {
            var step = c.steps[Math.round(eased * (c.steps.length - 1))];
            c.shown.textContent = c.before + step + c.after;
          });
          if (t < 1) requestAnimationFrame(tick);
          else counters.forEach(function (c) { c.el.classList.remove('is-counting'); });
        };
        requestAnimationFrame(tick);
      };
      if (counters.length) {
        var counterWatch = new IntersectionObserver(function (entries) {
          if (!entries[0].isIntersecting) return;
          counterWatch.disconnect();
          setTimeout(countUp, 150);
        }, { threshold: 0.5 });
        counterWatch.observe(proofGrid);
      }
    }
  }

  /* 9. Client videos -------------------------------------------------------
     A client video is shown as a cover image with a play button (.clip). The
     hosted player (Streamable, or YouTube for data-clip-host="youtube": the
     case study videos) is made only when the visitor clicks, so it costs
     nothing while the page loads and never starts on its own. A case study
     video marked data-clip-muted starts without sound; the visitor can turn
     the sound on in the player.
     The player takes the cover's place, except for a cover marked
     data-clip-viewer (the case study videos): that one stays, and its player
     opens in a large viewer over the page (.clip-viewer). The viewer is a
     <dialog>, so the browser keeps the focus inside it and Escape closes it;
     its close button and a click on the dark area beside the video close it
     too. Closing removes the player, which stops the video, and puts the
     focus back on the cover. A browser without <dialog> plays the video in
     the cover's place.
     Without JavaScript the cover is a plain link to the video. */
  var clipPlayer = function (link) {
    var id = link.getAttribute('data-clip');
    var frame = document.createElement('iframe');
    frame.src = link.getAttribute('data-clip-host') === 'youtube'
      ? 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0' + (link.hasAttribute('data-clip-muted') ? '&mute=1' : '')
      : 'https://streamable.com/e/' + encodeURIComponent(id) + '?autoplay=1';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';   // YouTube does not play without the page's origin
    frame.title = link.getAttribute('data-clip-title') || 'Video';
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    return frame;
  };

  var clipViewer = null;    // the one viewer, made when the first video is opened in it
  var clipCover = null;     // the cover that opened it: the focus goes back there on close
  var openClipViewer = function (link) {
    if (!clipViewer) {
      clipViewer = document.createElement('dialog');
      clipViewer.className = 'clip-viewer';
      clipViewer.innerHTML = '<button class="clip-viewer__close" type="button" aria-label="Close the video">'
        + '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'
        + '<div class="clip-viewer__frame"></div><p class="clip-viewer__caption"></p>';
      document.body.appendChild(clipViewer);
      clipViewer.querySelector('.clip-viewer__close').addEventListener('click', function () { clipViewer.close(); });
      clipViewer.addEventListener('click', function (event) {
        if (event.target === clipViewer) clipViewer.close();   // the dark area: the dialog itself, not what is in it
      });
      clipViewer.addEventListener('close', function () {
        clipViewer.querySelector('.clip-viewer__frame').textContent = '';
        document.documentElement.classList.remove('has-clip-viewer');
        if (clipCover) clipCover.focus({ preventScroll: true });
        clipCover = null;
      });
    }
    var title = link.getAttribute('data-clip-title') || 'Video';
    var shape = (link.style.aspectRatio || '').split('/').map(parseFloat);   // the cover's own shape, "1280 / 580"
    if (!(shape[0] > 0 && shape[1] > 0)) shape = [16, 9];
    var box = clipViewer.querySelector('.clip-viewer__frame');
    box.style.aspectRatio = shape[0] + ' / ' + shape[1];
    box.style.setProperty('--clip-ratio', (shape[0] / shape[1]).toFixed(4));
    box.textContent = '';
    box.appendChild(clipPlayer(link));
    clipViewer.querySelector('.clip-viewer__caption').textContent = title;
    clipViewer.setAttribute('aria-label', 'Video: ' + title);
    clipCover = link;
    document.documentElement.classList.add('has-clip-viewer');
    clipViewer.showModal();
  };

  Array.prototype.forEach.call(document.querySelectorAll('a.clip[data-clip]'), function (link) {
    var play = function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;   // "open in a new tab" still works
      event.preventDefault();
      if (link.hasAttribute('data-clip-viewer') && window.HTMLDialogElement && HTMLDialogElement.prototype.showModal) {
        openClipViewer(link);
      } else {
        var box = document.createElement('div');
        box.className = link.className + ' clip--playing';
        box.style.cssText = link.style.cssText;             // a case study video keeps its own shape
        var frame = clipPlayer(link);
        box.appendChild(frame);
        link.parentNode.replaceChild(box, link);
        frame.focus();
      }
      if (typeof window.gtag === 'function') window.gtag('event', 'video_play', { video: link.getAttribute('data-clip') });
    };
    link.setAttribute('role', 'button');
    link.addEventListener('click', play);
    link.addEventListener('keydown', function (event) {
      if (event.key === ' ' || event.key === 'Spacebar') play(event);
    });
  });
})();
