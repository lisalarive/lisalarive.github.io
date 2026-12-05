const html = document.documentElement;
html.classList.add('js');
if (localStorage.getItem('theme') === 'nuit') html.classList.add('nuit');
if (localStorage.getItem('recruteur') === 'oui') html.classList.add('recruteur');
if (localStorage.getItem('nb') === 'oui') html.classList.add('nb');
if (localStorage.getItem('calme') === 'oui') html.classList.add('calme');
if ((localStorage.getItem('langue') || (navigator.language.startsWith('en') ? 'en' : 'fr')) === 'en') html.classList.add('en');
if (sessionStorage.getItem('vu')) html.classList.add('pret');
