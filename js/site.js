const racine = document.documentElement;
const corps = document.body;
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const calme = () => reduit || racine.classList.contains('calme');
const anglaisActif = () => racine.classList.contains('en');
const t = texte => anglaisActif() && anglais[texte] ? anglais[texte] : texte;

const burger = document.querySelector('.ouvrir-menu');
const panneau = document.querySelector('.panneau');

panneau.inert = true;

function ouvrirMenu() {
  panneau.inert = false;
  corps.classList.add('menu-ouvert');
  burger.setAttribute('aria-expanded', 'true');
  panneau.querySelector('a').focus();
}

function fermerMenu() {
  if (!corps.classList.contains('menu-ouvert')) return;
  corps.classList.remove('menu-ouvert');
  burger.setAttribute('aria-expanded', 'false');
  panneau.inert = true;
}

burger.onclick = ouvrirMenu;
document.querySelectorAll('.fermer-menu, .voile, .panneau a').forEach(e => e.onclick = fermerMenu);
const boutonAffichage = document.querySelector('.ouvrir-affichage');
const choix = document.querySelector('.choix-affichage');

function fermerAffichage() {
  choix.classList.remove('ouvert');
  boutonAffichage.setAttribute('aria-expanded', 'false');
}

boutonAffichage.onclick = () => {
  boutonAffichage.setAttribute('aria-expanded', choix.classList.toggle('ouvert'));
};

document.addEventListener('click', e => {
  if (!e.target.closest('.affichage')) fermerAffichage();
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (choix.classList.contains('ouvert')) {
    fermerAffichage();
    boutonAffichage.focus();
  }
  if (corps.classList.contains('menu-ouvert')) {
    fermerMenu();
    burger.focus();
  }
});

const originaux = new Map();
const attributs = ['alt', 'aria-label', 'title'];
const marcheur = document.createTreeWalker(corps, NodeFilter.SHOW_TEXT);
while (marcheur.nextNode()) {
  const n = marcheur.currentNode;
  if (n.nodeValue.trim() && !n.parentElement.closest('script')) originaux.set(n, n.nodeValue);
}
const titreFr = document.title;

function traduire() {
  originaux.forEach((texte, n) => {
    const propre = texte.trim();
    n.nodeValue = anglaisActif() && anglais[propre] ? texte.replace(propre, anglais[propre]) : texte;
  });
  document.querySelectorAll('[alt], [aria-label], [title]').forEach(e => attributs.forEach(a => {
    if (!e.hasAttribute(a)) return;
    if (!e.dataset['fr' + a.replace('-', '')]) e.dataset['fr' + a.replace('-', '')] = e.getAttribute(a);
    e.setAttribute(a, t(e.dataset['fr' + a.replace('-', '')]));
  }));
  document.title = t(titreFr);
  document.querySelectorAll('[href*="CV_Lisa_LARIVE"], [src*="CV_Lisa_LARIVE"]').forEach(e => {
    const attribut = e.hasAttribute('href') ? 'href' : 'src';
    e.setAttribute(attribut, e.getAttribute(attribut).replace(/CV_Lisa_LARIVE(_ATS)?(_EN)?\.pdf/, (m, ats) => 'CV_Lisa_LARIVE' + (ats || '') + (anglaisActif() ? '_EN' : '') + '.pdf'));
  });
  racine.lang = anglaisActif() ? 'en' : 'fr';
}

function majBoutons() {
  const nuit = racine.classList.contains('nuit');
  const texte = (selecteur, valeur) => document.querySelectorAll(selecteur + ' span').forEach(s => s.textContent = t(valeur));
  texte('.bascule-theme', nuit ? 'Mode jour' : 'Mode nuit');
  texte('.bascule-recruteur', racine.classList.contains('recruteur') ? 'Tout afficher' : 'Mode recruteur');
  texte('.bascule-nb', racine.classList.contains('nb') ? 'Couleurs' : 'Noir et blanc');
  texte('.bascule-calme', racine.classList.contains('calme') ? 'Animations' : 'Sans distraction');
  texte('.ouvrir-affichage', 'Affichage');
  [['.bascule-recruteur', 'recruteur'], ['.bascule-theme', 'nuit'], ['.bascule-nb', 'nb'], ['.bascule-calme', 'calme']].forEach(([b, c]) => document.querySelectorAll(b).forEach(e => e.setAttribute('aria-pressed', racine.classList.contains(c))));
  document.querySelectorAll('.bascule-langue span').forEach(s => s.textContent = anglaisActif() ? 'Français' : 'English');
  document.querySelectorAll('.bascule-langue').forEach(b => b.lang = anglaisActif() ? 'fr' : 'en');
  document.querySelectorAll('.bascule-langue .picto').forEach(i => i.src = anglaisActif() ? 'img/pictos/langue-francais.png' : 'img/pictos/langue-anglais.png');
  document.querySelectorAll('.bascule-theme .picto').forEach(i => i.src = nuit ? 'img/pictos/mode-clair.png' : 'img/pictos/mode-sombre.png');
  document.querySelector('.logo img').src = nuit ? 'img/logo_lisa_nuit.png' : 'img/logo_lisa.png';
}

