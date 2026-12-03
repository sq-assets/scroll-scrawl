/* phones: ignore the height change when the browser bar shows/hides, so nothing jumps mid-scroll */
var __scVH=(()=>{let w=innerWidth,h=innerHeight;const touch=matchMedia('(hover:none)').matches;return()=>{if(!touch||innerWidth!==w){w=innerWidth;h=innerHeight}return h}})();
document.querySelectorAll('.scrawl').forEach(el=>{
  const sec=el.closest('.page-section');if(!sec)return;
  const ds=el.dataset;
  const RV=(ds.reveal||'off')==='on',GL=(ds.glide||'off')==='on',FAST=RV||GL;
  /* reveal runs quicker by default: data-speed="1.5" = 50% faster, "0.8" = slower */
  const SPD=Math.max(parseFloat(ds.speed)||1,.2),STEP=(FAST?.42:.6)/SPD,LIFT=(FAST?.55:1)/SPD,HOLD=.3,SMOOTH=.15;
  const clamp=(v,a=0,b=1)=>Math.min(Math.max(v,a),b);
  const num=(v,d)=>{const n=parseFloat(v);return isNaN(n)?d:n};
  const mob=()=>innerWidth<640;
  if(ds.color)el.style.setProperty('--scrawl-color',ds.color);
  if(ds.size)el.style.setProperty('--scrawl-size',ds.size);
  const font=(ds.font||'Homemade Apple').trim();
  el.style.setProperty('--scrawl-font','"'+font+'"');
  if(ds.fontUrl&&window.FontFace){
    new FontFace(font,'url("'+ds.fontUrl.trim().replace(/\/+$/,'')+'")').load().then(f=>{document.fonts.add(f);if(typeof placeBox=='function')placeBox()}).catch(()=>{});
  }else{
    const l=document.createElement('link');l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family='+font.replace(/ /g,'+')+'&display=swap';
    document.head.append(l);
  }
  el.setAttribute('aria-hidden','true');
  const holder=el.closest('.fe-block')||el.closest('.sqs-block')||el.parentElement;
  const inBlock=(ds.place||'section')==='block';
  /* data-reveal="on": the scrawl is a cut-out in a cover laid over THIS section (like the reviews heart) */
  const REVEAL=(ds.reveal||'off')==='on';
  let rcover=null,rtint=null;
  if(REVEAL){
    rcover=document.createElement('div');rcover.className='sz-cover';rcover.setAttribute('aria-hidden','true');
    rtint=document.createElement('div');rtint.className='sz-ctint';
    let cov=ds.cover;
    if(!cov){const all=[...document.querySelectorAll('section.page-section')],pv=all[all.indexOf(sec)-1];
      const tryBg=e=>{if(!e)return'';const c=getComputedStyle(e).backgroundColor;return c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent'?c:''};
      cov=(pv&&(tryBg(pv.querySelector('.section-background'))||tryBg(pv)))||tryBg(document.body)||'#F4F3F1'}
    rtint.style.background=cov;
    sec.classList.add('sz-reveal');rcover.append(el);sec.append(rcover,rtint);
  }else{sec.classList.add('scrawl-on');sec.append(el);}
  const content=sec.querySelector(':scope > .content-wrapper');
  const words=[...el.children],N=words.length,WRITE=N*STEP;
  /* mobile positions: data-top-mobile / data-left-mobile / data-size-mobile on each line,
     data-size-mobile on the block */
  words.forEach(w=>{w._d={top:w.style.top,left:w.style.left,fs:w.style.fontSize}});
  const placeLines=()=>{
    const m=mob();
    el.style.setProperty('--scrawl-size',m&&ds.sizeMobile?ds.sizeMobile:(ds.size||''));
    if(!ds.size&&!(m&&ds.sizeMobile))el.style.removeProperty('--scrawl-size');
    words.forEach(w=>{const d=w.dataset;
      w.style.top=m&&d.topMobile?d.topMobile:w._d.top;
      w.style.left=m&&d.leftMobile?d.leftMobile:w._d.left;
      w.style.fontSize=m&&d.sizeMobile?d.sizeMobile:w._d.fs;
      if(m&&d.rMobile)w.style.setProperty('--r',d.rMobile);});
  };
  placeLines();
  /* data-place="block": the scrawl sits inside the Code Block's own box */
  const placeBox=()=>{
    if(!inBlock||!holder)return;
    const t=content?content.style.transform:'';if(content)content.style.transform='';
    const sr=sec.getBoundingClientRect(),br=holder.getBoundingClientRect();
    if(content)content.style.transform=t;
    Object.assign(el.style,{inset:'auto',left:(br.left-sr.left)+'px',top:(br.top-sr.top)+'px',width:br.width+'px',height:br.height+'px',overflow:'visible'});
    fit();
  };
  /* data-size="fit" (and/or data-size-mobile="fit"): text grows to fill the Code Block box */
  const fit=()=>{
    const m=mob(),want=m&&ds.sizeMobile?ds.sizeMobile:ds.size;
    if(!inBlock||(want||'').trim()!=='fit')return;
    const W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
    const tf=el.style.transform;el.style.transform='';
    const ok=s=>{el.style.setProperty('--scrawl-size',s+'px');const b=el.getBoundingClientRect();
      return words.every(w=>{const r=w.getBoundingClientRect();
        return r.left+.2*s>=b.left-1&&r.right-.2*s<=b.right+1&&r.bottom-.45*s<=b.bottom+1})};
    let lo=8,hi=600;for(let i=0;i<14;i++){const mid=(lo+hi)/2;ok(mid)?lo=mid:hi=mid}
    el.style.setProperty('--scrawl-size',lo+'px');el.style.transform=tf;
  };
  placeBox();addEventListener('load',placeBox);if(window.ResizeObserver&&holder)new ResizeObserver(()=>placeBox()).observe(holder);if(document.fonts)document.fonts.ready.then(placeBox);

  if(REVEAL){
    /* blocks that lift off after the writing (your heading etc.), not the cards or the scrawl itself */
    const lifters=[...sec.querySelectorAll('.fe-block')].filter(b=>b!==holder&&!b.querySelector('.minirow,.scrawl,.reviews,.deck'));
    const LF=lifters.length?LIFT:0;
    const ZH=num(ds.zoomHold,.15/SPD),ZL=num(ds.zoomLength,.9/SPD),INTRO=WRITE+LF+ZH+ZL+.15;
    sec.style.top='0px';sec.style.setProperty('--header-bottom','0px');
    sec.dataset.intro=INTRO;sec.classList.add('intro-wait');
    const hbv=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-bottom'))||0;
    const own=!(sec.querySelector('.minirow')&&innerWidth>=768);
    const sc=own?document.createElement('div'):null;if(sc)sc.className='scrawl-scene';
    const sz=()=>{if(sc&&sc.isConnected)sc.style.height=(sec.getBoundingClientRect().height+__scVH()*(INTRO+.3))+'px'};
    let cur=0,tgt=0,raf=null;
    const paint=()=>{
      words.forEach((w,i)=>{const t=clamp(cur/STEP-i);w.style.setProperty('--p',(t*106-6).toFixed(1)+'%')});
      const l=LF?clamp((cur-WRITE)/LF):0,le=l*l*(3-2*l);
      lifters.forEach(b=>b.style.transform=le?'translateY('+(-le*sec.offsetHeight).toFixed(1)+'px)':'');
      const z=clamp((cur-WRITE-LF-ZH)/ZL),e=z*z*z;
      if(z>0){const i=clamp(Math.round(num(ds.zoomLine,1))-1,0,N-1),w=words[i],at=num(ds.zoomAt,50)/100;
        el.style.transformOrigin=(w.offsetLeft+w.offsetWidth*at)+'px '+(w.offsetTop+w.offsetHeight*.55)+'px';
        el.style.transform='scale('+Math.pow(num(ds.zoomMax,60),e).toFixed(3)+')';}else el.style.transform='';
      const o=1-clamp((z-.6)/.35);
      rcover.style.opacity=rtint.style.opacity=o.toFixed(3);rcover.style.display=rtint.style.display=o<=0?'none':'';
      /* keep the section's big headline hidden while the scrawl writes, so the words read clearly; it fades in as the zoom opens */
      if((ds.headlineWait||'on')!=='off')sec.querySelectorAll('.mini-word,.rv-word,.deck-word').forEach(h=>{h.style.opacity=document.body.classList.contains('sqs-edit-mode-active')?'':clamp((z-.25)/.45).toFixed(3)});
      sec.classList.toggle('intro-wait',cur<INTRO-.1);
    };
    const tick=()=>{cur+=(tgt-cur)*SMOOTH;if(Math.abs(tgt-cur)<.001)cur=tgt;paint();raf=cur!==tgt?requestAnimationFrame(tick):null};
    const update=()=>{
      const host=sc?(sc.isConnected?sc:null):sec.closest('.mini-scene');
      if(!host){tgt=0}else tgt=clamp((-host.getBoundingClientRect().top)/__scVH(),0,INTRO);
      if(!raf)raf=requestAnimationFrame(tick)};
    if(sc){const chk=()=>{const ed=document.body.classList.contains('sqs-edit-mode-active');
        if(ed&&sc.isConnected){sc.replaceWith(sec);el.style.transform='';lifters.forEach(b=>b.style.transform='')}
        if(!ed&&!sc.isConnected){sec.before(sc);sc.append(sec);sz();update()}};
      new MutationObserver(chk).observe(document.body,{attributes:true,attributeFilter:['class']});chk();}
    paint();update();
    addEventListener('scroll',update,{passive:true});
    addEventListener('resize',()=>{placeLines();placeBox();sz();update();paint()});
    addEventListener('load',()=>{sz();update()});
    return;
  }
  /* ---- optional image burst ---- */
  const burstOn=!!ds.burst;
  let LAYOUT=(ds.burstLayout||'slow-parade').trim().toLowerCase();if(LAYOUT==='slow-parade'||LAYOUT==='slow parade')LAYOUT='parade';if(LAYOUT==='list')LAYOUT='stack';
  let B=burstOn?num(ds.burstLength,LAYOUT==='parade'?2.5:LAYOUT==='stack'?3:1.6):0;
  const FADE=num(ds.scrawlFade,1);
  /* zoom: after the heading lifts, hold, then fly into the words until the screen is one colour */
  const zoomOn=(ds.zoom||'off')==='on';
  const ZH=zoomOn?num(ds.zoomHold,FAST?.15/SPD:.4):0,ZL=zoomOn?num(ds.zoomLength,FAST?.9/SPD:1.2):0,PRE=WRITE+LIFT+ZH+ZL;
  let reSize=null;
  let fill=null,win=null,knock=null,twin=null,pic=null,tint=null,ovl=null,wbox=null;
  const winOn=zoomOn&&!!ds.zoomImage;
  const nextMode=winOn&&ds.zoomImage.trim()==='next';
  /* data-glide="on": stay pinned on the image after the zoom while the next section (bubbles) glides up over it */
  const glide=winOn&&!nextMode&&GL;
  const lettersImg=(ds.zoomLetters||(nextMode||glide?'image':'pink'))==='image';
  if(zoomOn){sec.classList.add('sz-on');el.classList.add('sz-zoom');
    if(!winOn){fill=document.createElement('div');fill.className='sz-fill';
      fill.style.setProperty('--sz-color',ds.zoomColor||ds.color||'#F2AED1');sec.append(fill);}
    else{
      /* letters become windows onto an image: image + white layer (screen) with black text + cover colour (multiply) */
      win=document.createElement('div');win.className='sz-win';win.setAttribute('aria-hidden','true');
      pic=document.createElement('div');pic.className='sz-img';
      knock=document.createElement('div');knock.className='sz-knock';
      twin=el.cloneNode(true);twin.classList.add('sz-twin');knock.append(twin);
      tint=document.createElement('div');tint.className='sz-tint';
      const bgEl=sec.querySelector('.section-background')||sec;let cov=ds.zoomCover;
      if(!cov){const c=getComputedStyle(bgEl).backgroundColor;cov=(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')?c:'#F4F3F1'}
      tint.style.background=cov;
      ovl=document.createElement('div');ovl.className='sz-ovl';wbox=document.createElement('div');wbox.className='sz-wbox';
      win.append(pic,ovl,wbox,knock,tint);el.before(win);
      const setPic=u=>{pic.style.backgroundImage='url("'+u+'")'};
      const src=ds.zoomImage.trim();
      if(src.startsWith('/'))fetch(src+'?format=json').then(r=>r.json()).then(j=>{const it=(j.items||[]).find(i=>i.assetUrl);if(it)setPic(it.assetUrl+'?format=2500w')}).catch(()=>{});
      else if(!nextMode)setPic(src);
      if(glide){pic.style.height='100%';sec.style.setProperty('min-height','100vh','important');
        if(ds.zoomHeadline){
          const hd=document.createElement('div');hd.className='sz-head';const hs=document.createElement('span');hs.textContent=ds.zoomHeadline;hd.append(hs);
          hd.style.color=ds.zoomHeadlineColor||'#FFFFFF';
          hd.style.fontFamily='"'+(ds.zoomHeadlineFont||font)+'", var(--heading-font-font-family, sans-serif)';
          wbox.append(hd);
          const fitHead=()=>{const W=sec.clientWidth;if(!W)return;hd.style.fontSize='100px';const tw=hs.getBoundingClientRect().width;if(tw)hd.style.fontSize=(100*W*num(ds.zoomHeadlineFill,.94)/tw).toFixed(1)+'px';
            hd.style.paddingTop='calc(var(--deck-header,0px) + '+((mob()&&ds.zoomHeadlineOffsetMobile)||ds.zoomHeadlineOffset||'4vh')+')';if(reSize)reSize()};
          fitHead();addEventListener('resize',fitHead);if(document.fonts)document.fonts.ready.then(fitHead);addEventListener('load',fitHead);setTimeout(fitHead,1200);
        }}
    }}
  const syncTwin=()=>{if(!twin)return;twin.style.cssText=el.style.cssText;twin.style.opacity='1';
    [...twin.children].forEach((c,i)=>{c.style.cssText=words[i].style.cssText})};
  const zoomPoint=()=>{const i=clamp(Math.round(num(ds.zoomLine,1))-1,0,N-1),w=words[i],at=num(ds.zoomAt,50)/100;
    return[w.offsetLeft+w.offsetWidth*at,w.offsetTop+w.offsetHeight*.55]};
  const paintZoom=()=>{if(!zoomOn)return;
    const h=ZH?clamp((cur-WRITE-LIFT)/ZH):1,z=clamp((cur-WRITE-LIFT-ZH)/ZL),e=z*z*z;
    if(z<=0){el.style.transform=''}
    else{const [ox,oy]=zoomPoint();el.style.transformOrigin=ox+'px '+oy+'px';
      el.style.transform='scale('+Math.pow(num(ds.zoomMax,60),e).toFixed(3)+')';}
    if(!winOn){fill.style.opacity=z<=0?'0':clamp((z-.55)/.4).toFixed(3);return}
    /* window mode: pink fades to image-filled letters during the hold, then zoom through them */
    const live=lettersImg||cur>WRITE+LIFT-.05;
    el.style.opacity=lettersImg?'0':live?(1-h).toFixed(3):'';
    win.style.visibility=live?'visible':'hidden';
    syncTwin();
    knock.style.opacity=tint.style.opacity=(1-clamp((z-.6)/.35)).toFixed(3);
    if(nextMode||glide)wbox.style.opacity=clamp((z-.25)/.45).toFixed(3);
    if(glide){const ns=scene.isConnected&&glideNext();if(ns)ns.classList.toggle('intro-wait',cur<PRE-.02)}
    const q=B?clamp((cur-PRE)/B):0;
    if(!nextMode&&!glide)pic.style.transform='translateY('+(-q*num(ds.zoomDrift,18)).toFixed(2)+'%)'};
  let pics=[],layer=null;
  const jit=(i,sp)=>{const v=Math.sin(i*999.7)*43758.5453;return((v-Math.floor(v))-.5)*2*sp};
  const back=t=>1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2);
  if(burstOn){
    layer=document.createElement('div');layer.className='sb-layer';layer.setAttribute('aria-hidden','true');
    if((ds.burstShadow||'on')!=='off')layer.classList.add('sb-shadow');
    if((ds.burstHover||'on')!=='off')layer.classList.add('sb-hover');
    if(ds.burstRadius)layer.style.setProperty('--sb-radius',num(ds.burstRadius,0)+'px');
    if(ds.burstBorder)layer.style.setProperty('--sb-border','1px solid '+ds.burstBorder);
    sec.append(layer);
    const link=(ds.burstLink||'off')==='on';
    if(link){layer.classList.add('sb-link');layer.removeAttribute('aria-hidden')}
    const cards=(ds.burstType||'images').trim().toLowerCase()==='cards';
    const list=v=>(v||'').split(',').map(x=>x.trim()).filter(Boolean);
    const bg=list(ds.burstCardColors),tx=list(ds.burstCardTextColors);
    if(cards){layer.removeAttribute('aria-hidden');
      if((ds.burstTextMobile||'on')==='off')layer.classList.add('sb-noex-m');
      if((ds.burstTitleCase||'upper')==='upper')layer.classList.add('sb-upper');
      if(ds.burstTitleSize)layer.style.setProperty('--sb-title',ds.burstTitleSize);
      if((ds.burstGlow||'off')==='on'){layer.classList.add('sb-glow');
        if(ds.burstGlowColor)layer.style.setProperty('--glow-color',ds.burstGlowColor);
        if(ds.burstGlowSize)layer.style.setProperty('--glow-size',num(ds.burstGlowSize,25)+'px');
        if(ds.burstGlowStrength)layer.style.setProperty('--glow-strength',Math.min(num(ds.burstGlowStrength,1),1));}}
    const max=mob()?num(ds.burstMaxMobile,num(ds.burstMax,12)):num(ds.burstMax,12);
    fetch(ds.burst.trim()+'?format=json').then(r=>r.json()).then(j=>{
      const items=(j.items||[]).filter(i=>cards||i.assetUrl).slice(0,Math.min(max,30));
      const n=items.length,GA=Math.PI*(3-Math.sqrt(5)),TILT=num(ds.burstTilt,12);
      pics=items.map((it,i)=>{
        const u=it.assetUrl||'',src=/\.(gif|webp)($|\?)/i.test(u)?u:u+'?format=1000w';
        const d=document.createElement('div');d.className='sb-item';
        const inner=document.createElement(link?'a':'div');inner.className='sb-in';
        if(link){inner.href=it.sourceUrl||it.fullUrl||'#';inner.setAttribute('aria-label',it.title||'Project')}
        inner.style.setProperty('--sb-hover-rot',(-jit(i+60,TILT)*.6).toFixed(1)+'deg');
        if(cards){const c=document.createElement('div');c.className='sb-card';
          if(bg.length)c.style.setProperty('--sb-bg',bg[i%bg.length]);if(tx.length)c.style.setProperty('--sb-tx',tx[i%tx.length]);
          c.innerHTML=((ds.burstNumbers||'on')!=='off'?'<span class="sb-num">'+String(i+1).padStart(2,'0')+'</span>':'')
            +'<h3>'+(it.title||'')+'</h3>'+((ds.burstText||'on')!=='off'?'<div class="sb-ex">'+(it.excerpt||'')+'</div>':'');
          inner.append(c);
        }else{const img=document.createElement('img');img.src=src;img.alt='';img.loading='eager';inner.append(img);}d.append(inner);layer.append(d);
        const a=i*GA+.4,r=.18+.82*Math.sqrt((i+.5)/n);
        return{d,x:Math.cos(a)*r,y:Math.sin(a)*r,r:jit(i+60,TILT),s:.85+jit(i+90,.15),px:jit(i,14),py:jit(i+50,14),pr:jit(i+100,6)};
      });
      if(LAYOUT==='parade'&&isNaN(parseFloat(ds.burstLength)))B=Math.min(1.2+n*.35,6);
      if(LAYOUT==='stack'&&isNaN(parseFloat(ds.burstLength)))B=Math.min(.6+n*.5,6);
      size();paint();
    }).catch(()=>{});
  }
  const paintParade=q=>{
    const W=sec.clientWidth,H=sec.clientHeight,m=mob();
    const w=m?num(ds.burstSizeMobile,62):num(ds.burstSize,24);
    layer.style.setProperty('--sb-w',w+'vw');
    const wp=W*w/100,gap=wp*num(ds.burstGap,.15),n=pics.length;
    const rowW=n*wp+(n-1)*gap,start=W/2+wp/2,end=-W/2-rowW+wp/2;
    const off=start+(end-start)*q;
    const yBase=H*(num(ds.burstY,55)/100-.5),wave=num(ds.burstWave,0);
    const scale=num(ds.burstScale,1);
    pics.forEach((p,i)=>{
      const x=off+i*(wp+gap);
      const y=yBase+(wave?Math.sin(i*1.3+q*4)*wave:0);
      const r=num(ds.burstTilt,0)?p.r*.4:0;
      p.d.style.opacity='1';p.d.style.zIndex=10+i;
      p.d.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+r.toFixed(2)+'deg) scale('+scale+')';
      p.d.classList.add('sb-live');
    });
    el.style.opacity=(1-(1-FADE)*clamp(q/.15)).toFixed(3);
  };
  /* stack: cards pop in one by one into a tilted, alternating list that stays */
  const paintStack=q=>{
    const W=sec.clientWidth,H=sec.clientHeight,m=mob(),n=pics.length;
    layer.style.setProperty('--sb-w',(m?num(ds.burstSizeMobile,86):num(ds.burstSize,40))+'vw');
    const hd=document.querySelector('#header'),top=Math.max(0,hd?hd.getBoundingClientRect().bottom:0)+H*.04,bot=H*.96;
    const ch=Math.max(...pics.map(p=>p.d.offsetHeight));
    const step=n>1?Math.min((bot-top-ch)/(n-1),ch*1.08):0,used=step*(n-1)+ch,y0=top+(bot-top-used)/2+ch/2-H/2;
    const sideX=W*(m?.03:num(ds.burstOffset,6)/100),tilt=num(ds.burstTilt,3);
    pics.forEach((p,i)=>{
      const t=clamp((q-i*(.85/n))/(.85/n)*1.2),e=back(t);
      const side=i%2?1:-1,x=side*sideX,y=y0+i*step+(1-e)*H*.25;
      p.d.style.opacity=clamp(t*3).toFixed(3);p.d.style.zIndex=10+i;
      p.d.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(side*tilt*(.6+.4*e)).toFixed(2)+'deg) scale('+(.85+.15*e).toFixed(3)+')';
      p.d.classList.toggle('sb-live',t>=1);
    });
  };
  const paintBurst=()=>{
    if(!pics.length)return;
    if(LAYOUT==='parade')return paintParade(B?clamp((cur-PRE)/B):0);
    if(LAYOUT==='stack')return paintStack(B?clamp((cur-PRE)/B):0);
    const W=sec.clientWidth,H=sec.clientHeight,m=mob();
    const w=m?num(ds.burstSizeMobile,34):num(ds.burstSize,16);
    layer.style.setProperty('--sb-w',w+'vw');
    const stack=m?num(ds.burstStackMobile,num(ds.burstStack,1.4)):num(ds.burstStack,1.4);
    const spread=num(ds.burstSpread,1),scale=num(ds.burstScale,1);
    const q=B?clamp((cur-PRE)/B):0,n=pics.length,stagger=.45/Math.max(n,1);
    const fromBottom=(ds.burstFrom||'bottom')!=='centre'&&(ds.burstFrom||'bottom')!=='center';
    const appear=fromBottom?1:clamp(q/.12),lead=fromBottom?0:.12;
    pics.forEach((p,i)=>{
      const t=clamp((q-lead-i*stagger)/.4),e=back(t);
      const tx=p.x*W*.44*spread,ty=p.y*H*.42*spread;
      const x0=fromBottom?p.px*W/28*.12:p.px,y0=fromBottom?H/2+p.d.offsetHeight*1.2+Math.abs(p.py)*4:p.py,r0=fromBottom?p.pr*4:p.pr;
      const s0=fromBottom?.8:stack;
      const x=x0+(tx-x0)*e,y=y0+(ty-y0)*e,r=r0+(p.r-r0)*e;
      const sc=(.6+.4*appear)*(s0+(p.s*scale-s0)*e);
      p.d.style.opacity=fromBottom?(t>0?'1':'0'):appear.toFixed(3);
      p.d.style.zIndex=10+i;
      p.d.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+r.toFixed(2)+'deg) scale('+sc.toFixed(3)+')';
      p.d.classList.toggle('sb-live',t>=1);
    });
    el.style.opacity=(1-(1-FADE)*clamp(q/.5)).toFixed(3);
  };

  const scene=document.createElement('div');scene.className='scrawl-scene';
  const glideNext=()=>{let n=scene.nextElementSibling;if(n&&n.classList.contains('scrawl-glwrap'))n=n.firstElementChild;return n&&(n.matches('section')?n:n.querySelector('section.page-section'))};
  let glEl=null,READ=0;
  const unGlide=()=>{if(glEl){if(glEl._wrap){const w=glEl._wrap;w.before(glEl);w.remove();glEl._wrap=null;glEl.style.top=''}const gs=glideNext();if(gs)gs.classList.remove('intro-wait');Object.assign(glEl.style,{marginTop:'',zIndex:'',background:'',transform:''});glEl.style.removeProperty('position');glEl.style.removeProperty('padding-top');const b=glEl.querySelector('.section-background');if(b)b.style.display='';glEl.querySelectorAll('.section-border,.section-background-overlay').forEach(x=>x.style.removeProperty('background'));glEl=null}};
  const size=()=>{if(!scene.isConnected)return;
    const sh=sec.getBoundingClientRect().height;
    if(glide){let n=scene.nextElementSibling;if(n&&n.classList.contains('scrawl-glwrap'))n=n.firstElementChild;const ns=glideNext();
      if(n&&ns){if(glEl&&glEl!==n)unGlide();glEl=n;if(window.ResizeObserver&&!n._ro){n._ro=new ResizeObserver(()=>size());n._ro.observe(n)}
        const b=ns.querySelector('.section-background');if(b)b.style.display='none';ns.style.background='transparent';
        ns.querySelectorAll(':scope>.section-border,:scope>.section-background-overlay').forEach(x=>{x.style.setProperty('background','transparent','important')});
        /* the bubbles section is already in place (top of the screen) when the zoom finishes; its cards wait, then pop in */
        const nh=n.offsetHeight;
        /* line the first bubble up just under the big headline on the image */
        let D=0;const hsp=win&&win.querySelector('.sz-head span'),fc=n.querySelector('.mini-card,.rv-bubble');
        if(hsp&&fc){const tf=fc.style.transform;fc.style.transform='none';const off=fc.getBoundingClientRect().top-n.getBoundingClientRect().top;fc.style.transform=tf;
          D=hsp.getBoundingClientRect().bottom-sec.getBoundingClientRect().top+num(ds.glideGap,24)-off}
        /* data-glide-read: once the bubbles pop in they stay still for this many screens of scrolling, then glide up */
        READ=__scVH()*num(ds.glideRead,.6);
        scene.style.height=(sh+__scVH()*PRE+READ+Math.max(0,nh-__scVH()+D)+__scVH()*num(ds.glideHold,0))+'px';
        Object.assign(scene.style,{position:'relative',zIndex:'1'});
        /* hold with the browser's own sticky (smooth), not a transform that chases the scroll (that wobbles) */
        let w=n._wrap;if(!w){n._pt=getComputedStyle(n).paddingTop;w=document.createElement('div');w.className='scrawl-glwrap';n.before(w);w.append(n);const gap=document.createElement('div');gap.className='scrawl-glgap';w.append(gap);n._wrap=w}
        Object.assign(w.style,{marginTop:(__scVH()-sh-nh-READ)+'px',position:'relative',zIndex:'2'});w.querySelector('.scrawl-glgap').style.height=READ+'px';
        Object.assign(n.style,{marginTop:'0px',zIndex:'2',transform:''});n.style.setProperty('position','sticky','important');if(n._pt)n.style.setProperty('padding-top',n._pt,'important');
        n.style.top=((w.getBoundingClientRect().top-scene.getBoundingClientRect().top)-__scVH()*PRE)+'px';
        return}}
    scene.style.height=(sh+__scVH()*(PRE+B+HOLD))+'px'};
  reSize=()=>size();
  let cur=0,tgt=0,raf=null;
  const paint=()=>{
    words.forEach((w,i)=>{const t=clamp(cur/STEP-i);w.style.setProperty('--p',(t*106-6).toFixed(1)+'%')});
    const l=clamp((cur-WRITE)/LIFT),e=l*l*(3-2*l);
    if(content)content.style.transform='translateY('+(-e*sec.offsetHeight).toFixed(1)+'px)';
    paintZoom();paintBurst();
  };
  const tick=()=>{cur+=(tgt-cur)*SMOOTH;if(Math.abs(tgt-cur)<.001)cur=tgt;paint();raf=cur!==tgt?requestAnimationFrame(tick):null};
  /* data-zoom-image="next": the letters show the next section's background, and the zoom hands over to it seamlessly */
  let nxEl=null;
  const nextSec=()=>{const n=scene.nextElementSibling;return n&&(n.matches('section')?n:n.querySelector('section.page-section'))};
  const linkNext=()=>{
    if(!nextMode||!scene.isConnected)return;
    const n=scene.nextElementSibling;
    if(n!==nxEl){if(nxEl)Object.assign(nxEl.style,{marginTop:'',position:'',zIndex:''});nxEl=n}
    if(!n)return;
    Object.assign(n.style,{marginTop:-sec.offsetHeight+'px',position:'relative',zIndex:'1'});
    Object.assign(scene.style,{position:'relative',zIndex:'2'});
    const ns=nextSec(),img=ns&&ns.querySelector('.section-background img');
    if(img){const u=img.currentSrc||img.src||img.dataset.src;if(u)pic.style.backgroundImage='url("'+u+'")';
      pic.style.backgroundPosition=getComputedStyle(img).objectPosition||'50% 50%';}
    else if(ns){const b=getComputedStyle(ns.querySelector('.section-background')||ns);pic.style.backgroundImage=b.backgroundImage;pic.style.backgroundColor=b.backgroundColor}
    if(ns){
      /* both sections must be exactly one screen tall or the next one peeks out underneath */
      if(!sec._full){sec._full=1;ns.style.setProperty('min-height','100vh','important');sec.style.setProperty('min-height','100vh','important');size();placeBox();setTimeout(()=>{size();placeBox()},300)}
      const h=ns.offsetHeight+'px';pic.style.height=ovl.style.height=wbox.style.height=h;pic.style.top='0';
      /* pin the next section at the very top (not below the header) so the handover lines up */
      ns.style.top='0px';ns.style.setProperty('--header-bottom','0px');
      /* copy the section's image overlay colour, if it has one */
      const ov=ns.querySelector('.section-background-overlay');
      if(ov){const c=getComputedStyle(ov);ovl.style.background=c.backgroundColor;ovl.style.opacity=c.opacity}
      /* show the next section's big headline (e.g. "this is for you if") in the image as it opens */
      const mw=ns.querySelector('.mini-word,.rv-word,.deck-word');
      if(mw&&wbox._src!==mw.outerHTML){wbox._src=mw.outerHTML;wbox.innerHTML='';const c=mw.cloneNode(true);c.style.opacity='1';c.style.transform='none';wbox.append(c)}
    }
  };
  const unlinkNext=()=>{if(nxEl)Object.assign(nxEl.style,{marginTop:'',position:'',zIndex:''});const ns=nextSec();if(ns){ns.classList.remove('intro-wait');ns.style.top='';ns.style.removeProperty('--header-bottom');ns.style.removeProperty('min-height')}sec.style.removeProperty('min-height');sec._full=0;nxEl=null;sec.style.opacity='';sec.style.pointerEvents=''};
  const update=()=>{if(!scene.isConnected)return;
    if(nextMode){linkNext();const d=scene.getBoundingClientRect().bottom<=sec.offsetHeight+1;sec.style.opacity=d?'0':'';sec.style.pointerEvents=d?'none':'';const ns=nextSec();if(ns)ns.classList.toggle('intro-wait',!d)}tgt=clamp(-scene.getBoundingClientRect().top/__scVH(),0,PRE+B);
    if(!raf)raf=requestAnimationFrame(tick)};
  const check=()=>{
    const edit=document.body.classList.contains('sqs-edit-mode-active');
    if(edit&&scene.isConnected){unlinkNext();unGlide();scene.replaceWith(sec);if(content)content.style.transform='';el.style.opacity='';el.style.transform=''}
    if(!edit&&!scene.isConnected){sec.before(scene);scene.append(sec);size();update();setTimeout(update,600)}
  };
  new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']});
  check();paint();
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',()=>{placeLines();placeBox();size();update();paint()});
  addEventListener('load',()=>{size();update()});
});
