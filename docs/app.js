'use strict';
(()=>{
const $=id=>document.getElementById(id),el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;},norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
const fields=[['type','Tipo'],['category','Categoria'],['subcategory','Subcategoria'],['year','Ano']];
let rows=[],map=new Map(),filters={},parent='',query='',generation=0,queue=[],running=0,observer=null,media=new Map();
const active=()=>!!query||Object.values(filters).some(Boolean);
function descendants(a,id){let p=a.parentId,seen=new Set();while(p&&!seen.has(p)){if(p===id)return true;seen.add(p);p=map.get(p)?.parentId;}return false;}
function scope(){return parent?rows.filter(a=>descendants(a,parent)):rows;}
function matches(a,except){return fields.every(([k])=>k===except||!filters[k]||a[k]===filters[k])&&query.split(/\s+/).every(q=>norm([a.title,a.description,...fields.map(([k])=>a[k]),...(a.breadcrumb||[])].join(' ')).includes(q));}
function go(id){parent=id;filters={};query='';$('search').value='';render();$('resultsTitle').focus();}
function filterUI(){const box=$('filters');box.replaceChildren();for(const [key,label] of fields){const values=[...new Set(scope().filter(a=>matches(a,key)).map(a=>a[key]).filter(Boolean))].sort((a,b)=>key==='year'?b.localeCompare(a):a.localeCompare(b,'pt-BR'));if(filters[key]&&!values.includes(filters[key]))values.push(filters[key]);if(!values.length)continue;const div=el('div'),l=el('label','',label),s=el('select');s.id='f-'+key;l.htmlFor=s.id;const empty=el('option','','Todos');empty.value='';s.append(empty);for(const v of values){const o=el('option','',v);o.value=v;s.append(o);}s.value=filters[key]||'';s.onchange=()=>{filters[key]=s.value;render(s.id);};div.append(l,s);box.append(div);} $('clear').hidden=!active();}
function crumbs(){const n=$('crumbs');n.replaceChildren();n.hidden=!parent;if(!parent)return;const root=el('button','','Todos os recursos');root.onclick=()=>go('');n.append(root);let a=map.get(parent),chain=[],seen=new Set();while(a&&!seen.has(a.id)){chain.unshift(a);seen.add(a.id);a=map.get(a.parentId);}chain.forEach((x,i)=>{n.append(el('span','','›'));if(i===chain.length-1)n.append(el('span','',x.title));else{const b=el('button','',x.title);b.onclick=()=>go(x.id);n.append(b);}});}
function safeImage(s){return /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(s||'');}
function apply(job,m){if(!m||job.g!==generation)return;if(safeImage(m.image)){const img=el('img');img.alt='Capa do álbum';img.src=m.image;img.onerror=()=>img.remove();job.cover.append(img);}if(Number.isInteger(m.count))job.count.textContent=m.count+' fotos nesta pasta';}
function pump(){while(running<2&&queue.length){const j=queue.shift();if(j.g!==generation)continue;running++;PortalTransport.getResourceMedia(j.id).then(m=>{if(j.g===generation&&m)media.set(j.id,m);apply(j,m);}).catch(()=>{}).finally(()=>{running--;pump();});}}
function card(a){const c=el('article','card'),b=el('div','body');if(a.hasMedia){const cover=el('div','cover','Álbum fotográfico');c.append(cover);const count=el('p','meta');const j={id:a.id,cover,count,g:generation};if(media.has(a.id))apply(j,media.get(a.id));else if(observer){cover._job=j;observer.observe(cover);}else queue.push(j);b.append(count);}b.append(el('span','tag',a.type),el('h3','',a.title));const date=x=>x?x.split('-').reverse().join('/'):'',period=a.dateStart?[date(a.dateStart),a.dateEnd&&a.dateEnd!==a.dateStart?date(a.dateEnd):''].filter(Boolean).join(' a '):a.year;const m=[a.category,a.subcategory,period].filter(Boolean).join(' · ');if(m)b.append(el('p','meta',m));if(a.description)b.append(el('p','',a.description));const actions=el('div','actions'),l=el('a','action','Acessar ↗');l.href=a.link;l.target='_blank';l.rel='noopener noreferrer';actions.append(l);if(rows.some(x=>x.parentId===a.id)){const n=el('button','','Explorar');n.onclick=()=>go(a.id);actions.append(n);}b.append(actions);c.append(b);return c;}
function render(focus){if($('refresh').disabled)return;generation++;queue=[];if(observer)observer.disconnect();observer='IntersectionObserver'in window?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);queue.push(e.target._job);}pump();},{rootMargin:'160px'}):null;filterUI();crumbs();let visible=scope().filter(a=>matches(a));if(!active())visible=visible.filter(a=>a.parentId===parent);visible.sort((a,b)=>Number(b.featured)-Number(a.featured)||(a.order??Infinity)-(b.order??Infinity)||String(b.dateStart||b.year).localeCompare(String(a.dateStart||a.year))||a.title.localeCompare(b.title,'pt-BR'));$('cards').replaceChildren(...visible.map(card));$('count').textContent=visible.length+' recurso(s)';$('status').hidden=!!visible.length;$('status').textContent=rows.length?'Nenhum recurso corresponde aos filtros.':'Ainda não há recursos publicados.';pump();if(focus)$(focus)?.focus();}
function setup(data){rows=data.resources||[];map=new Map(rows.map(x=>[x.id,x]));const s=data.settings;for(const [id,key] of [['title','titulo'],['brand','titulo'],['subtitle','subtitulo'],['footer','rodape']])$(id).textContent=s[key];document.title=s.titulo;for(const [key,css] of [['cor_primaria','--primary'],['cor_secundaria','--secondary'],['cor_fundo','--bg']])if(/^#[0-9a-f]{6}$/i.test(s[key]))document.documentElement.style.setProperty(css,s[key]);if(safeImage(s.logo)){$('logo').src=s.logo;$('logo').hidden=false;}render();}
let loadVersion=0;
async function load(){
 const version=++loadVersion;
 generation++;queue=[];if(observer)observer.disconnect();media.clear();
 rows=[];map=new Map();parent='';filters={};query='';$('search').value='';
 $('cards').replaceChildren();$('filters').replaceChildren();$('crumbs').hidden=true;$('count').textContent='';
 $('logo').hidden=true;$('logo').removeAttribute('src');$('status').hidden=false;$('status').textContent='Carregando…';$('refresh').disabled=true;
 $('mode').textContent=PORTAL_CONFIG.mode==='demo'?'Demonstração • dados fictícios. Nenhuma planilha conectada.':'Consultando o catálogo público…';
 try{
  const data=await PortalTransport.getCatalog();if(version!==loadVersion)return;$('refresh').disabled=false;setup(data);
  if(PORTAL_CONFIG.mode==='live')$('mode').textContent='Catálogo consultado em '+new Date().toLocaleString('pt-BR')+'.';
 }catch(e){
  if(version!==loadVersion)return;
  $('status').hidden=false;$('status').textContent='Catálogo indisponível. Confira a conexão, a implantação pública e a configuração da API. ';
  const b=el('button','','Tentar novamente');b.onclick=load;$('status').append(b);
  $('mode').textContent='Não foi possível consultar dados atuais. Nenhum catálogo antigo será exibido.';
 }finally{if(version===loadVersion)$('refresh').disabled=false;}
}
$('refresh').onclick=load;
$('search').oninput=e=>{query=norm(e.target.value);render();};$('clear').onclick=()=>{query='';filters={};$('search').value='';render();$('search').focus();};load();
})();