function bascule(selecteur, classe, cle, oui, non) {
  document.querySelectorAll(selecteur).forEach(b => b.onclick = () => {
    localStorage.setItem(cle, racine.classList.toggle(classe) ? oui : non);
    majBoutons();
    mesurerProjets();
    lancerEspace();
    defilement();
  });
}

bascule('.bascule-theme', 'nuit', 'theme', 'nuit', 'jour');
bascule('.bascule-nb', 'nb', 'nb', 'oui', 'non');
bascule('.bascule-calme', 'calme', 'calme', 'oui', 'non');

document.querySelectorAll('.bascule-langue').forEach(b => b.onclick = () => {
  localStorage.setItem('langue', racine.classList.toggle('en') ? 'en' : 'fr');
  traduire();
  majBoutons();
});

document.querySelectorAll('.bascule-recruteur').forEach(b => b.onclick = () => {
  localStorage.setItem('recruteur', racine.classList.toggle('recruteur') ? 'oui' : 'non');
  fermerMenu();
  fermerAffichage();
  majBoutons();
  mesurerProjets();
  dispatchEvent(new Event('resize'));
  window.scrollTo(0, 0);
  defilement();
});

traduire();
majBoutons();

const logo = document.querySelector('.logo img');
const animations = {};
['', '_nuit'].forEach(v => fetch('img/logo_lisa_anim' + v + '.webp').then(r => r.blob()).then(b => animations[v] = b));
const jouerLogo = () => {
  const anim = animations[racine.classList.contains('nuit') ? '_nuit' : ''];
  if (anim && !calme()) logo.src = URL.createObjectURL(anim);
};
logo.addEventListener('mouseenter', jouerLogo);
logo.addEventListener('touchstart', jouerLogo, { passive: true });

const titre = document.querySelector('.ecriture');
if (!calme()) {
  const texte = titre.textContent;
  titre.textContent = '';
  titre.classList.add('ecrit');
  [...texte].forEach((lettre, i) => setTimeout(() => {
    titre.textContent += lettre;
    if (i === texte.length - 1) setTimeout(() => titre.classList.remove('ecrit'), 1500);
  }, 300 + i * 90));
}

const apparitions = document.querySelectorAll('main section > :not(.grille-projets, .tuiles, .pilules, .ligne-parcours, .defile-projets), .grille-projets > *, .tuiles > li, .pilules > li, .ligne-parcours > *, .pied-colonnes > div');
apparitions.forEach(e => {
  e.classList.add('apparait');
  e.style.transitionDelay = [...e.parentElement.children].indexOf(e) % 6 * 70 + 'ms';
});

