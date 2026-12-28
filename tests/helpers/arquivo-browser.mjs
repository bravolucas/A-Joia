// Hall, museus e coleção ficam no banco 'ajoia-arquivos'; o localStorage é só o formato antigo.
export const lerArquivo=(page,chave)=>page.evaluate(async k=>{
 await new Promise(r=>setTimeout(r,150));
 const db=await new Promise((ok,ruim)=>{const r=indexedDB.open('ajoia-arquivos',1);r.onupgradeneeded=()=>r.result.createObjectStore('registros');r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error);});
 const v=await new Promise((ok,ruim)=>{const r=db.transaction('registros').objectStore('registros').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ruim(r.error);});
 db.close();return v??localStorage.getItem(k);
},chave);
