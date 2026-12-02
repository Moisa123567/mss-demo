/* Datos del evento para la demo V2 (todo vive en el navegador).
   Cantidades aproximadas del Fórum Majadas según MSS. Todo cuadra entre evento, localidad y panel. */
const EVENTO={nombre:'Cardenales de Nuevo León',fecha:'Sábado 24 de abril de 2027',hora:'8:00 p. m.',corta:'Sáb 24 abr 2027 · 8:00 p. m.',lugar:'Fórum Majadas, zona 11'};
const LOCS={
  black:   {n:'Black',   p:990, cap:2800, left:2113, zona:'Frente al escenario', color:'#111111', filas:'ABCDEFGH'},
  platinum:{n:'Platinum',p:750, cap:1400, left:1007, zona:'Centro',              color:'#AEB8C6', filas:'JKLMNOPQ'},
  oro:     {n:'Oro',     p:450, cap:600,  left:205,  zona:'Atrás',               color:'#C9A24A', filas:'RSTUVWXY'},
};
const ORDEN=['black','platinum','oro'];
const MAX=6, POR_FILA=6; // en el mapa se enseña la sección del centro: 8 filas de 6 asientos de 48 px
const fmt=n=>'Q'+Math.round(n).toLocaleString('en-US');
const nf=n=>Math.round(n).toLocaleString('en-US');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

// Asientos ya vendidos en esta demo
const vendidos=()=>new Set(load('mss2-vendidos',[]));
const quedan=k=>LOCS[k].left-load('mss2-vendidos',[]).filter(id=>id.startsWith(k+'-')).length;

// Ocupación fija de la sección del centro (adelante casi lleno, atrás más libre)
function ocupado(k,fi,n){
  const v=vendidos();if(v.has(`${k}-${LOCS[k].filas[fi]}-${n}`))return true;
  let s=(k.length*7919+fi*104729+n*1299709)%2147483647;s=(s*16807)%2147483647;const r=s/2147483647;
  const base={black:.82,platinum:.62,oro:.78}[k];
  return r<base-fi*.07;
}
// Mejores asientos juntos: fila más adelante posible, lo más al centro posible
function mejores(k,cant){
  const L=LOCS[k],mid=(POR_FILA+1)/2;
  for(let fi=0;fi<L.filas.length;fi++){
    let best=null,bd=1e9;
    for(let s=1;s+cant-1<=POR_FILA;s++){
      let ok=true;for(let n=s;n<s+cant;n++)if(ocupado(k,fi,n)){ok=false;break}
      if(ok){const d=Math.abs(s+(cant-1)/2-mid);if(d<bd){bd=d;best=s}}
    }
    if(best!==null)return{fila:L.filas[fi],fi,asientos:Array.from({length:cant},(_,i)=>best+i)};
  }
  return null;
}
const textoAsientos=a=>a.length===1?`Asiento ${a[0]}`:`Asientos ${a.slice(0,-1).join(', ')} y ${a.at(-1)}`;
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
function toast(t){let e=document.getElementById('toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast';e.setAttribute('role','status');document.body.appendChild(e)}
  e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('show'),2600)}

// Mini mapa del Fórum: escenario arriba, BLACK adelante, PLATINUM al centro, ORO atrás
function miniMapa(k){
  const band=(key,y,h)=>{const on=key===k;const c=on?LOCS[key].color:'#E7E4DD';
    return `<rect x="8" y="${y}" width="84" height="${h}" rx="3" fill="${c}" ${on&&key==='black'?'':''}/>${on?`<rect x="8" y="${y}" width="84" height="${h}" rx="3" fill="none" stroke="#111" stroke-width="1.5"/>`:''}`};
  return `<svg viewBox="0 0 100 74" role="img" aria-label="${LOCS[k].n}: ${LOCS[k].zona.toLowerCase()}"><rect x="24" y="2" width="52" height="9" rx="2" fill="#111"/><text x="50" y="9" text-anchor="middle" font-size="6" fill="#fff" font-family="Manrope" font-weight="600" letter-spacing=".6">ESCENARIO</text>${band('black',16,16)}${band('platinum',36,16)}${band('oro',56,16)}</svg>`;
}
