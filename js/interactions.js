/* =========================================================
   INTERACTIONS — everything that doesn't need to wait for the
   boot sequence: nav behavior, scroll progress, the mobile
   menu, magnetic/spotlight/tilt micro-interactions, the Discord
   copy button, and the live local-time readout. These all sit
   below the opaque boot overlay, so there's no harm in wiring
   them immediately (unlike starfield/constellation, which
   render pixels that would otherwise be wasted while hidden).
========================================================= */
(function(){
  "use strict";

  var state = SKOOBY.state;
  var reduced = state.prefersReducedMotion;
  var pointer = state.pointer;

  // Single shared pointer-position source. The starfield parallax and
  // the constellation field both need cursor position; tracking it once
  // here (instead of each module attaching its own window listener)
  // avoids running two identical event handlers on every mousemove.
  if(!reduced){
    window.addEventListener('mousemove', function(e){ pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
    window.addEventListener('mouseleave', function(){ pointer.active = false; });
  }

  /* ---------------------------------------------------------
     NAV + SCROLL PROGRESS + PARALLAX ORBS (rAF-throttled)
  --------------------------------------------------------- */
  var spb = document.getElementById('spb');
  var navEl = document.getElementById('nav');
  var toTopBtn = document.getElementById('toTop');
  var toTopFill = toTopBtn ? toTopBtn.querySelector('.fill') : null;
  var secs = ['hero','about','skills','work','testimonials','contact'];
  var scrollTicking = false;
  var orbEls = reduced ? [] : Array.prototype.slice.call(document.querySelectorAll('.bg-orbs .orb'));

  function onScrollFrame(){
    scrollTicking = false;
    var max = document.body.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max * 100) : 0;
    spb.style.width = pct + '%';
    spb.setAttribute('aria-valuenow', Math.round(pct));
    navEl.classList.toggle('s', window.scrollY > 60);
    if(toTopBtn){
      toTopBtn.classList.toggle('show', window.scrollY > window.innerHeight * 0.6);
      if(toTopFill) toTopFill.style.strokeDashoffset = (126 - (pct/100*126));
    }
    if(orbEls.length){
      var sy2 = window.scrollY;
      orbEls.forEach(function(orb){
        var speed = parseFloat(orb.getAttribute('data-speed')) || 0.05;
        orb.style.transform = 'translateY(' + (-sy2 * speed) + 'px)';
      });
    }
    var sy = window.scrollY + 140;
    secs.forEach(function(id){
      var el = document.getElementById(id);
      var lk = document.querySelector('.nlinks a[href="#'+id+'"]');
      if(!el||!lk) return;
      var isAct = sy >= el.offsetTop && sy < el.offsetTop + el.offsetHeight;
      lk.classList.toggle('act', isAct);
      if(isAct) lk.setAttribute('aria-current','true'); else lk.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', function(){
    if(!scrollTicking){ requestAnimationFrame(onScrollFrame); scrollTicking = true; }
  }, { passive: true });
  onScrollFrame();

  if(toTopBtn){
    toTopBtn.addEventListener('click', function(){
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      var mainEl = document.getElementById('main-content');
      if(mainEl){ mainEl.setAttribute('tabindex','-1'); mainEl.focus(); }
    });
  }

  /* ---------------------------------------------------------
     WARP ARRIVAL — brief brightness pulse on the section a
     nav link jumps to, scoped only to explicit anchor clicks
     (never fires on ordinary scrolling).
  --------------------------------------------------------- */
  if(!reduced){
    var pendingWarpTarget = null;
    var settleWarp = function(){
      if(!pendingWarpTarget) return;
      var el = pendingWarpTarget;
      pendingWarpTarget = null;
      el.classList.remove('warp-arrive');
      void el.offsetWidth; // force reflow so the animation restarts if triggered again quickly
      el.classList.add('warp-arrive');
      setTimeout(function(){ el.classList.remove('warp-arrive'); }, 650);
    };
    if('onscrollend' in window) window.addEventListener('scrollend', settleWarp);
    document.querySelectorAll('a[href^="#"]:not([href="#main-content"])').forEach(function(link){
      link.addEventListener('click', function(){
        var target = document.getElementById(link.getAttribute('href').slice(1));
        if(!target) return;
        pendingWarpTarget = target;
        if(!('onscrollend' in window)) setTimeout(settleWarp, 650);
      });
    });
  }

  /* ---------------------------------------------------------
     DISCORD — copy to clipboard with accessible status
  --------------------------------------------------------- */
  var discordBtn = document.getElementById('discordCopyBtn');
  var discordStatus = document.getElementById('discordCopyStatus');
  if(discordBtn){
    discordBtn.addEventListener('click', function(){
      var handle = 'skooby_off';
      var done = function(ok){
        var original = discordBtn.textContent;
        discordBtn.textContent = 'Copied — ' + handle;
        if(discordStatus) discordStatus.textContent = ok !== false ? 'Discord handle copied to clipboard.' : 'Discord handle: ' + handle;
        setTimeout(function(){ discordBtn.textContent = original; }, 1800);
      };
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(handle).then(function(){ done(true); }).catch(function(){ done(false); });
      } else { done(false); }
    });
  }

  /* ---------------------------------------------------------
     LOCAL TIME — Skooby's actual local time (Europe/Paris)
  --------------------------------------------------------- */
  (function(){
    var el = document.getElementById('localTime');
    if(!el) return;
    function tick(){
      try{
        el.textContent = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit'
        }).format(new Date());
      }catch(e){ /* Intl/timezone unsupported: leave placeholder */ }
    }
    tick();
    setInterval(tick, 30000);
  })();

  /* ---------------------------------------------------------
     MOBILE MENU — a11y: hidden attr, aria-expanded, focus trap, Esc
  --------------------------------------------------------- */
  var mobOpen = false;
  var mobmenuEl = document.getElementById('mobmenu');
  var burgerEl = document.querySelector('.burger');
  var lastFocused = null;

  function trapFocus(e){
    if(!mobOpen) return;
    var focusables = mobmenuEl.querySelectorAll('a, button');
    if(!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length-1];
    if(e.key === 'Tab'){
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    } else if(e.key === 'Escape'){
      closeMobMenu();
      burgerEl.focus();
    }
  }
  function openMobMenu(){
    mobOpen = true;
    lastFocused = document.activeElement;
    mobmenuEl.hidden = false;
    requestAnimationFrame(function(){ mobmenuEl.classList.add('open'); });
    burgerEl.setAttribute('aria-expanded','true');
    burgerEl.setAttribute('aria-label','Close menu');
    document.body.classList.add('scroll-lock');
    document.addEventListener('keydown', trapFocus);
    var first = mobmenuEl.querySelector('a');
    if(first) first.focus();
  }
  function closeMobMenu(){
    mobOpen = false;
    mobmenuEl.classList.remove('open');
    burgerEl.setAttribute('aria-expanded','false');
    burgerEl.setAttribute('aria-label','Open menu');
    document.body.classList.remove('scroll-lock');
    document.removeEventListener('keydown', trapFocus);
    setTimeout(function(){ if(!mobOpen) mobmenuEl.hidden = true; }, 10);
    if(lastFocused && lastFocused.focus) lastFocused.focus();
  }
  window.toggleMenu = function(){ mobOpen ? closeMobMenu() : openMobMenu(); };
  window.closeMob = closeMobMenu;

  /* ---------------------------------------------------------
     MICRO-INTERACTIONS — magnetic buttons, spotlight cards, tilt
  --------------------------------------------------------- */
  if(!reduced && !state.isCoarsePointer){
    document.querySelectorAll('.btn-primary, .btn-secondary, .btn-hire').forEach(function(btn){
      btn.addEventListener('mousemove', function(e){
        var r = btn.getBoundingClientRect();
        var mx = e.clientX - r.left - r.width/2;
        var my = e.clientY - r.top - r.height/2;
        btn.style.transform = 'translate(' + (mx*0.18) + 'px,' + (my*0.32) + 'px)';
      });
      btn.addEventListener('mouseleave', function(){ btn.style.transform = ''; });
    });

    document.querySelectorAll('.ab-card, .ts-card').forEach(function(card){
      card.addEventListener('mousemove', function(e){
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left)/r.width*100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top)/r.height*100) + '%');
      });
    });

    document.querySelectorAll('.planet').forEach(function(planet){
      planet.addEventListener('mousemove', function(e){
        var r = planet.getBoundingClientRect();
        var px = (e.clientX - r.left)/r.width - 0.5;
        var py = (e.clientY - r.top)/r.height - 0.5;
        planet.style.setProperty('--tilt-x', (px*14) + 'deg');
        planet.style.setProperty('--tilt-y', (py*-14) + 'deg');
      });
      planet.addEventListener('mouseleave', function(){
        planet.style.setProperty('--tilt-x','0deg');
        planet.style.setProperty('--tilt-y','0deg');
      });
    });
  }
})();
