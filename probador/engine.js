import {deformar,parametros} from './maniqui.js'
import {medir,clasificar,mediana} from './forma.js'
import * as THREE from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {FaceLandmarker} from '@mediapipe/tasks-vision'
// Probador virtual: rastrea el rostro en el dispositivo y dibuja el lente 3D encima. Ninguna imagen sale del equipo.
const FIT={y:2.42,z:5.72,tilt:-.095,half:7.25}   // centimetros sobre el rostro canonico de MediaPipe
const lin=h=>new THREE.Color('#'+h)
const MAT={
  foto:()=>({vertexColors:true,roughness:.2,clearcoat:1,clearcoatRoughness:.05}),   // color tomado de las fotos (herramientas/agregar-lente.mjs)
  black:()=>({color:lin('0B0C0D'),roughness:.18,clearcoat:1,clearcoatRoughness:.05}),wine:()=>({color:lin('6B0F2B'),roughness:.18,clearcoat:1,clearcoatRoughness:.05}),
  forest:()=>({color:lin('00593A'),roughness:.18,clearcoat:1,clearcoatRoughness:.05}),graph:()=>({color:lin('15181A'),roughness:.42}),
  tort:()=>({vertexColors:true,color:new THREE.Color(.62,.5,.42),roughness:.16,clearcoat:1,clearcoatRoughness:.05}),gold:()=>({color:lin('E3B463'),metalness:1,roughness:.2}),silver:()=>({color:lin('C9CDD0'),metalness:1,roughness:.22}),
  pad:()=>({color:lin('E8E4DC'),roughness:.25,transparent:true,opacity:.55}),crystal:()=>({color:lin('EFC9B8'),roughness:.08,clearcoat:1,transparent:true,opacity:.72})}
