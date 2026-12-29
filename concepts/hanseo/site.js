(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bg=document.querySelector('.burger');
  if(bg) bg.addEventListener('click',function(){var o=document.body.classList.toggle('menu-open');bg.textContent=o?'CLOSE':'MENU';bg.setAttribute('aria-expanded',o);});
  // corner label: name of the section in view
  var lab=document.querySelector('.c-bl'), secs=[].slice.call(document.querySelectorAll('[data-label]'));
  if(lab&&secs.length&&'IntersectionObserver' in window){var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)lab.textContent=e.target.dataset.label;});},{rootMargin:'-45% 0px -50% 0px'});secs.forEach(function(x){io2.observe(x);});}

  // photo slots: show a label while a photo has not arrived yet
  document.querySelectorAll('.ph[data-ph]').forEach(function(el){
    var src='photos/'+el.dataset.ph+'.jpg', im=new Image();
    im.onerror=function(){el.classList.add('is-missing');};
    im.src=src;
  });

  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){io.observe(el);});
  } else rv.forEach(function(el){el.classList.add('in');});

  // jacket configurator
  var cfg=document.getElementById('cfg');
  if(cfg){
    var FAB={herringbone:['차콜 헤링본','울 100% · 280g',0],chalkstripe:['네이비 초크 스트라이프','울 100% · 260g',0],glencheck:['브라운 글렌 체크','울·캐시미어 · 300g',10],camel:['카멜 트윌','캐시미어 혼방 · 340g',30],barathea:['블랙 바라시아','울 100% · 270g',0]};
    var LAP={notch:'노치 라펠',peak:'피크 라펠',shawl:'숄 칼라'}, BTN={'1':'싱글 1버튼','2':'싱글 2버튼','6':'더블 6버튼'};
    var st={fab:'herringbone',lap:'notch',btn:'2'};
    var img=cfg.querySelector('.cloth-img'), tag=cfg.querySelector('.cfg__tag');
    function render(){
      img.setAttribute('href','img/j-'+st.fab+'.webp');
      cfg.querySelectorAll('.jk-lapel').forEach(function(g){g.style.display=g.dataset.lapel===st.lap?'':'none';});
      cfg.querySelectorAll('.jk-btn').forEach(function(g){g.style.display=g.dataset.btn===st.btn?'':'none';});
      cfg.querySelectorAll('[data-k]').forEach(function(b){b.setAttribute('aria-pressed',st[b.dataset.k]===b.dataset.v);});
      var f=FAB[st.fab], base=st.lap==='shawl'?240:(st.btn==='6'?205:180), price=base+f[2];
      tag.innerHTML='<b>No. '+(Object.keys(FAB).indexOf(st.fab)+1)+'</b>'+f[0]+'<br>'+f[1];
      cfg.querySelector('#sum-name').textContent=f[0]+' · '+LAP[st.lap]+' · '+BTN[st.btn];
      cfg.querySelector('#sum-price').innerHTML=price+'만 원부터 <small>정장 한 벌 기준</small>';
      var a=cfg.querySelector('#sum-book'); a.href='booking.html?fab='+st.fab+'&lap='+st.lap+'&btn='+st.btn;
    }
    cfg.addEventListener('click',function(e){var b=e.target.closest('[data-k]'); if(!b) return; st[b.dataset.k]=b.dataset.v;
      if(st.lap==='shawl'&&b.dataset.k==='lap'){st.btn='1';} render();});
    render();
  }

  // pattern drafting scene
  var dr=document.querySelector('.draft');
  if(dr){
    var paths=[].slice.call(dr.querySelectorAll('[data-draw]')), labels=[].slice.call(dr.querySelectorAll('[data-at]')), nums=[].slice.call(dr.querySelectorAll('[data-to]')), bar=dr.querySelector('.progress i'), last=-1, tk=false;
    paths.forEach(function(p){var L=p.getTotalLength();p._L=L;if(p.classList.contains('seam'))p.style.opacity=0;else{p.style.strokeDasharray=L;p.style.strokeDashoffset=L;}});
    function draw(){tk=false;var r=dr.getBoundingClientRect(),span=r.height-innerHeight,t=reduce?1:Math.min(1,Math.max(0,-r.top/span));
      if(Math.abs(t-last)<.002)return;last=t;var n=paths.length;
      paths.forEach(function(p,i){var a=i/n*.8,b=a+.8/n+.12,k=Math.min(1,Math.max(0,(t-a)/(b-a)));if(p.classList.contains('seam'))p.style.opacity=k;else p.style.strokeDashoffset=p._L*(1-k);});
      labels.forEach(function(l){l.style.opacity=t>=+l.dataset.at?1:0;});
      nums.forEach(function(el){var k=Math.min(1,Math.max(0,(t-(+el.dataset.from||0))/.35)),v=(+el.dataset.to*k).toFixed(1);if(el._v!==v){el._v=v;el.textContent=v;}});
      if(bar)bar.style.transform='scaleX('+t+')';}
    window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(draw);}},{passive:true});draw();
  }

  // booking calendar
  var calEl=document.getElementById('cal');
  if(calEl){
    var today=new Date(); today.setHours(0,0,0,0);
    var view=new Date(today.getFullYear(),today.getMonth(),1), picked=null, slot=null;
    if(new Date(today.getFullYear(),today.getMonth()+1,0).getDate()-today.getDate()<10) view=new Date(today.getFullYear(),today.getMonth()+1,1);
    var maxMonth=new Date(today.getFullYear(),today.getMonth()+2,1);
    var title=document.getElementById('cal-title'), prev=document.getElementById('cal-prev'), next=document.getElementById('cal-next');
    var slotsEl=document.getElementById('slots'), TIMES=['11:00','12:30','14:00','15:30','17:00','18:30'];
    function seed(d){return (d.getDate()*7+d.getMonth()*13)%10;}
    function fmt(d){return (d.getMonth()+1)+'월 '+d.getDate()+'일 ('+'일월화수목금토'[d.getDay()]+')';}
    function drawCal(){
      title.textContent=view.getFullYear()+'. '+String(view.getMonth()+1).padStart(2,'0');
      prev.disabled=view<=new Date(today.getFullYear(),today.getMonth(),1);
      next.disabled=view>=maxMonth;
      var h='';['일','월','화','수','목','금','토'].forEach(function(w){h+='<span class="dw">'+w+'</span>';});
      var first=view.getDay(), days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
      for(var i=0;i<first;i++)h+='<span></span>';
      for(var d=1;d<=days;d++){var dt=new Date(view.getFullYear(),view.getMonth(),d),closed=dt.getDay()===0||dt.getDay()===1,past=dt<=today,full=!closed&&seed(dt)===0;
        var dis=closed||past||full, few=!dis&&seed(dt)<3, sel=picked&&dt.getTime()===picked.getTime();
        h+='<button type="button" data-d="'+d+'"'+(dis?' disabled':'')+' class="'+(few?'few':'')+'" aria-pressed="'+(!!sel)+'" aria-label="'+fmt(dt)+(closed?' 휴무':full?' 예약 마감':'')+'">'+d+'</button>';}
      calEl.innerHTML=h;
    }
    function drawSlots(){
      if(!picked){slotsEl.innerHTML='<p class="note" style="grid-column:1/-1">날짜를 먼저 골라 주세요.</p>';return;}
      var s=seed(picked),h='';TIMES.forEach(function(t,i){var off=(i+s)%4===0;h+='<button type="button" data-t="'+t+'"'+(off?' disabled':'')+' aria-pressed="'+(slot===t)+'">'+t+'</button>';});slotsEl.innerHTML=h;
    }
    function sum(){document.getElementById('s-date').textContent=picked?fmt(picked):'—';document.getElementById('s-time').textContent=slot||'—';}
    calEl.addEventListener('click',function(e){var b=e.target.closest('button[data-d]');if(!b||b.disabled)return;picked=new Date(view.getFullYear(),view.getMonth(),+b.dataset.d);slot=null;drawCal();drawSlots();sum();});
    slotsEl.addEventListener('click',function(e){var b=e.target.closest('button[data-t]');if(!b||b.disabled)return;slot=b.dataset.t;drawSlots();sum();});
    prev.addEventListener('click',function(){view=new Date(view.getFullYear(),view.getMonth()-1,1);drawCal();});
    next.addEventListener('click',function(){view=new Date(view.getFullYear(),view.getMonth()+1,1);drawCal();});
    document.querySelectorAll('.seg [data-k=svc]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.seg [data-k=svc]').forEach(function(x){x.setAttribute('aria-pressed',x===b);});document.getElementById('s-svc').textContent=b.dataset.v;});});
    var q=new URLSearchParams(location.search), F={herringbone:'차콜 헤링본',chalkstripe:'네이비 초크 스트라이프',glencheck:'브라운 글렌 체크',camel:'카멜 트윌',barathea:'블랙 바라시아'}, Lp={notch:'노치 라펠',peak:'피크 라펠',shawl:'숄 칼라'};
    if(q.get('fab')&&F[q.get('fab')]){document.getElementById('s-pick').textContent=F[q.get('fab')]+(Lp[q.get('lap')]?' · '+Lp[q.get('lap')]:'');}
    drawCal();drawSlots();sum();
    var f=document.getElementById('bookform');
    f.addEventListener('submit',function(e){e.preventDefault();var msg=document.getElementById('form-msg');
      if(!picked||!slot){msg.textContent='날짜와 시간을 골라 주세요.';return;}
      if(!f.reportValidity())return;
      f.style.display='none';var d=document.getElementById('done');d.querySelector('b').textContent=fmt(picked)+' '+slot;d.classList.add('show');});
  }
})();
(function(){
  var f=document.querySelector('.hero__film'); if(!f) return;
  var v=f.querySelector('video'), b=f.querySelector('.film-btn');
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){v.pause();v.removeAttribute('autoplay');return;}
  b.addEventListener('click',function(){if(v.paused){v.play();b.textContent='일시정지';b.setAttribute('aria-label','영상 멈추기');}else{v.pause();b.textContent='재생';b.setAttribute('aria-label','영상 재생');}});
})();
