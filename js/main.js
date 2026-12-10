(function () {
  var toggle = document.getElementById('menu-toggle'), nav = document.getElementById('main-nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  });

  var copy = document.getElementById('copy-email'), email = document.getElementById('email');
  if (copy && email) copy.addEventListener('click', function () {
    function selectIt() { var r = document.createRange(); r.selectNodeContents(email); var s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = 'Selected'; }
    if (!navigator.clipboard) return selectIt();
    navigator.clipboard.writeText(email.textContent).then(function () { copy.textContent = 'Copied'; }, selectIt);
  });

  var form = document.getElementById('contact-form'), status = document.getElementById('cf-status');
  var submit = form && form.querySelector('button[type=submit]');
  function say(msg) { status.textContent = msg; status.hidden = false; }
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var endpoint = form.getAttribute('data-endpoint');
    if (!endpoint) {
      /* No form service configured: open the visitor's email app instead. */
      var body = form.elements.message.value + '\n\n' + form.elements.name.value + '\n' + form.elements.email.value;
      var a = document.createElement('a');
      a.href = 'mailto:contact@cloudatlassolutions.com?subject=' + encodeURIComponent(form.elements.subject.value) + '&body=' + encodeURIComponent(body);
      a.click();
      say('Thanks, your message has been sent. A team member will get back to you soon.');
      return;
    }
    submit.disabled = true; submit.textContent = 'Sending…';
    fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () { form.reset(); say('Thanks, your message has been sent. A team member will get back to you soon.'); },
            function () { say('Sorry, your message could not be sent. Please email us at contact@cloudatlassolutions.com.'); })
      .then(function () { submit.disabled = false; submit.textContent = 'Send message'; });
  });

  /* Globe: a simplified orthographic dot map, turning slowly around Florida. Only on pages that have it. */
  if (!document.getElementById('globe')) return;
  var POLYS = [
    [[-168,66],[-156,71],[-128,70],[-110,68],[-95,68],[-94,60],[-85,56],[-80,52],[-78,60],[-65,60],[-56,52],[-65,45],[-70,42],[-75,37],[-81,31],[-80,25.5],[-82,27],[-83,30],[-90,29.5],[-97,27],[-97,21],[-90,21],[-87,21],[-88,16],[-83,15],[-83,10],[-78,8],[-82,7.5],[-90,13],[-96,16],[-105,20],[-110,24],[-113,31],[-117,33],[-123,40],[-125,49],[-135,58],[-150,60],[-165,55],[-160,60]],
    [[-120,72],[-80,74],[-70,82],[-95,80]],
    [[-55,60],[-44,60],[-22,70],[-20,80],[-60,82],[-70,77],[-55,70]],
    [[-85,22],[-75,20],[-74,20.5],[-80,23]],
    [[-74,19],[-68.5,18.5],[-70,20],[-73,20]],
    [[-78,8],[-72,12],[-62,10],[-52,5],[-50,0],[-35,-6],[-39,-15],[-41,-22],[-48,-26],[-58,-36],[-65,-42],[-68,-52],[-73,-52],[-73,-38],[-70,-18],[-76,-14],[-81,-5],[-80,1]],
    [[-17,15],[-16,22],[-6,35],[10,37],[11,33],[20,31],[32,31],[37,20],[43,12],[51,12],[40,-4],[40,-15],[33,-25],[27,-34],[18,-34],[12,-17],[13,-5],[9,4],[-8,4]],
    [[-9,37],[-9,43],[-1,44],[-4,48],[5,53],[9,57],[5,59],[15,68],[28,71],[40,67],[70,72],[105,77],[140,73],[180,68],[170,60],[155,58],[135,54],[130,42],[122,40],[122,30],[110,20],[105,10],[100,13],[98,8],[92,22],[80,13],[77,8],[72,20],[60,25],[57,20],[45,13],[35,28],[36,36],[26,38],[22,37],[18,40],[12,44],[8,44],[0,39],[-5,36]],
    [[-6,50],[1,51],[-2,58],[-6,57]],
    [[-24,64],[-14,64],[-15,66.5],[-23,66.5]],
    [[114,-22],[130,-12],[142,-11],[153,-27],[148,-38],[138,-35],[115,-34]]
  ];
  function inside(x, y, p) {
    var c = false;
    for (var i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    }
    return c;
  }
  var LAND = [], step = 2.4;
  for (var la0 = -56; la0 <= 82; la0 += step) {
    var n = Math.max(1, Math.round(360 * Math.cos(la0 * Math.PI / 180) / step));
    for (var k = 0; k < n; k++) {
      var lo0 = -180 + k * 360 / n;
      for (var m = 0; m < POLYS.length; m++) { if (inside(lo0, la0, POLYS[m])) { LAND.push(la0, lo0); break; } }
    }
  }

  var canvas = document.getElementById('globe'), ctx = canvas.getContext('2d');
  var rad = Math.PI / 180, HOME = [29.19, -82.14];
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth || 680;
    canvas.width = canvas.height = Math.round(w * d);
    return w * d;
  }
  var S = size();
  addEventListener('resize', function () { S = size(); if (still) draw(0); });

  function draw(t) {
    var c = S / 2, R = S * 0.46, lon0 = (-70 + Math.sin(t / 9000) * 22) * rad, lat0 = 18 * rad;
    var sa = Math.sin(lat0), ca = Math.cos(lat0);
    function project(lat, lon) {
      var p = lat * rad, l = lon * rad - lon0, cp = Math.cos(p), sp = Math.sin(p), cl = Math.cos(l);
      var z = sa * sp + ca * cp * cl;
      return [c + R * cp * Math.sin(l), c - R * (ca * sp - sa * cp * cl), z];
    }
    ctx.clearRect(0, 0, S, S);
    var g = ctx.createRadialGradient(c - R * .3, c - R * .35, R * .1, c, c, R);
    g.addColorStop(0, 'rgba(46,110,180,.5)'); g.addColorStop(1, 'rgba(10,38,76,.75)');
    ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(127,193,245,.55)'; ctx.lineWidth = S / 500; ctx.stroke();

    ctx.strokeStyle = 'rgba(127,193,245,.16)'; ctx.lineWidth = S / 900;
    function line(fn, a, b) {
      ctx.beginPath(); var pen = false;
      for (var i = a; i <= b; i += 3) {
        var q = fn(i);
        if (q[2] > 0) { pen ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); pen = true; } else pen = false;
      }
      ctx.stroke();
    }
    for (var la = -60; la <= 60; la += 30) (function (L) { line(function (i) { return project(L, i); }, -180, 180); })(la);
    for (var lo = -180; lo < 180; lo += 30) (function (L) { line(function (i) { return project(i, L); }, -90, 90); })(lo);

    var r = S / 300;
    ctx.fillStyle = '#b9dcf8';
    for (var i = 0; i < LAND.length; i += 2) {
      var q = project(LAND[i], LAND[i + 1]);
      if (q[2] <= 0.02) continue;
      ctx.globalAlpha = 0.3 + 0.6 * q[2];
      ctx.fillRect(q[0] - r / 2, q[1] - r / 2, r, r);
    }
    ctx.globalAlpha = 1;

    var h = project(HOME[0], HOME[1]);
    if (h[2] > 0) {
      var pulse = still ? .4 : (t / 2600) % 1;
      ctx.beginPath(); ctx.arc(h[0], h[1], S * (.012 + .05 * pulse), 0, 7);
      ctx.strokeStyle = 'rgba(255,255,255,' + (1 - pulse) * .9 + ')'; ctx.lineWidth = S / 400; ctx.stroke();
      ctx.beginPath(); ctx.arc(h[0], h[1], S * .009, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill();
    }
  }
  if (still) { draw(0); return; }
  var last = 0;
  function loop(t) { if (t - last > 33) { draw(t); last = t; } requestAnimationFrame(loop); }
  draw(0); requestAnimationFrame(loop);
})();
