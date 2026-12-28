const SPORTS=["Cricket","Football","Badminton","Tennis","Basketball","Hockey","Fitness","Other"];
const KINDS={bat:"Bat",ball:"Ball",racket:"Racket",stick:"Hockey stick",shoe:"Shoes",dumbbell:"Weights",gear:"Gear and accessories"};
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rs=n=>"₹"+Number(n||0).toLocaleString("en-IN");
const uid4=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const COL={Cricket:"#c41d17",Football:"#14543a",Badminton:"#1d4ed8",Tennis:"#7a9a01",Basketball:"#e0680f",Hockey:"#6d28a8",Fitness:"#222",Other:"#555"};
function art(kind,sport){
 const c=COL[sport]||"#555";
 const s={
  bat:`<g transform="rotate(35 100 100)"><rect x="92" y="18" width="16" height="52" rx="6" fill="#222"/><path d="M84 68h32l3 108q-19 12-38 0z" fill="#dcb479"/><rect x="90" y="104" width="20" height="36" fill="${c}"/></g>`,
  ball:`<circle cx="100" cy="100" r="62" fill="${c}"/><path d="M58 55q45 45 0 90M142 55q-45 45 0 90M38 100h124" stroke="#fff" stroke-width="4" fill="none"/>`,
  racket:`<g transform="rotate(35 100 100)"><ellipse cx="100" cy="70" rx="38" ry="50" fill="none" stroke="${c}" stroke-width="9"/><path d="M76 40v62M92 24v93M108 24v93M124 40v62M66 52h68M64 72h72M68 92h64" stroke="#999"/><path d="M100 120v34" stroke="#333" stroke-width="7"/><rect x="93" y="150" width="14" height="36" rx="4" fill="#222"/></g>`,
  stick:`<path d="M126 24L84 148q-10 28-40 20" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M126 24l-12 36" stroke="#222" stroke-width="18" stroke-linecap="round"/><circle cx="142" cy="162" r="16" fill="#fff" stroke="#999" stroke-width="3"/>`,
  shoe:`<path d="M24 128q0-40 14-55l30 16q14 8 28-12l18-6q10 30 40 38 28 8 26 27z" fill="${c}"/><path d="M24 128h156q2 20-18 20H36q-14 0-12-20z" fill="#fff" stroke="#222" stroke-width="3"/><path d="M98 80l14 20M112 73l13 21M45 112q40 6 80-10" stroke="#fff" stroke-width="5" fill="none"/>`,
  dumbbell:`<rect x="50" y="92" width="100" height="16" fill="#999"/><g fill="${c}"><rect x="34" y="58" width="24" height="84" rx="8"/><rect x="142" y="58" width="24" height="84" rx="8"/><rect x="18" y="74" width="18" height="52" rx="6"/><rect x="164" y="74" width="18" height="52" rx="6"/></g>`,
  gear:`<path d="M42 76h116l-8 90H50z" fill="${c}"/><path d="M72 90V62q28-44 56 0v28" stroke="#222" stroke-width="9" fill="none"/><rect x="72" y="112" width="56" height="26" rx="6" fill="#fff"/>`}[kind]||"";
 const out=kind==="ball"&&sport==="Football"?`<circle cx="100" cy="100" r="62" fill="#fff" stroke="#222" stroke-width="5"/><path d="M100 76l23 17-9 27H86l-9-27zM100 76V39M123 93l35-12M114 120l22 31M86 120l-22 31M77 93L42 81" fill="#222" stroke="#222" stroke-width="4"/>`:s;
 return `<svg viewBox="0 0 200 200" aria-hidden="true">${out}</svg>`;
}
const safeImg=u=>/^(\/_blob\/|data:image\/|https:\/\/)/.test(u||"")?u:"";
const pic=p=>`<span class="pic">${safeImg(p.img)?`<img src="${esc(p.img)}" alt="${esc(p.name)}">`:art(p.kind,p.sport)}</span>`;
const SAMPLE=SHOP_DATA.products;

let products=[],loaded=false,sport="All",cart={},shop=SHOP_DATA.shop,db=null,assets=null,me=null,staff=false,mine=[],allDocs=[];
const standalone=!window.claude;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem("gs_"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("gs_"+k,JSON.stringify(v));return true}catch{return false}}};
cart=LS.get("cart",{});

