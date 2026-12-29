// Convierte las fotos de catalogo/<id>/ al formato del sitio: recorte transparente y modelo 3D. No usa IA ni internet.
//   npm run lente                 convierte solo lo nuevo o modificado
//   npm run lente -- <id> [...]   convierte esos modelos
// Tambien reconoce fotos sueltas por SKU: catalogo/_fotos/1267237-1_loquesea.jpg (1 frente, 2 angulo, 3 lado) + catalogo/lista.csv
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import * as THREE from 'three'
import {toCreasedNormals,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const RAIZ=path.resolve(import.meta.dirname,'..'),CAT=path.join(RAIZ,'catalogo'),MOD=path.join(RAIZ,'src/modelos'),VT=path.join(RAIZ,'public/vt'),VERSION=10
const FORMAS=['Rectangular','Cuadrado','Redondo','Aviador','Ojo de gato','Hexagonal','Deportivo']

// ---------- imagen ----------
async function leer(f,lado){const {data,info}=await sharp(f).rotate().flatten({background:'#fff'}).removeAlpha().toColourspace('srgb').resize({width:lado,height:lado,fit:'contain',background:'#fff',kernel:'cubic'}).raw().toBuffer({resolveWithObject:true});return{d:data,w:info.width,h:info.height}}
// distancia al blanco del fondo
const tinta=(im,i)=>255-Math.min(im.d[i*3],im.d[i*3+1],im.d[i*3+2])
function componentes(m,w,h){const id=new Int32Array(w*h),out=[null];const st=[];for(let s=0;s<w*h;s++)if(m[s]&&!id[s]){const c={n:0,sx:0,sy:0,x0:w,x1:0,y0:h,y1:0,borde:false},k=out.length;id[s]=k;st.push(s);while(st.length){const i=st.pop(),x=i%w,y=(i/w)|0;c.n++;c.sx+=x;c.sy+=y;if(x<c.x0)c.x0=x;if(x>c.x1)c.x1=x;if(y<c.y0)c.y0=y;if(y>c.y1)c.y1=y;if(!x||!y||x===w-1||y===h-1)c.borde=true
  if(x&&m[i-1]&&!id[i-1]){id[i-1]=k;st.push(i-1)}if(x<w-1&&m[i+1]&&!id[i+1]){id[i+1]=k;st.push(i+1)}if(y&&m[i-w]&&!id[i-w]){id[i-w]=k;st.push(i-w)}if(y<h-1&&m[i+w]&&!id[i+w]){id[i+w]=k;st.push(i+w)}}out.push(c)}return{id,c:out}}
function caja(a,w,h,r){const t=new Float32Array(w*h),o=new Float32Array(w*h),n=2*r+1;for(let y=0;y<h;y++){let s=0;for(let x=-r;x<w;x++){s+=x+r<w?a[y*w+x+r]:0;if(x-r-1>=0)s-=a[y*w+x-r-1];if(x>=0)t[y*w+x]=s/n}}for(let x=0;x<w;x++){let s=0;for(let y=-r;y<h;y++){s+=y+r<h?t[(y+r)*w+x]:0;if(y-r-1>=0)s-=t[(y-r-1)*w+x];if(y>=0)o[y*w+x]=s/n}}return o}
const dilatar=(m,w,h,r)=>caja(m,w,h,r).map(v=>v>1e-4?1:0),erosionar=(m,w,h,r)=>caja(m,w,h,r).map(v=>v>.9999?1:0)
// marco = componente oscuro mas grande; los logos del cristal de muestra quedan sueltos y se descartan
function solido(im,u=46){const{w,h}=im,m=new Float32Array(w*h);for(let i=0;i<w*h;i++)m[i]=tinta(im,i)>u?1:0
  const{id,c}=componentes(m,w,h);let k=1;for(let i=2;i<c.length;i++)if(c[i].n>c[k].n)k=i;if(!c[k]||c[k].n<w*h*.01)throw Error('no encuentro el marco: usa una foto con fondo blanco')
  const s=new Float32Array(w*h);for(let i=0;i<w*h;i++)s[i]=id[i]===k?1:0
  // rellena brillos encerrados, no los cristales
  const v=componentes(s.map(x=>1-x),w,h);for(let i=0;i<w*h;i++)if(!s[i]&&v.c[v.id[i]].n<w*h*.0008)s[i]=1
  return{s,b:c[k]}}
// color del marco extendido hacia afuera, para no arrastrar el blanco del fondo a los bordes
function color(im,s,r){const{w,h}=im,e=erosionar(s,w,h,2),p=caja(e,w,h,r),o=[0,1,2].map(k=>{const a=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=e[i]*im.d[i*3+k];return caja(a,w,h,r)});return i=>p[i]>1e-4?[o[0][i]/p[i],o[1][i]/p[i],o[2][i]/p[i]]:null}
async function recorte(im,s,b,W,H,ancho){const{w,h}=im,cerca=dilatar(s,w,h,3),nuc=erosionar(s,w,h,1),col=color(im,s,5),o=Buffer.alloc(w*h*4)
  for(let i=0;i<w*h;i++){if(!cerca[i])continue;if(nuc[i]){o[i*4]=im.d[i*3];o[i*4+1]=im.d[i*3+1];o[i*4+2]=im.d[i*3+2];o[i*4+3]=255;continue}
    const c=col(i);if(!c)continue;const a=Math.min(1,tinta(im,i)/Math.max(40,255-Math.min(...c)));for(let k=0;k<3;k++)o[i*4+k]=c[k];o[i*4+3]=a<.04?0:a*255}
  const bw=b.x1-b.x0+7,bh=b.y1-b.y0+7,z=Math.min(ancho/bw,(H-12)/bh),nw=Math.round(bw*z),nh=Math.round(bh*z)
  const r=await sharp(o,{raw:{width:w,height:h,channels:4}}).extract({left:Math.max(0,b.x0-3),top:Math.max(0,b.y0-3),width:Math.min(bw,w-Math.max(0,b.x0-3)),height:Math.min(bh,h-Math.max(0,b.y0-3))}).resize(nw,nh,{fit:'fill'}).png().toBuffer()
  const f=await sharp({create:{width:W,height:H,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:r,left:Math.round((W-nw)/2),top:Math.round((H-nh)/2)}]).webp({quality:86,alphaQuality:90}).toBuffer()
  return'data:image/webp;base64,'+f.toString('base64')}

// ---------- contornos ----------
function contorno(m,w,h){let s=0;while(s<w*h&&!m[s])s++;const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]],at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&m[y*w+x];let x=s%w,y=(s/w)|0,d=6;const x0=x,y0=y,p=[];for(let n=0;n<w*h;n++){p.push([x+.5,y+.5]);let k=0;for(;k<8;k++){const e=(d+6+k)%8;if(at(x+D[e][0],y+D[e][1])){x+=D[e][0];y+=D[e][1];d=e;break}}if(k===8||(x===x0&&y===y0&&n>2))break}return p}
function remuestrear(p,n){const L=[0];for(let i=1;i<=p.length;i++){const a=p[i-1],b=p[i%p.length];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}const T=L[p.length],o=[];let j=0;for(let i=0;i<n;i++){const t=T*i/n;while(L[j+1]<t)j++;const a=p[j],b=p[(j+1)%p.length],f=(t-L[j])/(L[j+1]-L[j]||1);o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}return o}
function suavizar(p,s){const n=p.length,r=Math.ceil(s*3);return p.map((_,i)=>{let x=0,y=0,k=0;for(let j=-r;j<=r;j++){const g=Math.exp(-j*j/(2*s*s)),q=p[(i+j+n)%n];x+=q[0]*g;y+=q[1]*g;k+=g}return[x/k,y/k]})}
function casco(p){p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),m=l=>{const h=[];for(const q of l){while(h.length>1&&c(h.at(-2),h.at(-1),q)<=0)h.pop();h.push(q)}h.pop();return h};return[...m(p),...m([...p].reverse())]}
const dentro=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])r=!r;return r}

