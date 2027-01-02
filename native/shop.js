(async()=>{
if(location.origin!=='https://www.instacart.ca'||window.__mijote15)return
window.__mijote15=true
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


const key='mijote.job.15',seed=INITIAL
let job=seed||JSON.parse(sessionStorage.getItem(key)||'null')
if(!job||Date.now()-job.created>3600000||!Array.isArray(job.items)||!job.items.length||job.items.length>200||job.items.some(i=>!i.name||!(i.quantity>0&&i.quantity<=50000)))return
if(seed)Object.assign(job,{phase:'check',queue:[],attempted:[],i:0,review:[]})
const save=()=>sessionStorage.setItem(key,JSON.stringify(job))
save()
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const box=document.createElement('section')
box.style.cssText='position:fixed;z-index:2147483647;bottom:8px;left:3%;width:94%;max-height:36vh;overflow:auto;color:white;background:#164732;border-radius:16px;padding:14px;box-sizing:border-box;font:16px system-ui;white-space:pre-line'
document.body.append(box)
const say=s=>box.textContent=s
function button(title,fn){let b=document.createElement('button');b.textContent=title;b.style.cssText='color:#164732;background:#fff;border-radius:10px;padding:10px;margin:6px';b.onclick=e=>{if(e.isTrusted)fn()};box.append(b)}
const path=()=>location.pathname.replace(/\/$/,'')
const root=()=>'/store/'+job.store
const query=()=>job.queue[job.i]?.name.toLowerCase().replaceAll('œ','oe')
const jump=()=>{save();location.replace(root()+(job.phase==='search'?'/s?k='+encodeURIComponent(query()):'/storefront'))}
const retry=why=>{say(why+'\n');button('Reprendre chez '+job.store,jump)}
const visible=b=>b.isConnected&&b.getClientRects().length>0
const buttons=(d=document)=>[...d.querySelectorAll('button[aria-label]')].filter(b=>visible(b)&&!b.disabled)
const basket=()=>[...document.querySelectorAll("button[aria-label]")].find(b=>visible(b)&&/^Afficher le panier/i.test(b.ariaLabel))
const until=async(fn,count=50)=>{for(let i=0;i<count;i++){let v=fn();if(v)return v;await wait(300)}}
const valid=()=>path()===root()+'/s'&&norm(new URL(location.href).searchParams.get('k'))===norm(query())
const loginVisible=()=>[...document.querySelectorAll('a,button,[role="button"],[role="dialog"],[aria-modal="true"],input[type="password"],input[autocomplete="one-time-code"]')].some(el=>{
 if(!visible(el)||box.contains(el))return false
 if(el.tagName==='INPUT')return true
 const text=(el.innerText||'').trim()
 return /^(se connecter|connexion|log in|sign in|s’inscrire|sign up)$/i.test(text)||/^(se connecter|log in|sign in)$/i.test(el.ariaLabel||'')||
 (el.matches('[role="dialog"],[aria-modal="true"]')&&/se connecter|adresse courriel|code de vérification|ou continuez avec|sign in|log in|verification code/i.test(text))
})
const pause=()=>{
 job.paused=true;save()
 box.style.cssText+=';top:0;bottom:auto;max-height:14vh;padding:6px;font-size:14px;pointer-events:none'
 say('En pause · Choisis « Se connecter » puis courriel ou téléphone. Reprise automatique après connexion.')
 let stable=0
 const check=()=>{
 if(Date.now()-job.created>3600000){say('Délai dépassé. Relance le transfert depuis Mijoté.');sessionStorage.removeItem(key);return}
 if(loginVisible()||(!basket()&&!/^\/store\/?$/.test(path()))){stable=0;return}
 if(++stable<5)return
 clearInterval(timer)
 Object.assign(job,{paused:false,phase:'check',queue:[],attempted:[],i:0,review:[]})
 jump()
 }
 const timer=setInterval(()=>{if(Date.now()-job.created>3600000)clearInterval(timer);check()},700)
}
const guard=()=>{if(loginVisible())throw 'LOGIN'}
const next=async()=>{guard();job.i++;if(job.i>=job.queue.length)job.phase='verify';await wait(650);guard();jump()}
try{
if(job.store==='directory'){
 let timer=setInterval(()=>{
 let m=path().match(/^\/store\/([a-z0-9-]+)\/storefront$/)
 if(!m){say('Choisis ton épicerie dans Instacart.');return}
 if(box.querySelector('button')?.textContent.endsWith(' '+m[1]))return
 say('');button('Remplir le panier · '+m[1],()=>{clearInterval(timer);job.store=m[1];save();location.reload()})
 },500);return
}
if(!/^[a-z0-9-]+$/.test(job.store))return
if(job.paused||loginVisible())return pause()
if(job.phase==='search'){
 if(!valid())return retry('Vérifie la connexion et le magasin. Aucun ajout sur cette page.')
 const item=job.queue[job.i]
 say('Mijoté · '+(job.i+1)+' / '+job.queue.length+' · '+item.name)
 if(job.attempted.includes(item.name))return await next()
 const products=()=>buttons().filter(b=>/^Ajouter [\d,.]+ (kg|u) /.test(b.ariaLabel))
 await until(()=>loginVisible()||products().length||/aucun résultat/i.test(document.body.innerText))
 await wait(650)
 guard()
 if(!valid()||!basket())return retry('Connecte-toi à Instacart et vérifie ton adresse. Utilise le site en français.')
 const cards=products().map(b=>{
 const [,measure,name]=b.ariaLabel.match(/^Ajouter [\d,.]+ (kg|u) (.*)$/)
 const card=b.closest('[role=group],li')
 const info=(card?.innerText||'')+' '+[...(card?.querySelectorAll('[aria-label]')||[])].map(x=>x.ariaLabel).join(' ')
 const price=((card?.querySelector?.('[aria-label*="Prix actuel"]')?.ariaLabel||'')+' '+info).match(/Prix actuel\s*:\s*(\d+[,.]\d+)/i)?.[1]
 return {b,name,measure,info,price}
 })
 let choice=choose(item,cards)
 job.attempted.push(item.name);save()
 if(choice&&choice.b.isConnected&&valid()){
 guard();choice.b.click()
 await wait(1500)
 }
 return await next()
}
if(path()!==root()+'/storefront')return retry('Confirme ta connexion et ton magasin.')
say(job.phase==='check'?'Vérification du panier existant…':'Vérification des formats et des quantités…')
const cart=await until(()=>loginVisible()||basket())
guard()
if(!cart)return retry('Ouvre une session, vérifie ton adresse et sélectionne le français.')
await wait(1000);guard()
if(path()!==root()+'/storefront')return retry('Le magasin a changé.')
const findDialog=()=>[...document.querySelectorAll('[role=dialog],aside,[aria-modal=true]')].find(d=>visible(d)&&/Panier personnel|Sous-total des articles|panier est vide/i.test(d.innerText))
if(!findDialog()&&!basket()?.disabled)basket()?.click()
const d=await until(findDialog,cart.disabled?2:30)
guard()
const empty=/panier est vide/i.test(d?.innerText||'')||/articles dans le panier\s*:\s*0\b|\b0 articles? uniques?/i.test(basket()?.ariaLabel||cart.ariaLabel)
const list=()=>buttons(d).filter(b=>/^Incrémenter la quantité de /.test(b.ariaLabel))
if(d&&!empty)await until(()=>list().length,20)
if(!empty&&(!d||!list().length))return retry('Détail du panier inaccessible. Aucun nouvel ajout.')
await wait(750)
function rows(){
 if(!d)return []
 return list().map(b=>{
 const name=b.ariaLabel.slice('Incrémenter la quantité de '.length)
 let p=b.parentElement
 while(p&&p!==d){
 let m=p.innerText.match(/Quantité\s*:\s*([\d.,]+)\s*(u|kg)/i)
 if(m&&p.innerText.includes(name)&&p.querySelectorAll('button[aria-label^="Incrémenter"]').length===1)return {b,name,qty:parseFloat(m[1].replace(',','.')),unit:m[2],info:p.innerText.split('\n')[0]}
 p=p.parentElement
 }
 return {name,qty:0,info:''}
 })
}
guard()
const current=rows()
const count=Number((basket()?.ariaLabel||cart.ariaLabel).match(/articles dans le panier\s*:\s*(\d+)/i)?.[1])
if((!empty&&!current.length)||count>current.length)return retry('Le panier est incomplet à l’écran. Vérifie les articles avant de reprendre.')
let missing=[],issues=[],ok=[],used=new Set()
for(const item of job.items){
 let matches=current.filter(r=>compatible(item,r.name))
 if(!matches.length){missing.push(item);continue}
 if(matches.some(r=>used.has(r.name)||!r.qty||!size(item,r.info,r.unit))){issues.push(item.name+' · format à vérifier');continue}
 matches.forEach(r=>used.add(r.name))
 let have=matches.reduce((n,r)=>n+r.qty*size(item,r.info,r.unit),0)
 let row=matches[0],amount=size(item,row.info,row.unit)
 for(let i=0;job.phase!=='final'&&have+.00001<item.quantity&&i<14;i++){
 if(!d.isConnected||!visible(row.b)||path()!==root()+'/storefront'||row.qty>=(row.unit==='kg'?4:14)||item.quantity/amount>(row.unit==='kg'?4:14))break
 say('Ajustement · '+item.name)
 guard();row.b.click();await wait(1050);guard()
 const updated=rows().find(r=>r.name===row.name)
 if(!updated||updated.qty<=row.qty)break
 have+=(updated.qty-row.qty)*amount;row=updated
 }
 if(have+.00001<item.quantity)issues.push(item.name+' · quantité insuffisante')
 else ok.push(item.name)
}
if(job.phase==='check'&&missing.length){
 job.queue=missing;job.phase='search';job.i=0;return jump()
}
if(job.phase!=='final'&&d){
 job.phase='final';save();await wait(850);guard();location.reload();return
}
sessionStorage.removeItem(key)
say('Mijoté · '+ok.length+' / '+job.items.length+' ingrédients reconnus\n'+[...issues,...missing.map(x=>x.name+' · introuvable')].join('\n')+'\nVérifie les formats, substitutions et allergènes. Aucun paiement effectué.\n')
button('Masquer',()=>box.remove())
}catch(e){if(e==='LOGIN')return pause();retry('Transfert interrompu. Contrôle ton panier avant de reprendre.')}
})()
