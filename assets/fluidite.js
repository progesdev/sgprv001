/* SGPR — Navigation mobile et comportement des vidéos existantes. */
(function(){
  var reduce=window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO="IntersectionObserver" in window;

  /* ---------- 4. Navbar mobile : lien actif visible ---------- */
  var nav=document.querySelector('header.sgpr-shared-nav');
  var active=nav&&nav.querySelector('a.active');
  if(nav&&active&&nav.scrollWidth>nav.clientWidth){
    var over=active.offsetLeft+active.offsetWidth-nav.clientWidth;
    if(over>0)nav.scrollLeft=over;
  }

  /* ---------- 5. Vidéos (page Nouveautés) ---------- */
  /* Lecture automatique, sans son, en boucle et sans barre de contrôle.
     Un clic sur une vidéo affiche sa barre de contrôle (lecture, son, plein écran). */
  var videos=[].slice.call(document.querySelectorAll('video[data-sgpr-video]'));
  function tryPlay(v){v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){v.controls=true;});}
  videos.forEach(function(v){
    v.muted=true;
    v.addEventListener('click',function(e){
      if(!v.controls){e.preventDefault();v.controls=true;v.classList.add('nv-open');}
    });
    /* Si le son est activé sur une vidéo, les autres repassent en muet */
    v.addEventListener('volumechange',function(){
      if(!v.muted)videos.forEach(function(o){if(o!==v)o.muted=true;});
    });
    /* Mise en pause manuelle respectée : la vidéo ne repart pas toute seule */
    v.addEventListener('pause',function(){
      if(v.__sxAuto){v.__sxAuto=false;return;}      /* pause automatique (hors écran) */
      v.__sxUserPaused=v.controls;
    });
    v.addEventListener('play',function(){v.__sxUserPaused=false;});
  });
  if(reduce){
    /* Animations réduites demandées : pas de lecture automatique */
    videos.forEach(function(v){v.removeAttribute('autoplay');v.pause();v.controls=true;});
  }else if(videos.length&&hasIO){
    /* Ne lit que les vidéos visibles à l'écran (économie de batterie et de données) */
    var vio=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var v=e.target;
        if(e.isIntersecting){if(v.paused&&!v.__sxUserPaused)tryPlay(v);}
        else if(!v.paused){v.__sxAuto=true;v.pause();}
      });
    },{threshold:0,rootMargin:'-10% 0px -10% 0px'});
    videos.forEach(function(v){vio.observe(v);});
  }else{
    videos.forEach(tryPlay);
  }
})();
