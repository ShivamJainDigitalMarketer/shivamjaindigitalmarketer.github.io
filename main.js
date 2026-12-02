/* Shivam Jain: shared behaviour. Every feature checks that its element exists, so one file serves every page. */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vids=[].slice.call(document.querySelectorAll('.vframe video'));
  var hover=window.matchMedia('(hover: hover)').matches;

  /* mobile menu */
  var hd=document.querySelector('header.top'),bg=document.querySelector('.burger');
  if(hd&&bg){
    function setMenu(o){hd.classList.toggle('menu-open',o);bg.setAttribute('aria-expanded',String(o))}
    bg.addEventListener('click',function(){setMenu(!hd.classList.contains('menu-open'))});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){setMenu(false)}});
    [].forEach.call(hd.querySelectorAll('.menu a'),function(a){a.addEventListener('click',function(){setMenu(false)})});
  }

  /* scroll progress bar */
  var pb=document.getElementById('prog');
  function prog(){if(!pb)return;var h=document.documentElement.scrollHeight-window.innerHeight;pb.style.transform='scaleX('+(h>0?Math.min(1,(window.scrollY||0)/h):0)+')'}
  window.addEventListener('scroll',prog,{passive:true});prog();

  /* hero scene and spotlight follow the pointer */
  var scene=document.getElementById('scene'),stage=document.getElementById('stage'),hero=document.getElementById('hero');
  if(scene&&stage&&hover&&!reduce){
    stage.addEventListener('pointermove',function(e){
      var r=stage.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
      scene.style.setProperty('--ry',((px-.5)*26).toFixed(1)+'deg');
      scene.style.setProperty('--rx',((.5-py)*18).toFixed(1)+'deg');
    });
    stage.addEventListener('pointerleave',function(){scene.style.setProperty('--ry','0deg');scene.style.setProperty('--rx','0deg')});
    if(hero){hero.addEventListener('pointermove',function(e){
      var r=hero.getBoundingClientRect();
      hero.style.setProperty('--gx',(e.clientX-r.left)+'px');
      hero.style.setProperty('--gy',(e.clientY-r.top)+'px');
    })}
  }

  /* real 3D hero: loaded after first paint, falls back to the CSS scene */
  var gl=document.getElementById('gl');
  if(gl&&stage&&!(navigator.connection&&navigator.connection.saveData)){
    var ok=false;
    try{var cv=document.createElement('canvas');ok=!!(window.WebGLRenderingContext&&(cv.getContext('webgl2')||cv.getContext('webgl')))}catch(e){}
    if(ok){
      var small=window.innerWidth<700;
      var go=function(){
        import('/hero3d.js').then(function(m){return m.start(gl,{reduce:reduce,maxDpr:small?1.6:2,particles:small?60:110})})
          .then(function(){stage.classList.add('gl-on')}).catch(function(){});
      };
      if('requestIdleCallback' in window){requestIdleCallback(go,{timeout:2500})}else{setTimeout(go,800)}
    }
  }

  /* pointer tilt on cards */
  var tl=document.querySelectorAll('.tilt');
  if(hover&&!reduce){
    [].forEach.call(tl,function(el){
      el.addEventListener('pointermove',function(e){
        var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
        el.style.setProperty('--ty',((px-.5)*10).toFixed(2)+'deg');
        el.style.setProperty('--tx',((.5-py)*10).toFixed(2)+'deg');
        el.style.setProperty('--mx',(px*100).toFixed(1)+'%');
        el.style.setProperty('--my',(py*100).toFixed(1)+'%');
      });
      el.addEventListener('pointerleave',function(){el.style.setProperty('--tx','0deg');el.style.setProperty('--ty','0deg')});
    });
  }

  /* count-up on headline numbers */
  if(!reduce){[].forEach.call(document.querySelectorAll('.num[data-to]'),function(el){
    var to=+el.dataset.to,suf=el.dataset.suf||'',t0=null;
    function step(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/2800),e=1-Math.pow(1-p,3);var v=Math.round(to*e);el.textContent=(el.dataset.fmt?v.toLocaleString('en-US'):v)+(p<1?'':suf);if(p<1)requestAnimationFrame(step)}
    el.textContent='0';
    if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();requestAnimationFrame(step)}},{threshold:.4});o.observe(el)}else{requestAnimationFrame(step)}
  })}

  /* cards rise in as they scroll into view (text is always visible) */
  var rv=document.querySelectorAll('.tilt,.rv');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
    [].forEach.call(rv,function(el){io.observe(el)});
  }

  /* screenshot viewer with previous and next */
  var lb=document.getElementById('lb');
  if(lb&&typeof lb.showModal==='function'){
    var lbi=lb.querySelector('img'),shots=[].slice.call(document.querySelectorAll('.shot')),cur=0;
    var show=function(i){cur=(i+shots.length)%shots.length;var s=shots[cur];lbi.src=s.dataset.full;lbi.alt=s.dataset.alt||'';lb.scrollTop=0};
    shots.forEach(function(s,i){s.addEventListener('click',function(){show(i);lb.showModal()})});
    lb.querySelector('.lb-x').addEventListener('click',function(){lb.close()});
    var pv=lb.querySelector('.lb-p'),nx=lb.querySelector('.lb-n');
    if(pv)pv.addEventListener('click',function(ev){ev.stopPropagation();show(cur-1)});
    if(nx)nx.addEventListener('click',function(ev){ev.stopPropagation();show(cur+1)});
    lb.addEventListener('click',function(ev){if(ev.target===lb)lb.close()});
    lb.addEventListener('keydown',function(ev){if(ev.key==='ArrowRight')show(cur+1);if(ev.key==='ArrowLeft')show(cur-1)});
  }

  /* YouTube: load the player only after a click */
  [].forEach.call(document.querySelectorAll('.yt'),function(btn){
    btn.addEventListener('click',function(){
      var f=document.createElement('iframe');
      f.src='https://www.youtube-nocookie.com/embed/'+btn.dataset.id+'?autoplay=1&rel=0';
      f.title='YouTube video player';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;
      btn.parentNode.replaceChild(f,btn);
    });
  });

  /* reels: only one video plays at a time */
  vids.forEach(function(v){v.addEventListener('play',function(){vids.forEach(function(o){if(o!==v)o.pause()})})});

  /* skill explorer: filter by category */
  [].forEach.call(document.querySelectorAll('.sx'),function(box){
    var tabs=box.querySelectorAll('[role=tab]'),items=box.querySelectorAll('.sxl li');
    function sel(c){
      [].forEach.call(tabs,function(t){var on=t.dataset.c===c;t.setAttribute('aria-selected',String(on));t.classList.toggle('on',on)});
      [].forEach.call(items,function(li){li.hidden=!(c==='all'||li.dataset.c===c)});
    }
    [].forEach.call(tabs,function(t){t.addEventListener('click',function(){sel(t.dataset.c)})});
  });

  /* portfolio tabs: one section at a time, linkable by #name */
  var wt=document.querySelector('.wtabs');
  if(wt){
    var tbs=[].slice.call(wt.querySelectorAll('button')),pns=[].slice.call(document.querySelectorAll('.panel'));
    var open=function(id,push){
      if(!pns.some(function(p){return p.id===id}))id=pns[0].id;
      pns.forEach(function(p){p.hidden=p.id!==id});
      tbs.forEach(function(t){t.setAttribute('aria-selected',String(t.dataset.t===id))});
      if(push){try{history.replaceState(null,'','#'+id)}catch(e){}}
      vids&&vids.forEach(function(v){v.pause()});
    };
    tbs.forEach(function(t){t.addEventListener('click',function(){open(t.dataset.t,true)})});
    open((location.hash||'').slice(1),false);
    if(location.hash){setTimeout(function(){wt.scrollIntoView({block:'start'})},60)}
    window.addEventListener('hashchange',function(){open((location.hash||'').slice(1),false);wt.scrollIntoView({block:'start'})});
  }

  /* dropdown for Work & Experience */
  [].forEach.call(document.querySelectorAll('.has-sub'),function(li){
    var t=li.querySelector('.sub-t');
    if(t)t.addEventListener('click',function(e){e.stopPropagation();var o=li.classList.toggle('open');t.setAttribute('aria-expanded',String(o))});
    document.addEventListener('click',function(e){if(!li.contains(e.target)){li.classList.remove('open')}});
    li.addEventListener('keydown',function(e){if(e.key==='Escape'){li.classList.remove('open')}});
  });

  /* tap to flip */
  [].forEach.call(document.querySelectorAll('.flip'),function(b){b.addEventListener('click',function(){b.classList.toggle('on')})});

  /* copy buttons */
  [].forEach.call(document.querySelectorAll('.cp'),function(b){
    b.addEventListener('click',function(){
      var t=b.dataset.c,old=b.textContent;
      function done(){b.textContent='Copied';setTimeout(function(){b.textContent=old},1500)}
      function fail(){b.textContent='Select and copy';setTimeout(function(){b.textContent=old},2000)}
      try{navigator.clipboard.writeText(t).then(done,fail)}catch(e){fail()}
    });
  });

  /* confetti depth field */
  var c=document.getElementById('bg');
  if(c){
    var g=c.getContext('2d'),W=0,H=0,dpr=1,pts=[],mx=0,my=0,ang=0,sy0=0;
    var cols=['43,80,200','240,180,41','232,116,59','92,132,238'];
    var n=window.innerWidth<700?26:44;
    for(var i=0;i<n;i++)pts.push({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()*2-1,s:3+Math.random()*7,c:cols[i%4],r:Math.random()*6,k:i%3});
    var size=function(){dpr=Math.min(2,window.devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)};
    var shape=function(k,s){
      g.beginPath();
      if(k===0){g.rect(-s,-s,s*2,s*2)}
      else if(k===1){g.arc(0,0,s,0,6.2832)}
      else{g.moveTo(0,-s*1.1);g.lineTo(s*1.05,s*.8);g.lineTo(-s*1.05,s*.8);g.closePath()}
    };
    var draw=function(){
      g.clearRect(0,0,W,H);
      var a=ang+sy0*0.0007+mx*.4,ca=Math.cos(a),sa=Math.sin(a),f=1.8;
      pts.forEach(function(p){
        var x=p.x*ca-p.z*sa,z=p.x*sa+p.z*ca,y=p.y+my*.15;
        var k=f/(f+z+1.2),sx=W/2+x*W*.62*k,sy=H/2+y*H*.62*k,s=p.s*k*2.2;
        g.save();g.translate(sx,sy);g.rotate(p.r+a*2);
        shape(p.k,s);
        g.fillStyle='rgba('+p.c+','+(0.05+k*0.08).toFixed(2)+')';g.fill();
        g.strokeStyle='rgba('+p.c+','+(0.16+k*0.2).toFixed(2)+')';g.lineWidth=1.5;g.stroke();
        g.restore();
      });
    };
    size();window.addEventListener('resize',size);
    window.addEventListener('pointermove',function(e){mx=e.clientX/window.innerWidth-.5;my=e.clientY/window.innerHeight-.5});
    window.addEventListener('scroll',function(){sy0=window.scrollY||0;if(reduce)draw()},{passive:true});
    if(reduce){draw()}else{(function frame(){ang+=0.0014;draw();requestAnimationFrame(frame)})()}
  }
})();
