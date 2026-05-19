(function(){
  var html = document.documentElement;

  /* ── THEME TOGGLE ── */
  var themeBtn = document.getElementById('themeToggle');
  // Restore saved preference
  var saved = localStorage.getItem('kb-theme');
  if(saved){ html.setAttribute('data-theme', saved); }
  themeBtn.addEventListener('click', function(){
    var next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('kb-theme', next);
  });

  /* ── CURSOR ──
     Cursor elements sit outside #intro/#main so they are always visible.
     z-index:10000 keeps them above the intro overlay (z:1000).
  */
  var cur = document.getElementById('cursor');
  var ring = document.getElementById('cursorRing');
  var cx = 0, cy = 0, rx = 0, ry = 0;
  if(window.innerWidth > 768){
    document.addEventListener('mousemove', function(e){
      cx = e.clientX; cy = e.clientY;
      cur.style.left = cx+'px'; cur.style.top = cy+'px';
    });
    (function loop(){
      rx += (cx - rx) * .1;
      ry += (cy - ry) * .1;
      ring.style.left = Math.round(rx)+'px';
      ring.style.top  = Math.round(ry)+'px';
      requestAnimationFrame(loop);
    })();
  }
  function bindCursorHover(){
    document.querySelectorAll('a,button,.proj-card,.skill,.contact-row').forEach(function(el){
      el.addEventListener('mouseenter', function(){ cur.classList.add('big'); });
      el.addEventListener('mouseleave', function(){ cur.classList.remove('big'); });
    });
  }

  /* ── INTRO → MAIN ──
     Nav links use normal href="#section" anchor scroll.
     The only issue was #main having opacity:0 — links still work because
     the sections exist in the DOM; opacity doesn't block scroll-to.
     We just need to make sure smooth scroll fires AFTER intro hides.
  */
  var INTRO_DURATION = 3800; // ms — matches CSS animation end
  setTimeout(function(){
    var main = document.getElementById('main');
    var intro = document.getElementById('intro');
    main.classList.add('visible');
    initReveal();
    initNav();
    bindCursorHover();
    setTimeout(function(){ intro.style.display = 'none'; }, 800);
  }, INTRO_DURATION);

  /* Nav links that are clicked DURING the intro should wait, then scroll */
  document.querySelectorAll('.nav-links a').forEach(function(a){
    a.addEventListener('click', function(e){
      var target = a.getAttribute('href');
      if(!target || target === '#') return;
      var el = document.querySelector(target);
      if(!el) return;
      e.preventDefault();
      closeNav();
      var introEl = document.getElementById('intro');
      var doScroll = function(){
        el.scrollIntoView({behavior:'smooth', block:'start'});
      };
      // If intro is still visible, wait for it to finish then scroll
      if(introEl && introEl.style.display !== 'none'){
        var remaining = INTRO_DURATION - performance.now();
        setTimeout(doScroll, Math.max(remaining + 900, 0));
      } else {
        doScroll();
      }
    });
  });

  /* ── NAV SCROLL STYLE ── */
  function initNav(){
    var nav = document.getElementById('nav');
    window.addEventListener('scroll', function(){
      nav.classList.toggle('scrolled', window.scrollY > 50);
    }, {passive:true});
  }

  /* ── HAMBURGER ── */
  var ham = document.getElementById('ham');
  var nl  = document.getElementById('navLinks');
  ham.addEventListener('click', function(){
    var open = ham.classList.toggle('open');
    nl.classList.toggle('open', open);
    ham.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  window.closeNav = function(){
    ham.classList.remove('open');
    nl.classList.remove('open');
    ham.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  /* ── SCROLL REVEAL — triggers every time element enters viewport ── */
  function initReveal(){
    var els = document.querySelectorAll('.reveal,.reveal-x');
    if(!('IntersectionObserver' in window)){
      els.forEach(function(el){ el.classList.add('in'); });
      return;
    }
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add('in');
        } else {
          e.target.classList.remove('in');
        }
      });
    },{threshold:0.08, rootMargin:'0px 0px -30px 0px'});
    els.forEach(function(el){ obs.observe(el); });
  }

})();