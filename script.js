(() => {
const SITE="https://teachersara.es";
const PHOTO=SITE+"/assets/teacher-sara-photo.webp";
const LOGO=SITE+"/assets/teacher-sara-logo.webp";

const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#site-nav');
const declaredLanguage=(document.documentElement.lang||'es-ES').trim().toLowerCase();
const isEnglishPage=declaredLanguage.startsWith('en');
if(nav){
  const wanted=[
    ['online.html',isEnglishPage?'Online lessons':'Clases online'],
    ['ingles-profesionales-empresas.html',isEnglishPage?'Spanish version':'Profesionales']
  ];
  const localPath=href=>{
    try{return new URL(href,location.href).pathname.replace(/\/+$/,'')||'/';}
    catch(_){return '';}
  };
  wanted.forEach(([href,label])=>{
    const targetPath='/'+href.replace(/^\/+/,'');
    const exists=Array.from(nav.querySelectorAll('a[href]')).some(a=>localPath(a.getAttribute('href'))===targetPath);
    if(!exists){
      const a=document.createElement('a');a.href=targetPath;a.textContent=label;
      const guide=Array.from(nav.querySelectorAll('a[href]')).find(a=>localPath(a.getAttribute('href'))==='/guides.html');
      if(guide) nav.insertBefore(a,guide); else nav.appendChild(a);
    }
  });
}
if(toggle&&nav){
  toggle.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded',open?'true':'false');
  });
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded','false');
  }));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&nav.classList.contains('open')){
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded','false');
      toggle.focus();
    }
  });
}

