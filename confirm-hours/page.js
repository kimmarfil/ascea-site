// ascea.ca/confirm-hours/ (and /fr/): a supervisor confirms a student's community involvement hours (Ascea 1.2).
// Opened from the one email the edge function `hours-confirm` sends. Nothing changes until a button is pressed, so
// email link scanners that open the link can't answer by accident.
(function () {
  var FN = 'https://hqeqjjkrgjxywkivdsjw.supabase.co/functions/v1/hours-confirm';
  var KEY = 'sb_publishable_VtbGrXD8eGUiy6iDlAEWnA_9Ob72zd3'; // public key, safe to publish
  var FR = document.documentElement.lang.indexOf('fr') === 0;
  var L = FR
    ? {
        loading: 'Chargement…',
        none: 'Cette page s’ouvre à partir du courriel qu’Ascea envoie aux superviseurs. Pour de l’aide, consultez le <a href="/support/">soutien</a>.',
        fail: 'Un problème est survenu. Veuillez réessayer.',
        intro: function (s) { return '<b>' + s + '</b> dit que vous avez supervisé cette activité, pour les 40 heures d’engagement communautaire exigées pour le diplôme en Ontario :'; },
        what: 'Activité', org: 'Organisme', when: 'Dates', hours: 'Heures',
        q: 'Est-ce exact ?',
        yes: 'Oui, c’est exact', wrong: 'Quelque chose n’est pas exact',
        unknown: 'Je ne connais pas cet élève',
        name: 'Votre nom', role: 'Votre rôle (facultatif)', rolePh: 'p. ex. coordonnatrice des bénévoles',
        attest: function (s) { return 'J’ai supervisé ' + s + ' pendant cette activité, et les dates et les heures sont exactes.'; },
        confirm: 'Confirmer les heures',
        noteLabel: 'Qu’est-ce qui n’est pas exact ?', notePh: 'p. ex. C’était 8 heures, pas 12.',
        noteSeen: function (s) { return s + ' verra votre message pour pouvoir corriger son activité.'; },
        send: 'Envoyer', back: 'Retour',
        unknownQ: function (s) { return 'Vous ne connaissez pas ' + s + ', ou vous n’avez pas supervisé cette activité ? Nous le dirons à l’élève, sans votre nom.'; },
        unknownBtn: 'Je ne connais pas cet élève', blockToo: 'Ne plus m’écrire au sujet de ces demandes',
        doneYes: function (s) { return '<b>Merci.</b> Les heures de ' + s + ' sont confirmées. Nous avons supprimé votre adresse courriel. Vous n’avez rien d’autre à faire.'; },
        doneWrong: function (s) { return '<b>Merci.</b> Nous avons transmis votre message à ' + s + '. Nous avons supprimé votre adresse courriel.'; },
        doneUnknown: 'Merci de nous l’avoir dit. Nous avons supprimé votre adresse courriel.',
        doneBlocked: ' Ascea ne vous enverra plus ces demandes.',
        already: function (s) { return 'Cette demande a déjà reçu une réponse. Merci d’avoir aidé ' + s + '.'; },
        needName: 'Veuillez ajouter votre nom.', needAttest: 'Veuillez cocher la case pour confirmer.', needNote: 'Veuillez dire ce qui n’est pas exact.',
        privacy: 'Nous gardons votre nom, votre rôle et l’heure de votre réponse pour que l’élève puisse montrer qui a confirmé ses heures. Votre adresse courriel est supprimée dès que vous répondez.',
        locale: 'fr-CA', to: 'au', hr: function (h) { return String(h).replace('.', ',') + (h < 2 ? ' heure' : ' heures'); }
      }
    : {
        loading: 'Loading…',
        none: 'This page opens from the email Ascea sends to supervisors. If you’re looking for help, see <a href="/support/">Support</a>.',
        fail: 'Something went wrong. Please try again.',
        intro: function (s) { return '<b>' + s + '</b> says you supervised this activity, toward the 40 hours of community involvement Ontario students need to graduate:'; },
        what: 'Activity', org: 'Organization', when: 'Dates', hours: 'Hours',
        q: 'Is this right?',
        yes: 'Yes, this is right', wrong: 'Something isn’t right',
        unknown: 'I don’t know this student',
        name: 'Your name', role: 'Your role (optional)', rolePh: 'e.g. Volunteer coordinator',
        attest: function (s) { return 'I supervised ' + s + ' in this activity, and the dates and hours are right.'; },
        confirm: 'Confirm the hours',
        noteLabel: 'What isn’t right?', notePh: 'e.g. It was 8 hours, not 12.',
        noteSeen: function (s) { return s + ' will see your note so they can fix their activity.'; },
        send: 'Send', back: 'Back',
        unknownQ: function (s) { return 'You don’t know ' + s + ', or you didn’t supervise this? We’ll tell the student, without your name.'; },
        unknownBtn: 'I don’t know this student', blockToo: 'Don’t email me about these requests again',
        doneYes: function (s) { return '<b>Thank you.</b> ' + s + '’s hours are confirmed. We’ve deleted your email address. There’s nothing else to do.'; },
        doneWrong: function (s) { return '<b>Thank you.</b> We’ve passed your note on to ' + s + '. We’ve deleted your email address.'; },
        doneUnknown: 'Thanks for letting us know. We’ve deleted your email address.',
        doneBlocked: ' Ascea won’t send you these requests again.',
        already: function (s) { return 'This request has already been answered. Thank you for helping ' + s + '.'; },
        needName: 'Please add your name.', needAttest: 'Please tick the box to confirm.', needNote: 'Please say what isn’t right.',
        privacy: 'We keep your name, role and the time you answered, so the student can show who confirmed their hours. Your email address is deleted as soon as you answer.',
        locale: 'en-CA', to: 'to', hr: function (h) { return h + (h === 1 ? ' hour' : ' hours'); }
      };

  var token = new URLSearchParams(location.search).get('t');
  var box = document.getElementById('box');
  var lang = document.getElementById('lang');
  if (lang) lang.href = lang.getAttribute('href') + location.search; // the same request in the other language

  function call(body) {
    return fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function show(html) { box.innerHTML = html; if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' }); var f = box.querySelector('input, textarea, button'); if (f && f.tagName !== 'BUTTON') f.focus(); }
  function fail(d) { show('<p>' + esc((d && d.error) || L.fail) + '</p>'); }
  function day(ymd) { return new Date(ymd + 'T12:00:00Z').toLocaleDateString(L.locale, { dateStyle: 'long', timeZone: 'UTC' }); }
  function err(msg) { var e = document.getElementById('err'); if (e) { e.textContent = msg; e.hidden = !msg; } }

  if (!token) { show('<p>' + L.none + '</p>'); return; }

  call({ action: 'peek', token: token }).then(function (res) {
    if (!res.ok) return fail(res.d);
    var s = esc(res.d.student), a = res.d.activity || {};
    if (res.d.status !== 'waiting') return show('<p>' + L.already(s) + '</p>');
    var dates = a.start === a.end ? day(a.start) : day(a.start) + ' ' + L.to + ' ' + day(a.end);
    var row = function (k, v) { return '<div class="hc-fact"><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>'; };
    var facts = '<dl class="hc-facts">' + row(L.what, a.what) + row(L.org, a.org) + row(L.when, dates) + row(L.hours, L.hr(a.hours)) + '</dl>';
    var supName = esc(a.supName || '');

    function ask() {
      show('<p>' + L.intro(s) + '</p>' + facts +
        '<p style="margin-top:20px"><b>' + L.q + '</b></p>' +
        '<div class="choices"><button class="go" id="yes">' + L.yes + '</button>' +
        '<button class="go ghost" id="wrong">' + L.wrong + '</button></div>' +
        '<p style="margin-top:14px"><button class="linkish" id="unknown">' + L.unknown + '</button></p>' +
        '<p class="hc-fine">' + L.privacy + '</p>');
      document.getElementById('yes').onclick = yes;
      document.getElementById('wrong').onclick = wrong;
      document.getElementById('unknown').onclick = unknown;
    }
    function submit(btn, body, done) {
      btn.disabled = true;
      call(Object.assign({ action: 'answer', token: token }, body)).then(function (r) {
        if (!r.ok) { btn.disabled = false; return err((r.d && r.d.error) || L.fail); }
        show('<p>' + (r.d.already ? L.already(s) : done) + '</p>');
      }, function () { btn.disabled = false; err(L.fail); });
    }
    function yes() {
      show(facts +
        '<label class="field"><span>' + L.name + '</span><input id="nm" autocomplete="name" maxlength="80" value="' + supName + '"></label>' +
        '<label class="field"><span>' + L.role + '</span><input id="rl" autocomplete="organization-title" maxlength="60" placeholder="' + esc(L.rolePh) + '"></label>' +
        '<label class="tick"><input type="checkbox" id="at"> <span>' + L.attest(s) + '</span></label>' +
        '<p class="err" id="err" role="alert" hidden></p>' +
        '<div class="choices"><button class="go" id="ok">' + L.confirm + '</button><button class="go ghost" id="bk">' + L.back + '</button></div>');
      document.getElementById('bk').onclick = ask;
      document.getElementById('ok').onclick = function () {
        var nm = document.getElementById('nm').value.trim();
        if (!nm) return err(L.needName);
        if (!document.getElementById('at').checked) return err(L.needAttest);
        submit(this, { answer: 'confirmed', name: nm, role: document.getElementById('rl').value.trim() }, L.doneYes(s));
      };
    }
    function wrong() {
      show(facts +
        '<label class="field"><span>' + L.noteLabel + '</span><textarea id="nt" rows="3" maxlength="400" placeholder="' + esc(L.notePh) + '"></textarea></label>' +
        '<p class="hc-fine" style="margin-top:4px">' + L.noteSeen(s) + '</p>' +
        '<label class="field"><span>' + L.name + '</span><input id="nm" autocomplete="name" maxlength="80" value="' + supName + '"></label>' +
        '<p class="err" id="err" role="alert" hidden></p>' +
        '<div class="choices"><button class="go" id="ok">' + L.send + '</button><button class="go ghost" id="bk">' + L.back + '</button></div>');
      document.getElementById('bk').onclick = ask;
      document.getElementById('ok').onclick = function () {
        var nt = document.getElementById('nt').value.trim(), nm = document.getElementById('nm').value.trim();
        if (!nt) return err(L.needNote);
        if (!nm) return err(L.needName);
        submit(this, { answer: 'disputed', note: nt, name: nm }, L.doneWrong(s));
      };
    }
    function unknown() {
      show('<p>' + L.unknownQ(s) + '</p>' +
        '<label class="tick"><input type="checkbox" id="bl"> <span>' + L.blockToo + '</span></label>' +
        '<p class="err" id="err" role="alert" hidden></p>' +
        '<div class="choices"><button class="go danger" id="ok">' + L.unknownBtn + '</button><button class="go ghost" id="bk">' + L.back + '</button></div>');
      document.getElementById('bk').onclick = ask;
      document.getElementById('ok').onclick = function () {
        var btn = this, blockToo = document.getElementById('bl').checked;
        btn.disabled = true;
        var p = blockToo ? call({ action: 'block', token: token }) : call({ action: 'answer', token: token, answer: 'declined' });
        p.then(function (r) {
          if (!r.ok) { btn.disabled = false; return err((r.d && r.d.error) || L.fail); }
          show('<p>' + (r.d.already ? L.already(s) : L.doneUnknown + (blockToo ? L.doneBlocked : '')) + '</p>');
        }, function () { btn.disabled = false; err(L.fail); });
      };
    }
    ask();
  }, function () { fail(); });
})();
