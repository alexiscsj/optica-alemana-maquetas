// Maniqui por tipo de rostro. Deforma la malla promedio: frente, mandibula, menton (ancho) y alto. La zona de los ojos no cambia,
// asi el marco calza igual en todos. Los valores exageran un poco para que la forma se distinga.
const M={ovalado:[1,1,1,1.02],redondo:[.94,1,1.1,.86],cuadrado:[1.07,1.13,1.45,.95],alargado:[1,1.03,1.1,1.15],corazon:[1.12,.9,.76,1],diamante:[.8,.92,.82,1.04]}
const s=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t
export const parametros=f=>M[f]||M.ovalado
export function deformar(base,out,[fr,mn,mt,al]){for(let i=0;i<base.length;i+=3){let x=base[i],y=base[i+1]
  const k=y>2.5?mix(1,fr,s(2.5,8,y)):y>-5?mix(1,mn,s(0,-5,y)):mix(mn,mt,s(-5,-8.2,y)),w=y>0?1:mix(s(1.5,5,Math.abs(x)),1,s(-5.5,-7.6,y))
  out[i]=x*(1+(k-1)*w);out[i+1]=y>4?4+(y-4)*al:y<1?1+(y-1)*al:y;out[i+2]=base[i+2]}return out}
