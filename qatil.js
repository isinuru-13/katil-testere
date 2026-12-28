/* Katil: gerçek insan bedeni, kemik iskeleti, yürüyüş ve testereyi tutan kollar */
window.KATIL=(MD,V)=>{
const D=window.INSAN,b64=(s,T)=>{const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new T(a.buffer)},Q=()=>new THREE.Quaternion(),{clamp,mix}=GFX;
const g=new THREE.Group(),geo=new THREE.BufferGeometry(),n=D.n,p16=b64(D.p,Uint16Array),pos=new Float32Array(n*3);for(let i=0;i<n*3;i++)pos[i]=D.lo[i%3]+p16[i]/65535*D.sz[i%3];
const c8=b64(D.c,Uint8Array),col=new Float32Array(n*3),l8=b64(D.l,Uint8Array),b8=b64(D.b,Uint8Array),lay=new Float32Array(n);for(let i=0;i<n*3;i++)col[i]=(c8[i]/255)**2.2;for(let i=0;i<n;i++)lay[i]=l8[i]+b8[i]/100;
for(const[k,a]of[['position',new THREE.BufferAttribute(pos,3)],['normal',new THREE.BufferAttribute(b64(D.q,Int8Array),3,true)],['color',new THREE.BufferAttribute(col,3)],['lay',new THREE.BufferAttribute(lay,1)],['uv',new THREE.BufferAttribute(new Float32Array(n*2),2)],['skinIndex',new THREE.BufferAttribute(b64(D.si,Uint8Array),4)],['skinWeight',new THREE.BufferAttribute(b64(D.sw,Uint8Array),4,true)]])geo.setAttribute(k,a);geo.setIndex(new THREE.BufferAttribute(b64(D.i,Uint32Array),1));
const bones=[],K={},H={};D.bones.forEach((b,i)=>{const o=new THREE.Bone(),h=V(...D.head[i]);o.position.copy(h);if(D.par[i]>=0){o.position.sub(V(...D.head[D.par[i]]));bones[D.par[i]].add(o)}bones.push(o);K[b]=o;H[b]=h});
const mesh=new THREE.SkinnedMesh(geo,MD.M);mesh.add(bones[0]);g.add(mesh);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));mesh.castShadow=mesh.receiveShadow=true;mesh.boundingSphere=new THREE.Sphere(V(0,1,0),2);
const{saw,teeth}=MD.testere();const arm=new THREE.Group(),inn=new THREE.Group();const PV=V(0,1.5,0);arm.position.copy(PV).sub(H.chest);inn.position.set(0,-1.5,0);arm.add(inn);K.chest.add(arm);inn.add(saw);
/* yumuşak döngü eğrileri: gerçek yürüyüş ölçülerine göre */
const curve=k=>t=>{t-=Math.floor(t);let i=0;while(i<k.length-1&&k[i+1][0]<=t)i++;const m=k.length-1,a=k[i],b=k[i+1],w=b[0]-a[0],u=(t-a[0])/w,pr=i?k[i-1]:[k[m-1][0]-1,k[m-1][1]],nx=i+2<=m?k[i+2]:[1+k[1][0],k[1][1]],ma=(b[1]-pr[1])/(b[0]-pr[0])*w,mb=(nx[1]-a[1])/(nx[0]-a[0])*w,u2=u*u,u3=u2*u;return((2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*ma+(3*u2-2*u3)*b[1]+(u3-u2)*mb)*Math.PI/180};
const C={yh:curve([[0,31],[.1,27],[.3,7],[.5,-13],[.6,-6],[.75,20],[.87,34],[1,31]]),yk:curve([[0,5],[.12,17],[.3,7],[.45,8],[.6,38],[.72,61],[.87,27],[1,5]]),ya:curve([[0,2],[.07,-6],[.3,7],[.46,13],[.6,-18],[.75,1],[1,2]]),
 kh:curve([[0,40],[.15,25],[.35,-14],[.5,-8],[.7,38],[.85,54],[1,40]]),kk:curve([[0,20],[.12,38],[.35,20],[.5,68],[.65,98],[.85,52],[1,20]]),ka:curve([[0,4],[.15,20],[.35,-22],[.5,-12],[.75,2],[1,4]])};
const legs=[new THREE.Object3D(),new THREE.Object3D()],top=new THREE.Object3D(),head=new THREE.Object3D(),slit=new THREE.Group();
const L1=H.thighL.distanceTo(H.shinL),L2=H.shinL.distanceTo(H.footL),AN=H.footL.y,e=new THREE.Euler();
const basis=(x,nrm)=>{const X=x.clone().normalize(),Z=nrm.clone().addScaledVector(X,-nrm.dot(X)).normalize(),Y=Z.clone().cross(X);return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z))};
const A={};for(const s of'LR'){const du=H['farm'+s].clone().sub(H['uarm'+s]),df=H['hand'+s].clone().sub(H['farm'+s]),nb=du.clone().cross(df),gr=D['grip'+s],P=gr.pts.map(a=>V(...a)),ax=V(...gr.axis),fw=P[1].clone().add(P[2]).multiplyScalar(.5).sub(P[0]);A[s]={u:du.length(),f:df.length(),bu:basis(du,nb).invert(),bf:basis(df,nb).invert(),bh:basis(ax,fw).invert(),gc:V(...gr.c).sub(P[0])}}
const GR={L:{c:V(0,.182,.1),ax:V(-1,0,.1),fw:V(-.1,-.55,.8),pole:V(.75,-.55,-.35)},R:{c:V(0,.062,-.225),ax:V(0,.62,.78),fw:V(.15,-.78,.6),pole:V(-.75,-.35,-.55)}};
const q1=Q(),q2=Q(),qs=Q(),qc=Q(),gi=new THREE.Matrix4(),m4=new THREE.Matrix4();
/* Duruş: ph faz, w hız payı 0..1, r koşu payı 0..1 */
function pose(o){const{ph=0,w=0,r=0,t=0,crouch=0}=o,cy=ph/(Math.PI*2);let low=9;const sides=['L','R'];
 for(let i=0;i<2;i++){const s=sides[i],c=cy+i*.5,h=mix(C.yh(c),C.kh(c),r)*w+legs[i].rotation.x*-1+.03,k=mix(C.yk(c),C.kk(c),r)*w+.06+Math.abs(legs[i].rotation.x)*.3,a=mix(C.ya(c),C.ka(c),r)*w+.03;
  K['thigh'+s].rotation.set(-h,(i?-1:1)*.1*(1-w*.5),(i?1:-1)*-.015);K['shin'+s].rotation.set(k,0,0);const sh=-h+k;K['foot'+s].rotation.set(-sh*(1-w*.55)-a*w,0,0);const fa=sh+K['foot'+s].rotation.x,ay=-L1*Math.cos(h)-L2*Math.cos(sh);low=Math.min(low,0);
  const heel=ay-AN*Math.cos(fa)+.075*Math.sin(fa),toe=ay-AN*Math.cos(fa)-.19*Math.sin(fa),y=Math.min(heel,toe);o['y'+i]=y}
 const base=H.thighL.y,fly=r*w*.035*Math.max(0,Math.sin(cy*Math.PI*4-.9)),drop=-Math.min(o.y0,o.y1)-base;const S=Math.sin(ph),br=Math.sin(t*1.5);
 bones[0].position.set(H.hips.x+Math.cos(ph)*.022*w,H.hips.y+drop+fly,H.hips.z);K.hips.rotation.set(.03+.12*r*w,-S*0+Math.cos(ph)*.09*w,S*.035*w);
 K.spine.rotation.set(.05+.10*r*w+br*.008,-Math.cos(ph)*.06*w,-S*.025*w);K.chest.rotation.set(top.rotation.x+.02+br*.016,top.rotation.y-Math.cos(ph)*.09*w,top.rotation.z-S*.02*w);
 const tilt=K.hips.rotation.x+K.spine.rotation.x+K.chest.rotation.x;K.neck.rotation.set(-tilt*.35+.05,head.rotation.y*.35,0);K.head.rotation.set(head.rotation.x-tilt*.35+.02,head.rotation.y*.65,head.rotation.z);
 for(const s of'LR')K['clav'+s].rotation.set(0,(s=='L'?-1:1)*.16,(s=='L'?1:-1)*(.02+br*.012));
 g.updateMatrixWorld(true);gi.copy(g.matrixWorld).invert();const rel=o3=>m4.multiplyMatrices(gi,o3.matrixWorld);
 rel(saw);const sp=V(0,0,0),ss=V(1,1,1);m4.decompose(sp,qs,ss);
 for(const s of'LR'){const a=A[s],G=GR[s],cp=G.c.clone().applyQuaternion(qs).add(sp),X=G.ax.clone().applyQuaternion(qs),F=G.fw.clone().applyQuaternion(qs),qh=basis(X,F).multiply(a.bh),T=cp.sub(a.gc.clone().applyQuaternion(qh));
  const S0=V(0,0,0).setFromMatrixPosition(rel(K['uarm'+s])),d=T.clone().sub(S0),len=clamp(d.length(),.12,(a.u+a.f)*.995);d.normalize();const ca=clamp((a.u*a.u+len*len-a.f*a.f)/(2*a.u*len),-1,1),pl=G.pole.clone();pl.addScaledVector(d,-pl.dot(d)).normalize();const el=S0.clone().addScaledVector(d,a.u*ca).addScaledVector(pl,a.u*Math.sqrt(1-ca*ca)),ha=S0.clone().addScaledVector(d,len),du=el.clone().sub(S0),df=ha.sub(el),nb=du.clone().cross(df);
  const qu=basis(du,nb).multiply(a.bu),qf=basis(df,nb).multiply(a.bf);rel(K['clav'+s]).decompose(V(0,0,0),qc,ss);K['uarm'+s].quaternion.copy(qc.clone().invert().multiply(qu));
  /* bileğin dönmesini ön kola yay */
  q1.copy(qu).invert().multiply(qf);K['farm'+s].quaternion.copy(q1);K['hand'+s].quaternion.copy(q2.copy(qf).invert().multiply(qh))}}
const rest=()=>{arm.rotation.set(0,0,0);saw.position.set(-.13,1.1,.43);saw.rotation.set(-.12,.5,.05)};rest();
return{g,legs,top,head,saw,teeth,slit,arm,poseBody:pose,rest,mesh,K}};
