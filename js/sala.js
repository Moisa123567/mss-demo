/* Datos del Fórum Majadas para la demo de MSS.
   Lo usan el mapa de asientos (asientos.html) y la taquilla (taquilla.html),
   así los dos ven los mismos asientos libres. Todo vive en el navegador. */
const LOC={
  black:{n:'Black',p:990,rows:[1,4],blocks:['A','B','C'],seats:8,sold:.78},
  platinum:{n:'Platinum',p:750,rows:[5,10],blocks:['D','E','F'],seats:8,sold:.55},
  oro:{n:'Oro',p:450,rows:[11,22],blocks:['G','H','I'],seats:8,sold:0,leftTarget:205},
};
const SIDE=['Izquierda','Centro','Derecha'];
const PV=(blk,row)=>(blk==='G'||blk==='I')&&row>=19; // filas con poca visibilidad
const MAX=6;

// Ocupación fija (siempre igual) con un generador sencillo
let seed=24042027;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const SEATS={}; // id -> {loc,blk,row,n,taken,pv}
for(const [k,L] of Object.entries(LOC)){
  const ids=[];
  L.blocks.forEach((b,bi)=>{for(let r=L.rows[0];r<=L.rows[1];r++)for(let n=1;n<=L.seats;n++){
    const id=`${b}${r}-${n}`;const front=(r-L.rows[0])/(L.rows[1]-L.rows[0]+1),center=bi===1?.12:0;
    SEATS[id]={id,loc:k,blk:b,side:bi,row:r,n,taken:rnd()<L.sold+center-front*.25,pv:PV(b,r)};ids.push(id);}});
  if(L.leftTarget){ // ORO: que queden exactamente 205
    ids.forEach(i=>SEATS[i].taken=false);
    let toTake=ids.length-L.leftTarget;const order=ids.slice().sort((a,b)=>{const A=SEATS[a],B=SEATS[b];return (A.row-B.row)+(A.side===1?-3:0)-(B.side===1?-3:0)+(rnd()-.5)*6});
    for(const i of order){if(!toTake)break;if(rnd()<.8){SEATS[i].taken=true;toTake--}}
    for(const i of order){if(!toTake)break;if(!SEATS[i].taken){SEATS[i].taken=true;toTake--}}
  }
}
// Lo que ya se vendió en esta demo (compras anteriores en este navegador)
try{(JSON.parse(localStorage.getItem('mss-vendidos')||'[]')).forEach(i=>SEATS[i]&&(SEATS[i].taken=true))}catch(e){}

const free=(loc,blk)=>Object.values(SEATS).filter(s=>s.loc===loc&&(!blk||s.blk===blk)&&!s.taken).length;

// Mejores asientos juntos: sección del centro primero, filas de adelante, sin poca visibilidad
function bestSeats(loc,qty){
  const L=LOC[loc];const order=[L.blocks[1],L.blocks[0],L.blocks[2]];
  for(let r=L.rows[0];r<=L.rows[1];r++)for(const b of order){
    if(PV(b,r))continue;
    const row=[];for(let n=1;n<=L.seats;n++)row.push(SEATS[`${b}${r}-${n}`]);
    const mid=(L.seats+1)/2;let best=null,bestD=1e9;
    for(let s=0;s+qty<=row.length;s++){const g=row.slice(s,s+qty);if(g.every(x=>!x.taken)){const d=Math.abs((g[0].n+g[g.length-1].n)/2-mid);if(d<bestD){bestD=d;best=g}}}
    if(best)return best;
  }
  return null;
}

// Código corto para cada boleto (sin letras que se confunden: 0/O, 1/I)
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
