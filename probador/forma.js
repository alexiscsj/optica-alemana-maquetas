// Forma del rostro a partir de 468 puntos. Usa proporciones, no guarda nada.
// Alto, frente y mandibula, divididos por el ancho de pomulos. REF es lo que el detector mide sobre el rostro promedio de MediaPipe
// (la malla da 1.153, .82 y .775; el detector lee 4 a 7% mas). Falta ajustar REF y ESC con personas reales.
const REF={alto:1.195,frente:.88,mandibula:.807},ESC={alto:.06,frente:.04,mandibula:.05}
const TIPO={ovalado:[.4,0,-.2],redondo:[-1.4,0,.1],cuadrado:[-.7,.5,1.5],alargado:[1.8,0,.1],corazon:[.1,.9,-1.5],diamante:[.2,-1.5,-1]}
export function medir(p){const d=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1],p[a][2]-p[b][2]),c=d(234,454);return{alto:d(10,152)/c,frente:d(54,284)/c,mandibula:d(172,397)/c}}
export function clasificar(m){const z=['alto','frente','mandibula'].map(k=>Math.max(-3,Math.min(3,(m[k]/REF[k]-1)/ESC[k])))
  const o=Object.entries(TIPO).map(([k,t])=>[k,Math.hypot(...t.map((v,i)=>v-z[i]))]).sort((a,b)=>a[1]-b[1]);return{forma:o[0][0],segunda:o[1][1]-o[0][1]<.45?o[1][0]:'',medidas:m}}
export const mediana=l=>Object.fromEntries(Object.keys(l[0]).map(k=>[k,l.map(m=>m[k]).sort((a,b)=>a-b)[l.length>>1]]))
