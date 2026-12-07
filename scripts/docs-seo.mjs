const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createSeo(configured,version){
 let base=null;const pages=[];
 if(configured){
  const u=new URL(configured);
  if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('FS_DOCS_BASE_URL must be an HTTPS site URL');
  base=u.href.replace(/\/+$/,'')+'/';
 }
 const absolute=p=>new URL(p==='index.html'?'':p,base).href;
 const meta=(name,content,property=false)=>'<meta '+(property?'property':'name')+'="'+esc(name)+'" content="'+esc(content)+'">';
 function head({lang,title,desc,current,other}){
  let h=meta('description',desc)+meta('robots',base?'index,follow':'noindex,nofollow')+meta('og:title',title,true)+meta('og:description',desc,true)+meta('og:type','website',true)+meta('og:site_name','FarsiSpec',true)+meta('og:locale',lang==='fa'?'fa_IR':'en_US',true)+meta('twitter:card','summary')+meta('twitter:title',title)+meta('twitter:description',desc);
  if(!base)return h;
  const canonical=absolute(current),alternate=absolute(other);
  h+='<link rel="canonical" href="'+esc(canonical)+'"><link rel="alternate" hreflang="'+lang+'" href="'+esc(canonical)+'"><link rel="alternate" hreflang="'+(lang==='fa'?'en':'fa')+'" href="'+esc(alternate)+'"><link rel="alternate" hreflang="x-default" href="'+esc(lang==='en'?canonical:alternate)+'">'+meta('og:url',canonical,true);
  const home=current==='index.html'||current==='fa.html';
  const schema={'@context':'https://schema.org','@type':home?'SoftwareApplication':'TechArticle',name:title,description:desc,url:canonical,inLanguage:lang,...(home?{applicationCategory:'DeveloperApplication',operatingSystem:'Windows, macOS, Linux',softwareVersion:version,license:'https://opensource.org/license/mit',offers:{'@type':'Offer',price:0,priceCurrency:'USD'}}:{isPartOf:{'@type':'WebSite',name:'FarsiSpec',url:base}})};
  h+='<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>';
  pages.push({lang,current,other});
  return h;
 }
 function artifacts(){
  if(!base)return {'robots.txt':'User-agent: *\nDisallow: /\n'};
  const xml=s=>esc(s).replaceAll('&#39;','&apos;');
  const urls=pages.map(p=>'<url><loc>'+xml(absolute(p.current))+'</loc><xhtml:link rel="alternate" hreflang="'+p.lang+'" href="'+xml(absolute(p.current))+'"/><xhtml:link rel="alternate" hreflang="'+(p.lang==='fa'?'en':'fa')+'" href="'+xml(absolute(p.other))+'"/></url>');
  return {'sitemap.xml':'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+urls.join('\n')+'</urlset>\n','robots.txt':'User-agent: *\nAllow: /\nSitemap: '+absolute('sitemap.xml')+'\n'};
 }
 return {head,artifacts};
}
export function guideDescription(md,fallback){
 const p=md.split(/\n\s*\n/).map(x=>x.trim()).find(x=>x&&!/^(#|\[|<|[-*] |\x60\x60\x60|\|)/.test(x));
 return (p?p.replace(/<[^>]*>/g,'').replace(/[\x60*_#]/g,'').replace(/\s+/g,' ').trim():fallback).slice(0,170);
}
