// HappyCare investor portal: the "Gespräch vereinbaren" form. Sends through Web3Forms (same service as the partner site).
(function () {
  var form = document.getElementById('talk');
  // "Gespräch vereinbaren" buttons in other chapters open chapter 9 and move to the form
  Array.prototype.forEach.call(document.querySelectorAll('[data-go="talk"]'), function (a) {
    a.addEventListener('click', function () {
      setTimeout(function () { if (form) form.scrollIntoView({ block: 'start' }); }, 120);
    });
  });
  if (!form) return;
  var ENDPOINT = 'https://api.web3forms.com/submit';
  // One key per inbox. First: office@happycare-recruitment.at. A second key (for a copy to another inbox) can be added here.
  var KEYS = ['af14d7bc-7e25-405b-9026-39780c0141a8'];
  var okBox = document.querySelector('.talk-ok');
  var errFill = form.querySelector('.ferr:not(.send)'), errSend = form.querySelector('.ferr.send');
  var btn = form.querySelector('button[type="submit"]');
  var loadedAt = Date.now();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errFill.hidden = true; errSend.hidden = true;
    if (!form.checkValidity()) {
      errFill.hidden = false;
      var bad = form.querySelector(':invalid'); if (bad) bad.focus();
      return;
    }
    // bots: hidden checkbox, and nobody fills this in under 2.5 seconds
    var hp = form.querySelector('input[name="botcheck"]');
    if ((hp && hp.checked) || Date.now() - loadedAt < 2500) return;

    var payload = {
      subject: 'Investoren-Portal: Gesprächsanfrage',
      from_name: 'HappyCare Investoren-Portal',
      Sprache: document.documentElement.getAttribute('data-lang') === 'th' ? 'Thai' : 'Deutsch'
    };
    new FormData(form).forEach(function (value, key) { if (key !== 'botcheck' && value !== '') payload[key] = value; });

    btn.disabled = true;
    Promise.all(KEYS.map(function (key) {
      var body = { access_key: key }; for (var k in payload) body[k] = payload[k];
      return fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (res) { return res.json().then(function (d) { return res.ok && d && d.success; }); })
        .catch(function () { return false; });
    })).then(function (results) {
      // the first key is the main inbox: it decides whether the request arrived
      if (results[0]) { form.hidden = true; okBox.hidden = false; okBox.scrollIntoView({ block: 'center' }); }
      else { btn.disabled = false; errSend.hidden = false; }
    });
  });
})();
