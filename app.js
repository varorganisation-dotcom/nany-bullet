'use strict';
/* NANY BULLET : écrans. Les données restent sur l'appareil et dans le compte Google de l'utilisatrice. */
const RUB = {
  agenda:    { n: 'Mon agenda', i: '📅', c: '#6C4BD8', f: '#5334BC', t: '#fff' },
  todo:      { n: 'À faire',    i: '✅', c: '#D8432F', f: '#B02F1D', t: '#fff', g: '11' },
  courses:   { n: 'Courses',    i: '🛒', c: '#1F8A50', f: '#176B3E', t: '#fff', g: '10' },
  recettes:  { n: 'Recettes',   i: '🍳', c: '#FFA62B', f: '#8F4E00', t: '#2B2440', g: '6' },
  sante:     { n: 'Santé',      i: '🩺', c: '#D92D74', f: '#AE1C58', t: '#fff', g: '4' },
  reunions:  { n: 'Réunions',   i: '📝', c: '#1F74CC', f: '#17589C', t: '#fff', g: '9' },
  travail:   { n: 'Travail',    i: '💼', c: '#3D5A80', f: '#2C4463', t: '#fff', g: '8' },
  quotidien: { n: 'Quotidien',  i: '🏠', c: '#FFD02E', f: '#6E5600', t: '#2B2440', g: '5' },
  anniv:     { n: 'Anniversaires', i: '🎂', c: '#A836B8', f: '#83248F', t: '#fff', g: '3' },
  sorties:   { n: 'Sorties',    i: '🎉', c: '#2CC4CF', f: '#0B6470', t: '#2B2440', g: '7' },
  documents: { n: 'Documents',  i: '📁', c: '#80583A', f: '#5F3F27', t: '#fff' }
};
const REPS = { '': 'Une seule fois', day: 'Tous les jours', wd: 'Du lundi au vendredi', week: 'Toutes les semaines', '2week': 'Toutes les 2 semaines', month: 'Tous les mois', year: 'Tous les ans' };
const RR = { day: 'FREQ=DAILY', wd: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', week: 'FREQ=WEEKLY', '2week': 'FREQ=WEEKLY;INTERVAL=2', month: 'FREQ=MONTHLY', year: 'FREQ=YEARLY' };
const RAP_H = { 0: 'À l\'heure', 15: '15 min avant', 60: '1 h avant', 120: '2 h avant', 1440: 'La veille', 10080: '1 semaine avant' };
const RAP_J = { '-540': 'Le jour même à 9 h', 360: 'La veille à 18 h', 9540: '1 semaine avant' };
const RAYONS = {
  'Fruits et légumes': 'pomme poire banane orange citron fraise raisin kiwi avocat tomate salade carotte courgette aubergine oignon ail echalote poireau chou champignon concombre poivron haricot epinard patate persil basilic coriandre menthe melon fruit legume radis betterave navet potiron courge clementine brocoli',
  'Frais': 'lait beurre creme yaourt fromage oeuf emmental gruyere mozzarella parmesan feta comte lardon jambon tofu',
  'Viande et poisson': 'poulet boeuf porc veau agneau dinde steak saucisse merguez viande poisson saumon thon cabillaud crevette canard roti chorizo',
  'Boulangerie': 'pain baguette brioche croissant',
  'Épicerie': 'pate riz farine sucre sel poivre huile vinaigre moutarde chocolat cafe the confiture miel cereale biscuit conserve lentille semoule quinoa levure vanille cannelle sauce bouillon epice curry noix amande',
  'Boissons': 'eau jus soda sirop limonade',
  'Surgelés': 'surgele glace',
  'Maison et hygiène': 'lessive savon shampoing dentifrice papier eponge liquide javel mouchoir gel deodorant coton sac ampoule pile'
};
const JX = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

/* ---------- Outils ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const z = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
const dt = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c, 12); };
const auj = () => ymd(new Date());
const maint = () => { const d = new Date(); return z(d.getHours()) + ':' + z(d.getMinutes()); };
const plusJ = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return ymd(d); };
const ecart = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const uid = () => 'n' + Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => z(b.toString(16))).join('');
const norm = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const lignes = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
const jolie = (s, long) => dt(s).toLocaleDateString('fr-FR', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
const heure = t => t ? t.replace(':', ' h ').replace(' h 00', ' h') : '';
const rel = d => { const n = ecart(auj(), d); return n === 0 ? 'aujourd\'hui' : n === 1 ? 'demain' : n === -1 ? 'hier' : jolie(d) + (dt(d).getFullYear() !== new Date().getFullYear() ? ' ' + d.slice(0, 4) : ''); };
const coul = r => { const x = RUB[r] || RUB.agenda; return `--c:${x.c};--f:${x.f};--i:${x.t}`; };
const rayon = t => { const m = norm(t).split(/[^a-z]+/).map(x => x.replace(/[sx]$/, '')); for (const r in RAYONS) { const L = RAYONS[r].split(' '); if (m.some(x => x && L.includes(x))) return r; } return 'Autres'; };

/* ---------- Quantités des courses ---------- */
const UNITES = { '': 'pièce(s)', g: 'g', kg: 'kg', ml: 'ml', cl: 'cl', L: 'L', sachet: 'sachet(s)', 'boîte': 'boîte(s)', paquet: 'paquet(s)', bouteille: 'bouteille(s)', pot: 'pot(s)', brique: 'brique(s)', tranche: 'tranche(s)', botte: 'botte(s)', gousse: 'gousse(s)', 'c. à soupe': 'cuillère(s) à soupe', 'c. à café': 'cuillère(s) à café', 'pincée': 'pincée(s)' };
const U_RE = [['kg', 'kg|kilos?|kilogrammes?'], ['g', 'g|gr|grammes?'], ['ml', 'ml|millilitres?'], ['cl', 'cl|centilitres?'], ['dl', 'dl|décilitres?'], ['L', 'l|litres?'], ['c. à soupe', '(?:cuill[eè]res?|cuill?\\.?|c\\.?) ?(?:à|a) ?(?:soupe|s\\.?)|càs|cas'], ['c. à café', '(?:cuill[eè]res?|cuill?\\.?|c\\.?) ?(?:à|a) ?(?:café|cafe|c\\.?)|càc|cac'],
  ['sachet', 'sachets?'], ['boîte', 'bo[iî]tes?'], ['paquet', 'paquets?'], ['bouteille', 'bouteilles?'], ['pot', 'pots?'], ['brique', 'briques?'], ['tranche', 'tranches?'], ['botte', 'bottes?'], ['gousse', 'gousses?'], ['pincée', 'pinc[ée]es?']];
const U_TOUT = U_RE.map(x => x[1]).join('|'), NB = '\\d+(?:[.,]\\d+)?(?: ?\\/ ?\\d+)?|½|¼|¾';
const nombre = s => { s = String(s || '').replace(',', '.').trim(); const f = { '½': .5, '¼': .25, '¾': .75 }[s]; if (f) return f; const [a, b] = s.split('/').map(Number); return b ? a / b : a || 0; };
const nbTxt = n => String(Math.round(n * 100) / 100).replace('.', ',');
/* « 2 kg de tomates », « tomates 2 kg », « lait x2 » : nom, quantité et unité */
function article(s) {
  s = s.trim(); let n = '', u = '', t = s;
  const a = s.match(new RegExp(`^(${NB})(?:\\s*(${U_TOUT})(?=\\s|$)|(?=\\s))\\s*(?:de |du |des |d['’])?\\s*(.+)$`, 'i')), b = s.match(new RegExp(`^(.+?)\\s+(?:x ?(${NB})|(${NB})\\s*(${U_TOUT}))$`, 'i'));
  if (a && !/^(à|a|ou|x|%|-)(\s|\d|$)/i.test(a[3])) [, n, u, t] = a; else if (b) { t = b[1]; n = b[2] || b[3]; u = b[4]; }
  u = u ? (U_RE.find(x => new RegExp(`^(?:${x[1]})$`, 'i').test(u)) || [''])[0] : '';
  let q = nombre(n); if (u === 'dl') { u = 'cl'; q *= 10; }
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return { titre: t, qte: q ? nbTxt(q) : '', unite: q ? u : '', rayon: rayon(t) };
}
const qteTxt = x => { const n = nombre(x.qte); if (!n) return ''; if (!x.unite) return '× ' + nbTxt(n); return nbTxt(n) + ' ' + x.unite + (n >= 2 && /^(sachet|boîte|paquet|bouteille|pot|brique|tranche|botte|gousse|pincée)$/.test(x.unite) ? 's' : ''); };
const BASE = { g: ['g', 1], kg: ['g', 1000], ml: ['ml', 1], cl: ['ml', 10], L: ['ml', 1000] };
/* Additionne deux quantités si les unités vont ensemble, sinon null */
function additionne(x, y) {
  const a = nombre(x.qte), b = nombre(y.qte); if (!a || !b) return null;
  const p = BASE[x.unite], q = BASE[y.unite];
  if (x.unite === y.unite) { const n = a + b; if (n < 1000 || !/^(g|ml)$/.test(x.unite)) return { qte: nbTxt(n), unite: x.unite }; }
  if (!p || !q || p[0] !== q[0]) return null;
  const n = a * p[1] + b * q[1]; if (p[0] === 'g') return n >= 1000 ? { qte: nbTxt(n / 1000), unite: 'kg' } : { qte: nbTxt(n), unite: 'g' };
  return n >= 1000 ? { qte: nbTxt(n / 1000), unite: 'L' } : { qte: nbTxt(n / 10), unite: 'cl' };
}
const memeNom = s => norm(s).split(/\s+/).map(x => x.replace(/[sx]$/, '')).join(' ');

/* ---------- Données ---------- */
let demo = localStorage.nbDemo === '1';
const cleS = () => demo ? 'nbDemoData' : 'nbData';
let S = lire(), vue = 'agenda', jour = auj(), mois = auj().slice(0, 7), filtre = '', sous = 'recettes', etat = '', cherche = '';
function lire() { try { const x = JSON.parse(localStorage.getItem(cleS())); if (x && x.m) return x; } catch (e) { /* vide */ } return { m: {}, sale: {}, rev: 0, google: [], conn: null }; }
function garder() {
  try { localStorage.setItem(cleS(), JSON.stringify(S)); }
  catch (e) { toast('Mémoire du téléphone pleine : fais une sauvegarde dans Réglages.'); }
}
const tous = f => Object.values(S.m).filter(x => !x.sup && (!f || f(x)));
const icoDe = it => it.k === 'medoc' ? '💊' : it.k === 'repas' ? '🍽️' : (RUB[it.rub] || RUB.agenda).i;

function sauver(it, muet) {
  it.maj = Math.max(Date.now(), (it.maj || 0) + 1);
  delete it.recalc;
  it.g = versGoogle(it);
  S.m[it.id] = it; S.sale[it.id] = 1;
  if (!muet) { garder(); dessiner(); planifier(); }
}
const change = (id, ch) => sauver({ ...S.m[id], ...ch });
function supprimer(id) {
  const av = S.m[id], enf = av.k === 'liste' ? tous(x => x.liste === id) : [];
  [av, ...enf].forEach(x => sauver({ id: x.id, k: x.k, rub: x.rub, sup: true, maj: x.maj }, true));
  garder(); dessiner(); planifier(av.td ? 7000 : 1500);
  toast('Supprimé', () => { [av, ...enf].forEach(x => sauver({ ...x, maj: S.m[x.id].maj }, true)); garder(); dessiner(); planifier(); });
}

/* Traduction d'une fiche en rendez-vous ou tâche Google */
function versGoogle(it) {
  const vide = { ev: [], task: null };
  if (it.sup) return vide;
  const ev = [], R = RUB[it.rub] || {}, rap = (it.rappels || []).map(Number), p = icoDe(it) + ' ';
  if (it.k === 'medoc') {
    if (it.arret || !it.rappel) return vide;
    const rr = 'FREQ=DAILY' + (it.finTrait ? ';UNTIL=' + dt(it.finTrait).toISOString().slice(0, 10).replace(/-/g, '') + 'T225959Z' : '');
    (it.heures || []).forEach(h => ev.push({ s: p + it.titre + (it.dose ? ' : ' + it.dose : ''), p, d: it.d || auj(), t: h, dur: 10, rr, rem: [0], col: R.g, priv: true, desc: it.notes }));
    return { ev, task: null };
  }
  if (!['rdv', 'tache', 'reunion', 'anniv'].includes(it.k)) return vide;
  if (it.no || it.td && !rap.length && !it.snooze && !it.rep) return vide;
  if (it.k === 'tache' && !it.t && !it.rep && !rap.length && !it.snooze)
    return { ev, task: { titre: it.titre, d: it.d || '', notes: it.notes || '', fait: !!it.fait } };
  if (!it.d && !it.snooze) return vide;
  const desc = [it.spec, it.avec && 'Avec : ' + it.avec, it.tel && 'Tél. : ' + it.tel, lignes(it.apporter).length && 'À apporter :\n- ' + lignes(it.apporter).join('\n- '),
    it.k === 'anniv' && lignes(it.cadeaux).length && 'Idées cadeaux :\n- ' + lignes(it.cadeaux).join('\n- '), it.notes].filter(Boolean).join('\n');
  let d = it.d, rr = it.rep ? RR[it.rep] : '', s = p + it.titre;
  if (it.k === 'anniv') {
    const a = new Date().getFullYear();
    if (d.slice(5) === '02-29') { rr = 'FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1'; d = ymd(new Date(a, 2, 0, 12)); } else { rr = RR.year; d = a + d.slice(4); }
    s = p + 'Anniversaire ' + it.titre;
  }
  const base = { p, loc: it.lieu || '', col: R.g, priv: it.rub === 'sante', desc };
  if (it.d) {
    ev.push({ ...base, s: it.fait ? '✔ ' + it.titre : s, p: it.k === 'anniv' ? p + 'Anniversaire ' : it.fait ? '✔ ' : p, d, t: it.t || '', fin: it.fin || '', dur: it.k === 'tache' ? 30 : 60, rr, rem: it.fait ? [] : rap.filter(m => m >= 0) });
    if (!it.t && rap.includes(-540) && !it.fait) ev.push({ ...base, s: '🔔 ' + s, d, t: '09:00', dur: 15, rr, rem: [0] });
  }
  if (it.snooze && !it.fait) ev.push({ ...base, s: '⏰ Rappel : ' + it.titre, d: it.snooze.slice(0, 10), t: it.snooze.slice(11, 16), dur: 15, rr: '', rem: [0] });
  return { ev, task: null };
}

/* Dates auxquelles une fiche tombe entre a et b */
function occ(it, a, b) {
  if (!it.d) return [];
  const r = [];
  if (it.k === 'anniv') {
    for (let y = +a.slice(0, 4); y <= +b.slice(0, 4); y++) {
      const d = it.d.slice(5) === '02-29' ? ymd(new Date(y, 2, 0, 12)) : y + it.d.slice(4);
      if (d >= a && d <= b) r.push(d);
    }
    return r;
  }
  if (!it.rep) return it.d >= a && it.d <= b ? [it.d] : [];
  const jd = +it.d.slice(8);
  for (let d = it.d > a ? it.d : a; d <= b; d = plusJ(d, 1)) {
    const n = ecart(it.d, d);
    if (it.rep === 'day' || it.rep === 'wd' && dt(d).getDay() % 6 || it.rep === 'week' && n % 7 === 0 || it.rep === '2week' && n % 14 === 0 ||
      it.rep === 'month' && +d.slice(8) === jd || it.rep === 'year' && d.slice(5) === it.d.slice(5)) r.push(d);
  }
  return r;
}
/* Prochaine échéance d'une tâche régulière, pas encore cochée */
function echeance(it) {
  if (!it.rep || !it.d) return it.d || '';
  const de = plusJ(auj(), it.rep === 'day' || it.rep === 'wd' ? 0 : -6);
  return occ(it, de, plusJ(auj(), 400)).find(d => !(it.faits || []).includes(d)) || '';
}
function evs(a, b) {
  const r = [];
  tous(x => ['rdv', 'tache', 'reunion', 'anniv', 'repas'].includes(x.k)).forEach(it => occ(it, a, b).forEach(d =>
    r.push({ d, t: it.t || '', fin: it.fin, s: it.k === 'anniv' ? 'Anniversaire ' + it.titre : it.titre, rub: it.rub, id: it.id, k: it.k, ico: icoDe(it), l: it.lieu, moment: it.moment, rep: it.rep, fait: it.rep ? (it.faits || []).includes(d) : it.fait })));
  if (!S.sansGoogle) (S.google || []).forEach((g, i) => { if (g.df < a || g.d > b) return; for (let d = g.d > a ? g.d : a; d <= g.df && d <= b; d = plusJ(d, 1)) r.push({ d, t: d === g.d ? g.t : '', fin: g.fin, s: g.s, g: i, ico: '🗓️', l: g.l, cal: g.c }); });
  return r.sort((x, y) => (x.d + (x.t || '00')).localeCompare(y.d + (y.t || '00')));
}

/* ---------- Formulaires ---------- */
const C = {
  titre: { l: 'Titre', q: 1 }, d: { l: 'Date', t: 'date' }, t: { l: 'Heure', t: 'time' }, fin: { l: 'Fin', t: 'time' }, lieu: { l: 'Adresse ou lieu' },
  notes: { l: 'Notes', t: 'texte' }, rep: { l: 'Répéter', t: 'choix', o: REPS }, rappels: { l: 'Me prévenir', t: 'rappels' }, tel: { l: 'Téléphone', t: 'tel' }
};
const FORM = {
  'todo:tache': { n: 'Chose à faire', i: '✅', c: [C.titre, 'titre', { l: 'Liste', t: 'liste' }, 'liste', C.d, 'd', C.t, 't', C.rep, 'rep', C.rappels, 'rappels', C.notes, 'notes'] },
  'quotidien:tache': { n: 'Ménage, démarche…', i: '🏠', c: [C.titre, 'titre', { l: 'Type', t: 'choix', o: { 'Ménage': 'Ménage', 'Démarches': 'Démarches', 'Maison': 'Maison', 'Autre': 'Autre' } }, 'sous', C.d, 'd', C.t, 't', C.rep, 'rep', C.rappels, 'rappels', C.notes, 'notes'], z: { sous: 'Ménage' } },
  'sante:rdv': { n: 'Rendez-vous médical', i: '🩺', c: [{ l: 'Nom du médecin', q: 1 }, 'titre', { l: 'Spécialité ou examen' }, 'spec', C.d, 'd', C.t, 't', { l: 'Adresse' }, 'lieu', C.tel, 'tel', { l: 'Ce que je dois apporter (une chose par ligne)', t: 'texte' }, 'apporter', C.rep, 'rep', C.rappels, 'rappels', C.notes, 'notes'], z: { rappels: [1440, 60], apporter: 'Carte Vitale' }, dq: 1 },
  'sante:medoc': { n: 'Médicament', i: '💊', c: [{ l: 'Nom du médicament', q: 1 }, 'titre', { l: 'Dose (ex. 1 comprimé)' }, 'dose', { l: 'Heures de prise', t: 'heures' }, 'heures', { l: 'M\'avertir à chaque prise', t: 'oui' }, 'rappel', { l: 'Début', t: 'date' }, 'd', { l: 'Fin (vide si traitement continu)', t: 'date' }, 'finTrait', { l: 'Pour quoi, prescrit par, remarques', t: 'texte' }, 'notes'], z: { rappel: true, heures: ['08:00'] } },
  'sante:patho': { n: 'Pathologie', i: '📋', c: [{ l: 'Nom', q: 1 }, 'titre', { l: 'Depuis' }, 'depuis', { l: 'Suivi par' }, 'avec', { l: 'Notes (symptômes, allergies, consignes)', t: 'texte' }, 'notes'] },
  'reunions:reunion': { n: 'Réunion', i: '📝', c: [{ l: 'Sujet', q: 1 }, 'titre', C.d, 'd', C.t, 't', { l: 'Avec qui' }, 'avec', C.lieu, 'lieu', { l: 'Notes', t: 'texte', h: 200 }, 'notes', { l: 'Choses à faire après (une par ligne, elles iront dans À faire)', t: 'texte' }, 'actions', C.rappels, 'rappels'], z: { rappels: [60] } },
  'travail:rdv': { n: 'Travail ou formation', i: '💼', c: [C.titre, 'titre', { l: 'Type', t: 'choix', o: { Travail: 'Travail', Formation: 'Formation', 'Date importante': 'Date importante' } }, 'sous', C.d, 'd', C.t, 't', C.fin, 'fin', C.lieu, 'lieu', C.rep, 'rep', C.rappels, 'rappels', C.notes, 'notes'], z: { sous: 'Travail', rappels: [60] }, dq: 1 },
  'travail:tache': { n: 'Tâche de travail', i: '☑️', c: [C.titre, 'titre', { l: 'Type', t: 'choix', o: { Travail: 'Travail', Formation: 'Formation' } }, 'sous', C.d, 'd', C.t, 't', C.rep, 'rep', C.rappels, 'rappels', C.notes, 'notes'], z: { sous: 'Travail' } },
  'anniv:anniv': { n: 'Anniversaire', i: '🎂', c: [{ l: 'Prénom', q: 1 }, 'titre', { l: 'Date de naissance', t: 'date' }, 'd', { l: 'Je ne connais pas l\'année', t: 'oui' }, 'sansAn', { l: 'Idées cadeaux (une par ligne)', t: 'texte' }, 'cadeaux', C.rappels, 'rappels', C.notes, 'notes'], z: { rappels: [-540, 9540] }, dq: 1 },
  'sorties:rdv': { n: 'Sortie ou invitation', i: '🎉', c: [C.titre, 'titre', { l: 'Type', t: 'choix', o: { Sortie: 'Sortie', Invitation: 'Invitation' } }, 'sous', C.d, 'd', C.t, 't', { l: 'Avec qui' }, 'avec', C.lieu, 'lieu', { l: 'Ma réponse', t: 'choix', o: { '': 'Rien à répondre', attente: 'À répondre', oui: 'J\'y vais', non: 'Je n\'y vais pas' } }, 'reponse', { l: 'À apporter (une chose par ligne)', t: 'texte' }, 'apporter', C.rappels, 'rappels', C.notes, 'notes'], z: { sous: 'Sortie', rappels: [1440, 120] } },
  'recettes:recette': { n: 'Recette', i: '🍳', c: [C.titre, 'titre', { l: 'Nombre de personnes' }, 'pers', { l: 'Temps total (minutes)', t: 'number' }, 'min', { l: 'Ingrédients (un par ligne)', t: 'texte', h: 170 }, 'ingr', { l: 'Préparation (une étape par ligne)', t: 'texte', h: 170 }, 'etapes', { l: 'Lien', t: 'url' }, 'url', C.notes, 'notes'] },
  'courses:course': { n: 'Article', i: '🛒', c: [{ l: 'Article', q: 1 }, 'titre', { l: 'Quantité, poids ou volume', m: 'decimal' }, 'qte', { l: 'Unité', t: 'choix', o: UNITES }, 'unite', { l: 'Rayon', t: 'choix', o: Object.fromEntries([...Object.keys(RAYONS), 'Autres'].map(x => [x, x])) }, 'rayon', { l: 'Liste', t: 'liste' }, 'liste'] }
};
const champs = f => { const r = []; for (let i = 0; i < f.c.length; i += 2) r.push([f.c[i + 1], f.c[i]]); return r; };
const listes = r => tous(x => x.k === 'liste' && x.rub === r).sort((a, b) => a.titre.localeCompare(b.titre));
let courant = null;

function rapHtml(t, sel) {
  const o = t ? RAP_H : RAP_J;
  return Object.keys(o).sort((a, b) => a - b).map(m => `<label><input type="checkbox" name="rappels" value="${m}" ${sel.includes(+m) ? 'checked' : ''}>${o[m]}</label>`).join('');
}
function formulaire(cle, it, neuf) {
  const f = FORM[cle], [rub, k] = cle.split(':');
  courant = { cle, it: neuf ? { id: uid(), rub, k, ...structuredClone(f.z || {}), ...it } : structuredClone(it), neuf };
  const v = courant.it;
  const h = champs(f).map(([n, c]) => {
    const x = v[n], id = 'f_' + n, lab = `<label for="${id}">${c.l}${c.q || n === 'd' && f.dq ? ' *' : ''}</label>`;
    let e;
    if (c.t === 'texte') e = `<textarea id="${id}" name="${n}" ${c.h ? `style="min-height:${c.h}px"` : ''}>${esc(x)}</textarea>`;
    else if (c.t === 'choix') e = `<select id="${id}" name="${n}">${Object.entries(c.o).map(([a, b]) => `<option value="${esc(a)}" ${(x || '') === a ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
    else if (c.t === 'liste') e = `<select id="${id}" name="${n}"><option value="">${rub === 'courses' ? 'Mes courses' : 'Sans liste'}</option>${listes(rub).map(l => `<option value="${esc(l.id)}" ${x === l.id ? 'selected' : ''}>${esc(l.titre)}</option>`).join('')}</select>`;
    else if (c.t === 'rappels') return `<div class="ch"><div class="lb">${c.l}</div><div class="opt" id="raps">${rapHtml(v.t, (x || []).map(Number))}</div></div>`;
    else if (c.t === 'oui') return `<div class="ch opt"><label><input type="checkbox" name="${n}" ${x ? 'checked' : ''}>${c.l}</label></div>`;
    else if (c.t === 'heures') return `<div class="ch"><div class="lb">${c.l}</div><div class="opt" id="heures">${(x || []).map(hInput).join('')}<button type="button" class="bt cl pt2" data-a="plusHeure">+ une heure</button></div></div>`;
    else e = `<input id="${id}" name="${n}" type="${c.t || 'text'}" value="${esc(x)}" autocomplete="off" ${c.m ? `inputmode="${c.m}"` : ''}>`;
    return `<div class="ch">${lab}${e}</div>`;
  });
  // date, heure et fin côte à côte
  const html = h.join('').replace(/(<div class="ch"><label for="f_d">.*?<\/div>)(<div class="ch"><label for="f_t">.*?<\/div>)(<div class="ch"><label for="f_fin">.*?<\/div>)?/s, '<div class="duo">$1$2$3</div>')
    .replace(/(<div class="ch"><label for="f_qte">.*?<\/div>)(<div class="ch"><label for="f_unite">.*?<\/div>)/s, '<div class="duo">$1$2</div>');
  fenetre(rub, (neuf ? 'Ajouter : ' : 'Modifier : ') + f.n, `<form id="fm">${html}</form>`,
    `<button class="bt" data-a="enregistrer">Enregistrer</button>${neuf ? '' : `<button class="bt sup" data-a="suppr" data-id="${esc(v.id)}">Supprimer</button>`}`);
  if (neuf && matchMedia('(min-width:900px)').matches) $('#f_titre').focus();
}
const hInput = h => `<input type="time" name="heures" value="${esc(h)}" style="width:125px" aria-label="Heure de prise">`;
function enregistrer() {
  const { cle, it, neuf } = courant, f = FORM[cle], fm = $('#fm'), ch = {};
  for (const [n, c] of champs(f)) {
    if (c.t === 'rappels') ch[n] = [...fm.querySelectorAll('[name=rappels]:checked')].map(x => +x.value);
    else if (c.t === 'heures') ch[n] = [...new Set([...fm.querySelectorAll('[name=heures]')].map(x => x.value).filter(Boolean))].sort();
    else if (c.t === 'oui') ch[n] = fm.elements[n].checked;
    else ch[n] = fm.elements[n].value.trim();
  }
  if (!ch.titre) { toast('Il manque : ' + champs(f)[0][1].l.toLowerCase()); fm.elements.titre.focus(); return; }
  if (f.dq && !ch.d) { toast('Il manque la date.'); fm.elements.d.focus(); return; }
  if (!ch.d && (ch.t || ch.rep || (ch.rappels || []).length) && it.k !== 'medoc') {
    if (ch.t || ch.rep) { ch.d = auj(); } else ch.rappels = [];
  }
  if (it.k === 'medoc' && !ch.d) ch.d = auj();
  if (ch.rep === 'wd') while (dt(ch.d).getDay() % 6 === 0) ch.d = plusJ(ch.d, 1);
  if (cle === 'courses:course') {
    if (ch.qte && !nombre(ch.qte)) { toast('La quantité doit être un nombre.'); fm.elements.qte.focus(); return; }
    if (neuf) { const a = article(ch.titre); ch.titre = a.titre; ch.rayon = a.rayon; if (!ch.qte) { ch.qte = a.qte; ch.unite = a.unite; } }
  }
  if (ch.d !== it.d || ch.t !== it.t) ch.snooze = '';
  let n = { ...it, ...ch };
  if (it.k === 'reunion') {
    lignes(ch.actions).forEach(a => sauver({ id: uid(), k: 'tache', rub: 'todo', titre: a, src: it.id }, true));
    n.actions = '';
  }
  sauver(n); fermer();
  toast(neuf ? 'Ajouté' : 'Modifié');
}

/* ---------- Fenêtres ---------- */
function fenetre(rub, titre, corps, pied) {
  const d = $('#dlg');
  d.style.cssText = coul(rub);
  if (d.contains($('#toast'))) document.body.append($('#toast'));
  d.innerHTML = `<div class="dt"><h1>${esc(titre)}</h1><button data-a="fermer" aria-label="Fermer">✕</button></div><div class="dc">${corps}</div>${pied ? `<div class="dp">${pied}</div>` : ''}`;
  if (!d.open) d.showModal();
  d.querySelector('.dc').scrollTop = 0;
}
const fermer = () => { if ($('#dlg').open) $('#dlg').close(); courant = null; };
let tmT, annule;
function toast(m, undo) {
  clearTimeout(tmT); annule = undo;
  const t = $('#toast'), hote = $('#dlg').open ? $('#dlg') : document.body;
  hote.append(t);
  t.innerHTML = `<div>${esc(m)}${undo ? '<button data-a="annuler">Annuler</button>' : ''}</div>`;
  tmT = setTimeout(() => { t.innerHTML = ''; }, undo ? 6000 : 3000);
}
$('#dlg').addEventListener('close', () => { if ($('#dlg').open) return; document.body.append($('#toast')); $('#dlg').innerHTML = ''; });

function fiche(id) {
  const it = S.m[id]; if (!it) return;
  const L = (n, v) => v ? `<div class="inf"><b>${n}</b>${esc(v)}</div>` : '';
  let h = '';
  if (it.d && it.k !== 'medoc') {
    const p = it.k === 'anniv' ? occ(it, auj(), plusJ(auj(), 366))[0] : it.rep ? echeance(it) || it.d : it.d;
    h += L('Quand', jolie(p, 1) + (it.t ? ', ' + heure(it.t) + (it.fin ? ' à ' + heure(it.fin) : '') : '') + (it.rep ? '\n' + REPS[it.rep] : ''));
  }
  h += L('Spécialité ou examen', it.spec) + L('Dose', it.dose) + (it.k === 'medoc' ? L('Heures de prise', (it.heures || []).map(heure).join(', ')) + L('Jusqu\'au', it.finTrait && jolie(it.finTrait, 1)) : '') + L('Depuis', it.depuis) + L(it.k === 'patho' ? 'Suivi par' : 'Avec', it.avec);
  if (it.lieu) h += `<div class="inf"><b>Adresse</b>${esc(it.lieu)}<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(it.lieu)}">Voir l'itinéraire</a></div>`;
  if (it.tel) h += `<div class="inf"><b>Téléphone</b><a href="tel:${esc(it.tel.replace(/[^\d+]/g, ''))}">${esc(it.tel)}</a></div>`;
  for (const [n, t] of [['apporter', 'À apporter'], ['cadeaux', 'Idées cadeaux']]) if (lignes(it[n]).length)
    h += `<div class="inf"><b>${t}</b>${lignes(it[n]).map((x, i) => `<label class="lig"><input type="checkbox" data-ck="${n}" data-id="${esc(id)}" data-n="${i}" ${(it[n + 'Ok'] || []).includes(x) ? 'checked' : ''}>${esc(x)}</label>`).join('')}</div>`;
  h += L('Notes', it.notes);
  if (it.k === 'reunion' && !it.no) h = reunionBloc(it) + h;
  if (it.k === 'reunion') { const a = tous(x => x.src === id); if (a.length) h += `<h2>À faire après</h2>${a.map(x => carTache(x)).join('')}`; }
  if (['rdv', 'tache', 'reunion', 'anniv'].includes(it.k) && !it.no) {
    h += L('Rappel repoussé', it.snooze && it.snooze.slice(0, 16) > auj() + 'T' + maint() && rel(it.snooze.slice(0, 10)) + ' à ' + heure(it.snooze.slice(11)));
    h += `<h2>Repousser le rappel</h2><div class="opt">${[['h', 'Dans 1 h'], ['s', 'Ce soir 19 h'], ['d', 'Demain 9 h'], ['w', 'Dans 1 semaine']].filter(x => x[0] !== 's' || maint() < '18:45').map(([a, b]) => `<button class="bt cl pt2" data-a="snooze" data-id="${esc(id)}" data-v="${a}">${b}</button>`).join('')}</div>`;
    if (it.k !== 'anniv' && it.d && !it.rep && !it.recTd) h += `<h2>Changer la date</h2><div class="opt"><button class="bt cl pt2" data-a="decale" data-id="${esc(id)}" data-v="1">Au lendemain</button><button class="bt cl pt2" data-a="decale" data-id="${esc(id)}" data-v="7">Une semaine plus tard</button></div>`;
  }
  fenetre(it.rub, icoDe(it) + ' ' + it.titre, h || '<p class="pet">Pas de détail.</p>',
    `${it.no ? (/^https:\/\//.test(it.url || '') ? `<a class="bt" data-a="lien" target="_blank" rel="noopener" href="${esc(it.url)}">Ouvrir dans Notion</a>` : '') : `<button class="bt" data-a="modif" data-id="${esc(id)}">Modifier</button>`}${it.k === 'reunion' && !it.no && (it.cr || it.notes || it.trans) ? `<button class="bt cl" data-a="versDrive" data-id="${esc(id)}">Enregistrer dans Drive</button>` : ''}${it.k === 'medoc' ? `<button class="bt cl" data-a="arret" data-id="${esc(id)}">${it.arret ? 'Reprendre' : 'Arrêter le traitement'}</button>` : ''}<button class="bt sup" data-a="suppr" data-id="${esc(id)}">${it.no ? 'Masquer' : 'Supprimer'}</button>`);
}
function ficheRecette(id) {
  const r = S.m[id];
  fenetre('recettes', r.titre, `${r.img ? `<img src="${esc(r.img)}" alt="" style="width:100%;max-height:230px;object-fit:cover;border-radius:14px">` : ''}
    <p class="pet">${[r.pers && r.pers + (/\D/.test(r.pers) ? '' : ' personnes'), +r.min && r.min + ' min'].filter(Boolean).map(esc).join(' · ')}</p>
    <h2>Ingrédients</h2>${lignes(r.ingr).map(x => `<label class="lig"><input type="checkbox" name="ing" value="${esc(x)}" checked>${esc(x)}</label>`).join('') || '<p class="pet">Aucun ingrédient noté.</p>'}
    ${lignes(r.ingr).length ? `<p class="pet">Décoche ce que tu as déjà.</p><button class="bt" data-a="versCourses">🛒 Ajouter aux courses</button>` : ''}
    <h2>Préparation</h2><ol>${lignes(r.etapes).map(x => `<li style="margin-bottom:8px">${esc(x)}</li>`).join('')}</ol>${r.notes ? `<div class="inf"><b>Notes</b>${esc(r.notes)}</div>` : ''}
    ${/^https?:/.test(r.url || '') ? `<p><a target="_blank" rel="noopener" href="${esc(r.url)}">Voir la recette d'origine</a></p>` : ''}`,
    `<button class="bt" data-a="modif" data-id="${esc(id)}">Modifier</button><button class="bt cl" data-a="versDrive" data-id="${esc(id)}">Enregistrer dans Drive</button><button class="bt sup" data-a="suppr" data-id="${esc(id)}">Supprimer</button>`);
}

/* ---------- Morceaux d'écran ---------- */
const vide = m => `<div class="vide">${m}</div>`;
const coche = (id, ok, d, l) => `<button class="ck" role="checkbox" aria-checked="${!!ok}" aria-label="${esc(l || 'Fait')}" data-a="coche" data-id="${esc(id)}" data-d="${d || ''}">${ok ? '✓' : ''}</button>`;
function carTache(it, sansRub) {
  const d = echeance(it), l = it.liste && S.m[it.liste];
  const m = [d && `<span class="${!it.fait && d < auj() ? 'retard' : ''}">${rel(d)}${it.t ? ' ' + heure(it.t) : ''}</span>`, it.rep && '🔁 ' + REPS[it.rep].toLowerCase(), it.recTd && '🔁 ' + esc(it.recTd), it.td && it.lg !== 'Todoist' && 'Todoist', !sansRub && it.rub !== 'todo' && RUB[it.rub].n, it.sous && esc(it.sous), l && esc(l.titre), it.lg && it.lg !== 'Nany Bullet' && esc(it.lg)].filter(Boolean).join(' · ');
  return `<div class="car ${it.fait ? 'fait' : ''}" style="${coul(it.rub)}">${coche(it.id, it.fait, it.rep ? d : '', it.titre)}<button class="x" data-a="fiche" data-id="${esc(it.id)}"><h3>${esc(it.titre)}</h3>${m ? `<small>${m}</small>` : ''}</button></div>`;
}
function carEv(e) {
  if (e.g !== undefined) { const c = /^#[0-9a-f]{6}$/i.test(S.google[e.g].co || '') ? S.google[e.g].co : '#8A84A0';
    return `<div class="car" style="border-left-color:${c}"><span class="h">${heure(e.t)}</span><button class="x" data-a="gfiche" data-n="${e.g}"><h3>${esc(e.s)}</h3><small>Google · ${esc(e.cal)}${e.l ? ' · ' + esc(e.l) : ''}</small></button></div>`; }
  return `<div class="car ${e.fait ? 'fait' : ''}" style="${coul(e.rub)}">${e.k === 'tache' ? coche(e.id, e.fait, e.rep ? e.d : '', e.s) : `<span class="e">${e.ico}</span>`}<button class="x" data-a="${e.k === 'repas' ? 'repas' : 'fiche'}" data-id="${esc(e.id)}"><h3>${esc(e.s)}</h3><small>${[e.moment, e.fin && 'jusqu\'à ' + heure(e.fin), e.l].filter(Boolean).map(esc).join(' · ')}</small></button>${e.t ? `<span class="h">${heure(e.t)}</span>` : ''}</div>`;
}
const carFiche = (it, det, dr) => `<button class="car" style="${coul(it.rub)}" data-a="fiche" data-id="${esc(it.id)}"><span class="e">${icoDe(it)}</span><span class="x"><h3>${esc(it.titre)}</h3><small>${det}</small></span>${dr ? `<span class="h">${dr}</span>` : ''}</button>`;
function prises(d) {
  return tous(x => x.k === 'medoc' && !x.arret && (x.d || '') <= d && (!x.finTrait || x.finTrait >= d)).flatMap(m => (m.heures || []).map(h => ({ m, h }))).sort((a, b) => a.h.localeCompare(b.h));
}
const carPrise = ({ m, h }, d) => { const ok = ((m.pris || {})[d] || []).includes(h);
  return `<div class="car ${ok ? 'fait' : ''}" style="${coul('sante')}"><button class="ck" role="checkbox" aria-checked="${ok}" aria-label="${esc(m.titre)} pris" data-a="pris" data-id="${esc(m.id)}" data-d="${d}" data-v="${h}">${ok ? '✓' : ''}</button><button class="x" data-a="fiche" data-id="${esc(m.id)}"><h3>💊 ${esc(m.titre)}</h3><small>${esc(m.dose)}</small></button><span class="h">${heure(h)}</span></div>`; };
const puces = (l, sel, a) => `<div class="puces">${l.map(([v, n]) => `<button class="puce" aria-pressed="${v === sel}" data-a="${a}" data-v="${esc(v)}">${n}</button>`).join('')}</div>`;
const parDate = (a, b) => ((echeance(a) || '9') + (a.t || '')).localeCompare((echeance(b) || '9') + (b.t || ''));

/* ---------- Écrans ---------- */
const V = {
  agenda() {
    const [y, m] = mois.split('-').map(Number), p = new Date(y, m - 1, 1, 12), dec = (p.getDay() + 6) % 7, a = plusJ(ymd(p), -dec), nb = Math.ceil((dec + new Date(y, m, 0).getDate()) / 7) * 7, b = plusJ(a, nb - 1);
    const par = {}; evs(a, b).forEach(e => (par[e.d] = par[e.d] || []).push(e));
    let g = '';
    for (let i = 0; i < nb; i++) {
      const d = plusJ(a, i), L = (par[d] || []).filter(e => e.rep !== 'day' && e.rep !== 'wd' && e.k !== 'repas');
      const st = e => e.g !== undefined ? '--c:#8A84A0;--i:#fff' : coul(e.rub);
      g += `<button class="jr ${d.slice(0, 7) !== mois ? 'hors' : ''} ${d === auj() ? 'auj' : ''}" aria-pressed="${d === jour}" aria-label="${jolie(d, 1)}, ${L.length} élément${L.length > 1 ? 's' : ''}" data-a="jour" data-v="${d}"><b>${+d.slice(8)}</b><span class="pts" style="padding:0">${[...new Set(L.map(st))].slice(0, 5).map(s => `<i style="${s}"></i>`).join('')}</span>${L.slice(0, 3).map(e => `<span class="pil" style="${st(e)};padding:1px 5px;color:var(--i);font-size:.76rem;text-align:left">${e.t ? esc(e.t) + ' ' : ''}${esc(e.s)}</span>`).join('')}</button>`;
    }
    const J = par[jour] || evs(jour, jour), P = prises(jour);
    const suite = evs(plusJ(auj(), 1), plusJ(auj(), 14)).filter(e => !e.rep && e.k !== 'repas' && e.d !== jour && !e.fait).slice(0, 6);
    return `<div class="deux"><div class="cal"><div class="moisn"><button class="bt cl pt2" data-a="mois" data-v="-1" aria-label="Mois précédent">‹</button><h2>${p.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h2><button class="bt cl pt2" data-a="jour" data-v="${auj()}">Aujourd'hui</button><button class="bt cl pt2" data-a="mois" data-v="1" aria-label="Mois suivant">›</button></div>
      <div class="gr">${[1, 2, 3, 4, 5, 6, 0].map(i => `<span>${JX[i]}</span>`).join('')}${g}</div></div>
      <div><h2 class="gros" style="margin-top:14px;font-size:1.3rem">${jour === auj() ? 'Aujourd\'hui, ' : ''}${jolie(jour, 1)}</h2>${J.map(carEv).join('')}${P.map(x => carPrise(x, jour)).join('')}${J.length + P.length ? '' : vide('Rien de prévu ce jour-là.')}
      ${suite.length ? `<h2>Bientôt</h2>${suite.map(e => `<p class="pet" style="margin:10px 0 -4px">${rel(e.d)}</p>${carEv(e)}`).join('')}` : ''}</div></div>`;
  },
  todo() {
    const T = tous(x => x.k === 'tache' && (!filtre || x.liste === filtre)), L = listes('todo'), A = auj();
    const o = T.filter(x => !x.fait).sort(parDate), G = [['En retard', o.filter(x => echeance(x) && echeance(x) < A)], ['Aujourd\'hui', o.filter(x => echeance(x) === A)], ['À venir', o.filter(x => echeance(x) > A)], ['Sans date', o.filter(x => !echeance(x))]];
    const F = T.filter(x => x.fait).sort((a, b) => b.maj - a.maj).slice(0, 15);
    return puces([['', 'Tout'], ...L.map(l => [l.id, (l.part ? '👥 ' : '') + esc(l.titre)]), ['+', '+ Liste']], filtre, 'filtre') + outilsListe() + vite('Ajouter une chose à faire') +
      (G.map(([n, l]) => l.length ? `<h2>${n}</h2>${l.map(x => carTache(x)).join('')}` : '').join('') || vide('Tout est fait. Profite !')) + (F.length ? `<h2>Terminé</h2>${F.map(x => carTache(x)).join('')}` : '');
  },
  courses() {
    const L = listes('courses'), T = tous(x => x.k === 'course' && (x.liste || '') === filtre), R = [...Object.keys(RAYONS), 'Autres'];
    const lig = x => `<div class="car ${x.fait ? 'fait' : ''}">${coche(x.id, x.fait, '', x.titre)}<button class="x" data-a="modif" data-id="${esc(x.id)}"><h3>${esc(x.titre)}</h3></button><button class="qte" data-a="modif" data-id="${esc(x.id)}" aria-label="Quantité de ${esc(x.titre)}">${esc(qteTxt(x)) || '+ qté'}</button></div>`;
    const f = T.filter(x => x.fait);
    return puces([['', 'Mes courses'], ...L.map(l => [l.id, (l.part ? '👥 ' : '') + esc(l.titre)]), ['+', '+ Liste']], filtre, 'filtre') + outilsListe() + vite('Ex. 2 kg tomates, 1 L lait') +
      (T.length > f.length ? '' : vide(f.length ? 'Tout est dans le panier.' : 'La liste est vide. Ajoute un article, ou une recette entière depuis l\'onglet Recettes.')) +
      R.map(r => { const l = T.filter(x => !x.fait && (x.rayon || 'Autres') === r); return l.length ? `<h2>${r}</h2>${l.map(lig).join('')}` : ''; }).join('') +
      (f.length ? `<h2>Dans le panier</h2>${f.map(lig).join('')}<button class="bt cl" data-a="vider">Vider le panier</button>` : '');
  },
  recettes() {
    const tete = puces([['recettes', 'Mes recettes'], ['semaine', 'Repas de la semaine']], sous, 'sous');
    if (sous === 'semaine') {
      const l = plusJ(jour, -((dt(jour).getDay() + 6) % 7)); let h = '';
      for (let i = 0; i < 7; i++) {
        const d = plusJ(l, i);
        h += `<div><h3 style="margin:8px 0 5px">${jolie(d, 1)}</h3><div class="rep">${['Midi', 'Soir'].map(m => { const r = tous(x => x.k === 'repas' && x.d === d && x.moment === m)[0]; return `<button data-a="repas" data-d="${d}" data-v="${m}" data-id="${esc(r?.id)}"><small class="pet">${m}</small>${r ? esc(r.titre) : '<span class="pet">+ Choisir</span>'}</button>`; }).join('')}</div></div>`;
      }
      return tete + `<div class="moisn"><button class="bt cl pt2" data-a="sem" data-v="-7" aria-label="Semaine précédente">‹</button><h2>Du ${jolie(l)} au ${jolie(plusJ(l, 6))}</h2><button class="bt cl pt2" data-a="sem" data-v="7" aria-label="Semaine suivante">›</button></div><div class="sem">${h}</div><p><button class="bt" data-a="semCourses" data-d="${l}">🛒 Mettre les ingrédients dans les courses</button></p>`;
    }
    const R = tous(x => x.k === 'recette').sort((a, b) => a.titre.localeCompare(b.titre));
    return tete + `<p><button class="bt" data-a="frigoVue">🧑‍🍳 Qu'est-ce que je cuisine avec ce que j'ai ?</button></p><form class="vite" data-f="recette"><input name="v" type="search" placeholder="Chercher sur Marmiton, ou coller un lien" aria-label="Chercher une recette sur Marmiton ou coller un lien" enterkeyhint="search"><button class="bt">Chercher</button></form><p style="margin:-4px 0 14px"><a target="_blank" rel="noopener" href="https://www.marmiton.org/">Ouvrir Marmiton</a></p>` +
      (R.length ? `<div class="rec">${R.map(r => `<button data-a="recette" data-id="${esc(r.id)}">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : '<div class="ph">🍲</div>'}<div><h3>${esc(r.titre)}</h3><small class="pet">${+r.min ? esc(r.min) + ' min' : ''}</small></div></button>`).join('')}</div>` : vide('Cherche un plat ou un ingrédient, puis touche la recette pour la garder ici.'));
  },
  sante() {
    const A = auj(), R = tous(x => x.rub === 'sante' && x.k === 'rdv').map(x => ({ x, d: x.rep ? occ(x, A, plusJ(A, 400))[0] || x.d : x.d })).sort((a, b) => a.d.localeCompare(b.d)), M = tous(x => x.k === 'medoc'), P = tous(x => x.k === 'patho'), pr = prises(A);
    const c = ({ x, d }) => carFiche(x, [x.spec, rel(d), x.lieu].filter(Boolean).map(esc).join(' · '), heure(x.t)), pas = R.filter(r => r.d < A).reverse().slice(0, 8);
    return `<p><button class="bt" data-a="ordoVue">📷 Photographier une ordonnance</button></p><h2>Prochains rendez-vous</h2>${R.filter(r => r.d >= A).map(c).join('') || vide('Aucun rendez-vous à venir.')}
      ${pr.length ? `<h2>À prendre aujourd'hui</h2>${pr.map(x => carPrise(x, A)).join('')}` : ''}
      <h2>Mes médicaments</h2>${M.filter(m => !m.arret).map(m => carFiche(m, esc([m.dose, (m.heures || []).map(heure).join(', ')].filter(Boolean).join(' · ')))).join('') || vide('Aucun médicament noté.')}
      <h2>Mes pathologies</h2>${P.map(p => `<button class="car" data-a="fiche" data-id="${esc(p.id)}"><span class="e">📋</span><span class="x"><h3>${esc(p.titre)}</h3><small>${[p.depuis && 'depuis ' + p.depuis, p.avec].filter(Boolean).map(esc).join(' · ')}</small></span></button>`).join('') || vide('Rien de noté.')}
      ${M.some(m => m.arret) ? `<h2>Traitements arrêtés</h2>${M.filter(m => m.arret).map(m => carFiche(m, esc(m.dose))).join('')}` : ''}${pas.length ? `<h2>Rendez-vous passés</h2>${pas.map(c).join('')}` : ''}`;
  },
  reunions() {
    const R = tous(x => x.k === 'reunion').sort((a, b) => (b.d || '9').localeCompare(a.d || '9')), A = auj();
    const c = x => { const t = tous(y => y.src === x.id), n = t.filter(y => !y.fait).length; return carFiche(x, [enTraitement[x.id] && '⏳ analyse en cours', x.cr && '📄 compte rendu', x.d && rel(x.d), x.avec, t.length && (n ? n + ' à faire' : 'tout est fait')].filter(Boolean).map(esc).join(' · ') + (x.notes ? '<br>' + esc(x.notes.slice(0, 90)) : ''), heure(x.t)); };
    const N = R.filter(x => x.no).sort((a, b) => (b.nd || '').localeCompare(a.nd || '')), v = R.filter(x => !x.no && (!x.d || x.d >= A)).reverse(), p = R.filter(x => x.d && x.d < A);
    const rec = '<p><button class="bt" data-a="recVue">🎙️ Enregistrer une réunion</button></p>', att = R.filter(x => jobs[x.id] && !x.cr && !enTraitement[x.id]);
    return rec + (att.length ? `<div class="bande"><span>${att.length > 1 ? att.length + ' enregistrements attendent' : 'Un enregistrement attend'} d'être analysé${att.length > 1 ? 's' : ''}.</span><button class="bt pt2" data-a="recTraite" data-id="${esc(att[0].id)}">Analyser</button></div>` : '') + (R.length ? (v.length ? `<h2>À venir</h2>${v.map(c).join('')}` : '') + (p.length ? `<h2>Passées</h2>${p.map(c).join('')}` : '') + (N.length ? `<h2>Mes pages Notion</h2>${N.map(c).join('')}` : '') : vide('Note ici tes réunions. Les choses à faire après iront toutes seules dans À faire.'));
  },
  travail() {
    const A = auj(), G = (S.sansGoogle ? [] : evs(A, plusJ(A, 30)).filter(e => e.g !== undefined)).slice(0, 25), T = tous(x => x.rub === 'travail' && x.k === 'tache' && !x.fait).sort(parDate);
    const R = tous(x => x.rub === 'travail' && x.k === 'rdv').map(x => ({ x, d: x.rep ? occ(x, A, plusJ(A, 400))[0] || x.d : x.d })).sort((a, b) => a.d.localeCompare(b.d));
    return `<h2>À venir</h2>${R.filter(r => r.d >= A).map(({ x, d }) => carFiche(x, [x.sous, rel(d), x.lieu].filter(Boolean).map(esc).join(' · '), heure(x.t))).join('') || vide('Aucune date de travail ou de formation.')}
      <h2>Tâches</h2>${T.map(x => carTache(x, 1)).join('') || vide('Aucune tâche.')}${G.length ? `<h2>Dans Google Agenda (30 jours)</h2>${G.map(e => `<p class="pet" style="margin:10px 0 -4px">${rel(e.d)}</p>${carEv(e)}`).join('')}` : ''}`;
  },
  quotidien() {
    const T = tous(x => x.rub === 'quotidien').sort(parDate);
    return ['Ménage', 'Démarches', 'Maison', 'Autre'].map(s => { const l = T.filter(x => (x.sous || 'Autre') === s && !x.fait); return l.length ? `<h2>${s}</h2>${l.map(x => carTache({ ...x, sous: '' }, 1)).join('')}` : ''; }).join('') || vide('Ajoute le ménage ou une démarche, et choisis si ça revient chaque semaine ou chaque mois.');
  },
  anniv() {
    const A = auj(), T = tous(x => x.k === 'anniv').map(x => ({ x, d: occ(x, A, plusJ(A, 366))[0] })).sort((a, b) => a.d.localeCompare(b.d));
    return T.map(({ x, d }) => { const n = ecart(A, d), c = lignes(x.cadeaux).length; return carFiche(x, [jolie(d, 1), !x.sansAn && (+d.slice(0, 4) - +x.d.slice(0, 4)) + ' ans', c && c + (c > 1 ? ' idées cadeaux' : ' idée cadeau')].filter(Boolean).join(' · '), n === 0 ? 'Aujourd\'hui !' : n === 1 ? 'Demain' : 'J-' + n); }).join('') || vide('Ajoute un anniversaire une seule fois, il reviendra tous les ans.');
  },
  sorties() {
    const A = auj(), T = tous(x => x.rub === 'sorties').sort((a, b) => (a.d || '9').localeCompare(b.d || '9')), r = { attente: '❓ à répondre', oui: '👍 j\'y vais', non: '👎 je n\'y vais pas' };
    const c = x => carFiche(x, [x.sous, x.d && rel(x.d), x.avec && 'avec ' + x.avec, r[x.reponse]].filter(Boolean).map(esc).join(' · '), heure(x.t)), p = T.filter(x => x.d && x.d < A).reverse();
    return (T.filter(x => !x.d || x.d >= A).map(c).join('') || vide('Aucune sortie prévue pour l\'instant.')) + (p.length ? `<h2>Passées</h2>${p.map(c).join('')}` : '');
  }
  ,documents: docsEcran
};
const vite = p => filtre === '+' ? '' : `<form class="vite" data-f="vite"><input name="v" placeholder="${p}" aria-label="${p}" autocomplete="off" enterkeyhint="done"><button class="bt">Ajouter</button></form>`;
function outilsListe() {
  const l = S.m[filtre]; if (!l) return '';
  return `<div class="rang" style="margin-bottom:10px"><button class="bt cl pt2" data-a="partager">👥 ${l.part ? 'Liste partagée' : 'Partager'}</button><button class="bt cl pt2" data-a="renommer">Renommer</button><button class="bt sup pt2" data-a="supListe">Supprimer la liste</button></div>`;
}
const connecte = () => !demo && S.conn;
function dessiner() {
  if (partage) return dessinerPartage();
  if (!demo && !S.conn && !S.local) return accueil();
  const act = document.activeElement, foc = act?.closest?.('.vite') && act.name === 'v', val = foc ? act.value : '', sc = $('.corps')?.scrollTop, meme = $('.page')?.dataset.v === vue, tl = $('.tabs')?.scrollLeft;
  const R = RUB[vue];
  document.querySelector('meta[name=theme-color]').content = R.c;
  $('#app').innerHTML = `<main class="page" data-v="${vue}" style="${coul(vue)}"><header class="tete"><h1>${R.i} ${R.n}</h1><button class="ico" data-a="chercher" aria-label="Rechercher">🔍</button><button class="ico" data-a="reglages" aria-label="Réglages">⚙️${connecte() ? `<i class="pt ${etat === 'ko' ? 'ko' : Object.keys(S.sale).length || etat === 'att' ? 'att' : 'ok'}"></i>` : ''}</button></header>
    <div class="corps"><div class="${vue === 'agenda' ? '' : 'etroit'}">${demo ? '<div class="bande"><span>Tu regardes des exemples inventés.</span><button class="bt pt2" data-a="finDemo">Quitter les exemples</button></div>' : ''}${V[vue]()}</div></div></main>
    <nav class="tabs" aria-label="Rubriques">${Object.entries(RUB).map(([k, r]) => `<button class="tab" style="${coul(k)}" data-a="vue" data-v="${k}" ${k === vue ? 'aria-current="page"' : ''}><b>${r.i}</b>${r.n}</button>`).join('')}</nav>
    <button class="plus" style="${coul(vue)}" data-a="ajouter">+ Ajouter</button>`;
  if (meme) $('.corps').scrollTop = sc;
  $('.tabs').scrollLeft = tl || 0;
  if (!meme) $('.tab[aria-current]').scrollIntoView({ inline: 'center', block: 'nearest' });
  if (foc && $('.vite input')) { $('.vite input').value = val; $('.vite input').focus(); }
}
function accueil() {
  $('#app').innerHTML = `<div class="acc"><div class="bandes">${Object.entries(RUB).map(([k, r]) => `<i style="${coul(k)}">${r.i}</i>`).join('')}</div><h1>Nany Bullet</h1><p>Tout ton quotidien dans un seul carnet : agenda, courses, recettes, santé, anniversaires.</p>
    <button class="bt" data-a="demo">Découvrir avec des exemples</button><button class="bt cl" data-a="local">Commencer sur cet appareil</button>
    <p class="pet">Pour avoir les mêmes données sur le téléphone et l'ordinateur, ainsi que les rappels, ouvre ton lien de connexion personnel.</p></div>`;
}

/* ---------- Synchronisation ---------- */
const DEV = location.hostname === 'localhost';
const adresse = id => DEV ? '/exec' : `https://script.google.com/macros/s/${id}/exec`;
async function appel(id, q) {
  const r = await fetch(adresse(id), { method: 'POST', body: JSON.stringify(q), headers: { 'Content-Type': 'text/plain' } });
  const j = await r.json(); if (!j.ok) throw new Error(j.err || 'erreur'); return j;
}
let tmS, enCours = false, encore = false;
const planifier = (ms = 1500) => { if (!connecte()) return; clearTimeout(tmS); tmS = setTimeout(() => sync(), ms); };
async function sync(force) {
  if (!connecte() || enCours) { encore = true; return; }
  enCours = true; etat = 'att';
  const ids = Object.keys(S.sale).slice(0, 150), env = ids.map(i => S.m[i]).filter(Boolean), maj = Object.fromEntries(env.map(x => [x.id, x.maj])), moi = S;
  try {
    const r = await appel(S.conn.id, { a: 'sync', cle: S.conn.cle, depuis: S.rev, items: env, force: !!force, google: !!S.google0 });
    if (moi !== S) return;
    ids.forEach(i => { if (!S.m[i] || S.m[i].maj === maj[i]) delete S.sale[i]; });
    r.items.forEach(n => { const l = S.m[n.id]; if (l && l.maj >= n.maj) return; delete S.sale[n.id]; if (n.recalc && !n.sup) sauver(n, true); else S.m[n.id] = n; });
    S.rev = r.rev; if (r.google) { S.google = r.google; S.google0 = 1; }
    S.der = Date.now(); S.errs = r.errs || []; if (r.liens) S.liens = r.liens; etat = 'ok'; garder();
    if (r.reste || Object.keys(S.sale).length) encore = true;
  } catch (e) { etat = 'ko'; S.err = e.message === 'cle' ? 'Lien de connexion refusé. Rouvre ton lien personnel.' : navigator.onLine ? 'Synchronisation impossible pour le moment (' + e.message + ').' : 'Pas d\'internet. Tout est gardé et partira au retour du réseau.'; encore = false; }
  finally { enCours = false; }
  if (!$('#dlg').open) dessiner(); else rafEtat();
  if (encore) { encore = false; planifier(800); }
}
const txtEtat = () => !connecte() ? 'Cet appareil n\'est pas connecté : les données restent ici, sans rappels sur le téléphone.' : etat === 'ko' ? S.err : etat === 'att' ? 'Synchronisation en cours…' : 'Synchronisé ' + (S.der ? 'à ' + new Date(S.der).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '') + (S.errs?.length ? '\nÀ vérifier : ' + S.errs.join(' ; ') : '');
const rafEtat = () => { const e = $('#etat'); if (e) e.textContent = txtEtat(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) { jour = jour < auj() && vue !== 'agenda' ? auj() : jour; partage ? chargerPartage() : planifier(100); } });
window.addEventListener('online', () => planifier(100));
setInterval(() => { if (document.hidden) return; partage ? chargerPartage() : planifier(0); }, 60000);
window.addEventListener('storage', e => { if (e.key === cleS() && !enCours) { S = lire(); dessiner(); } });

