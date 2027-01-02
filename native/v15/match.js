function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/gi,'oe').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function words(s){return norm(s).split(' ').filter(t=>!['de','du','des','au','a','la','le','l','d','instantane','seches','seche','sec','egouttes','cuites','cuits','frais','fraiche'].includes(t)).map(t=>t.replace(/s$/,''))}
function compatible(item,name){
 const t=words(item.name),w=words(name.replace(/\s*\((?:Environ\s*)?\d.*$/i,"")),phrase=w.join(' '),key=t.join(' ')
 if(!key||/\b(deglacant|nettoyant|medicament|shampooing|chat|chien|pastille|jouet|savon|bebe|bain|shampoing|detergent|litiere|bougie|menager|antiseptique|dentifrice|cire|desinfectant|comprime|capsule|toxique|alcool|parfum)\b/.test(phrase))return false
 if(key==='nouille ramen')return /\b(ramen|ramyun|ramyeon)\b/.test(phrase)&&w.includes('nouille')&&!/\b(soupe|saveur|poulet|boeuf|porc|crevette|kimchi|fruit|fromage|bol|tasse|cup|miso|sauce)\b/.test(phrase)
 if(key==='edamame ecosse'&&/feve.*soya.*pele/.test(phrase))return true
 if(!t.every(a=>w.includes(a)))return false
 const strict={
 'ail':/^(ail( biologique| tresse| pele| blanc| en filet| quebec| bio| chine| espagne)*|bulbe ail)$/,
 'tomate':/^tomate( roma| cerise| italienne| serre| vigne| champ| rouge| raisin| en grappe| en serre| biologique| sur vigne| quebec| mexique| locale| bio| cocktail| heirloom)*$/,
 'sel':/\bsel (fin|table|mer|iode|marin|casher|rose)|^sel$|^selection sel$/,
 'parmesan':/parmesan (rape|en copeau|en morceau)|fromage parmesan|^parmesan$/,
 'miel':/miel (pur|liquide|baratte|non pasteurise|cremeux|pasteurise|canadien|classique)|^miel$/,
 'aneth':/^(.* )?(herbe bouquet aneth|aneth bio|aneth biologique|fine herbe aneth)$|^aneth$/,
 'sirop erable':/sirop erable( pur| ambre| dore| biologique| fonce| clair| quebec| canada| 100| grade| riche| gout| a| moyen| robuste| tre)*$/,
 'pomme':/^pomme(?!.*terre)/,'citron':/^citron( jaune| bio| biologique| meyer| en sac| sans pepin)*$/,'lime':/^lime( bio| biologique| en sac| persane)*$/
 }
 if(strict[key]&&!strict[key].test(phrase))return false
 const reject=/^(cornichon|coulis|passata|fondue|moutarde|thon|feve|style|saveur|aromatise|soupe|sauce|dessert|poudre|conserve|croute|confiture|marinade|vinaigrette|chocolat|boisson|jus|citronnade|celeri|substitut|biscuit|marinee?|gomme|croustille|croustillant|pate|hachis|bonbon|confit|boeuf|dinde|poulet|pomme|beurre|huile|cari|porc|poisson|bacon|saucisse|farcies?|vinaigre|fromage|melange|pizza|galette|ketchup|tartinade|the|salsa|terrine|yogourt|creme|pain|salade|lait|poire|champignon|concentre|olive|legumineuse|eau|haricot|fume|fumee|boulette|panure|pane|trempette|riz|farine|cereale|graine|moulu|merguez|assaisonnement|mayonnaise|garniture|tarte|gateau|barre|tofu|saumon|truite|crevette|fruit|arachide|noix|sucre|miel|orange|pamplemousse|brochette|tartare|burger|frites|chou|legume)$/
 return w.every(x=>t.includes(x)||!reject.test(x)||x==='fromage'&&t.includes('parmesan')||x==='pate'&&['orzo','macaroni'].some(y=>t.includes(y))||x==='legume'&&['edamame','haricot'].some(y=>t.includes(y)))
}
function size(item,info,unit){
 if(unit==='kg')return item.unit==='gram'?1000:0
 if(item.unit==='each'||item.unit==='package')return 1
 const m=info.match(/(?:^|[\s(])(?:(\d+)\s*[x×]\s*)?(\d+(?:[,.]\d+)?)\s*(kg|g|ml|l|lb|oz)\b(?!\s*\/)/i)
 if(m){
 const u=m[3].toLowerCase(),amount=Number(m[1]||1)*Number(m[2].replace(',','.'))*({lb:453.592,kg:1000,g:1,ml:1,l:1000,oz:28.3495}[u])
 if(item.name==='Miel'&&item.unit==='milliliter'&&u==='g')return amount/1.42
 if((/g|lb|oz/.test(u))===(item.unit==='gram'))return amount
 }
 if(/chacun/.test(info)&&item.unit==='gram'){
 if(item.name==='Edamames écossés'&&/mieux.être.*edamame écossé/i.test(info))return 500
 return ({Persil:25,Aneth:25,'Oignons verts':90})[item.name]||0
 }
 return 0
}
function choose(item,cards){
 const options=[]
 for(const c of cards){
 if(!compatible(item,c.name))continue
 const amount=size(item,c.info,c.measure),price=Number(String(c.price).replace(',','.'))
 if(!(amount>0&&price>0))continue
 const target=c.measure==='kg'?item.quantity/1000:Math.ceil(item.quantity/amount)
 const cost=price*target
 if(target>(c.measure==='kg'?4:14)||cost>65)continue
 options.push({...c,cost,target})
 }
 return options.sort((a,b)=>a.cost-b.cost)[0]
}

