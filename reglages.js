/* ============================================================
   RÉGLAGES — Académie AVI. Tout ce qui reste à brancher est ici.
   Lu par index.html (la page), merci.html (la confirmation) et legal.html.
   ============================================================ */

/* L'entrée est GRATUITE (demande de Martin, 16/12/2026) : le formulaire
   enregistre le lead, qui tombe dans les Leads du jour du CRM, puis envoie
   sur merci.html. Pour une entrée payante un jour : renseigner le plan Whop
   et le prix, la fenêtre affiche alors le paiement avant merci.html. */
var WHOP_PLAN_ID = '';
var PRIX = '0 €';
/* Prix barré affiché au-dessus du prix dans le bloc de l'offre. Laisser '' pour ne rien barrer. */
var PRIX_BARRE = '';

/* Enregistrement des leads : table `leads` du projet Supabase du CRM AVI.
   La clé anon est PUBLIQUE par conception (RLS : insertion seule).
   Jamais la clé service_role ici. Vide = le lead n'est pas enregistré
   (la page marche quand même en démonstration) et la console le signale.
   Projet Supabase « academie-avi » (créé le 16/12/2026, Paris). */
var SUPABASE_URL      = 'https://nrhenrpafuheztafpsbm.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5yaGVucnBhZnVoZXp0YWZwc2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0MzM3OTMsImV4cCI6MjExMzAwOTc5M30.sii_ErBaFeWlJjirxRjWxfF81CIh0z_vn4pww6W-3IE';

/* Chaque lead part avec cette source. */
var SOURCE = 'avi';

/* La vidéo de présentation et son image d'attente. Vide = la page affiche
   une image fixe à la place. `verticale: true` pour un 9:16.
   Nouvelle vidéo = nouveau nom de fichier (cache de 7 jours).
   Exemple : { fichier: 'videos/vsl-avi-02.mp4', affiche: 'videos/vsl-avi-02.jpg', verticale: false }
   Vidéo de Nathan reçue le 21/12/2026 (16:9, 3 min 45). */
var VSL = { fichier: 'videos/vsl-avi-02.mp4', affiche: 'videos/vsl-avi-02.jpg', verticale: false };

/* Témoignages : vide = le bloc n'apparaît pas.
   Un témoignage = { texte, nom, detail, image } ou { video, affiche, nom, detail }.
   [À FOURNIR : témoignages réels, avec l'accord des élèves] */
var TEMOIGNAGES = [];

/* Pixels : vides = rien n'est chargé.
   Meta : PageView, Lead à l'inscription (InitiateCheckout / Purchase si payant).
   [À FOURNIR : ID du pixel Meta / TikTok] */
var PIXELS = { meta: '', tiktok: '' };

/* Pages légales. [À FOURNIR : contenu de legal.html] */
var LIENS = { mentions: 'legal.html#mentions', cgv: 'legal.html#cgv', confidentialite: 'legal.html#confidentialite' };

/* Réservation d'un créneau sur merci.html. false : pas de calendrier, la page
   annonce « on t'appelle dans moins de 10 minutes » et le lead attend dans les Leads du jour
   du CRM. true = le calendrier des dispos des setters revient. */
var RESERVATION = false;

/* Page de confirmation après l'inscription (ou le paiement). */
var URL_MERCI = 'merci.html';

/* Vidéo de bienvenue sur merci.html (MP4, 16:9 ou 9:16). Vide = bloc masqué.
   [À FOURNIR si souhaité] */
var VIDEO_MERCI = '';
