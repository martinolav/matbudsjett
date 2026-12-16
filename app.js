function visOversikt(DATA){

const MND=["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"];
const KJEDER=["KIWI","REMA 1000"],FARGE={"KIWI":"var(--s1)","REMA 1000":"var(--s2)"};
const $=id=>document.getElementById(id);
const kr=(v,d=0)=>v.toLocaleString("nb-NO",{minimumFractionDigits:d,maximumFractionDigits:d})+" kr";
const mnavn=m=>MND[+m.slice(5,7)-1]+" "+m.slice(0,4);
const stor=s=>s[0].toUpperCase()+s.slice(1);
function el(tag,attr={},...barn){const e=document.createElement(tag);for(const[a,v]of Object.entries(attr))a.startsWith("on")?e.addEventListener(a.slice(2),v):v!==false&&e.setAttribute(a,v);e.append(...barn);return e}
function svg(tag,attr,tekst){const e=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const[a,v]of Object.entries(attr))e.setAttribute(a,v);if(tekst)e.textContent=tekst;return e}
function tips(e,tekst){if(e.type=="focus"?!e.target.matches(":focus-visible"):e.pointerType!="mouse")return;const t=$("tips");t.textContent=tekst;t.style.display="block";const r=e.target.getBoundingClientRect(),x=e.clientX||r.x+r.width/2,y=e.clientY||r.y;t.style.left=Math.max(8,Math.min(x+14,innerWidth-t.offsetWidth-8))+"px";t.style.top=Math.max(8,y-t.offsetHeight-12)+"px"}
const skjul=()=>$("tips").style.display="none";
addEventListener("scroll",skjul,{passive:true,capture:true});

const naa=DATA.laget.slice(0,7),maneder=[];
if(DATA.kjop.length)for(let[y,m]=DATA.kjop.at(-1).t.split("-").map(Number);;m==12?(y++,m=1):m++){const s=y+"-"+String(m).padStart(2,"0");maneder.push(s);if(s>=naa)break}
const aar=[...new Set(maneder.map(m=>m.slice(0,4)))];
const v={periode:maneder.at(-1),kjede:"",kat:"",alleVarer:false,alleTurer:false};

const belop=x=>v.kat?x.l.reduce((s,l)=>s+(l[1]==v.kat?l[2]:0),0):x.s;
const iKjede=()=>DATA.kjop.filter(x=>!v.kjede||x.k==v.kjede);
const iPeriode=(liste,p)=>liste.filter(x=>x.t.startsWith(p));
const sum=(liste,f=belop)=>liste.reduce((s,x)=>s+f(x),0);
const pnavn=p=>!p?"hele perioden":p.length==4?"hele "+p:mnavn(p);

