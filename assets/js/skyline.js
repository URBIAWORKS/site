/* skyline.js: draws data/skyline.json. See docs/BRIEF.md. */
(function () {
  'use strict';

  var items = [], stage, flipper, ground, info, sun;
  var strip = null, stripClose = null, open = null, night = false;
  var f = 1;
  /* Touch screens: bigger buildings, dragged left and right. */
  var touchScreen = matchMedia('(pointer: coarse)');
  var panX = 0, panLimit = { day: 0, night: 0 }, dragStart = null, dragged = false;
  var hashPushedByUs = false, missing = [];
  var disarm = null;   /* releases the sky object waiting for its second tap */

  /* ---------- helpers ---------- */

  function el(tag, cls, parent, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }

  function token(name, fallback) {
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return isNaN(v) ? (fallback || 0) : v;
  }

  function json(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  /* ---------- asset loading (never a broken image) ---------- */

  function load(it) {
    return new Promise(function (done) {
      if (!it.e.asset) return fail();

      it.img.onload = function () {
        it.img.setAttribute('width', it.img.naturalWidth);
        it.img.setAttribute('height', it.img.naturalHeight);
        done();
      };
      it.img.onerror = fail;
      it.img.src = it.e.asset;

      function fail() {
        it.failed = true;
        missing.push(it.e.slug);
        if (it.img) { it.img.remove(); it.img = null; }
        it.node.classList.add('missing');
        el('span', 'missing-label', it.node, it.e.title);
        done();
      }
    });
  }

  /* ---------- sizing and layout ---------- */

  function views() {
    return [true, false].map(function (built) {
      return items.filter(function (i) { return !i.sky && !!i.e.built === built; });
    });
  }

  function size(it) {
    var base = token('--base-height');
    it.h = base * (it.e.scale || 100) / 100;
    it.w = (it.img && it.img.naturalHeight)
      ? it.h * it.img.naturalWidth / it.img.naturalHeight
      : it.h / 2;
  }

  function pan(x) {
    var limit = night ? panLimit.night : panLimit.day;
    panX = Math.max(-limit, Math.min(limit, x));
    flipper.style.left = panX + 'px';
    flipper.style.right = -panX + 'px';
  }

  function layout() {
    var W = innerWidth;
    var gy = innerHeight * token('--ground-position') / 100;
    var gl = token('--ground-line-width');
    var pad = token('--edge-padding');
    var tall = 1, wide = 1;

    var rows = views().map(function (list) {
      /* Buildings line up edge to edge in date order. horizPos (px at base
         size) nudges only its own building: negative left, positive right. */
      var x = 0, min = Infinity, max = -Infinity;
      list.forEach(function (i) {
        size(i);
        i.x = x + (i.e.horizPos || 0);
        x += i.w;
        min = Math.min(min, i.x);
        max = Math.max(max, i.x + i.w);
        if (i.h > tall) tall = i.h;
      });
      var total = list.length ? max - min : 0;
      if (total > wide) wide = total;
      return { list: list, total: total, min: list.length ? min : 0 };
    });

    /* Buildings stand on the top edge of the ground line, so they get the
       window height above that edge, not above the bottom of the window. */
    f = Math.min(1, (W - 2 * pad) / wide,
      (gy - gl - token('--sky-clearance')) / tall);

    /* On touch screens the tallest building takes a set share of the window
       height, even if the row then runs off both sides. */
    if (touchScreen.matches) {
      f = innerHeight * token('--mobile-building-height', 0.5) / tall;
    }

    var k = f;

    /* The flipper's origin is the building baseline: the top of the line. */
    flipper.style.top = (gy - gl) + 'px';
    ground.style.top = (gy - gl) + 'px';

    panLimit = { day: 0, night: 0 };
    rows.forEach(function (row) {
      if (row.list.length && touchScreen.matches) {
        var over = (row.total * k - W) / 2;
        panLimit[row.list[0].e.built ? 'day' : 'night'] = over > 0 ? over + pad : 0;
      }
      var left = (W - row.total * k) / 2;
      row.list.forEach(function (i) {
        var s = i.node.style;
        s.left = (left + (i.x - row.min) * k) + 'px';
        s.width = i.w * k + 'px';
        s.height = i.h * k + 'px';
        s.top = (i.e.built ? -i.h * k : 0) + 'px';
      });
    });

    pan(panX);
    placeSky();
    info.hidden = true;
  }

  /* Sky objects: static, positioned left-to-right by sortDate. */
  function placeSky() {
    var sky = items.filter(function (i) { return i.sky; });
    if (!sky.length) return;

    var W = innerWidth;
    var pad = token('--edge-padding');
    var tgt = token('--touch-target');
    var inset = token('--sun-inset');
    var dates = items.map(function (i) { return i.e.sortDate || ''; }).sort();
    var min = dates[0], max = dates[dates.length - 1];
    var a = Date.parse(min), b = Date.parse(max);

    sky.forEach(function (i, n) {
      var t = 0;
      var c = Date.parse(i.e.sortDate || '');
      if (!isNaN(a) && !isNaN(b) && b > a && !isNaN(c)) t = (c - a) / (b - a);
      i.node.style.left = (pad + t * (W - 2 * pad - tgt)) + 'px';
      i.node.style.top = (inset * 2 + (n % 3) * 36) + 'px';
    });
  }

  /* ---------- day / night ---------- */

  function setNight(on, animate) {
    if (on === night && animate) return;
    night = on;
    pan(panX);
    info.hidden = true;
    if (items.length) layout();

    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('flipping');
      setTimeout(function () {
        document.body.classList.remove('flipping');
      }, token('--flip-duration'));
    }

    document.body.classList.toggle('night', on);
    sun.textContent = on ? '\u263E' : '\u2600';
    sun.setAttribute('aria-label', on ? 'Show built projects' : 'Show unbuilt projects');
  }

  /* ---------- hover / focus text ---------- */

  function show(i) {
    var r = i.node.getBoundingClientRect();
    var half = token('--hover-text-width') / 2;
    var margin = token('--leader-text-gap');

    info.textContent = '';
    [i.e.title, i.e.year].concat(i.e.hoverText || []).forEach(function (t) {
      if (t) el('div', '', info, t);
    });

    info.style.setProperty('--len', '0px');
    info.hidden = false;
    var textH = info.offsetHeight;

    var len = 0;
    if (!i.sky) {
      len = Math.max(0, Math.min(token('--leader-length'), r.top - textH - margin * 2));
    }
    /* Per-entry nudges in screen px: textX + is right, textY + is down.
       Raising a building's text lengthens its line so they stay connected. */
    var dx = i.e.textX || 0, dy = i.e.textY || 0;
    var drop = dy;
    if (!i.sky) {
      drop = Math.max(0, dy - len);
      len = Math.max(0, len - dy);
    }
    info.style.setProperty('--len', len + 'px');

    var H = textH + (len ? len + margin : 0);

    var left = r.left + r.width / 2 + dx;
    left = Math.max(half + margin, Math.min(innerWidth - half - margin, left));
    info.style.left = left + 'px';

    if (i.sky) {
      var top = r.bottom + H;
      if (top > innerHeight - margin) top = Math.max(H + margin, r.top);
      info.style.top = (top + drop) + 'px';
    } else {
      info.style.top = (Math.max(H + margin, r.top) + drop) + 'px';
    }
  }

  /* ---------- interaction ---------- */
  function drift(node) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function between(a, b) { return a + Math.random() * (b - a); }

    var cross = between(60000, 120000);   /* ms to cross: bigger is slower */
    var bob = between(3000, 6000);        /* ms for one up or down */
    var rise = between(4, 12);            /* px of up and down */

    var moves = [
      node.animate([{ left: '-44px' }, { left: '100vw' }],
        { duration: cross, delay: -between(0, cross), iterations: Infinity }),
      node.animate([{ translate: '0 ' + -rise + 'px' }, { translate: '0 ' + rise + 'px' }],
        { duration: bob, delay: -between(0, bob), iterations: Infinity,
          direction: 'alternate', easing: 'ease-in-out' })
    ];

    function pause() { moves.forEach(function (m) { m.pause(); }); }
    function play() { moves.forEach(function (m) { m.play(); }); }

    /* Touch is handled in bind(), which holds the object between taps. */
    node.hold = pause;
    node.release = play;
    node.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') pause(); });
    node.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') play(); });
    node.addEventListener('focus', function () {
      if (node.matches(':focus-visible')) pause();
    });
    node.addEventListener('blur', play);
  }
  function bind(i) {
    var n = i.node, touch = false, armed = false, timer = 0;

    function hold() { if (n.hold) n.hold(); }
    function release() {
      clearTimeout(timer);
      armed = false;
      disarm = null;
      info.hidden = true;
      if (n.release) n.release();
    }

    /* Sky objects on touch: tap, then tap again within --tap-window. */
    function skyTap() {
      if (armed) { release(); openEntry(i); return; }
      if (disarm) disarm();
      hold();
      armed = true;
      disarm = release;
      show(i);
      timer = setTimeout(release, token('--tap-window', 2000));
    }

    n.onpointerenter = function (e) { if (e.pointerType !== 'touch') show(i); };
    n.onpointerleave = function (e) { if (e.pointerType !== 'touch') info.hidden = true; };
    n.onpointerdown = function (e) {
      touch = e.pointerType === 'touch';
      if (i.sky) {
        if (touch) hold();   /* stop it sliding out from under the finger */
        return;
      }
      armed = !info.hidden && info.firstChild &&
        info.firstChild.textContent === i.e.title;
    };
    n.onfocus = function () { show(i); };
    n.onpointercancel = function () { if (i.sky && !armed && n.release) n.release(); };
    n.onblur = function () {
      if (i.sky && armed) release();
      info.hidden = true;
      touch = false;
    };
    n.onclick = function (e) {
      e.stopPropagation();
      if (i.sky && touch && e.detail) { skyTap(); return; }
      if (touch && !armed) { armed = true; show(i); return; }
      openEntry(i);
    };
  }

  function openEntry(i) {
    if (i.e.openable === false) return;
    if (open === i) { goClose(); return; }

    var hash = '#/entry/' + i.e.slug;
    if (open) {
      history.replaceState(null, '', hash);
      route();
    } else {
      hashPushedByUs = true;
      location.hash = hash;
    }
  }

  function goClose() {
    if (!open) return;
    if (hashPushedByUs) {
      hashPushedByUs = false;
      history.back();
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      route();
    }
  }

  /* ---------- routing and the strip ---------- */

  function route() {
    var m = location.hash.match(/^#\/entry\/([a-z0-9-]+)/);
    var i = m && items.find(function (x) {
      return x.e.slug === m[1] && x.e.openable !== false;
    });

    if (!i) { closeStrip(true); return; }
    if (open === i) return;

    closeStrip(false);
    if (!i.sky && night === !!i.e.built) setNight(!i.e.built, false);
    open = i;
    info.hidden = true;

    json('data/entries/' + i.e.slug + '.json')
      .catch(function () { return null; })
      .then(function (d) { if (open === i) mount(i, d); });
  }

  function closeStrip(restoreFocus) {
    var was = open;
    open = null;
    if (strip) { strip.remove(); strip = null; }
    if (stripClose) { stripClose.remove(); stripClose = null; }
    document.body.classList.remove('has-strip');
    if (restoreFocus && was && was.node) was.node.focus({ preventScroll: true });
  }

  function mount(i, d) {
    var title = (d && d.title) || i.e.title;

    strip = el('div', 'strip', document.body);
    strip.tabIndex = -1;
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', title);

    stripClose = el('button', 'close', document.body, '\u2715');
    stripClose.type = 'button';
    stripClose.setAttribute('aria-label', 'Close project');
    stripClose.onclick = function (e) { e.stopPropagation(); goClose(); };

  /* Optional per-entry stripHeight (px): shrinks the bar and its images, leaves the text size alone. */
    if (d && d.stripHeight) {
      var sh = parseFloat(d.stripHeight);
      if (sh > 0) {
        var pad = token('--strip-padding');
        var reserve = Math.max(0,
          token('--strip-height') - 2 * pad - token('--full-height'));
        strip.style.setProperty('--strip-height', sh + 'px');
        strip.style.setProperty('--full-height',
          Math.max(0, sh - 2 * pad - reserve) + 'px');
        stripClose.style.setProperty('--strip-height', sh + 'px');
      }
    }

    var rail = el('div', 'rail', strip);
    var text = el('div', 'text', rail);

    if (!d) {
      el('p', '', text, 'Could not load this project.');
    } else {
      var images = d.images || [];

      var first = images[0] ? figure(images[0]) : null;

      el('h2', '', text, title);
      [i.e.year, d.address].forEach(function (s) { if (s) el('p', '', text, s); });

      /* "fields": bold label + regular text. Older keys still display. */
      var fields = d.fields || [].concat(d.details || [], d.credits || [],
        d.description || (d.body || []).map(function (b) { return b.value; }))
        .map(function (s) { return { text: s }; });
      var info2 = el('div', 'fields', text);
      fields.forEach(function (f) {
        var p = el('p', '', info2);
        if (f.label) { el('strong', '', p, f.label); p.appendChild(document.createTextNode(' ')); }
        if (f.text) p.appendChild(document.createTextNode(f.text));
      });

      var links = el('div', 'links', text);
      (d.links || []).forEach(function (l) {
        var a = el('a', '', links, l.label);
        a.href = l.url;
        a.target = '_blank';
        a.rel = 'noopener';
      });

      images.slice(1).forEach(figure);

        if (d.music) {
        var music = el('div', 'music');
        rail.insertBefore(music, text.nextSibling);
        d.music.forEach(function (m) {
          if (m.audio) {
            var box = el('div', 'track', music);
            el('p', '', box, m.title);
            var audio = el('audio', '', box);
            audio.controls = true;
            audio.preload = 'none';
            audio.src = m.audio;
            audio.onplay = function () {
              music.querySelectorAll('audio').forEach(function (other) {
                if (other !== audio) other.pause();
              });
            };
            return;
          }

          var player = el('iframe', m.album ? 'album' : '', music);
          player.title = 'SoundCloud player: ' + m.url.split('/').pop();
          player.allow = 'autoplay';
          player.src = 'https://w.soundcloud.com/player/?visual=false&auto_play=false' +
            '&show_comments=false&url=' + encodeURIComponent(m.url);
        });
      }
    }

    strip.addEventListener('wheel', function (e) {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      /* Let long text scroll vertically under the pointer. */
      var box = e.target.closest('.fields');
      if (box && box.scrollHeight > box.clientHeight) return;
      e.preventDefault();
      strip.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    }, { passive: false });

    document.body.classList.add('has-strip');
    strip.focus({ preventScroll: true });

    function figure(im) {
      var fig = el('figure', '', rail);
      var img = el('img', '', fig);
      img.src = im.src;
      img.alt = im.caption || title;
      if (im.caption) el('figcaption', '', fig, im.caption);
      return img;
    }

    function centre(first) {
      if (!first) { rail.style.paddingLeft = '0px'; return; }
      var r = i.node.getBoundingClientRect();
      var w = first.offsetWidth;
      rail.style.paddingLeft =
        Math.max(0, Math.min(innerWidth - w, r.left + r.width / 2 - w / 2)) + 'px';
    }
  }

  /* ---------- boot ---------- */

  document.addEventListener('DOMContentLoaded', function () {
    stage = document.getElementById('skyline') || el('main', '', document.body);
    stage.className = 'skyline';
    stage.textContent = '';

    /* Outline filter, used from CSS as filter: url(#outline). Pixels under
       about 40% opacity are ignored. stdDeviation = line thickness in px. */
    document.body.insertAdjacentHTML('beforeend',
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
      '<filter id="outline">' +
      '<feComponentTransfer in="SourceAlpha" result="solid">' +
      '<feFuncA type="discrete" tableValues="0 0 1 1 1"/></feComponentTransfer>' +
      /* Blur, then sharpen the alpha: a smooth, rounded line. */
      '<feGaussianBlur in="solid" stdDeviation="3"/>' +
      '<feComponentTransfer><feFuncA type="linear" slope="8" intercept="-0.8"/></feComponentTransfer>' +
      '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>' +
      '</filter></svg>');

    /* Text over the ground line, day view only. */
    document.body.insertAdjacentHTML('beforeend',
      '<div class="ground-labels">' +
      '<span>Adrien Binet</span>' +
      '<a href="tel:+13128024955">(312) 802-4955</a>' +
      '<a href="mailto:AdrienBinet@pm.me">AdrienBinet@pm.me</a>' +
      '</div>');

    ground = el('div', 'ground', stage);
    flipper = el('div', 'flipper', stage);

    info = el('div', 'info', document.body);
    info.hidden = true;

    sun = el('button', 'sun', document.body);
    sun.type = 'button';
    sun.onclick = function () { goClose(); setNight(!night, true); };
    setNight(false);

    json('data/skyline.json').then(function (data) {
      data.sort(function (a, b) {
        return (a.sortDate || '9999').localeCompare(b.sortDate || '9999');
      });

      var waits = [];
      data.forEach(function (e) {
        var sky = e.type === 'sky';
        var it = { e: e, sky: sky };

        it.node = el('button', sky ? 'bird' : 'building ' + (e.built ? 'built' : 'unbuilt'),
          sky ? document.body : flipper);
        it.node.type = 'button';
        /* Optional "layer": higher numbers sit in front. Default is date order. */
        if (!sky && e.layer != null) it.node.style.zIndex = e.layer;
        it.node.setAttribute('aria-label', e.title + (e.year ? ', ' + e.year : ''));

        if (sky) {
          if (e.asset) {
            it.img = el('img', '', it.node);
            it.img.alt = e.title;
            waits.push(load(it));
          } else {
            it.node.textContent = e.icon || '\u2304';
          }
        } else {
          it.img = el('img', '', it.node);
          it.img.alt = e.title;
          waits.push(load(it));
        }

        bind(it);
        if (sky) drift(it.node);
        items.push(it);
      });

      Promise.all(waits).then(function () {
        if (missing.length) {
          console.warn('skyline: no elevation for ' + missing.join(', ') +
            '. Showing labelled outlines.');
        }
        layout();
        route();
      });
    }).catch(function () {
      el('p', '', stage, 'Could not load the skyline.');
    });

    window.addEventListener('resize', layout);
    window.addEventListener('hashchange', route);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { goClose(); return; }
    });

    /* Drag to pan. A drag must not also count as a tap. */
    stage.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) return;
      dragged = false;
      if (touchScreen.matches && !stage.closest('.has-strip')) {
        dragStart = { x: e.clientX, pan: panX };
      }
    });
    addEventListener('pointermove', function (e) {
      if (!dragStart || !e.isPrimary) return;
      var dx = e.clientX - dragStart.x;
      if (Math.abs(dx) > 8) dragged = true;
      if (dragged) { info.hidden = true; pan(dragStart.pan + dx); }
    });
    ['pointerup', 'pointercancel'].forEach(function (type) {
      addEventListener(type, function () { dragStart = null; });
    });
    stage.addEventListener('click', function (e) {
      if (dragged && e.detail) e.stopPropagation();
      dragged = false;
    }, true);

    /* Stop trackpad pinch and Ctrl + wheel from zooming the page. */
    stage.addEventListener('wheel', function (e) {
      if (e.ctrlKey) e.preventDefault();
    }, { passive: false });

    stage.addEventListener('click', function () { goClose(); });
  });
})();