const chiffres = new IntersectionObserver(entrees => entrees.forEach(e => {
  if (!e.isIntersecting) return;
  chiffres.unobserve(e.target);
  if (calme()) return;
  const n = e.target.firstChild;
  const fin = n.nodeValue;
  const avant = fin.slice(0, fin.search(/\d/));
  const cible = +e.target.dataset.cible;
  const decimales = (e.target.dataset.cible.split('.')[1] || '').length;
  const suite = e.target.dataset.suite || '';
  const debut = performance.now();
  const pas = maintenant => {
    const avance = Math.min(1, (maintenant - debut) / 1500);
    const valeur = cible * (1 - Math.pow(1 - avance, 3));
    n.nodeValue = avance < 1 ? avant + valeur.toLocaleString(anglaisActif() ? 'en' : 'fr', { minimumFractionDigits: decimales, maximumFractionDigits: decimales }) + suite : fin;
    if (avance < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}), { threshold: 0.6 });
document.querySelectorAll('[data-cible]').forEach(e => chiffres.observe(e));

const remonter = document.querySelector('.remonter');
const cvFlottant = document.querySelector('.cv-flottant');
const bandeau = document.querySelector('.bandeau');
const accueil = document.querySelector('.accueil');
let dernierY = scrollY;

accueil.addEventListener('mousemove', e => {
  const r = accueil.getBoundingClientRect();
  accueil.style.setProperty('--mx', e.clientX - r.left - (r.width - 110));
  accueil.style.setProperty('--my', e.clientY - r.top - 70 - scrollY * 0.45);
});

accueil.addEventListener('mouseleave', () => {
  accueil.style.setProperty('--mx', 0);
  accueil.style.setProperty('--my', 0);
});
const barre = document.querySelector('.progression span');
const sections = [...document.querySelectorAll('main section[id]')];
const liens = document.querySelectorAll('.panneau a[href^="#"]');
const barreApp = document.querySelectorAll('.barre-app a');
let glisse = false;
const lignes = document.querySelectorAll('.ligne-parcours');
const zone = document.querySelector('.defile-projets');
const piste = document.querySelector('.grille-projets');
let course = 0;

function mesurerProjets() {
  const actif = innerWidth >= 1000 && !calme();
  racine.classList.toggle('horizontal', actif);
  piste.style.transform = '';
  zone.style.height = '';
  if (!actif) return;
  if (piste.offsetHeight + 120 > innerHeight) {
    racine.classList.remove('horizontal');
    return;
  }
  course = Math.max(0, piste.scrollWidth + 2 * parseFloat(getComputedStyle(zone).paddingLeft) - zone.clientWidth);
  zone.style.height = piste.offsetHeight + course + 'px';
}

piste.addEventListener('focusin', e => {
  if (!racine.classList.contains('horizontal')) return;
  const carte = e.target.closest('.carte');
  const haut = zone.getBoundingClientRect().top + scrollY - 96;
  window.scrollTo({ top: haut + Math.min(carte.offsetLeft, course), behavior: 'instant' });
});

function defilement() {
  const bas = innerHeight - 40;
  apparitions.forEach(e => {
    if (!e.classList.contains('visible') && e.getBoundingClientRect().top < bas) {
      e.classList.add('visible');
      setTimeout(() => e.style.transitionDelay = '', 1300);
    }
  });

  remonter.classList.toggle('visible', scrollY > 600);
  cvFlottant.classList.toggle('visible', scrollY > 400);

  if (!glisse) bandeau.classList.toggle('cache', scrollY > dernierY && scrollY > 200 && !corps.classList.contains('menu-ouvert') && !choix.classList.contains('ouvert'));
  dernierY = scrollY;

  accueil.style.setProperty('--voile', Math.min(1, scrollY / accueil.offsetHeight));

  const max = document.documentElement.scrollHeight - innerHeight;
  const page = max > 0 ? scrollY / max : 0;
  barre.style.width = page * 100 + '%';
  if (!calme()) {
    racine.style.setProperty('--page', page);
    racine.style.setProperty('--y', scrollY);
  }

  let actif = '';
  sections.forEach(s => {
    if (s.offsetParent && s.getBoundingClientRect().top < innerHeight / 3) actif = s.id;
  });
  liens.forEach(l => l.classList.toggle('actif', l.getAttribute('href') === '#' + actif));
  barreApp.forEach(l => l.classList.toggle('actif', l.dataset.groupe.split(' ').includes(actif)));

  lignes.forEach(l => {
    const r = l.getBoundingClientRect();
    const avance = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    l.style.setProperty('--avance', avance);
  });

  if (racine.classList.contains('horizontal')) {
    const avance = Math.min(course, Math.max(0, 96 - zone.getBoundingClientRect().top));
    piste.style.transform = 'translateX(' + -avance + 'px)';
  }
}

window.addEventListener('scroll', defilement, { passive: true });
window.addEventListener('resize', () => {
  mesurerProjets();
  defilement();
});
window.addEventListener('load', () => {
  mesurerProjets();
  defilement();
  racine.classList.add('pret');
  sessionStorage.setItem('vu', 'oui');
});
setTimeout(() => racine.classList.add('pret'), 3000);
mesurerProjets();
defilement();

const toile = document.querySelector('.points');
const pinceau = toile.getContext('2d');
const souris = { x: -1000, y: -1000 };
let points = [];

function placerPoints() {
  const ratio = devicePixelRatio || 1;
  toile.width = toile.offsetWidth * ratio;
  toile.height = toile.offsetHeight * ratio;
  pinceau.setTransform(ratio, 0, 0, ratio, 0, 0);
  points = [];
  for (let y = 14; y < toile.offsetHeight; y += 28) {
    for (let x = 14; x < toile.offsetWidth; x += 28) {
      points.push({ ox: x, oy: y, x, y });
    }
  }
}

function dessinerPoints() {
  pinceau.clearRect(0, 0, toile.offsetWidth, toile.offsetHeight);
  pinceau.fillStyle = racine.classList.contains('nuit') ? '#429FE3' : '#6183B2';
  const t = calme() ? 0 : performance.now() / 900;
  points.forEach(p => {
    const vague = Math.sin(t + p.ox * 0.02 + p.oy * 0.03) * 4;
    const dx = p.ox - souris.x;
    const dy = p.oy - souris.y;
    const d = Math.hypot(dx, dy);
    const force = d < 130 && !calme() ? (130 - d) / 130 : 0;
    p.x += (p.ox + dx / (d || 1) * force * 26 - p.x) * 0.12;
    p.y += (p.oy + vague + dy / (d || 1) * force * 26 - p.y) * 0.12;
    pinceau.globalAlpha = 0.5 + force * 0.5;
    pinceau.beginPath();
    pinceau.arc(p.x, p.y, 1.6 + force * 1.8, 0, Math.PI * 2);
    pinceau.fill();
  });
  pinceau.globalAlpha = 1;
  requestAnimationFrame(dessinerPoints);
}

document.querySelector('#experiences').addEventListener('pointermove', e => {
  const zone = toile.getBoundingClientRect();
  souris.x = e.clientX - zone.left;
  souris.y = e.clientY - zone.top;
});
document.querySelector('#experiences').addEventListener('pointerleave', () => {
  souris.x = -1000;
  souris.y = -1000;
});
window.addEventListener('resize', placerPoints);
placerPoints();
dessinerPoints();

function lancerReseau(section, jour, nuit) {
  const reseau = section.querySelector('.reseau');
  const crayon = reseau.getContext('2d');
  const curseur = { x: -1000, y: -1000 };
  let noeuds = [];

  function placerNoeuds() {
    const ratio = devicePixelRatio || 1;
    reseau.width = reseau.offsetWidth * ratio;
    reseau.height = reseau.offsetHeight * ratio;
    crayon.setTransform(ratio, 0, 0, ratio, 0, 0);
    const nombre = Math.round(reseau.offsetWidth * reseau.offsetHeight / 14000);
    noeuds = Array.from({ length: nombre }, () => ({
      x: Math.random() * reseau.offsetWidth,
      y: Math.random() * reseau.offsetHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4
    }));
  }

  function relier(a, b, distance, max) {
    crayon.globalAlpha = (1 - distance / max) * 0.6;
    crayon.beginPath();
    crayon.moveTo(a.x, a.y);
    crayon.lineTo(b.x, b.y);
    crayon.stroke();
  }

  function dessinerReseau() {
    const l = reseau.offsetWidth;
    const h = reseau.offsetHeight;
    const couleur = racine.classList.contains('nuit') ? nuit : jour;
    crayon.clearRect(0, 0, l, h);
    crayon.fillStyle = couleur;
    crayon.strokeStyle = couleur;
    crayon.lineWidth = 1;
    noeuds.forEach((a, i) => {
      if (!calme()) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > l) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;
      }
      for (let j = i + 1; j < noeuds.length; j++) {
        const d = Math.hypot(a.x - noeuds[j].x, a.y - noeuds[j].y);
        if (d < 110) relier(a, noeuds[j], d, 110);
      }
      const d = Math.hypot(a.x - curseur.x, a.y - curseur.y);
      if (d < 180) relier(a, curseur, d, 180);
      crayon.globalAlpha = 0.7;
      crayon.beginPath();
      crayon.arc(a.x, a.y, 2.2, 0, Math.PI * 2);
      crayon.fill();
    });
    crayon.globalAlpha = 1;
    requestAnimationFrame(dessinerReseau);
  }

  section.addEventListener('pointermove', e => {
    const zone = reseau.getBoundingClientRect();
    curseur.x = e.clientX - zone.left;
    curseur.y = e.clientY - zone.top;
  });
  section.addEventListener('pointerleave', () => {
    curseur.x = -1000;
    curseur.y = -1000;
  });
  window.addEventListener('resize', placerNoeuds);
  placerNoeuds();
  dessinerReseau();
}