// ---------- modelo 3D ----------
const CURVA=x=>-x*x/77,lineal=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
function extruir(pts,hoyos,grosor,bisel){const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));sh.holes=hoyos.map(h=>new THREE.Path(h.map(p=>new THREE.Vector2(...p))));const g=new THREE.ExtrudeGeometry(sh,{depth:grosor-2*bisel,bevelEnabled:true,bevelThickness:bisel,bevelSize:bisel,bevelOffset:-bisel,bevelSegments:4,curveSegments:1});g.translate(0,0,-(grosor-2*bisel)/2);return g}
function terminar(g,col){g.deleteAttribute('uv');const n=mergeVertices(toCreasedNormals(mergeVertices((g.deleteAttribute('normal'),g),1e-4),.75),1e-4),v=n.attributes.position,c=new Uint8Array(v.count*3);for(let i=0;i<v.count;i++){const q=col(v.getX(i),v.getY(i),v.getZ(i));for(let k=0;k<3;k++)c[i*3+k]=Math.round(lineal(q[k])*255)}return{pos:v.array,nor:n.attributes.normal.array,idx:n.index.array,c,nc:3}}
function guardar(partes,w){const cuerpo=[],H=[];let o=0;const add=b=>{const u=new Uint8Array(b.buffer,b.byteOffset,b.byteLength);cuerpo.push(u);const e=o;o+=u.length;const r=(4-o%4)%4;if(r){cuerpo.push(new Uint8Array(r));o+=r}return e}
  for(const p of partes)H.push({m:p.m,v:p.pos.length/3,i:p.idx.length,c:p.nc,o:[add(Int16Array.from(p.pos,x=>Math.max(-32767,Math.min(32767,Math.round(x/16*32767))))),add(Int8Array.from(p.nor,x=>Math.round(x*127))),add(Uint32Array.from(p.idx)),add(p.c)]})
  let h=JSON.stringify({parts:H,w:+w.toFixed(3)});while((h.length+4)%4)h+=' ';const n=Buffer.alloc(4);n.writeUInt32LE(h.length);return Buffer.concat([n,Buffer.from(h),...cuerpo])}

