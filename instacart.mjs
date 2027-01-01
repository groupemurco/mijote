// Cloudflare Worker. Définir INSTACART_API_KEY en secret et configurer une limite par IP.
// Après déploiement, définir le contenu de la balise mijote-checkout dans index.html.
export default {async fetch(req,env){
const headers={'Access-Control-Allow-Origin':'https://groupemurco.github.io','Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'}
const fail=status=>new Response(null,{status,headers})
if(req.headers.get('Origin')!==headers['Access-Control-Allow-Origin'])return fail(403)
if(req.method==='OPTIONS')return fail(204)
if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail(405)
if(!env.INSTACART_API_KEY)return fail(503)
const items=await req.json().catch(()=>null)
if(!Array.isArray(items)||!items.length||items.length>200||items.some(x=>!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>110||!Number.isFinite(x.quantity)||x.quantity<=0||x.quantity>50000||!['gram','milliliter','each','package'].includes(x.unit)))return fail(400)
const line_items=items.map(({name,quantity,unit})=>({name,line_item_measurements:[{quantity,unit}]}))
const response=await fetch('https://connect.instacart.com/idp/v1/products/products_link',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.INSTACART_API_KEY},body:JSON.stringify({title:'Mon épicerie Mijoté',link_type:'shopping_list',line_items})})
if(!response.ok)return fail(502)
const {products_link_url}=await response.json()
return Response.json({url:products_link_url},{headers})
}}
