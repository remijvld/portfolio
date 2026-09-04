/* =========================================================
   CONFIG — shared namespace, feature flags, and the full
   EN/FR dictionary. Every other module reads from window.SKOOBY
   instead of declaring its own globals.

   Why a plain namespace object instead of ES modules: this site
   ships as static files to Netlify/Render/Vercel, but it's also
   the kind of project someone previews by double-clicking
   index.html locally first. `type="module"` imports are blocked
   by CORS on file:// in Chromium-based browsers, which would
   make the whole site inert with zero error visible to a
   non-technical visitor. A shared namespace plus ordered
   `defer` scripts works identically in both environments — the
   safer choice even though ES modules read slightly cleaner.
========================================================= */
window.SKOOBY = window.SKOOBY || {};

SKOOBY.state = {
  prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  isSmallScreen: window.innerWidth < 760,
  isCoarsePointer: window.matchMedia('(pointer: coarse)').matches,
  booted: false,
  // single shared pointer-position source — see js/interactions.js for why
  pointer: { x: -999, y: -999, active: false }
};

// Modules that should only start once the boot sequence hands off
// (starfield, constellation, scroll reveals) call this instead of each
// separately checking SKOOBY.state.booted vs. listening for the event —
// boot.js may dispatch the event before a later-loaded module has had
// a chance to register a listener, so the flag-first check matters.
SKOOBY.onBooted = function(fn){
  if(SKOOBY.state.booted){ fn(); return; }
  document.addEventListener('skooby:boot-complete', fn, { once: true });
};

SKOOBY.constants = {
  FIELD_DENSITY: 26000, // constellation: 1 star per this many px² of viewport — sparse by design
  RADIUS: 130,           // constellation: cursor activation reach in px
  WARP_DURATION: 650     // ms — anchor-nav "arrival" pulse fallback timeout
};

/* Bug fix note (found while rewriting): the previous single-file
   version reused the keys `about.tag` and `testi.tag` for both the
   numbered section label ("001 — Transmission Log") and the
   card's corner tag ("Field Dossier"). Object literals silently
   let the second definition win, so calling setLang() ever
   overwrote the section label with the card label. Fixed here by
   giving the card tags their own keys (`about.cardTag`,
   `testi.cardTag`) — see index.html, which now points at the
   correct key on each element. */
