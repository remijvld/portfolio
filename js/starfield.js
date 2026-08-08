/* =========================================================
   STARFIELD — the Three.js ambient backdrop. Starts only once
   the boot sequence hands off (SKOOBY.onBooted): it sits behind
   an opaque boot overlay until then, so rendering it earlier
   would just burn GPU cycles on something nobody can see.
========================================================= */
SKOOBY.onBooted(function(){
  if(typeof THREE === 'undefined') return;
  var state = SKOOBY.state, pointer = state.pointer;

  // Skip the heavy WebGL scene entirely for reduced-motion visitors —
  // the static orbs/vignette already carry the "cosmic" atmosphere.
  if(state.prefersReducedMotion) return;

  var canvas = document.getElementById('stars-canvas');
  var renderer;
  try{
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !state.isSmallScreen });
  }catch(e){ return; } // WebGL unavailable — degrade gracefully to the CSS/canvas layers alone
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, state.isSmallScreen ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 1, 2000);
  camera.position.z = 420;

  function makeStarTexture(){
    var size = 64;
    var cnv = document.createElement('canvas');
    cnv.width = cnv.height = size;
    var c = cnv.getContext('2d');
    var g = c.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(cnv);
  }
  var starTex = makeStarTexture();

  function makeField(count, spread, size, color, opacity){
    var geo = new THREE.BufferGeometry();
    var positions = new Float32Array(count*3);
    for(var i=0;i<count;i++){
      positions[i*3]   = (Math.random()-0.5)*spread;
      positions[i*3+1] = (Math.random()-0.5)*spread;
      positions[i*3+2] = (Math.random()-0.5)*spread;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions,3));
    var mat = new THREE.PointsMaterial({
      color: color, size: size, map: starTex, transparent: true, opacity: opacity,
      sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    return new THREE.Points(geo, mat);
  }

  // fewer particles on small/low-power screens — same atmosphere, lighter GPU load
  var densityScale = state.isSmallScreen ? 0.45 : 1;
  var farStars    = makeField(Math.round(2200*densityScale), 1800, 1.6, 0xf0ece2, 0.6);
  var nearStars   = makeField(Math.round(500*densityScale), 1200, 2.6, 0xc9a55a, 0.75);
  var accentStars = makeField(Math.round(180*densityScale), 1400, 3, 0x8a5fc9, 0.5);
  scene.add(farStars, nearStars, accentStars);

  var targetX = 0, targetY = 0;
  var scrollY = 0;
  window.addEventListener('scroll', function(){ scrollY = window.scrollY; }, { passive: true });

  window.addEventListener('resize', function(){
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // pause the render loop when the tab is hidden — no point burning the GPU/battery off-screen
  var running = true;
  document.addEventListener('visibilitychange', function(){
    running = document.visibilityState === 'visible';
    if(running) animate();
  });

  function animate(){
    if(!running) return;
    requestAnimationFrame(animate);
    var mouseX = pointer.active ? (pointer.x/window.innerWidth - 0.5) : 0;
    var mouseY = pointer.active ? (pointer.y/window.innerHeight - 0.5) : 0;
    targetX += (mouseX - targetX) * 0.02;
    targetY += (mouseY - targetY) * 0.02;
    farStars.rotation.y += 0.00025;
    nearStars.rotation.y += 0.0006;
    accentStars.rotation.y -= 0.0004;
    camera.position.x = targetX * 40;
    camera.position.y = -targetY * 40 - scrollY * 0.02;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
  }
  animate();
});
