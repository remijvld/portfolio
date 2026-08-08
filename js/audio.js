/* =========================================================
   AUDIO — short synthesized blips for the boot sequence.

   Deliberately not an audio file: sourcing/hosting a real sound
   asset for a one-time boot sequence adds a dependency for very
   little gain, when a couple of oscillator envelopes via the Web
   Audio API sound just as "electronic" and keep the project
   self-contained. Muted by default and remembered in
   localStorage — unsolicited sound on a portfolio site is a real
   risk (open offices, quiet rooms), so this stays opt-in. The
   AudioContext is only created after the boot button is pressed,
   which is itself the user gesture autoplay policies require.
========================================================= */
(function(){
  "use strict";

  var ctx = null;
  var enabled = false;
  try{ enabled = localStorage.getItem('skooby-sound') === 'on'; }catch(e){}

  function ensureContext(){
    if(ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function blip(freq, duration, volume, type){
    if(!enabled) return;
    var audioCtx = ensureContext();
    if(!audioCtx) return;
    if(audioCtx.state === 'suspended') audioCtx.resume();

    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    var now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);   // soft attack — no click
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration); // smooth decay
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  SKOOBY.audio = {
    isEnabled: function(){ return enabled; },
    setEnabled: function(next){
      enabled = !!next;
      try{ localStorage.setItem('skooby-sound', enabled ? 'on' : 'off'); }catch(e){}
      if(enabled) ensureContext();
    },
    // a small rising tick — one per boot phase completing
    tick: function(){ blip(720, 0.09, 0.05, 'sine'); },
    // a slightly warmer two-note confirmation — the final "ready" state
    ready: function(){
      blip(660, 0.14, 0.055, 'triangle');
      setTimeout(function(){ blip(880, 0.18, 0.055, 'triangle'); }, 90);
    },
    // a soft low thud for the ignition flash
    ignite: function(){ blip(180, 0.22, 0.06, 'sine'); }
  };
})();