SKOOBY.i18n = {
  titles: { en: 'Skooby — Code Universe', fr: 'Skooby — Univers de code' },
  descriptions: {
    en: 'Skooby — full-stack web developer and RedM systems architect based in France. Hand-coded HTML/CSS/JS, Node & FastAPI backends, Lua/NUI systems for RedM. Freelance, open to work.',
    fr: 'Skooby — développeur web full-stack et architecte de systèmes RedM basé en France. Sites HTML/CSS/JS codés à la main, backends Node et FastAPI, systèmes Lua/NUI pour RedM. Freelance, disponible.'
  },
  dict: {
    en: {
      'nav.origin':'Origin','nav.log':'Log','nav.systems':'Systems','nav.worlds':'Worlds','nav.echoes':'Echoes','nav.signal':'Signal','nav.cta':'Open a channel',
      'hero.eyebrow':'Code Universe — Skooby, Full-Stack Developer',
      'hero.l1':'I don\u2019t build websites.',
      'hero.l2':'I build worlds that run on code.',
      'hero.sub':'Eighteen, based in France, working independently under the name <strong>Skooby</strong>. Every project below is a small universe — a system of decisions in HTML, CSS, JavaScript, Node, Python and Lua, built entirely by hand.',
      'hero.cta1':'Explore the worlds','hero.cta2':'Open a channel',
      'hero.c1k':'Position','hero.c1v':'Mainland France',
      'hero.c2k':'Status','hero.c2v':'Freelance — open to work',
      'hero.c3k':'Core stack','hero.c4k':'Also building','hero.c4v':'RedM / Cfx.re systems',
      'hero.c5k':'Local time',
      'hero.scroll':'Scroll',
      'about.tag':'001 — Transmission Log',
      'about.cardTag':'Field Dossier',
      'about.head':'Two worlds, <span class="gold">one architect.</span>',
      'about.p1':'Most of my work splits between two systems that rarely share a room. One is the open web — hand-coded HTML, CSS and JavaScript, Node and FastAPI underneath, deployed on Netlify, Render and Vercel. The other is <strong>RedM</strong>, Cfx.re\u2019s multiplayer framework for Red Dead Redemption 2, where I write Lua scripts and NUI interfaces that hold up under real players and real load.',
      'about.p2':'Different languages, same instinct: understand the machine underneath before you decorate the surface. I\u2019d rather ship something smaller and correct than something impressive and fragile.',
      'about.p3':'Right now I\u2019m moving from personal and community projects into <strong>freelance work</strong> — registering as an auto-entrepreneur in France and taking on clients through Malt and ComeUp.',
      'about.v1':'Craft over shortcuts — no frameworks unless they earn their place.',
      'about.v2':'Systems, not screens — the logic underneath matters most.',
      'about.v3':'Shipped, not theoretical — live sites, real servers, real users.',
      'about.k1':'Designation','about.k2':'Discipline','about.v2b':'Full-stack web dev',
      'about.k3':'Also','about.v3b':'RedM / Lua scripting',
      'about.k4':'Palette','about.v4b':'Noir · Ivory · Gold',
      'about.k5':'Deploys via','about.k6':'Availability','about.v6b':'Freelance, remote',
      'skills.tag':'002 — Star Charts',
      'skills.head':'Two constellations,<br/><span class="it">wired together.</span>',
      'skills.sub':'Every star is a tool I actually reach for. The lines aren\u2019t decoration — they\u2019re how the pieces connect in real projects.',
      'skills.leg1':'Web constellation','skills.leg2':'RedM constellation','skills.leg3':'Shared tooling',
      'skills.t1':'Git — version control','skills.t2':'Netlify — static deploys','skills.t3':'Render — services & bots',
      'skills.t4':'Vercel — Next.js hosting','skills.t5':'Figma — interface design','skills.t6':'Cfx.re — RedM ecosystem',
      'work.tag':'003 — Charted Worlds',
      'work.head':'Selected <span class="it">projects.</span>',
      'work.sub':'Each one shipped, deployed, and used by real people — not a mockup.',
      'work.p1.tag':'Live — 2026',
      'work.p1.desc':'A full web platform for a women\u2019s football academy in France — single-page site, admin gallery system, Cloudinary media pipeline, and a course calendar, entirely hand-coded from scratch and tuned for search indexation.',
      'work.p1.link':'Visit the site → zenkaiacademy.netlify.app',
      'work.p2.tag':'Windows desktop',
      'work.p2.desc':'A full desktop automation app for Windows with a glassmorphism UI, built end to end and packaged as a proper installer — explored as a standalone commercial product beyond the portfolio.',
      'work.p3.tag':'Windows desktop',
      'work.p3.desc':'A clean, dark-themed Windows utility that fully removes leftover files, folders and registry entries that regular uninstalls leave behind — same glassmorphism visual language as Skooby Macro, built to feel like part of the same suite.',
      'work.p4.title':'VORP Admin &amp; Moderation Suite',
      'work.p4.desc':'A full admin suite for RedM servers running the VORP framework — a keybind-triggered menu, camera-relative noclip, teleport and healing commands, job / grade / chest / blip / harvest-point management, staff nametags, a dedicated teleport shortcut, and a custom loading screen.',
      'work.p5.title':'HUD, Localization &amp; Economy Tuning',
      'work.p5.desc':'An in-game HUD rebuilt from scratch with a live editor command, a full French localization pass across several VORP resources, and economy/population tuning — removing an unneeded currency and rebalancing NPC density.',
      'work.p6.title':'Weather, World &amp; Streaming Systems',
      'work.p6.desc':'A standalone weather and time-cycle control resource, a full lighting and sky-palette overhaul, and a .ymap streaming pipeline — debugging CodeWalker exports and integrating community-made mapping packs.',
      'work.p7.title':'RP Tools &amp; Server Support',
      'work.p7.desc':'Interaction items and menus for roleplay servers — a reusable mute-character item and a ped/appearance changer — plus hands-on support work for a partner server: crash dump analysis and an inventory bug fix.',
      'testi.tag':'004 — Signals Received',
      'testi.cardTag':'Signal Transcript',
      'testi.head':'Voices from<br/><span class="it">the field.</span>',
      'testi.sub':'Real clients, real projects. Every signal below came in after a build shipped.',
      'testi.t1.text':'I was genuinely and pleasantly surprised by the quality and the dedication Skooby put into building my site. Beyond being an excellent developer — who got me a top-quality site in very little time — he\u2019s also a wonderful person, and we talked and laughed a lot along the way. It was a real pleasure working with him on this project, and if I had to do it again, I\u2019d choose him without hesitation. I\u2019ve never felt so confident and at ease handing a project like this to someone. I really do encourage you to trust him — he\u2019ll be more invested in building your site than you are. And thank you again, Skooby, for this incredible site. 💎',
      'testi.t1.role':'Premium client',
      'testi.more.tag':'Incoming',
      'testi.more.txt':'More signals land here as new worlds ship.',
      'contact.tag':'005 — Open a Channel',
      'contact.head':'Let\u2019s build your<br/><span class="it">next world.</span>',
      'contact.sub':'Currently taking on freelance work — hand-coded HTML/CSS/JS builds, Node or FastAPI backends, and RedM/Lua systems for roleplay servers.',
      'contact.back':'Back to orbit ↑',
      'contact.malt':'Malt <em>— profile soon</em>',
      'contact.comeup':'ComeUp <em>— profile soon</em>',
      'contact.based':'Based in France · Remote-friendly',
      'footer.made':'Built by hand · No template',
      'a11y.skip':'Skip to content',
      'boot.btn':'Initialize Core',
      'boot.hint':'Click, or press Enter, to begin',
      'boot.soundOff':'Sound off','boot.soundOn':'Sound on',
      'boot.skip':'Skip intro →',
      'boot.p1.txt':'AUTH ·········· verifying operator','boot.p1.status':'GRANTED',
      'boot.p2.txt':'CORE ·········· booting kernel','boot.p2.status':'OK',
      'boot.p3.txt':'RENDER ········ compiling starfield shaders','boot.p3.status':'OK',
      'boot.p4.txt':'NETWORK ······· opening transmission relay','boot.p4.status':'OK',
      'boot.p5.txt':'SYSTEMS ······· loading web + redm constellations','boot.p5.status':'OK',
      'boot.p6.txt':'LOCALE ········ calibrating EN / FR','boot.p6.status':'OK',
      'boot.p7.txt':'STATUS ········ all systems nominal','boot.p7.status':'READY'
    },
    fr: {
      'nav.origin':'Origine','nav.log':'Journal','nav.systems':'Systèmes','nav.worlds':'Mondes','nav.echoes':'Échos','nav.signal':'Signal','nav.cta':'Ouvrir un canal',
      'hero.eyebrow':'Code Universe — Skooby, développeur full-stack',
      'hero.l1':'Je ne construis pas des sites web.',
      'hero.l2':'Je construis des mondes qui tournent sur du code.',
      'hero.sub':'Dix-huit ans, basé en France, je travaille en indépendant sous le nom de <strong>Skooby</strong>. Chaque projet ci-dessous est un petit univers — un système de décisions en HTML, CSS, JavaScript, Node, Python et Lua, codé entièrement à la main.',
      'hero.cta1':'Explorer les mondes','hero.cta2':'Ouvrir un canal',
      'hero.c1k':'Position','hero.c1v':'France métropolitaine',
      'hero.c2k':'Statut','hero.c2v':'Freelance — disponible',
      'hero.c3k':'Stack principale','hero.c4k':'Également','hero.c4v':'Systèmes RedM / Cfx.re',
      'hero.c5k':'Heure locale',
      'hero.scroll':'Scroll',
      'about.tag':'001 — Journal de transmission',
      'about.cardTag':'Dossier de terrain',
      'about.head':'Deux mondes, <span class="gold">un seul architecte.</span>',
      'about.p1':'Mon travail se partage entre deux systèmes qui se croisent rarement. D\u2019un côté le web ouvert — HTML, CSS et JavaScript codés à la main, Node et FastAPI en dessous, déployés sur Netlify, Render et Vercel. De l\u2019autre <strong>RedM</strong>, le framework multijoueur de Cfx.re pour Red Dead Redemption 2, où j\u2019écris des scripts Lua et des interfaces NUI qui tiennent la charge avec de vrais joueurs.',
      'about.p2':'Des langages différents, le même réflexe : comprendre la mécanique en dessous avant de décorer la surface. Je préfère livrer quelque chose de plus petit mais juste, plutôt que d\u2019impressionnant mais fragile.',
      'about.p3':'En ce moment je passe des projets perso/communautaires vers du <strong>freelance</strong> — inscription en auto-entrepreneur en France et prise de clients via Malt et ComeUp.',
      'about.v1':'La qualité avant les raccourcis — pas de framework sans raison valable.',
      'about.v2':'Des systèmes, pas des écrans — la logique en dessous compte le plus.',
      'about.v3':'Livré, pas théorique — sites en ligne, serveurs réels, vrais utilisateurs.',
      'about.k1':'Nom','about.k2':'Discipline','about.v2b':'Développement web full-stack',
      'about.k3':'Également','about.v3b':'Scripting RedM / Lua',
      'about.k4':'Palette','about.v4b':'Noir · Ivoire · Or',
      'about.k5':'Déploiement via','about.k6':'Disponibilité','about.v6b':'Freelance, à distance',
      'skills.tag':'002 — Cartes du ciel',
      'skills.head':'Deux constellations,<br/><span class="it">reliées entre elles.</span>',
      'skills.sub':'Chaque étoile est un outil que j\u2019utilise vraiment. Les lignes ne sont pas décoratives — elles montrent comment les pièces se connectent sur de vrais projets.',
      'skills.leg1':'Constellation Web','skills.leg2':'Constellation RedM','skills.leg3':'Outils communs',
      'skills.t1':'Git — gestion de version','skills.t2':'Netlify — déploiements statiques','skills.t3':'Render — services & bots',
      'skills.t4':'Vercel — hébergement Next.js','skills.t5':'Figma — design d\u2019interface','skills.t6':'Cfx.re — écosystème RedM',
      'work.tag':'003 — Mondes explorés',
      'work.head':'Projets <span class="it">sélectionnés.</span>',
      'work.sub':'Chacun est en ligne, déployé, et utilisé par de vraies personnes — pas une maquette.',
      'work.p1.tag':'En ligne — 2026',
      'work.p1.desc':'Une plateforme web complète pour une académie de football féminin en France — site one-page, galerie admin, pipeline média Cloudinary, et un calendrier de cours, codé entièrement à la main et optimisé pour l\u2019indexation.',
      'work.p1.link':'Visiter le site → zenkaiacademy.netlify.app',
      'work.p2.tag':'Application Windows',
      'work.p2.desc':'Une application complète d\u2019automatisation pour Windows avec une interface glassmorphism, développée de bout en bout et packagée en installeur — explorée comme produit commercial à part entière.',
      'work.p3.tag':'Application Windows',
      'work.p3.desc':'Un utilitaire Windows au thème sombre qui supprime entièrement les fichiers, dossiers et entrées de registre laissés par les désinstallations classiques — même langage visuel glassmorphism que Skooby Macro, pensé comme faisant partie de la même suite.',
      'work.p4.title':'Suite d\u2019administration VORP',
      'work.p4.desc':'Une suite d\u2019administration complète pour serveurs RedM sous le framework VORP — menu à raccourci clavier, noclip recalé sur la caméra, commandes de téléportation et de soin, gestion des métiers, grades, coffres, blips et zones de récolte, nametags pour le staff, un raccourci de téléportation dédié, et un écran de chargement personnalisé.',
      'work.p5.title':'HUD, localisation &amp; réglages économie',
      'work.p5.desc':'Un HUD en jeu repensé entièrement, avec une commande d\u2019édition live, une passe de localisation française complète sur plusieurs ressources VORP, et des réglages d\u2019économie/population — suppression d\u2019une monnaie superflue et rééquilibrage de la densité des PNJ.',
      'work.p6.title':'Météo, monde &amp; streaming',
      'work.p6.desc':'Une ressource autonome de contrôle météo et de cycle horaire, une refonte complète de l\u2019éclairage et de la palette du ciel, et un pipeline de streaming de fichiers .ymap — avec débogage des exports CodeWalker et intégration de packs de mapping communautaires.',
      'work.p7.title':'Outils RP &amp; support serveur',
      'work.p7.desc':'Des objets et menus d\u2019interaction pour serveurs roleplay — un item réutilisable pour faire taire un personnage et un menu de changement d\u2019apparence — ainsi que des interventions de support technique pour un serveur partenaire : analyse de crash dumps et correction d\u2019un bug d\u2019inventaire.',
      'testi.tag':'004 — Signaux reçus',
      'testi.cardTag':'Transcription du signal',
      'testi.head':'Des voix venues<br/><span class="it">du terrain.</span>',
      'testi.sub':'De vrais clients, de vrais projets. Chaque signal ci-dessous est arrivé une fois le site livré.',
      'testi.t1.text':'J\u2019ai été très agréablement surpris par la qualité et la conviction qu\u2019a mises en pratique Skooby pour confectionner mon site. En plus d\u2019être un très bon développeur, qui m\u2019a permis d\u2019avoir un site de très bonne qualité en très peu de temps, c\u2019est une très belle personne avec qui j\u2019ai beaucoup échangé et rigolé. Ç\u2019a été très agréable de travailler avec lui sur ce projet et, si c\u2019était à refaire, je le referais avec lui. Je n\u2019ai jamais été aussi content et serein de confier un projet comme celui-ci à quelqu\u2019un, si ce n\u2019est Skooby. Je vous invite réellement à lui faire confiance ; il sera plus à fond que vous dans la confection de votre site. Et merciii encore Skooby de m\u2019avoir fait ce site. 💎',
      'testi.t1.role':'Meilleur client premium',
      'testi.more.tag':'À venir',
      'testi.more.txt':'D\u2019autres signaux arriveront ici à chaque nouveau monde livré.',
      'contact.tag':'005 — Ouvrir un canal',
      'contact.head':'Construisons votre<br/><span class="it">prochain monde.</span>',
      'contact.sub':'Actuellement disponible en freelance — sites HTML/CSS/JS codés à la main, backends Node ou FastAPI, et systèmes RedM/Lua pour serveurs roleplay.',
      'contact.back':'Retour à l\u2019orbite ↑',
      'contact.malt':'Malt <em>— profil bientôt</em>',
      'contact.comeup':'ComeUp <em>— profil bientôt</em>',
      'contact.based':'Basé en France · Télétravail possible',
      'footer.made':'Fait à la main · Pas de template',
      'a11y.skip':'Aller au contenu',
      'boot.btn':'Initialiser le noyau',
      'boot.hint':'Cliquez, ou appuyez sur Entrée, pour commencer',
      'boot.soundOff':'Son coupé','boot.soundOn':'Son activé',
      'boot.skip':'Passer l\u2019intro →',
      'boot.p1.txt':'AUTH ·········· vérification opérateur','boot.p1.status':'ACCORDÉ',
      'boot.p2.txt':'CORE ·········· démarrage du noyau','boot.p2.status':'OK',
      'boot.p3.txt':'RENDER ········ compilation des shaders','boot.p3.status':'OK',
      'boot.p4.txt':'NETWORK ······· ouverture du relais','boot.p4.status':'OK',
      'boot.p5.txt':'SYSTEMS ······· chargement web + redm','boot.p5.status':'OK',
      'boot.p6.txt':'LOCALE ········ calibration EN / FR','boot.p6.status':'OK',
      'boot.p7.txt':'STATUS ········ tous systèmes nominaux','boot.p7.status':'PRÊT'
    }
  }
};
