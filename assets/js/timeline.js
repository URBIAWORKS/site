/* ==========================================================================
   timeline.js — Adrien Binet Portfolio
   Renders the timeline from data/timeline.json, opens one horizontal
   strip per project inside its entry row. No frameworks, no build step.
   Behaviour spec: docs/BRIEF.md §3. Markup contract: see the render
   functions below — CSS keys off these exact classes.
   ========================================================================== */

(function () {
  'use strict';

  /* Reserved for future use (colour coding, kind-specific behaviour).
     Not rendered anywhere in this build. */
  var KIND_LABELS = {
    project: 'Project',
    milestone: 'Milestone',
    award: 'Award',
    event: 'Event'
  };

  var entries = [];      // timeline.json, sorted newest first
  var openSlug = null;   // slug whose strip is open, or null

  document.addEventListener('DOMContentLoaded', init);

  /* ---- boot ------------------------------------------------------------- */

  function init() {
    var container = document.getElementById('entriesContainer');
    if (!container) {
      showError(document.body, 'Timeline container missing from index.html.');
      return;
    }
    container.classList.add('timeline');   // spine positioning context (CSS)

    ensureCloseButton();

    fetchJSON('data/timeline.json')
      .then(function (data) {
        entries = (data || []).slice().sort(bySortDate);
        renderTimeline(container);
        routeFromHash();
      })
      .catch(function () {
        showError(container,
          'Could not load the timeline. Refresh the page — if this persists, ' +
          'the data files are missing from data/.');
      });

    window.addEventListener('hashchange', routeFromHash);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openSlug) closeStrip(true);
    });

    /* Click on empty timeline space (not a tile, not the strip, not the ✕)
       closes the open strip. Per-element clicks stop here via closest(). */
    document.addEventListener('click', function (e) {
      if (!openSlug) return;
      if (e.target.closest('.tile-button')) return;
      if (e.target.closest('.strip')) return;
      if (e.target.closest('.strip-close')) return;
      closeStrip(true);
    });
  }

  /* ---- data helpers ------------------------------------------------------ */

  function fetchJSON(url) {
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error(url + ' -> ' + res.status);
      return res.json();
    });
  }

  /* Newest at the top, oldest at the bottom (owner's chosen direction). */
  function bySortDate(a, b) {
    if (a.sortDate < b.sortDate) return 1;
    if (a.sortDate > b.sortDate) return -1;
    return 0;
  }

  /* Numerological (natural) order: digit runs compare as numbers, so
     _2 sorts before _10 and _01 before _1. Used for strip image order. */
  function naturalCompare(a, b) {
    var ax = String(a).toLowerCase().match(/(\d+|\D+)/g) || [];
    var bx = String(b).toLowerCase().match(/(\d+|\D+)/g) || [];
    for (var i = 0; i < Math.max(ax.length, bx.length); i++) {
      var an = ax[i], bn = bx[i];
      if (an === undefined) return -1;
      if (bn === undefined) return 1;
      if (/\d/.test(an) && /\d/.test(bn)) {
        var d = parseInt(an, 10) - parseInt(bn, 10);
        if (d !== 0) return d;
      } else if (an !== bn) {
        return an < bn ? -1 : 1;
      }
    }
    return 0;
  }

  function showError(where, message) {
    var div = document.createElement('div');
    div.className = 'data-error';
    div.textContent = message;
    where.appendChild(div);
  }

  /* A tile is interactive (opens a strip) when it has a thumbnail, or when
     its timeline.json entry sets "openable": true. Text-only tiles default
     to inert. */
  function isInteractive(entry) {
    return !!entry.thumb || entry.openable === true;
  }

  /* ---- timeline rendering -------------------------------------------------
     Markup contract per entry (CSS depends on every class here):

     <div class="timeline-entry" data-side="work|personal" [--space-after set inline]>
       <div class="tile work|personal [tile-text-only]">

         WITH a thumbnail — the button wraps ONLY the image;
         the caption sits AFTER the button, not clickable:
         <button class="tile-button" data-slug aria-expanded="false">
           <img class="tile-thumb">
         </button>
         <span class="tile-caption">
           <span class="tile-title">…</span>
           <span class="tile-year">YYYY</span>
         </span>

         TEXT-ONLY, "openable": true — the caption IS the button:
         <button class="tile-button" data-slug aria-expanded="false">
           <span class="tile-caption">
             <span class="tile-title">…</span>
             <span class="tile-year">YYYY</span>
           </span>
         </button>

         TEXT-ONLY, not openable — plain text, no button at all:
         <span class="tile-caption">
           <span class="tile-title">…</span>
           <span class="tile-year">YYYY</span>
         </span>

       </div>
       <div class="strip">…</div>              (only while open)
     </div>

     side comes VERBATIM from the entry's "side" field. There is no
     alternation logic anywhere in this file. */

  function renderTimeline(container) {
    container.innerHTML = '';
    entries.forEach(function (entry, index) {
      container.appendChild(createEntryRow(entry, index));
    });
  }

  function createEntryRow(entry, index) {
    var side = entry.side === 'personal' ? 'personal' : 'work';

    var row = document.createElement('div');
    row.className = 'timeline-entry';
    row.dataset.side = side;
    row.dataset.slug = entry.slug;
    if (entry.spaceAfter && entry.spaceAfter !== 1) {
      row.style.setProperty('--space-after', entry.spaceAfter);
    }

    var tile = document.createElement('div');
    tile.className = 'tile ' + side + (entry.thumb ? '' : ' tile-text-only');

    /* Only interactive entries get a button: any entry with a thumbnail,
       or a text-only entry whose JSON sets "openable": true. */
    var button = null;
    if (isInteractive(entry)) {
      button = document.createElement('button');
      button.className = 'tile-button';
      button.type = 'button';
      button.dataset.slug = entry.slug;
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', 'strip-' + entry.slug);
      button.setAttribute('aria-label', entry.title + (entry.year ? ', ' + entry.year : ''));
      button.addEventListener('click', function () {
        if (openSlug === entry.slug) {
          closeStrip(true);
        } else {
          openStrip(entry, button);
        }
      });
    }

    var caption = document.createElement('span');
    caption.className = 'tile-caption';

    var title = document.createElement('span');
    title.className = 'tile-title';
    title.textContent = entry.title;

    var year = document.createElement('span');
    year.className = 'tile-year';
    year.textContent = entry.year;

    caption.appendChild(title);
    caption.appendChild(year);

    if (entry.thumb) {
      var img = document.createElement('img');
      img.className = 'tile-thumb';
      img.src = entry.thumb;
      img.alt = entry.title;
      if (index > 0) img.loading = 'lazy';
      img.addEventListener('load', function () {
        img.width = img.naturalWidth;    /* no reflow on load */
        img.height = img.naturalHeight;
      });

      /* Image tile: button wraps ONLY the image; caption outside. */
      button.appendChild(img);
      tile.appendChild(button);
      tile.appendChild(caption);
    } else if (button) {
      /* Text-only but openable: the caption IS the button. */
      button.appendChild(caption);
      tile.appendChild(button);
    } else {
      /* Text-only, inert: plain text. No button, no focus, no click. */
      tile.appendChild(caption);
    }

    row.appendChild(tile);
    return row;
  }

  /* ---- the strip -----------------------------------------------------------
     Appended INSIDE its entry row, positioned by CSS out of flow so entries
     above and below do not shift while it is open (brief §3). DOM order:
     first image -> text column -> remaining images. On the work side the
     CSS flips the scroller's direction, anchoring the first image at the
     spine with overflow running leftward — identical DOM, both sides. */

  function openStrip(entry, tileButton) {
    closePreviousStrip();

    fetchJSON('data/entries/' + entry.slug + '.json')
      .then(function (data) { mountStrip(entry, data, tileButton); })
      .catch(function () {
        mountStripError(entry, tileButton);
      });
  }

  function mountStripError(entry, tileButton) {
    var row = rowFor(entry.slug);
    var strip = document.createElement('div');
    strip.className = 'strip';
    strip.id = 'strip-' + entry.slug;
    strip.tabIndex = -1;
    showError(strip, 'Could not load this project\u2019s content.');
    finishOpen(row, strip, tileButton);
  }

  function mountStrip(entry, data, tileButton) {
    var row = rowFor(entry.slug);

    var strip = document.createElement('div');
    strip.className = 'strip';
    strip.id = 'strip-' + entry.slug;
    strip.tabIndex = -1;
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', data.title || entry.title);

    var rail = document.createElement('div');
    rail.className = 'strip-rail';

    var images = (data.images || []).slice()
      .sort(function (a, b) { return naturalCompare(a.src, b.src); });

    /* first image — kept as a handle so it can be centred on the thumb */
    var firstFig = null;
    if (images.length > 0) {
      firstFig = stripFigure(images[0], false);
      rail.appendChild(firstFig);
    }

    /* text column after the first image */
    rail.appendChild(stripText(data));

    /* remaining images after the text — all loaded eagerly, and collected
       so the centring can re-run as each one decodes. */
    var laterFigs = [];
    for (var i = 1; i < images.length; i++) {
      var fig = stripFigure(images[i], false);
      laterFigs.push(fig);
      rail.appendChild(fig);
    }

    strip.appendChild(rail);
    finishOpen(row, strip, tileButton);

    /* Centre the first image on the thumbnail, both axes. The rail's width
       is only final once every image has DECODED — an image still loading
       has zero width, which skews both the measurement and the reachable
       scroll range — so re-centre as each image arrives. Each pass
       measures the current error exactly and corrects it; the last pass,
       with all widths final, is the definitive one. 'error' counts too,
       so one missing file can't hold the process open. Vertical centring
       is already handled by --strip-top in finishOpen. */
    if (firstFig) {
      var firstImg = firstFig.querySelector('img');
      var anchor = tileButton || row.querySelector('.tile');

      var pending = 1 + laterFigs.length;
      var settle = function () {
        pending--;
        centreFirstImage(row, firstImg, anchor);
      };
      var watch = function (img) {
        if (img.complete && img.naturalWidth > 0) {
          settle();
        } else {
          img.addEventListener('load', settle);
          img.addEventListener('error', settle);
        }
      };
      watch(firstImg);
      laterFigs.forEach(function (fig) { watch(fig.querySelector('img')); });
    }
  }

  function finishOpen(row, strip, tileButton) {
    /* Anchor the strip on the tile's horizontal centreline: the tile's
       centre offset from the entry's top, stored for CSS in --strip-top. */
    var anchor = tileButton || row.querySelector('.tile');
    var anchorRect = anchor.getBoundingClientRect();
    var rowRect = row.getBoundingClientRect();
    row.style.setProperty('--strip-top',
      (anchorRect.top + anchorRect.height / 2 - rowRect.top) + 'px');

    row.appendChild(strip);
    bindWheelScroll(strip);
    row.classList.add('is-open');
    document.body.classList.add('has-open-strip');
    if (tileButton) tileButton.setAttribute('aria-expanded', 'true');
    openSlug = row.dataset.slug;
    setLocationHash('#/entry/' + openSlug);
    strip.focus({ preventScroll: true });
  }

  /* Bring the first image over the anchor (thumbnail) with a SCROLL offset.
     The scroll↔movement relationship is calibrated empirically (nudge and
     measure) instead of assuming a scrollLeft sign convention, which
     browsers disagree on for RTL scrollers. */
  function centreFirstImage(row, img, anchor) {
    var strip = row.querySelector('.strip');
    if (!strip) return;

    var centreOf = function (el) {
      var r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    };
    var delta = centreOf(anchor) - centreOf(img);  // where the image must move
    if (!delta) return;

    var probe = 40;
    var before = centreOf(img);
    strip.scrollLeft += probe;
    var perUnit = (centreOf(img) - before) / probe;   /* ≈ −1 LTR, +1 RTL */
    if (!perUnit) return;
    strip.scrollLeft += (delta / perUnit) - probe;    /* browser clamps to range */
  }

  /* Vertical mouse wheel over the strip scrolls it horizontally, away from
     the spine. Horizontal trackpad deltas and touch panning are already
     native. At either end of the rail the wheel is released so the page
     itself keeps scrolling. */
  function bindWheelScroll(strip) {
    var railEl = strip.querySelector('.strip-rail');
    var rtl = !!railEl && getComputedStyle(railEl).direction === 'rtl';
    strip.addEventListener('wheel', function (e) {
      if (e.deltaX !== 0 || e.deltaY === 0) return;  // native handles sideways input
      var max = strip.scrollWidth - strip.clientWidth;
      if (max <= 0) return;                          // rail fits: page scrolls
      var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;  // lines → px
      var lo = rtl ? -max : 0;
      var hi = rtl ? 0 : max;
      var target = strip.scrollLeft + (rtl ? -dy : dy);
      if (target <= lo || target >= hi) {
        var atEdge = rtl ? (target >= 0 || target <= -max)
                         : (target <= 0 || target >= max);
        if (atEdge) return;                          // nothing left: page scrolls
      }
      e.preventDefault();
      strip.scrollLeft = Math.min(hi, Math.max(lo, target));
    }, { passive: false });
  }

  function stripFigure(imageDef, lazy) {
    var fig = document.createElement('figure');
    fig.className = 'strip-figure';

    var img = document.createElement('img');
    img.src = imageDef.src;
    img.alt = imageDef.caption || '';
    if (lazy) img.loading = 'lazy';
    img.addEventListener('load', function () {
      img.width = img.naturalWidth;
      img.height = img.naturalHeight;
    });
    fig.appendChild(img);

    if (imageDef.caption) {
      var cap = document.createElement('figcaption');
      cap.className = 'strip-caption';
      cap.textContent = imageDef.caption;
      fig.appendChild(cap);
    }
    return fig;
  }

  function stripText(data) {
    var box = document.createElement('div');
    box.className = 'strip-text';

    if (data.title) {
      var h = document.createElement('h2');
      h.textContent = data.title;
      h.style.fontSize = 'var(--font-strip-title)';
      box.appendChild(h);
    }
    if (data.year) {
      var y = document.createElement('p');
      y.textContent = data.year;
      box.appendChild(y);
    }

    (data.body || []).forEach(function (block) {
      if (block.type === 'text' && block.value) {
        var p = document.createElement('p');
        p.textContent = block.value;
        box.appendChild(p);
      } else if (block.type === 'quote' && block.value) {
        var q = document.createElement('blockquote');
        q.textContent = block.value;
        if (block.attribution) {
          var c = document.createElement('cite');
          c.textContent = block.attribution;
          q.appendChild(c);
        }
        box.appendChild(q);
      }
      /* unknown block types are skipped silently (brief §4) */
    });

    if (data.links && data.links.length > 0) {
      var ul = document.createElement('ul');
      ul.className = 'strip-links';
      data.links.forEach(function (link) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = link.url;
        a.textContent = link.label;
        a.target = '_blank';
        a.rel = 'noopener';
        li.appendChild(a);
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }

    if (data.credits) {
      var cr = document.createElement('p');
      cr.textContent = data.credits;
      box.appendChild(cr);
    }

    return box;
  }

  /* ---- closing ------------------------------------------------------------ */

  function closePreviousStrip() {
    if (openSlug) closeStrip(false);
  }

  function closeStrip(updateHash) {
    var row = rowFor(openSlug);
    openSlug = null;
    if (!row) return;

    var strip = row.querySelector('.strip');
    if (strip) strip.remove();
    row.classList.remove('is-open');
    document.body.classList.remove('has-open-strip');

    var button = row.querySelector('.tile-button');
    if (button) {
      button.setAttribute('aria-expanded', 'false');
      button.focus({ preventScroll: true });
    }

    if (updateHash) {
      setLocationHash('#/');
    }
  }

  function rowFor(slug) {
    if (!slug) return null;
    return document.querySelector(
      '.timeline-entry[data-slug="' + cssEscape(slug) + '"]');
  }

  function cssEscape(value) {
    if (window.CSS && CSS.escape) return CSS.escape(value);
    return value.replace(/["\\\]]/g, '\\$&');
  }

  /* ---- the ✕ --------------------------------------------------------------- */

  function ensureCloseButton() {
    if (document.querySelector('.strip-close')) return;
    var btn = document.createElement('button');
    btn.className = 'strip-close';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Close project');
    btn.textContent = '\u2715';
    btn.addEventListener('click', function () { closeStrip(true); });
    document.body.appendChild(btn);
  }

  /* ---- hash routing ---------------------------------------------------------
     #/entry/<slug> is the single source of truth. Programmatic hash writes
     come back through hashchange and are ignored when already applied. */

  function setLocationHash(hash) {
    if (location.hash === hash) return;
    location.hash = hash;
  }

  function routeFromHash() {
    var match = location.hash.match(/^#\/entry\/([a-z0-9-]+)/);
    var slug = match ? match[1] : null;

    if (slug && slug === openSlug) return;      // already open

    if (slug) {
      var entry = entries.find(function (e) { return e.slug === slug; });
      if (!entry || !isInteractive(entry)) return;  // unknown or inert entry fails quietly
      openStrip(entry, rowButtonFor(slug));
    } else if (openSlug) {
      closeStrip(false);                        // Back button → close, no hash rewrite
    }
  }

  function rowButtonFor(slug) {
    var row = rowFor(slug);
    return row ? row.querySelector('.tile-button') : null;
  }
})();