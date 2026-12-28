/* Katil, testere ve eller: yontulmuş modeller */
window.MODELS=(Batch,V)=>{
const{S,L,sculpt,clamp,mix,sm}=GFX,sin=Math.sin,cos=Math.cos,M=GFX.material(true,{side:2});
const put=(b,s,q=[0,0,0])=>{for(let i=0;i<s.pos.length;i+=3){b.p.push(s.pos[i]+q[0],s.pos[i+1]+q[1],s.pos[i+2]+q[2]);b.u.push(0,0)}for(const v of s.nor)b.n.push(v);for(const v of s.col)b.c.push(v);for(const v of s.lay)b.l.push(v)};
const fin=(b,p,sh=true)=>{const m=b.mesh(M);m.castShadow=sh;m.receiveShadow=sh;p.add(m);return m};
const fold=(p,f,a)=>{const w=sin(p[0]*9.1+p[1]*4.3+1)*1.9+sin(p[2]*11.7-p[1]*6.1)*1.6,m=.5+.5*sin(p[0]*6.3-p[1]*8.7+p[2]*7.9);return a*(m*(1-Math.abs(sin(p[1]*f*.31+p[0]*7+w)))**2*2.2+(1-m)*sin(p[1]*f*.23+p[2]*21-p[0]*12+w)*.8)};
const COAT=0x262b27,PANT=0x24282b,LEA=0x43291c,BOOT=0x1d1814,GLOVE=0x4a3524;

function testere(){const G=()=>new THREE.Group();
 /* testere */
 const saw=G();
 {const b=new Batch(),hull=p=>{let d=S.box(p,[0,0,0],[.095,.085,.17],.035);d=S.min(d,S.box(p,[-.02,.065,-.07],[.065,.05,.09],.03),.03);d=S.min(d,S.box(p,[.08,-.01,.1],[.03,.065,.085],.022),.012);for(let i=0;i<5;i++)d=Math.max(d,-S.box(p,[-.1,.0,-.1+i*.03],[.02,.045,.007],.004));return d};
  put(b,sculpt([-.14,-.12,-.21],[.14,.15,.21],.0095,hull,p=>p[0]>.074?[0x2a2d2c,L.metal,.2]:[0xb23c12,L.metal,.36]));
  const tube=(pts,r,c)=>{const q=new THREE.CatmullRomCurve3(pts.map(a=>V(...a)));b.geo(new THREE.TubeGeometry(q,28,r,9),c,0,0,0)};
  tube([[-.1,-.02,.08],[-.13,.1,.09],[-.06,.18,.1],[.05,.18,.1],[.12,.1,.09],[.1,-.03,.08]],.0125,0x15171a);tube([[0,.05,-.16],[0,.075,-.25],[0,.02,-.31],[0,-.06,-.28],[0,-.07,-.17]],.0165,0x15171a);tube([[-.05,.17,.15],[0,.2,.17],[.05,.17,.15]],.009,0x15171a);
  b.geo(new THREE.CylinderGeometry(.045,.045,.02,20),0x15171a,-.1,.0,.08,0,0,Math.PI/2);b.geo(new THREE.CylinderGeometry(.018,.022,.05,12),0x55524a,.05,-.06,.18,Math.PI/2);for(const z of[.06,.12])b.geo(new THREE.CylinderGeometry(.012,.012,.014,6),0x8d9590,.115,-.01,z,0,0,Math.PI/2);
  const sh=new THREE.Shape();sh.moveTo(0,-.05);sh.lineTo(.56,-.043);sh.absarc(.56,0,.043,-Math.PI/2,Math.PI/2);sh.lineTo(0,.05);const e=new THREE.ExtrudeGeometry(sh,{depth:.009,bevelEnabled:false,curveSegments:12});e.rotateY(-Math.PI/2);
  const k=b.p.length/3;b.geo(e,0x9da29f,.0245,0,.18);for(let i=k;i<b.l.length;i++)b.l[i]=L.pas+.5;fin(b,saw)}
 const teeth=G();saw.add(teeth);{const b=new Batch();for(let i=0;i<16;i++)for(const s of[-1,1]){const z=.2+i*.035,y=s*(.054-.007*i/21);b.box(.009,y-.007,z-.015,.031,y+.007,z+.015,0x4a4f4c);b.geo(new THREE.ConeGeometry(.0075,.02,4),0x8d9590,.02+(i%2?.006:-.006),y+s*.012,z,s>0?.5:Math.PI-.5)}fin(b,teeth)}
 return{saw,teeth}}

/* Oyuncunun eli */
function hand(s,flash){const g=new THREE.Group(),b=new Batch();
 const f=p=>{let d=S.min(S.ell(p,[s*.045,-.006,.004],[.0235,.041,.052]),S.cap(p,[s*.047,-.012,.03],[s*.06,-.045,.13],.028,.027),.03);
  for(let i=0;i<4;i++){const z=-.041+i*.0245,r=.0112-(i==3?.0014:0),k=i==3?.9:1,q=[[s*.046,-.026,z],[s*.02,-.049,z-.003],[-s*.021*k,-.043,z-.004],[-s*.036*k,-.012,z-.002]];for(let j=0;j<3;j++)d=S.min(d,S.cap(p,q[j],q[j+1],r-j*.0006,r-.0006-j*.0006),j?.004:.008)}
  const t=[[s*.045,.012,.03],[s*.031,.036,.006],[-s*.002,.0415,-.022]];d=S.min(d,S.cap(p,t[0],t[1],.0165,.0135),.014);return S.min(d,S.cap(p,t[1],t[2],.0132,.0108),.004)};
 put(b,sculpt([-.085,-.09,-.075],[.1,.075,.15],.0046,f,()=>[0xa8745a,L.ten]));
 const a=[s*.057,-.04,.115],e=[s*.1,-.2,.42];put(b,sculpt([Math.min(a[0],e[0])-.09,-.29,.05],[Math.max(a[0],e[0])+.09,.05,.5],.0105,p=>S.cap(p,a,e,.041,.06)-.0045*sin(p[2]*95+sin(p[0]*50)*1.2)-(p[2]<.13?.004:0),()=>[0x26364a,L.kumas]));
 if(flash){b.geo(new THREE.CylinderGeometry(.0235,.0235,.2,20),0x23282a,0,0,-.05,Math.PI/2);for(const[a,c,h,z,k]of[[.036,.0245,.05,-.172,.012],[.038,.038,.022,-.2,.03]]){const o=new THREE.Mesh(new THREE.CylinderGeometry(a,c,h,28),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k*1.05,k*1.1)}));o.rotation.x=-Math.PI/2;o.position.z=z;g.add(o)}for(let i=0;i<6;i++)b.geo(new THREE.TorusGeometry(.0238,.0016,5,18),0x15171a,0,0,.01+i*.007);b.geo(new THREE.SphereGeometry(.008,8,6),0x9c2f24,0,.024,-.09)}
 const m=fin(b,g,false);m.receiveShadow=false;return g}
return{testere,hand,M}};
