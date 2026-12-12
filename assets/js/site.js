/* Deelknoppen voor wensgesprek.nl */
(function () {
  var blok = document.querySelector('.delen');
  if (!blok) return;
  var url = blok.getAttribute('data-url');
  var tekst = blok.getAttribute('data-tekst');
  var titel = blok.getAttribute('data-titel');
  var status = blok.querySelector('.deel-status');

  function meld(boodschap) {
    status.textContent = boodschap;
    clearTimeout(meld.t);
    meld.t = setTimeout(function () { status.textContent = ''; }, 6000);
  }

  function kopieer(boodschap) {
    var klaar = function () { meld(boodschap); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(klaar, function () { handmatig(); });
    } else {
      handmatig();
    }
    function handmatig() {
      var veld = document.createElement('textarea');
      veld.value = url;
      veld.setAttribute('readonly', '');
      veld.style.position = 'absolute';
      veld.style.left = '-9999px';
      document.body.appendChild(veld);
      veld.select();
      try { document.execCommand('copy'); klaar(); } catch (e) { meld('Kopieer deze link: ' + url); }
      document.body.removeChild(veld);
    }
  }

  blok.addEventListener('click', function (e) {
    var knop = e.target.closest('[data-deel]');
    if (!knop) return;
    var soort = knop.getAttribute('data-deel');
    if (soort === 'app' && navigator.share) {
      navigator.share({ title: titel, text: tekst, url: url }).catch(function () {});
      return;
    }
    if (soort === 'app') {
      kopieer('Link gekopieerd. Plak hem in je bericht, story of bio op Instagram of TikTok.');
      return;
    }
    kopieer('Link gekopieerd.');
  });
})();