function meta(name,content,attr='name'){
  let el=document.head.querySelector('meta['+attr+'="'+name+'"]');
  if(!el){el=document.createElement('meta');el.setAttribute(attr,name);document.head.appendChild(el)}
  el.setAttribute('content',content);
}
function metaIfMissing(name,content,attr='name'){
  if(!document.head.querySelector('meta['+attr+'="'+name+'"]')) meta(name,content,attr);
}
function link(rel,href,extra){
  let el=document.head.querySelector('link[rel="'+rel+'"][href="'+href+'"]');
  if(!el){el=document.createElement('link');el.rel=rel;el.href=href;Object.assign(el,extra||{});document.head.appendChild(el)}
}
function jsonLd(data){
  // Structured data is maintained in each page's HTML head. Do not inject a second,
  // potentially conflicting JSON-LD graph at runtime.
}
function currentKey(){
  const p=location.pathname.replace(/\\/g,'/');
  if(/\/guia\/[^/]+\.html$/.test(p)) return 'guide:'+p.split('/').pop();
  const f=p.split('/').filter(Boolean).pop()||'index.html';
  return f==='index.html'&&p.endsWith('/index.html')?'index.html':f;
}
function breadcrumb(name,url,guide){
  const items=[{"@type":"ListItem","position":1,"name":"Inicio","item":SITE+"/"}];
  if(guide) items.push({"@type":"ListItem","position":2,"name":"Guía para familias","item":SITE+"/guides.html"});
  items.push({"@type":"ListItem","position":guide?3:2,"name":name,"item":url});
  return {"@type":"BreadcrumbList","itemListElement":items};
}
function addVisibleBreadcrumb(name,guide){
  if(document.querySelector('.breadcrumbs')) return;
  const main=document.querySelector('main'); if(!main) return;
  const nav=document.createElement('nav');
  nav.className='breadcrumbs wrap'; nav.setAttribute('aria-label','Migas de pan');
  const a=document.createElement('a'); a.href='/'; a.textContent='Inicio'; nav.appendChild(a);
  const s1=document.createElement('span'); s1.setAttribute('aria-hidden','true'); s1.textContent='›'; nav.appendChild(s1);
  if(guide){
    const g=document.createElement('a'); g.href='../guides.html'; g.textContent='Guía para familias'; nav.appendChild(g);
    const s2=document.createElement('span'); s2.setAttribute('aria-hidden','true'); s2.textContent='›'; nav.appendChild(s2);
  }
  const cur=document.createElement('span'); cur.textContent=name; nav.appendChild(cur);
  main.insertBefore(nav,main.firstElementChild);
}
function replaceTextTypos(){
  const root=document.body; if(!root||!root.ownerDocument) return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[];
  while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n=>{n.nodeValue=n.nodeValue.replace(/Contactoo/g,'Contacto').replace(/Contactoa/g,'Contacta')});
}
function seo(){
  const key=currentKey();
  const pageLang=(document.documentElement.lang||'es-ES').trim();
  const isEnglish=/^en(?:[-_]|$)/i.test(pageLang);
  if(!document.documentElement.lang) document.documentElement.lang='es-ES';

  // A custom 404 must remain non-indexable and must never advertise another URL as canonical.
  if(key==='404.html'){
    meta('robots','noindex,follow');
    const strayCanonical=document.head.querySelector('link[rel="canonical"]');
    if(strayCanonical) strayCanonical.remove();
    return;
  }

  meta('author','Teacher Sara');
  meta('theme-color','#176b57');
  if(key==='privacy.html') meta('robots','noindex,follow');
  else if(!document.head.querySelector('meta[name="robots"]')) meta('robots','index,follow,max-image-preview:large');

  const desc=(document.querySelector('meta[name="description"]')||{}).content||'Clases de inglés para niños y adolescentes en San Juan de Alicante y Mutxamel.';
  const title=document.title;
  const imageAlt=isEnglish?'Teacher Sara, British English teacher':'Teacher Sara, profesora británica de inglés';

  link('preconnect','https://fonts.googleapis.com');
  link('preconnect','https://fonts.gstatic.com',{crossOrigin:'anonymous'});
  if(!document.head.querySelector('link[data-teacher-fonts]')){
    const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Nunito:wght@400;600;700;800&display=swap';f.dataset.teacherFonts='';document.head.appendChild(f);
  }
  meta('og:type',key.startsWith('guide:')?'article':'website','property');
  meta('og:locale',isEnglish?'en_GB':'es_ES','property');
  metaIfMissing('og:site_name','Teacher Sara','property');
  metaIfMissing('og:image',PHOTO,'property');
  metaIfMissing('og:image:alt',imageAlt,'property');
  metaIfMissing('twitter:card','summary_large_image');
  metaIfMissing('twitter:title',title);
  metaIfMissing('twitter:description',desc);
  metaIfMissing('twitter:image',PHOTO);
  metaIfMissing('twitter:image:alt',imageAlt);

  const setCanonical=href=>{
    let el=document.head.querySelector('link[rel="canonical"]');
    if(!el){el=document.createElement('link');el.rel='canonical';document.head.appendChild(el)}
    el.href=href;
  };
  const guideMap={
    'clases-ingles-ninos-san-juan-alicante.html':['Clases de inglés para niños en San Juan de Alicante',SITE+'/guia/clases-ingles-ninos-san-juan-alicante.html'],
    'apoyo-escolar-ingles-ninos.html':['Apoyo escolar de inglés para niños',SITE+'/guia/apoyo-escolar-ingles-ninos.html'],
    'ingles-6-8-anos.html':['Inglés para niños de 6 a 8 años',SITE+'/guia/ingles-6-8-anos.html'],
    'cambridge-ingles-adolescentes-alicante.html':['Cambridge English para adolescentes',SITE+'/guia/cambridge-ingles-adolescentes-alicante.html'],
    'clases-ingles-mutxamel-ninos.html':['Clases de inglés para niños de Mutxamel',SITE+'/guia/clases-ingles-mutxamel-ninos.html'],
    'apoyo-escolar-ingles-online.html':['Apoyo escolar de inglés online para niños',SITE+'/guia/apoyo-escolar-ingles-online.html'],
    'cambridge-ingles-online-adolescentes.html':['Preparación Cambridge online para adolescentes',SITE+'/guia/cambridge-ingles-online-adolescentes.html'],
    'como-elegir-clases-ingles-online-ninos.html':['Cómo elegir clases de inglés online para niños',SITE+'/guia/como-elegir-clases-ingles-online-ninos.html'],
    'ingles-empresas-formacion-online.html':['Formación de inglés para empresas online',SITE+'/guia/ingles-empresas-formacion-online.html']
  };

  if(key==='index.html'){
    setCanonical(SITE+'/');
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"WebSite","@id":SITE+"/#website","url":SITE+"/","name":"Teacher Sara","inLanguage":"es-ES","publisher":{"@id":SITE+"/#business"}},
      {"@type":"WebPage","@id":SITE+"/#webpage","url":SITE+"/","name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"},"about":{"@id":SITE+"/#business"}},
      {"@type":"LocalBusiness","@id":SITE+"/#business","name":"Teacher Sara","url":SITE+"/","logo":LOGO,"image":[PHOTO,LOGO],"telephone":"+34624344964","description":"Clases de inglés para niños y adolescentes en San Juan de Alicante y Mutxamel, con grupos pequeños, clases individuales, apoyo escolar y preparación Cambridge.","areaServed":["Sant Joan d'Alacant","San Juan de Alicante","Mutxamel","Alicante"],"serviceType":["Clases de inglés para niños","Clases particulares de inglés","Apoyo escolar de inglés","Preparación Cambridge English"],"address":{"@type":"PostalAddress","addressLocality":"Sant Joan d'Alacant","addressRegion":"Alicante","addressCountry":"ES"},"knowsAbout":["English language teaching","English for children","English for teenagers","school English support","Cambridge English exam preparation"],"founder":{"@id":SITE+"/#sara"},"hasOfferCatalog":{"@type":"OfferCatalog","name":"Clases de inglés","itemListElement":[{"@type":"Offer","name":"Clase de grupo completo (4 alumnos)","price":"12.50","priceCurrency":"EUR"},{"@type":"Offer","name":"Clase individual","price":"25.00","priceCurrency":"EUR"}]},"additionalProperty":[{"@type":"PropertyValue","name":"Tamaño máximo del grupo","value":"4 alumnos"},{"@type":"PropertyValue","name":"Condición del precio de grupo","value":"12,50 € por alumno y clase cuando el grupo está completo con 4 alumnos"},{"@type":"PropertyValue","name":"Precio de clase individual","value":"25 € por clase"}]},
      {"@type":"Service","@id":SITE+"/#online-service","name":"Clases de inglés online","provider":{"@id":SITE+"/#business"},"areaServed":{"@type":"Country","name":"España"},"serviceType":"Clases de inglés online","availableChannel":{"@type":"ServiceChannel","serviceUrl":SITE+"/online.html","providesService":"Online"}},{"@type":"Service","@id":SITE+"/#business-english-service","name":"Inglés para profesionales y empresas online","provider":{"@id":SITE+"/#business"},"areaServed":{"@type":"Country","name":"España"},"serviceType":"Inglés profesional y formación en inglés para empresas","availableChannel":{"@type":"ServiceChannel","serviceUrl":SITE+"/ingles-profesionales-empresas.html","providesService":"Online"}},{"@type":"Person","@id":SITE+"/#sara","name":"Sara","jobTitle":"Profesora británica de inglés","description":"Profesora británica de inglés con más de 15 años de experiencia enseñando en España.","image":PHOTO,"worksFor":{"@id":SITE+"/#business"}}
    ]});
    return;
  }

  if(key.startsWith('guide:')){
    const info=guideMap[key.slice(6)];
    if(!info){setCanonical(SITE+location.pathname);return;}
    const url=info[1],name=info[0];
    setCanonical(url);
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"Article","headline":title,"description":desc,"mainEntityOfPage":{"@type":"WebPage","@id":url},"author":{"@id":SITE+"/#sara"},"publisher":{"@id":SITE+"/#business"},"image":PHOTO,"datePublished":"2026-09-29","dateModified":"2026-09-29","inLanguage":"es-ES"},
      {"@type":"WebPage","@id":url+"#webpage","url":url,"name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"},"about":{"@id":SITE+"/#business"}},
      breadcrumb(name,url,true)
    ]});
    addVisibleBreadcrumb(name,true);
    return;
  }

  const cfg={
    'classes.html':['Clases y precios',SITE+'/classes.html'],
    'about.html':['Sobre Sara',SITE+'/about.html'],
    'cambridge.html':['Cambridge',SITE+'/cambridge.html'],
    'faq.html':['Preguntas frecuentes',SITE+'/faq.html'],
    'contact.html':['Contacto',SITE+'/contact.html'],
    'guides.html':['Guía para familias',SITE+'/guides.html'],
    'online.html':['Clases online',SITE+'/online.html'],
    'clases-ingles-online-ninos.html':['Clases de inglés online para niños',SITE+'/clases-ingles-online-ninos.html'],
    'clases-ingles-online-adolescentes.html':['Clases de inglés online para adolescentes',SITE+'/clases-ingles-online-adolescentes.html'],
    'ingles-profesionales-empresas.html':['Profesionales y empresas',SITE+'/ingles-profesionales-empresas.html'],
    'business-english-online-spain.html':['Business English',SITE+'/business-english-online-spain.html']
  };
  if(key==='privacy.html'){
    setCanonical(SITE+'/privacy.html');
    jsonLd({"@context":"https://schema.org","@type":"WebPage","@id":SITE+"/privacy.html#webpage","url":SITE+"/privacy.html","name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"}});
    addVisibleBreadcrumb('Privacidad',false);
    return;
  }
  if(!cfg[key]) return;
  setCanonical(cfg[key][1]);
  addVisibleBreadcrumb(cfg[key][0],false);
  if(key==='about.html'){
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"ProfilePage","@id":SITE+"/about.html#webpage","url":SITE+"/about.html","name":title,"description":desc,"inLanguage":"es-ES","mainEntity":{"@id":SITE+"/#sara"},"isPartOf":{"@id":SITE+"/#website"}},
      {"@type":"Person","@id":SITE+"/#sara","name":"Sara","jobTitle":"Profesora británica de inglés","description":"Profesora británica de inglés con más de 15 años de experiencia enseñando en España.","image":PHOTO,"worksFor":{"@id":SITE+"/#business"}},
      breadcrumb('Sobre Sara',SITE+'/about.html',false)
    ]});
  } else if(key==='cambridge.html'){
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"Service","@id":SITE+"/cambridge.html#service","name":"Preparación Cambridge","provider":{"@id":SITE+"/#business"},"url":SITE+"/cambridge.html","areaServed":["Sant Joan d'Alacant","Mutxamel","Alicante"],"serviceType":"Preparación de inglés para exámenes Cambridge"},
      {"@type":"WebPage","@id":SITE+"/cambridge.html#webpage","url":SITE+"/cambridge.html","name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"},"mainEntity":{"@id":SITE+"/cambridge.html#service"}},
      breadcrumb('Cambridge',SITE+'/cambridge.html',false)
    ]});
    if(nav&&!nav.querySelector('a[href="guides.html"]')){
      const a=document.createElement('a');a.href='guides.html';a.textContent='Guía';nav.insertBefore(a,nav.querySelector('a[href="faq.html"]'));
    }
  } else if(key==='contact.html'){
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"ContactPage","@id":SITE+"/contact.html#webpage","url":SITE+"/contact.html","name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"},"about":{"@id":SITE+"/#business"}},
      breadcrumb('Contacto',SITE+'/contact.html',false)
    ]});
  } else if(key==='faq.html'){
    const faq={"@type":"FAQPage","@id":SITE+"/faq.html#faq"};
    const src=document.head.querySelector('script[type="application/ld+json"]:not([data-teacher-sara-seo])');
    if(src){try{const old=JSON.parse(src.textContent);if(old.mainEntity)faq.mainEntity=old.mainEntity}catch{}}
    if(!faq.mainEntity) faq.mainEntity=[];
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"WebPage","@id":SITE+"/faq.html#webpage","url":SITE+"/faq.html","name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"},"mainEntity":{"@id":SITE+"/faq.html#faq"}},faq,breadcrumb('Preguntas frecuentes',SITE+'/faq.html',false)
    ]});
  } else if(key==='guides.html'){
    const items=[
      ['Clases de inglés para niños en San Juan de Alicante',SITE+'/guia/clases-ingles-ninos-san-juan-alicante.html'],
      ['Apoyo escolar de inglés para niños',SITE+'/guia/apoyo-escolar-ingles-ninos.html'],
      ['Inglés para niños de 6 a 8 años',SITE+'/guia/ingles-6-8-anos.html'],
      ['Cambridge English para adolescentes en Alicante',SITE+'/guia/cambridge-ingles-adolescentes-alicante.html'],
      ['Clases de inglés para niños en Mutxamel',SITE+'/guia/clases-ingles-mutxamel-ninos.html']
    ];
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"CollectionPage","@id":SITE+"/guides.html#webpage","url":SITE+"/guides.html","name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"},"mainEntity":{"@type":"ItemList","itemListElement":items.map((it,i)=>({"@type":"ListItem","position":i+1,"name":it[0],"url":it[1]}))}},
      breadcrumb('Guía para familias',SITE+'/guides.html',false)
    ]});
  } else if(key==='classes.html'){
    const items=[['Inglés 6–8 años',SITE+'/classes.html#6-8'],['Inglés 9–11 años',SITE+'/classes.html#9-11'],['Inglés 12–14 años',SITE+'/classes.html#12-14'],['Clases individuales',SITE+'/classes.html#individual']];
    jsonLd({"@context":"https://schema.org","@graph":[
      {"@type":"ItemList","name":"Clases de inglés Teacher Sara","itemListElement":items.map((it,i)=>({"@type":"ListItem","position":i+1,"name":it[0],"url":it[1]}))},
      {"@type":"WebPage","@id":SITE+"/classes.html#webpage","url":SITE+"/classes.html","name":title,"description":desc,"inLanguage":"es-ES","isPartOf":{"@id":SITE+"/#website"},"about":{"@id":SITE+"/#business"}},
      breadcrumb('Clases y precios',SITE+'/classes.html',false)
    ]});
  }
}
const TEACHER_SARA_GA_ID = 'G-BRBQ9FCMBQ';
const TEACHER_SARA_CONSENT_KEY = 'teacherSaraAnalyticsConsent';

