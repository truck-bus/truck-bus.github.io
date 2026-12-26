// Customer-facing pages built from the catalogue, workshop notes and photographs.
const {spotlight,reel}=require('./interiors.cjs');
const projects = require('./projects.cjs');
const details = require('./details.cjs');
const files = require('./photos.cjs');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pathFor = path => path.split('/').map(encodeURIComponent).join('/');
const topics = {
  2:'bus-body', 3:'collision', 4:'mechanical', 5:'equipment', 6:'production', 7:'platforms',
  8:'box-vans', 9:'insulation', 10:'workshops', 11:'bakery', 12:'van-repair', 13:'conversion', 17:'partners'
};
const categories = {vans:'Фургони', platforms:'Бортові й тенти', buses:'Автобуси', special:'Спецтехніка'};
const dates = Object.keys(projects).map(Number).sort((a,b)=>{
  const key = id => projects[id].date.split('.').reverse().join('');
  return key(b).localeCompare(key(a));
});
const related = {2:[27,51,52],3:[49,44,50],4:[27,52,49],5:[47,51,50],6:[65,63,66],7:[70,68,63],
  8:[57,58,46],9:[71,69,65],10:[66,56],11:[],12:[61,55],13:[47,52],17:[70,71,67]};
const bodyKeys = {7:'tent',8:'dry',9:'cold',10:'special',11:'bread'};
const models = {14:'Isuzu NMR85',16:'Isuzu NQR90'};
const albums = {};
for(const [id,paths] of Object.entries(files)){
  // The index thumbnails for jobs 26 and 47 are exact copies of a photo from the same job.
  const unique = ['26','47'].includes(id) ? paths.slice(1) : paths;
  albums[id] = {title:projects[id]?.title || details[id]?.title || models[id],images:unique.map(pathFor)};
}
function albumData(html) {
  const ids = [...new Set([...html.matchAll(/data-album="(\d+)"/g)].map(m=>m[1]))];
  if (!ids.length) return '';
  const subset = Object.fromEntries(ids.map(id=>[id,albums[id]]));
  return `<script id="albums" type="application/json">${JSON.stringify(subset).replaceAll('<','\\u003c')}</script><script defer src="gallery.js"></script>`;
}
function photo(id,i=0,cls='',lazy=true){
  const {images,title}=albums[id];
  return `<button type="button" class="shot ${cls}" data-album="${id}" data-photo="${i}" aria-label="${esc(title)}, фото ${i+1} з ${images.length}"><img ${lazy?'loading="lazy"':'fetchpriority="high"'} src="${images[i]}" alt="${esc(title)}"></button>`;
}
// Each collection is ordered with its cover first.
const serviceLinks={71:'insulation',70:'platforms',69:'insulation',68:'platforms',47:'conversion',26:'insulation',46:'insulation',54:'insulation',58:'insulation',66:'workshops',56:'workshops',55:'platforms',61:'platforms',63:'platforms'};
function card(id,filterable=false){
  const p=projects[id], cover=0;
  const images=albums[id].images.map(src=>src.replace('assets/portfolio/','assets/portfolio/preview/'));
  const search=filterable?` data-type="${p.category}" data-search="${esc([p.title,p.date,p.lead,...p.paragraphs,...p.facts.flat()].join(' '))}"`:'';
  return `<a href="work-${id}.html" class="job"${search}>
   <div class="job-pic"><img loading="lazy" src="${images[cover]}" alt="">${filterable&&images.length>1?`<img class="job-preview" loading="lazy" src="${images[(cover+1)%images.length]}" alt=""><span class="photo-total">${images.length} фото</span>`:''}</div>
   <div class="job-meta"><span>${categories[p.category]}</span><time datetime="${p.date.split('.').reverse().join('-')}">${p.photoYear?'Фото '+p.photoYear:p.date}</time></div>
   <h3>${esc(p.title)}</h3></a>`;
}
function picks(ids,title='Виконані <em>роботи</em>'){
  if (!ids.length) return '';
  return `<section class="wrap section featured" id="projects"><div class="heading"><h2>${title}</h2><a class="btn outline" href="works.html">Усі роботи</a></div><div class="jobs">${ids.map(id=>card(id)).join('')}</div></section>`;
}
function table(facts){
  return facts.length?`<dl class="numbers">${facts.map(([key,val])=>`<div><dt>${esc(key)}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>`:'';
}
function collisionPair(){
  return '<div class="repair-pair"><h2>До та після ремонту</h2><div>'+[3,0].map((n,i)=>'<figure>'+photo(3,n)+'<figcaption>'+(i?'Після ремонту':'До ремонту')+'</figcaption></figure>').join('')+'</div></div>';
}
function makePages({page,lead,element,inquire,icon}){
  const indexes={all:'Усі',...categories};
  page('works','Наші роботи | Трак-Бас','Фотографії виготовлених фургонів і бортових платформ, переобладнаних та відновлених автобусів.',
    spotlight(projects,albums)+
    `<section class="wrap catalog" id="work-list"><div class="filters"><div class="tags" role="group" aria-label="Види робіт">${Object.entries(indexes).map(([key,label])=>`<button data-filter="${key}" aria-pressed="${key==='all'}">${label}</button>`).join('')}</div>
    <label class="search">${icon('search')}<input type="search" id="search" aria-label="Пошук робіт" placeholder="Модель або вид робіт"></label></div>
    <div class="work-tools"><p role="status" id="result-count"></p><div class="layout-toggle" role="group" aria-label="Вигляд робіт"><button data-layout="grid" aria-label="Сітка" aria-pressed="true">${icon('grid')}</button><button data-layout="list" aria-label="Список" aria-pressed="false"><svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/></svg></button></div></div><div class="jobs">${dates.map(id=>card(id,true)).join('')}</div>
    <div class="empty" hidden><h2>Проєктів не знайдено</h2><p>Спробуйте інше слово або перегляньте всі роботи.</p><button id="reset-search" class="btn outline">Показати всі роботи</button></div></section>`+
    element('Плануєте схожий проєкт?','Розкажіть, з яким автомобілем працюєте і що потрібно змінити.','Консультація за прикладом робіт','Обговорити проєкт'));
  for(const id of dates){
    const p=projects[id];
    const topic=serviceLinks[id]||(p.category==='buses'?'bus-body':null);
    const to=topic?topic+'.html':p.related;
    const linkText=topic?details[Object.keys(topics).find(k=>topics[k]===topic)].title:p.related==='bodies.html'?'Види кузовів':'Про модель';
    const next=dates.filter(n=>n!==id).sort((a,b)=>Number(projects[b].category===p.category)-Number(projects[a].category===p.category)).slice(0,3);
    page('work-'+id,esc(p.title)+' | Трак-Бас',esc(p.lead),
      `<article class="wrap story"><div class="story-nav"><a class="back-link" href="works.html#work-list">${icon('prev')} Усі роботи</a><a class="back-link" href="work-${dates[(dates.indexOf(id)+1)%dates.length]}.html">Наступна робота ${icon('next')}</a></div>
      <div class="story-grid"><div class="story-head"><p class="kicker">${categories[p.category]} · ${p.photoYear?'Фото '+p.photoYear:p.date}</p>
      <h1>${esc(p.title)}</h1><p class="standfirst">${esc(p.lead)}</p></div>
      ${reel(albums,id)}
      <div class="story-text">${p.paragraphs.map(t=>`<p>${esc(t)}</p>`).join('')}${table(p.facts)}
      <div class="actions">${inquire(esc(p.title),'Обговорити подібний проєкт')}<a class="link" href="${to}">${linkText}</a></div></div></div></article>`+
      picks(next,'Інші <em>роботи</em>'),'works');
  }
  for(const [id,slug] of Object.entries(topics)){
    const d=details[id],parent=id==17?'about':id>=6&&id<=11?'bodies':'service';
    const back={about:'Про нас',bodies:'Кузови',service:'Сервіс'}[parent];
    const href=parent+'.html'+(bodyKeys[id]?'#'+bodyKeys[id]:parent==='service'?'#repair-'+id:'');
    const list=d.sections.map(({title,text,items},i)=>`<section class="chapter"><h2><span class="item-no">${String(i+1).padStart(2,'0')}</span>${esc(title)}</h2>
      ${text?`<p>${esc(text)}</p>`:''}${items.length?`<ul>${items.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}</section>`).join('');
    const cta=id==17?'Запропонувати співпрацю':parent==='bodies'?'Обговорити кузов':'Уточнити вартість';
    page(slug,esc(d.title)+' | Трак-Бас',esc(d.lead),
      `<article class="wrap story"><a href="${href}" class="back-link">${icon('prev')} ${back}</a>
      <div class="story-grid"><div class="story-head"><h1>${esc(d.title)}</h1><p class="standfirst">${esc(d.lead)}</p></div>
      ${reel(albums,id)}
      <div class="story-text">${table(d.facts)}${id==3?collisionPair():''}${list}<div class="actions">${inquire(d.title,cta)}<a class="link" href="tel:+380638363863">Зателефонувати</a></div></div></div></article>`+
      picks(related[id]),parent);
  }
}
module.exports={albumData,makePages,picks,photo,topics,albums};
