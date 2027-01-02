(()=>{
if(location.origin!=='https://groupemurco.github.io'||!location.pathname.startsWith('/mijote/')||window.mijoteNative)return
window.mijoteNative=true
document.documentElement.dataset.mijoteCart='mobile'
document.addEventListener('click',e=>{
const b=e.target.closest('button[data-mijote-store]')
if(!e.isTrusted||!b)return
let items=JSON.parse(b.dataset.items)
if(!items.length||items.length>200)return
const store=b.dataset.mijoteStore
if(!['iga-extra','iga-ca','maxi','super-c','metro','walmart-canada','directory'].includes(store))return
window.mijoteRequest=JSON.stringify({store,items,done:[],created:Date.now()})
})
})()
