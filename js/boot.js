/* =========================================================
   BOOT — controls the entry gate: gates the real page behind
   a single button, runs the terminal boot sequence on click,
   and hands off to the rest of the site on completion.

   Progress is tied to something real, same principle as the
   old fake-progress-bar this replaces: the sequence only
   completes once (a) every phase has actually played and
   (b) the real `window.load` event has fired — whichever is
   later. A hard safety-net timeout still exists in case a
   slow asset stalls `load` indefinitely.
========================================================= */
(function(){
  "use strict";

  var state = SKOOBY.state;
  var reduced = state.prefersReducedMotion;

  var bootEl      = document.getElementById('boot');
  var gateEl      = document.getElementById('bootGate');
  var termEl      = document.getElementById('bootTerm');
  var btnEl       = document.getElementById('bootBtn');
  var soundBtn    = document.getElementById('bootSound');
  var flashEl     = document.getElementById('bootFlash');
  var linesEl     = document.getElementById('bootLines');
  var announceEl  = document.getElementById('bootAnnounce');
  var barFillEl   = document.getElementById('bootBarFill');
  var pctEl       = document.getElementById('bootPct');
  var skipEl      = document.getElementById('bootSkip');
  var hexLeftEl   = document.getElementById('bootHexLeft');
  var hexRightEl  = document.getElementById('bootHexRight');

  if(!bootEl) return; // markup missing — fail open rather than block the page

  var gatedEls = [
    document.getElementById('main-content'),
    document.querySelector('nav'),
    document.querySelector('footer'),
    document.getElementById('toTop')
  ].filter(Boolean);

  var HEX_CHARS = '0123456789ABCDEF';
  var hexTimer = null;
  var pageLoaded = document.readyState === 'complete';
  var bootFinished = false;

  window.addEventListener('load', function(){ pageLoaded = true; });

  function randomHexBlock(){
    var lines = [];
    for(var i=0;i<26;i++){
      var line = '';
      for(var j=0;j<4;j++) line += HEX_CHARS[Math.floor(Math.random()*16)];
      lines.push(line);
    }
    return lines.join('\n');
  }
  function startHex(){
    if(!hexLeftEl || !hexRightEl || reduced) return;
    var refresh = function(){ hexLeftEl.textContent = randomHexBlock(); hexRightEl.textContent = randomHexBlock(); };
    refresh();
    hexTimer = setInterval(refresh, 220);
  }
  function stopHex(){ if(hexTimer){ clearInterval(hexTimer); hexTimer = null; } }

  /* ---------------------------------------------------------
     GATING — lock the real page behind the boot screen
  --------------------------------------------------------- */
  function gatePage(){
    document.body.classList.add('scroll-lock');
    gatedEls.forEach(function(el){
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
    });
  }
  function ungatePage(){
    document.body.classList.remove('scroll-lock');
    gatedEls.forEach(function(el){
      el.removeAttribute('inert');
      el.removeAttribute('aria-hidden');
    });
  }

  /* ---------------------------------------------------------
     COMPLETION — hand off to the rest of the site
  --------------------------------------------------------- */
  function completeBoot(instant){
    if(bootFinished) return;
    bootFinished = true;
    stopHex();
    ungatePage();
    try{ sessionStorage.setItem('skooby-booted', '1'); }catch(e){}

    if(instant || reduced){
      bootEl.style.display = 'none';
      fireBootComplete();
      return;
    }
    bootEl.classList.add('exit');
    bootEl.addEventListener('animationend', function onEnd(){
      bootEl.removeEventListener('animationend', onEnd);
      bootEl.style.display = 'none';
    });
    fireBootComplete();
  }
  function fireBootComplete(){
    state.booted = true;
    document.dispatchEvent(new CustomEvent('skooby:boot-complete'));
  }

  /* ---------------------------------------------------------
     REPEAT VISIT — same session, already seen the sequence
  --------------------------------------------------------- */
  var alreadyBooted = false;
  try{ alreadyBooted = sessionStorage.getItem('skooby-booted') === '1'; }catch(e){}
  if(alreadyBooted){
    bootEl.style.display = 'none';
    ungatePage();
    fireBootComplete();
    return;
  }
  gatePage();

  /* ---------------------------------------------------------
     SOUND TOGGLE
  --------------------------------------------------------- */
  function refreshSoundLabel(){
    if(!soundBtn) return;
    var on = SKOOBY.audio && SKOOBY.audio.isEnabled();
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    var label = soundBtn.querySelector('.boot-sound-label');
    var dict = SKOOBY.i18n.dict[document.documentElement.lang] || SKOOBY.i18n.dict.en;
    if(label) label.textContent = on ? dict['boot.soundOn'] : dict['boot.soundOff'];
  }
  if(soundBtn){
    soundBtn.addEventListener('click', function(){
      SKOOBY.audio.setEnabled(!SKOOBY.audio.isEnabled());
      refreshSoundLabel();
    });
    refreshSoundLabel();
  }

  /* ---------------------------------------------------------
     TYPEWRITER — reveals one phase line's text at a real,
     readable typing pace, then marks its status resolved.
  --------------------------------------------------------- */
  var CHARS_PER_MS = reduced ? 0 : 1000 / 70; // ~70 chars/sec — brisk, still legible as "typing"

  function typeLine(lineEl, text, done){
    var txtEl = lineEl.querySelector('.txt');
    lineEl.classList.add('show', 'typing');
    if(reduced){
      txtEl.textContent = text;
      lineEl.classList.remove('typing');
      done();
      return;
    }
    var i = 0;
    var msPerChar = CHARS_PER_MS;
    (function step(){
      i++;
      txtEl.textContent = text.slice(0, i);
      if(i < text.length){
        setTimeout(step, msPerChar);
      } else {
        lineEl.classList.remove('typing');
        done();
      }
    })();
  }

  function buildLine(){
    var el = document.createElement('div');
    el.className = 'boot-line';
    el.innerHTML = '<span class="txt"></span><span class="status ok"></span>';
    return el;
  }

  /* ---------------------------------------------------------
     THE SEQUENCE
  --------------------------------------------------------- */
  var PHASE_COUNT = 7;

  function runSequence(){
    var dict = SKOOBY.i18n.dict[document.documentElement.lang] || SKOOBY.i18n.dict.en;
    var phases = [];
    for(var p=1;p<=PHASE_COUNT;p++){
      phases.push({ txt: dict['boot.p'+p+'.txt'], status: dict['boot.p'+p+'.status'] });
    }

    gateEl.classList.add('hide');
    if(flashEl){ flashEl.classList.add('fire'); setTimeout(function(){ flashEl.classList.remove('fire'); }, 550); }
    SKOOBY.audio && SKOOBY.audio.ignite();

    setTimeout(function(){
      gateEl.style.display = 'none'; // inline style always wins the cascade — no ambiguity with the
                                      // base .boot-gate{display:flex} rule the way the `hidden`
                                      // attribute would have (see css/boot.css for the same class of bug)
      termEl.hidden = false;
      requestAnimationFrame(function(){ termEl.classList.add('show'); });
      setTimeout(function(){ if(skipEl){ skipEl.hidden = false; requestAnimationFrame(function(){ skipEl.classList.add('show'); }); } }, 900);
      playPhase(0, phases);
    }, reduced ? 60 : 380);
  }

  function playPhase(index, phases){
    if(bootFinished) return;
    if(index >= phases.length){
      finishSequence();
      return;
    }
    var phase = phases[index];
    var lineEl = buildLine();
    linesEl.appendChild(lineEl);

    // one brief, deliberate glitch — after the RENDER phase (index 2),
    // never repeated, so it reads as "something real flickered" rather
    // than a constant tic
    if(index === 2 && !reduced){
      termEl.classList.add('glitch');
      setTimeout(function(){ termEl.classList.remove('glitch'); }, 200);
    }

    typeLine(lineEl, phase.txt, function(){
      var statusEl = lineEl.querySelector('.status');
      statusEl.textContent = '[' + phase.status + ']';
      lineEl.classList.add('done');
      SKOOBY.audio && SKOOBY.audio.tick();
      if(announceEl) announceEl.textContent = phase.txt.replace(/·+/g, ' ') + ' — ' + phase.status;

      var pct = Math.round(((index+1) / phases.length) * 100);
      barFillEl.style.width = pct + '%';
      pctEl.textContent = pct + '%';

      setTimeout(function(){ playPhase(index+1, phases); }, reduced ? 40 : 160);
    });
  }

  function finishSequence(){
    SKOOBY.audio && SKOOBY.audio.ready();
    var waitForLoad = function(cb){
      if(pageLoaded){ cb(); return; }
      var to = setTimeout(cb, 3200); // safety net — never hang on a slow asset
      window.addEventListener('load', function once(){
        window.removeEventListener('load', once);
        clearTimeout(to);
        cb();
      });
    };
    waitForLoad(function(){
      setTimeout(function(){ completeBoot(false); }, reduced ? 80 : 420);
    });
  }

  /* ---------------------------------------------------------
     WIRING
  --------------------------------------------------------- */
  if(btnEl){
    btnEl.addEventListener('click', runSequence);
    // autofocus so keyboard users land straight on the only
    // interactive element on screen
    requestAnimationFrame(function(){ btnEl.focus(); });
  }
  if(skipEl){
    skipEl.addEventListener('click', function(){ completeBoot(true); });
  }

  startHex();
})();