function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(t._t);t._t=setTimeout(()=>t.hidden=true,3500)}
function render(){
 $("#rail").innerHTML=["All",...SPORTS].map(s=>`<button data-act="sport" data-id="${s}" aria-pressed="${s===sport}">${s==="All"?"All sports":s}</button>`).join("");
 $("#filterBtn").textContent="Filter: "+(sport==="All"?"All sports":sport)+" ▾";
 $("#cartN").textContent=Object.entries(cart).reduce((n,[id,q])=>n+(products.some(p=>p.id===id)?q:0),0);
 if(!loaded)return;
 const q=$("#q").value.trim().toLowerCase(),mx=+$("#max").value||Infinity,st=$("#stock").value;
 const list=products.filter(p=>(sport==="All"||p.sport===sport)&&p.price<=mx&&(!st||p.stock>0)&&q.split(/\s+/).every(w=>[p.name,p.sport,KINDS[p.kind],p.desc].join(" ").toLowerCase().includes(w)));
 const by={new:(a,b)=>b.at-a.at,az:(a,b)=>a.name.localeCompare(b.name),za:(a,b)=>b.name.localeCompare(a.name),lo:(a,b)=>a.price-b.price,hi:(a,b)=>b.price-a.price}[$("#sort").value];
 list.sort(by);
 $("#count").textContent=list.length+" product"+(list.length===1?"":"s");
 $("#grid").innerHTML=list.map(p=>`<button class="card" data-act="view" data-id="${esc(p.id)}">${pic(p)}<strong>${esc(p.name)}</strong><span class="m">${esc(p.sport)}${p.stock>0?"":" · Sold out"}${p.sample?" · Sample":""}</span><span class="price">${rs(p.price)}</span></button>`).join("")
  ||`<div class="empty"><h3>No products found</h3><p>${products.length?"Try another sport, search word or price.":"Staff can add the first product from the Staff button."}</p></div>`;
}
function open(html){$("#body").innerHTML=html;const d=$("#dlg");if(!d.open)d.showModal();d.scrollTop=0}
const close=()=>$("#dlg").close();

function view(id){const p=products.find(x=>x.id===id);if(!p)return;
 open(`<div class="two">${pic(p)}<div><h2>${esc(p.name)}</h2><p>${esc(p.sport)} · ${esc(KINDS[p.kind])}</p><h3>${rs(p.price)}</h3><p>${esc(p.desc)}</p><p>${p.stock>0?esc(p.stock)+" in stock":"Sold out"}</p>
 ${p.stock>0?`<div class="row"><button class="pri" data-act="buy" data-id="${esc(p.id)}">Buy now</button><button data-act="add" data-id="${esc(p.id)}">Add to cart</button></div>`:""}${staff?`<p><button class="dark" data-act="edit" data-id="${esc(p.id)}">Edit product</button></p>`:""}</div></div>`)}
const items=c=>Object.entries(c).map(([id,q])=>({p:products.find(x=>x.id===id),q})).filter(x=>x.p&&x.p.stock>0).map(x=>({...x,q:Math.min(x.q,x.p.stock)}));
const total=l=>l.reduce((n,x)=>n+x.p.price*x.q,0);
function showCart(){const l=items(cart);
 open(`<h2>Your cart</h2>`+(l.length?l.map(({p,q})=>`<div class="line"><div><b>${esc(p.name)}</b><br>${rs(p.price)} each</div><div class="row"><button data-act="qty" data-id="${esc(p.id)}" data-d="-1" aria-label="One less">−</button>${q}<button data-act="qty" data-id="${esc(p.id)}" data-d="1" aria-label="One more">+</button></div></div>`).join("")+`<div class="line"><h3>Total ${rs(total(l))}</h3><button class="pri" data-act="checkout">Checkout</button></div>`:`<p style="clear:both">Your cart is empty. Open a product to add it.</p>`))}

