/* Contenido del QR de cada boleto (demo MSS).
   El QR lleva los datos del boleto + una firma. Así cualquier celular con el
   escáner lo puede validar aunque el boleto se haya comprado en otro teléfono.
   En el sistema real la firma se hace en el servidor con una llave secreta. */
const QR_LLAVE='MSS-demo-Cardenales-2027';

// Huella corta de un texto (cyrb53) en base 36
function huella(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36).toUpperCase().slice(0,7)}

// MSS1|código|orden|localidad|fila|asiento|nombre|cortesía|firma
function qrPayload(b){
  const campos=['MSS1',b.codigo,b.orden,b.loc,b.fila,b.asiento,encodeURIComponent(b.nombre||''),b.canal==='Cortesía'?'C':'V'];
  return campos.join('|')+'|'+huella(campos.join('|')+QR_LLAVE);
}

// Devuelve {ok, boleto} o {ok:false}. Acepta también el código escrito a mano (6 letras).
function leerQR(raw){
  raw=String(raw||'').trim();
  if(raw.startsWith('MSS1|')){
    const p=raw.split('|');if(p.length!==9)return{ok:false};
    const firma=p.pop();if(huella(p.join('|')+QR_LLAVE)!==firma)return{ok:false};
    let nombre='';try{nombre=decodeURIComponent(p[6])}catch(e){}
    return{ok:true,boleto:{codigo:p[1],orden:p[2],loc:p[3],fila:p[4],asiento:p[5],nombre,canal:p[7]==='C'?'Cortesía':'Venta'}};
  }
  return{ok:false,codigo:(raw.startsWith('MSS|')?raw.split('|')[1]:raw).toUpperCase()};
}
