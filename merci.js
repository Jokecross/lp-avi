/* ============================================================
   Académie AVI — page de confirmation (merci.html).
   Entrée gratuite : l'inscription suffit pour réserver l'appel.
   Entrée payante (plan Whop réglé) : la base attend le paiement.
   ============================================================ */
(function(){
  'use strict';
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var PAYANT = !!WHOP_PLAN_ID;
  $$('[data-lien]').forEach(function(a){ var l = LIENS[a.getAttribute('data-lien')]; if (l) a.href = l; });

  var lead = null;
  try { lead = new URLSearchParams(location.search).get('lead') || (JSON.parse(sessionStorage.getItem('avi_lead') || 'null') || {}).id || null; } catch(e){}

  /* ---------- Pixel : Purchase, une seule fois par lead ---------- */
  if (PIXELS.meta){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXELS.meta); fbq('track', 'PageView');
    var cle = 'avi_fait_' + (lead || 'x');
    try {
      if (!localStorage.getItem(cle)){
        // eventID = identifiant du lead : un envoi serveur futur sera dédoublonné.
        if (PAYANT) fbq('track', 'Purchase', { value: parseFloat(PRIX.replace(',', '.')) || 0, currency: 'EUR' }, lead ? { eventID: 'achat-' + lead } : undefined);
        else fbq('track', 'CompleteRegistration', {}, lead ? { eventID: 'inscription-' + lead } : undefined);
        localStorage.setItem(cle, '1');
      }
    } catch(e){}
  }

  /* ---------- Paiement confirmé + réservation de l'appel de lancement ----------
     La base dit si le paiement est passé (webhook Whop) et si un appel est
     déjà réservé (rdv_etat). Les créneaux sont ceux où au moins un setter
     est disponible (rdv_calendrier) ; rdv_reserver attribue l'appel. */
  var statut = $('#statut'), resa = $('#resa'), choix = $('#resa-choix'), fait = $('#resa-fait');
  var jours = $('#resa-jours'), heures = $('#resa-heures'), btnOk = $('#resa-ok'), msg = $('#resa-msg');
  var tz = 'Europe/Paris';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch(e){}
  function fmt(d, o){ return new Intl.DateTimeFormat('fr-FR', Object.assign({ timeZone: tz }, o)).format(d); }
  function cleJour(d){ return fmt(d, { year: 'numeric', month: '2-digit', day: '2-digit' }); }
  function heure(d){ return fmt(d, { hour: '2-digit', minute: '2-digit' }).replace(/^0/, '').replace(':', ' h '); }
  function majuscule(t){ return t.charAt(0).toUpperCase() + t.slice(1); }
  function dire(t, erreur){ msg.textContent = t || ''; msg.classList.toggle('err', !!erreur); }

  function rpc(nom, corps){
    return fetch(SUPABASE_URL + '/rest/v1/rpc/' + nom, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY },
      body: JSON.stringify(corps || {})
    }).then(function(r){
      return r.json().catch(function(){ return null; }).then(function(j){
        if (!r.ok) throw new Error((j && j.message) || 'Erreur ' + r.status);
        return j;
      });
    });
  }

  var duree = 30, choisi = null, envoi = false, paye = false;
  var ATTENTE = PAYANT ? 'On attend encore la confirmation de ton paiement, ça ne prend qu\'un instant…' : 'On finit d\'enregistrer ton inscription, ça ne prend qu\'un instant…';

  function montrerFait(debut, prenom){
    var d = new Date(debut), f = new Date(d.getTime() + duree * 60000);
    $('#resa-quand').textContent = majuscule(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })) + ' à ' + heure(d);
    $('#resa-avec').textContent = (prenom ? 'Avec ' + prenom + ', de l\'équipe de l\'Académie AVI' : 'Avec un membre de l\'équipe de l\'Académie AVI') + ' · ' + duree + ' min';
    var z = function(x){ return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var titre = 'Appel de lancement · Académie AVI', texte = 'L\'équipe de l\'Académie AVI t\'appelle sur le numéro WhatsApp que tu as donné. Garde ton téléphone près de toi.';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Académie AVI//Appel//FR', 'BEGIN:VEVENT',
      'UID:appel-' + lead + '@academie-avi', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(d), 'DTEND:' + z(f),
      'SUMMARY:' + titre, 'DESCRIPTION:' + texte,
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:' + titre, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $('#resa-ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    $('#resa-google').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(titre)
      + '&dates=' + z(d) + '/' + z(f) + '&details=' + encodeURIComponent(texte);
    choix.hidden = true; fait.hidden = false;
  }

  function dessinerHeures(liste){
    heures.innerHTML = '';
    liste.forEach(function(d){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'resa-heure'; b.textContent = fmt(d, { hour: '2-digit', minute: '2-digit' });
      b.setAttribute('aria-pressed', choisi && choisi.getTime() === d.getTime() ? 'true' : 'false');
      b.addEventListener('click', function(){
        choisi = d;
        $$('.resa-heure', heures).forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        btnOk.disabled = !paye;
        $('span', btnOk).textContent = 'Réserver ' + fmt(d, { weekday: 'short', day: 'numeric' }) + ' à ' + heure(d);
        dire(paye ? '' : ATTENTE);
      });
      heures.appendChild(b);
    });
  }

  function chargerCreneaux(){
    dire('Chargement des créneaux…');
    return rpc('rdv_calendrier').then(function(c){
      duree = (c && c.duree) || duree; $('#resa-duree').textContent = duree;
      var liste = ((c && c.creneaux) || []).map(function(t){ return new Date(t); });
      jours.innerHTML = ''; heures.innerHTML = ''; choisi = null; btnOk.disabled = true;
      $('span', btnOk).textContent = 'Choisis un créneau';
      if (!liste.length){
        jours.hidden = heures.hidden = btnOk.hidden = true; $('#resa-tz').textContent = '';
        dire('Aucun créneau libre pour le moment. Pas d\'inquiétude : un membre de l\'équipe te contacte sur WhatsApp pour caler ton appel.');
        return;
      }
      jours.hidden = heures.hidden = btnOk.hidden = false;
      var parJour = {}, ordre = [];
      liste.forEach(function(d){ var k = cleJour(d); if (!parJour[k]){ parJour[k] = []; ordre.push(k); } parJour[k].push(d); });
      ordre.forEach(function(k, i){
        var d0 = parJour[k][0], b = document.createElement('button');
        b.type = 'button'; b.className = 'resa-jour'; b.setAttribute('role', 'tab');
        b.innerHTML = '<small>' + fmt(d0, { weekday: 'short' }).replace('.', '') + '</small><b>' + fmt(d0, { day: 'numeric' }) + '</b><small>' + fmt(d0, { month: 'short' }).replace('.', '') + '</small>';
        b.addEventListener('click', function(){
          $$('.resa-jour', jours).forEach(function(x){ x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
          dessinerHeures(parJour[k]);
        });
        b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        jours.appendChild(b);
      });
      dessinerHeures(parJour[ordre[0]]);
      $('#resa-tz').textContent = 'Heures affichées à ton heure locale (' + tz.replace('_', ' ') + ').';
      dire(paye ? '' : ATTENTE);
    }).catch(function(){ dire('Impossible de charger les créneaux. Recharge la page dans un instant.', true); });
  }

  btnOk.addEventListener('click', function(){
    if (!choisi || envoi || !paye) return;
    envoi = true; btnOk.disabled = true; dire('Réservation en cours…');
    rpc('rdv_reserver', { p_lead: lead, p_debut: choisi.toISOString() }).then(function(r){
      try { sessionStorage.setItem('avi_rdv', JSON.stringify({ lead: lead, debut: r.debut, prenom: r.prenom })); } catch(e){}
      montrerFait(r.debut, r.prenom);
    }).catch(function(e){
      envoi = false;
      if (/déjà réservé/.test(e.message)) return verifierEtat();
      dire(e.message, true);
      chargerCreneaux().then(function(){ dire(e.message, true); });
    });
  });

  var essais = 0, creneauxCharges = false;
  function verifierEtat(){
    return rpc('rdv_etat', { p_lead: lead }).then(function(e){
      if (!e){ resa.hidden = true; return; }
      duree = e.duree || duree;
      if (e.rdv_at && new Date(e.rdv_at) > new Date(Date.now() - 3600000)) return montrerFait(e.rdv_at, e.prenom);
      paye = !!e.paye;
      statut.className = paye ? 'pilule ok' : 'pilule attente';
      statut.textContent = PAYANT ? (paye ? 'Paiement confirmé' : 'Paiement en cours de vérification') : (paye ? 'Inscription confirmée' : 'Inscription en cours');
      if (!creneauxCharges){ creneauxCharges = true; chargerCreneaux(); }
      else if (choisi){ btnOk.disabled = !paye; dire(paye ? '' : msg.textContent); }
      if (!paye && ++essais < 40) setTimeout(verifierEtat, 3000);
      if (!paye && essais >= 40) dire(PAYANT ? 'Ton paiement n\'est pas encore confirmé. Recharge la page dans quelques minutes.' : 'Impossible de confirmer ton inscription pour le moment. Recharge la page dans quelques minutes.', true);
    }).catch(function(){ resa.hidden = true; });
  }

  var AVEC_RESA = typeof RESERVATION === 'undefined' || !!RESERVATION;
  if (!AVEC_RESA) resa.hidden = true;   // pas de calendrier : l'équipe appelle dans les 10 minutes
  else if (lead && SUPABASE_URL && SUPABASE_ANON_KEY){
    resa.hidden = false;
    $('#m-titre').innerHTML = 'Dernière étape&nbsp;: ton appel.';
    $('.m-note').innerHTML = 'Le jour de l\'appel, garde ton téléphone près de toi.<strong>Réponds, même si le numéro te semble inconnu. C\'est bien nous.</strong>';
    verifierEtat();
  }
  else {   // sans identifiant ou sans base : pas de calendrier, l'équipe recontacte
    resa.hidden = true;
    $('#m-titre').innerHTML = 'Dernière étape&nbsp;: ton appel.';
    $('.m-note').innerHTML = 'Un membre de l\'équipe de l\'Académie AVI va te contacter sur WhatsApp pour caler ton appel.<strong>Réponds, même si le numéro te semble inconnu. C\'est bien nous.</strong>';
  }

  /* ---------- Vidéo de bienvenue ---------- */
  var bv = $('#bienvenue');
  if (VIDEO_MERCI){
    var v = $('video', bv); v.src = VIDEO_MERCI + '#t=0.5'; bv.hidden = false;
    v.addEventListener('loadedmetadata', function(){ if (v.videoHeight > v.videoWidth) bv.classList.add('vertical'); });
  }

  /* ---------- Apparitions au défilement ---------- */
  var els = $$('.rv');
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('vu'); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function(el, i){ el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });
  } else els.forEach(function(el){ el.classList.add('vu'); });
})();
