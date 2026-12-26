// Static pages. All links stay relative so the showroom can live at the domain root.
const fs = require('node:fs');
const dir = fs.existsSync('dist/media/truck-bus.png') ? 'dist' : '.';
const {albumData, makePages, picks, photo, topics, albums} = require('./stories.cjs');
const pages = [];
const {silhouette,reel,workshopMenu,stepper,arrow}=require('./interiors.cjs');
const legal=require('./legal.cjs');
const root = 'https://truck-bus.github.io/';
const phone = '<a class="phone" href="tel:+380638363863">+38 (063) 836 38 63</a>';
const email = '<a href="mailto:truck1bus@ukr.net">truck1bus@ukr.net</a>';
const hours = 'Пн–Пт 09:00–20:00, Сб 09:00–18:00';
// Месенджери. Номер і посилання змінюються тільки тут.
const messengerPhone = '+380638363863';
const messengers = [['viber','Viber','viber://chat?number='+encodeURIComponent(messengerPhone)],['telegram','Telegram','https://t.me/'+messengerPhone]];
const chat = (cls='') => `<div class="messengers ${cls}">${messengers.map(([id,label,href])=>`<a class="msg-link msg-${id}" href="${href}" target="_blank" rel="noopener" aria-label="Написати в ${label}">${icon(id)}<span>${label}</span></a>`).join('')}</div>`;
const icons = {
  phone:'<path d="M8 3H5.5A2.5 2.5 0 0 0 3 5.7 17.1 17.1 0 0 0 18.3 21a2.5 2.5 0 0 0 2.7-2.5V16l-5.3-2.3-1.7 2a12.8 12.8 0 0 1-5.7-5.6L10.4 8Z"/>',
  next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/>',
  compare:'<path d="M12 3v18M7 8l-4 4 4 4m10-8 4 4-4 4"/>',
  menu:'<path d="M3 7h18M3 16h18"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
  place:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  viber:'<path d="M12 3c4.9 0 8 2.6 8 7.4 0 4.7-3.1 7.3-8 7.3-.8 0-1.5 0-2.2-.2L6 20v-3.3c-1.3-1.2-2-3-2-5.3C4 5.6 7.1 3 12 3Z"/><path d="M9.4 8.2c.3-.3.8-.3 1 .1l.6 1c.2.3.1.7-.2.9l-.4.3c.4.9 1.1 1.7 2.1 2.2l.3-.4c.2-.3.6-.4.9-.2l1 .6c.4.2.4.7.1 1-.6.7-1.5.9-2.4.5-1.6-.7-2.9-2-3.6-3.6-.3-.9-.1-1.8.6-2.4Z"/>',
  telegram:'<path d="m21 4-3 16-6-5-3 3v-4l9-8-11 6-4-2Z"/>',
  chat:'<path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4A8 8 0 1 1 20 12Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>'
};
const icon = name => `<svg class="ico i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const vehicles = [
  {id:'nqr',model:'Isuzu NQR90',body:'Рефрижератор',caption:'Для охолоджених і заморожених продуктів',desc:'Холодильна установка підтримує температуру в дорозі. Вантажопідйомність шасі дає змогу встановити ізотермічний кузов і підібрати обладнання під ваш маршрут.',facts:[['до 6,1 т','Вантажність шасі'],['190 к. с.','Потужність'],['Євро 5','Екостандарт']],details:[['Повна маса','9 500 кг'],['Двигун','Isuzu 4HK1, 5,2 л'],['Колісна база','3 365 / 3 815 / 4 475 мм'],['Коробка передач','6-ступенева'],['Кабіна','3 місця'],['Ціна','за запитом']],key:'рефрижератор ізотермічний холод заморожені продукти 6т NQR 90',variant:'cold'},
  {id:'nmr',model:'Isuzu NMR85',body:'Бортова платформа з тентом',short:'Борт-тент',caption:'Для міської та приміської доставки',desc:'Компактна вантажівка для маршрутів із частими зупинками. Відкидні борти дають доступ до вантажу збоку, а тент захищає його від опадів.',facts:[['3,5 т','Вантажність шасі'],['124 к. с.','Потужність'],['Євро 5','Екостандарт']],details:[['Повна маса','5 500 кг'],['Двигун','Isuzu 4JJ1, 3,0 л'],['Колісна база','3 345 мм'],['Кабіна','3 місця'],['Кузов','борт із тентом, фургон або платформа'],['Ціна','за запитом']],key:'бортовий тентована платформа тент 3т 3,5т NMR 85 місто палети',variant:'tent'},
  {id:'npr',model:'Isuzu NPR75',body:'Промтоварний фургон',caption:'Для доставки товарів у закритому кузові',desc:'Закритий фургон захищає товар від негоди. Для цього автомобіля використали алюмінієві композитні панелі, вологостійку підлогу та стрічку для фіксації вантажу.',facts:[['4,6 т','Вантажність шасі'],['155 к. с.','Потужність'],['Євро 5','Екостандарт']],details:[['Повна маса','7 500 кг'],['Двигун','Isuzu 4HK1, 5,2 л'],['Колісна база','3 815 / 4 475 мм'],['Кабіна','3 місця'],['Кузов у прикладі','композитні панелі, LED, кріплення стрічкою'],['Ціна','за запитом']],key:'промтоварний фургон NPR 75 доставка сухий вантаж меблі товари 4,6т',variant:'dry'}
];
const bodies = [
  ['cold','Ізотермічні фургони','Для охолоджених і заморожених продуктів','Теплоізоляція сповільнює нагрівання вантажу. Для тривалих рейсів і замороженої продукції передбачаємо кріплення під холодильну установку.','Ізоляція під температурний режим|Задні або додаткові бічні двері|Внутрішня ширина під європалети','kurcha_isuzu_nqr_ref_1','izotermicheskie-refrizheratornye-furgony','рефрижератор холодильник морозиво холод температура'],
  ['tent','Бортові й тентовані кузови','Для палет і габаритних вантажів','Підбираємо висоту й кількість секцій бортів, покриття підлоги та конструкцію тенту. Зсувний дах дає змогу завантажувати машину краном.','Відкидні борти|Розбірний або стаціонарний каркас|Бічне й верхнє завантаження','borttentnew_bort_tent_7','bortovye-i-tentovanye-kuzova','платформа борт тент палети'],
  ['dry','Промтоварні фургони','Для сухих товарів, меблів і техніки','Закритий кузов відокремлює товар від вулиці. Кріплення всередині підбираємо так, щоб пакунки й великі предмети не рухалися під час перевезення.','Композитні панелі|Внутрішнє освітлення|Фіксатори дверей','30.11.2015_2','promtovarnye-furgony','посилки коробки меблі'],
  ['bread','Хлібні фургони','Для хліба й кондитерських виробів','Усередині встановлюємо стійки з напрямними. Кількість лотків і розташування бічних дверей підбираємо під обсяг та порядок розвантаження.','Напрямні під лотки|Підлога з вологостійкої фанери|Утеплення за запитом','promka_hlebnie_4','khlebnye-kuzova-furgony','випічка хліб пекарня'],
  ['special','Спеціальні фургони','Для майстерень і виїзних бригад','Узгоджуємо планування робочого місця та відсіків для інструментів. Обладнання кріпимо з урахуванням доступу до нього під час виїзних робіт.','Один або два відсіки|Шафи та верстак|Місце під генератор','specfurgon_20200310_134100','spetsialnye-kuzova-furgony','аварійна майстерня спецфургон']
];
const services = [
  ['Кузовний ремонт автобусів','Відновлення каркаса, зовнішніх панелей, підлоги, сидінь і поручнів. Працюємо з автобусами Богдан, Еталон, ПАЗ та I-VAN.'],
  ['Переобладнання транспорту','Облаштування низького входу, додаткових дверей і підйомника для пасажирів, які користуються кріслами колісними.','/pereoborydovanie-avtobysov'],
  ['Ремонт кузовів і фургонів','Відновлення підрамників, бортів, воріт, підлоги й тентових конструкцій після пошкоджень.'],
  ['Ремонт автобусів після ДТП','Відновлення геометрії кузова, пошкоджених секцій каркаса й обшивки.'],
  ['Агрегатний ремонт','Ремонт двигуна, коробки передач, ходової частини, кермового управління та гальмівної системи.'],
  ['Додаткове обладнання','Опалення й кондиціонування, освітлення та оснащення пасажирського салону.']
];
const logo = '<a class="brand" href="./" aria-label="Трак-Бас — головна"><img src="media/truck-bus.png" width="165" height="80" alt="Truck Bus"></a>';
const routes = [['catalog','Каталог техніки'],['bodies','Кузови'],['service','Сервіс'],['works','Наші роботи'],['about','Про нас'],['contacts','Контакти']];
const links = page => routes.map(([id,title])=>`<a href="${id}.html"${id===page?' aria-current="page"':''}>${title}</a>`).join('');
const inquire = (topic, text='Уточнити вартість', style='btn') => `<a class="${style}" href="contacts.html?subject=${encodeURIComponent(topic)}#request">${text}</a>`;
const header = page => `<a class="skip" href="#main">До змісту</a>
<header><div class="wrap bar">${logo}<nav id="nav" aria-label="Головне меню">${links(page)}<a class="btn mobile-only" href="contacts.html#request">Залишити запит</a></nav>
<div class="call"><a class="phone" href="tel:+380638363863" aria-label="Зателефонувати +38 (063) 836 38 63">${icon('phone')}<span>+38 (063) 836 38 63</span></a><a class="btn head-cta" href="contacts.html#request">Залишити запит</a><button id="menu" aria-label="Відкрити меню" aria-controls="nav" aria-expanded="false">${icon('menu')}${icon('close')}</button></div></div></header>`;
const footer = `<footer><div class="wrap foot"><div>${logo}<p>Комерційні автомобілі<br>Черкаси, Україна</p></div><nav aria-label="Розділи">${links('')}</nav><div class="foot-contacts">${phone}${email}<a href="contacts.html">бульв. Шевченка, 242/1, офіс 704 Б</a><span class="foot-hours">${hours}</span>${chat('foot-messengers')}</div></div>
<div class="wrap legal"><span>© ${new Date().getFullYear()} Трак-Бас</span><a href="partners.html">Співпраця</a><a href="privacy.html">Політика конфіденційності</a><a href="terms.html">Умови використання</a><a href="#main">Нагору ↑</a></div></footer>
<div class="call-dock"><a class="call-float" href="tel:+380638363863" aria-label="Зателефонувати +38 (063) 836 38 63">${icon('phone')}<span>Зателефонувати</span></a>${chat('dock-messengers')}</div>
<script src="app.js" defer></script>`;
const lead = (title,copy) => `<div class="wrap intro"><h1>${title}</h1><p>${copy}</p></div>`;
const facts = v => `<dl class="facts">${v.facts.map(([val,key])=>`<div><dt>${key}</dt><dd>${val}</dd></div>`).join('')}</dl>`;
const element = (title,copy,href,button) => `<section class="wrap contact-band"><div><h2>${title}</h2><p>${copy}</p></div>${inquire(href,button)}</section>`;
const ld = '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'AutoDealer',name:'Трак-Бас',alternateName:'Truck Bus',url:root,logo:root+'media/truck-bus.png',image:root+'media/og/index.jpg',telephone:'+380638363863',email:'truck1bus@ukr.net',address:{'@type':'PostalAddress',streetAddress:'бульв. Шевченка, 242/1, офіс 704 Б',addressLocality:'Черкаси',addressCountry:'UA'},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday'],opens:'09:00',closes:'20:00'},{'@type':'OpeningHoursSpecification',dayOfWeek:'Saturday',opens:'09:00',closes:'18:00'}],areaServed:'Україна',brand:['Isuzu']})+'</script>';
function page(id,title,description,html,active=id,img='nqr'){
  if(id!=='404')pages.push(id==='index'?'':id+'.html');
  html = html.replace(/^[ \t]+$/gm,'');
  const base = id==='404' ? '<base href="/">' : '';
  fs.writeFileSync(dir+'/'+id+'.html',`<!DOCTYPE html>