const methods=()=>`<fieldset><legend>Payment option</legend>
 <label><input type="radio" name="pay" value="Cash" checked>Cash on delivery</label>
 <label><input type="radio" name="pay" value="Card">Card</label>
 <label><input type="radio" name="pay" value="Google Pay">Google Pay (UPI)</label>${shop.acct?`<label><input type="radio" name="pay" value="Bank transfer">Bank transfer</label>`:""}</fieldset>
 ${shop.acct?`<div id="bankBox" class="note" hidden>Send the total to:<br>Name: <b>${esc(shop.holder)}</b><br>Account number: <b>${esc(shop.acct)}</b><br>IFSC: <b>${esc(shop.ifsc)}</b><label>Bank transaction number, after paying<input name="bref" id="bref" maxlength="40"></label></div>`:""}
 <div id="cardBox" class="note" hidden><b>Test mode. No money is taken. Do not type a real card number.</b><label>Test card number<input id="card" inputmode="numeric" autocomplete="off" maxlength="19" placeholder="4111 1111 1111 1111"></label></div>`;
const TEST_CARDS=["4111111111111111","5555555555554444"];
let pending=null;
function checkout(list){pending=list;const t=total(list);
 open(`<h2>Checkout</h2><p style="clear:both">${list.map(x=>`${esc(x.p.name)} × ${x.q}`).join("<br>")}</p><h3>Total ${rs(t)}</h3>
 <form id="buyForm"><label>Your name<input name="name" id="bn" required maxlength="60"></label><label>Phone number<input name="phone" id="bp" type="tel" required pattern="[0-9+ ]{10,15}"></label><label>Delivery address<textarea name="addr" id="ba" required maxlength="300"></textarea></label>${methods()}
 <div id="gpay" class="note" hidden>${shop.upi?`Pay <b>${rs(t)}</b> in Google Pay to UPI ID <b>${esc(shop.upi)}</b>.
   <div class="row"><button type="button" data-act="copy">Copy UPI ID</button><a href="upi://pay?pa=${encodeURIComponent(shop.upi)}&pn=Ganesh%20Sports&am=${t}&cu=INR">Open a UPI app (phone only)</a></div>
   <label>UPI transaction number, after paying<input name="ref" id="ref" maxlength="40"></label>`:"The shop has not added its UPI ID yet. Choose cash or card."}</div>
 <button class="pri">Place order</button></form>`)}
async function saveRecord(rec){
 if(standalone){mine=[rec,...mine];if(!LS.set("mine",mine))throw 1;countOrders();return}
 if(!db||!me)throw 1;
 const ref=db.doc("orders/"+me),snap=await ref.get(),old=snap.exists?snap.data().list:[];
 await ref.set({list:[rec,...old].slice(0,100)});mine=[rec,...old];
}
const open4=r=>r.status!=="Cancelled"&&r.status!=="Completed";
const cancelBtn=(r,owner)=>`<button data-act="cancel" data-id="${esc(r.id)}" data-owner="${esc(owner||"")}">Cancel order</button>`;
const recHtml=(r,owner)=>`<div class="line"><div><b>${esc(r.summary)}</b><br>${rs(r.total)} · ${esc(r.pay)} · ${esc(r.date)}<br>Buyer: ${esc(r.name)}, ${esc(r.phone)}, ${esc(r.email)}<br>Deliver to: ${esc(r.addr)}${r.ref?"<br>Payment ref: "+esc(r.ref):""}<br>Status: <b>${esc(r.status)}${r.status==="Cancelled"&&r.by?" by "+(r.by==="seller"?"the shop":"the buyer"):""}</b></div><div class="row">${owner&&open4(r)?`<select aria-label="Status" data-status="${esc(owner)}" data-id="${esc(r.id)}">${["New","Accepted","Paid","Completed"].map(x=>`<option ${x===r.status?"selected":""}>${x}</option>`).join("")}</select>`:""}${open4(r)?cancelBtn(r,owner):""}${owner?`<button data-act="delorder" data-id="${esc(r.id)}" data-owner="${esc(owner)}">Delete</button>`:""}</div></div>`;
// owner is the buyer's document id when the shop acts, and empty when the buyer acts on their own order.
async function setOrder(owner,id,patch,remove){
 const change=l=>l.map(r=>r.id!==id?r:remove?{...r,...(open4(r)?{status:"Cancelled",by:"seller"}:{}),hidden:true}:open4(r)?{...r,...patch}:r);
 if(standalone){mine=change(LS.get("mine",mine));if(!LS.set("mine",mine))throw 1;countOrders();return}
 const key=owner||me,ref=db.doc("orders/"+key),snap=await ref.get(),list=change(snap.data().list);
 await ref.set({list});
 if(key===me)mine=list;
 const d=allDocs.find(x=>x.id===key);if(d)d.list=list;
}
function notices(){
 const seen=LS.get("seen",[]),l=mine.filter(r=>r.email===user&&r.status==="Cancelled"&&r.by==="seller"&&!seen.includes(r.id));
 $("#notice").hidden=!l.length;
 $("#notice").innerHTML=l.map(r=>`<div class="line"><div><b>Your order has been cancelled by the shop.</b><br>${esc(r.summary)} · ${rs(r.total)}</div><button data-act="seen" data-id="${esc(r.id)}">OK</button></div>`).join("");
}
addEventListener("storage",()=>{if(standalone){mine=LS.get("mine",[]);notices();countOrders()}});
let listening=false;
function watchMine(){if(db&&me&&!listening){listening=true;db.doc("orders/"+me).onSnapshot(x=>{mine=x.exists?x.data().list:[];notices()},()=>{})}}
async function showMine(){
 if(db&&me){try{const s=await db.doc("orders/"+me).get();mine=s.exists?s.data().list:[]}catch{}}
 open(`<h2>My orders</h2>`+(mine.filter(r=>r.email===user).map(r=>recHtml(r)).join("")||`<p style="clear:both">No orders yet.</p>`))}