async function bytes(url,on){const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);const n=+r.headers.get('content-length')||0;if(!r.body||!on)return new Uint8Array(await r.arrayBuffer());const R=r.body.getReader(),c=[];let g=0;for(;;){const{done,value}=await R.read();if(done)break;c.push(value);g+=value.length;on(g,n)}const o=new Uint8Array(g);let p=0;for(const x of c){o.set(x,p);p+=x.length}return o}
export async function create(canvas,base){
  const url=f=>new URL(f,base).href
  const ren=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});ren.toneMapping=THREE.NeutralToneMapping;ren.setPixelRatio(1)
  const sc=new THREE.Scene(),pm=new THREE.PMREMGenerator(ren);sc.environment=pm.fromScene(new RoomEnvironment(),.03).texture;sc.environmentIntensity=.85
  const sun=new THREE.DirectionalLight(0xffffff,1.1);sun.position.set(-8,18,30);sc.add(sun)
  const cam=new THREE.PerspectiveCamera(63,1,1,400),head=new THREE.Group(),fit=new THREE.Group();sc.add(head);head.add(fit);head.matrixAutoUpdate=false
  fit.position.set(0,FIT.y,FIT.z);fit.rotation.x=FIT.tilt
  const fj=await (await fetch(url('rostro.json'))).json(),fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fj.v,3));fg.setIndex(fj.f);fg.computeVertexNormals()
  // el maniqui usa una copia deformable; el oclusor de camara y foto conserva la malla promedio
  const dg=fg.clone();let forma=parametros('ovalado').slice(),meta=forma.slice()
  function moldear(){deformar(fj.v,dg.attributes.position.array,forma);dg.attributes.position.needsUpdate=true;dg.computeVertexNormals()}
  moldear()
  // oclusor: el rostro y la cabeza tapan la varilla que queda detras
  const occ=new THREE.MeshBasicMaterial({colorWrite:false}),clay=new THREE.MeshPhysicalMaterial({color:'#8FB3A1',roughness:.7,envMapIntensity:.55,side:THREE.DoubleSide})
  const face=new THREE.Mesh(fg,occ);face.renderOrder=-2;const skull=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),occ);skull.scale.set(7.3,10,8.6);skull.position.set(0,2.4,-5.7);skull.renderOrder=-2;head.add(face,skull)
  const cache={};let cur=null,mode='',src=null,lm=null,lmMode='',raf=0,dead=false,want='',last=-1,seen=0,view={y:-.45,x:.04},drag=null,held=false,on=()=>{},tex=null,stream=null,dirty=true
  const S={p:new THREE.Vector3,q:new THREE.Quaternion,s:new THREE.Vector3,ok:false}
  async function load(id){if(cache[id])return cache[id];return cache[id]=(async()=>{const r=await fetch(url(id+'.json'));if(!r.ok)throw Error(id+' '+r.status);const b=Uint8Array.from(atob((await r.json()).datos),c=>c.charCodeAt(0)).buffer,n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,G=new THREE.Group()
    const k=FIT.half/h.w
    for(const p of h.parts){const ge=new THREE.BufferGeometry(),q=new Int16Array(b.slice(o+p.o[0],o+p.o[0]+p.v*6)),v=new Float32Array(p.v*3)
      for(let i=0;i<p.v;i++){let x=q[i*3]/32767*16*k,y=q[i*3+1]/32767*16*k,z=q[i*3+2]/32767*16*k;const t=Math.max(0,(-z-1.1)/6.6);x+=Math.sign(x)*(t>0?Math.min(t,1.3)*.95:0);v[i*3]=x;v[i*3+1]=y;v[i*3+2]=z}
      ge.setAttribute('position',new THREE.BufferAttribute(v,3));ge.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b.slice(o+p.o[1],o+p.o[1]+p.v*3)),3,true));ge.setIndex(new THREE.BufferAttribute(new Uint32Array(b.slice(o+p.o[2],o+p.o[2]+p.i*4)),1))
      if(p.c)ge.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(b.slice(o+p.o[3],o+p.o[3]+p.v*p.c)),p.c,true))
      const L=p.m[0]==='L',mir=p.m==='Lmirror',mt=new THREE.MeshPhysicalMaterial(L?{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.04,metalness:mir?.55:0,envMapIntensity:mir?1.5:p.m==='Lclear'?.35:.9,color:mir?new THREE.Color(2.4,2.4,2.4):0xffffff}:MAT[p.m]())
      if(!L){mt.transparent=true;mt.depthWrite=true;mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vZ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=position.z;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vZ;').replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat f=smoothstep(-8.3,-7.0,vZ);if(f<.01)discard;gl_FragColor.a*=f;')}}
      const ms=new THREE.Mesh(ge,mt);ms.renderOrder=L?3:p.m==='pad'?2:1;G.add(ms)}
    return G})()}
  // forma del rostro: solo cuadros de frente (giro menor a 12 grados), una vez por sesion de camara
  let muestras=[]
  const pts=(l,w,h)=>l.map(p=>[p.x*w,p.y*h,p.z*w])
  function frontal(m){const e=new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().extractRotation(new THREE.Matrix4().fromArray(m)),'YXZ');return Math.abs(e.y)<.21&&Math.abs(e.x)<.3}
  function size(w,h){const m=Math.min(1,1280/Math.max(w,h));w=Math.round(w*m);h=Math.round(h*m);if(canvas.width!==w||canvas.height!==h)ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  function pose(m,snap){const M=new THREE.Matrix4().fromArray(m),p=new THREE.Vector3,q=new THREE.Quaternion,s=new THREE.Vector3;M.decompose(p,q,s)
    if(!S.ok||snap){S.p.copy(p);S.q.copy(q);S.s.copy(s);S.ok=true}else{const d=p.distanceTo(S.p),a=q.angleTo(S.q),k=Math.min(1,.28+d*.5+a*4);S.p.lerp(p,k);S.q.slerp(q,k);S.s.lerp(s,.2)}
    head.matrix.compose(S.p,S.q,S.s);head.matrixWorldNeedsUpdate=true}
  async function tracker(rm){if(!lm){const pr=(g,n,b)=>on('load',Math.min(.98,(b+g)/13.3e6))
      const w=await bytes(url('vision_wasm_internal.wasm'),(g,n)=>pr(g,n,0));const md=await bytes(url('modelo-rostro.bin'),(g,n)=>pr(g,n,w.length))
      const opt=d=>({baseOptions:{modelAssetBuffer:md.slice(),delegate:d},runningMode:rm,numFaces:1,outputFacialTransformationMatrixes:true}),fs={wasmLoaderPath:url('vision_wasm_internal.js'),wasmBinaryPath:url('vision_wasm_internal.wasm')}
      try{lm=await FaceLandmarker.createFromOptions(fs,opt('GPU'))}catch(e){lm=await FaceLandmarker.createFromOptions(fs,opt('CPU'))}lmMode=rm}
    if(lmMode!==rm){await lm.setOptions({runningMode:rm});lmMode=rm}return lm}
  function stopCam(){stream?.getTracks().forEach(t=>t.stop());stream=null;if(src?.pause)src.pause();src=null;tex?.dispose();tex=null;sc.background=null;S.ok=false}
  function skin(m){face.material=m;face.geometry=m===occ?fg:dg;skull.visible=m===occ}
  function frame(){raf=requestAnimationFrame(frame);if(document.hidden)return
    if(mode==='cam'&&src&&src.readyState>=2&&src.currentTime!==last){last=src.currentTime;size(src.videoWidth,src.videoHeight);const r=lm.detectForVideo(src,performance.now()),m=r.facialTransformationMatrixes?.[0];if(m){pose(m.data);head.visible=true;if(muestras&&frontal(m.data)){muestras.push(medir(pts(r.faceLandmarks[0],src.videoWidth,src.videoHeight)));if(muestras.length===20){on('forma',clasificar(mediana(muestras)));muestras=null}}if(seen!==1){seen=1;on('ok')}}else{head.visible=false;S.ok=false;if(seen!==2){seen=2;on('noface')}}ren.render(sc,cam)}
    else if(mode==='doll'){const w=canvas.parentElement.clientWidth||600,h=canvas.parentElement.clientHeight||600,d=Math.min(2,devicePixelRatio);size(w*d,h*d);if(!drag&&!held&&!matchMedia('(prefers-reduced-motion:reduce)').matches)view.y=-.45*Math.cos(performance.now()/2600)
      if(forma.some((v,i)=>Math.abs(v-meta[i])>.0005)){const k=matchMedia('(prefers-reduced-motion:reduce)').matches?1:.14;forma=forma.map((v,i)=>v+(meta[i]-v)*k);moldear()}
      head.matrix.compose(new THREE.Vector3(0,1.2,-(cam.aspect<.9?62:56)),new THREE.Quaternion().setFromEuler(new THREE.Euler(view.x,view.y,0)),new THREE.Vector3(1,1,1));head.matrixWorldNeedsUpdate=true;head.visible=true;ren.render(sc,cam)}
    else if(mode==='photo'&&dirty){dirty=false;ren.render(sc,cam)}}
  canvas.addEventListener('pointerdown',e=>{if(mode==='doll'){drag=[e.clientX,e.clientY,view.y,view.x];canvas.setPointerCapture(e.pointerId)}});canvas.addEventListener('pointermove',e=>{if(drag){view.y=Math.max(-1.25,Math.min(1.25,drag[2]+(e.clientX-drag[0])/170));view.x=Math.max(-.4,Math.min(.5,drag[3]+(e.clientY-drag[1])/260))}});for(const t of['pointerup','pointercancel'])canvas.addEventListener(t,()=>{drag=null;held=mode==='doll'})
  frame()
  const api={status(f){on=f},rostro(f){meta=parametros(f).slice()},
    async model(id){want=id;const G=await load(id);if(want!==id||dead)return;if(cur)fit.remove(cur);cur=G;fit.add(G);dirty=true},
    doll(){stopCam();skin(clay);cam.fov=28;mode='doll';drag=null;held=false;view={y:-.45,x:.04};on('ok')},
    async camera(){if(!navigator.mediaDevices?.getUserMedia)throw Object.assign(Error('no'),{name:'NotFoundError'});const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});if(dead){st.getTracks().forEach(t=>t.stop());return}
      stopCam();mode='wait';stream=st;const v=document.createElement('video');v.playsInline=true;v.muted=true;v.srcObject=st;await v.play();await tracker('VIDEO');if(stream!==st)return;src=v;tex=new THREE.VideoTexture(v);tex.colorSpace=THREE.SRGBColorSpace;sc.background=tex;skin(occ);cam.fov=63;seen=0;last=-1;muestras=[];mode='cam'},
    async photo(file){const bm=await createImageBitmap(file,{imageOrientation:'from-image'});stopCam();mode='wait';const m=Math.min(1,1280/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.round(bm.width*m);c.height=Math.round(bm.height*m);c.getContext('2d').drawImage(bm,0,0,c.width,c.height)
      const l=await tracker('IMAGE');if(dead)return;const r=l.detect(c),M=r.facialTransformationMatrixes?.[0];size(c.width,c.height);tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;sc.background=tex;skin(occ);cam.fov=63;cam.updateProjectionMatrix();head.visible=!!M;if(M)pose(M.data,true);dirty=true;mode='photo';on(M?'ok':'noface');if(M)on(frontal(M.data)?'forma':'girado',clasificar(medir(pts(r.faceLandmarks[0],c.width,c.height))));return !!M},
    stop(){stopCam()},dispose(){dead=true;cancelAnimationFrame(raf);stopCam();lm?.close();ren.dispose()}}
  return api
}