async function convertir(id){
  const dir=path.join(CAT,id),foto=n=>{const f=['jpg','jpeg','png','webp'].map(e=>path.join(dir,n+'.'+e)).find(f=>fs.existsSync(f));if(!f)throw Error(`falta la foto ${n}.jpg`);return f}
  const F=JSON.parse(fs.readFileSync(path.join(dir,'ficha.json'),'utf8'))
  for(const k of['nombre','tipo','descripcion','precio','forma'])if(F[k]===undefined)throw Error(`falta "${k}" en ficha.json`)
  if(!['Óptico','Sol'].includes(F.tipo))throw Error('"tipo" debe ser Óptico o Sol');if(!FORMAS.includes(F.forma))throw Error('"forma" debe ser: '+FORMAS.join(', '))
  if(!/^[a-z0-9-]+$/.test(id))throw Error('el nombre de la carpeta solo admite minúsculas, números y guiones')
  const ent=[foto('frente'),foto('angulo'),foto('lado')],h=createHash('sha1').update('v'+VERSION+fs.readFileSync(path.join(dir,'ficha.json'),'utf8'));ent.forEach(f=>h.update(fs.readFileSync(f)));const huella=h.digest('hex').slice(0,12),sal=path.join(MOD,id+'.json'),sal3=path.join(VT,id+'.json')
  if(!process.argv.slice(2).length&&fs.existsSync(sal)&&fs.existsSync(sal3)&&JSON.parse(fs.readFileSync(sal)).huella===huella)return'sin cambios'
  const N=1400,A=await leer(ent[0],N),B=await leer(ent[1],N),C=await leer(ent[2],N),a=solido(A),b=solido(B),c=solido(C)
  // cristales: huecos blancos dentro del marco, agrupados por lado. El casco convexo salta varillas y logos
  const{w,h:hh}=A,cx=(a.b.x0+a.b.x1)/2,hu=componentes(a.s.map(x=>1-x),w,hh),lado=[[],[]]
  const area=hu.c.map(q=>q&&!q.borde&&q.n>w*hh*.001),fuera=new Float32Array(w*hh);for(let i=0;i<w*hh;i++){const k=hu.id[i];if(k&&hu.c[k].borde)fuera[i]=1;else if(k&&area[k])lado[hu.c[k].sx/hu.c[k].n<cx?0:1].push([i%w+.5,((i/w)|0)+.5])}
  if(lado.some(l=>l.length<w*hh*.01))throw Error('no encuentro los dos cristales en frente.jpg: deben verse claros o transparentes, con el marco cerrado')
  // recorte frontal: refleja la mitad con menos impresos en el cristal de muestra
  const hz0=lado.map(casco),sucio=hz0.map(p=>{let n=0;for(let y=a.b.y0;y<a.b.y1;y+=2)for(let x=a.b.x0;x<a.b.x1;x+=2)if(tinta(A,y*w+x)>46&&dentro(p,x,y))n++;return n}),izq=sucio[0]<=sucio[1],E={w,h:hh,d:Buffer.from(A.d)}
  for(let y=0;y<hh;y++)for(let x=0;x<w;x++)if(izq?x>cx:x<cx){const r=Math.round(2*cx-x),i=(y*w+x)*3,j=(y*w+r)*3;for(let k=0;k<3;k++)E.d[i+k]=r>=0&&r<w?A.d[j+k]:255}
  const e=solido(E)
  // simetria: promedia el lado izquierdo con el derecho reflejado
  const hz=hz0,sil=new Float32Array(w*hh),cri=new Float32Array(w*hh);for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const i=y*w+x;sil[i]=1-fuera[i];if(x>a.b.x0&&x<a.b.x1&&y>a.b.y0&&y<a.b.y1)cri[i]=dentro(hz[0],x+.5,y+.5)||dentro(hz[1],x+.5,y+.5)?1:0}
  const sim=m=>{const o=new Float32Array(w*hh);for(let y=0;y<hh;y++)for(let x=0;x<w;x++){const r=Math.round(2*cx-x);o[y*w+x]=(m[y*w+x]+(r>=0&&r<w?m[y*w+r]:0))/2}return caja(o,w,hh,2).map(v=>v>.5?1:0)}
  const S=sim(sil),L=sim(cri),lc=componentes(L,w,hh),ks=lc.c.map((q,i)=>[q?.n||0,i]).sort((x,y)=>y[0]-x[0]).slice(0,2).map(q=>q[1]),cy=(lc.c[ks[0]].sy/lc.c[ks[0]].n+lc.c[ks[1]].sy/lc.c[ks[1]].n)/2
  const W=(F.ancho_mm||140)/20,px=(a.b.x1-a.b.x0+1)/(2*W),cm=p=>[(p[0]-cx-.5)/px,(cy-p[1])/px]
  const ext=suavizar(remuestrear(contorno(S,w,hh),420),1.6).map(cm),hoy=ks.map(k=>suavizar(remuestrear(contorno(lc.id.map(v=>v===k?1:0),w,hh),200),1.8).map(cm))
  const L2=dilatar(L,w,hh,6),colA=color(E,e.s.map((v,i)=>v&&!L2[i]?1:0),9)
    ,gris=[40,40,40],busca=(f,q,ww,hhh,x,y)=>{x=Math.max(0,Math.min(ww-1,Math.round(x)));y=Math.max(0,Math.min(hhh-1,Math.round(y)));return f(y*ww+x)||q}
  const g=extruir(ext,hoy,.42,.07),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,P.getZ(i)+CURVA(P.getX(i)))
  const partes=[{m:'foto',...terminar(g,(x,y)=>busca(colA,gris,w,hh,cx-Math.abs(x)*px,cy-y*px))}]
  // caras frontal y trasera: normal de la curva, para que el brillo no marque los triangulos
  {const q=partes[0];for(let i=0;i<q.nor.length;i+=3){const e=q.pos[i+2]-CURVA(q.pos[i]);if(Math.abs(Math.abs(e)-.21)<.004){const x=2*q.pos[i]/77,l=Math.hypot(x,1),s=Math.sign(e);q.nor[i]=s*x/l;q.nor[i+1]=0;q.nor[i+2]=s/l}}}
  // varilla: perfil superior e inferior de lado.jpg, con la patilla a la derecha
  const cw=C.w,run=[];for(let x=c.b.x0;x<=c.b.x1;x++){let y=c.b.y0;while(y<=c.b.y1&&!c.s[y*cw+x])y++;let e=y;while(e<=c.b.y1&&c.s[e*cw+x])e++;run.push([x,y,e])}
  const largo=(F.varilla_mm||145)/10,ps=(c.b.x1-c.b.x0)/largo;let ini=Math.round(run.length*.35);while(ini>0&&run[ini-1][2]-run[ini-1][1]<ps*1.05)ini--
  // La patilla se ancla a la esquina del marco (la bisagra) que se ve en frente.jpg; lado.jpg solo aporta su forma y color.
  const esq=ext.filter(p=>Math.abs(p[0])>W-.3).map(p=>p[1]),ey=(Math.max(...esq)+Math.min(...esq))/2,eh=Math.max(...esq)-Math.min(...esq)
  const n=90,est=[...Array(n+1).keys()].map(k=>run[Math.min(run.length-1,Math.round(ini+(run.length-1-ini)*k/n))]),media=(l,r)=>l.map((_,i)=>{const v=l.slice(Math.max(0,i-r),i+r+1);return v.reduce((a,b)=>a+b,0)/v.length})
  // grosor: minimo local, porque en la foto las dos patillas se superponen y sumadas parecen un escalon
  const gr=media(est.map((_,k)=>k>n-2?(est[n-2][2]-est[n-2][1])*.6:Math.min(...est.slice(Math.max(0,k-12),Math.min(k+13,Math.max(k+1,n-5))).map(r=>r[2]-r[1]))),4),bs=media(est.map(r=>r[1]),2)
  const eje=bs.map((t,k)=>t+gr[k]/2),m=Math.round(n*.55),mx=m/2,my=eje.slice(0,m+1).reduce((a,b)=>a+b,0)/(m+1);let sxy=0,sxx=0;for(let k=0;k<=m;k++){sxy+=(k-mx)*(eje[k]-my);sxx+=(k-mx)**2}const pend=sxy/sxx,base=my-pend*mx
  const PZ=k=>.5+(est[k][0]-est[0][0])/ps,suave=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
  // endereza el tramo recto (perspectiva de la foto) y conserva la curva de la oreja
  const yc=eje.map((v,k)=>ey-suave(.5,2.5,PZ(k))*(v-base-pend*k)/ps),al=gr.map((v,k)=>{const q=Math.min(v/ps,1),f=Math.min(eh*.86,Math.max(q,eh*.6));return f+(q-f)*suave(.6,2.2,PZ(k))})
  const pa=[],pb=[];for(let k=0;k<=n;k++){pa.push([PZ(k),yc[k]+al[k]/2]);pb.push([PZ(k),yc[k]-al[k]/2])}pb.reverse()
  const colC=color(C,c.s,7),XV=W-.2,GX=.28;for(const s of[-1,1]){const v=extruir([...pa,...pb],[],GX,.07),q=v.attributes.position;for(let i=0;i<q.count;i++){const z=q.getX(i),y=q.getY(i),x=q.getZ(i);q.setXYZ(i,s*(XV+x),y,-z)}
    if(s>0){const k=v.index?v.index.array:null;if(k)for(let i=0;i<k.length;i+=3)[k[i],k[i+1]]=[k[i+1],k[i]];else for(let i=0;i<q.count;i+=3)for(let e=0;e<3;e++){const o=q.array[i*3+e];q.array[i*3+e]=q.array[i*3+3+e];q.array[i*3+3+e]=o}}
    const vr={m:'foto',...terminar(v,(x,y,z)=>{const k=Math.max(0,Math.min(n,Math.round((-z-.5)*ps/(est[n][0]-est[0][0])*n)));return busca(colC,gris,cw,C.h,est[k][0],eje[k]+(yc[k]-y)/al[k]*gr[k]*.8)})};for(let i=0;i<vr.nor.length;i+=3){const e=Math.abs(vr.pos[i])-XV;if(Math.abs(Math.abs(e)-GX/2)<.004){vr.nor[i]=Math.sign(e)*s;vr.nor[i+1]=vr.nor[i+2]=0}}partes.push(vr)}
  // cristales
  const rgb=F.cristal?[1,3,5].map(k=>parseInt(F.cristal.slice(k,k+2),16)).map(v=>Math.round(lineal(v)*255)):null,RG=8;for(const q of hoy){const m=[q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length],pos=[],nor=[],idx=[],cc=[];for(let r=0;r<=RG;r++)for(let i=0;i<q.length;i++){const t=r/RG*1.012,x=m[0]+(q[i][0]-m[0])*t,y=m[1]+(q[i][1]-m[1])*t,l=Math.hypot(2*x/77,1);pos.push(x,y,CURVA(x)-.03);nor.push(2*x/77/l,0,1/l);cc.push(...(rgb||[184,232,209]),rgb?210:12);if(r<RG){const a0=r*q.length+i,a1=r*q.length+(i+1)%q.length;idx.push(a0,a0+q.length,a1,a1,a0+q.length,a1+q.length)}}partes.push({m:rgb?'Lsmoke':'Lclear',pos,nor,idx,c:Uint8Array.from(cc),nc:4})}
  const bin=guardar(partes,W);fs.mkdirSync(MOD,{recursive:true})
  fs.writeFileSync(sal3,JSON.stringify({formato:'malla 3D: cabecera JSON y vertices, en base64',datos:bin.toString('base64')}))
  fs.writeFileSync(sal,JSON.stringify({id,sku:String(F.sku||id).toUpperCase(),huella,n:F.nombre,t:F.tipo,d:F.descripcion,p:F.precio,f:F.forma,genero:F.genero,material:F.material,flex:F.bisagra_flex,maxD:F.max_dioptrias,frente:await recorte(E,e.s,e.b,560,224,480),angulo:await recorte(B,b.s,b.b,900,562,880)}))
  return`listo (${Math.round((fs.statSync(sal).size+fs.statSync(sal3).size)/1024)} KB)`}