function showOrders(){if(!staff)return;const docs=standalone?[{id:"local",list:mine}]:allDocs;
 open(`<h2>Buyer orders</h2><div style="clear:both">${docs.flatMap(d=>(d.list||[]).filter(r=>!r.hidden).map(r=>recHtml(r,d.id))).join("")||"<p>No orders yet. New orders appear here with the product and delivery address.</p>"}</div>`)}

const exportBtn=()=>standalone?`<p style="margin-top:22px"><button class="dark" data-act="export">Download data.js</button><br><small>Upload this file to your website to show your latest products and bank details to everyone.</small></p>`:"";
function exportData(){
 const text="// Shop data for Ganesh Sports. Everything in this file is public.\nconst SHOP_DATA="+JSON.stringify({products,shop},null,1)+";\n";
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/javascript"}));a.download="data.js";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function showBank(){if(!staff)return;
 open(`<h2>Bank details</h2><p style="clear:both">Buyers see these at checkout so they can pay into your account. Never enter a PIN, password, OTP or card details.</p>
 <form id="bankForm"><label>Account holder name<input name="holder" id="bh" maxlength="80" value="${esc(shop.holder)}"></label>
 <label>Account number<input name="acct" id="bac" inputmode="numeric" autocomplete="off" maxlength="18" value="${esc(shop.acct)}"></label>
 <label>IFSC code<input name="ifsc" id="bif" autocomplete="off" maxlength="11" value="${esc(shop.ifsc)}"></label>
 <label>UPI ID linked to this account (for Google Pay)<input name="upi" id="su" maxlength="60" placeholder="yourshop@bank" value="${esc(shop.upi)}"></label>
 <button class="pri">Save details</button></form>${exportBtn()}`)}
