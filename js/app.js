/* =========================================================
   APP — the top-level entry point. Its one job is orchestration:
   wait for the boot sequence to hand off, then start the GSAP
   scroll-reveal system. Kept separate from interactions.js
   because everything in that file works whether or not the
   boot sequence has finished; this is the one thing that
   specifically depends on it.
========================================================= */
SKOOBY.onBooted(function(){
  var reduced = SKOOBY.state.prefersReducedMotion;

  if(typeof gsap === 'undefined'){
    // GSAP failed to load (offline/CDN blocked) — reveal content immediately rather than leaving it invisible
    document.querySelectorAll('[data-r]').forEach(function(el){ el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }
  if(reduced){
    document.querySelectorAll('[data-r]').forEach(function(el){ el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray('.hero-inner [data-r]').forEach(function(el, i){
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', delay: .15 + i*0.09 });
  });

  gsap.utils.toArray('section:not(#hero) [data-r]').forEach(function(el){
    gsap.to(el, {
      opacity: 1, y: 0, duration: .9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  // orbit node pop-in
  gsap.utils.toArray('.orbit-node').forEach(function(node, i){
    gsap.fromTo(node, { opacity: 0, scale: 0 }, {
      opacity: 1, scale: 1, duration: .6, ease: 'back.out(2)', transformOrigin: 'center',
      delay: (i%5)*0.06,
      scrollTrigger: { trigger: '.orbit-systems', start: 'top 80%', once: true }
    });
  });

  // planet parallax
  gsap.utils.toArray('.p-orb').forEach(function(orb){
    gsap.to(orb, {
      y: -24, ease: 'none',
      scrollTrigger: { trigger: orb, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
});
