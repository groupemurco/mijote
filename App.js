import React,{useState,useRef} from 'react'
import {View,Text,Pressable,Alert,Platform,StatusBar,SafeAreaView,ScrollView} from 'react-native'
import {WebView} from 'react-native-webview'
const h=React.createElement,home='https://groupemurco.github.io/mijote/',root='https://www.instacart.ca/store/'
const engine="function clean(x){return x.toLowerCase().replaceAll('œ','oe').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(t=>!['de','du','des','au','a','la','le','l','d'].includes(t)).map(t=>t.replace(/s$/,''))}\nfunction choose(item,cards){\n const terms=clean(item.name)\n const options=[]\n for(let c of cards){\n const words=clean(c.name)\n if(!terms.length||!terms.every(t=>words.includes(t)))continue\n if(words.some(w=>!terms.includes(w)&&/^(fumee?|substitut|croquette|boisson|biscuit|arome|saveur|assaisonne|soupe|sauce|jus|poudre|seche|marine|pane|melange|salade|confiture|bonbon|bebe|chien|chat|simili|biofuel|vege|vegetalien|light|tartinade|chocolat|preparation|condense|concentre|pizza|farci|creme|yogourt|collation|vinaigrette|moulu|hache|boulette|cuit|cuite|conserve|huile|vinaigre|pain)$/.test(w)))continue\n const price=Number(c.price.replace(',','.'))\n if(!(price>0))continue\n let amount=0,kg=c.measure==='kg'\n if(kg&&item.unit==='gram')amount=1000\n else if(!kg&&item.unit==='each'&&/1 chacun|unité/i.test(c.info))amount=1\n else if(!kg&&['gram','milliliter'].includes(item.unit)){\n const z=c.info.match(/(?:^|\\s)(\\d+(?:[,.]\\d+)?)\\s*(kg|g|ml|l)\\b/i)\n if(z&&(/g/i.test(z[2])===(item.unit==='gram')))amount=Number(z[1].replace(',','.'))*(/^(kg|l)$/i.test(z[2])?1000:1)\n }\n if(!amount)continue\n const target=kg?item.quantity/1000:Math.ceil(item.quantity/amount)\n const cost=target*price\n if(target>(kg?4:12)||cost>65)continue\n options.push({...c,kg,target,cost})\n }\n return options.sort((a,b)=>a.cost-b.cost)[0]\n}\r\n\n;(async()=>{\nconst index=job.done.length,item=job.items[index]\nlet stopped=false\nconst panel=document.createElement('aside'),label=document.createElement('strong'),stop=document.createElement('button'),report=document.createElement('pre')\npanel.style.cssText='position:fixed;bottom:16px;left:16px;width:min(390px,90vw);max-height:50vh;overflow:auto;background:#123d34;color:white;padding:18px;border-radius:16px;z-index:2147483647;font:15px system-ui'\nreport.style.cssText='white-space:pre-wrap;font:14px system-ui;color:white'\nstop.textContent='Arrêter'\nstop.style.cssText='margin:8px;background:white;color:black;border-radius:12px;padding:8px'\nstop.onclick=()=>{stopped=true;msg({stop:true});panel.remove()}\nlabel.textContent='Mijoté · '+(index+1)+' / '+job.items.length+' · '+item.name\npanel.append(label,stop,report);document.body.append(panel)\nconst wait=ms=>new Promise(r=>setTimeout(r,ms))\nconst buttons=()=>[...document.querySelectorAll('button[aria-label]')].filter(b=>b.getClientRects().length&&!b.disabled)\nconst controls=()=>buttons().filter(b=>/^Ajouter [\\d,.]+ (kg|u) /.test(b.ariaLabel))\nlet note='À vérifier',clicked=false\ntry{\nfor(let j=0;j<35&&!stopped&&!controls().length;j++)await wait(300)\nawait wait(600)\nif(stopped)return\nconst names={'iga-extra':'IGA Extra','iga-ca':'IGA','super-c':'Super C',maxi:'Maxi',metro:'Metro','walmart-canada':'Walmart'}\nconst shop=job.url.split('/')[4]\nif(!buttons().some(b=>b.ariaLabel.startsWith(\"Afficher le panier\"))||!job.custom&&![...document.querySelectorAll('h2,[role=heading]')].some(h=>h.textContent.trim().toLowerCase()===names[shop].toLowerCase())||!controls().length){\n if(buttons().some(b=>b.ariaLabel.startsWith('Afficher le panier'))&&!controls().length&&/aucun résultat|pas de résultats/i.test(document.body.innerText)){await msg({index,result:item.name+' — introuvable'});return}\n await msg({blocked:true});label.textContent='Magasin ou résultats indisponibles. Vérifie la connexion et le magasin. Utilise Arrêter pour revenir.'\n return\n}\nconst cards=controls().map(b=>{\n const [,measure,name]=b.ariaLabel.match(/^Ajouter [\\d,.]+ (kg|u) (.*)$/)\n const box=b.closest('[role=group],li')\n const info=(box?.innerText||'')+' '+(box?.textContent||'')+' '+[...(box?.querySelectorAll('[aria-label]')||[])].map(e=>e.ariaLabel).join(' ')\n const price=(box?.querySelector('[aria-label*=\"Prix actuel\"]')?.ariaLabel+' '+info).match(/Prix actuel\\s*:\\s*(\\d+[,.]\\d+)/i)?.[1]||''\n return {b,measure,name,info,price}\n})\nconst c=choose(item,cards)\nif(c){\n const prefix='Augmenter la quantité de '+c.name+', Quantité : '\n const inc=()=>buttons().find(b=>b.ariaLabel.startsWith(prefix))\n if(c.b.isConnected&&!inc()&&!stopped){\n c.b.click();clicked=true\n let last=0\n for(let i=0;i<12&&!stopped;i++){\n await wait(800)\n let b=inc(),v=parseFloat(b?.ariaLabel.slice(prefix.length).replace(',','.'))\n if(!(v>last))break\n if(v>=c.target){note='Ajouté · '+c.name+' × '+v+(c.kg?' kg':'');break}\n if(i===11||last>0&&v+(v-last)>c.target+(c.kg?0.5:0))break\n last=v;b.click()\n }\n }\n}\n}catch{}\nif(stopped)return\nif(clicked&&note==='À vérifier')note='Ajout possible, vérifie la quantité'\nconst result=item.name+' — '+note\nconst r=await msg({index,result})\nif(r?.done){label.textContent='Mijoté · '+r.done.filter(s=>s.includes('— Ajouté')).length+' / '+r.done.length+' ajouts observés. Vérifie ton panier.';report.textContent=r.done.join('\\n');stop.textContent='Fermer'}\n})()\r\n\r\n"
const bridge="if(location.origin==='https://groupemurco.github.io'&&location.pathname.startsWith('/mijote/')){document.documentElement.dataset.mijoteCart='mobile';document.addEventListener('click',e=>{let b=e.target.closest('button[data-mijote-store]');if(e.isTrusted&&b)window.ReactNativeWebView.postMessage(JSON.stringify({items:JSON.parse(b.dataset.items),store:b.dataset.mijoteStore}))})}true;"
const allowed=['super-c','iga-ca','iga-extra','metro','maxi','walmart-canada','directory']
const button=(text,fn)=>h(Pressable,{onPress:fn,style:{padding:12,backgroundColor:'#164732',borderRadius:14}},h(Text,{style:{color:'white',fontWeight:'bold'}},text))
export default function App(){
 const [job,set]=useState(null),[status,say]=useState(''),[summary,show]=useState(''),view=useRef(null),pending=useRef(false)
 const close=()=>{set(null);say('');show('');pending.current=false}
 function receive(e){
 if(job||pending.current||!e.nativeEvent.url.startsWith(home))return
 let data;try{data=JSON.parse(e.nativeEvent.data)}catch{return}
 let {items,store}=data
 if(!allowed.includes(store)||!Array.isArray(items)||items.length<1||items.length>200||items.some(i=>!i||typeof i.name!=='string'||!i.name||i.name.length>110||!(i.quantity>0&&i.quantity<50001)))return
 pending.current=true
 set({store,items,done:[],ready:store!=='directory'})
 say(store==='directory'?'Ouvre ton épicerie':'Recherche des ingrédients')

 }
 function launch(){
 view.current?.injectJavaScript('if(location.origin==="https://www.instacart.ca" && /^\\/store\\/[a-z0-9-]+\\/storefront\\/?$/.test(location.pathname))window.ReactNativeWebView.postMessage(JSON.stringify({pick:location.pathname.split("/")[2]}));true;')
 say('Ouvre la page du magasin choisi pour démarrer.')
 }
 function handle(e){
 const {url,data}=e.nativeEvent
 if(!url.startsWith(root)||summary)return
 let m;try{m=JSON.parse(data)}catch{return}
 if(!job.ready){
 if(!m.pick||!(/^[a-z0-9-]+$/).test(m.pick)||!url.startsWith(root+m.pick+'/storefront')||(job.store!=='directory'&&m.pick!==job.store))return
 set({...job,ready:true,store:m.pick,custom:job.store==='directory'});say('Recherche des ingrédients');return
 }
 if(url.split('?')[0]!==root+job.store+'/s'||m.index!==job.done.length)return
 if(m.stop){close();return}
 if(m.blocked){say('Vérifie la connexion, le magasin et la langue.');return}
 if(typeof m.result!=='string'||m.result.length>500)return
 let done=[...job.done,m.result]
 if(done.length===job.items.length){
 view.current?.injectJavaScript(`(function(){if(location.origin!=='https://www.instacart.ca')return;const b=Array.from(document.querySelectorAll('button[aria-label]')).find(x=>x.ariaLabel.startsWith('Afficher le panier')&&x.getClientRects().length);if(b)b.click()})();true;`)
 show(done.join('\n'));say(done.filter(x=>x.includes('— Ajouté')).length+' / '+done.length+' ajouts observés. Vérifie le panier.');return
 }
 set({...job,done});say('Recherche des ingrédients')
 }
 const i=job?.done.length||0
 const path=job?root+job.store+(job.ready?'/s?k='+encodeURIComponent(job.items[i].name):job.store==='directory'?'':'/storefront'):''
 const code=job?.ready&&!summary?'(function(){if(location.origin!=="https://www.instacart.ca"||location.pathname!=='+JSON.stringify('/store/'+job.store+'/s')+'||window.__mijoteStarted)return;const job='+JSON.stringify({items:[job.items[i]],done:[],custom:job.custom,url:root+job.store+'/s?k='})+';if(new URL(location.href).searchParams.get("k")!==job.items[0].name)return;window.__mijoteStarted=true;const msg=async m=>{window.ReactNativeWebView.postMessage(JSON.stringify({...m,index:'+i+'}));return {}};'+engine+'})();true;':'true;'
 if(Platform.OS==='web')return h(Text,null,'Choisis My Device puis ouvre Expo Go sur ton téléphone.')
 return h(SafeAreaView,{style:{flex:1,backgroundColor:'#faf9f3',paddingTop:StatusBar.currentHeight||0}},
 h(View,{style:{flex:job?0:1,height:job?0:undefined,overflow:'hidden'}},h(WebView,{source:{uri:home+'?mobile=13'},onMessage:receive,injectedJavaScript:bridge,onShouldStartLoadWithRequest:r=>r.url.startsWith(home),setSupportMultipleWindows:true})),
 job&&h(View,{style:{flex:1}},h(View,{style:{padding:8,flexDirection:'row',alignItems:'center'}},button(summary?'Retour':'Arrêter',close),h(Text,{style:{flex:1,padding:8}},status+(job.ready&&!summary?' · '+(i+1)+'/'+job.items.length+' '+job.items[i].name:'')),!job.ready&&button('Remplir ici',launch)),
 !!summary&&h(ScrollView,{style:{maxHeight:140,padding:10}},h(Text,null,summary)),
 h(WebView,{key:job.store+i+String(job.ready),ref:view,source:{uri:path},onMessage:handle,onShouldStartLoadWithRequest:r=>r.url.startsWith('https://www.instacart.ca/'),injectedJavaScript:code,onNavigationStateChange:r=>{if(job.ready&&!r.loading&&!r.url.startsWith(root+job.store+'/s?'))say('Si nécessaire, connecte-toi à Instacart puis reviens à la recherche.')},onError:()=>say('Page inaccessible. Vérifie la connexion.'),setSupportMultipleWindows:true})))
}
