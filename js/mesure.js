(function () {
  var ID = 'G-146J4LGWK6';
  var en = (localStorage.getItem('langue') || (navigator.language.startsWith('en') ? 'en' : 'fr')) === 'en';

  function lancer() {
    if (window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', ID);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function bandeau() {
    var b = document.createElement('div');
    b.setAttribute('role', 'dialog');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;max-width:520px;margin:0 auto;z-index:9999;background:#fff;color:#1F2F4A;border:1px solid #C9DBF2;border-radius:12px;padding:14px 16px;font:14px/1.4 Poppins,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.18)';
    b.innerHTML = '<p style="margin:0 0 10px">' + (en
      ? 'I use Google Analytics to count visits. It sets cookies only if you accept.'
      : "J'utilise Google Analytics pour compter les visites. Il ne dépose de cookies que si tu acceptes.") + '</p>';
    var style = 'border:1px solid #125CAB;border-radius:8px;padding:6px 14px;margin-right:8px;font:inherit;cursor:pointer;';
    var oui = document.createElement('button');
    oui.textContent = en ? 'Accept' : 'Accepter';
    oui.style.cssText = style + 'background:#125CAB;color:#fff';
    var non = document.createElement('button');
    non.textContent = en ? 'Decline' : 'Refuser';
    non.style.cssText = style + 'background:#fff;color:#125CAB';
    oui.onclick = function () { localStorage.setItem('mesure', 'oui'); b.remove(); lancer(); };
    non.onclick = function () { localStorage.setItem('mesure', 'non'); b.remove(); };
    b.appendChild(oui);
    b.appendChild(non);
    document.body.appendChild(b);
  }

  var choix = localStorage.getItem('mesure');
  if (choix === 'oui') lancer();
  else if (!choix) bandeau();

  document.addEventListener('click', function (e) {
    if (e.target.id === 'gerer-cookies') {
      e.preventDefault();
      localStorage.removeItem('mesure');
      location.reload();
    }
  });
})();