// ---------- fotos sueltas: agrupa por SKU y arma la carpeta de cada modelo ----------
const COL=['sku','nombre','tipo','forma','precio','ancho_mm','descripcion'],VISTA={1:'frente',2:'angulo',3:'lado'},norma=s=>String(s).trim().toUpperCase().replace(/\s+/g,'')
function lista(){const f=path.join(CAT,'lista.csv');if(!fs.existsSync(f))return{};let b=fs.readFileSync(f),t=b.toString('utf8');if(t.includes('\uFFFD'))t=b.toString('latin1');const l=t.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()),s=l[0].includes(';')?';':',',c=l[0].split(s).map(x=>x.trim().toLowerCase());if(!COL.every(x=>c.includes(x)))throw Error('lista.csv debe tener las columnas '+COL.join(';'))
  return Object.fromEntries(l.slice(1).map(x=>{const v=x.split(s),o=Object.fromEntries(c.map((k,i)=>[k,(v[i]||'').trim()]));return[norma(o.sku),{sku:norma(o.sku),nombre:o.nombre,tipo:o.tipo,descripcion:o.descripcion,precio:+o.precio.replace(/\D/g,''),forma:o.forma,ancho_mm:+o.ancho_mm||140,...(o.genero&&{genero:o.genero}),...(o.material&&{material:o.material}),...(/^s[ií]?$/i.test(o.bisagra_flex||'')&&{bisagra_flex:true}),...(+o.max_dioptrias&&{max_dioptrias:+o.max_dioptrias})}]}))}
