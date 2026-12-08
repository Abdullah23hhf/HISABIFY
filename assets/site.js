(function () {
  var TOLA = 11.6638038;
  var NISAB = { hanafi: { gold: 87.48, silver: 612.36 }, standard: { gold: 85, silver: 595 } };

  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function num(id) {
    var el = document.getElementById(id);
    if (!el) return 0;
    var v = parseFloat(el.value);
    return isFinite(v) && v > 0 ? v : 0;
  }
  function val(id, fallback) {
    var el = document.getElementById(id);
    return el ? el.value : fallback;
  }
  function money(n, cur) {
    var s = n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (cur ? cur.trim() + ' ' : '') + s;
  }
  function perGram(price, unit) {
    if (unit === 'tola') return price / TOLA;
    if (unit === '10g') return price / 10;
    return price;
  }
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }
  function bind(formId, fn) {
    var form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('input', fn);
    form.addEventListener('change', fn);
    form.addEventListener('submit', function (e) { e.preventDefault(); fn(); });
    fn();
  }

  /* Full Zakat calculator (calculators.html, index.html quick version) */
  bind('zakat-form', function () {
    var cur = val('z-cur', '');
    var unit = val('z-unit', 'gram');
    var gp = perGram(num('z-gold-price'), unit);
    var sp = perGram(num('z-silver-price'), unit);
    var std = NISAB[val('z-std', 'hanafi')] || NISAB.hanafi;

    var pureGold = num('z-g24') + num('z-g22') * 0.916 + num('z-g21') * 0.875 + num('z-g18') * 0.75;
    var goldValue = pureGold * gp;
    var silverValue = num('z-silver') * sp;
    var cash = num('z-cash') + num('z-bank') + num('z-foreign');
    var invest = num('z-shares') + num('z-funds') + num('z-crypto');
    var business = num('z-stock') + num('z-receivable') + num('z-lent') + num('z-other');
    var assets = goldValue + silverValue + cash + invest + business;
    var debts = num('z-debt') + num('z-bills') + num('z-install');
    var net = Math.max(assets - debts, 0);

    var mode = val('z-nisab', 'silver');
    var onlyGold = goldValue > 0 && silverValue + cash + invest + business === 0;
    var basis = mode === 'gold' ? 'gold' : mode === 'auto' ? (onlyGold ? 'gold' : 'silver') : 'silver';
    var nisab = basis === 'gold' ? std.gold * gp : std.silver * sp;
    var due = nisab > 0 && net >= nisab ? net * 0.025 : 0;

    setText('r-assets', money(assets, cur));
    setText('r-debts', money(debts, cur));
    setText('r-net', money(net, cur));
    setText('r-nisab', nisab > 0 ? money(nisab, cur) + ' (' + basis + ')' : 'Enter prices');
    setText('r-due', money(due, cur));
    var status = '';
    if (nisab <= 0) status = 'Enter today\u2019s gold and silver price to check the nisab.';
    else if (net >= nisab) status = 'Your net wealth is above the nisab. If you have held it for a full lunar year, Zakat of 2.5% is due.';
    else status = 'Your net wealth is below the nisab, so Zakat is not due on this calculation.';
    setText('r-status', status);
  });

  /* Nisab calculator (nisab.html) */
  bind('nisab-form', function () {
    var cur = val('n-cur', '');
    var unit = val('n-unit', 'gram');
    var gp = perGram(num('n-gold'), unit);
    var sp = perGram(num('n-silver'), unit);
    var std = NISAB[val('n-std', 'hanafi')] || NISAB.hanafi;
    setText('n-gold-out', gp ? money(std.gold * gp, cur) : '\u2014');
    setText('n-silver-out', sp ? money(std.silver * sp, cur) : '\u2014');
    setText('n-gold-w', std.gold + ' g (' + (std.gold / TOLA).toFixed(2) + ' tola)');
    setText('n-silver-w', std.silver + ' g (' + (std.silver / TOLA).toFixed(2) + ' tola)');
  });

  /* Gold karat calculator (smart.html) */
  bind('karat-form', function () {
    var cur = val('k-cur', '');
    var w = num('k-weight');
    if (val('k-wunit', 'gram') === 'tola') w = w * TOLA;
    var purity = parseFloat(val('k-karat', '1')) || 1;
    var gp = perGram(num('k-price'), val('k-punit', 'gram'));
    var pure = w * purity;
    var value = pure * gp;
    setText('k-pure', pure.toFixed(3) + ' g (' + (pure / TOLA).toFixed(3) + ' tola)');
    setText('k-value', money(value, cur));
    setText('k-zakat', money(value * 0.025, cur));
  });

  /* Ushr calculator (calculators.html) */
  bind('ushr-form', function () {
    var cur = val('u-cur', '');
    var v = num('u-value');
    var rate = parseFloat(val('u-irrigation', '0.1')) || 0.1;
    setText('u-due', money(v * rate, cur));
    setText('u-rate', (rate * 100) + '%');
  });
})();
