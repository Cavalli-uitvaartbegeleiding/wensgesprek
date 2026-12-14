/* Deelknoppen en kopieerknoppen voor wensgesprek.nl */
(function () {
  function kopieerTekst(tekst, klaar, mislukt) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(tekst).then(klaar, handmatig);
    } else {
      handmatig();
    }
    function handmatig() {
      var veld = document.createElement('textarea');
      veld.value = tekst;
      veld.setAttribute('readonly', '');
      veld.style.position = 'absolute';
      veld.style.left = '-9999px';
      document.body.appendChild(veld);
      veld.select();
      try { document.execCommand('copy'); klaar(); } catch (e) { mislukt(); }
      document.body.removeChild(veld);
    }
  }

  // Deelblok
  var blok = document.querySelector('.delen');
  if (blok) {
    var url = blok.getAttribute('data-url');
    var tekst = blok.getAttribute('data-tekst');
    var titel = blok.getAttribute('data-titel');
    var status = blok.querySelector('.deel-status');
    var meld = function (boodschap) {
      status.textContent = boodschap;
      clearTimeout(meld.t);
      meld.t = setTimeout(function () { status.textContent = ''; }, 7000);
    };

    blok.addEventListener('click', function (e) {
      var knop = e.target.closest('[data-deel]');
      if (!knop) return;
      var soort = knop.getAttribute('data-deel');
      if (soort === 'app') {
        var app = knop.getAttribute('data-app');
        // Op telefoons opent dit het deelmenu, met daarin Instagram en TikTok
        if (navigator.share) {
          navigator.share({ title: titel, text: tekst, url: url }).catch(function () {});
          return;
        }
        kopieerTekst(url, function () {
          meld('Link gekopieerd. ' + app + ' werkt via de app: plak de link in je bericht, story of bio.');
        }, function () { meld('Kopieer deze link: ' + url); });
        return;
      }
      kopieerTekst(url, function () { meld('Link gekopieerd.'); }, function () { meld('Kopieer deze link: ' + url); });
    });
  }

  // Kopieerknoppen op de materialenpagina
  document.addEventListener('click', function (e) {
    var knop = e.target.closest('[data-kopieer]');
    if (!knop) return;
    var bron = document.querySelector(knop.getAttribute('data-kopieer'));
    if (!bron) return;
    var origineel = knop.getAttribute('data-label') || knop.textContent;
    knop.setAttribute('data-label', origineel);
    kopieerTekst(bron.textContent.trim(), function () {
      knop.textContent = 'Gekopieerd';
      setTimeout(function () { knop.textContent = origineel; }, 2500);
    }, function () {
      var bereik = document.createRange();
      bereik.selectNodeContents(bron);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(bereik);
      knop.textContent = 'Geselecteerd, kopieer met Ctrl+C';
    });
  });

  // E-mailhandtekeningen: kopieer met opmaak, zodat je ze in Gmail of Outlook kunt plakken
  document.addEventListener('click', function (e) {
    var knop = e.target.closest('[data-kopieer-html]');
    if (!knop) return;
    var bron = document.querySelector(knop.getAttribute('data-kopieer-html'));
    if (!bron) return;
    var origineel = knop.getAttribute('data-label') || knop.textContent;
    knop.setAttribute('data-label', origineel);
    function gelukt() {
      knop.textContent = 'Gekopieerd, nu plakken';
      setTimeout(function () { knop.textContent = origineel; }, 3000);
    }
    function viaSelectie() {
      var bereik = document.createRange();
      bereik.selectNodeContents(bron);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(bereik);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) {}
      if (ok) { sel.removeAllRanges(); gelukt(); }
      else knop.textContent = 'Geselecteerd, kopieer met Ctrl+C';
    }
    if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
      var item = new ClipboardItem({
        'text/html': new Blob([bron.innerHTML], { type: 'text/html' }),
        'text/plain': new Blob([bron.innerText], { type: 'text/plain' })
      });
      navigator.clipboard.write([item]).then(gelukt, viaSelectie);
    } else {
      viaSelectie();
    }
  });
})();

// Hoofdmenu: Informatie openen en sluiten
(function () {
  var sub = document.querySelector('.nav-sub');
  if (!sub) return;
  var knop = sub.querySelector('.nav-knop');
  function zet(open) { sub.classList.toggle('open', open); knop.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  knop.addEventListener('click', function (e) { e.stopPropagation(); zet(!sub.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (!sub.contains(e.target)) zet(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sub.classList.contains('open')) { zet(false); knop.focus(); } });
})();

// Hamburgermenu op mobiel
(function () {
  var knop = document.querySelector('.menu-knop');
  var header = document.querySelector('.header');
  if (!knop || !header) return;
  function zet(open) { header.classList.toggle('menu-open', open); knop.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  knop.addEventListener('click', function (e) { e.stopPropagation(); zet(!header.classList.contains('menu-open')); });
  document.addEventListener('click', function (e) { if (header.classList.contains('menu-open') && !header.contains(e.target)) zet(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && header.classList.contains('menu-open')) { zet(false); knop.focus(); } });
  header.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { zet(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth > 800) zet(false); });
})();