function ordenar(){const dir=path.join(CAT,'_fotos');if(!fs.existsSync(dir))return 0;const L=lista(),G={};let mal=0
  for(const f of fs.readdirSync(dir)){if(f.startsWith('.'))continue;const m=f.match(/^(.+?)-([123])(?=[_. -]).*\.(jpe?g|png|webp)$/i);if(!m){console.error(`_fotos/${f}: ERROR, el nombre debe ser SKU-1.jpg, SKU-2.jpg o SKU-3.jpg`);mal++;continue}(G[norma(m[1])]??={})[m[2]]=[f,m[3].toLowerCase()]}
  const ya={};for(const d of fs.readdirSync(CAT,{withFileTypes:true}))if(d.isDirectory()&&fs.existsSync(path.join(CAT,d.name,'ficha.json')))ya[norma(JSON.parse(fs.readFileSync(path.join(CAT,d.name,'ficha.json'),'utf8')).sku||d.name)]=d.name
  for(const[sku,v]of Object.entries(G)){const falta=[1,2,3].filter(k=>!v[k]);if(!ya[sku]&&falta.length){console.error(`SKU ${sku}: ERROR, falta la foto ${falta.map(k=>`-${k} (${VISTA[k]})`).join(', ')}`);mal++;continue}if(!ya[sku]&&!L[sku]){console.error(`SKU ${sku}: ERROR, no aparece en catalogo/lista.csv`);mal++;continue}
    const id=ya[sku]||sku.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),des=path.join(CAT,id);fs.mkdirSync(des,{recursive:true});if(!ya[sku])fs.writeFileSync(path.join(des,'ficha.json'),JSON.stringify(L[sku],null,2)+'\n')
    for(const[k,[f,e]]of Object.entries(v)){for(const x of['jpg','jpeg','png','webp'])fs.rmSync(path.join(des,VISTA[k]+'.'+x),{force:true});fs.renameSync(path.join(dir,f),path.join(des,VISTA[k]+'.'+e))}console.log(`SKU ${sku}: ${ya[sku]?'reconocido, fotos actualizadas en':'nuevo, creado en'} catalogo/${id}`)}
  return mal}
let previos=0;try{previos=ordenar()}catch(e){console.error('ERROR, '+e.message);process.exit(1)}

const pide=process.argv.slice(2),ids=pide.length?pide:fs.readdirSync(CAT,{withFileTypes:true}).filter(d=>d.isDirectory()&&!d.name.startsWith('_')).map(d=>d.name);let mal=previos
for(const id of ids)try{console.log(id+': '+await convertir(id))}catch(e){mal++;console.error(`${id}: ERROR, ${e.message}`)}
process.exitCode=mal?1:0
