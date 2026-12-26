// Shared controls for the workshop, body catalogue and project pages.
const vehicleParts = [
  '<path d="M4 10h47v23H4zM51 13h6v8h-6M27 14v14m-6-10 12 6m-12 0 12-6M25 15l2 2 2-2m-4 12 2-2 2 2m-8-7 2-1-1-2m10 8-1-2 2-1m-12 0 2 1-1 2m10-8-1 2 2 1"/>',
  '<path d="M4 32V13l47-3v22M4 23h47M20 23v9m15-9v9M10 13v10m33-12v12M4 32h47"/>',
  '<path d="M4 10h47v22H4zM9 10v22m4-18h34M13 28h34M6 15v3m0 6v3"/>',
  '<path d="M4 10h47v22H4zM8 14h39v14H8zM21 14v14m13-14v14m-17-8v3m13-3v3m13-3v3"/>',
  '<path d="M4 10h47v22H4zM8 15h13v8H8zm25 17V14h13v18m-10-9h2M12 10V7h11v3m15 0V4m-2 0h4"/>'
];
function silhouette(i){
  return `<svg class="silhouette" viewBox="0 0 81 44" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 32h51l2-16h10l8 9v10h-7m-10 0H23m-10 0H4v-3M58 25h13l-5-6h-7zM71 30h4"/>
    <circle cx="18" cy="35" r="4.9"/><circle cx="63" cy="35" r="4.9"/>
    <path d="M18 35h.1M63 35h.1" stroke-width="3.4"/>${vehicleParts[i]}</svg>`;
}
const chevron = dir=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true"><path d="${dir==='prev'?'M14 5 7 12l7 7':'m10 5 7 7-7 7'}"/></svg>`;
const arrow = '<svg class="ico diag" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const pad = n=>String(n).padStart(2,'0');
function control(type,name,dir){
  return `<button type="button" class="round" data-${type}-${dir} aria-label="${name}">${chevron(dir)}</button>`;
}
function reel(albums,id,cover=0,compact=false) {
  const {images,title}=albums[id];
  const total=images.length;
  const order=images.map((_,i)=>i);
  const thumbs=order.map(i=>`<button type="button" data-frame="${i}" aria-pressed="${i===cover}" aria-label="Фото ${i+1} з ${total}"><img loading="lazy" src="${images[i]}" alt=""></button>`).join('');
  return `<div class="showcase-photo${compact?' compact':''}" data-reel role="group" aria-label="${title}">
    <div class="reel-frame">
      <button type="button" class="shot lead-photo" data-album="${id}" data-photo="${cover}" aria-label="Збільшити фото · ${title}">
        <img ${compact&&id!==9?'loading="lazy"':'fetchpriority="high"'} src="${images[cover]}" alt="${title}">
      </button>
      ${total>1?`<div class="reel-controls">${control('photo','Попереднє фото','prev')}${control('photo','Наступне фото','next')}</div>
      <span class="frame-count" aria-live="polite" aria-atomic="true"><b>${pad(cover+1)}</b> / ${pad(total)}</span>`:''}
    </div>
    ${total>1&&!compact?`<div class="filmstrip"><div class="frames-row">${thumbs}</div><button type="button" class="more-shots" data-album="${id}">Усі фото<span>${total}</span></button></div>`:''}
    ${id==63?`<div class="loading-views" role="group" aria-label="Спосіб завантаження">${[[0,'Збоку'],[3,'Ззаду'],[4,'Згори']].map(([n,l])=>`<button data-frame="${n}" aria-pressed="${n===cover}">${l}</button>`).join('')}</div>`:''}
  </div>`;
}
function spotlight(projects,albums){
  const picks=[
    [70,0,1,2,'Повний привод, зсувний дах і бічна штора для завантаження палет.'],
    [71,0,5,1,'Холодильна установка над кабіною та гідроборт для доставки без рампи.'],
    [67,0,1,2,'Заднє розвантаження й сітчасті надставки над бортами.']
  ];
  return `<section class="spotlight" aria-label="Вибрані роботи" aria-roledescription="карусель"><div class="wrap spot-grid">
    <h1>Наші <em>роботи</em></h1>
    <div class="spot-film">${picks.map(([id,a,b,c],i)=>`<div class="spot-frames" ${i?'hidden':''}>${[a,b,c].map((n,j)=>`<button type="button" data-album="${id}" data-photo="${n}" aria-label="${projects[id].title}, фото ${n+1}"><img ${i?'loading="lazy"':j?'':'fetchpriority="high"'} src="${albums[id].images[n].replace('assets/portfolio/','assets/portfolio/preview/')}" alt="${j?'':projects[id].title}"></button>`).join('')}</div>`).join('')}</div>
    <div class="spot-articles" aria-live="polite" aria-atomic="true">${picks.map(([id,,,,copy],i)=>`<div class="spot-story" ${i?'hidden':''}>
      <h2><a href="work-${id}.html"><span>${projects[id].title}</span> ${arrow}</a></h2><p>${copy}</p></div>`).join('')}</div>
    <div class="spot-controls">${control('feature','Попередній проєкт','prev')}${control('feature','Наступний проєкт','next')}
      <span class="spot-count">01</span><span class="spot-track"><i></i></span><span>03</span>
    </div>
  </div></section>`;
}
function workshopMenu(services,topics,albums,inquire){
  return `<section class="wrap repairs" aria-label="Послуги майстерні">${services.map(([name,desc],i)=>{
    const [id,n]=[[2,0],[13,0],[12,1],[3,0],[4,0],[5,0]][i];
    return `<details id="repair-${id}" ${!i?'open':''}>
      <summary><span class="item-no">${pad(i+1)}</span><span>${name}</span></summary>
      <button class="repair-image" type="button" data-album="${id}" data-photo="${n}" aria-label="Збільшити фото · ${name}"><img ${!i?'fetchpriority="high"':'loading="lazy"'} src="${albums[id].images[n]}" alt="${name}"><span>${albums[id].images.length>1?'Усі фото · '+albums[id].images.length:'Збільшити фото'} ${arrow}</span></button>
      <div class="repair-desc"><p>${desc}</p><div class="actions"><a class="btn" href="${topics[id]}.html">Докладніше ${arrow}</a>${inquire(name,'Обговорити роботи','link')}</div></div>
    </details>`;
  }).join('')}<div class="repair-rest" aria-hidden="true"><img loading="lazy" src="${albums[2].images[0]}" alt=""></div></section>`;
}
function stepper(images,title,href){
  return `<div class="steps" aria-label="${title}"><div class="step-photo">${images.map(([file,label],i)=>`<img alt="${label}" loading="lazy" src="assets/images_${file}.webp" ${i?'hidden':''}>`).join('')}
   <div class="step-indicator">${images.map((_,i)=>`<i class="${i?'':'current'}"></i>`).join('')}</div></div>
   <div class="step-content"><h2>${title}</h2>${images.map(([file,label,copy],i)=>`<button type="button" class="step" aria-pressed="${!i}" data-step="${i}"><strong><b class="item-no">${pad(i+1)}</b>${label}</strong><span ${i?'hidden':''}>${copy}</span></button>`).join('')}
   <a href="${href}" class="link">${href.startsWith('work-')?'Переглянути проєкт':'Про кузовний ремонт'} ${arrow}</a></div></div>`;
}
module.exports={silhouette,reel,spotlight,workshopMenu,stepper,arrow,pad};
