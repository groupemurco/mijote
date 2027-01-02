(()=>{
if(location.origin!=='https://www.instacart.ca'||window.mijoteInit)return
window.mijoteInit=true
const key='mijote.transfer.13'
let job=INITIAL
if(job)sessionStorage.setItem(key,JSON.stringify(job))
else job=JSON.parse(sessionStorage.getItem(key)||'null')
if(!job||Date.now()-job.created>1800000)return
const root='https://www.instacart.ca/store/'
const jump=()=>location.replace(root+job.store+'/s?k='+encodeURIComponent(job.items[job.done.length].name))
let status=document.createElement('div')
status.style.cssText='position:fixed;z-index:2147483647;bottom:5px;left:3%;width:94%;max-height:36vh;overflow:auto;color:white;background:#164732;border-radius:16px;padding:14px;box-sizing:border-box;font:16px system-ui;white-space:pre-line'
document.body.append(status)
function action(text,fn){
 status.textContent=''
 let b=document.createElement('button')
 b.textContent=text;b.style.cssText='background:white;color:#164732;padding:10px;border-radius:10px'
 b.onclick=e=>{if(e.isTrusted)fn()};status.append(b)
}
if(job.store==='directory'){
 let timer=setInterval(()=>{
 let s=location.pathname.match(/^\/store\/([a-z0-9-]+)\/storefront\/?$/)
 if(!s){status.textContent='Choisis ton épicerie dans Instacart';return}
 if(status.firstElementChild?.textContent.endsWith(' '+s[1]))return
 action('Remplir le panier · '+s[1],()=>{clearInterval(timer);job.store=s[1];job.custom=true;sessionStorage.setItem(key,JSON.stringify(job));jump()})
 },500);return
}
let index=job.done.length,item=job.items[index]
function finish(){
 sessionStorage.removeItem(key)
 const good=job.done.filter(s=>s.includes('— Ajouté'))
 const rest=job.done.filter(s=>!good.includes(s))
 status.textContent=good.length+' / '+job.done.length+' ajouts observés · Vérifie le panier\n'+rest.join('\n')
 const details=document.createElement('details'),title=document.createElement('summary')
 title.textContent='Voir les ajouts';details.append(title,document.createTextNode(good.join('\n')));status.append(details)
 let hide=document.createElement('button');hide.textContent='Masquer';hide.onclick=()=>status.remove();status.append(hide)
 const basket=buttons().find(b=>/^Afficher le panier/.test(b.ariaLabel))
 if(basket)basket.click()
}
if(location.pathname!=='/store/'+job.store+'/s'||new URL(location.href).searchParams.get('k')!==item.name){
 action('Après connexion · Reprendre chez '+job.store,jump);return
}
const valid=()=>location.pathname==='/store/'+job.store+'/s'&&new URL(location.href).searchParams.get('k')===item.name
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const buttons=()=>[...document.querySelectorAll('button[aria-label]')].filter(b=>b.getClientRects().length&&!b.disabled)
const controls=()=>buttons().filter(b=>/^Ajouter [\d,.]+ (kg|u) /.test(b.ariaLabel))
status.textContent='Mijoté · '+(index+1)+' / '+job.items.length+' · '+item.name
function next(note){
 job.done.push(item.name+' — '+note);delete job.pending
 if(job.done.length>=job.items.length){finish();return}
 sessionStorage.setItem(key,JSON.stringify(job));jump()
}
if(job.pending){action('Ajout incertain · Passer au suivant',()=>next('À vérifier'));return}
function clean(x){return x.toLowerCase().replaceAll('œ','oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(t=>!['de','du','des','au','a','la','le','l','d'].includes(t)).map(t=>t.replace(/s$/,''))}
function choose(item,cards){
 const terms=clean(item.name).filter(t=>!['instantane','sec','seche','egoutte'].includes(t))
 const options=[]
 for(let c of cards){
 const words=clean(c.name)
 if(!terms.length||!terms.every(t=>words.includes(t)))continue
 if(words.some(w=>!terms.includes(w)&&/^(fumee?|substitut|croquette|boisson|biscuit|arome|saveur|assaisonne|soupe|sauce|jus|poudre|seche|marine|pane|melange|salade|confiture|bonbon|bebe|chien|chat|simili|biofuel|vege|vegetalien|light|tartinade|chocolat|preparation|condense|concentre|pizza|farci|creme|yogourt|collation|vinaigrette|moulu|hache|boulette|cuit|cuite|conserve|huile|vinaigre|pain)$/.test(w)))continue
 const price=Number(c.price.replace(',','.'))
 if(!(price>0))continue
 let amount=0,kg=c.measure==='kg'
 if(!kg&&item.unit==='package'&&item.quantity<=6)amount=1
 else if(kg&&item.unit==='gram')amount=1000
 else if(!kg&&item.unit==='each'&&/1 chacun|unité/i.test(c.info))amount=1
 else if(!kg&&['gram','milliliter'].includes(item.unit)){
 const z=c.info.match(/(?:^|\s)(\d+(?:[,.]\d+)?)\s*(kg|g|ml|l)\b/i)
 if(z&&(/g/i.test(z[2])===(item.unit==='gram')))amount=Number(z[1].replace(',','.'))*(/^(kg|l)$/i.test(z[2])?1000:1)
 }
 if(!amount)continue
 const target=kg?item.quantity/1000:Math.ceil(item.quantity/amount)
 const cost=target*price
 if(target>(kg?4:12)||cost>65)continue
 options.push({...c,kg,target,cost})
 }
 return options.sort((a,b)=>a.cost-b.cost)[0]
}

;(async()=>{
for(let j=0;j<40&&!controls().length;j++)await wait(300)
await wait(650)
if(!valid()||!buttons().some(b=>b.ariaLabel.startsWith('Afficher le panier'))){
 action('Connexion ou adresse requise · Réessayer',()=>location.reload());return
}
if(!controls().length&&!/aucun résultat|pas de résultats/i.test(document.body.innerText)){
 action('Résultats indisponibles · Réessayer',()=>location.reload());return
}
let note='À vérifier',clicked=false
try{
const cards=controls().map(b=>{
 const [,measure,name]=b.ariaLabel.match(/^Ajouter [\d,.]+ (kg|u) (.*)$/)
 const box=b.closest('[role=group],li')
 const info=(box?.innerText||'')+' '+(box?.textContent||'')+' '+[...(box?.querySelectorAll('[aria-label]')||[])].map(e=>e.ariaLabel).join(' ')
 const price=(box?.querySelector('[aria-label*="Prix actuel"]')?.ariaLabel+' '+info).match(/Prix actuel\s*:\s*(\d+[,.]\d+)/i)?.[1]||''
 return {b,measure,name,info,price}
})
const c=choose(item,cards)
if(c){
 const prefix='Augmenter la quantité de '+c.name+', Quantité : '
 const inc=()=>buttons().find(b=>b.ariaLabel.startsWith(prefix))
 if(c.b.isConnected&&!inc()&&valid()){
 job.pending=true;sessionStorage.setItem(key,JSON.stringify(job));c.b.click();clicked=true
 let last=0
 for(let i=0;i<12&&valid();i++){
 await wait(800)
 let b=inc(),v=parseFloat(b?.ariaLabel.slice(prefix.length).replace(',','.'))
 if(!(v>last))break
 if(v>=c.target){note='Ajouté · '+c.name+' × '+v+(c.kg?' kg':'');break}
 if(i===11||last>0&&v+(v-last)>c.target+(c.kg?0.5:0))break
 if(!valid())break;last=v;b.click()
 }
 }
}

}catch{}
if(valid())next(clicked&&note==='À vérifier'?'Quantité à vérifier':note)
})()
})()
