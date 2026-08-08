/* =========================================================
   I18N — applies SKOOBY.i18n.dict to the DOM. Exposes
   SKOOBY.setLang globally since nav buttons call it inline
   (onclick="SKOOBY.setLang('fr')").
========================================================= */
(function(){
  "use strict";

  function applyLang(nodes, dict, lang){
    nodes.forEach(function(el){
      var key = el.getAttribute('data-i18n');
      if(dict[key] !== undefined) el.innerHTML = dict[key];
    });
    document.documentElement.setAttribute('lang', lang);
    document.querySelectorAll('.lb').forEach(function(b){
      var on = b.getAttribute('data-lang') === lang;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var titles = SKOOBY.i18n.titles, descs = SKOOBY.i18n.descriptions;
    if(titles[lang]) document.title = titles[lang];
    if(descs[lang]){
      var m = document.querySelector('meta[name="description"]');
      if(m) m.setAttribute('content', descs[lang]);
    }
    try{ localStorage.setItem('skooby-lang', lang); }catch(e){}
  }

  function setLang(lang){
    var dict = SKOOBY.i18n.dict[lang];
    if(!dict) return;
    var nodes = document.querySelectorAll('[data-i18n]');
    if(SKOOBY.state.prefersReducedMotion){
      applyLang(nodes, dict, lang);
      return;
    }
    nodes.forEach(function(el){ el.style.opacity = 0; });
    setTimeout(function(){
      applyLang(nodes, dict, lang);
      nodes.forEach(function(el){ el.style.opacity = 1; });
    }, 160);
  }

  SKOOBY.setLang = setLang;

  // restore a saved preference before first paint settles — the boot
  // gate itself carries data-i18n attributes, so this also translates
  // the boot sequence text the visitor is about to see.
  var saved = null;
  try{ saved = localStorage.getItem('skooby-lang'); }catch(e){}
  if(saved === 'fr') setLang('fr');
})();
