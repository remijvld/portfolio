/* =========================================================
   CONSTELLATION — shooting stars + the cursor-reactive star
   field. Starts once the boot sequence hands off, same
   reasoning as starfield.js.

   Two ambient effects share one canvas and one rAF loop (one
   clearRect, one paint pass) rather than two competing loops,
   since neither is expensive enough alone to justify its own
   render cycle.

   The constellation field is the site's signature interaction:
   move the cursor near a star and it wakes — nearby activated
   stars link to each other and to the cursor, so exploring the
   page traces a small, temporary asterism. This is a direct,
   literal expression of "Code Universe" rather than a decorative
   flourish: the brand's own metaphor (skills as constellations,
   in the Systems section) becomes something the visitor can
   reach out and draw for themselves. Deliberately restrained —
   a sparse field and a small activation radius, so it reads as
   "something is here to discover" rather than a wall-to-wall
   particle-network background.
========================================================= */
SKOOBY.onBooted(function(){
  var state = SKOOBY.state, pointer = state.pointer, k = SKOOBY.constants;
  if(state.prefersReducedMotion) return; // decorative-only layer, skipped entirely for reduced motion

  var canvas = document.getElementById('drift-canvas');
  var ctx = canvas.getContext('2d');
  var W, H, DPR;
  var field = [];
  var enableConstellation = !state.isCoarsePointer; // no persistent cursor on touch — the field would just sit inert

  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); // draw in CSS-pixel space; buffer matches real device pixels
    seedField();
  }
  function seedField(){
    if(!enableConstellation) return;
    var count = Math.min(70, Math.round((W*H)/k.FIELD_DENSITY));
    field = [];
    for(var i=0;i<count;i++){
      field.push({
        x: Math.random()*W, y: Math.random()*H,
        r: Math.random()*1.1 + 0.6,
        phase: Math.random()*Math.PI*2, // ambient twinkle offset, independent of the cursor
        act: 0                           // eased 0..1 activation level
      });
    }
  }
  resize();
  window.addEventListener('resize', resize);

  // shooting stars — rare, ambient, unrelated to cursor
  var shots = [];
  setInterval(function(){ if(document.visibilityState === 'visible' && Math.random()<0.5) spawnShot(); }, 3200);
  function spawnShot(){
    shots.push({ x:Math.random()*W*0.6+W*0.2, y:-20, vx:(Math.random()*2-1)*1.2, vy:Math.random()*3+3, life:1, len:Math.random()*70+50 });
  }

  var running = true, t = 0;
  document.addEventListener('visibilitychange', function(){
    running = document.visibilityState === 'visible';
    if(running) frame();
  });

  function frame(){
    if(!running) return;
    t += 0.016;
    ctx.clearRect(0, 0, W, H);

    for(var i=shots.length-1;i>=0;i--){
      var s = shots[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.012;
      if(s.life<=0 || s.y>H+50){ shots.splice(i,1); continue; }
      var grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx*s.len, s.y - s.vy*s.len);
      grad.addColorStop(0, 'rgba(240,236,226,'+ (s.life*0.9) +')');
      grad.addColorStop(1, 'rgba(240,236,226,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx*s.len, s.y - s.vy*s.len);
      ctx.stroke();
    }

    if(enableConstellation && field.length){
      var active = [];
      for(var j=0;j<field.length;j++){
        var st = field[j];
        var d = pointer.active ? Math.hypot(st.x-pointer.x, st.y-pointer.y) : Infinity;
        var target = d < k.RADIUS ? 1 - d/k.RADIUS : 0;
        st.act += (target - st.act) * 0.12; // eased, not snapped — gives the field believable weight
        var twinkle = 0.35 + Math.sin(t*1.4 + st.phase) * 0.15;
        var alpha = Math.min(Math.max(twinkle, st.act), 1);
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r + st.act*1.4, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(240,236,226,'+ alpha +')';
        ctx.fill();
        if(st.act > 0.04) active.push(st);
      }
      if(active.length){
        ctx.lineWidth = 1;
        for(var m2=0;m2<active.length;m2++){
          var a = active[m2];
          ctx.strokeStyle = 'rgba(201,165,90,'+ (a.act*0.55) +')';
          ctx.beginPath(); ctx.moveTo(pointer.x, pointer.y); ctx.lineTo(a.x, a.y); ctx.stroke();
        }
        // local links only — bounded by the same radius, so clusters stay small and legible
        for(var m=0;m<active.length;m++){
          for(var n=m+1;n<active.length;n++){
            var dx = active[m].x-active[n].x, dy = active[m].y-active[n].y;
            var dist = Math.sqrt(dx*dx+dy*dy);
            if(dist < k.RADIUS*0.9){
              var linkAlpha = Math.min(active[m].act, active[n].act) * 0.3 * (1 - dist/(k.RADIUS*0.9));
              ctx.strokeStyle = 'rgba(240,236,226,'+ linkAlpha +')';
              ctx.beginPath(); ctx.moveTo(active[m].x, active[m].y); ctx.lineTo(active[n].x, active[n].y); ctx.stroke();
            }
          }
        }
      }
    }

    requestAnimationFrame(frame);
  }
  frame();
});
