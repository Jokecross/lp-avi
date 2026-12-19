/* ============================================================
   Académie AVI — comportement de la page de vente.
   Réglages (entrée gratuite ou payante, Supabase, pixels, vidéo) : reglages.js.
   ============================================================ */
(function(){
  'use strict';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Entrée gratuite (par défaut) ou payante (plan Whop réglé) ---------- */
  var PAYANT = !!WHOP_PLAN_ID;
  function texte(sel, t){ $$(sel).forEach(function(el){ el.textContent = t; }); }
  texte('[data-prix]', PAYANT ? PRIX : '0 €');
  var barre0 = (typeof PRIX_BARRE === 'string') ? PRIX_BARRE : '';
  document.querySelectorAll('[data-prix-barre]').forEach(function(el){ if (barre0) el.textContent = barre0; else el.hidden = true; });
  if (PAYANT){
    texte('[data-bouton]', 'J\'accède au programme pour ' + PRIX);
    texte('[data-bouton-court]', 'J\'accède pour ' + PRIX);
    texte('[data-mention]', 'Paiement unique de ' + PRIX + ' · accès immédiat');
    texte('[data-prix-detail]', 'Paiement unique. L\'abonnement au logiciel IA partenaire est à part.');
    texte('[data-barre]', PRIX);
    texte('[data-envoyer]', 'Obtenir l\'accès pour ' + PRIX);
    var pa = $('.pastille'); if (pa) pa.lastChild.textContent = 'Accès ouvert';
  }
  $$('[data-lien]').forEach(function(a){ var l = LIENS[a.getAttribute('data-lien')]; if (l) a.href = l; });

  function uuid(){
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){ var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }

  /* ---------- Pixels (seulement s'ils sont renseignés) ---------- */
  if (PIXELS.meta){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXELS.meta); fbq('track', 'PageView');
  }
  if (PIXELS.tiktok){
    !function (w, d, t) {w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e};ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
    ttq.load(PIXELS.tiktok); ttq.page();}(window, document, 'ttq');
  }
  function evenement(nom, donnees){
    try { if (window.fbq) fbq('track', nom, donnees || {}); } catch(e){}
    try { if (window.ttq) ttq.track(nom === 'Lead' ? 'SubmitForm' : nom, donnees || {}); } catch(e){}
  }

  /* ---------- Suivi : ref + UTM gardés 30 jours ---------- */
  var CLES = ['ref','utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  var suivi = {};
  try {
    var qs = new URLSearchParams(location.search), garde = JSON.parse(localStorage.getItem('avi_suivi') || 'null');
    if (garde && garde.t > Date.now() - 30 * 864e5) suivi = garde.v || {};
    var neuf = false;
    CLES.forEach(function(k){ var v = qs.get(k); if (v){ suivi[k] = v.slice(0, 200); neuf = true; } });
    // Lien court : /insta, /snap, /meta-ads… vaut ?ref=insta (vercel.json sert la même page).
    var court = location.pathname.match(/^\/([A-Za-z0-9_-]{1,40})\/?$/);
    if (!qs.get('ref') && court && !/^(index|merci|legal)$/i.test(court[1])){
      suivi.ref = court[1].toLowerCase(); delete suivi.utm_source; neuf = true;
    }
    if (neuf) localStorage.setItem('avi_suivi', JSON.stringify({ t: Date.now(), v: suivi }));
  } catch(e){}

  /* ---------- Compteur de visites (onglet Sources du CRM) ----------
     Un identifiant au hasard gardé dans le navigateur, ni nom ni adresse IP.
     Les robots et les essais en local ne comptent pas. */
  (function(){
    if (!SUPABASE_URL || navigator.webdriver || /Headless/.test(navigator.userAgent)) return;
    if (/^(localhost|127\.)/.test(location.hostname)) return;
    var id;
    try { id = localStorage.getItem('visiteur'); if (!id){ id = uuid(); localStorage.setItem('visiteur', id); } } catch(e){ id = uuid(); }
    fetch(SUPABASE_URL + '/rest/v1/rpc/visite_compter', {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY },
      body: JSON.stringify({ p_visiteur: id, p_origine: suivi.utm_source || suivi.ref || 'direct' })
    }).catch(function(){});
  })();

  /* ---------- Témoignages (reglages.js) : le bloc reste masqué s'il n'y en a pas ---------- */
  (function(){
    var liste = (typeof TEMOIGNAGES !== 'undefined' && TEMOIGNAGES) || [], zone = $('#temoins');
    if (!liste.length || !zone) return;
    liste.forEach(function(t){
      var c = document.createElement('article'); c.className = 'temoin rv';
      if (t.video){ var v = document.createElement('video'); v.src = t.video; v.controls = true; v.preload = 'none'; v.playsInline = true; if (t.affiche) v.poster = t.affiche; c.appendChild(v); }
      else if (t.image){ var im = document.createElement('img'); im.src = t.image; im.alt = ''; im.loading = 'lazy'; c.appendChild(im); }
      if (t.texte){ var p = document.createElement('p'); p.textContent = '« ' + t.texte + ' »'; c.appendChild(p); }
      var f = document.createElement('footer'), b = document.createElement('b'); b.textContent = t.nom || ''; f.appendChild(b);
      if (t.detail) f.appendChild(document.createTextNode(' · ' + t.detail));
      c.appendChild(f); zone.appendChild(c);
    });
    $('#resultats').hidden = false;
  })();

  /* ---------- Apparitions au défilement ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('vu'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function(el, i){ el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('vu'); });

  /* ---------- Compteur des ventes cumulées ---------- */
  var cpt = $('[data-compteur]');
  if (cpt && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var cible = +cpt.getAttribute('data-compteur');
    var io2 = new IntersectionObserver(function(es){
      if (!es[0].isIntersecting) return; io2.disconnect(); var t0 = null; cpt.textContent = '0 €';
      (function pas(t){ if (!t0) t0 = t; var p = Math.min((t - t0) / 1800, 1); p = 1 - Math.pow(1 - p, 3);
        cpt.textContent = Math.round(cible * p).toLocaleString('fr-FR') + ' €'; if (p < 1) requestAnimationFrame(pas); })(performance.now());
    }, { threshold: .5 });
    io2.observe(cpt);
  }

  /* ---------- Défilé : la piste est doublée pour boucler sans saut ---------- */
  var def = $('#defile'); if (def) def.innerHTML += def.innerHTML;

  /* ---------- Cartes vidéo : elles jouent seules, sans le son, quand elles sont à l'écran ---------- */
  (function(){
    var boucles = $$('video[data-boucle]');
    if (!boucles.length || !('IntersectionObserver' in window)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches){ boucles.forEach(function(v){ v.controls = true; }); return; }
    var vue = new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v = e.target;
        if (e.isIntersecting){ v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function(){}); }
        else v.pause();
      });
    }, { threshold: .45 });
    boucles.forEach(function(v){ vue.observe(v); });
  })();

  /* ---------- Vidéos : une seule joue à la fois ---------- */
  var BOUTON_LIRE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';
  function arreterAutres(cur){
    $$('video').forEach(function(v){
      if (v === cur || v.hasAttribute('data-boucle')) return; v.pause(); v.controls = false;
      var c = v.closest('.clip,.vsl'); if (c) c.classList.remove('en-lecture');
    });
  }
  function brancher(cadre, video){
    function lire(){ arreterAutres(video); video.controls = true; cadre.classList.add('en-lecture'); video.play(); }
    $('.lire', cadre).addEventListener('click', lire);
    video.addEventListener('click', function(){ if (!cadre.classList.contains('en-lecture')) lire(); });
    video.addEventListener('ended', function(){ cadre.classList.remove('en-lecture'); video.controls = false; });
  }

  // Vidéo de présentation
  var vsl = $('#vsl');
  if (vsl && VSL && VSL.fichier){
    var vv = $('video', vsl); vv.src = VSL.fichier; if (VSL.affiche) vv.poster = VSL.affiche; vv.preload = 'metadata';
    if (VSL.verticale) vsl.classList.add('vertical');
    brancher(vsl, vv); $('#maquette').hidden = true;
  } else { $('#vsl-zone').hidden = true; $('#vsl-etiquette').hidden = true; }

  // Vidéos partenaires : construites ici (affiche + vidéo chargée au clic)
  var piste = $('#piste');
  if (piste){
    var n = +piste.getAttribute('data-clips') || 0, html = '';
    for (var i = 1; i <= n; i++){
      var k = (i < 10 ? '0' : '') + i;
      html += '<div class="clip"><video preload="none" playsinline poster="img/temoins/clip-' + k + '.webp" src="videos/temoins/clip-' + k + '.mp4"></video>'
            + '<button type="button" class="lire" aria-label="Lire la vidéo ' + i + '">' + BOUTON_LIRE + '</button></div>';
    }
    piste.innerHTML = html;
    $$('.clip', piste).forEach(function(c){ brancher(c, $('video', c)); });
    $$('.fleches button').forEach(function(b){
      b.addEventListener('click', function(){
        var c = $('.clip', piste); piste.scrollBy({ left: (+b.getAttribute('data-sens')) * 2 * ((c ? c.offsetWidth : 250) + 16), behavior: 'smooth' });
      });
    });
  }

  /* ---------- Agrandir une capture ---------- */
  var loupe = $('#loupe'), loupeImg = $('img', loupe);
  $$('.capture').forEach(function(f){
    f.addEventListener('click', function(){ var im = $('img', f); loupeImg.src = im.src; loupeImg.alt = im.alt; loupe.classList.add('ouverte'); loupe.setAttribute('aria-hidden', 'false'); });
  });
  function fermerLoupe(){ loupe.classList.remove('ouverte'); loupe.setAttribute('aria-hidden', 'true'); }
  loupe.addEventListener('click', fermerLoupe);

  /* ---------- Barre fixe (téléphone) ---------- */
  var barre = $('#barre');
  window.addEventListener('scroll', function(){ barre.classList.toggle('visible', window.scrollY > 700); }, { passive: true });

  /* ==========================================================
     FENÊTRE : étape 1 (coordonnées) → lead enregistré → étape 2 (Whop)
     ========================================================== */
  var fen = $('#fenetre'), boite = $('.fenetre-boite', fen), e1 = $('#etape-1'), e2 = $('#etape-2');
  var form = $('#formulaire'), fPrenom = $('#f-prenom'), fEmail = $('#f-email'), fTel = $('#f-tel'),
      fInd = $('#f-indicatif'), fAide = $('#f-indicatif-aide'), fOk = $('#f-confirme'), fPromo = $('#f-promo'), btnEnv = $('#envoyer');
  var dernierFocus = null;

  var PAYS = [
    ['FR','France','33'],['CA','Canada','1'],['BE','Belgique','32'],['CH','Suisse','41'],['LU','Luxembourg','352'],['MC','Monaco','377'],
    ['MA','Maroc','212'],['DZ','Algérie','213'],['TN','Tunisie','216'],['SN','Sénégal','221'],
    ['CI',"Côte d'Ivoire",'225'],['CM','Cameroun','237'],['RE','Réunion','262'],['GP','Guadeloupe','590'],
    ['MQ','Martinique','596'],['GF','Guyane','594'],['ES','Espagne','34'],['IT','Italie','39'],['DE','Allemagne','49'],
    ['PT','Portugal','351'],['NL','Pays-Bas','31'],['GB','Royaume-Uni','44'],['US','États-Unis','1']
  ];
  fInd.innerHTML = PAYS.map(function(p){ return '<option value="' + p[2] + '" data-c="' + p[0] + '" data-n="' + p[1] + '" aria-label="' + p[1] + ' +' + p[2] + '">' + p[0] + ' +' + p[2] + '</option>'; }).join('');
  function direIndicatif(){ var o = fInd.options[fInd.selectedIndex]; fAide.textContent = o.getAttribute('data-c') + ' ' + o.getAttribute('data-n') + ' · indicatif +' + o.value; }
  fInd.addEventListener('change', direIndicatif);
  // Indicatif proposé d'après le fuseau du visiteur (France par défaut).
  (function(){
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch(e){}
    var parTz = { 'Europe/Paris':'FR', 'Europe/Brussels':'BE', 'Europe/Zurich':'CH', 'Europe/Luxembourg':'LU', 'Europe/Monaco':'MC', 'Africa/Casablanca':'MA', 'Africa/Algiers':'DZ', 'Africa/Tunis':'TN',
      'Africa/Dakar':'SN', 'Africa/Abidjan':'CI', 'Africa/Douala':'CM', 'Indian/Reunion':'RE', 'America/Guadeloupe':'GP', 'America/Martinique':'MQ', 'America/Cayenne':'GF' };
    var code = parTz[tz] || 'FR';
    for (var i = 0; i < fInd.options.length; i++) if (fInd.options[i].getAttribute('data-c') === code){ fInd.selectedIndex = i; break; }
    direIndicatif();
  })();

  // Le zéro initial est gardé pour la Côte d'Ivoire et l'Italie.
  var ZERO_GARDE = ['225', '39'];
  function versE164(ind, brut){
    var c = String(brut).replace(/\D/g, '');
    if (ZERO_GARDE.indexOf(ind) === -1) c = c.replace(/^0+/, '');
    return c ? '+' + ind + c : '';
  }

  function ouvrir(e){
    if (e) e.preventDefault();
    dernierFocus = document.activeElement;
    fen.classList.add('ouverte'); fen.setAttribute('aria-hidden', 'false'); document.body.classList.add('verrou');
    setTimeout(function(){ try { (e2.hidden ? fPrenom : $('#retour')).focus({ preventScroll: true }); } catch(x){} }, 300);
  }
  function fermer(){
    fen.classList.remove('ouverte'); fen.setAttribute('aria-hidden', 'true'); document.body.classList.remove('verrou');
    if (!e2.hidden) revenir();
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus({ preventScroll: true });
  }
  $$('[data-ouvrir]').forEach(function(a){ a.addEventListener('click', ouvrir); });
  $('.fermer', fen).addEventListener('click', fermer);
  fen.addEventListener('click', function(e){ if (e.target === fen) fermer(); });
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Escape') return;
    if (loupe.classList.contains('ouverte')) return fermerLoupe();
    if (fen.classList.contains('ouverte')) fermer();
  });
  if (location.hash === '#acces') setTimeout(ouvrir, 400);

  // Code promo : lien « Tu as un code promo ? » ou ?code= / ?promo= dans l'adresse
  var promoLien = $('#promo-lien'), promo = $('#promo');
  function montrerPromo(){ promo.hidden = false; promoLien.hidden = true; }
  promoLien.hidden = !PAYANT;
  promoLien.addEventListener('click', function(){ montrerPromo(); setTimeout(function(){ fPromo.focus(); }, 50); });
  try { var qc = (new URLSearchParams(location.search).get('code') || new URLSearchParams(location.search).get('promo') || '').trim(); if (qc && PAYANT){ fPromo.value = qc; montrerPromo(); } } catch(x){}

  // Validation
  function marquer(el, mauvais){ var c = el.closest('.champ'); if (c) c.classList.toggle('invalide', mauvais); return !mauvais; }
  [fPrenom, fEmail, fTel].forEach(function(el){ el.addEventListener('input', function(){ marquer(el, false); }); });
  fOk.addEventListener('change', function(){ marquer(fOk, false); });

  /* Lead : enregistré AVANT le paiement (opt-in). L'identifiant part ensuite
     en metadata chez Whop : le webhook du CRM pose paye_at sur ce lead. */
  function envoyerLead(lead){
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY){
      console.warn('AVI : Supabase non configuré (reglages.js), le lead n\'est pas enregistré.');
      return Promise.resolve(null);
    }
    var corps = { id: lead.id, first_name: lead.prenom, last_name: '', email: lead.email, phone: lead.tel, page_url: location.href.slice(0, 500), source: SOURCE };
    CLES.forEach(function(k){ corps[k] = suivi[k] || null; });
    return fetch(SUPABASE_URL + '/rest/v1/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY, 'Prefer': 'return=minimal' },
      body: JSON.stringify(corps)
    }).then(function(r){
      if (r.ok) return true;
      return r.text().then(function(t){ console.error('Supabase a refusé le lead :', r.status, t); return false; });
    }).catch(function(err){ console.error('Envoi du lead impossible :', err); return false; });
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (btnEnv.disabled) return;
    var prenom = fPrenom.value.trim(), email = fEmail.value.trim(), chiffres = fTel.value.replace(/\D/g, '');
    var ok = marquer(fPrenom, prenom.length < 2);
    ok = marquer(fEmail, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) && ok;
    ok = marquer(fTel, chiffres.length < 8 || chiffres.length > 15) && ok;
    ok = marquer(fOk, !fOk.checked) && ok;
    if (!ok){ var f = $('.champ.invalide input', form); if (f) f.focus(); return; }

    var lead = { id: uuid(), prenom: prenom, email: email, tel: versE164(fInd.value, fTel.value), code: fPromo.value.trim().replace(/\s+/g, '') };
    try { sessionStorage.setItem('avi_lead', JSON.stringify({ id: lead.id, prenom: prenom })); } catch(x){}
    var fErr = $('#f-erreur'); fErr.hidden = true;
    btnEnv.disabled = true;
    envoyerLead(lead).then(function(ok){
      btnEnv.disabled = false;
      if (PAYANT) return afficherPaiement(lead);
      // Entrée gratuite : le lead doit être enregistré, sinon personne ne rappelle.
      // (null = Supabase pas encore branché : démonstration, on continue.)
      if (ok === false){
        fErr.textContent = 'L\'envoi n\'a pas abouti. Vérifie ta connexion et réessaie.'; fErr.hidden = false; return;
      }
      evenement('Lead');
      location.href = urlMerci(lead.id);
    });
  });

  /* ---------- Étape 2 : paiement Whop intégré ---------- */
  var zone = $('#whop'), etat = $('#whop-etat'), secours = $('#whop-secours'), essai = 0, element = null, minuteur = null;

  function viderPaiement(){
    essai++; clearTimeout(minuteur);
    try { if (element && element.unmount) element.unmount(); } catch(x){}
    element = null; zone.innerHTML = '';
  }
  function revenir(){ viderPaiement(); e2.hidden = true; e1.hidden = false; boite.scrollTop = 0; }
  $('#retour').addEventListener('click', function(){ revenir(); fPrenom.focus(); });

  function chargerWhop(){
    return new Promise(function(ok, ko){
      if (window.WhopElements) return ok(window.WhopElements);
      var s = $('script[data-whop]');
      if (!s){ s = document.createElement('script'); s.src = 'https://cdn.whop.com/elements/amber/elements.js'; s.async = true; s.setAttribute('data-whop', ''); document.head.appendChild(s); }
      s.addEventListener('load', function(){ window.WhopElements ? ok(window.WhopElements) : ko(); });
      s.addEventListener('error', ko);
    });
  }
  function urlMerci(id){ return new URL(URL_MERCI + '?lead=' + encodeURIComponent(id), location.href).href; }

  function afficherPaiement(lead){
    viderPaiement(); var moi = essai;
    $('[data-recap="prenom"]').textContent = lead.prenom;
    $('[data-recap="email"]').textContent = lead.email;
    $('[data-recap="tel"]').textContent = lead.tel;
    e1.hidden = true; e2.hidden = false; boite.scrollTop = 0;
    secours.hidden = true; etat.hidden = false;
    evenement('InitiateCheckout', { value: parseFloat(PRIX.replace(',', '.')) || 0, currency: 'EUR' });

    var retour = urlMerci(lead.id);
    secours.href = 'https://whop.com/checkout/' + WHOP_PLAN_ID + '/?email=' + encodeURIComponent(lead.email) + '&name=' + encodeURIComponent(lead.prenom)
      + '&phone=' + encodeURIComponent(lead.tel) + (lead.code ? '&promoCode=' + encodeURIComponent(lead.code) : '');
    etat.textContent = 'Chargement du paiement…';
    function echec(){
      if (moi !== essai) return; clearTimeout(minuteur);
      etat.textContent = 'Si le paiement ne s\'affiche pas, ouvre-le directement sur Whop :'; etat.hidden = false; secours.hidden = false;
    }
    minuteur = setTimeout(echec, 15000);
    chargerWhop().then(function(W){
      if (moi !== essai) return;
      var o = {
        plan: WHOP_PLAN_ID, returnUrl: retour,
        onComplete: function(res){ if (moi === essai && res && res.result === 'payment') location.replace(retour); },
        appearance: { theme: { appearance: 'dark', accentColor: 'green', grayColor: 'slate' }, variables: { '--color-background': 'transparent' },
          classes: { 'whop-Email': { display: 'none' }, 'whop-EmailSignedIn': { display: 'none' }, 'whop-EmailWelcome': { display: 'none' } } },
        metadata: { lead_id: lead.id, prenom: lead.prenom, whatsapp: lead.tel, email: lead.email }
      };
      if (lead.code) o.promoCode = lead.code;
      var h = W({ locale: 'fr' }).checkout.create(o);
      element = h.create('checkout', { buyerEmail: lead.email, lockBuyerEmail: true,
        onReady: function(){ if (moi === essai){ clearTimeout(minuteur); etat.hidden = true; secours.hidden = true; } }, onError: echec });
      element.mount(zone);
    }).catch(echec);
  }
})();