function loadTeacherSaraAnalytics(){
  if (window.__teacherSaraAnalyticsLoaded) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', TEACHER_SARA_GA_ID);
  const googleTag = document.createElement('script');
  googleTag.async = true;
  googleTag.src = 'https://www.googletagmanager.com/gtag/js?id=' + TEACHER_SARA_GA_ID;
  document.head.appendChild(googleTag);
  window.__teacherSaraAnalyticsLoaded = true;
}

function getTeacherSaraAnalyticsChoice(){
  try { return window.localStorage.getItem(TEACHER_SARA_CONSENT_KEY) || ''; }
  catch (_) { return ''; }
}

function saveTeacherSaraAnalyticsChoice(choice){
  try { window.localStorage.setItem(TEACHER_SARA_CONSENT_KEY, choice); }
  catch (_) {}
}

function clearTeacherSaraAnalyticsCookies(){
  const names = document.cookie.split(';').map(part => part.split('=')[0].trim())
    .filter(name => name === '_ga' || name === '_gid' || name === '_gat' || name.indexOf('_ga_') === 0);
  const domains = ['', window.location.hostname, '.' + window.location.hostname];
  names.forEach(name => domains.forEach(domain => {
    const domainPart = domain ? '; domain=' + domain : '';
    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + domainPart;
  }));
}

