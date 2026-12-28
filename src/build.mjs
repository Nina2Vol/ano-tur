import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { title, intro, about, stats, steps, reasons, mission, areas, process as teamSteps, audience, projectFilters, projects } from './content.mjs';
import { articleFilters, articles } from './articles.mjs';
const crops=JSON.parse(readFileSync(new URL('./crops.json',import.meta.url)));
// Необязательный адрес сайта вместе с путём репозитория для карты сайта и соцсетей.
const base = process.env.SITE_URL ? new URL(process.env.SITE_URL) : null;
if (base && (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash)) {
  throw Error('SITE_URL должен быть публичным HTTPS-адресом сайта без параметров');
}
const origin = base ? base.href.replace(/\/+$/, '') : '';
const email='hello@startnauka.ru';
const out=(name,str)=>writeFileSync(new URL('../'+name,import.meta.url),str);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const typ=s=>s.replace(/(?<![а-яёa-z0-9-])(в|во|на|над|для|между|без|из|под|о|об|у|к|ко|по|про|через|от|с|со|до|после|вокруг|при|за|перед|против|вместо|благодаря|кроме|помимо|ради|около|среди|из-за|вне|внутри|из-под|вдоль|мимо|сквозь|и|а|но|не) +(?=\S)/gi,'$1\u00a0').replace(/(\d) (?=\d{3}\b)/g,'$1\u00a0').replace(/ — /g,'\u00a0— ');
// Снимаем только одиночную точку в конце абзаца, сохраняя текст для метаданных.
const format=html=>html
 .replace(/(?<!\.)\.(?=(?:\s*<\/(?:a|em|strong|span|mark)>)*\s*<\/p>)/gi,'')
 .split(/(<[^>]+>)/g).map((s,i)=>i%2?s:typ(s)).join('');
const pad=n=>String(n).padStart(2,'0');
// Встраиваем векторы в страницу, чтобы линии можно было прорисовывать по отдельности.
function rays(name, layout) {
 const svg=readFileSync(new URL('../assets/'+name+'.svg',import.meta.url),'utf8').trim();
 return svg.replace('<svg ', `<svg class="rays ${layout}" aria-hidden="true" focusable="false" `)
    .replaceAll('<path pathLength=', '<path class="ray" pathLength=');
}
const arrow='<i class="arrow" aria-hidden="true"></i>';
const href = url => url.startsWith('./') ? 'index.html' + url.slice(2)
  : /^[a-z0-9-]+$/.test(url) ? url + '.html' : url;