/* ---------- Réglages, import ---------- */
function reglages() {
  fenetre('agenda', 'Réglages', `<h2 style="margin-top:0">Synchronisation</h2><p id="etat" style="white-space:pre-line">${esc(txtEtat())}</p>
    ${connecte() ? `<div class="rang"><button class="bt pt2" data-a="forcer">Synchroniser maintenant</button><button class="bt cl pt2" data-a="mail">M'envoyer mon lien par mail</button></div><p class="pet">Le lien sert à ajouter ton téléphone ou ton ordinateur. Il est personnel.</p>
    <div class="opt"><label><input type="checkbox" data-ck="google" ${S.sansGoogle ? '' : 'checked'}>Montrer mes autres rendez-vous Google</label></div>` : ''}
    ${connecte() ? `<h2>Mes autres applis</h2>${Object.entries(SVC).map(([k, v]) => `<div class="car"><span class="x"><h3>${v.n}</h3><small>${S.liens?.[k] ? 'Connecté' : v.d}</small></span><button class="bt pt2 ${S.liens?.[k] ? 'cl' : ''}" data-a="${S.liens?.[k] ? 'delier' : 'lierVue'}" data-v="${k}">${S.liens?.[k] ? 'Déconnecter' : 'Connecter'}</button></div>`).join('')}` : ''}
    <h2>Récupérer mes données</h2><div class="rang"><button class="bt cl pt2" data-a="importer">Importer depuis une autre appli</button><button class="bt cl pt2" data-a="capVue">📷 Depuis des captures d'écran</button></div>${connecte() && S.der && !moteurOk() ? '<h2>Mise à jour</h2>' + majBande('Une mise à jour du moteur est disponible : elle ajoute tes documents Google et l\'enregistrement dans ton Drive.') : ''}
    <h2>Sauvegarde</h2><div class="rang"><button class="bt cl pt2" data-a="exporter">Télécharger une sauvegarde</button></div>
    ${connecte() ? '<h2>Cet appareil</h2><div class="rang"><button class="bt sup pt2" data-a="deconnecter">Déconnecter et effacer cet appareil</button></div>' : ''}<p class="pet">Nany Bullet, version 5</p>`);
}
const SVC = {
  gemini: { n: 'Gemini', d: 'Réunions, ordonnances et idées de recettes', u: 'https://aistudio.google.com/apikey', b: 'Ouvrir Google AI Studio', e: ['Ouvre Google AI Studio avec le bouton ci-dessous, avec ton compte Gmail.', 'Accepte les conditions si on te le demande.', 'Clique sur « Créer une clé API » (Create API key), puis copie-la.', 'Reviens ici et colle-la. N\'ajoute pas de carte bancaire : la version gratuite suffit pour commencer.'] },
  todoist: { n: 'Todoist', d: 'Tes tâches, dans les deux sens', u: 'https://app.todoist.com/app/settings/integrations/developer', b: 'Ouvrir Todoist', e: ['Ouvre Todoist avec le bouton ci-dessous, sur l\'ordinateur de préférence.', 'Va dans Paramètres, puis Intégrations, puis l\'onglet Développeur.', 'Clique sur « Copier le token API » (Copy API token).', 'Reviens ici et colle-le.'] },
  notion: { n: 'Notion', d: 'Tes pages, à lire dans Réunions', u: 'https://www.notion.so/developers/tokens', b: 'Ouvrir Notion', e: ['Ouvre Notion avec le bouton ci-dessous.', 'Clique sur « New token », écris Nany Bullet et coche « Notion API ».', 'Choisis la durée la plus longue. Sans choix, la clé dure un an.', 'Clique sur « Create token », copie la clé et colle-la ici.'] }
};
function lierVue(k) {
  const v = SVC[k];
  fenetre('agenda', 'Connecter ' + v.n, `<ol>${v.e.map(x => `<li style="margin-bottom:8px">${x}</li>`).join('')}</ol><p><a class="bt cl" data-a="lien" target="_blank" rel="noopener" href="${v.u}">${v.b}</a></p>
    <form data-f="lier" data-id="${k}"><div class="ch"><label for="jt">Clé ${v.n}</label><input id="jt" name="v" type="password" autocomplete="off" spellcheck="false"></div><button class="bt">Connecter</button></form>
    <p class="pet">Cette clé ouvre ton compte ${v.n} : ne l'envoie à personne. Elle est rangée dans ton compte Google.</p>`);
}
function importer() {
  fenetre('agenda', 'Importer', `<div class="ch"><label for="ou">Ranger dans</label><select id="ou"><option value="todo:tache">À faire</option><option value="courses:course">Courses</option><option value="quotidien:tache">Quotidien</option><option value="travail:tache">Travail</option></select></div>
    <div class="ch"><label for="col">Coller une liste (une ligne par élément)</label><textarea id="col" style="min-height:130px"></textarea></div>
    <div class="ch"><label for="fic">Ou choisir un fichier</label><input id="fic" type="file" multiple accept=".csv,.txt,.md,.ics,.vcf,.json"></div>
    <p class="pet">Todoist et Notion se connectent directement dans Réglages. Sinon : fichier CSV. Notes Notion : Markdown (.md), elles vont dans Réunions. Agendas : .ics. Contacts avec anniversaires : .vcf. Sauvegarde Nany Bullet : .json. Google Agenda et Google Tasks arrivent tout seuls.</p>`,
    '<button class="bt" data-a="lireImport">Continuer</button>');
}
function csv(t) {
  const sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',', L = []; let l = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
    else if (x === '"') q = true; else if (x === sep) { l.push(c); c = ''; } else if (x === '\n') { l.push(c); L.push(l); l = []; c = ''; } else if (x !== '\r') c += x; }
  if (c || l.length) { l.push(c); L.push(l); } return L.filter(x => x.some(Boolean));
}
function dateIcs(v) {
  const m = v.match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?/); if (!m) return {};
  if (m[7]) { const d = new Date(Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5])); return { d: ymd(d), t: z(d.getHours()) + ':' + z(d.getMinutes()) }; }
  return { d: `${m[1]}-${m[2]}-${m[3]}`, t: m[4] ? m[4] + ':' + m[5] : '' };
}
function analyser(nom, t, ou) {
  t = t.replace(/^\ufeff/, ''); const [rub, k] = ou.split(':'), ext = nom.split('.').pop().toLowerCase(), item = o => ({ id: uid(), rub, k, ...o });
  if (ext === 'json') { const j = JSON.parse(t); return Object.values(j.m || {}).filter(x => x && typeof x.id === 'string' && x.k && x.rub in RUB && !x.sup); }
  if (ext === 'md') { const l = t.split('\n'), i = l.findIndex(x => /^# /.test(x)); return [{ id: uid(), rub: 'reunions', k: 'reunion', titre: i < 0 ? nom.replace(/( [0-9a-f]{32})?\.md$/i, '') : l[i].slice(2).trim(), notes: l.filter((_, n) => n !== i).join('\n').trim() }]; }
  const fini = o => k === 'course' ? { ...o, ...article(o.titre) } : o;
  const de = s => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1').trim();
  if (ext === 'ics') return t.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).map(b => {
    const g = n => { const m = b.match(new RegExp('^' + n + '(?:;[^:\\n]*)?:(.*)$', 'm')); return m ? de(m[1]) : ''; }, a = dateIcs(g('DTSTART')), f = dateIcs(g('DTEND')), r = g('RRULE');
    const rep = /INTERVAL=(?!1\b)/.test(r) ? (/WEEKLY.*INTERVAL=2\b|INTERVAL=2\b.*WEEKLY/.test(r) ? '2week' : '') : /UNTIL|COUNT/.test(r) ? '' : { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' }[(r.match(/FREQ=(\w+)/) || [])[1]] || '';
    return { id: uid(), rub: 'travail', k: 'rdv', titre: g('SUMMARY'), ...a, fin: a.t && f.d === a.d ? f.t : '', lieu: g('LOCATION'), notes: g('DESCRIPTION'), rep, rappels: [] };
  }).filter(x => x.titre && x.d);
  if (ext === 'vcf') return t.replace(/\r?\n[ \t]/g, '').split('BEGIN:VCARD').slice(1).map(b => {
    const n = (b.match(/^FN[^:\n]*:(.*)$/m) || [])[1], a = (b.match(/^BDAY[^:\n]*:(.*)$/m) || [])[1], m = a && a.match(/^(\d{4}|--)-?(\d\d)-?(\d\d)/);
    return m && n && { id: uid(), rub: 'anniv', k: 'anniv', titre: de(n), d: (m[1] === '--' ? '2000' : m[1]) + '-' + m[2] + '-' + m[3], sansAn: m[1] === '--' || m[1] === '1604', rappels: [-540, 9540] };
  }).filter(Boolean);
  if (ext === 'csv') {
    const L = csv(t), H = L.shift().map(norm), col = (...n) => H.findIndex(h => n.some(x => h === x)); let c = col('content', 'name', 'nom', 'titre', 'title', 'task', 'tache'); if (c < 0) c = 0;
    const ty = col('type'), da = col('date', 'due', 'due date', 'echeance'), no = col('description', 'notes', 'note'), st = col('status', 'statut', 'fait', 'done');
    return L.filter(l => l[c] && (ty < 0 || H[c] !== 'content' || norm(l[ty]) === 'task')).map(l => { const d = (l[da] || '').match(/\d{4}-\d\d-\d\d/);
      return fini(item({ titre: l[c].trim(), d: d ? d[0] : '', notes: l[no] || '', fait: /^(yes|oui|done|termine|fait|true)$/.test(norm(l[st])) })); });
  }
  return lignes(t).map(x => { const f = /^[-*]?\s*\[x\]/i.test(x); return x = x.replace(/^[-*•]?\s*(\[[ x]?\])?\s*/i, ''), x && fini(item({ titre: x, fait: f })); }).filter(Boolean);
}
let aImporter = [];

/* ---------- Actions ---------- */
function ajouterMenu() {
  if (vue === 'documents') return docNouveau();
  const dv = { agenda: Object.keys(FORM), sante: ['sante:rdv', 'sante:medoc', 'sante:patho'], travail: ['travail:rdv', 'travail:tache'], reunions: ['reunions:reunion'], todo: ['todo:tache'], courses: ['courses:course'], recettes: ['recettes:recette'], quotidien: ['quotidien:tache'], anniv: ['anniv:anniv'], sorties: ['sorties:rdv'] }[vue];
  if (dv.length === 1) return nouveau(dv[0]);
  fenetre(vue, 'Que veux-tu ajouter ?', `<div class="grille">${dv.map(k => `<button style="${coul(k.split(':')[0])}" data-a="nouveau" data-v="${k}"><b>${FORM[k].i}</b>${FORM[k].n}</button>`).join('')}</div>`);
}
function nouveau(k) {
  const x = {}; if (vue === 'agenda' && !/course|recette|patho|medoc|anniv/.test(k)) x.d = jour;
  if (/^(todo|courses):/.test(k) && S.m[filtre] && vue === k.split(':')[0]) x.liste = filtre;
  formulaire(k, x, true);
}
function nomListe(it) {
  fenetre(vue, it ? 'Renommer la liste' : 'Nouvelle liste', `<form data-f="liste" data-id="${esc(it?.id)}"><div class="ch"><label for="nl">Nom de la liste</label><input id="nl" name="v" value="${esc(it?.titre)}" autocomplete="off"></div><button class="bt">Enregistrer</button></form>`);
  $('#nl').focus();
}
function choixRepas(d, m, id) {
  const r = S.m[id]; if (r) { d = r.d; m = r.moment; }
  fenetre('recettes', `${jolie(d)}, ${m.toLowerCase()}`, `<form class="vite" data-f="repas" data-d="${d}" data-m="${m}" data-id="${esc(id)}"><input name="v" placeholder="Écrire un plat" aria-label="Plat" value="${esc(r && !r.rec ? r.titre : '')}"><button class="bt">OK</button></form>
    ${tous(x => x.k === 'recette').map(x => `<button class="car" data-a="metRepas" data-d="${d}" data-v="${m}" data-id="${esc(id)}" data-r="${esc(x.id)}"><span class="e">🍲</span><span class="x"><h3>${esc(x.titre)}</h3></span></button>`).join('')}`,
    r ? `${r.rec && S.m[r.rec] ? `<button class="bt" data-a="recette" data-id="${esc(r.rec)}">Voir la recette</button>` : ''}<button class="bt sup" data-a="suppr" data-id="${esc(id)}">Retirer ce repas</button>` : '');
}
const lienMarmiton = q => 'https://www.marmiton.org/recettes/recherche.aspx?aqt=' + encodeURIComponent(q);
async function importRecette(u) {
  u = u.replace(/^http:/, 'https:'); const net = x => (x || '').split(/[?#]/)[0], deja = tous(x => x.k === 'recette' && net(x.url) === net(u))[0];
  if (deja) return ficheRecette(deja.id);
  if (!connecte()) return toast('L\'import de recettes marche une fois l\'appli connectée à Google.');
  fenetre('recettes', 'Recette', '<p>Lecture de la recette…</p>');
  try { const { r } = await appel(S.conn.id, { a: 'recette', cle: S.conn.cle, url: u }); const id = uid(); sauver({ id, k: 'recette', rub: 'recettes', ...r, ingr: r.ingr.join('\n'), etapes: r.etapes.join('\n') }); ficheRecette(id); toast('Recette gardée dans Mes recettes'); }
  catch (x) { fermer(); toast('Recette illisible. Tu peux la recopier avec + Ajouter.'); }
}
async function chercheMarmiton(q) {
  const pied = `<a class="bt cl" target="_blank" rel="noopener" href="${esc(lienMarmiton(q))}">Voir sur Marmiton</a>`, t = 'Marmiton : ' + q;
  if (!connecte()) return fenetre('recettes', t, '<p>La recherche dans l\'appli marche une fois connectée à Google. En attendant, ouvre les résultats sur Marmiton.</p>', pied);
  fenetre('recettes', t, '<p>Recherche…</p>', pied);
  try {
    const { l } = await appel(S.conn.id, { a: 'marmiton', cle: S.conn.cle, q });
    fenetre('recettes', t, l.length ? `<p class="pet">Touche une recette pour la garder dans Nany Bullet.</p><div class="rec">${l.map(r => `<button data-a="prendre" data-v="${esc(r.url)}">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : '<div class="ph">🍲</div>'}<div><h3>${esc(r.titre)}</h3></div></button>`).join('')}</div>` : vide('Aucune recette trouvée. Essaie avec un seul mot.'), pied);
  } catch (e) { fenetre('recettes', t, '<p>La recherche n\'a pas marché. Tu peux ouvrir les résultats sur Marmiton.</p>', pied); }
}
const metRepas = (d, m, id, titre, rec) => { sauver({ ...(S.m[id] || { id: uid(), k: 'repas', rub: 'recettes' }), d, moment: m, titre, rec }); fermer(); };
function versCourses(L) {
  let n = 0;
  L.forEach(t => {
    const a = article(t), m = tous(x => x.k === 'course' && !x.fait && !x.liste && memeNom(x.titre) === memeNom(a.titre));
    if (m.length && !a.qte) return;
    n++;
    for (const x of m) { const s = nombre(x.qte) ? additionne(x, a) : { qte: a.qte, unite: a.unite }; if (s) return sauver({ ...S.m[x.id], ...s }, true); }
    sauver({ id: uid(), k: 'course', rub: 'courses', ...a, liste: '' }, true);
  });
  garder(); dessiner(); planifier(); toast(n ? n + (n > 1 ? ' ingrédients ajoutés' : ' ingrédient ajouté') + ' aux courses, quantités additionnées' : 'Tout était déjà dans les courses');
}
async function copier(t) { try { await navigator.clipboard.writeText(t); toast('Lien copié'); } catch (e) { toast('Copie impossible, sélectionne le lien.'); } }

const A = {
  ...ARec, ...AOrdo, ...AFrigo, ...ADocs,
  vue: e => { vue = e.v; filtre = ''; dessiner(); }, fermer, annuler: () => { const f = annule; annule = null; $('#toast').innerHTML = ''; f && f(); },
  jour: e => { jour = e.v; mois = jour.slice(0, 7); dessiner(); }, mois: e => { const [y, m] = mois.split('-').map(Number), d = new Date(y, m - 1 + +e.v, 1, 12); mois = ymd(d).slice(0, 7); jour = mois === auj().slice(0, 7) ? auj() : ymd(d); dessiner(); },
  sem: e => { jour = plusJ(jour, +e.v); mois = jour.slice(0, 7); dessiner(); }, sous: e => { sous = e.v; dessiner(); },
  filtre: e => { if (e.v === '+') return nomListe(); filtre = e.v; dessiner(); },
  ajouter: ajouterMenu, nouveau: e => nouveau(e.v), enregistrer, fiche: e => fiche(e.id), recette: e => ficheRecette(e.id),
  prendre: e => importRecette(e.v), gfiche: e => { const g = S.google[e.n]; fenetre('agenda', g.s, `<div class="inf"><b>Quand</b>${jolie(g.d, 1)}${g.t ? ', ' + heure(g.t) + ' à ' + heure(g.fin) : g.df > g.d ? ' au ' + jolie(g.df, 1) : ''}</div>${g.l ? `<div class="inf"><b>Lieu</b>${esc(g.l)}</div>` : ''}<div class="inf"><b>Agenda</b>${esc(g.c)}</div>`, /^https:\/\//.test(g.u || '') ? `<a class="bt" target="_blank" rel="noopener" href="${esc(g.u)}">Modifier dans Google Agenda</a>` : ''); },
  modif: e => { const it = S.m[e.id]; formulaire(it.rub + ':' + it.k, it); }, suppr: e => { fermer(); supprimer(e.id); },
  coche: e => { const it = S.m[e.id], av = { fait: it.fait, faits: it.faits };
    if (e.d) { const f = it.faits || []; change(e.id, { faits: f.includes(e.d) ? f.filter(x => x !== e.d) : [...f, e.d].slice(-60) }); } else change(e.id, { fait: !it.fait });
    if ($('#dlg').open) { const s = it.src; s && fiche(s); } if (it.k !== 'course' && !av.fait) toast('Bravo, c\'est fait !', () => change(e.id, av)); },
  pris: e => { const p = { ...(S.m[e.id].pris || {}) }, l = p[e.d] || []; p[e.d] = l.includes(e.v) ? l.filter(x => x !== e.v) : [...l, e.v]; Object.keys(p).sort().slice(0, -30).forEach(k => delete p[k]); change(e.id, { pris: p }); },
  arret: e => { change(e.id, { arret: !S.m[e.id].arret }); fermer(); },
  snooze: e => { const n = new Date(); let s; if (e.v === 'h') { n.setHours(n.getHours() + 1); s = ymd(n) + 'T' + z(n.getHours()) + ':' + z(n.getMinutes()); } else s = e.v === 's' ? auj() + 'T19:00' : plusJ(auj(), e.v === 'd' ? 1 : 7) + 'T09:00';
    change(e.id, { snooze: s }); fermer(); toast(connecte() ? 'Rappel repoussé : ' + rel(s.slice(0, 10)) + ' à ' + heure(s.slice(11)) : 'Noté. Les rappels sonnent une fois l\'appli connectée à Google.'); },
  decale: e => { const it = S.m[e.id]; change(e.id, { d: plusJ(it.d < auj() && it.k === 'tache' ? auj() : it.d, +e.v), snooze: '' }); fermer(); toast('Déplacé'); },
  plusHeure: (e, b) => b.insertAdjacentHTML('beforebegin', hInput('')),
  vider: () => { const l = tous(x => x.k === 'course' && x.fait && (x.liste || '') === filtre), c = l.map(x => ({ ...x })); l.forEach(x => sauver({ id: x.id, k: x.k, rub: x.rub, sup: true, maj: x.maj }, true)); garder(); dessiner(); planifier(); toast('Panier vidé', () => { c.forEach(x => sauver({ ...x, maj: S.m[x.id].maj }, true)); garder(); dessiner(); planifier(); }); },
  versCourses: () => { const l = [...document.querySelectorAll('#dlg [name=ing]:checked')].map(x => x.value); fermer(); versCourses(l); },
  semCourses: e => versCourses(tous(x => x.k === 'repas' && x.d >= e.d && x.d <= plusJ(e.d, 6) && x.rec && S.m[x.rec] && !S.m[x.rec].sup).flatMap(x => lignes(S.m[x.rec].ingr))),
  repas: e => choixRepas(e.d, e.v, e.id || ''), metRepas: e => metRepas(e.d, e.v, e.id, S.m[e.r].titre, e.r),
  renommer: () => nomListe(S.m[filtre]), supListe: () => { const f = filtre; filtre = ''; supprimer(f); },
  partager: () => {
    if (!connecte()) return toast('Le partage marche une fois l\'appli connectée à Google.');
    let l = S.m[filtre]; if (!l.part) { change(l.id, { part: uid() + uid() }); l = S.m[l.id]; sync(); }
    const u = location.origin + location.pathname + '#p=' + S.conn.id + '.' + l.part;
    fenetre(l.rub, 'Partager « ' + l.titre + ' »', `<p>Envoie ce lien à la personne de ton choix. Elle pourra voir, cocher et ajouter dans <b>cette liste seulement</b>, sans compte ni installation.</p><div class="ch"><input readonly value="${esc(u)}" aria-label="Lien de partage"></div>`,
      `${navigator.share ? `<button class="bt" data-a="envoyer" data-v="${esc(u)}">Envoyer</button>` : ''}<button class="bt ${navigator.share ? 'cl' : ''}" data-a="copier" data-v="${esc(u)}">Copier le lien</button><button class="bt sup" data-a="finPartage">Arrêter le partage</button>`);
  },
  envoyer: e => navigator.share({ title: 'Nany Bullet', text: 'Notre liste partagée', url: e.v }).catch(() => {}), copier: e => copier(e.v), finPartage: () => { change(filtre, { part: '' }); fermer(); toast('Partage arrêté : le lien ne marche plus.'); },
  chercher: () => { fenetre(vue, 'Rechercher', '<input id="q" type="search" placeholder="Un mot, un nom, un lieu…" aria-label="Rechercher"><div id="res"></div>'); $('#q').focus(); },
  reglages, importer, lien: () => {}, lierVue: e => lierVue(e.v),
  delier: async e => { try { S.liens = (await appel(S.conn.id, { a: 'lier', cle: S.conn.cle, svc: e.v, jeton: '' })).liens; garder(); reglages(); toast('Déconnecté. Ce qui est déjà là reste dans Nany Bullet.'); } catch (x) { toast('Impossible pour le moment.'); } },
  forcer: () => { sync(true); rafEtat(); }, mail: async () => { toast('Envoi…'); try { await appel(S.conn.id, { a: 'mail', cle: S.conn.cle }); toast('Mail envoyé, regarde ta boîte Gmail.'); } catch (e) { toast('Le mail n\'est pas parti.'); } },
  exporter: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ m: S.m })], { type: 'application/json' })); a.download = 'nany-bullet-' + auj() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
  lireImport: async () => {
    const ou = $('#ou').value; aImporter = analyser('liste.txt', $('#col').value, ou); const pb = [];
    for (const f of $('#fic').files) try { aImporter.push(...analyser(f.name, await f.text(), ou)); } catch (e) { pb.push(f.name); }
    const tot = aImporter.length; aImporter = aImporter.filter(x => S.m[x.id] || !/^(rdv|anniv)$/.test(x.k) || !dejaLa(x)); const la = tot - aImporter.length;
    if (la && !aImporter.length) return toast('Tout est déjà dans ton agenda.');
    if (!aImporter.length) return toast(pb.length ? 'Fichier illisible : ' + pb.join(', ') : 'Rien à importer.');
    fenetre('agenda', aImporter.length + (aImporter.length > 1 ? ' éléments trouvés' : ' élément trouvé'), (pb.length ? `<p class="retard">Illisible : ${esc(pb.join(', '))}</p>` : '') + (la ? `<p class="pet">${la} déjà dans ton agenda, laissés de côté.</p>` : '') + `<ul>${aImporter.slice(0, 40).map(x => `<li>${esc(x.titre)}${x.d ? ' <small class="pet" style="display:inline">' + esc(x.d) + '</small>' : ''}</li>`).join('')}</ul>${aImporter.length > 40 ? `<p>et ${aImporter.length - 40} autres</p>` : ''}`, '<button class="bt" data-a="okImport">Importer</button><button class="bt cl" data-a="importer">Retour</button>');
  },
  okImport: () => { const n = aImporter.length; aImporter.forEach(x => sauver({ ...x, maj: Math.max(x.maj || 0, S.m[x.id]?.maj || 0) }, true)); aImporter = []; garder(); fermer(); dessiner(); planifier(); toast(n + ' éléments importés'); },
  demo: () => { demo = true; localStorage.nbDemo = '1'; localStorage.removeItem('nbDemoData'); S = lire(); exemples(); vue = 'agenda'; dessiner(); },
  finDemo: () => { demo = false; localStorage.removeItem('nbDemo'); localStorage.removeItem('nbDemoData'); S = lire(); vue = 'agenda'; dessiner(); },
  local: () => { S.local = 1; garder(); dessiner(); navigator.storage?.persist?.(); },
  deconnecter: () => { if (Object.keys(S.sale).length) return toast('Attends la fin de la synchronisation avant de déconnecter.'); S = { m: {}, sale: {}, rev: 0, google: [], conn: null }; garder(); fermer(); dessiner(); },
  connecter: e => { const [id, cle] = e.v.split('.'); if (demo) { demo = false; localStorage.removeItem('nbDemo'); localStorage.removeItem('nbDemoData'); S = lire(); }
    S.conn = { id, cle }; S.rev = 0; S.google0 = 0; Object.keys(S.m).forEach(i => { S.sale[i] = 1; }); garder(); fermer(); dessiner(); sync(true); toast('Connexion en cours…'); navigator.storage?.persist?.(); },
  pcoche: e => majPartage({ id: e.id, fait: !partage.items.find(x => x.id === e.id).fait })
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { if (b.tagName === 'A') return; e.preventDefault(); A[b.dataset.a](b.dataset, b); } else if (e.target.id === 'dlg' && !$('#fm')) fermer(); });
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, v = f.elements.v?.value.trim(); if (f.id === 'fm') return enregistrer(); if (!v) return;
  const t = f.dataset.f;
  if (t === 'vite') { f.elements.v.value = ''; const l = S.m[filtre] ? filtre : ''; sauver(vue === 'courses' ? { id: uid(), k: 'course', rub: 'courses', ...article(v), liste: l } : { id: uid(), k: 'tache', rub: 'todo', titre: v, liste: l }); $('.vite input')?.focus(); }
  if (t === 'liste') { const id = f.dataset.id || uid(); fermer(); filtre = id; sauver({ ...(S.m[id] || { id, k: 'liste', rub: vue }), titre: v }); }
  if (t === 'repas') metRepas(f.dataset.d, f.dataset.m, f.dataset.id, v, '');
  if (t === 'partage') { f.elements.v.value = ''; majPartage({ id: uid(), ...(partage.rub === 'courses' ? article(v) : { titre: v }), fait: false }); }
  if (t === 'docCree') return docCree(f, v);
  if (t === 'docs') { docs.q = v; docs.l = null; docs.le = 0; dessiner(); return docsLire(true); }
  if (t === 'frigo') return frigoPlus(v);
  if (t === 'rec') return recDemarre(f);
  if (t === 'recNom') return renommer(f.dataset.id, f.dataset.v, v);
  if (t === 'lier') {
    const b = f.querySelector('button'), k = f.dataset.id; b.disabled = true; b.textContent = 'Vérification…';
    try { S.liens = (await appel(S.conn.id, { a: 'lier', cle: S.conn.cle, svc: k, jeton: v })).liens; garder(); fermer(); toast(SVC[k].n + ' est connecté, tout arrive.'); sync(true); }
    catch (x) { b.disabled = false; b.textContent = 'Connecter'; toast(/clé/.test(x.message) ? 'Clé refusée. Copie-la de nouveau en entier.' : 'Connexion impossible pour le moment.'); }
    return;
  }
  if (t === 'recette') {
    const u = v.match(/https?:\/\/\S+/); u ? importRecette(u[0]) : chercheMarmiton(v);
  }
});
document.addEventListener('change', e => {
  const x = e.target, d = x.dataset;
  if (d.ck === 'google') { S.sansGoogle = !x.checked; garder(); dessiner(); }
  else if (d.ck) { const it = S.m[d.id], v = lignes(it[d.ck])[d.n], l = (it[d.ck + 'Ok'] || []).filter(y => y !== v); change(d.id, { [d.ck + 'Ok']: x.checked ? [...l, v] : l }); }
  else if (x.name === 't' && $('#raps')) { const av = courant.avecT; courant.avecT = !!x.value; if ((av ?? !!courant.it.t) !== !!x.value) $('#raps').innerHTML = rapHtml(x.value, x.value ? [1440, 60] : [-540]); }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'q') return; const q = norm(e.target.value);
  $('#res').innerHTML = q.length < 2 ? '' : tous(x => x.k !== 'liste' && norm([x.titre, x.notes, x.lieu, x.avec, x.spec, x.ingr, x.cadeaux, x.trans, x.cr && JSON.stringify(x.cr)].join(' ')).includes(q)).slice(0, 40).map(x => `<button class="car" style="${coul(x.rub)}" data-a="${x.k === 'recette' ? 'recette' : x.k === 'course' ? 'modif' : x.k === 'repas' ? 'repas' : 'fiche'}" data-id="${esc(x.id)}"><span class="e">${icoDe(x)}</span><span class="x"><h3>${esc(x.titre)}</h3><small>${RUB[x.rub].n}${x.d && x.k !== 'medoc' ? ' · ' + rel(x.d) : ''}</small></span></button>`).join('') || vide('Rien trouvé.');
});

