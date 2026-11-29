'use strict';
(function(global){
  const demo={settings:{titulo:'Portal de recursos',subtitulo:'Demonstração — catálogo institucional',rodape:'Dados fictícios • Spreadsheet-Driven Web Portal',cor_primaria:'#244A73',cor_secundaria:'#367EAE',cor_fundo:'#F3F6FA',logo:''},resources:[
    {id:'materiais',title:'Materiais de formação',link:'https://example.org/',type:'Pasta',parentId:'',category:'Formação',subcategory:'',year:'2026',dateStart:'',dateEnd:'',description:'Exemplo de agrupamento hierárquico de recursos.',order:1,featured:true,breadcrumb:[],hasMedia:false},
    {id:'texto',title:'Texto de referência',link:'https://example.org/',type:'Documento',parentId:'materiais',category:'Formação',subcategory:'Leitura',year:'2026',dateStart:'',dateEnd:'',description:'Registro fictício, sem documento institucional.',order:null,featured:false,breadcrumb:['Materiais de formação'],hasMedia:false},
    {id:'orientacoes',title:'Orientações institucionais',link:'https://example.org/',type:'Site',parentId:'',category:'Gestão',subcategory:'',year:'2026',dateStart:'',dateEnd:'',description:'Exemplo de link externo.',order:2,featured:false,breadcrumb:[],hasMedia:false}
  ]};
  function endpoint(raw,action,id){
    const u=new URL(raw);
    if(u.protocol!=='https:'||u.hostname!=='script.google.com'||u.username||u.password||u.port||!/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u.pathname)||u.search||u.hash)throw Error('Configure um URL /exec válido do Apps Script.');
    if(!['catalog','media'].includes(action))throw Error('Operação inválida');
    u.searchParams.set('api',action);
    if(action==='media'){if(!/^[A-Za-z0-9_-]{1,150}$/.test(id||''))throw Error('ID inválido');u.searchParams.set('id',id);}
    return u.href;
  }
  function safeLink(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch(e){return '';}}
  function catalog(data){
    if(!data||!data.settings||!Array.isArray(data.resources))throw Error('Resposta de catálogo inválida');
    const s=data.settings, defaults=demo.settings;
    const settings=Object.fromEntries(Object.keys(defaults).map(k=>[k,typeof s[k]==='string'?s[k]:defaults[k]]));
    const seen=new Set();
    const resources=data.resources.filter(a=>a&&typeof a.id==='string'&&/^[A-Za-z0-9_-]{1,150}$/.test(a.id)&&typeof a.title==='string'&&a.title&&safeLink(a.link)&&!seen.has(a.id)&&(seen.add(a.id),true)).map(a=>{
      const item={id:a.id,link:safeLink(a.link),order:Number.isFinite(a.order)?a.order:null,featured:a.featured===true,hasMedia:a.hasMedia===true,breadcrumb:Array.isArray(a.breadcrumb)?a.breadcrumb.filter(x=>typeof x==='string'):[]};
      for(const k of ['title','type','parentId','category','subcategory','year','dateStart','dateEnd','description'])item[k]=typeof a[k]==='string'?a[k]:'';
      return item;
    });
    const ids=new Set(resources.map(a=>a.id));resources.forEach(a=>{if(!ids.has(a.parentId)||a.parentId===a.id)a.parentId='';});
    return {settings,resources};
  }
  async function request(action,id){
    const cfg=global.PORTAL_CONFIG||{};
    if(cfg.mode==='demo')return action==='catalog'?catalog(demo):null;
    if(cfg.mode!=='live')throw Error('Modo de configuração inválido');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
    try{
      const response=await fetch(endpoint(cfg.apiUrl,action,id),{method:'GET',credentials:'omit',redirect:'follow',cache:'no-store',signal:controller.signal});
      if(!response.ok)throw Error('HTTP '+response.status);
      const result=await response.json();
      if(!result.ok)throw Error('API indisponível');
      return action==='catalog'?catalog(result.data):result.data;
    }finally{clearTimeout(timer);}
  }
  global.PortalTransport=Object.freeze({getCatalog:()=>request('catalog'),getResourceMedia:id=>request('media',id)});
  if(typeof module!=='undefined'&&module.exports)module.exports={endpoint,catalog,safeLink};
})(typeof window==='undefined'?globalThis:window);
