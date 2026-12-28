// GO Taxi: izbira cilja na zemljevidu in sestavljanje naročila
(() => {
  const en = document.documentElement.lang === 'en';
  const TEL = '+38641622226', MAIL = 'info@gotaxi.si';
  const T = en ? {
    izbrano: 'Selected', naroci: 'Book a ride',
    pozdrav: 'Hello, I would like a taxi ride. Please send me the price and confirm the time.', od: 'From', do_: 'To', kdaj: 'When', povratek: 'Return', potniki: 'Passengers',
    sedezi: 'Child seats', zival: 'Pet in a carrier', telefon: 'Phone', opomba: 'Note', ob: 'at', zadeva: 'Taxi enquiry',
    manjka: { od: 'Enter the pick-up address.', do: 'Enter the destination.', datum: 'Choose a date.', ura: 'Choose a time.', povratek_datum: 'Choose the return date.', povratek_ura: 'Choose the return time.', telefon: 'Enter your phone number.' },
    telNap: 'Check the phone number.', preteklo: 'This date and time have already passed.', prej: 'The return must be after the outbound ride.',
    popravi: 'Complete the marked fields.', sms: 'Your messaging app should open with the text ready. The ride is booked once we confirm it.',
    mail: 'Your email app should open with the text ready. If it does not, call +386 41 622 226. The ride is booked once we confirm it.'
  } : {
    izbrano: 'Izbrano', naroci: 'Naročite prevoz',
    pozdrav: 'Pozdravljeni, zanima me prevoz. Prosim za ceno in potrditev termina.', od: 'Od', do_: 'Do', kdaj: 'Kdaj', povratek: 'Povratek', potniki: 'Potniki',
    sedezi: 'Otroški sedeži', zival: 'Žival v kletki', telefon: 'Telefon', opomba: 'Opomba', ob: 'ob', zadeva: 'Povpraševanje za prevoz',
    manjka: { od: 'Vpišite naslov, kjer vas poberemo.', do: 'Vpišite cilj vožnje.', datum: 'Izberite datum.', ura: 'Izberite uro.', povratek_datum: 'Izberite datum povratka.', povratek_ura: 'Izberite uro povratka.', telefon: 'Vpišite svojo telefonsko številko.' },
    telNap: 'Preverite telefonsko številko.', preteklo: 'Ta datum in ura sta že mimo.', prej: 'Povratek mora biti po odhodu.',
    popravi: 'Dopolnite označena polja.', sms: 'Odpreti bi se morala aplikacija za sporočila s pripravljenim besedilom. Prevoz je naročen, ko ga potrdimo.',
    mail: 'Odpreti bi se moral vaš e-poštni program s pripravljenim besedilom. Če se ne odpre, pokličite 041 622 226. Prevoz je naročen, ko ga potrdimo.'
  };
  const $ = s => document.querySelector(s);
  const f = $('#obrazec'), karta = $('.karta'), izpis = $('#besedilo'), stanje = $('#stanje');

  /* Zemljevid: dotik kraja ga označi in vpiše v naročilo */
  let zadnji = '';
  function izberi(g) {
    document.querySelectorAll('.cilj').forEach(c => { c.setAttribute('aria-pressed', c === g); $('#k-' + c.dataset.id).classList.toggle('izbran', c === g); });
    // Kar je obiskovalec vpisal sam, ostane
    if (!f.do.value || f.do.value === zadnji) { f.do.value = g.dataset.polno; napaka(f.do, ''); }
    zadnji = g.dataset.polno;
    $('#cilj-ime').textContent = `${T.izbrano}: ${g.dataset.polno}`;
    $('#naroci-napis').textContent = `${T.naroci} ${g.dataset.kam}`;
    osvezi();
  }
  document.querySelectorAll('.cilj').forEach(g => g.addEventListener('click', () => izberi(g)));
  $('#naroci').addEventListener('click', () => {
    if (zadnji) { f.do.value = zadnji; napaka(f.do, ''); osvezi(); }
    setTimeout(() => f.od.focus({ preventScroll: true }), 600);
  });

  // Napisi se umaknejo točkam, cestam in drug drugemu; brez ovir ostanejo, kjer so
  function razporedi() {
    const svg = $('.ceste'), o = svg.getBoundingClientRect(), k = o.width / svg.viewBox.baseVal.width, sir = document.documentElement.clientWidth;
    const napisi = [...document.querySelectorAll('.cilj')].filter(c => c.offsetWidth);
    const prej = ['kranj', 'bled', 'ljubljana', 'brnik'], vrsta = c => (prej.indexOf(c.dataset.id) + 1 || 9);
    napisi.sort((a, b) => vrsta(a) - vrsta(b));
    const krog = c => $('#k-' + c.dataset.id);
    const vidnost = (c, v) => { c.style.visibility = krog(c).style.visibility = v; };
    napisi.forEach(c => { c.style.translate = ''; vidnost(c, ''); });
    const videno = new Set(), pike = [];
    document.querySelectorAll('.cesta').forEach(c => {
      if (getComputedStyle(c).display === 'none') return;
      const t = c.getAttribute('d').slice(1).split('L').map(q => q.split(' ').map(Number));
      t.forEach(([x, y], i) => {
        const [a, b] = t[i + 1] || [x, y], n = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) * k / 5));
        for (let j = 0; j < n; j++) {
          const px = o.left + (x + (a - x) * j / n) * k, py = o.top + (y + (b - y) * j / n) * k, kl = Math.round(px / 4) * 1e4 + Math.round(py / 4);
          if (!videno.has(kl)) { videno.add(kl); pike.push([px, py]); }
        }
      });
    });
    const tocke = napisi.map(c => { const r = krog(c).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
    const okvir = c => { const r = c.getBoundingClientRect(); const v = Math.max(0, (r.height - 18) / 2); return [r.left + 6, r.top + v, r.right - 6, r.bottom - v]; };
    const izhodisca = new Map(napisi.map(c => [c, okvir(c)]));
    const mesta = new Map();
    const cez = (r, q, m) => r[0] < q[2] + m && r[2] > q[0] - m && r[1] < q[3] + m && r[3] > q[1] - m;
    const sredina = c => { const p = krog(c).getBoundingClientRect(); return [p.left + p.width / 2, p.top + p.height / 2]; };
    const ovire = (c, r) => {
      let n = 0;
      for (const [d, q] of mesta) if (d !== c && cez(r, q, 2)) n += 60;
      const vrzel = (a, b) => Math.hypot(Math.max(r[0] - a, 0, a - r[2]), Math.max(r[1] - b, 0, b - r[3])), s = sredina(c), moja = vrzel(...s);
      for (const q of tocke) {
        if (cez(r, q, -1)) n += 50;
        // Napis mora biti najbližje svoji točki, ne sosednji
        const a = (q[0] + q[2]) / 2, b = (q[1] + q[3]) / 2;
        if (Math.hypot(a - s[0], b - s[1]) > 1 && vrzel(a, b) < moja + 3) n += 6;
      }
      if (r[0] < 6 || r[2] > sir - 6) n += 60;
      for (const [x, y] of pike) if (x > r[0] - 4 && x < r[2] + 4 && y > r[1] - 3 && y < r[3] + 3) n += .6;
      return n;
    };
    // Prvi po vrsti imajo prednost; drugi krog upošteva še tiste, ki so prišli za njimi
    for (const zadnjic of [false, true]) for (const c of napisi) {
      const r = izhodisca.get(c), zdaj = ovire(c, r), [px, py] = sredina(c);
      let naj = [zdaj * 20, 0, 0, r];
      for (let y = -96; y <= 96; y += 6) for (let x = -160; x <= 160; x += 8) {
        const n = [r[0] + x, r[1] + y, r[2] + x, r[3] + y];
        // Napis ostane tik ob svoji točki
        const vrzel = Math.hypot(Math.max(n[0] - px, 0, px - n[2]), Math.max(n[1] - py, 0, py - n[3]));
        const cena = Math.max(0, vrzel - 18) * 6 + Math.hypot(x, y) * .2;
        if (cena < naj[0] && (x || y)) { const v = cena + ovire(c, n) * 20; if (v < naj[0]) naj = [v, x, y, n]; }
      }
      mesta.set(c, naj[3]);
      c.style.translate = `${naj[1]}px ${naj[2]}px`;
      // Kadar v gneči ob točki ni prostora, kraj raje skrijemo, kot da bi napis kazal drugam
      const [l, g, d, s] = naj[3];
      if (zadnjic && Math.hypot(Math.max(l - px, 0, px - d), Math.max(g - py, 0, py - s)) > Math.max(40, 70 * k)) { vidnost(c, 'hidden'); mesta.delete(c); }
    }
  }
  new ResizeObserver(razporedi).observe(karta);
  document.fonts.ready.then(razporedi);

  /* Sporočilo */
  const kdaj = (d, u) => {
    if (!d) return '…';
    const dan = new Date(d + 'T12:00').toLocaleDateString(en ? 'en-GB' : 'sl-SI', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
    return dan + (u ? ` ${T.ob} ${en ? u : u.replace(':', '.').replace(/^0/, '')}` : '');
  };
  const povratno = () => f.smer.value === 'povratno';
  function besedilo() {
    const v = n => f[n].value.trim();
    const vr = [T.pozdrav, '', `${T.od}: ${v('od') || '…'}`, `${T.do_}: ${v('do') || '…'}`, `${T.kdaj}: ${kdaj(v('datum'), v('ura'))}`];
    if (povratno()) vr.push(`${T.povratek}: ${kdaj(v('povratek_datum'), v('povratek_ura'))}`);
    vr.push(`${T.potniki}: ${v('potniki')}`);
    if (v('sedezi') !== '0') vr.push(`${T.sedezi}: ${v('sedezi')}`);
    if (f.zival.checked) vr.push(T.zival);
    if (v('opomba')) vr.push(`${T.opomba}: ${v('opomba')}`);
    vr.push(`${T.telefon}: ${v('telefon') || '…'}`);
    return vr.join('\n');
  }
  function osvezi() {
    $('#povratek').hidden = !povratno();
    if (izpis) izpis.textContent = besedilo();
  }

  /* Preverjanje */
  function napaka(p, t) {
    const e = document.getElementById(p.id + '-n');
    if (!e) return;
    e.textContent = t; e.hidden = !t;
    t ? p.setAttribute('aria-invalid', 'true') : p.removeAttribute('aria-invalid');
  }
  function preveri() {
    let prva = null;
    const slabo = (p, t) => { napaka(p, t); prva ||= p; };
    const imena = ['od', 'do', 'datum', 'ura', ...(povratno() ? ['povratek_datum', 'povratek_ura'] : []), 'telefon'];
    imena.forEach(n => f[n].value.trim() ? napaka(f[n], '') : slabo(f[n], T.manjka[n]));
    const odhod = f.datum.value && f.ura.value && new Date(`${f.datum.value}T${f.ura.value}`);
    if (odhod && odhod < new Date()) slabo(f.datum, T.preteklo);
    if (povratno() && odhod && f.povratek_datum.value && f.povratek_ura.value && new Date(`${f.povratek_datum.value}T${f.povratek_ura.value}`) <= odhod) slabo(f.povratek_datum, T.prej);
    if (f.telefon.value.trim() && !/^\+?[\d ()\/-]{6,20}$/.test(f.telefon.value.trim())) slabo(f.telefon, T.telNap);
    if (prva) { povej(T.popravi, 'napaka'); prva.focus(); }
    return !prva;
  }
  const povej = (t, s = '') => { stanje.textContent = t; stanje.dataset.s = s; };

  f.addEventListener('input', e => { if (e.target.id) napaka(e.target, ''); osvezi(); if (stanje.dataset.s === 'napaka') povej(''); });
  f.addEventListener('submit', e => e.preventDefault());
  document.querySelectorAll('[data-poslji]').forEach(g => g.addEventListener('click', () => {
    if (!preveri()) return;
    const b = besedilo(), nacin = g.dataset.poslji;
    if (nacin === 'sms') { location.href = `sms:${TEL}?&body=${encodeURIComponent(b)}`; povej(T.sms); }
    if (nacin === 'mail') { location.href = `mailto:${MAIL}?subject=${encodeURIComponent(T.zadeva)}&body=${encodeURIComponent(b.replace(/\n/g, '\r\n'))}`; povej(T.mail); }
  }));

  const z = new Date(), danes = new Date(z - z.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  f.datum.min = f.povratek_datum.min = danes;

  /* Vrstica za klic je vidna, kadar gumba na naslovnici nista */
  new IntersectionObserver(([v]) => $('.vrstica').classList.toggle('vidna', !v.isIntersecting)).observe($('.dejanja'));
})();