/* ---------- Liste partagée, ouverte par une autre personne ---------- */
let partage = null;
async function chargerPartage() { try { Object.assign(partage, await appel(partage.id, { a: 'p_lire', tok: partage.tok }), { pb: '' }); } catch (e) { partage.pb = e.message === 'partage' ? 'Cette liste n\'est plus partagée.' : 'Connexion impossible pour le moment.'; } dessinerPartage(); }
async function majPartage(x) {
  const l = partage.items.find(y => y.id === x.id); l ? Object.assign(l, x) : partage.items.push(x); dessinerPartage();
  try { Object.assign(partage, await appel(partage.id, { a: 'p_maj', tok: partage.tok, item: x }), { pb: '' }); } catch (e) { partage.pb = 'La modification n\'est pas partie. Réessaie.'; } dessinerPartage();
}
function dessinerPartage() {
  const p = partage, foc = document.activeElement?.name === 'v' ? document.activeElement.value : null, r = RUB[p.rub] || RUB.courses, c = x => `<div class="car ${x.fait ? 'fait' : ''}"><button class="ck" role="checkbox" aria-checked="${!!x.fait}" aria-label="${esc(x.titre)}" data-a="pcoche" data-id="${esc(x.id)}">${x.fait ? '✓' : ''}</button><div class="x"><h3>${esc(x.titre)}</h3></div>${qteTxt(x) ? `<span class="qte">${esc(qteTxt(x))}</span>` : ''}</div>`;
  $('#app').innerHTML = `<main class="page" style="${coul(p.rub || 'courses')}"><header class="tete"><h1>${r.i} ${esc(p.titre || 'Liste partagée')}</h1></header><div class="corps"><div class="etroit">${p.pb ? `<div class="bande">${esc(p.pb)}</div>` : ''}${p.titre ? `<form class="vite" data-f="partage"><input name="v" placeholder="Ajouter" aria-label="Ajouter" autocomplete="off"><button class="bt">Ajouter</button></form>${p.items.filter(x => !x.fait).map(c).join('')}${p.items.some(x => x.fait) ? `<h2>Fait</h2>${p.items.filter(x => x.fait).map(c).join('')}` : ''}` : p.pb ? '' : 'Chargement…'}</div></div></main>`;
  if (foc !== null && $('.vite input')) { $('.vite input').value = foc; $('.vite input').focus(); }
}