function setTeacherSaraAnalyticsChoice(choice){
  saveTeacherSaraAnalyticsChoice(choice);
  if (choice === 'granted') {
    if (window.__teacherSaraAnalyticsLoaded && typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: 'granted',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    } else {
      loadTeacherSaraAnalytics();
    }
  } else {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
    clearTeacherSaraAnalyticsCookies();
  }
  const banner = document.querySelector('.cookie-consent-banner');
  if (banner) banner.remove();
  document.body.classList.remove('cookie-consent-open');
}

function showTeacherSaraConsent(force){
  if (document.querySelector('.cookie-consent-banner')) return;
  if (!force && getTeacherSaraAnalyticsChoice()) return;

  const banner = document.createElement('section');
  banner.className = 'cookie-consent-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Preferencias de cookies');
  banner.setAttribute('aria-live', 'polite');
  banner.innerHTML =
    '<div class="cookie-consent-copy">' +
      '<strong>Tu privacidad importa</strong>' +
      '<p>Usamos Google Analytics para entender qué páginas ayudan a las familias. Las analíticas solo se activan si las aceptas. Puedes rechazar y seguir usando la web. <a href="/privacy.html">Política de privacidad</a>.</p>' +
    '</div>' +
    '<div class="cookie-consent-actions">' +
      '<button type="button" class="cookie-accept">Aceptar analíticas</button>' +
      '<button type="button" class="cookie-reject">Rechazar</button>' +
    '</div>';
  document.body.appendChild(banner);
  document.body.classList.add('cookie-consent-open');
  banner.querySelector('.cookie-accept').addEventListener('click', () => setTeacherSaraAnalyticsChoice('granted'));
  banner.querySelector('.cookie-reject').addEventListener('click', () => setTeacherSaraAnalyticsChoice('denied'));
}