lancerReseau(document.querySelector('#engagements'), '#6183B2', '#429FE3');

function lancerToile(section, classe, dessiner) {
  const toile = section.querySelector(classe);
  const pinceau = toile.getContext('2d');
  const souris = { x: -1000, y: -1000, bouge: 0 };
  function placer() {
    const ratio = devicePixelRatio || 1;
    toile.width = toile.offsetWidth * ratio;
    toile.height = toile.offsetHeight * ratio;
    pinceau.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function boucle(t) {
    const l = toile.offsetWidth;
    const h = toile.offsetHeight;
    pinceau.clearRect(0, 0, l, h);
    pinceau.strokeStyle = racine.classList.contains('nuit') ? '#429FE3' : '#6183B2';
    dessiner(pinceau, l, h, calme() ? 0 : t, souris);
    pinceau.globalAlpha = 1;
    requestAnimationFrame(boucle);
  }
  section.addEventListener('pointermove', e => {
    const zone = toile.getBoundingClientRect();
    souris.x = e.clientX - zone.left;
    souris.y = e.clientY - zone.top;
    souris.bouge = performance.now();
  });
  section.addEventListener('pointerleave', () => {
    souris.x = -1000;
    souris.y = -1000;
  });
  window.addEventListener('resize', placer);
  placer();
  requestAnimationFrame(boucle);
}

const argent = ['#1f56a3', '#3a73c4', '#5a92de', '#82b1ee', '#acccf7', '#d6e8fc', '#ffffff'];
const certifs = document.querySelector('#certifications');
const paillettes = Array.from({ length: innerWidth < 700 ? 5000 : 12000 }, () => ({ x: Math.random(), y: Math.random(), angle: Math.random() * 6.3, tour: 0.001 + Math.random() * 0.003, taille: 0.6 + Math.random() * 0.9, teinte: Math.floor(Math.random() * 5), dx: 0, dy: 0 }));
let avantPaillettes = 0;
const sourisAvant = { x: -1000, y: -1000 };

lancerToile(certifs, '.paillettes', (p, l, h, t, souris) => {
  const zone = certifs.getBoundingClientRect();
  if (zone.bottom < 0 || zone.top > innerHeight) return;
  const nuit = racine.classList.contains('nuit');
  const pas = t && avantPaillettes ? Math.min(50, t - avantPaillettes) : 0;
  avantPaillettes = t;
  p.globalAlpha = 0.5;
  p.fillStyle = nuit ? '#17386e' : '#93bdee';
  p.fillRect(0, 0, l, h);
  const loin = sourisAvant.x < -500 || souris.x < -500;
  const vx = loin ? 0 : Math.max(-60, Math.min(60, souris.x - sourisAvant.x));
  const vy = loin ? 0 : Math.max(-60, Math.min(60, souris.y - sourisAvant.y));
  sourisAvant.x = souris.x;
  sourisAvant.y = souris.y;
  for (const s of paillettes) {
    s.angle += s.tour * pas;
    let x = s.x * l;
    let y = s.y * h;
    if (t) {
      const d = Math.hypot(x - souris.x, y - souris.y) || 1;
      const proche = d < 280 ? 1 - d / 280 : 0;
      s.dx = (s.dx + (x - souris.x) / d * proche * 3 + vx * proche * 0.5) * 0.96;
      s.dy = (s.dy + (y - souris.y) / d * proche * 3 + vy * proche * 0.5) * 0.96;
    }
    x += s.dx;
    y += s.dy;
    const face = Math.abs(Math.cos(s.angle));
    const reflet = Math.pow(face, 8);
    const w = s.taille * (0.3 + 0.7 * face);
    p.globalAlpha = 0.6 + reflet * 0.4;
    p.fillStyle = argent[Math.min(6, s.teinte + Math.round(reflet * 3) + (nuit ? 1 : 0))];
    p.fillRect(x - w / 2, y - s.taille / 2, w, s.taille);
    if (reflet > 0.6) {
      const g = s.taille * 2.4;
      p.globalAlpha = reflet;
      p.fillStyle = '#ffffff';
      p.fillRect(x - g / 2, y - g / 2, g, g);
    }
  }
});

lancerToile(document.querySelector('#langues'), '.ondes', (p, l, h, t, souris) => {
  p.lineWidth = 1.5;
  for (let n = 0; n < 3; n++) {
    p.globalAlpha = 0.35 - n * 0.08;
    p.beginPath();
    for (let x = 0; x <= l; x += 6) {
      const proche = Math.max(0, 1 - Math.abs(x - souris.x) / 260) * (Math.abs(h / 2 - souris.y) < h ? 1 : 0);
      const ampleur = 10 + n * 6 + proche * 34;
      const y = h / 2 + Math.sin(x * (0.008 + n * 0.003) + t / (700 + n * 250) + n) * ampleur;
      if (x === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    }
    p.stroke();
  }
});

const ronds = [];
let dernierRond = 0;
lancerToile(document.querySelector('#passions'), '.ronds-eau', (p, l, h, t, souris) => {
  if (t && souris.x > -1000 && t - souris.bouge < 100 && t - dernierRond > 600 && ronds.length < 3) {
    ronds.push({ x: souris.x, y: souris.y, debut: t });
    dernierRond = t;
  }
  if (t && t - dernierRond > 5000) {
    ronds.push({ x: Math.random() * l, y: Math.random() * h, debut: t });
    dernierRond = t;
  }
  p.lineWidth = 1.5;
  for (let n = ronds.length - 1; n >= 0; n--) {
    const age = (t - ronds[n].debut) / 3000;
    if (age > 1 || !t) {
      if (t) ronds.splice(n, 1);
      continue;
    }
    p.globalAlpha = (1 - age) * 0.3;
    p.beginPath();
    p.arc(ronds[n].x, ronds[n].y, 10 + age * 90, 0, Math.PI * 2);
    p.stroke();
  }
});

const traces = [];

lancerToile(document.querySelector('#formation'), '.etincelles', (p, l, h, t, souris) => {
  const derniere = traces[traces.length - 1];
  if (t - souris.bouge < 60 && (!derniere || Math.hypot(derniere.x - souris.x, derniere.y - souris.y) > 26)) {
    traces.push({ x: souris.x, y: souris.y, debut: t, taille: 8 + Math.random() * 8 });
  }
  while (traces.length && t - traces[0].debut > 1400) traces.shift();
  p.fillStyle = p.strokeStyle;
  for (const e of traces) {
    const age = (t - e.debut) / 1400;
    const r = e.taille * (1 - age * 0.6);
    const x = e.x;
    const y = e.y - age * 24;
    p.globalAlpha = (1 - age) * 0.7;
    p.beginPath();
    p.moveTo(x, y - r);
    p.quadraticCurveTo(x, y, x + r, y);
    p.quadraticCurveTo(x, y, x, y + r);
    p.quadraticCurveTo(x, y, x - r, y);
    p.quadraticCurveTo(x, y, x, y - r);
    p.fill();
  }
});

const signes = ['+', '−', '×', '÷', 'π', '√', 'Σ', '∫', '=', 'x²', '∞', 'Δ'].map((s, n) => ({ s, x: (n * 0.37) % 1, y: (n * 0.61) % 1, v: 0.004 + (n % 4) * 0.002, taille: 16 + (n % 3) * 6 }));

lancerToile(document.querySelector('#tutorat'), '.symboles', (p, l, h, t, souris) => {
  p.fillStyle = p.strokeStyle;
  p.textAlign = 'center';
  p.textBaseline = 'middle';
  for (const g of signes) {
    const x = g.x * l + Math.sin(t / 3000 + g.x * 6) * 20;
    const y = ((g.y - t * g.v / 1000) % 1 + 1) % 1 * (h + 60) - 30;
    const proche = Math.max(0, 1 - Math.hypot(x - souris.x, y - souris.y) / 180);
    p.globalAlpha = 0.28 + proche * 0.5;
    p.font = `600 ${g.taille * (1 + proche * 0.6)}px system-ui, sans-serif`;
    p.fillText(g.s, x, y);
  }
});

lancerToile(document.querySelector('#interets'), '.adn', (p, l, h, t, souris) => {
  const rose = racine.classList.contains('nuit') ? '#f07ab0' : '#dd0165';
  const centre = h * 0.5;
  const hauteur = Math.min(90, h * 0.12);
  p.strokeStyle = rose;
  p.fillStyle = rose;
  p.lineWidth = 1.2;
  for (let x = -10; x < l + 20; x += 16) {
    const d = Math.hypot(x - souris.x, centre - souris.y);
    const proche = d < 220 ? 1 - d / 220 : 0;
    const angle = x / 60 + t / 4000 + proche * Math.sin(t / 400 + x / 20) * 0.6;
    const a = hauteur * (1 + proche * 0.6);
    const y1 = centre + Math.sin(angle) * a;
    const y2 = centre - Math.sin(angle) * a;
    const devant = Math.cos(angle);
    p.globalAlpha = 0.15;
    p.beginPath();
    p.moveTo(x, y1);
    p.lineTo(x, y2);
    p.stroke();
    p.globalAlpha = 0.3 + devant * 0.2;
    p.beginPath();
    p.arc(x, y1, 3 + devant * 1.5, 0, 6.3);
    p.fill();
    p.globalAlpha = 0.3 - devant * 0.2;
    p.beginPath();
    p.arc(x, y2, 3 - devant * 1.5, 0, 6.3);
    p.fill();
  }
});

const etoiles = Array.from({ length: innerWidth < 700 ? 70 : 140 }, () => ({ x: Math.random(), y: Math.random(), phase: Math.random() * 6.3, lumiere: 0 }));

lancerToile(document.querySelector('#contact'), '.constellation', (p, l, h, t, souris) => {
  const couleur = racine.classList.contains('nuit') ? '#8cc8f5' : '#125CAB';
  const points = etoiles.map(e => {
    const x = e.x * l + Math.sin(t / 4000 + e.phase) * 6;
    const y = e.y * h + Math.cos(t / 5000 + e.phase) * 6;
    const d = Math.hypot(x - souris.x, y - souris.y);
    e.lumiere = Math.max(d < 180 ? 1 - d / 180 : 0, e.lumiere * 0.985);
    if (t && Math.random() < 0.0003) e.lumiere = 1;
    return { x, y, e };
  });
  p.strokeStyle = couleur;
  p.lineWidth = 1;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const a = points[i];
      const b = points[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const force = Math.min(a.e.lumiere, b.e.lumiere);
      if (d < 130 && force > 0.05) {
        p.globalAlpha = force * (1 - d / 130) * 0.8;
        p.beginPath();
        p.moveTo(a.x, a.y);
        p.lineTo(b.x, b.y);
        p.stroke();
      }
    }
  }
  p.fillStyle = couleur;
  for (const a of points) {
    p.globalAlpha = Math.max(0, 0.25 + a.e.lumiere * 0.75 + Math.sin(t / 900 + a.e.phase) * 0.08);
    p.beginPath();
    p.arc(a.x, a.y, 1.2 + a.e.lumiere * 2.2, 0, 6.3);
    p.fill();
  }
});

const espace = document.querySelector('.tuiles');
const bulles = [...espace.children].map(li => ({ li, x: 0, y: 0, vx: 0, vy: 0, prise: false, survol: false, ouverte: false }));
const taille = 64;
const fixe = b => b.prise || b.survol || b.ouverte;
const info = document.createElement('div');
info.className = 'info-techno';
info.hidden = true;
espace.after(info);
let projets = [];
fetch('data/projets.json').then(r => r.json()).then(d => projets = d);

function fermerInfo() {
  info.hidden = true;
  bulles.forEach(b => b.ouverte = false);
}

function ouvrirInfo(li, b) {
  fermerInfo();
  if (b) b.ouverte = true;
  const techno = li.dataset.techno;
  const liste = projets.filter(p => p.technos.includes(techno));
  const titre = document.createElement('p');
  titre.className = 'info-titre';
  titre.textContent = (anglaisActif() ? 'Used in · ' : 'Utilisé dans · ') + (li.querySelector('.nom') || li).textContent;
  const ul = document.createElement('ul');
  liste.forEach(p => {
    const item = document.createElement('li');
    const a = document.createElement('a');
    a.href = p.lien;
    a.textContent = anglaisActif() ? p.en : p.nom;
    item.append(a);
    ul.append(item);
  });
  if (!liste.length) {
    const item = document.createElement('li');
    item.textContent = anglaisActif() ? 'Not in a project on this site yet' : 'Pas encore dans un projet de ce site';
    ul.append(item);
  }
  info.replaceChildren(titre, ul);
  info.hidden = false;
  const zone = espace.parentElement.getBoundingClientRect();
  const rond = li.getBoundingClientRect();
  const gauche = Math.min(Math.max(rond.left + rond.width / 2 - zone.left - info.offsetWidth / 2, 0), zone.width - info.offsetWidth);
  info.style.left = gauche + 'px';
  info.style.top = rond.top - zone.top - info.offsetHeight - 10 + 'px';
}

document.addEventListener('pointerdown', e => {
  if (!info.contains(e.target) && !e.target.closest('[data-techno]')) fermerInfo();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') fermerInfo();
});

function lancerEspace() {
  const actif = innerWidth >= 700 && !calme() && !racine.classList.contains('recruteur');
  espace.classList.toggle('espace', actif);
  bulles.forEach(b => {
    b.li.style.left = '';
    b.li.style.top = '';
  });
  if (!actif) return;
  const l = espace.clientWidth - taille;
  const h = espace.clientHeight - taille;
  bulles.forEach((b, n) => {
    b.x = (n % 7 + 0.5) / 7 * l;
    b.y = (Math.floor(n / 7) + 0.5) / 2 * h;
    const angle = Math.random() * Math.PI * 2;
    b.vx = Math.cos(angle) * 0.3;
    b.vy = Math.sin(angle) * 0.3;
  });
}

function animerEspace() {
  if (espace.classList.contains('espace')) {
    const l = espace.clientWidth - taille;
    const h = espace.clientHeight - taille;
    bulles.forEach((a, i) => {
      for (let j = i + 1; j < bulles.length; j++) {
        const b = bulles[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < taille + 10) {
          const pousse = (taille + 10 - d) / 2;
          if (!fixe(a)) { a.x -= dx / d * pousse; a.y -= dy / d * pousse; }
          if (!fixe(b)) { b.x += dx / d * pousse; b.y += dy / d * pousse; }
          if (a.survol || a.ouverte) {
            const v = Math.max(Math.hypot(b.vx, b.vy), 0.3);
            b.vx = dx / d * v;
            b.vy = dy / d * v;
          } else if (b.survol || b.ouverte) {
            const v = Math.max(Math.hypot(a.vx, a.vy), 0.3);
            a.vx = -dx / d * v;
            a.vy = -dy / d * v;
          } else {
            [a.vx, b.vx] = [b.vx, a.vx];
            [a.vy, b.vy] = [b.vy, a.vy];
          }
        }
      }
    });
    bulles.forEach(b => {
      if (!fixe(b)) {
        if (Math.hypot(b.vx, b.vy) > 0.3) {
          b.vx *= 0.97;
          b.vy *= 0.97;
        }
        b.x += b.vx;
        b.y += b.vy;
        if (b.x < 0 || b.x > l) b.vx = Math.abs(b.vx) * (b.x < 0 ? 1 : -1);
        if (b.y < 0 || b.y > h) b.vy = Math.abs(b.vy) * (b.y < 0 ? 1 : -1);
        b.x = Math.min(Math.max(b.x, 0), l);
        b.y = Math.min(Math.max(b.y, 0), h);
      }
      b.li.style.left = b.x + 'px';
      b.li.style.top = b.y + 'px';
    });
  }
  requestAnimationFrame(animerEspace);
}

bulles.forEach(b => {
  b.li.addEventListener('pointerenter', () => b.survol = true);
  b.li.addEventListener('pointerleave', () => b.survol = false);
});

document.querySelectorAll('#competences [data-techno]').forEach(li => {
  const b = bulles.find(x => x.li === li);
  li.parentElement.setAttribute('role', 'none');
  li.tabIndex = 0;
  li.setAttribute('role', 'button');
  li.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ouvrirInfo(li, b);
    }
  });
  if (!b) li.addEventListener('click', () => ouvrirInfo(li));
});