function showStaff(edit){
 if(!staff)return;const p=edit||{};
 stopCam();photo=null;raw=null;link="";linkJob=null;clearTimeout(linkTimer);pick++;
 open(`<h2>${p.id?"Edit product":"Sell a product"}</h2><h3 style="margin-top:14px;clear:both">${p.id?"Change any detail, then save":"Add a product to sell"}</h3>
 <form id="prodForm" data-id="${esc(p.id||"")}"><label>Product name<input name="name" id="pn" required maxlength="80" value="${esc(p.name)}"></label>
 <label>Sport filter<select name="sport" id="ps">${SPORTS.map(s=>`<option ${s===p.sport?"selected":""}>${s}</option>`).join("")}</select></label>
 <label>Product type<select name="kind" id="pk">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}" ${k===p.kind?"selected":""}>${v}</option>`).join("")}</select></label>
 <label>Price (₹)<input name="price" id="pp" type="number" min="1" required value="${esc(p.price)}"></label>
 <label>Quantity in stock<input name="stock" id="pq" type="number" min="0" required value="${esc(p.stock??1)}"></label>
 <label>Description<textarea name="desc" id="pd" required maxlength="600">${esc(p.desc)}</textarea></label>
 <fieldset><legend>Product photo</legend><small>Place the product in front of a plain wall or sheet for a clean white background.</small>
 ${p.id?`<small>Current photo. Take or choose a new one to replace it.</small><div style="width:160px">${pic(p)}</div>`:""}
 <div class="row"><button type="button" data-act="cam">Open camera</button><button type="button" data-act="snap" id="snap" hidden>Take photo</button></div>
 <video id="video" playsinline muted hidden></video>
 <label>Or choose a photo (on a phone this can open the camera)<input id="pf" type="file" accept="image/*" capture="environment"></label>
 <label>Or paste a picture link<input id="link" inputmode="url" autocomplete="off" placeholder="https://example.com/photo.jpg"></label>
 <img id="preview" alt="Photo preview" hidden>
 <label id="tolWrap" hidden>Background removal strength<input id="tol" type="range" min="0" max="90" value="35"></label></fieldset>
 <button class="pri">${p.id?"Save changes":"Add product"}</button></form>
  <h3 style="margin-top:22px">Products</h3>${products.map(x=>`<div class="line"><div>${esc(x.name)} · ${rs(x.price)}</div><div class="row"><button data-act="edit" data-id="${esc(x.id)}">Edit</button><button data-act="del" data-id="${esc(x.id)}">Delete</button></div></div>`).join("")}${exportBtn()}`)}

async function putProduct(p){const {id,...d}=p;
 if(db)await db.doc("products/"+id).set(d);
 else{const i=products.findIndex(x=>x.id===id);i<0?products.push(p):products[i]=p;if(!LS.set("products",products))throw 1;render()}
 if(db){const i=products.findIndex(x=>x.id===id);i<0?products.push(p):products[i]=p;render()}}
let stream=null,raw=null,photo=null,blobJob=null,link="",linkJob=null,linkTimer=0,pick=0;
const fetchImg=(u,cors)=>new Promise((ok,no)=>{const im=new Image();if(cors)im.crossOrigin="anonymous";im.onload=()=>ok(im);im.onerror=no;setTimeout(no,8000);im.src=u});
// A site that allows reading its picture gets the white background; otherwise the link is shown as it is.
async function useLink(u){
 const n=++pick;link="";if(!u)return;
 if(!/^(https:\/\/|data:image\/)/.test(u))return toast("Paste a link that starts with https://");
 try{const im=await fetchImg(u,true);if(n===pick)await load(im,im.width,im.height)}
 catch{try{await fetchImg(u);if(n!==pick)return;link=u;raw=photo=null;$("#preview").src=u;$("#preview").hidden=false;$("#tolWrap").hidden=true;toast("Picture added from the link")}
  catch{if(n===pick)toast("This picture link can't be shown here. Save the picture and choose it as a file.")}}
}
document.addEventListener("input",e=>{if(e.target.id!=="link")return;clearTimeout(linkTimer);const u=e.target.value.trim();linkJob=new Promise(ok=>linkTimer=setTimeout(()=>useLink(u).finally(ok),400))});
function stopCam(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
function load(source,w,h){link="";const k=Math.min(1,700/Math.max(w,h));raw=document.createElement("canvas");raw.width=Math.round(w*k);raw.height=Math.round(h*k);raw.getContext("2d").drawImage(source,0,0,raw.width,raw.height);return whiten()}
// Flood fill from the photo's edges over colours close to the edge colours, then centre what is left on white.
function whiten(){
 const w=raw.width,h=raw.height,img=raw.getContext("2d").getImageData(0,0,w,h),d=img.data,tol=+$("#tol").value;
 const edge=[];for(let x=0;x<w;x++)edge.push(x,(h-1)*w+x);for(let y=0;y<h;y++)edge.push(y*w,y*w+w-1);
 const bins={};for(const i of edge){const r=d[i*4],g=d[i*4+1],b=d[i*4+2],key=(r>>5)+","+(g>>5)+","+(b>>5),o=bins[key]||=[0,0,0,0];o[0]+=r;o[1]+=g;o[2]+=b;o[3]++}
 const refs=Object.values(bins).sort((a,b)=>b[3]-a[3]).slice(0,6).map(o=>[o[0]/o[3],o[1]/o[3],o[2]/o[3]]);
 const like=i=>refs.some(c=>Math.hypot(d[i*4]-c[0],d[i*4+1]-c[1],d[i*4+2]-c[2])<tol);
 const seen=new Uint8Array(w*h),stack=[];
 const push=i=>{if(!seen[i]&&like(i)){seen[i]=1;stack.push(i)}};
 if(tol)edge.forEach(push);
 while(stack.length){const i=stack.pop(),x=i%w;if(x>0)push(i-1);if(x<w-1)push(i+1);if(i>=w)push(i-w);if(i<w*(h-1))push(i+w)}
 let x0=w,y0=h,x1=0,y1=0,kept=0;
 for(let i=0;i<w*h;i++){if(seen[i]){d[i*4]=d[i*4+1]=d[i*4+2]=255;d[i*4+3]=255}else{kept++;const x=i%w,y=i/w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
 if(kept<w*h*.01){x0=y0=0;x1=w-1;y1=h-1;toast("Too much was removed. Lower the strength.")}
 const cut=document.createElement("canvas");cut.width=w;cut.height=h;cut.getContext("2d").putImageData(img,0,0);
 const bw=x1-x0+1,bh=y1-y0+1,side=Math.round(Math.max(bw,bh)*1.14),out=document.createElement("canvas");out.width=out.height=700;
 const g=out.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,700,700);const k=700/side;
 g.drawImage(cut,x0,y0,bw,bh,(700-bw*k)/2,(700-bh*k)/2,bw*k,bh*k);
 $("#preview").src=out.toDataURL("image/jpeg",.85);$("#preview").hidden=false;$("#tolWrap").hidden=false;
 photo=null;return blobJob=new Promise(ok=>out.toBlob(b=>{photo=b;ok()},"image/jpeg",.85));
}
async function openCam(){
 try{stopCam();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});const v=$("#video");v.srcObject=stream;v.hidden=false;$("#snap").hidden=false;await v.play()}
 catch{stopCam();toast("Camera is not available here. Use 'choose a photo' below.")}
}
const dataUrl=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});

function menu(on){$("#rail").hidden=!on;$("#filterBtn").setAttribute("aria-expanded",on)}
document.addEventListener("click",e=>{if(!e.target.closest(".filter"))menu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-act]");if(!b)return;const {act,id}=b.dataset;
 if(act==="close")close();
 if(act==="sport"){sport=id;render();menu(false);$("#filterBtn").focus()}
 if(act==="filter")menu($("#rail").hidden);
 if(act==="shop")location.hash="shop";
 if(act==="home")location.hash="home";
 if(act==="view")view(id);
 if(act==="add"){cart[id]=(cart[id]||0)+1;LS.set("cart",cart);render();showCart()}
 if(act==="buy"){const p=products.find(x=>x.id===id);checkout([{p,q:1}]);pending.direct=true}
 if(act==="cart")showCart();
 if(act==="qty"){cart[id]=(cart[id]||0)+ +b.dataset.d;const p=products.find(x=>x.id===id);cart[id]=Math.min(cart[id],p.stock);if(cart[id]<1)delete cart[id];LS.set("cart",cart);render();showCart()}
 if(act==="checkout")checkout(items(cart));
 if(act==="copy"){try{await navigator.clipboard.writeText(shop.upi);toast("UPI ID copied")}catch{toast("Select the UPI ID and copy it")}}
 if(act==="sell")showStaff();
 if(act==="owner")showOrders();
 if(act==="cam")openCam();
 if(act==="snap"){const v=$("#video");if(!v.videoWidth)return;pick++;load(v,v.videoWidth,v.videoHeight);stopCam();v.hidden=true;b.hidden=true}
 if(act==="logout"){stopCam();try{localStorage.removeItem("gs_user")}catch{}location.reload()}
 if(act==="orders")showMine();
 if(act==="delorder"){if(b.textContent!=="Tap again to delete"){b.textContent="Tap again to delete";return}
  b.disabled=true;try{await setOrder(b.dataset.owner,id,null,true);countOrders();showOrders();toast("Order deleted")}catch{b.disabled=false;toast("Could not delete. Try again.")}}
 if(act==="bank")showBank();
 if(act==="export")exportData();
 if(act==="seen"){LS.set("seen",[...LS.get("seen",[]),id]);notices()}
 if(act==="cancel"){if(b.textContent!=="Tap again to cancel"){b.textContent="Tap again to cancel";return}
  const owner=b.dataset.owner;b.disabled=true;
  try{await setOrder(owner,id,{status:"Cancelled",by:owner?"seller":"buyer"});toast("Order cancelled");owner?showOrders():showMine()}catch{b.disabled=false;toast("Could not cancel. Try again.")}}
  if(act==="edit")showStaff(products.find(x=>x.id===id));
 if(act==="del"){if(b.textContent!=="Tap again to delete"){b.textContent="Tap again to delete";return}
  try{if(db)await db.doc("products/"+id).delete();products=products.filter(x=>x.id!==id);if(standalone)LS.set("products",products);render();showStaff();toast("Product deleted")}catch{toast("Could not delete. Try again.")}}
});
document.addEventListener("change",async e=>{
 const t=e.target;
 if(t.id==="pf"&&t.files[0]){pick++;const im=new Image(),u=URL.createObjectURL(t.files[0]);im.onload=()=>{load(im,im.width,im.height);URL.revokeObjectURL(u)};im.onerror=()=>toast("That photo could not be opened. Try a JPG or PNG.");im.src=u}
 if(t.id==="tol"&&raw)whiten();
 if(t.name==="pay"){const g=t.value==="Google Pay";if($("#gpay"))$("#gpay").hidden=!g;const c=t.value==="Card";$("#cardBox").hidden=!c;$("#card").required=c;if($("#ref"))$("#ref").required=g;const k=t.value==="Bank transfer";if($("#bankBox")){$("#bankBox").hidden=!k;$("#bref").required=k}}
 if(t.dataset.status){try{await setOrder(t.dataset.status,t.dataset.id,{status:t.value});toast("Status saved");showOrders()}catch{toast("Could not save the status")}}
});
document.addEventListener("submit",async e=>{
 e.preventDefault();if(e.target.id==="loginForm")return login();const f=e.target,v=Object.fromEntries(new FormData(f)),btn=f.querySelector("button:not([type=button])");btn.disabled=true;
 try{
  const base={id:uid4(),email:user,date:new Date().toLocaleString("en-IN"),status:"New",name:v.name,phone:v.phone,pay:v.pay};
  if(f.id==="buyForm"){
   if(v.pay==="Google Pay"&&!shop.upi){toast("Choose cash or card");return}
   if(v.pay==="Card"){const n=$("#card").value.replace(/\s/g,"");$("#card").value="";if(!TEST_CARDS.includes(n)){toast("Use the test card 4111 1111 1111 1111");return}base.pay="Card (test, not charged)"}
   await saveRecord({...base,type:"buy",addr:v.addr,ref:v.pay==="Google Pay"?v.ref:v.pay==="Bank transfer"?v.bref:"",total:total(pending),summary:pending.map(x=>x.p.name+" × "+x.q).join(", ")});
   if(!pending.direct){cart={};LS.set("cart",cart);render()}
   open(`<h2 style="clear:both;text-align:center;padding:24px 0">Thank you for your order!</h2><div class="row" style="justify-content:center">${cancelBtn(base)}</div>`)}
  if(f.id==="prodForm"){
   const old=products.find(x=>x.id===f.dataset.id)||{};if(linkJob&&$("#link").value.trim()){await linkJob;if(!link&&!photo){toast("Fix the picture link or clear it");return}}
   await blobJob;
   let img=old.img||"";
   if(photo){const blob=photo;img=assets?"/_blob/"+(await assets.upload(blob)).id:await dataUrl(blob)}
   else if(link)img=link;
   await putProduct({id:old.id||"p"+uid4(),name:v.name.trim(),sport:v.sport,kind:v.kind,price:+v.price,stock:+v.stock,desc:v.desc.trim(),img,at:old.at||Date.now()});
   if(old.id){view(old.id);toast("Changes saved")}else{showStaff();toast("Product is now on the website")}}
  if(f.id==="bankForm"){const n={holder:v.holder.trim(),acct:v.acct.replace(/\s/g,""),ifsc:v.ifsc.trim().toUpperCase(),upi:v.upi.trim()};
   if(n.holder||n.acct||n.ifsc){if(!n.holder||!/^\d{9,18}$/.test(n.acct)||!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(n.ifsc)){toast("Check the name, the 9 to 18 digit account number and the IFSC code");return}}
   db?await db.doc("settings/shop").set(n):LS.set("shop",n);shop=n;toast("Bank details saved")}
 }catch{toast("Could not save. Check that you are signed in and try again.")}
 finally{btn.disabled=false}
});
$("#dlg").addEventListener("close",stopCam);
function route(){const shopping=location.hash==="#shop";$("#shopPage").hidden=!shopping;$("#homePage").hidden=shopping;menu(false);scrollTo(0,0)}
addEventListener("hashchange",route);route();
$("#q").addEventListener("input",()=>{if(location.hash!=="#shop")location.hash="shop"});
["q","sort","max","stock"].forEach(i=>$("#"+i).addEventListener("input",render));
const OWNER="tatva7shah@gmail.com",OWNER_HASH="ec55693672c0b65420be013b2345ddc2f02a1e9a96247e77e63dcee9502065dd";
let user="",canEdit=false,ready=false;
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,"0")).join("");
const behind=[$("header"),$("main"),$("footer")];behind.forEach(x=>x.inert=true);
function enter(email){user=email;$("#login").hidden=true;behind.forEach(x=>x.inert=false);roles()}
function roles(){const owner=user===OWNER;staff=owner&&canEdit;$("#sellBtn").hidden=$("#ownBtn").hidden=$("#bankBtn").hidden=!staff;$("#myBtn").hidden=owner;
 if(owner&&ready&&!canEdit)toast("To sell, also open this page signed in to the Claude account that owns it.");watchOrders();watchMine();notices()}
let watching=false;
function countOrders(){const l=(standalone?mine:allDocs.flatMap(d=>d.list||[])).filter(r=>!r.hidden);$("#ownBtn").textContent="Buyer orders ("+l.length+")"}
function watchOrders(){if(staff&&standalone)countOrders();if(staff&&db&&!watching){watching=true;db.collection("orders").onSnapshot(s=>{allDocs=s.docs.map(x=>({id:x.id,list:x.data().list}));countOrders()},()=>{})}}
async function login(){
 const email=$("#le").value.trim().toLowerCase(),hash=await sha($("#lp").value);
 if(email===OWNER){if(hash!==OWNER_HASH)return toast("Wrong password")}
 else{const all=LS.get("accounts",{}),h=await sha(email+":"+$("#lp").value);if(all[email]&&all[email]!==h)return toast("Wrong password");all[email]=h;LS.set("accounts",all)}
 $("#lp").value="";try{localStorage.setItem("gs_user",email)}catch{}enter(email);
}
try{const u=localStorage.getItem("gs_user");if(u)enter(u)}catch{}
const part=(k,sp,x,y,z)=>art(k,sp).replace("<svg ",`<svg x="${x}" y="${y}" width="${z}" height="${z}" style="max-height:none;filter:none" `);
$("#heroArt").innerHTML=`<svg viewBox="0 0 400 320" aria-hidden="true"><circle cx="200" cy="160" r="150" fill="#fff"/>${part("bat","Cricket",35,35,230)}${part("racket","Badminton",145,30,230)}${part("ball","Football",60,165,140)}${part("ball","Basketball",215,180,115)}${part("ball","Cricket",170,140,70)}</svg>`;
render();
(async()=>{
 if(standalone){products=LS.get("products",SAMPLE);mine=LS.get("mine",[]);shop=LS.get("shop",shop);canEdit=ready=true;loaded=true;if(user)roles();render();return}
 const fail=()=>{loaded=true;render();toast("Products could not load here. Sign in and reopen.")};
 try{
  const [d,u,a]=await Promise.all(["db","user","assets"].map(n=>claude.use(n)));db=d;assets=a;
  if(!db)return fail();
  me=u?await u.id():null;canEdit=u?!!(await u.canEdit()):false;ready=true;if(user)roles();
  db.collection("products").onSnapshot(s=>{products=s.docs.map(x=>({...x.data(),id:x.id}));loaded=true;render()},fail);
  db.doc("settings/shop").onSnapshot(s=>{if(s.exists)shop={...s.data()}},()=>{});
  watchOrders();if(user)watchMine();
 }catch{fail()}
})();
