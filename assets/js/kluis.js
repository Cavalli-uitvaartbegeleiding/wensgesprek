/* Wachtwoord voor de materialenpagina. De inhoud staat versleuteld in de pagina
   (AES-GCM) en wordt pas na het juiste wachtwoord in de browser ontsleuteld. */
(function () {
  var gegevens = document.getElementById('kluis');
  var doel = document.getElementById('kluis-inhoud');
  var formulier = document.getElementById('kluis-formulier');
  if (!gegevens || !doel || !formulier) return;
  var k = JSON.parse(gegevens.textContent);
  var melding = document.getElementById('kluis-melding');
  var veld = document.getElementById('kluis-wachtwoord');
  var knop = formulier.querySelector('button');
  var OPSLAG = 'materialen-sleutel';

  function bytes(b64) {
    var s = atob(b64), u = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  }
  function b64(buf) {
    var u = new Uint8Array(buf), s = '';
    for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
    return btoa(s);
  }

  function toon(sleutelRuw) {
    return crypto.subtle.importKey('raw', sleutelRuw, 'AES-GCM', false, ['decrypt'])
      .then(function (sleutel) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(k.iv) }, sleutel, bytes(k.ct));
      })
      .then(function (platte) {
        doel.innerHTML = new TextDecoder().decode(platte);
        document.getElementById('slot').hidden = true;
        try { sessionStorage.setItem(OPSLAG, b64(sleutelRuw)); } catch (e) {}
        if (location.hash) {
          var anker = document.getElementById(location.hash.slice(1));
          if (anker) anker.scrollIntoView();
        }
      });
  }

  function probeer(wachtwoord) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(wachtwoord), 'PBKDF2', false, ['deriveKey'])
      .then(function (basis) {
        var pogingen = k.sloten.map(function (slot) {
          return crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: bytes(slot.salt), iterations: k.iter, hash: 'SHA-256' },
            basis, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
            .then(function (kek) {
              return crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(slot.iv) }, kek, bytes(slot.ct));
            })
            .then(function (ruw) { return ruw; }, function () { return null; });
        });
        return Promise.all(pogingen);
      })
      .then(function (uitkomsten) {
        for (var i = 0; i < uitkomsten.length; i++) if (uitkomsten[i]) return uitkomsten[i];
        throw new Error('fout');
      });
  }

  if (!window.crypto || !crypto.subtle) {
    melding.textContent = 'Deze browser kan de pagina niet openen. Probeer een recente versie van Chrome, Safari, Edge of Firefox.';
    return;
  }

  var bewaard = null;
  try { bewaard = sessionStorage.getItem(OPSLAG); } catch (e) {}
  if (bewaard) toon(bytes(bewaard)).catch(function () { try { sessionStorage.removeItem(OPSLAG); } catch (e) {} });

  formulier.addEventListener('submit', function (e) {
    e.preventDefault();
    var wachtwoord = veld.value.trim().toLowerCase();
    if (!wachtwoord) return;
    knop.disabled = true;
    melding.textContent = 'Even geduld...';
    probeer(wachtwoord)
      .then(function (ruw) { melding.textContent = ''; return toon(new Uint8Array(ruw)); })
      .catch(function () {
        melding.textContent = 'Dit wachtwoord klopt niet.';
        veld.select();
      })
      .then(function () { knop.disabled = false; });
  });
})();