bulles.forEach(b => b.li.addEventListener('pointerdown', e => {
  const depart = { x: e.clientX, y: e.clientY };
  const clic = f => {
    if (Math.hypot(f.clientX - depart.x, f.clientY - depart.y) < 5) ouvrirInfo(b.li, b);
    removeEventListener('pointerup', clic);
  };
  addEventListener('pointerup', clic);
  if (!espace.classList.contains('espace')) return;
  e.preventDefault();
  const zone = espace.getBoundingClientRect();
  const ecart = { x: e.clientX - zone.left - b.x, y: e.clientY - zone.top - b.y };
  b.prise = true;
  b.li.classList.add('attrape');
  const suivre = m => {
    const x = m.clientX - zone.left - ecart.x;
    const y = m.clientY - zone.top - ecart.y;
    b.vx = Math.max(-12, Math.min(12, x - b.x));
    b.vy = Math.max(-12, Math.min(12, y - b.y));
    b.x = x;
    b.y = y;
  };
  const lacher = () => {
    b.prise = false;
    b.li.classList.remove('attrape');
    removeEventListener('pointermove', suivre);
    removeEventListener('pointerup', lacher);
  };
  addEventListener('pointermove', suivre);
  addEventListener('pointerup', lacher);
}));

window.addEventListener('resize', lancerEspace);
lancerEspace();
animerEspace();

barreApp.forEach((lien, n) => lien.addEventListener('click', e => {
  const cible = document.querySelector(lien.getAttribute('href'));
  if (!cible || calme()) return;
  e.preventDefault();
  glisse = true;
  bandeau.classList.remove('cache');
  const page = document.querySelector('main');
  page.style.transition = 'opacity 0.12s';
  page.style.opacity = '0';
  setTimeout(() => {
    page.style.transition = 'none';
    page.style.transform = 'translateX(100%)';
    page.style.opacity = '';
    cible.scrollIntoView({ behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      page.style.transition = 'transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)';
      page.style.transform = '';
    }));
    setTimeout(() => { glisse = false; dernierY = scrollY; }, 500);
  }, 120);
}));

document.querySelectorAll('.copier').forEach(b => b.addEventListener('click', () => {
  navigator.clipboard.writeText(b.dataset.texte).then(() => {
    b.textContent = t('Adresse copiée');
    setTimeout(() => {
      b.textContent = t("Copier l'adresse");
      b.closest('details').open = false;
    }, 1500);
  });
}));

document.addEventListener('click', e => document.querySelectorAll('.mail-choix[open]').forEach(d => {
  if (!d.contains(e.target)) d.open = false;
}));

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