<html lang="uk">
<head><meta charset="utf-8">${base}<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}"><meta name="robots" content="noindex,follow"><meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${root}media/og/${fs.existsSync(dir+'/media/og/'+id+'.jpg')?id:img}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta property="og:url" content="${root}${id==='index'?'':id+'.html'}">${id==='404'?'':`<link rel="canonical" href="${root}${id==='index'?'':id+'.html'}">`}${id==='index'||id==='contacts'?ld:''}
<link rel="icon" type="image/svg+xml" href="favicon.svg"><link rel="stylesheet" href="style.css">${html.includes('data-album=')?'<link rel="stylesheet" href="gallery.css">':''}${id==='index'?'':'<link rel="stylesheet" href="inside.css">'}</head>
<body data-page="${id}">${header(active)}${id==='index'?'':'<div class="reading-line" aria-hidden="true"></div>'}<main id="main">${html}</main>${footer}${albumData(html)}</body></html>\n`);
}

function compare(){
  return `<div class="compare" data-compare>
    <img loading="lazy" src="media/nqr.webp" alt="Готовий рефрижератор Isuzu NQR90">
    <img loading="lazy" class="base-truck" src="media/chassis.webp" alt="Шасі Isuzu NQR90 без кузова">
    <span class="grip"><i>${icon('compare')}</i></span>
    <input type="range" value="44" min="0" max="100" aria-label="Порівняйте шасі та готовий рефрижератор">
    <div class="compare-keys"><button data-part="100">Шасі</button><button data-part="0">З кузовом</button></div>
    <span class="illus">Ілюстрація</span>
  </div>`;
}
function showcase(){
 return `<section class="work"><div class="wrap split">
 <div class="work-copy"><p class="kicker">Виробництво кузовів</p><h2>Від шасі до <em>готового фургона</em></h2><p>Порівняйте шасі Isuzu NQR90 з готовим рефрижератором. Для вашого автомобіля підберемо розміри кузова, теплоізоляцію й тип дверей.</p><a class="btn outline" href="bodies.html">Усі типи кузовів</a></div>
 ${compare()}</div></section>`;
}
const chassisTable = `<section class="wrap section spec-compare" id="compare">
<p class="kicker">Isuzu · Серія N</p><h2>Порівняйте <em>шасі</em></h2>
<table aria-label="Порівняння шасі Isuzu"><thead><tr>${vehicles.map(v=>`<th scope="col"><a href="${v.id}.html"><img src="media/${v.id}-side.webp" loading="lazy" alt="">${v.model.slice(6)} ↗</a></th>`).join('')}</tr></thead>
<tbody>${['Вантажність шасі','Повна маса','Потужність','Колісна база','Приклад кузова'].map(k=>`<tr><th colspan="3">${k}</th></tr><tr>${vehicles.map(v=>`<td>${k==='Приклад кузова'?(v.id==='nmr'?'Борт із тентом':v.body):Object.fromEntries([...v.facts.map(([a,b])=>[b,a]),...v.details])[k].replace(/(\d) (\d{3})/g,'$1&nbsp;$2')}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p>Щоб визначити вагу вантажу, від вантажності шасі відніміть масу кузова й додаткового обладнання. Для точного розрахунку вкажіть, що перевозите, вагу партії та кількість палет.</p>
${inquire('Порівняння шасі Isuzu','Підібрати шасі')}</section>`;
const questions=`<section class="wrap section buyer-help"><h2>Питання <em>перед вибором</em></h2>
<details><summary>Як порівняти три моделі Isuzu?</summary><p>Почніть із маси вантажу. Додайте вагу кузова, гідроборта та іншого обладнання й порівняйте результат із вантажністю шасі. Точну конфігурацію перевіримо з урахуванням навантаження на осі.</p><a class="link" href="catalog.html#compare">Порівняти шасі →</a></details>
<details><summary>Чи потрібен рефрижератор?</summary><p>Ізотермічний кузов сповільнює обмін теплом. Якщо під час рейсу потрібне активне охолодження, варто розглянути холодильну установку. Для підбору вкажіть температуру продукту, тривалість рейсу та кількість зупинок.</p></details>
<details><summary>Як дізнатися, скільки палет увійде?</summary><p>Повідомте розміри палет разом із вантажем і загальну вагу партії. Врахуємо внутрішні розміри кузова, ширину дверей і спосіб завантаження.</p></details>
<details><summary>Що надіслати для оцінки ремонту?</summary><p>Вкажіть модель і рік випуску. Додайте до листа загальне фото автомобіля та крупні плани пошкоджень. Перед поїздкою узгодьте з менеджером місце й час огляду.</p><a class="link" href="service.html">Обрати послугу →</a></details></section>`;
const processSteps=`<section class="tray"><div class="wrap section"><h2>Від запиту <em>до пропозиції</em></h2><ol class="route-list">
<li><strong>Опишіть вантаж</strong>Вкажіть вагу, габарити та маршрут. Якщо вже маєте шасі, додайте його модель.</li>
<li><strong>Підберемо кузов</strong>Обговоримо спосіб завантаження, температурний режим і потрібне обладнання.</li>
<li><strong>Уточнимо умови</strong>Звіримо комплектацію, вартість, строки та гарантію перед замовленням.</li></ol></div></section>`;
const hero = `<section class="showroom" aria-label="Вітрина автомобілів" aria-roledescription="карусель">
<div class="scene">
<div class="panorama"><span class="illus">Ілюстрація</span><div class="frames">${vehicles.map((v,i)=>`<img src="media/${v.id}.webp" alt="${v.model} — ${v.body}" class="slide${i===0?' active':''}" aria-hidden="${i!==0}" ${i===0?'fetchpriority="high"':'fetchpriority="low"'}>`).join('')}</div>
<div class="points" hidden>${[0,1].map(i=>`<button class="point" aria-expanded="false" aria-controls="point-info"><span></span></button>`).join('')}<div id="point-info" role="status" hidden></div></div></div>
<div class="wrap inner"><div class="show-text">
<h1 class="kicker">Комерційні автомобілі Isuzu у Черкасах</h1>
<div aria-live="polite" aria-atomic="true">${vehicles.map((v,i)=>`<div class="slide-data" ${i?'hidden':''}><div class="slide-title"><h2 class="slide-h">${v.model}</h2><p class="variant">${v.short||v.body}</p></div>
${facts(v)}
<div class="actions"><a href="${v.id}.html" class="btn">Про модель</a>${inquire(v.model+' · '+v.body,'Дізнатися ціну','btn outline')}</div></div>`).join('')}</div>
</div>
<div class="controller"><button data-shift="-1" aria-label="Попередня модель">${icon('prev')}</button><button data-shift="1" aria-label="Наступна модель">${icon('next')}</button><span id="position">01</span><span class="track"><i></i></span><span>03</span></div></div></div>
<div class="picker"><div class="wrap choices" role="group" aria-label="Виберіть модель">
${vehicles.map((v,i)=>`<button class="choice" data-model="${i}" aria-pressed="${i===0}"><img src="media/${v.id}-side.webp" alt=""><span><strong>${v.model}</strong><small>${v.short||v.body}</small></span></button>`).join('')}
<a class="all-models" href="catalog.html">${icon('grid')} Весь каталог</a>
</div></div></section>`;
const steps=(images,title)=>stepper(images,title,title.startsWith('Тент')?'work-63.html':'bus-body.html');
const selection=`<section class="wrap section pick-section" id="catalog">
<div class="heading"><h2>Знайдіть свій <em>наступний автомобіль.</em></h2><a class="btn outline" href="catalog.html">${icon('grid')} Каталог техніки</a></div>
<div class="finder"><div class="finder-text"><h3>Що ви перевозите?</h3><div class="tags" role="group" aria-label="Вид вантажу">${['Продукти','Палети','Меблі та техніку','Випічку','Обладнання бригади'].map((t,i)=>`<button data-load="${i}" aria-pressed="${i===0}">${t}</button>`).join('')}</div></div>
<div aria-live="polite">${bodies.map(([id,name,sub,desc],i)=>{
const v=vehicles[i];return `<div class="suggestion" ${i?'hidden':''}><div><p class="mini">${v?'Варіант виконання':'Кузов на замовлення'}</p><h3>${v?v.model:name}</h3><p>${v?v.body:sub}</p><a class="link" href="${v?v.id+'.html':'bodies.html#'+id}">${v?'Переглянути модель':'Переглянути кузов'}</a></div><img loading="lazy" alt="${name}" src="${v?'media/'+v.id+'-side.webp':'assets/images_'+bodies[i][5]+'.webp'}"></div>`}).join('')}</div></div></section>`;
const workshop = `<section class="wrap section split workshop" id="services"><div class="work-copy"><p class="kicker">Сервіс</p><h2>Ремонт і <em>переобладнання</em></h2><p>Відновлюємо кузови та салони автобусів, ремонтуємо фургони. У цьому проєкті облаштували низький вхід і додаткові пневматичні двері.</p><a class="link" href="service.html">Послуги майстерні</a></div>
<div class="bus-pair">${[['200','До ремонту'],['203','Після ремонту']].map(([file,caption])=>`<figure><img loading="lazy" alt="Автобус. ${caption}" src="assets/images_${file}.webp"><figcaption>${caption}</figcaption></figure>`).join('')}</div></section>`;
page('index','Трак-Бас — комерційні автомобілі Isuzu у Черкасах','Оберіть вантажівку Isuzu, порівняйте варіанти кузовів та дізнайтеся про ремонт і переобладнання автобусів.',hero+selection+showcase()+processSteps+workshop+picks([65,63,47])+questions+element('Потрібна порада?','Розкажіть, що й куди перевозите. Допоможемо підібрати шасі та кузов.','Підбір автомобіля','Підібрати автомобіль'));
function card(title,sub,url,img,kind,keywords,cta){
 return `<a class="product" ${kind==="truck"?'data-kg="'+Math.round(parseFloat(vehicles.find(v=>v.model===title).facts[0][0].replace(/[^0-9,]/g,"").replace(",","."))*1000)+'"':""} data-type="${kind}" data-search="${title} ${sub} ${keywords}" href="${url}"><div class="product-pic"><img loading="lazy" src="${img}" alt="${title}">${kind==='truck'?'<span class="illus">Ілюстрація</span>':''}${kind==='truck'?`<span class="model-tag">${({'nqr.html':'Шасі до 6,1 т','nmr.html':'Шасі 3,5 т','npr.html':'Шасі 4,6 т'})[url]}</span>`:''}${kind==='truck'?`<img class="alternate" decoding="async" fetchpriority="low" src="${img.replace('-side','')}" alt="">`:''}</div><div class="product-info"><h2>${title}</h2><p>${sub}</p><span class="link">${cta} ${arrow}</span></div></a>`
}
page('catalog','Каталог техніки та кузовів | Трак-Бас','Моделі Isuzu NQR90, NMR85, NPR75. Підбір кузова під вантаж, ремонт і переобладнання.',lead('Каталог <em>техніки</em>','Оберіть шасі та кузов для свого вантажу. Ціну й наявність уточнимо для вашої комплектації.')+`
<section class="wrap catalog"><a class="link compare-link" href="#compare">Порівняти три шасі ↓</a><div class="filters"><div class="tags" role="group" aria-label="Категорії">${[['all','Усі'],['truck','Вантажівки'],['body','Кузови'],['bus','Сервіс']].map(([key,label],i)=>`<button data-filter="${key}" aria-pressed="${!i}">${label}</button>`).join('')}</div><label class="search">${icon('search')}<input id="search" type="search" aria-label="Пошук у каталозі" placeholder="Модель або тип кузова"></label></div>
<p class="note">«5 т» або «5000 кг» — шасі від 5 тонн. Верхню межу задайте як «до 5 т».</p><p role="status" id="result-count"></p><div class="products">
${vehicles.map(v=>card(v.model,v.body,v.id+'.html','media/'+v.id+'-side.webp','truck',v.key+' '+v.caption+' Ісузу Исузу шасі вантажівка вантажний автомобіль '+[...v.facts.flat(),...v.details.flat()].join(' '),'Про модель')).join('')}
${bodies.map(([id,name,sub,desc,options,pic,,keywords])=>card(name,sub,'bodies.html#'+id,'assets/images_'+pic+'.webp','body',keywords+' кузов фургон виготовлення '+desc+' '+options.split('|').join(' '),'Про кузов')).join('')}
${card('Ремонт і переобладнання','Автобуси, фургони та бортові платформи','service.html',albums[2].images[0],'bus','Богдан Еталон ПАЗ I-VAN кузовний ремонт автобуси сервіс '+services.map(s=>s[0]+' '+s[1]).join(' ')+' ДТП аварія двигун коробка передач ходова гальма переобладнання низький вхід підйомник','Перелік послуг')}</div>
<div class="empty" hidden><h2>Нічого не знайдено</h2><p>Змініть категорію або спробуйте пошук за назвою моделі.</p><button class="btn outline" id="reset-search">Скинути пошук</button></div></section>`+chassisTable+element('Допомога з вибором','Підкажемо, яке шасі підійде для вашого вантажу.','Підбір техніки','Залишити запит'));


for(const v of vehicles){
 const albumId={nqr:65,nmr:14,npr:57}[v.id];
 const photos={nqr:[0,1,3],nmr:[0,2,1],npr:[0,2,3]}[v.id];
 const extra={nqr:'Двері тримісної кабіни відчиняються на 90°. На універсальній рамі можна встановити платформу, фургон, евакуатор із частковим завантаженням або цистерну для харчових рідин.',nmr:'Компактне шасі з універсальною рамою підходить для бортової платформи, тентованого кузова та фургонів різних типів.',npr:'Приклад оснащення фургона 2015 року: фанерна обрешітка зі стрічкою для кріплення вантажу та підлога з бакелітової фанери.'}[v.id];
 page(v.id,v.model+' — '+v.body+' | Трак-Бас',v.caption+'. '+v.desc,`
 <section class="wrap model"><div class="story-nav"><a href="catalog.html" class="back-link">${icon('grid')} Каталог техніки</a><nav class="model-tabs" aria-label="Моделі Isuzu">${vehicles.map(item=>`<a href="${item.id}.html"${item===v?' aria-current="page"':''}>${item.model.split(' ')[1]}</a>`).join('')}</nav></div><div class="split">
 <div><div class="kicker">${v.body}</div><h1>${v.model}</h1><h2>${v.caption}</h2><p>${v.desc}</p>
 <div class="actions">${inquire(v.model+' · '+v.body)}<a class="btn outline" href="bodies.html#${v.variant}">Про кузов</a></div></div>
 <div class="viewer"><div class="model-photo"><img src="media/${v.id}.webp" fetchpriority="high" alt="${v.model}, ${v.body}"><img src="media/${v.id}-side.webp" alt="${v.model} збоку" hidden><span class="illus">Ілюстрація</span></div><div class="angles" role="group" aria-label="Ракурс автомобіля"><button data-angle="0" aria-pressed="true">Ракурс ¾</button><button data-angle="1" aria-pressed="false">Збоку</button><button data-album="${albumId}">${icon('grid')} Фото</button></div></div></div></section>
 <section class="tray"><div class="wrap specsheet"><div><h2>Характеристики</h2><p>Корисне навантаження готового автомобіля залежить від маси кузова й обладнання. Дані шасі — за ПАТ «ЧАЗ».</p><p>${extra}</p>${v.id==='nqr'?'<button class="link" data-album="16">Шасі й варіанти кузовів</button>':''}</div>
 <dl>${[...v.facts.map(([val,k])=>[k,val]),...v.details].map(([k,val])=>`<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl><a class="link compare-link" href="catalog.html#compare">Порівняти з іншими шасі ↗</a></div></section>
 <section class="wrap section"><div class="heading"><h2>${v.model} <em>у деталях</em></h2><button data-album="${albumId}" class="link">Усі фото (${albums[albumId].images.length})</button></div><div class="gallery">${photos.map(i=>photo(albumId,i)).join('')}</div><a class="link project-link" href="work-${v.id==='nmr'?62:albumId}.html">${v.id==='nmr'?'Ізотермічний фургон на шасі NMR':'Як облаштували фургон'} ${icon('next')}</a></section>
 ` + element('Цікавить '+v.model+'?','Уточніть комплектацію, ціну й наявність у менеджера.',v.model+' · '+v.body,'Запитати про модель'),'catalog',v.id);
}
const bodyChooser = `<div class="wrap bodies"><div class="body-types" role="group" aria-label="Види кузовів">${bodies.map(([id],i)=>`<button data-body="${id}" aria-controls="${id}" aria-pressed="${i===0}">${silhouette(i)}<span>${["Ізотермічні","Бортові й тенти","Промтоварні","Хлібні","Спеціальні"][i]}</span></button>`).join("")}</div>
${bodies.map(([id,title,sub,desc,options],i)=>{
 const albumId=[9,7,8,11,10][i];
 return `<div class="body-panel split" id="${id}" ${i?"hidden":""}>
 ${reel(albums,albumId,0,true)}
 <div class="body-copy"><p class="kicker">${sub}</p><h2>${title}</h2><p>${desc}</p><ul>${options.split("|").map(s=>`<li>${s}</li>`).join("")}</ul><div class="actions"><a class="btn" href="${topics[albumId]}.html">Конструкція й оснащення ${arrow}</a>${inquire(title,"Обговорити кузов","link")}</div></div>
 </div>`}).join("")}</div>`;
page('bodies','Виготовлення кузовів | Трак-Бас','Фургони та бортові платформи для різних вантажів. Приклади оснащення та виготовлення кузовів у Черкасах.',lead('Кузови <em>під ваш вантаж</em>','Оберіть тип кузова, щоб порівняти конструкцію, оснащення й приклади робіт.')+bodyChooser+
`<div class="work"><div class="wrap split"><div class="work-copy"><p class="kicker">Isuzu NQR90 · Візуалізація</p><h2>Від шасі до <em>рефрижератора</em></h2><p>Потягніть роздільник, щоб побачити, як ізотермічний кузов і холодильна установка розміщуються на шасі.</p><a class="link" href="production.html">Як виготовляємо кузови</a></div>${compare()}</div></div>
<section class="wrap section">${steps([['5','Бічне завантаження','Відсуньте тент і відкрийте борти, щоб завантажувати палети збоку.'],['4','Верхнє завантаження','Зсувна покрівля звільняє простір для подачі вантажу згори.'],['2','Напрямна даху','Каркас даху рухається вздовж напрямної до передньої стінки.'],['1','Закритий кузов','У транспортному положенні тент закриває кузов згори та з боків.']].map(([num,...rest])=>['borttentnew_bort_tent_'+num,...rest]),'Тент зі зсувним дахом')}</section>`+element('Підберемо кузов','Розкажіть про шасі, вантаж і спосіб завантаження.','Виготовлення кузова','Обговорити кузов'));
const repairs=[['_svarka1','Відновлення каркаса','Після демонтажу обшивки оглядаємо каркас і замінюємо пошкоджені ділянки.'],['_svarka2','Монтаж панелей','На відновлений каркас встановлюємо зовнішні панелі кузова.'],['4','Фарбування','Готуємо поверхню, ґрунтуємо та фарбуємо кузов.'],['_salon25','Оздоблення салону','Монтуємо підлогу, обшивку, поручні та сидіння.']].map(([end,...rest])=>['remont_kuzova_new_remont_kuzova_avtobusa'+end,...rest]);
page('service','Ремонт та переобладнання автобусів | Трак-Бас','Ремонт кузовів автобусів, агрегатів, фургонів та переобладнання пасажирського транспорту в Черкасах.',lead('Сервіс <em>і переобладнання</em>','Відновлюємо автобуси та вантажні кузови в Черкасах. Оберіть послугу, щоб побачити приклади робіт.')+
workshopMenu(services,topics,albums,inquire)+`
<section class="tray"><div class="wrap">${steps(repairs,'Етапи кузовного ремонту')}</div></section>
<section class="wrap section split case"><div><p class="kicker">Виконані роботи</p><h2>Низький вхід <em>до автобуса</em></h2><p>Під час відновлення автобуса встановили додаткові пневматичні двері й облаштували низьку підлогу для зручнішої посадки.</p><div class="tags phase-switch" role="group" aria-label="Стан автобуса"><button data-view="0" aria-pressed="true">До ремонту</button><button data-view="1" aria-pressed="false">Після ремонту</button></div><a class="link" href="work-47.html">Фото й опис робіт</a></div>
<div class="case-photos"><img loading="lazy" alt="До ремонту" src="assets/images_200.webp"><img loading="lazy" alt="Після переобладнання" src="assets/images_203.webp" hidden></div></section>`+
element('Обговоріть ремонт','Вкажіть модель транспорту та опишіть пошкодження.','Ремонт транспорту','Залишити запит'));


page('about','Про компанію Трак-Бас | Черкаси','Автомобілі, виробництво кузовів та ремонт комерційного транспорту в Черкасах. Роботи Трак-Бас.',
`<section class="wrap section split about"><div><p class="kicker">Трак-Бас · Черкаси</p><h1>Транспорт — ваша справа. <em>Його надійність — наша.</em></h1></div><div><p>Підбираємо комерційні автомобілі Isuzu для міських і міжміських перевезень. Вибір починаємо з вантажу, маршруту й способу завантаження.</p><p>У Черкасах виготовляємо фургони та бортові платформи, відновлюємо кузови й салони автобусів. Ремонтуємо також причепи й напівпричепи.</p><p>Працюємо з технікою Isuzu, Hyundai, Iveco, Mercedes-Benz, MAN, Volvo, Scania, DAF і Renault.</p><a class="link" href="partners.html">Співпраця з партнерами</a></div></section>
<div class="wrap about-film">${[[6,0,"Каркас"],[6,1,"Монтаж кузова"],[57,0,"Готовий фургон"]].map(([id,n,l])=>`<figure>${photo(id,n)}<figcaption>${l}</figcaption></figure>`).join("")}</div>`+picks([66,65,62])+element('Поговорімо про ваш автомобіль','Зв’яжіться з менеджером, щоб узгодити комплектацію чи ремонт.','Консультація','Залишити запит'));
makePages({page,lead,element,inquire,icon});
page('contacts','Контакти Трак-Бас | Черкаси','Телефон, електронна пошта й адреса офісу Трак-Бас. Звернення щодо вартості та комплектації автомобіля.',
`<section class="wrap section contact-layout"><div class="contact-copy"><p class="kicker">Трак-Бас · Черкаси</p><h1>Контакти</h1><p>Зателефонуйте або підготуйте лист, щоб уточнити комплектацію, наявність і вартість.</p><div class="coordinates"><div>${icon('phone')}${phone}</div><div>${icon('mail')}${email}</div><div>${icon('place')}<div>Офіс у Черкасах<br>бульв. Шевченка, 242/1<br>офіс 704 Б<br><a class="link" href="https://www.google.com/maps/search/?api=1&amp;query=Черкаси+бульвар+Шевченка+242%2F1" target="_blank" rel="noopener">Показати на карті</a></div></div><div>${icon('clock')}<div>Пн–Пт 09:00–20:00<br>Сб 09:00–18:00</div></div><div>${icon('chat')}<div><span class="note">Месенджери</span>${chat('contact-messengers')}</div></div></div><p class="note">ТОВ «ТРАК - БАС» · ЄДРПОУ 41894173<br>Перед поїздкою до офісу узгодьте час зустрічі телефоном.</p></div>
<form id="request" action="mailto:truck1bus@ukr.net" method="post" enctype="text/plain"><h2>Ваш <em>запит</em></h2><div class="fields"><label>Ім’я<input name="name" autocomplete="name" required maxlength="90" placeholder="Ваше ім’я"></label><label>Телефон<input name="phone" type="tel" autocomplete="tel" required maxlength="24" placeholder="+380"></label></div>
<label>Тема<input name="subject" required maxlength="200" value="Підбір автомобіля" list="topics"></label>
<datalist id="topics"><option>Підбір автомобіля</option><option>Виготовлення кузова</option><option>Ремонт автобуса</option><option>Переобладнання</option><option>Співпраця</option></datalist>
<label>Подробиці<textarea name="message" rows="4" maxlength="900" placeholder="Що плануєте перевозити або які роботи потрібні?"></textarea></label>
<div class="actions"><button class="btn" type="submit">Підготувати лист</button><button class="link" id="copy" type="button">Скопіювати запит</button></div><p class="note" role="status" id="form-status">Лист відкриється у вашій пошті. Надішліть його, щоб менеджер отримав запит.</p><p class="note privacy">Ім’я та телефон використовуємо лише для відповіді на ваш запит. Детальніше — у <a href="privacy.html">Політиці конфіденційності</a>.</p><div class="form-messengers"><span>Зручніше написати?</span>${chat()}</div></form></section>`);
page('privacy','Політика конфіденційності | Трак-Бас','Які дані отримує сайт Трак-Бас, як вони використовуються та захищаються.',`<article class="wrap section legal-page">${legal.privacy}</article>`,'');
page('terms','Умови використання сайту | Трак-Бас','Умови використання сайту Трак-Бас.',`<article class="wrap section legal-page">${legal.terms}</article>`,'');
page('404','Сторінку не знайдено | Трак-Бас','Повернутися до каталогу автомобілів.',`<div class="wrap section empty lost"><img src="media/nmr-side.webp" alt=""><p class="kicker">404</p><h1>Сторінку не знайдено</h1><a class="btn" href="catalog.html">Відкрити каталог</a></div>`);
fs.writeFileSync(dir+'/.nojekyll','');
// Проєкт № 48 об’єднано з № 63: старе посилання веде на нову сторінку.
fs.writeFileSync(dir+'/work-48.html','<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="'+root+'work-63.html"><meta http-equiv="refresh" content="0; url=work-63.html"><title>Борт-тент: три способи завантаження | Трак-Бас</title></head><body><a href="work-63.html">Перейти на сторінку проєкту</a></body></html>\n');
fs.writeFileSync(dir+'/robots.txt','User-agent: *\nDisallow:\n');
fs.writeFileSync(dir+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(file=>'<url><loc>'+root+file+'</loc></url>').join('\n')+'</urlset>\n');
