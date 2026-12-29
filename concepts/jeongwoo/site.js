(function(){
  var hd=document.querySelector('.hd');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onScroll(){ if(hd) hd.classList.toggle('is-solid', window.scrollY>40); }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  var bg=document.querySelector('.burger');
  if(bg) bg.addEventListener('click',function(){ var o=hd.classList.toggle('open'); bg.textContent=o?'CLOSE':'MENU'; bg.setAttribute('aria-expanded',o); });

  // reveal
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(e.isIntersecting){e.target.classList.add('in'); io.unobserve(e.target);} });},{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){io.observe(el)});
  } else rv.forEach(function(el){el.classList.add('in')});

  // hero slow drift
  var hb=document.querySelector('.hero__bg');
  // signature: pattern drafting on scroll
  var dr=document.querySelector('.draft');
  var paths=dr?[].slice.call(dr.querySelectorAll('[data-draw]')):[];
  var labels=dr?[].slice.call(dr.querySelectorAll('[data-at]')):[];
  var nums=dr?[].slice.call(dr.querySelectorAll('[data-to]')):[];
  var bar=dr?dr.querySelector('.progress i'):null;
  paths.forEach(function(p){ var L=p.getTotalLength(); p.style.strokeDasharray=p.classList.contains('seam')?'6 7':L; p._L=L; if(!p.classList.contains('seam')) p.style.strokeDashoffset=L; else p.style.opacity=0; });
  var last=-1, ticking=false;
  function draw(){
    ticking=false;
    if(hb && !reduce){ var y=Math.min(window.scrollY,innerHeight); hb.style.transform='scale(1.08) translateY('+(y*0.12)+'px)'; }
    if(!dr) return;
    var r=dr.getBoundingClientRect(), span=r.height-innerHeight;
    var t=reduce?1:Math.min(1,Math.max(0,-r.top/span));
    if(Math.abs(t-last)<0.002) return; last=t;
    var n=paths.length;
    paths.forEach(function(p,i){
      var a=i/n*0.8, b=a+0.8/n+0.12, k=Math.min(1,Math.max(0,(t-a)/(b-a)));
      if(p.classList.contains('seam')) p.style.opacity=k; else p.style.strokeDashoffset=p._L*(1-k);
    });
    labels.forEach(function(l){ l.style.opacity=t>=+l.dataset.at?1:0; });
    nums.forEach(function(el){ var to=+el.dataset.to, k=Math.min(1,Math.max(0,(t-(+el.dataset.from||0))/0.35)); var v=(to*k).toFixed(1); if(el._v!==v){el._v=v; el.textContent=v;} });
    if(bar) bar.style.transform='scaleX('+t+')';
  }
  function req(){ if(!ticking){ticking=true; requestAnimationFrame(draw);} }
  window.addEventListener('scroll',req,{passive:true}); window.addEventListener('resize',function(){last=-1;req();}); draw();

  // visit form (concept demo)
  var f=document.getElementById('book');
  if(f) f.addEventListener('submit',function(e){ e.preventDefault(); if(!f.reportValidity()) return; f.style.display='none'; document.getElementById('done').classList.add('show'); });
})();