const link=(text,url,classes='')=>`<a href="${href(url)}" class="link ${classes}">${text}${arrow}</a>`;
const logo=`<a class="brand" href="index.html" aria-label="Территория устойчивого развития, главная"><img src="assets/logo.svg" width="209" height="68" alt="Территория устойчивого развития"></a>`;
const artURL=a=>href('article-'+a.id);
const projectURL=p=>href(p.id);
const photoTitles=['Работа над моделью с картонной шестерёнкой','Эксперты на финале IMAKE','Участники IMAKE Camp общаются на встрече','Обсуждение задания в группе','Участники образовательной смены IMAKE','Демонстрация модели самолёта на финале IMAKE','Научное шоу на Арктик Фесте в Чите','Участник инженерного челленджа с макетом','Сборка модели на занятии PowerTech','Выставка изобретений IN’HUB','Зимняя улица Норильска','Командная работа на IMAKE Camp','Сборка прототипа в мастерской','Школьники испытывают конструкцию парашюта','Мастерская образовательной смены IMAKE','Выступление перед слушателями','Юный изобретатель представляет проект'];
let pageID;
const photo=(num,priority=false)=>{
 const [[w,h,x,y],[mw,mh,mx,my]]=crops[pageID][num];
 const path='assets/photos/'+pad(num);
 for(const ext of ['.webp','-800.webp'])if(!existsSync(new URL('../'+path+ext,import.meta.url)))throw Error(path);
 return `<span class="photo" style="--crop:${x}% ${y}%;--smallcrop:${mx}% ${my}%;--ratio:${w}/${h};--smallratio:${mw}/${mh}"><img width="${Math.round(w)}" height="${Math.round(h)}" src="${path}.webp" srcset="${path}-800.webp 800w, ${path}.webp ${num===16?1891:num===7?1654:[2,5,6,15,17].includes(num)?1535:1536}w" sizes="(max-width:760px) ${mw<150?'32':'94'}vw, (max-width:1440px) ${Math.ceil(w/14.4)}vw, ${Math.round(w)}px" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async" alt="${photoTitles[num-1]}"></span>`;
};
const navItems=[['О нас','about'],['Проекты','projects'],['Партнёрам','./#partners'],['Статьи','articles']];
const nav=(active='',cls='')=>`<nav class="${cls}">${navItems.map(([name,url])=>`<a href="${href(url)}"${url===active?' aria-current="page"':''}>${name}</a>`).join('')}</nav>`;
const header=active=>`<header id="top" class="blue"><div class="wrap head">${logo}${nav(active,'primary')}${link('Обсудить проект','#contact','talk')}<button type="button" class="open-menu" aria-haspopup="dialog" aria-controls="menu">Меню <span></span></button></div></header>
<dialog id="menu" class="blue" aria-label="Меню сайта"><div class="wrap"><div class="head">${logo}<button type="button" class="close" aria-label="Закрыть меню">Закрыть</button></div><nav>${[['Главная','./'],...navItems].map(([label,url])=>link(label,url)).join('')}</nav>${link('Обсудить проект','#contact','btn white')}${rays('menu','menu-rays')}</div></dialog>`;
const contact=()=>`<section class="contact" id="contact"><div class="wrap two">
<div class="contact-title"><p class="label">Связаться с нами</p><h2>Обсудим<br><em>проект?</em>${rays('contact-small','compact')}</h2>
<p>Есть идея научного, инженерного или образовательного проекта? Расскажите нам о ней.</p><a class="email" href="mailto:${email}">${email}</a></div>
<form id="request" class="ym-hide-content" data-address="${email}" autocomplete="on">
<label class="field"><input class="ym-disable-keys" autocomplete="name" autocapitalize="sentences" maxlength="80" placeholder=" " required><span>Имя</span></label>
<label class="field"><input class="ym-disable-keys" autocomplete="organization" maxlength="120" placeholder=" "><span>Компания / организация</span></label>
<label class="field"><input class="ym-disable-keys" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="120" placeholder=" " required><span>Телефон или электронная почта</span></label>
<label class="field"><textarea class="ym-disable-keys" rows="3" placeholder=" " maxlength="1100" required></textarea><span>Расскажите о вашей задаче</span></label>
<label class="consent"><input class="ym-disable-keys" type="checkbox" required>Согласен на обработку данных для ответа на обращение</label>
<button class="btn" type="submit" disabled>Подготовить письмо ${arrow}</button>
<p class="hint">Откроется ваша почта. Проверьте письмо и отправьте его на ${email}.</p>
<div id="draft" class="ym-hide-content" hidden><label>Текст письма<textarea class="ym-disable-keys" readonly rows="6"></textarea></label><button type="button" class="link copy">Скопировать текст</button><p role="status"></p></div>
<noscript>Напишите нам на <a href="mailto:${email}">${email}</a></noscript>
</form>${rays('contact','wide')}</div></section>`;
const footer=()=>`<footer class="blue"><div class="wrap foot">${logo}${nav('','foot-nav')}${link('Наверх','#top','up')}<small>© АНО «Территория устойчивого развития»</small>${link('Обсудить проект','#contact','foot-talk')}</div></footer>`;
const urls=[];
function page(id,name,active,description,render){
 pageID=id;
 const url=origin+'/'+(id==='index'?'':href(id)),meta=esc(description);
 const titleText=esc((id==='index'?'':name+' — ')+title);
 const cover=pad(id==='index'?1:Number(Object.keys(crops[id])[0]));
 const body=render();
 const count=(body.match(/class="photo"/g)||[]).length;
 if(count!==Object.keys(crops[id]).length)throw Error('Missing photos on '+id);
 urls.push(url);
 out(id+'.html',`<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<script>
if (location.hostname === 'nina2vol.github.io' && location.pathname.startsWith('/ano-tur/')) {
  (function(m,e,t,r,i,k,a){
    m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for(var j=0;j<e.scripts.length;j++){if(e.scripts[j].src===r)return;}
    k=e.createElement(t);a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a);
  })(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=116061986','ym');
  ym(116061986,'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:'dataLayer',
    referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});
}
</script>
<title>${titleText}</title><meta name="description" content="${meta}">
<meta name="theme-color" content="#163874">${origin ? `<link rel="canonical" href="${url}">` : ''}
<meta property="og:title" content="${titleText}"><meta property="og:description" content="${meta}">
<meta property="og:locale" content="ru_RU"><meta property="og:type" content="${id.startsWith('article-')?'article':'website'}">${origin ? `<meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}/assets/photos/${cover}.webp">` : ''}
<link rel="icon" href="assets/favicon.svg">
<link rel="preload" href="assets/fonts/inter-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css"><script defer src="assets/site.js"></script>
</head><body class="p-${id}"><noscript><div><img src="https://mc.yandex.ru/watch/116061986" style="position:absolute;left:-9999px" alt=""></div></noscript>
<a class="skip" href="#main">К содержанию</a>
${format(header(active)+'<main id="main">'+body+contact()+'</main>'+footer())}
</body></html>`);
}
function numbers(items=stats){
 return `<div class="numbers">${items.map(([count,label],i)=>`<div><strong>${items===stats&&!i?'2018':count}</strong><p>${items===stats&&!i?'Начало работы АНО':label}</p></div>`).join('')}</div>`;
}
const stages=(items=steps)=>`<section class="blue pad"><div class="wrap"><h2>${items===steps?'От идеи <mark>до результата</mark>':'Как мы <mark>работаем</mark>'}</h2><ol class="steps">${items.map(([name,desc],i)=>`<li><span class="step-visual"><span class="sr">Этап ${i+1}</span><span class="step-number" aria-hidden="true">${pad(i+1)}</span>${rays('step'+(i+1),'wide')}${rays('step'+(i+1)+'-small','compact')}</span><div><h3>${name}</h3><p>${desc}</p></div></li>`).join('')}</ol></div></section>`;
const reasonsList=(heading,summary,rows,cls='')=>`<section class="pad"><div class="wrap two explain ${cls}"><div><h2>${heading}</h2><p>${summary}</p></div><div>${rows.map(([t,d])=>`<div class="reason"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>`;
const third=(headline,rows)=>`<section class="blue pad"><div class="wrap"><h2>${headline}</h2><div class="thirds">${rows.map(([t,d,k],i)=>`<div><small>${k||pad(i+1)}</small><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></div></section>`;
const pNum=p=>projects.indexOf(p)+6;
const aNum=a=>articles.indexOf(a)+11;
const headingLink=(label='Все проекты',url='projects')=>link(label,url,'section-link');
const projectRow=p=>`<a href="${projectURL(p)}" class="project-row">${photo(pNum(p))}<h3>${p.name}</h3><small>${p.facts[0]}</small><p>${p.summary}</p><span class="link">Подробнее ${arrow}</span></a>`;
const others=(list,heading='Другие проекты')=>`<section class="wrap more pad"><h2>${heading}</h2>${headingLink()}<div class="rows">${list.map(projectRow).join('')}</div></section>`;
page('index',title,'',intro,()=>`
<section class="blue home"><div class="wrap">
<h1>Создаём<br>возможности<br><span class="keep">для <mark>развития</mark></span></h1>
<p>Разрабатываем и реализуем<br class="desk"> научно‑просветительские, инженерные<br class="desk"> и образовательные проекты для компаний,<br class="desk"> людей и территорий</p>
${link('Смотреть проекты','projects','btn white')}
${rays('hero','wide')}${rays('hero-tablet','tablet')}${rays('hero-small','compact')}</div></section>
<section class="wrap home-about pad"><h2>Объединяем людей,<br> знания и технологии</h2>${headingLink('Об организации','about')}
<a class="feature blue" href="about.html">${photo(1,true)}<div><p>С 2018 года мы популяризируем науку и изобретательство. Создаём образовательные программы и развиваем научно-техническую среду в регионах России.</p><small>АНО ТУР</small></div></a>${numbers()}</section>
<section class="wrap home-projects more pad"><h2>Наши проекты</h2>${headingLink()}
<div class="two featured-projects">
<a class="blue lead-project" href="imake.html">${photo(6)}<div><h3>${projects[0].name}${arrow}</h3><p>${projects[0].summary}</p></div></a>
<div class="rows">${projects.slice(1,3).map(projectRow).join('')}</div></div></section>
${stages()}
${reasonsList('Почему нам<br class="desk"> доверяют','Работаем в моногородах, отдалённых районах и регионах России, создавая возможности для образования и профессионального развития.',reasons)}
<section class="partners blue" id="partners"><div class="wrap two"><div><p class="label">Партнёрам</p><h2>Развиваемся<br><mark>вместе</mark></h2><p>Сотрудничаем с компаниями, образовательными организациями и местными партнёрами.</p>${link('Обсудить сотрудничество','#contact','btn white')}</div>${photo(2)}</div></section>`);

function splitTop(heading,lead,num,info=false){
 return `<section class="blue split"><div class="wrap two"><div class="split-copy">
 ${info?'<p class="label">Об организации</p>':link('Все проекты','projects','back')}
 <h1>${heading}</h1><p class="lead">${lead}</p>
 <div class="actions">${info?link('Смотреть проекты','projects','btn white')+link('Обсудить сотрудничество','#contact'):link('Обсудить похожий проект','#contact','btn white')}</div>
 </div>${photo(num,true)}</div></section>`
}
page('about','Об организации','about',about,()=>`
${splitTop('Территория<br>устойчивого<br><mark>развития</mark>','Создаём среду, в которой идеи становятся открытиями',3,true)}
<section class="wrap pad who"><div class="two"><h2>Кто мы</h2><div><p class="lead">${about}</p><p>Мы соединяем запросы компаний и территорий с образовательными форматами, экспертными знаниями и практической деятельностью. В центре нашей работы — человек, его интерес к новому и возможность применить знания на практике.</p></div></div>${numbers()}</section>
${third('Зачем мы <mark>это делаем</mark>',mission)}
${reasonsList('Чем мы<br class="desk"> занимаемся','Помогаем применять знания на практике и создавать совместные проекты для людей и территорий.',areas,'areas')}
${stages(teamSteps)}
<section class="wrap pad"><h2>Для кого мы создаём проекты</h2><div class="two audience">${audience.map(([name,desc,label],i)=>`<div>${photo(4+i)}<small>${label}</small><h3>${name}</h3><p>${desc}</p></div>`).join('')}</div></section>
${others(projects.slice(0,2),'Проекты в действии')}
<section class="blue pad"><div class="wrap two docs"><h2>Информация<br>об организации</h2><div><small>Полное наименование</small><p class="lead">Автономная некоммерческая организация «Территория устойчивого развития»</p>${link('Запросить документы','mailto:'+email+'?subject='+encodeURIComponent('Запрос документов АНО ТУР'),'btn white')}</div></div></section>`);
const projectHeads=['IMAKE —<br class="desk"> Лига<br><mark>изобретателей</mark>','<mark>Арктикфест</mark>','В хорошей<br><mark>компании</mark>','<mark>PowerTech</mark>','<mark>IN’HUB</mark>'];
projects.forEach((p,i)=>page(p.id,p.name,'projects',p.summary,()=>`
${splitTop(projectHeads[i],p.lead||p.summary,pNum(p))}
<section class="pad wrap"><div class="two passport"><div><h2>О проекте</h2><p class="lead">${p.text}</p></div>
<div><h3>Паспорт проекта</h3><dl>${p.facts.map((f,j)=>`<div><dt>${['Направление','Формат','Аудитория','География'][j]}</dt><dd>${f}</dd></div>`).join('')}</dl></div></div>
<div class="two task"><h2>Задача</h2><p class="lead">${p.goal}</p></div></section>
${third('Наше <mark>решение</mark>',p.solution)}
${p.stats?`<section class="wrap pad results"><h2>${(p.results||'Результаты проекта').split(' · ')[0]}</h2>${p.results?.includes(' · ')?`<p class="label">${p.results.split(' · ')[1]}</p>`:''}${numbers(p.stats)}</section>`:''}
${p.context?reasonsList(['','Вклад АНО','Инженерная часть программы','История проекта','О данных форума'][i],'',p.context,'areas'):''}
${others(projects.filter(q=>q!==p).slice(0,3))}`));
const category=a=>articleFilters[a.category];
const stamp=a=>`<span class="stamp"><span>${category(a)}</span><time datetime="${a.date.split('.').reverse().join('-')}">${a.date}</time></span>`;
function card(o,isArticle,featured=false,related=false){
 const name=isArticle?o.title:o.name;
 const url=isArticle?artURL(o):projectURL(o);
 const cats=isArticle?[o.category]:o.categories;
 return `<a href="${url}" class="card ${featured?'featured blue':''} ${related?'related':''}" data-cats="${cats.join(' ')}">${photo(isArticle?aNum(o):pNum(o),featured)}
 <div class="card-body"><small>${isArticle?stamp(o):o.facts[0]}</small><h3>${name}${arrow}</h3><p>${o.summary}</p>${featured||related?`<span class="link">${isArticle?'Читать материал':'Подробнее'}${arrow}</span>`:''}</div></a>`;
}
function catalog(isArticle){
 const items=isArticle?articles:projects,filters=isArticle?articleFilters:projectFilters;
 const id=isArticle?'articles':'projects',name=isArticle?'Статьи и материалы':'Наши проекты';
 const lead=isArticle?'Новости, истории и экспертные материалы о нашей работе, подходе и направлениях деятельности':'Здесь собраны проекты, в которых знания превращаются в практику, а сотрудничество — в новые возможности';
 const buttons=()=>filters.map((label,i)=>`<button type="button" data-filter="${i}" aria-pressed="${!i}"><span>${label}</span></button>`).join('');
 page(id,name,id,lead,()=>`
 <section class="blue listing"><div class="wrap"><h1>${isArticle?'Статьи и <mark>материалы</mark>':'Наши <mark>проекты</mark>'}</h1><p class="lead">${lead}</p>
 ${rays(isArticle?'articles':'listing','wide')}${rays('article','tablet')}${rays('listing-small','compact')}</div></section>
 <section class="wrap directory" aria-label="${name}"><div class="filters" aria-label="Фильтры">${buttons()}</div>
 <button class="filter-toggle link" aria-haspopup="dialog" aria-controls="filter"><span>${filters[0]}</span>${arrow}</button>
 <dialog id="filter" aria-label="Выбор темы"><div class="filter-inner"><div class="filter-head"><h2>${isArticle?'Темы статей':'Направления'}</h2><button class="close" type="button" aria-label="Закрыть"></button></div><div class="choices">${buttons()}</div>
 <button id="apply" class="btn">Показать ${isArticle?'материалы':'проекты'} ${arrow}</button></div></dialog>
 <div class="sr" role="status" id="counter"></div>
 <div class="two cards">${items.map((o,i)=>card(o,isArticle,!i)).join('')}</div></section>`)
}
catalog(false);catalog(true);
const articleHeads=['Как научные и образовательные проекты меняют <mark>территории</mark>','Кто мы и зачем<br> создаём <mark>проекты</mark>','От идеи<br class="mobile"> до реализации:<br> как устроен <mark>проект</mark>','Как заинтересовать<br> школьников <mark>инженерией</mark>','Образовательная среда<br class="desk"> <span class="keep">в <mark>регионах</mark></span>','Как бизнес может<br> поддержать <mark>развитие науки</mark>','Как проходит<br> научный <mark>фестиваль</mark>'];
articles.forEach((a,i)=>page('article-'+a.id,a.title,'articles',a.summary,()=>`
<article><div class="blue art-top"><div class="wrap">${link('Все материалы','articles','back')}${stamp(a)}<h1>${articleHeads[i]}</h1>${rays('article','wide')}</div></div>
<div class="art-image"><div class="wrap">${photo(aNum(a),true)}</div></div>
<div class="wrap pad article-text"><aside><h3>В статье</h3>${a.copy.map(([name],j)=>`<a href="#part-${j+1}">${pad(j+1)}<span>${name}</span>${arrow}</a>`).join('')}</aside>
<div class="copy-content"><p>${a.summary}</p>${a.copy.map(([name,txt],j)=>`<section id="part-${j+1}"><h2>${name}</h2><p>${txt}</p></section>`).join('')}${link('Все материалы','articles')}</div></div></article>
<section class="wrap pad read-more"><h2>Читайте также</h2>${headingLink("Все материалы","articles")}<div class="two cards">${[1,2].map(n=>card(articles[(i+n)%articles.length],true,false,true)).join('')}</div></section>`));
if (origin) out('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>');
out('robots.txt','User-agent: *\nAllow: /\n'+(origin ? 'Sitemap: '+origin+'/sitemap.xml\n' : ''));
out('404.html','<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Страница не найдена</title>'+(base ? '<base href="'+origin+'/">' : '')+'<link rel="stylesheet" href="assets/site.css"></head><body class="blue"><main class="wrap pad"><h1>Страница не найдена</h1><p class="pad"><a href="index.html" class="btn white">На главную</a></p></main></body></html>');
console.log(urls.length+' страниц');