/* ---------- Exemples ---------- */
function exemples() {
  const a = auj(), j = n => plusJ(a, n), m = (rub, k, o) => { const id = uid(); sauver({ id, rub, k, ...o }, true); return id; };
  m('sante', 'rdv', { titre: 'Dr Exemple', spec: 'Médecin généraliste', d: j(2), t: '10:30', lieu: '1 place de la Mairie', apporter: 'Carte Vitale\nOrdonnance', rappels: [1440, 60] });
  m('sante', 'medoc', { titre: 'Vitamine D', dose: '1 gélule', heures: ['08:00'], rappel: true, d: a }); m('sante', 'patho', { titre: 'Allergie au pollen', depuis: '2015' });
  const r = m('reunions', 'reunion', { titre: 'Réunion de parents', d: j(-2), t: '18:00', notes: 'Sortie prévue au printemps.\nBesoin de deux accompagnateurs.' }); m('todo', 'tache', { titre: 'Répondre pour la sortie', src: r, d: a });
  m('todo', 'tache', { titre: 'Rappeler la banque', d: a, t: '14:00', rappels: [0] }); m('todo', 'tache', { titre: 'Trier les photos des vacances' });
  m('quotidien', 'tache', { titre: 'Passer l\'aspirateur', sous: 'Ménage', d: a, rep: 'week' }); m('quotidien', 'tache', { titre: 'Renouveler la carte d\'identité', sous: 'Démarches', d: j(12) });
  m('travail', 'rdv', { titre: 'Formation bureautique', sous: 'Formation', d: j(5), t: '09:00', fin: '17:00', rappels: [1440] }); m('travail', 'tache', { titre: 'Préparer le dossier', sous: 'Travail', d: j(3) });
  m('anniv', 'anniv', { titre: 'Camille', d: '1990' + j(9).slice(4), cadeaux: 'Livre de cuisine\nPlante verte', rappels: [-540, 9540] }); m('anniv', 'anniv', { titre: 'Papi', d: '1948' + j(40).slice(4), rappels: [-540] });
  m('sorties', 'rdv', { titre: 'Cinéma', sous: 'Sortie', d: j(4), t: '20:30', avec: 'Julie', rappels: [120] }); m('sorties', 'rdv', { titre: 'Repas chez les voisins', sous: 'Invitation', d: j(15), t: '12:00', reponse: 'attente', apporter: 'Un dessert' });
  const q = m('recettes', 'recette', { titre: 'Quiche aux poireaux', pers: '4', min: 50, ingr: '1 pâte brisée\n3 poireaux\n3 oeufs\n20 cl de crème\n100 g de gruyère', etapes: 'Faire fondre les poireaux.\nMélanger les oeufs, la crème et le gruyère.\nCuire 35 minutes à 180 °C.' });
  m('recettes', 'recette', { titre: 'Curry de lentilles', pers: '4', min: 35, ingr: '250 g de lentilles corail\n1 oignon\n40 cl de lait de coco\n1 cuillère de curry', etapes: 'Faire revenir l\'oignon.\nAjouter le reste et cuire 25 minutes.' });
  m('recettes', 'repas', { titre: 'Quiche aux poireaux', rec: q, d: a, moment: 'Soir' }); ['1 kg tomates', '2 L lait', 'Baguette', 'Lessive', '800 g poulet', '6 oeufs'].forEach(t => m('courses', 'course', { ...article(t), liste: '' }));
  m('courses', 'liste', { titre: 'Pharmacie' }); m('todo', 'liste', { titre: 'Vacances' }); garder();
}

