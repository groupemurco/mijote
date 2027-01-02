const fs=require('fs'),vm=require('vm'),assert=require('assert')
const engine=fs.readFileSync('shop.js','utf8')
const {compatible,choose,size}=new Function(fs.readFileSync('v15/match.js','utf8')+'\nreturn {compatible,choose,size}')()
for(let [name,bad] of [['Sel','Sel de céleri'],['Sel','Déglaçant sel'],['Ail','Cornichon à l’ail'],['Tomates','Coulis de tomates'],['Parmesan','Fondue parmesan'],['Miel','Moutarde au miel'],['Aneth','Thon aneth citron'],['Sirop d’érable','Fèves style sirop érable'],['Pomme','Pommes de terre']])assert(!compatible({name},bad),bad)

let items=[{name:'Citron',quantity:3,unit:'each'},{name:'Orzo',quantity:500,unit:'gram'},{name:'Saumon',quantity:1100,unit:'gram'},{name:'Ail',quantity:1,unit:'each'}]
let stock=[{name:'Citron (1 chacun(e))',qty:3,unit:'u'},{name:'Catelli Orzo (454 g)',qty:2,unit:'u'},{name:'Filets de saumon',qty:1.25,unit:'kg'},{name:'Ail biologique (85 g)',qty:1,unit:'u'}]
const label=p=>p.name.split(' (')[0]
async function test(store,full,interrupt=false){
 let state={},cart=full?structuredClone(stock):[],url='https://www.instacart.ca/store/'+store+'/storefront',text='',clicks=0,login=interrupt==="guest",paused=false
 const seed={created:Date.now(),items,store}
 for(let page=0;page<items.length+14;page++){
 let timer=null;let location=new URL(url),next=null,open=false
 location.replace=u=>next=new URL(u,url).href;location.reload=()=>next=url
 const el=()=>({contains:()=>false,style:{},append(){},set textContent(t){if(t!=='Masquer')text=t},isConnected:true,getClientRects:()=>[1]})
 const rows=()=>cart.map(p=>({...el(),ariaLabel:'Incrémenter la quantité de '+label(p),parentElement:{innerText:p.name+'\nQuantité : '+p.qty+' '+p.unit,querySelectorAll:()=>[1]},click(){clicks++;p.qty+=p.unit==='kg'?.25:1}}))
 const d={...el(),innerText:'Panier personnel '+store,querySelectorAll:rows}
 const basket={...el(),disabled:cart.length===0,ariaLabel:'Afficher le panier. Articles dans le panier : '+cart.length,click(){open=true}}
 const product=stock[items.findIndex(i=>i.name.toLowerCase().replaceAll('œ','oe')===location.searchParams.get('k'))]
 let controls=[basket]
 if(product)for(const product of stock)controls.push({...el(),ariaLabel:'Ajouter 1 '+product.unit+' '+label(product),closest:()=>({innerText:'Prix actuel : 2,99 $\n'+product.name,querySelectorAll:()=>[]}),click(){clicks++;if(interrupt===true&&!paused&&cart.length===1){login=true;return}cart.push({...product,qty:product.unit==='kg'?.5:1})}})
 let doc={createElement:el,body:{append(){},innerText:''},querySelectorAll:s=>s.startsWith('a,')?(login?[{...el(),innerText:'Se connecter'}]:[]):s.startsWith('button')?controls:open?[d]:[]}
 await vm.runInNewContext(engine.replace('INITIAL',()=>page?'null':JSON.stringify(seed)),{location,URL,window:{},document:doc,sessionStorage:{getItem:k=>state[k],setItem:(k,v)=>state[k]=v,removeItem:k=>delete state[k]},setInterval:f=>timer=f,clearInterval:()=>{},setTimeout:f=>f()})
 if(login){
 if(interrupt==='guest')assert.equal(clicks,0);assert(text.includes('En pause'));assert(!next);assert(timer)
 const before=clicks
 for(let n=0;n<8;n++)timer()
 assert(!next);assert.equal(before,clicks)
 login=false;paused=true
 for(let n=0;n<5;n++)timer()
 assert.equal(next,'https://www.instacart.ca/store/'+store+'/storefront')
 }
 if(!next)break;url=next
 }
 console.log(store,full,clicks,text.slice(0,150))
 if(interrupt)assert(paused);if(full)assert.equal(clicks,0)
 assert.equal(cart.length,items.length)
 assert(text.includes(items.length+' / '+items.length+' ingrédients'))
}
;(async()=>{await test('iga-ca',false,true);await test('iga-ca',false,'guest');for(let s of ['super-c','maxi','walmart-canada','metro','iga-extra','iga-ca','autre']){await test(s,true);await test(s,false)}})()