const boks=(navn,verdi,under,k="")=>el("div",{class:k},el("span",{class:"svak"},navn),el("b",{},verdi),el("span",{class:"svak"},under||""));
function tegn(){
 skjul();
 const alle=iKjede(),her=iPeriode(alle,v.periode),total=sum(her);
 // filtre
 const valg=[...maneder].reverse();$("periode").value=v.periode;
 const i=valg.indexOf(v.periode);$("forrige").disabled=i<0||i==valg.length-1;$("neste").disabled=i<=0;
 for(const b of $("kjeder").children)b.setAttribute("aria-pressed",b.dataset.k==v.kjede);
 $("nullstill").hidden=!v.kat;$("nullstill").textContent=v.kat+"  ✕";
 // nøkkeltall
 const turer=her.filter(x=>!v.kat||x.l.some(l=>l[1]==v.kat)),rabatt=sum(her,x=>x.l.reduce((s,l)=>s+(!v.kat||l[1]==v.kat?l[4]:0),0));
 let sml="";
 if(v.periode.length==7){const n=maneder.indexOf(v.periode);if(n>0){const f=maneder[n-1],hittil=v.periode==naa,dag=DATA.laget.slice(8,10);
  const forrige=sum(iPeriode(alle,f).filter(x=>!hittil||x.t.slice(8,10)<=dag)),d=total-forrige,mot=hittil?"på samme tid i "+MND[+f.slice(5)-1]:"i "+mnavn(f);
  sml=!forrige?"Ingen kjøp "+mot:Math.abs(d)<.5?"Likt som "+mot:kr(Math.abs(d))+(d>0?" mer":" mindre")+" enn "+mot}}
 else{const mnd=maneder.filter(m=>m.startsWith(v.periode)&&m!=naa),med=mnd.filter(m=>iPeriode(alle,m).length);if(med.length)sml="Snitt "+kr(sum(alle.filter(x=>med.includes(x.t.slice(0,7))))/med.length)+" per måned med kjøp"+(v.periode==naa.slice(0,4)||!v.periode?", uten "+MND[+naa.slice(5)-1]:"")}
 $("tall").replaceChildren(boks(stor((v.kat?v.kat+", ":"")+pnavn(v.periode))+(v.periode==naa?" hittil":""),kr(total),sml,"stor"),
  boks("Handleturer",turer.length),boks("Snitt per tur",turer.length?kr(total/turer.length):"–"),
  ...(v.kjede!="KIWI"?[boks("Rabatt hos REMA 1000",kr(rabatt))]:[]),
  ...(v.kjede!="REMA 1000"&&!v.kat?[boks("Trumf-bonus hos KIWI",kr(sum(her,x=>x.bonus)))]:[]));
 graf(alle);
 // kategorier (ikke filtrert på valgt kategori)
 const kat={};for(const x of her)for(const l of x.l)kat[l[1]]=(kat[l[1]]||0)+l[2];
 const rader=Object.entries(kat).sort((a,b)=>b[1]-a[1]),maks=Math.max(1,...rader.map(r=>r[1])),alt=sum(her,x=>x.s);
 $("kategorier").replaceChildren(...rader.map(([n,b])=>el("button",{class:"rad","aria-pressed":n==v.kat,"aria-label":`${n}: ${kr(b)}`,
   onclick:()=>{v.kat=v.kat==n?"":n;v.alleVarer=false;tegn()},onpointermove:e=>tips(e,`${kr(b,2)}\n${n}, ${Math.round(b/alt*100)} % av alt`),onpointerleave:skjul},
   el("span",{},n),el("span",{},el("div",{class:"stolpe",style:`width:${Math.max(0,b/maks*100)}%`})),el("span",{class:"n"},kr(b)))));
 if(!rader.length)$("kategorier").textContent="Ingen kjøp i denne perioden.";
 // varer
 const varer={};for(const x of her)for(const l of x.l)if(!v.kat||l[1]==v.kat){const o=varer[l[0]]??=[0,0];o[0]+=l[3];o[1]+=l[2]}
 const vl=Object.entries(varer).sort((a,b)=>b[1][1]-a[1][1]),vis=v.alleVarer?vl:vl.slice(0,15);
 $("vtittel").textContent=v.kat?"Varer i "+v.kat.toLowerCase():"Varene du brukte mest på";
 $("varer").replaceChildren(tabell(["Vare","Antall","Beløp"],vis.map(([n,[a,b]])=>[n,n=="Pant"?"":a.toLocaleString("nb-NO"),kr(b,2)])),...mer(vl.length,15,"alleVarer","varer"));
 // turer
 const tl=v.alleTurer?turer:turer.slice(0,10);
 $("turer").replaceChildren(...tl.map(x=>el("details",{},el("summary",{},el("span",{class:"n svak"},x.t.slice(8,10)+"."+x.t.slice(5,7)+"."+x.t.slice(0,4)+" "+x.t.slice(11,16)),el("span",{},x.b),el("span",{class:"n"},kr(belop(x),2))),
   tabell(["Vare","Kategori","Beløp"],x.l.filter(l=>!v.kat||l[1]==v.kat).map(l=>[l[0],l[1],kr(l[2],2)]),1))),...mer(turer.length,10,"alleTurer","handleturer"));
}
function mer(n,grense,felt,navn){return n>grense?[el("button",{class:"mer",onclick:()=>{v[felt]=!v[felt];tegn()}},v[felt]?"Vis færre":`Vis alle ${n} ${navn}`)]:[]}
function tabell(hode,rader,tekstKol=0){const c=i=>i>tekstKol?{class:"n"}:{};return el("table",{},el("thead",{},el("tr",{},...hode.map((h,i)=>el("th",c(i),h)))),el("tbody",{},...rader.map(r=>el("tr",{},...r.map((x,i)=>el("td",c(i),x))))))}
function graf(alle){
 const kj=KJEDER.filter(k=>!v.kjede||k==v.kjede);
 $("mtittel").textContent=(v.kat||"Forbruk")+" per måned";
 $("forklaring").replaceChildren(...kj.map(k=>{const i=el("i");i.style.background=FARGE[k];return el("span",{},i,k)}));
 const d=maneder.map(m=>{const l=iPeriode(alle,m);return{m,v:kj.map(k=>Math.max(0,sum(l.filter(x=>x.k==k))))}}).map(x=>({...x,s:x.v[0]+(x.v[1]||0)}));
 const maks=Math.max(1,...d.map(x=>x.s)),p=10**Math.floor(Math.log10(maks/4)),steg=[1,2,2.5,5,10].map(x=>x*p).find(x=>x*4>=maks)||10*p,n=Math.ceil(maks/steg),topp=n*steg;
 const B=Math.max(320,$("graf").clientWidth||1000),H=240,V=48,bunn=H-38,y=t=>bunn-t/topp*(bunn-18),band=(B-V)/d.length,bb=Math.min(24,band*.65);
 const s=svg("svg",{viewBox:`0 0 ${B} ${H}`,role:"group","aria-label":"Forbruk per måned"});
 for(let i=0;i<=n;i++){s.append(svg("line",{x1:V,x2:B,y1:y(i*steg),y2:y(i*steg),stroke:i?"var(--rutenett)":"var(--akse)"}),svg("text",{x:V-8,y:y(i*steg)+4,"text-anchor":"end"},(i*steg).toLocaleString("nb-NO")))}
 const hopp=Math.ceil(34/band);
 d.forEach((x,i)=>{const X=V+i*band,x0=X+(band-bb)/2;let bas=bunn;const med=x.v.map((b,j)=>[b,j]).filter(a=>a[0]>0);
  med.forEach(([b,j],q)=>{const h=b/topp*(bunn-18),sist=q==med.length-1,hh=Math.max(1,h-(sist?0:2)),r=sist?Math.min(4,hh,bb/2):0,t=bas-hh;
   s.append(svg("path",{d:`M${x0},${bas}V${t+r}Q${x0},${t} ${x0+r},${t}H${x0+bb-r}Q${x0+bb},${t} ${x0+bb},${t+r}V${bas}Z`,fill:FARGE[kj[j]]}));bas-=h});
  if((d.length-1-i)%hopp==0)s.append(svg("text",{x:X+band/2,y:bunn+16,"text-anchor":"middle"},MND[+x.m.slice(5)-1].slice(0,3)));
  if(i==0||x.m.endsWith("-01"))s.append(svg("text",{x:X+band/2,y:bunn+32,"text-anchor":"middle"},x.m.slice(0,4)));
  const tekst=`${stor(mnavn(x.m))}: ${kr(x.s)}`+kj.map((k,j)=>`\n${k}: ${kr(x.v[j])}`).join(""),velg=()=>{v.periode=x.m;v.alleVarer=v.alleTurer=false;skjul();tegn()};
  const z=svg("rect",{x:X,y:0,width:band,height:bunn,class:"sone"+(x.m==v.periode?" aktiv":""),tabindex:0,role:"button","aria-label":tekst.replaceAll("\n",", ")});
  z.addEventListener("click",velg);z.addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();velg()}});
  z.addEventListener("pointermove",e=>tips(e,tekst));z.addEventListener("focus",e=>tips(e,tekst));z.addEventListener("pointerleave",skjul);z.addEventListener("blur",skjul);s.append(z)});
 $("graf").replaceChildren(s);
 $("mtabell").replaceChildren(tabell(["Måned",...kj,...(kj.length>1?["Totalt"]:[])],[...d].reverse().map(x=>[stor(mnavn(x.m)),...x.v.map(b=>kr(b)),...(kj.length>1?[kr(x.s)]:[])])));
}
if(!DATA.kjop.length)document.querySelector("main").textContent="Ingen kjøp er hentet ennå.";
else{
 const grp=(navn,l)=>el("optgroup",{label:navn},...l);
 $("periode").append(grp("Måned",[...maneder].reverse().map(m=>el("option",{value:m},stor(mnavn(m))))),grp("Lengre periode",[...[...aar].reverse().map(a=>el("option",{value:a},"Hele "+a)),el("option",{value:""},"Hele perioden")]));
 $("periode").onchange=e=>{v.periode=e.target.value;v.alleVarer=v.alleTurer=false;tegn()};
 const flytt=n=>()=>{v.periode=maneder[maneder.indexOf(v.periode)+n];v.alleVarer=v.alleTurer=false;tegn()};
 $("forrige").onclick=flytt(-1);$("neste").onclick=flytt(1);
 for(const[k,n]of[["","Begge"],["KIWI","KIWI"],["REMA 1000","REMA 1000"]])$("kjeder").append(el("button",{"data-k":k,onclick:()=>{v.kjede=k;tegn()}},n));
 $("nullstill").onclick=()=>{v.kat="";tegn()};
 const forst=k=>{const x=DATA.kjop.filter(x=>x.k==k).at(-1);return x?`${k} fra ${mnavn(x.t)}`:`ingen kjøp fra ${k}`};
 const L=DATA.endret||DATA.laget;$("info").textContent=`${DATA.endret?"Sist endret":"Oppdatert"} ${L.slice(8,10)}.${L.slice(5,7)}.${L.slice(0,4)} kl. ${L.slice(11)}. Bygger på kjøpene som er registrert på kontoene dine: ${KJEDER.map(forst).join(", ")}.`;
 const T=DATA.trumf;if(T.totalt!=null){$("trumf").hidden=false;
  const E=T.eurobonus,tall=n=>Math.round(n).toLocaleString("nb-NO"),dato=t=>t.slice(8,10)+"."+t.slice(5,7)+"."+t.slice(0,4),auto=E.find(x=>x.automatisk);
  $("trumftall").append(boks("Trumf-bonus tjent totalt",kr(T.totalt),kr(T.saldo)+" igjen på kontoen"));
  if(E.length)$("trumftall").append(boks("EuroBonus fra Trumf",tall(E.reduce((s,x)=>s+x.poeng,0))+" poeng",E.length+(E.length==1?" overføring":" overføringer")));
  if(auto)$("trumftall").append(boks("Neste overføring",tall(auto.belop*T.kurs)+" poeng",T.saldo<auto.belop?`om ${kr(auto.belop-T.saldo)} i bonus`:"Beløpet er nådd"));
  $("trumfinfo").textContent="Gjelder hele Trumf-kontoen, uansett periode og butikk."+(T.oppdatert?` Saldo per ${dato(T.oppdatert)}.`:"")+(E.length?` Poengene er beregnet: ${T.kurs.toLocaleString("nb-NO")} per krone ved automatisk overføring.`:"");
  if(E.length)$("ebtabell").append(tabell(["Overført","Trumf-bonus","Poeng"],E.map(x=>[dato(x.tid)+(x.automatisk?"":" (engangs)"),kr(x.belop),tall(x.poeng)])))}
 tegn();let w=innerWidth;addEventListener("resize",()=>{if(w!=innerWidth){w=innerWidth;tegn()}});
}
}
(()=>{
const f=id=>document.getElementById(id),LAGER="matbudsjett-kode",rens=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,"");
let startet=0;
async function hentData(kode){
 const svar=await fetch("data.bin",{cache:"no-cache"});
 if(!svar.ok)throw Error("nett");
 const b=new Uint8Array(await svar.arrayBuffer());
 const raa=await crypto.subtle.importKey("raw",new TextEncoder().encode(kode),"PBKDF2",false,["deriveKey"]);
 const nokkel=await crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt:b.slice(0,16),iterations:300000},raa,{name:"AES-GCM",length:256},false,["decrypt"]);
 let klar;try{klar=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(16,28)},nokkel,b.slice(28)))}catch{throw Error("kode")}
 const n=new DataView(klar.buffer).getUint32(0);
 return JSON.parse(await new Response(new Blob([klar.slice(4,4+n)]).stream().pipeThrough(new DecompressionStream("gzip"))).text());
}
async function apne(kode){
 f("melding").textContent="Henter oversikten …";
 try{
  const data=await hentData(kode),na=new Date();
  data.endret=data.laget;
  data.laget=new Date(na-na.getTimezoneOffset()*6e4).toISOString().slice(0,16);
  localStorage.setItem(LAGER,kode);
  f("las").hidden=true;f("innhold").hidden=f("bunn").hidden=false;f("melding").textContent="";
  startet=Date.now();visOversikt(data);
 }catch(e){
  if(e.message=="kode"){localStorage.removeItem(LAGER);f("melding").textContent="Koden stemmer ikke. Prøv igjen."}
  else f("melding").textContent="Fikk ikke hentet oversikten. Sjekk nettet og prøv igjen.";
  f("las").hidden=false;f("kode").value=e.message=="kode"?"":kode;
 }
}
f("las").onsubmit=e=>{e.preventDefault();const k=rens(f("kode").value);if(k)apne(k)};
f("glem").onclick=async()=>{if(!confirm("Fjerne koden og oversikten fra denne telefonen?"))return;localStorage.removeItem(LAGER);for(const n of await caches.keys())if(n.startsWith("matbudsjett"))await caches.delete(n);location.reload()};
f("kopier").onclick=async()=>{try{await navigator.clipboard.writeText(localStorage.getItem(LAGER).match(/.{1,4}/g).join("-"));f("kopier").textContent="Kopiert"}catch{f("kopier").textContent="Kunne ikke kopiere"}};
// Hent nye tall når appen åpnes igjen etter en stund
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&startet&&Date.now()-startet>6e5)location.reload()});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
// Koden i QR-lenken står etter #, og blir derfor aldri sendt til GitHub
const iLenke=rens(decodeURIComponent(location.hash.slice(1)));
if(iLenke)history.replaceState(null,"",location.pathname);
const kode=iLenke||localStorage.getItem(LAGER);
if(kode)apne(kode);else f("las").hidden=false;
})();
