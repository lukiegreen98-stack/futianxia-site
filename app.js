(function(){
  var D=document, $=function(s,r){return (r||D).querySelector(s)}, $$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
  var views=['home','about-2027','gallery','tickets','contact'];
  var years={'y2024':1,'y2025':1,'y2026':1};

  function showYear(y){
    $$('.year').forEach(function(e){e.classList.toggle('is-on',e.id===y)});
    $$('.tabs button').forEach(function(b){b.classList.toggle('is-on',b.dataset.y===y)});
  }
  function route(){
    var h=(location.hash||'#home').slice(1), v=h, y=null, anchor=null;
    if(years[h]){v='gallery';y=h}
    else if(views.indexOf(h)<0){anchor=D.getElementById(h);v=anchor?(anchor.closest('.view')||{}).id||'home':'home'}
    $$('.view').forEach(function(e){e.classList.toggle('is-on',e.id===v)});
    $$('.nav li a').forEach(function(a){a.classList.toggle('is-on',a.getAttribute('href')==='#'+v)});
    D.body.classList.remove('open');
    if(y){showYear(y);setTimeout(function(){window.scrollTo(0,0)},30)}
    if(anchor&&anchor.id!==v){anchor.scrollIntoView()} else {window.scrollTo(0,0)}
    $$('video').forEach(function(x){try{x.pause()}catch(e){}});
    onScroll(); observe();
  }
  window.addEventListener('hashchange',route);

  $('.burger').addEventListener('click',function(){D.body.classList.toggle('open')});
  $$('.tabs button').forEach(function(b){b.addEventListener('click',function(){showYear(b.dataset.y);var t=$('.tabs');window.scrollTo(0,t.offsetTop-$('.nav').offsetHeight+1)})});

  $$('.lang').forEach(function(a){a.addEventListener('click',function(){a.href=a.getAttribute('href').split('#')[0]+(location.hash||'')})});
  var nav=$('.nav'), hero=$('.hero');
  function onScroll(){
    var onHome=$('#home').classList.contains('is-on');
    nav.classList.toggle('on-red', onHome && window.scrollY < hero.offsetHeight - nav.offsetHeight - 8);
  }
  window.addEventListener('scroll',onScroll,{passive:true});

  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
  function observe(){$$('.view.is-on .rv:not(.in)').forEach(function(e){io?io.observe(e):e.classList.add('in')})}

  /* lightbox — swipe on touch; arrows/keyboard still work; no loop on swipe (rubber-band at ends) */
  var lb=$('.lb'), lbStage=$('.lb-stage',lb), lbTrack=$('.lb-track',lb), lbSlides=$$('.lb-slide',lb), lbC=$('.c',lb), set=[], idx=0;
  var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced) lb.classList.add('rm');
  function itemAt(i){return (i>=0&&i<set.length)?set[i]:null}
  /* Use pixel offsets, not %: WebKit resolves translateX(%) against a box
     about twice the track width, so -33.333% shows the NEXT slide. */
  function stageW(){return (lbStage&&lbStage.clientWidth)||(lb&&lb.clientWidth)||window.innerWidth}
  function restX(){return -stageW()}
  function layoutTrack(){
    var w=stageW(); if(!w) return;
    lbTrack.style.width=(w*3)+'px';
    lbSlides.forEach(function(s){
      s.style.width=w+'px';
      s.style.flex='0 0 '+w+'px';
      s.style.maxWidth=w+'px';
    });
  }
  function setTrack(xPx, extraPx, anim){
    lbTrack.classList.toggle('no-anim', !anim || reduced);
    lbTrack.style.transform='translate3d('+(xPx+(extraPx||0))+'px,0,0)';
  }
  function draw(){
    var cur=set[idx], prev=itemAt(idx-1), next=itemAt(idx+1);
    function fill(el, item, hidden){
      if(item){el.src=item.dataset.full;el.alt=item.dataset.alt||'';el.removeAttribute('aria-hidden')}
      else{el.removeAttribute('src');el.alt='';el.setAttribute('aria-hidden','true')}
      if(hidden) el.setAttribute('aria-hidden','true');
    }
    fill(lbSlides[0], prev, true);
    fill(lbSlides[1], cur, false);
    if(cur) lbSlides[1].classList.add('is-current');
    fill(lbSlides[2], next, true);
    lbC.textContent=(cur&&cur.dataset.cap?cur.dataset.cap+'　':'')+(idx+1)+' / '+set.length;
    lb.dataset.idx=String(idx);
    layoutTrack();
    setTrack(restX(), 0, false);
    lbStage.style.transform='';
    lbStage.style.opacity='';
  }
  function open(el){
    var group=el.dataset.lb;
    set=$$('[data-lb="'+group+'"]');
    idx=set.indexOf(el);
    if(idx<0) idx=0;
    lb.classList.add('is-on');
    D.body.style.overflow='hidden';
    draw();
  }
  function close(){lb.classList.remove('is-on');D.body.style.overflow='';lbSlides.forEach(function(im){im.removeAttribute('src');im.alt=''});setTrack(restX(),0,false)}
  function step(d){
    var n=idx+d;
    if(n<0) n=set.length-1;
    else if(n>=set.length) n=0;
    idx=n;draw();
  }
  var moveGen=0;
  function go(d){
    var n=idx+d;
    if(n<0||n>=set.length){setTrack(restX(),0,true);return}
    if(reduced){idx=n;draw();return}
    var my=++moveGen;
    setTrack(restX()+(-d*stageW()), 0, true);
    var finished=false;
    var done=function(){
      if(finished||my!==moveGen) return;
      finished=true;
      lbTrack.removeEventListener('transitionend', done);
      idx=n;draw();
    };
    lbTrack.addEventListener('transitionend', done);
    setTimeout(done, 420);
  }
  function activate(el, ev){
    if(!el||lb.classList.contains('is-on')) return;
    if(ev&&ev.preventDefault) ev.preventDefault();
    open(el);
  }
  D.addEventListener('click',function(ev){
    var t=ev.target.closest('[data-lb]'); if(!t) return;
    activate(t, ev);
  });
  /* iOS / WebKit: a tap on a bare <img> often has no click, only pointer/touch */
  var ptrDown=null;
  D.addEventListener('pointerdown',function(ev){
    var t=ev.target.closest('[data-lb]');
    ptrDown=t?{el:t,x:ev.clientX,y:ev.clientY}:null;
  });
  D.addEventListener('pointerup',function(ev){
    if(!ptrDown||ev.pointerType==='mouse') return;
    var t=ev.target.closest('[data-lb]');
    var dx=Math.abs(ev.clientX-ptrDown.x), dy=Math.abs(ev.clientY-ptrDown.y);
    var el=ptrDown.el; ptrDown=null;
    if(!t||t!==el||dx>12||dy>12) return;
    activate(el, ev);
  });
  $('.x',lb).addEventListener('click',close);
  $('.p',lb).addEventListener('click',function(){step(-1)});
  $('.nx',lb).addEventListener('click',function(){step(1)});
  var justSwiped=false;
  lb.addEventListener('click',function(e){if(justSwiped){justSwiped=false;e.preventDefault();e.stopPropagation();return}if(e.target===lb) close()});
  D.addEventListener('keydown',function(e){if(!lb.classList.contains('is-on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});

  /* pointer / touch swipe */
  var swipe={on:false, axis:0, x0:0, y0:0, t0:0, lastX:0, lastY:0, lastT:0, id:null};
  function rubber(dx){var s=Math.abs(dx);return (dx<0?-1:1)*s*0.32*Math.exp(-s/420)}
  function onDown(x,y,id,target){
    if(!lb.classList.contains('is-on')) return;
    if(target&&target.closest&&target.closest('.lb button')) return;
    swipe.on=true; swipe.axis=0; swipe.x0=x; swipe.y0=y; swipe.t0=Date.now();
    swipe.lastX=x; swipe.lastY=y; swipe.lastT=swipe.t0; swipe.id=id;
    setTrack(restX(),0,false);
  }
  function onMove(x,y,ev){
    if(!swipe.on) return;
    var dx=x-swipe.x0, dy=y-swipe.y0;
    if(!swipe.axis){
      if(Math.abs(dx)<8 && Math.abs(dy)<8) return;
      if(Math.abs(dx)>Math.abs(dy)*1.15) swipe.axis='x';
      else if(Math.abs(dy)>Math.abs(dx)*1.15) swipe.axis='y';
      else return;
    }
    swipe.lastX=x; swipe.lastY=y; swipe.lastT=Date.now();
    if(swipe.axis==='x'){
      if(ev&&ev.preventDefault) ev.preventDefault();
      var off=dx;
      if((dx>0&&idx===0)||(dx<0&&idx===set.length-1)) off=rubber(dx);
      setTrack(restX(), off, false);
    } else if(swipe.axis==='y' && dy>0){
      if(ev&&ev.preventDefault) ev.preventDefault();
      var g=Math.min(1, dy/280);
      lbStage.style.transform='translateY('+dy+'px)';
      lbStage.style.opacity=String(1-g*0.55);
    }
  }
  function onUp(){
    if(!swipe.on) return;
    var dx=swipe.lastX-swipe.x0, dy=swipe.lastY-swipe.y0, dt=Math.max(1, swipe.lastT-swipe.t0);
    var vx=dx/dt, axis=swipe.axis;
    swipe.on=false; swipe.axis=0;
    if(axis==='y'){
      if(dy>90 && dy>Math.abs(dx)*1.2){justSwiped=true;close();return}
      if(dy>8) justSwiped=true;
      lbStage.style.transition=reduced?'none':'transform .28s ease, opacity .28s ease';
      lbStage.style.transform=''; lbStage.style.opacity='';
      setTimeout(function(){lbStage.style.transition=''}, 320);
      return;
    }
    if(axis!=='x'){setTrack(restX(),0,true);return}
    var goNext=dx<-52 || vx<-0.45;
    var goPrev=dx>52 || vx>0.45;
    if(goNext && idx<set.length-1){justSwiped=true;go(1)}
    else if(goPrev && idx>0){justSwiped=true;go(-1)}
    else {if(axis==='x'&&Math.abs(dx)>8) justSwiped=true;setTrack(restX(),0,true)}
  }
  lb.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse' && e.button!==0) return;
    onDown(e.clientX,e.clientY,e.pointerId,e.target);
    try{lb.setPointerCapture(e.pointerId)}catch(err){}
  });
  lb.addEventListener('pointermove',function(e){if(swipe.on&&(swipe.id==null||e.pointerId===swipe.id)) onMove(e.clientX,e.clientY,e)}, {passive:false});
  function endPtr(e){if(swipe.on&&(swipe.id==null||!e||e.pointerId===swipe.id)) onUp()}
  lb.addEventListener('pointerup',endPtr);
  lb.addEventListener('pointercancel',endPtr);
  /* iOS Safari fallback if pointer events are flaky */
  lb.addEventListener('touchstart',function(e){
    if(e.touches.length!==1){swipe.on=false;return}
    var t=e.touches[0];
    onDown(t.clientX,t.clientY,'t',e.target);
  }, {passive:true});
  lb.addEventListener('touchmove',function(e){
    if(!swipe.on||e.touches.length!==1) return;
    if(e.touches.length>1){swipe.on=false;return} /* ignore pinch */
    var t=e.touches[0];
    onMove(t.clientX,t.clientY,e);
  }, {passive:false});
  lb.addEventListener('touchend',function(){endPtr({pointerId:'t'})});
  lb.addEventListener('touchcancel',function(){endPtr({pointerId:'t'})});
  window.addEventListener('resize',function(){
    if(!lb.classList.contains('is-on')) return;
    layoutTrack();
    setTrack(restX(), 0, false);
  });

    $$('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
    var done=function(){var o=b.textContent;b.textContent=(D.documentElement.lang==='en'?'Copied':'已复制');setTimeout(function(){b.textContent=o},1600)};
    try{navigator.clipboard.writeText(b.dataset.copy).then(done,function(){})}catch(e){}
  })});

  var sl=$$('.slides img'),si=0; if(sl.length>1) setInterval(function(){sl[si].classList.remove('is-on');si=(si+1)%sl.length;sl[si].classList.add('is-on')},5600);
  try{localStorage.removeItem('ftx-big')}catch(e){}

  /* hero sparkles + fireworks */
  var cv=$('#spark'), rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(cv&&cv.getContext&&!rm){
    var cx=cv.getContext('2d'),W,H,dpr=Math.min(window.devicePixelRatio||1,2),ps=[],fw=[],last=0,nextFw=1200;
    function size(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
    size();window.addEventListener('resize',size);
    for(var i=0;i<70;i++)ps.push({x:Math.random(),y:Math.random(),r:1+Math.random()*2.6,v:.012+Math.random()*.03,p:Math.random()*6.28,s:.6+Math.random()*1.6});
    function burst(){var x=W*(.12+Math.random()*.76),y=H*(.1+Math.random()*.34),n=44,c=['#FFD566','#FFF2B8','#FF8A5C','#FFFFFF'][Math.floor(Math.random()*4)];for(var k=0;k<n;k++){var a=k/n*6.283,sp=1.4+Math.random()*2.6;fw.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,c:c})}}
    function frame(t){
      var dt=Math.min(50,t-last||16);last=t;
      if($('#home').classList.contains('is-on')&&window.scrollY<H){
        cx.clearRect(0,0,W,H);
        ps.forEach(function(p){p.y-=p.v*dt/1000*2;p.p+=dt/1000*p.s;if(p.y<-.02){p.y=1.02;p.x=Math.random()}var a=.35+.65*Math.abs(Math.sin(p.p));cx.globalAlpha=a;cx.fillStyle='#FFE08A';cx.beginPath();cx.arc(p.x*W+Math.sin(p.p)*8,p.y*H,p.r,0,6.283);cx.fill()});
        nextFw-=dt;if(nextFw<0){burst();nextFw=1500+Math.random()*2200}
        for(var k=fw.length-1;k>=0;k--){var f=fw[k];f.x+=f.vx*dt/16;f.y+=f.vy*dt/16;f.vy+=.035*dt/16;f.vx*=.985;f.vy*=.985;f.l-=dt/1500;if(f.l<=0){fw.splice(k,1);continue}cx.globalAlpha=Math.max(0,f.l);cx.fillStyle=f.c;cx.beginPath();cx.arc(f.x,f.y,2.2,0,6.283);cx.fill()}
        cx.globalAlpha=1;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* visible play control — iPhone Safari often shows a still poster with no affordance */
  var playLabel=D.documentElement.lang==='en'?'Play video':'播放视频';
  $$('video').forEach(function(v){
    v.setAttribute('playsinline','');
    v.setAttribute('webkit-playsinline','');
    v.controls=true;
    if(v.parentNode && v.parentNode.classList && v.parentNode.classList.contains('vid-wrap')) return;
    var wrap=D.createElement('div');
    wrap.className='vid-wrap';
    v.parentNode.insertBefore(wrap,v);
    wrap.appendChild(v);
    var btn=D.createElement('button');
    btn.type='button';
    btn.className='vid-play';
    btn.setAttribute('aria-label',playLabel);
    wrap.appendChild(btn);
    function sync(){wrap.classList.toggle('is-playing', !v.paused && !v.ended)}
    btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var p=v.play(); if(p&&p.then)p.then(sync,sync); else sync()});
    v.addEventListener('play',sync);
    v.addEventListener('playing',sync);
    v.addEventListener('pause',sync);
    v.addEventListener('ended',sync);
  });

  route();
})();

