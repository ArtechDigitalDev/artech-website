/* Artech Digital — home page behaviour. Plain JavaScript, no libraries.
   1. Menu drop-down (tablet and phone)
   2. Sliders (projects, reviews, latest posts)
   3. Calendly booking widget, loaded only when the visitor gets near it
   4. Subscribe form
   5. Contact form
   6. Analytics (only on artech-digital.com) */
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
     Markup: [data-slider="cards|reviews"] wraps a [data-slider-viewport], its
     [data-slider-track] and the [data-slider-prev] / [data-slider-next] buttons.
       cards   — slides keep their own width, the arrows move one slide
       reviews — three per view (two on tablets, one on phones), the arrows move a full view,
                 and the track takes the height of the tallest visible review */
  function createSlider(root) {
    var kind = root.getAttribute('data-slider');
    var viewport = root.querySelector('[data-slider-viewport]');
    var track = root.querySelector('[data-slider-track]');
    var prev = root.querySelector('[data-slider-prev]');
    var next = root.querySelector('[data-slider-next]');
    var slides = Array.prototype.slice.call(track.children);
    var snaps = [0];
    var index = 0;
    var offset = 0;

    function perView() {
      /* reviews: the number per view is set in the stylesheet (--per-view) */
      return kind === 'reviews' ? (parseInt(getComputedStyle(viewport).getPropertyValue('--per-view'), 10) || 1) : 1;
    }

    function measure() {
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var step = perView();
      if (kind === 'reviews') {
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

    function go(to) {
      index = Math.max(0, Math.min(to, snaps.length - 1));
      move(snaps[index]);
      fitHeight();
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

  /* 3. Calendly ---------------------------------------------------------- */
  var calendar = document.querySelector('[data-calendly]');
  if (calendar) {
    var loadCalendar = function () {
      var frame = document.createElement('iframe');
      var url = calendar.getAttribute('data-calendly');
      frame.src = url + (url.indexOf('?') > -1 ? '&' : '?') + 'embed_domain=' + encodeURIComponent(location.hostname || 'localhost') + '&embed_type=Inline';
      frame.title = 'Select a date and time';
      frame.loading = 'lazy';
      calendar.appendChild(frame);
    };
    if ('IntersectionObserver' in window) {
      var watcher = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          watcher.disconnect();
          loadCalendar();
        }
      }, { rootMargin: '600px 0px' });
      watcher.observe(calendar);
    } else {
      loadCalendar();
    }
  }

  /* 4. Subscribe form -----------------------------------------------------
     Nothing is sent anywhere yet: connect this to your mailing-list service.
     Until then the form only shows the confirmation message. */
  var form = document.querySelector('[data-subscribe]');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      form.querySelector('.subscribe__row').hidden = true;
      form.querySelector('.subscribe__message').hidden = false;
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
  }
})();