/* ---------- Démarrage ---------- */
function demarrer() {
  const h = location.hash; if (h.length > 3) history.replaceState(null, '', location.pathname);
  const p = h.match(/^#p=([\w-]+)\.([\w-]+)$/), c = h.match(/^#c=([\w-]+)\.(\w+)$/);
  if (p) { partage = { id: p[1], tok: p[2], items: [] }; history.replaceState(null, '', h); dessinerPartage(); chargerPartage(); return; }
  partage = null; dessiner();
  if (c) { if (!(S.conn && S.conn.id === c[1] && S.conn.cle === c[2])) fenetre('agenda', 'Connecter cet appareil ?', `<p>Nany Bullet va se synchroniser avec le compte Google lié à ce lien.</p><p class="pet">Continue seulement si c'est ton lien personnel, reçu de toi-même.${tous().length && !demo ? ' Les données déjà notées ici y seront envoyées.' : ''}</p>`, `<button class="bt" data-a="connecter" data-v="${c[1]}.${c[2]}">Connecter</button><button class="bt cl" data-a="fermer">Annuler</button>`); }
  const q = new URLSearchParams(location.search), u = [q.get('url'), q.get('text')].join(' ').match(/https?:\/\/\S+/);
  if (u) { history.replaceState(null, '', location.pathname); if (S.conn || S.local || demo) { vue = 'recettes'; dessiner(); importRecette(u[0]); } }
  planifier(100);
}
window.addEventListener('hashchange', demarrer);
demarrer();
chargerJobs().then(() => { if (Object.keys(jobs).length && vue === 'reunions') dessiner(); });
if ('serviceWorker' in navigator && !DEV) navigator.serviceWorker.register('sw.js');