function setupTeacherSaraCookiePreferences(){
  const footerBottom = document.querySelector('.footer-bottom');
  if (footerBottom && !footerBottom.querySelector('.cookie-settings-link')) {
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'cookie-settings-link';
    settings.textContent = 'Preferencias de cookies';
    settings.addEventListener('click', () => showTeacherSaraConsent(true));
    footerBottom.appendChild(settings);
  }

  const choice = getTeacherSaraAnalyticsChoice();
  if (choice === 'granted') loadTeacherSaraAnalytics();
  else showTeacherSaraConsent(false);
}

function prepareContactLinks(){
 document.querySelectorAll('a[href*="wa.me/34624344964"]').forEach(a=>a.addEventListener('click',()=>{
  if(getTeacherSaraAnalyticsChoice()!=='granted'||typeof window.gtag!=='function')return;
  const common={page_title:document.title,page_path:window.location.pathname,link_text:(a.textContent||'WhatsApp').trim()};
  window.gtag('event','whatsapp_click',common);
  if(a.dataset.waPackage)window.gtag('event','whatsapp_package_click',{...common,package_key:a.dataset.waPackage});
 }));
 document.querySelectorAll('a[href*="docs.google.com/forms"]').forEach(a=>a.addEventListener('click',()=>{
  if(getTeacherSaraAnalyticsChoice()==='granted'&&typeof window.gtag==='function')window.gtag('event','registration_form_click',{page_title:document.title,page_path:window.location.pathname});
 }));
}
function setupPackageWhatsAppLinks(){
 const phone='34624344964';
 const names={
  'grupo-presencial':{es:'Grupo presencial de inglés (máximo 4 estudiantes)',en:'Small in-person English group (maximum 4 learners)'},
  'cambridge-sprint':{es:'Cambridge Sprint B2 First / C1 Advanced (8 sesiones individuales online)',en:'Cambridge Sprint B2 First / C1 Advanced (8 individual online sessions)'},
  'cambridge-pod':{es:'Cambridge Pod (cohorte de 10 semanas, 3–4 estudiantes)',en:'Cambridge Pod (10-week cohort, 3–4 learners)'},
  'business-reset':{es:'Executive / Business English Reset (6 semanas, 12 sesiones)',en:'Executive / Business English Reset (6 weeks, 12 sessions)'},
  'interview-intensive':{es:'Preparación intensiva de entrevista, traslado o inglés real (3 sesiones)',en:'Interview, relocation or practical English intensive (3 sessions)'},
  'consulta-15-min':{es:'Consulta inicial de 15 minutos',en:'15-minute initial consultation'},
  'online-individual':{es:'Clases individuales de inglés online',en:'Individual online English lessons'},
  'business-enquiry':{es:'Formación directa de Business English para profesional o empresa',en:'Direct Business English training for a professional or company'},
  'general-enquiry':{es:'Información sobre clases de inglés',en:'English lesson enquiry'}
 };
 document.querySelectorAll('a[data-wa-package]').forEach(a=>{
  const key=a.dataset.waPackage,lang=(a.dataset.waLang||document.documentElement.lang||'es').toLowerCase().startsWith('en')?'en':'es';
  if(!names[key])return;
  const biz=key==='business-reset'||key==='business-enquiry';
  const lines=lang==='en'?[
   'Hello Sara. I am interested in: '+names[key].en+'.',
   biz?'Professional role, company and sector (or learner age and school year): [please add].':'Learner age and school year: [please add].',
   'Current English level and target exam (if relevant): [please add].',
   'Main goal and situation to practise: [please add].',
   'Preferred days/times in Europe/Madrid time (CET/CEST): [please add]. Please state the time as you see it; no automatic time conversion is made.',
   'Preferred format and location (online / in person; town or area): [please add].',
   biz?'Is this for one professional or a team? If a team, approximate participant count: [please add].':'',
   'Please confirm availability, agreed scope and the final total price, including applicable taxes. Thank you.'
  ]:[
   'Hola, Sara. Me interesa: '+names[key].es+'.',
   biz?'Puesto profesional, empresa y sector (o edad y curso si es alumnado): [indicar].':'Edad y curso escolar del alumno: [indicar].',
   'Nivel actual de inglés y examen objetivo (si procede): [indicar].',
   'Objetivo principal y situación que quieres practicar: [indicar].',
   'Días y horas preferidos en Europe/Madrid (CET/CEST): [indicar]. Escribe la hora tal como la ves; no se convierten automáticamente zonas horarias.',
   'Formato y localidad preferidos (online / presencial; municipio o zona): [indicar].',
   biz?'¿Es para una persona o un equipo? Si es un equipo, número aproximado de participantes: [indicar].':'',
   '¿Puedes confirmar disponibilidad, alcance acordado e importe total final, incluidos los impuestos que correspondan? Gracias.'
  ].filter(Boolean);
  a.href='https://wa.me/'+phone+'?text='+encodeURIComponent(lines.join('\n'));a.target='_blank';a.rel='noopener noreferrer';
 });
}
setupPackageWhatsAppLinks();
prepareContactLinks();
setupTeacherSaraCookiePreferences();
replaceTextTypos();
seo();

// Small visual cleanup: the home CTA previously contained the WhatsApp icon twice.
document.querySelectorAll('.outline-white').forEach(a=>{
  const icons=a.querySelectorAll('.wa-icon');
  if(icons.length>1) for(let i=1;i<icons.length;i++) icons[i].remove();
});
})();