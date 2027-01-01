const $=id=>document.getElementById(id),f=$("f"),Y=new Date().getFullYear();
// plat : couleurs conseillées, exemples de régions
const PLATS={"Viande rouge":["Rouge","Bordeaux, Cahors, Rhône"],"Agneau":["Rouge","Pauillac, Bandol"],"Volaille":["Blanc Rouge","Bourgogne, Beaujolais"],"Gibier":["Rouge","Cornas, Madiran"],"Charcuterie":["Rouge Rosé","Beaujolais, Loire"],"Poisson":["Blanc Effervescent","Chablis, Muscadet"],"Fruits de mer":["Blanc Effervescent","Muscadet, Champagne"],"Fromage":["Blanc Liquoreux Rouge","Jura, Sancerre"],"Cuisine épicée":["Rosé Blanc","Alsace, Provence"],"Dessert":["Liquoreux Effervescent","Sauternes, Crémant"],"Apéritif":["Effervescent Blanc Rosé","Champagne, Provence"]};
let vins=[],db,courant=null,image="";
$("plat").append(new Option("Qu’est-ce qu’on mange ?",""),...Object.keys(PLATS).map(p=>new Option(p)));
const req=r=>new Promise((ok,ko)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const store=m=>db.transaction("vins",m).objectStore("vins");
const erreur=()=>alert("L’opération a échoué. Vérifiez l’espace disponible sur le téléphone.");
async function charger(){vins=await req(store("readonly").getAll());afficher()}
async function sauver(v){await req(store("readwrite").put(v));await charger()}
function el(t,txt){const e=document.createElement(t);if(txt!=null)e.textContent=txt;return e}
const etat=v=>v.fin&&v.fin<=Y?"À boire vite":v.debut&&v.debut>Y?"À garder jusqu’en "+v.debut:"À boire";
const platsPour=c=>Object.keys(PLATS).filter(p=>PLATS[p][0].includes(c));
function afficher(){
 const p=$("plat").value,q=$("q").value.toLowerCase(),mien=v=>p&&(v.accords||"").toLowerCase().includes(p.toLowerCase());
 const n=vins.reduce((s,v)=>s+v.qte,0);
 $("total").textContent=n+" bouteille"+(n>1?"s":"")+(p?" · Idées : "+PLATS[p][1]:"");
 const l=vins.filter(v=>(!p||v.qte>0&&(mien(v)||PLATS[p][0].includes(v.couleur)))&&[v.nom,v.region,v.millesime,v.lieu,v.accords].join(" ").toLowerCase().includes(q))
  .sort((a,b)=>(mien(b)?1:0)-(mien(a)?1:0)||(a.fin||9999)-(b.fin||9999));
 $("list").replaceChildren(...l.map(v=>{
  const a=el("article"),d=el("div"),i=el(v.photo?"img":"div");
  if(v.photo){i.src=v.photo;i.alt="Bouteille "+v.nom}else i.className="ph";
  const r=el("div");r.className="row";
  const b=(t,fn)=>{const x=el("button",t);x.onclick=fn;return x};
  const qte=n=>sauver({...v,qte:n}).catch(erreur);
  r.append(b("−",()=>qte(Math.max(0,v.qte-1))),el("b",v.qte),b("+",()=>qte(v.qte+1)),b("Modifier",()=>ouvrir(v)));
  d.append(el("strong",v.nom+(v.millesime?" "+v.millesime:"")),el("p",[v.couleur,v.region,v.lieu].filter(Boolean).join(", ")),el("p",etat(v)),
   el("p","Accords : "+[v.accords,platsPour(v.couleur).slice(0,3).join(", ")].filter(Boolean).join(" ; ")),r);
  a.append(i,d);return a}));
 if(!l.length)$("list").append(el("p",vins.length?"Aucun vin ne correspond.":"Votre cave est vide. Ajoutez votre premier vin."));
}
function ouvrir(v){
 courant=v;image=v?.photo||"";f.reset();
 if(v)for(const e of f.elements)if(e.name)e.value=v[e.name]||(e.name==="qte"?0:"");
 $("del").hidden=!v;$("del").textContent="Supprimer";$("dlg").showModal();
}
$("new").onclick=()=>ouvrir(null);$("cancel").onclick=()=>$("dlg").close();
$("photo").onchange=e=>{
 const file=e.target.files[0];if(!file)return;
 const img=new Image(),url=URL.createObjectURL(file);
 img.onload=()=>{const k=Math.min(1,900/Math.max(img.width,img.height)),c=el("canvas");c.width=img.width*k;c.height=img.height*k;c.getContext("2d").drawImage(img,0,0,c.width,c.height);image=c.toDataURL("image/jpeg",.75);URL.revokeObjectURL(url)};
 img.onerror=()=>alert("Cette photo ne peut pas être lue. Essayez-en une autre.");img.src=url;
};
f.onsubmit=e=>{
 e.preventDefault();const v=Object.fromEntries(new FormData(f));
 for(const k of["qte","millesime","debut","fin"])v[k]=Number(v[k])||0;
 sauver({...v,photo:image,id:courant?.id||Date.now()}).then(()=>$("dlg").close()).catch(erreur);
};
$("del").onclick=async()=>{
 if($("del").textContent==="Supprimer"){$("del").textContent="Confirmer la suppression";return}
 await req(store("readwrite").delete(courant.id));$("dlg").close();charger();
};
$("q").oninput=$("plat").onchange=afficher;
$("exp").onclick=async()=>{
 const file=new File([JSON.stringify(vins)],"ma-cave.json",{type:"application/json"});
 if(navigator.canShare?.({files:[file]}))return navigator.share({files:[file]}).catch(()=>{});
 const a=el("a");a.href=URL.createObjectURL(file);a.download=file.name;a.click();
};
$("imp").onchange=async e=>{
 try{
  const data=JSON.parse(await e.target.files[0].text());
  if(!Array.isArray(data)||!data.every(v=>v.id&&typeof v.nom==="string"))throw 0;
  for(const v of data){if(!String(v.photo).startsWith("data:image/"))v.photo="";v.qte=Number(v.qte)||0;await req(store("readwrite").put(v))}
  await charger();alert("Sauvegarde restaurée.");
 }catch{alert("Ce fichier n’est pas une sauvegarde valide.")}
 e.target.value="";
};
const o=indexedDB.open("ma-cave",1);
o.onupgradeneeded=()=>o.result.createObjectStore("vins",{keyPath:"id"});
req(o).then(d=>{db=d;return charger()}).catch(erreur);
navigator.storage?.persist?.();
navigator.serviceWorker?.register("sw.js");
