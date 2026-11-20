/* ============================================================
   AZORA SOLUTIONS — PAYMATE-STYLE PRODUCT SHOWCASE CAROUSEL
   Interactive Touch, Drag & Eased Physics Engine
   Strictly Scoped Controller
   ============================================================ */

(function () {
  'use strict';

  function initPaymateCarousel() {
    var section = document.getElementById('azora-carousel-section');
    if (!section) return;

    var strip = section.querySelector('.az-car-strip');
    var cards = Array.prototype.slice.call(section.querySelectorAll('.az-car-card'));
    var prevBtn = section.querySelector('.az-car-ar.prev');
    var nextBtn = section.querySelector('.az-car-ar.next');
    var segments = Array.prototype.slice.call(section.querySelectorAll('.az-car-segs i'));
    var lbl = section.querySelector('.az-car-lbl');
    var follower = section.querySelector('.az-car-cur');

    if (!strip || !cards.length) return;

    var N = cards.length;
    var cur = 0;
    var isDragging = false;
    var startX = 0;
    var currentX = 0;
    var deltaX = 0;
    var dragThreshold = 45;
    var hasMoved = false;

    // Titles metadata for footer label
    var meta = cards.map(function (card) {
      var h3 = card.querySelector('.az-car-body h3');
      var title = h3 ? h3.textContent.trim() : '';
      var no = card.querySelector('.az-car-no');
      var num = no ? no.textContent.trim() : '';
      return { title: title, num: num };
    });

    // Render cards position based on current active card
    function render(immediate) {
      if (immediate) {
        strip.style.setProperty('--dx', '0px');
      }

      cards.forEach(function (card, i) {
        // Compute circular offset around cur
        var diff = (i - cur + N) % N;
        if (diff > N / 2) diff -= N;

        card.style.setProperty('--o', diff);

        if (diff === 0) {
          card.classList.add('is-cur');
          card.setAttribute('aria-hidden', 'false');
        } else {
          card.classList.remove('is-cur');
          card.setAttribute('aria-hidden', 'true');
        }

        if (Math.abs(diff) > 2) {
          card.classList.add('is-far');
        } else {
          card.classList.remove('is-far');
        }
      });

      // Update Segment Indicators
      segments.forEach(function (seg, i) {
        if (i === cur) seg.classList.add('is-on');
        else seg.classList.remove('is-on');
      });

      // Update Footer Status Label
      if (lbl && meta[cur]) {
        var numStr = (cur + 1 < 10 ? '0' : '') + (cur + 1) + ' / ' + (N < 10 ? '0' : '') + N;
        lbl.innerHTML = numStr + ' · <span>' + meta[cur].title + '</span>';
      }
    }

    function goTo(index) {
      cur = (index % N + N) % N;
      render(false);
    }

    function next() {
      goTo(cur + 1);
    }

    function prev() {
      goTo(cur - 1);
    }

    // Button controls
    if (nextBtn) {
      nextBtn.addEventListener('click', function (e) {
        e.preventDefault();
        next();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener('click', function (e) {
        e.preventDefault();
        prev();
      });
    }

    // Segment clicks
    segments.forEach(function (seg, i) {
      seg.addEventListener('click', function () {
        goTo(i);
      });
    });

    // Card click on non-active card centers it
    cards.forEach(function (card, i) {
      card.addEventListener('click', function (e) {
        if (hasMoved) return; // Prevent navigation if dragged
        if (i !== cur) {
          e.preventDefault();
          goTo(i);
        }
      });
    });

    // Pointer / Touch Dragging Implementation
    function onPointerDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      isDragging = true;
      hasMoved = false;
      startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      currentX = startX;
      deltaX = 0;
      strip.classList.add('is-drag');
    }

    function onPointerMove(e) {
      // Floating cursor follower update
      if (follower && e.pointerType === 'mouse') {
        var rect = strip.getBoundingClientRect();
        var mx = e.clientX - rect.left;
        var my = e.clientY - rect.top;
        follower.style.transform = 'translate3d(' + mx + 'px, ' + my + 'px, 0)';
      }

      if (!isDragging) return;
      currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      deltaX = currentX - startX;

      if (Math.abs(deltaX) > 6) {
        hasMoved = true;
      }

      strip.style.setProperty('--dx', deltaX + 'px');
    }

    function onPointerUp() {
      if (!isDragging) return;
      isDragging = false;
      strip.classList.remove('is-drag');
      strip.style.setProperty('--dx', '0px');

      if (deltaX < -dragThreshold) {
        next();
      } else if (deltaX > dragThreshold) {
        prev();
      }

      deltaX = 0;
    }

    strip.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Prevent image ghost dragging
    strip.querySelectorAll('img').forEach(function (img) {
      img.setAttribute('draggable', 'false');
    });

    // Keyboard Arrow navigation when strip or section has focus
    strip.setAttribute('tabindex', '0');
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      }
    });

    // Initial render
    render(true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPaymateCarousel);
  } else {
    initPaymateCarousel();
  }
})();
