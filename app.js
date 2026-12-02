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

  /* lightbox */
  var lb=$('.lb'), lbImg=$('img',lb), lbC=$('.c',lb), set=[], idx=0;
  function open(group,i){set=$$('[data-lb="'+group+'"]');idx=i;draw();lb.classList.add('is-on');D.body.style.overflow='hidden'}
  function draw(){var e=set[idx];lbImg.src=e.dataset.full;lbImg.alt=e.dataset.alt||'';lbC.textContent=(e.dataset.cap?e.dataset.cap+'　':'')+(idx+1)+' / '+set.length}
  function close(){lb.classList.remove('is-on');D.body.style.overflow='';lbImg.removeAttribute('src')}
  function step(d){idx=(idx+d+set.length)%set.length;draw()}
  D.addEventListener('click',function(ev){
    var t=ev.target.closest('[data-lb]'); if(!t) return;
    var g=t.dataset.lb; open(g,$$('[data-lb="'+g+'"]').indexOf(t));
  });
  $('.x',lb).addEventListener('click',close); $('.p',lb).addEventListener('click',function(){step(-1)}); $('.nx',lb).addEventListener('click',function(){step(1)});
  lb.addEventListener('click',function(e){if(e.target===lb) close()});
  D.addEventListener('keydown',function(e){if(!lb.classList.contains('is-on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});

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

