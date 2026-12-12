(() => {
  'use strict';
  const one = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const page = document.body.dataset.page;
  const menu = one('#menu'), nav = one('#nav');
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    nav.classList.toggle('open', open);
  }
  menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
  document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false) });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {toggleMenu(false); menu.focus()}
  });
  document.addEventListener('focusin', e => { if (!e.target.closest('header')) toggleMenu(false) });
  function gesture(el, callback) {
    let start;
    el.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null },{passive:true});
    el.addEventListener('touchend', e => {
      if (!start) return;
      const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>44 && Math.abs(dx)>1.6*Math.abs(dy)) callback(dx<0 ? 1 : -1);
    },{passive:true});
  }
  function select(tabs,panels,i) {
    tabs.forEach((tab,n)=>tab.setAttribute('aria-pressed',String(i===n)));
    panels.forEach((panel,n)=>panel.hidden=n!==i);
  }
  function setupTabs(tab,panel,root=document) {
    const tabs=all(tab,root), panels=all(panel,root);
    tabs.forEach((item,i)=>item.addEventListener('click',()=>select(tabs,panels,i)));
  }
  const ease = 'cubic-bezier(.22,.72,.18,1)';
  function animate(el,frames,duration,delay=0){
    if(!reduced.matches && el.animate) return el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
  }
  function reveal(image,dir=1) {
    return animate(image,[
      {clipPath:dir>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'translateX('+dir*1.5+'%) scale(1.04)'},
      {clipPath:'inset(0 0 0 0)',transform:'none'}
    ],680);
  }
  function drag(el,layer,go){
    let start,delta;
    function end() {
      if(!start)return;
      layer.style.transform='';
      if(delta)animate(layer,[{transform:delta},{transform:'none'}],390);
      start=null;delta=null;

    }
    el.addEventListener('touchstart',e=>{
      if(e.touches.length!==1){end();return}
      start=e.touches[0];
    },{passive:true});
    el.addEventListener('touchmove',e=>{
      if(!start)return;
      const dx=e.touches[0].clientX-start.clientX,dy=e.touches[0].clientY-start.clientY;
      if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){end();return}
      if(Math.abs(dx)>8&&!reduced.matches){
        delta='translateX('+Math.tanh(dx/165)*3+'%) scale(1.065)';
        layer.style.transform=delta;
      }
    },{passive:true});
    el.addEventListener('touchcancel',()=>end());
    el.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      end();
      if(Math.abs(dx)>44&&Math.abs(dx)>1.5*Math.abs(dy))go(dx<0?1:-1);
    },{passive:true});
  }
  if(page==='index'){
    const anchors={'#contacts':'contacts.html','#about':'about.html','#projects':'works.html','#inquiry':'contacts.html#request'};
    if(anchors[location.hash])location.replace(anchors[location.hash]);
    const slides=all('.slide'), buttons=all('.choice'), panels=all('.slide-data');
    const panorama=one('.panorama'), points=one('.points'), pins=all('.point'), info=one('#point-info');
    const notes=[
      [[.626,.16,'Холодильна установка','Підтримує температуру в дорозі.'],[.825,.44,'Ізотермічний кузов','Утеплені стінки й дах зберігають холод.']],
      [[.49,.52,'Міське шасі','Компактне шасі вантажністю 3 т.'],[.805,.58,'Відкидні борти','Палети можна завантажити збоку.']],
      [[.5,.51,'Isuzu NPR75','Для доставки меблів і техніки в закритому кузові.'],[.812,.39,'Панелі кузова','Композит з алюмінієвим обрамленням.']]
    ];
    let current=0,next=0,sequence=0,open=-1;
    function closePoint(){
      open=-1;
      pins.forEach(b=>b.setAttribute('aria-expanded','false'));
      info.hidden=true;
    }
    function place(){
      const img=slides[current], w=panorama.clientWidth,h=panorama.clientHeight;
      if(!img.naturalWidth||!w||!h)return;
      const ratio=img.naturalWidth/img.naturalHeight;
      const iw=Math.max(w,h*ratio),ih=iw/ratio;
      const offset=(w-iw)*parseFloat(getComputedStyle(img).objectPosition)/100;
      points.hidden=false;
      pins.forEach((pin,j)=>{
        const [x,y,title]=notes[current][j];
        pin.style.left=Math.round(iw*x+offset)+'px';
        pin.style.top=Math.round(ih*y+(h-ih)/2)+'px';
        pin.setAttribute('aria-label',title);
      });
      if(open!==-1){
        const pin=pins[open];
        const iw=info.offsetWidth, ih=info.offsetHeight, x=pin.offsetLeft,y=pin.offsetTop;
        // Test each side of the marker, including the neighbouring marker's touch area.
        const options=[[x-iw/2,y+31],[x-iw/2,y-ih-31],[x+31,y-ih/2],[x-iw-31,y-ih/2]];
        const near=pins[1-open];
        options.push([near.offsetLeft-iw-27,y+29],[near.offsetLeft+27,y+29],
          [x-iw-27,near.offsetTop+27],[x+27,near.offsetTop-ih-27],
          [8,8],[w-iw-8,8],[8,h-ih-8],[w-iw-8,h-ih-8]);
        const margin=w>760 ? Math.round(w*.42) : 7;
        const choices=options.map(([l,t])=>[Math.round(Math.max(margin,Math.min(w-iw-7,l))),Math.round(Math.max(7,Math.min(h-ih-7,t)))]);
        const clear=([l,t],b)=>b.offsetLeft+24<=l||b.offsetLeft-24>=l+iw||b.offsetTop+24<=t||b.offsetTop-24>=t+ih;
        const [left,top]=choices.find(pos=>pins.every(b=>clear(pos,b))) || choices.find(pos=>clear(pos,pin)) || choices[0];
        info.style.left=left+'px';
        info.style.top=top+'px';
      }
    }
    pins.forEach((b,j)=>b.onclick=()=>{
      const toggle=open!==j;closePoint();
      if(!toggle)return;
      open=j;
      b.setAttribute('aria-expanded','true');
      const title=document.createElement('strong');
      title.textContent=notes[current][j][2];
      info.replaceChildren(title,notes[current][j][3]);
      info.hidden=false;place();
      animate(info,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],290);
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open!==-1){pins[open].focus({preventScroll:true});closePoint()}});
    for(const evt of ['pointerdown','focusin'])document.addEventListener(evt,e=>{if(!e.target.closest('.points'))closePoint()});
    if('ResizeObserver' in window)new ResizeObserver(place).observe(panorama);
    window.addEventListener('resize',place);
    slides[0].addEventListener('load',place);
    place();
    function intro(i){
      all('h1, .variant, .facts > div',panels[i]).forEach((el,k)=>{
        el.getAnimations().forEach(a=>a.cancel());
        animate(el,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],465,k*52);
      });
      pins.forEach((b,j)=>animate(b.firstElementChild,[{transform:'scale(.35)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.68},{transform:'scale(1)'}],460,360+j*85));
    }
    intro(0);
    async function show(n,dir=Math.sign(n-current)){
      next=(n+slides.length)%slides.length;
      const i=next,id=++sequence;
      if(i===current)return;
      try{await slides[i].decode()}catch{if(!slides[i].naturalWidth)return}
      if(id!==sequence)return;
      const previous=current;
      closePoint();current=i;
      select(buttons,panels,i);
      slides.forEach((slide,j)=>{
        slide.getAnimations().forEach(a=>a.cancel());
        slide.classList.toggle('active',i===j);
        slide.classList.toggle('outgoing',j===previous);
        slide.setAttribute('aria-hidden',String(i!==j));
      });
      const transition=reveal(slides[i],dir);
      if(transition)transition.onfinish=()=>slides[previous].classList.remove('outgoing');
      else slides[previous].classList.remove('outgoing');
      one('#position').textContent=String(i+1).padStart(2,'0');
      one('.track i').style.transform='translateX('+100*i+'%)';
      one('.choices').style.setProperty('--index',i);
      place();intro(i);
    }
    buttons.forEach((b,i)=>b.onclick=()=>show(i));
    all('[data-shift]').forEach(b=>b.onclick=()=>show(next+Number(b.dataset.shift),Number(b.dataset.shift)));
    one('.showroom').addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
      e.preventDefault();
      const dir=e.key==='ArrowRight'?1:-1;
      show(next+dir,dir);
      if(e.target.closest('.choice'))buttons[next].focus({preventScroll:true});
    });
    drag(one('.scene'),one('.frames'),d=>show(next+d,d));
    setupTabs('[data-load]','.suggestion');
  }
  const viewer=one('.viewer');
  if(viewer){
    const angles=all('[data-angle]'),pics=all('.model-photo img');
    const choose=i=>{
      if(!pics[i].hidden)return;
      select(angles,pics,i);
      reveal(pics[i],i===1?1:-1);
    };
    angles.forEach((t,i)=>t.onclick=()=>choose(i));
    gesture(one('.model-photo'),()=>choose(pics[0].hidden?0:1));
  }
  if('IntersectionObserver' in window && !reduced.matches){
    const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting)return;
      observer.unobserve(target);
      if(target.getBoundingClientRect().top<30)return;
      const group=target.matches('.jobs,.products')?all(':scope > :not([hidden])',target):[target];
      group.forEach((el,i)=>animate(el,[{opacity:.36,transform:'translateY(18px)'},{opacity:1,transform:'none'}],560,i%3*75));
    }),{rootMargin:'0px 0px -5% 0px'});
    all('.jobs,.products,.work-copy,.finder,.chapter,.contact-band,.steps,.gallery,.case-photos,.showcase-photo').forEach(el=>observer.observe(el));
  }
  for (const el of all('[data-compare]')) {
    const range = one('input',el);
    let played=false, frame;
    function draw(value) {
      range.value = Math.round(value);
      el.style.setProperty('--part',value+'%');
      range.setAttribute('aria-valuetext',Math.round(value)+'% шасі, '+Math.round(100-value)+'% з кузовом');
    }
    function stop(){ played=true; cancelAnimationFrame(frame) }
    function move(to,duration,done){
      const from=Number(range.value);
      if(reduced.matches){draw(to);return}
      let start;
      const step = now => {
        start??=now;
        const t=Math.min((now-start)/duration,1);
        draw(from+(to-from)*(1-Math.cos(t*Math.PI))/2);
        if(t<1)frame=requestAnimationFrame(step); else if(done)done();
      };
      frame=requestAnimationFrame(step);
    }
    range.oninput=()=>{stop();draw(+range.value)};
    range.addEventListener('pointerdown',stop);
    range.addEventListener('focus',stop);
    all('[data-part]',el).forEach(b=>b.onclick=()=>{stop();move(+b.dataset.part,620)});
    draw(44);
    if ('IntersectionObserver' in window && !reduced.matches) {
      const observer=new IntersectionObserver(async entries=>{
        if(!entries[0].isIntersecting||played) return;
        observer.disconnect();
        try {await Promise.all(all('img',el).map(img=>img.decode()))} catch {return}
        if(played||reduced.matches)return;
        played=true;
        move(79,1150,()=>move(44,1350));
      },{threshold:.6});
      observer.observe(el);
    }
  }
  if(page==='bodies'){
    const tabs=all('[data-body]'), panels=all('.body-panel');
    const sync=()=>select(tabs,panels,Math.max(0,tabs.findIndex(t=>'#'+t.dataset.body===location.hash)));
    tabs.forEach(t=>t.onclick=()=>{history.replaceState(null,'','#'+t.dataset.body);sync()});
    window.addEventListener('hashchange',sync);
    sync();
  }
  all('.steps').forEach(section=>{
    const tabs=all('.step',section), pics=all('.step-photo img',section);
    const choose = i => {
      select(tabs,pics,i);
      tabs.forEach((t,n)=>one('span',t).hidden=n!==i);
    };
    tabs.forEach((b,i)=>b.onclick=()=>choose(i));
    gesture(one('.step-photo',section),delta=>choose((pics.findIndex(img=>!img.hidden)+delta+pics.length)%pics.length));
  });
  setupTabs('[data-view]','.case-photos img');
  if(page==='catalog'||page==='works'){
    const cards=all('[data-type]'), tabs=all('[data-filter]'), search=one('#search');
    const simplify = value => value.toLocaleLowerCase('uk').replace(/[^\p{L}\p{N}]/gu,'');
    const params=new URLSearchParams(location.search);
    let filter = tabs.some(t=>t.dataset.filter===params.get('type'))?params.get('type'):'all';
    search.value=params.get('q')||'';
    function draw(){
      let count=0;
      const q=simplify(search.value);
      for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.filter===filter));
      cards.forEach(card=>{
        const ok=(filter==='all'||filter===card.dataset.type)&&search.value.trim().split(/\s+/).every(word=>simplify(card.dataset.search).includes(simplify(word)));
        card.hidden=!ok;
        if(ok)count++;
      });
      one('.empty').hidden=count>0;
      one('#result-count').textContent='Знайдено: '+count;
      const p=new URLSearchParams();
      if(filter!=='all')p.set('type',filter);
      if(q)p.set('q',search.value);
      history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));
    }
    tabs.forEach(tab=>tab.onclick=()=>{ filter=tab.dataset.filter;draw() });
    search.oninput=draw;
    one('#reset-search').onclick=()=>{filter='all';search.value='';draw();search.focus()};
    draw();
  }
  if(page==='contacts'){
    const form=one('#request'), field=form.elements, status=one('#form-status');
    const subject=new URLSearchParams(location.search).get('subject');
    if(subject?.trim())field.subject.value=subject.trim().slice(0,200);
    function validate(){
      const number=field.phone.value;
      field.phone.setCustomValidity(/^\+?[\d ()-]+$/.test(number)&&/^\d{9,15}$/.test(number.replace(/\D/g,''))?'':'Вкажіть телефон з кодом міста або оператора (9–15 цифр).');
      for(const el of [field.name,field.subject])el.setCustomValidity(el.value.trim()?'':'Заповніть поле.');
    }
    form.addEventListener('input',validate);
    const message=()=>['Ім’я: '+field.name.value.trim(),'Телефон: '+field.phone.value.trim(),'Тема: '+field.subject.value.trim(),'',field.message.value.trim()].join('\n');
    form.onsubmit=e=>{
      e.preventDefault();validate();if(!form.reportValidity())return;
      status.textContent='Надішліть лист у вашій пошті. Якщо вона не відкрилася, скопіюйте запит і надішліть його на truck1bus@ukr.net.';
      location.href='mailto:truck1bus@ukr.net?subject='+encodeURIComponent('Трак-Бас · '+field.subject.value.trim())+'&body='+encodeURIComponent(message());
    };
    one('#copy').onclick=async()=>{
      validate(); if(!form.reportValidity())return;
      try{await navigator.clipboard.writeText(message());status.textContent='Запит скопійовано. Надішліть його на truck1bus@ukr.net.'}
      catch{
        const text=document.createElement('textarea');text.value=message();text.readOnly=true;text.rows=5;
        status.replaceChildren('Скопіюйте текст і надішліть його на truck1bus@ukr.net.',text);text.select();
      }
    };
  }
})();
