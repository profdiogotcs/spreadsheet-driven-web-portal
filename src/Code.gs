/** Spreadsheet-Driven Web Portal v0.2.0 — leitura apenas. */
const HEADERS = ["ID","Título","Link","Tipo","Status","ID pai","Categoria","Subcategoria","Ano","Data inicial","Data final","Descrição","ID capa","Ordem","Destaque","Observações internas"];
const DEFAULTS = {"titulo":"Portal de recursos","subtitulo":"Documentos, materiais e acervo digital","rodape":"Portal institucional","cor_primaria":"#244A73","cor_secundaria":"#367EAE","cor_fundo":"#F3F6FA","logo_id":""};
function str_(v){return String(v==null?'':v).trim();}

function id_(v){const s=str_(v);return /^[A-Za-z0-9_-]{1,150}$/.test(s)?s:'';}

function driveId_(v){const s=id_(v);return s.length>=10?s:'';}

function link_(v){const s=str_(v);return /^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::443)?(?:[/?#][^\s\\<>"']*)?$/i.test(s)&&!/[^\x21-\x7e]/.test(s)?s:'';}

function driveTarget_(url){
 const m=url.match(/^https:\/\/(drive\.google\.com|docs\.google\.com)(?=\/|$)/i);if(!m)return null;
 const host=m[1].toLowerCase();
 const folder=url.match(/^https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([A-Za-z0-9_-]+)(?:[/?#]|$)/i);
 const file=url.match(/^https:\/\/(?:drive\.google\.com\/file|docs\.google\.com\/(?:document|spreadsheets|presentation|forms|drawings))\/d\/([A-Za-z0-9_-]+)(?:[/?#]|$)/i);
 const open=url.match(/^https:\/\/drive\.google\.com\/open\?id=([A-Za-z0-9_-]+)(?:[&#]|$)/i);
 const resourceKey=(url.match(/[?&]resourcekey=([A-Za-z0-9_-]+)(?:[&#]|$)/i)||[])[1]||'';
 const match=folder||file||open;return match&&driveId_(match[1])?{id:match[1],folder:!!folder,unknown:!!open,key:resourceKey}: {invalid:true};
}

function date_(v){const s=str_(v);let m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m){const b=s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);if(b)m=[s,b[3],b[2],b[1]];}if(!m)return '';const iso=m.slice(1).join('-');const d=new Date(iso+'T00:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===iso?iso:'';}

function parseRows_(table){
 if(!table.length)throw Error('Cabeçalho ausente');
 const cols=HEADERS.map(h=>table[0].indexOf(h));if(cols.some(i=>i<0)||HEADERS.some(h=>table[0].filter(x=>x===h).length!==1))throw Error('Cabeçalhos inválidos');
 const rows=table.slice(1).map(r=>cols.map(i=>str_(r[i]))),counts=new Map();
 rows.forEach(r=>{const id=id_(r[0]);if(id)counts.set(id,(counts.get(id)||0)+1);});
 return rows.map(r=>{const id=id_(r[0]),url=link_(r[2]),type=r[3];if(!id||counts.get(id)!==1||!r[1]||!url||r[4]!=='Publicado'||!type)return null;
 const target=driveTarget_(url);if(target?.invalid||(type==='Álbum'&&(!target||!target.folder)))return null;
 const start=date_(r[9]),end=date_(r[10]);return {id,title:r[1],link:url,type,parentId:id_(r[5]),category:r[6],subcategory:r[7],year:/^\d{4}$/.test(r[8])?r[8]:start.slice(0,4),dateStart:start,dateEnd:start&&end>=start?end:'',description:r[11],coverId:driveId_(r[12]),order:r[13]!==''&&Number.isFinite(Number(r[13]))?Number(r[13]):null,featured:r[14]==='Sim',target};}).filter(Boolean);
}

function hierarchy_(rows){
 const map=new Map(rows.map(a=>[a.id,a]));
 return rows.map(a=>{let p=a.parentId,seen=new Set([a.id]),chain=[];while(p&&map.has(p)){if(seen.has(p)){chain=[];break;}seen.add(p);const n=map.get(p);chain.push(n);p=n.parentId;}const out={...a,parentId:chain.length?a.parentId:'',breadcrumb:chain.slice().reverse().map(n=>n.title)};for(const n of chain)for(const k of ['category','subcategory','year','dateStart','dateEnd'])if(!out[k])out[k]=n[k];return out;});
}

function publicReader_(item){const a=item.getSharingAccess();return (a===DriveApp.Access.ANYONE||a===DriveApp.Access.ANYONE_WITH_LINK)&&item.getSharingPermission()===DriveApp.Permission.VIEW&&!item.isTrashed();}

function driveObject_(t){if(t.unknown){try{return t.key?DriveApp.getFolderByIdAndResourceKey(t.id,t.key):DriveApp.getFolderById(t.id);}catch(e){return t.key?DriveApp.getFileByIdAndResourceKey(t.id,t.key):DriveApp.getFileById(t.id);}}return t.folder?(t.key?DriveApp.getFolderByIdAndResourceKey(t.id,t.key):DriveApp.getFolderById(t.id)):(t.key?DriveApp.getFileByIdAndResourceKey(t.id,t.key):DriveApp.getFileById(t.id));}

function book_(){const id=driveId_(PropertiesService.getScriptProperties().getProperty('CATALOG_ID'));if(!id)throw Error('Configure CATALOG_ID nas propriedades do script.');return SpreadsheetApp.openById(id);}

function rows_(book){const sh=book.getSheetByName('Recursos');if(!sh)throw Error('Aba Recursos ausente');return parseRows_(sh.getDataRange().getDisplayValues()).filter(a=>{if(!a.target)return true;try{return publicReader_(driveObject_(a.target));}catch(e){return false;}});}

function settings_(book){const out={...DEFAULTS},sh=book.getSheetByName('Configurações');if(sh)for(const [k,v] of sh.getDataRange().getDisplayValues().slice(1)){if(!Object.prototype.hasOwnProperty.call(DEFAULTS,k)||!str_(v))continue;if(k.startsWith('cor_')&&!/^#[0-9a-f]{6}$/i.test(v))continue;if(k==='logo_id'&&!driveId_(v))continue;out[k]=str_(v);}return out;}

function thumbnail_(file){if(!publicReader_(file)||!/^image\/(jpeg|png|webp|gif)$/.test(file.getMimeType()))return '';const blob=file.getThumbnail();if(!blob||!/^image\/(jpeg|png|webp|gif)$/.test(blob.getContentType()))return '';const bytes=blob.getBytes();return bytes.length<=750000?'data:'+blob.getContentType()+';base64,'+Utilities.base64Encode(bytes):'';}

function inHierarchy_(file,album,rows){
 const folders=new Map(rows.filter(a=>a.target?.folder).map(a=>[a.target.id,a])),it=file.getParents();
 while(it.hasNext()){let folder=it.next(),seen=new Set();for(let d=0;d<12;d++){const fid=folder.getId();if(seen.has(fid)||!publicReader_(folder))break;if(fid===album.target.id)return true;seen.add(fid);const child=folders.get(fid),parent=rows.find(a=>a.id===child?.parentId&&a.target?.folder);if(!parent)break;const ps=folder.getParents();let next=null;while(ps.hasNext()){const f=ps.next();if(f.getId()===parent.target.id){next=f;break;}}if(!next)break;folder=next;}}return false;
}

function doGet(e){
 const p=(e&&e.parameter)||{};
 if(Object.prototype.hasOwnProperty.call(p,'api'))return publicApi_(p);
 return HtmlService.createTemplateFromFile('Index').evaluate().setTitle('Portal de recursos').addMetaTag('viewport','width=device-width, initial-scale=1');
}

/** API opt-in, somente leitura, destinada EXCLUSIVAMENTE a catálogos públicos. */
function publicApi_(p){
 let body;
 try{
  if(PropertiesService.getScriptProperties().getProperty('PUBLIC_API_ENABLED')!=='true'){
   body={ok:false,error:'API pública desabilitada'};
  }else if(p.api==='catalog'){
   body={ok:true,data:getCatalog()};
  }else if(p.api==='media'&&id_(p.id)){
   const data=getResourceMedia(p.id);
   body=data?{ok:true,data}:{ok:false,error:'Recurso indisponível'};
  }else{
   body={ok:false,error:'Operação não reconhecida'};
  }
 }catch(err){body={ok:false,error:'Falha no catálogo'};}
 return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

function include_(name){return HtmlService.createHtmlOutputFromFile(name).getContent();}

function getCatalog(){try{const b=book_(),s=settings_(b),{logo_id,...settings}=s;let logo='';if(logo_id)try{logo=thumbnail_(DriveApp.getFileById(logo_id));}catch(e){}const resources=hierarchy_(rows_(b)).map(({coverId,target,...a})=>({...a,hasMedia:a.type==='Álbum'&&!!target?.folder}));return {settings:{...settings,logo},resources};}catch(e){console.error('Falha no catálogo');throw Error('Não foi possível carregar o portal.');}}

function getResourceMedia(resourceId){try{const id=id_(resourceId),rows=rows_(book_()),a=rows.find(x=>x.id===id);if(!a||a.type!=='Álbum'||!a.target?.folder)return null;let image='',count=null;try{if(a.coverId){const file=DriveApp.getFileById(a.coverId);if(inHierarchy_(file,a,rows))image=thumbnail_(file);}}catch(e){}try{const files=driveObject_(a.target).getFiles();let n=0,i=0;while(files.hasNext()&&i<500){const f=files.next();i++;if(/^image\//.test(f.getMimeType())&&publicReader_(f))n++;}if(!files.hasNext())count=n;}catch(e){}return {image,count};}catch(e){return null;}}

function verificarInstalacao_(){console.log('Recursos publicados e elegíveis: '+rows_(book_()).length);}
