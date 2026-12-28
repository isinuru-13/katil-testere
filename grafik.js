/* Grafik: malzeme dokuları, gölgeli PBR, yontulmuş modeller, görüntü efektleri */
window.GFX=(()=>{
const R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* ---------- Malzeme katmanları ---------- */
const L={siva:0,boya:1,ahsap:2,metal:3,beton:4,karo:5,kumas:6,tugla:7,cim:8,asfalt:9,tavan:10,kabuk:11,duz:12,deri:13,pas:14,ten:15,cam:16,goz:17};
const SCALE=[2.6,2.2,1.1,1.3,2.4,2.6,.4,1.7,3.2,1.8,2.4,.9,1.5,.5,.55,.16,2.2,.2],METAL=[0,0,0,.35,0,0,0,0,0,0,0,0,0,0,.75,0,0,0],BUMP=[.28,.6,.6,.3,.6,.6,.7,1.1,1.3,.9,.4,1.5,.25,.9,.8,.5,.05,.02];
const HEX={ahsap:'7b5330 8a5f38 5b3920 4b301c 5b3b22 4d321d 9b7a4d 75552f 7d5a35 6b5a3a 4b2a16 3e2514 7a4d2a 5d3920 6b4526 8f5f35 b9b19a 8c6a2c',
 metal:'4a4f4c 333836 4f6f78 2b2f2e 2b2522 55524a 59645f 6e7a78 5f7276 4a585b 8d9590 23282a 59605c 6a726d 35564a b87333 d0c9a8 d8cfa6 5d6a55 d0d0c0 55584f 8f9d96 b08a3c 3d4a48 23292a a9d6c8 111413',
 pas:'7a4030 8a4a30 56645c',kumas:'6b1f1c 8c5a2c 4a2620 5d2b22 231a16 9c2f24 e4dcc6',
 beton:'6f6c62 9a958a a8a294 7a7466 4a463d 55504a 8f8b7d 6a6a64 8c8a78 5a574e 6c6a62 4b4a46 3a3832 77736a 2b2926',
 tavan:'77776c',cim:'39482f',asfalt:'3a3d40',kabuk:'3b3026 2c3f28 35492e',cam:'1b3a55 172530 12303a'};
const MAP={};for(const k in HEX)for(const h of HEX[k].split(' '))MAP[parseInt(h,16)]=L[k];
const layer=h=>MAP[h]??L.duz;

const n=512;let texA,texN;
function field(f,oct,seed=0){const o=new Float32Array(n*n);let amp=1,tot=0;for(let k=0;k<oct;k++){const c=f<<k;if(c>n/2)break;const g=new Float32Array(c*c);for(let i=0;i<g.length;i++)g[i]=R();const s=c/n;
  for(let y=0;y<n;y++){const fy=y*s,y0=fy|0;let v=fy-y0;v=v*v*(3-2*v);const a=y0*c,b=((y0+1)%c)*c;for(let x=0;x<n;x++){const fx=x*s,x0=fx|0;let u=fx-x0;u=u*u*(3-2*u);const x1=(x0+1)%c;o[y*n+x]+=amp*((g[a+x0]*(1-u)+g[a+x1]*u)*(1-v)+(g[b+x0]*(1-u)+g[b+x1]*u)*v)}}
  tot+=amp;amp*=.55}
 for(let i=0;i<o.length;i++)o[i]/=tot;return o}
function textures(){if(texA)return;
 const A=field(3,7),B=field(5,6),C=field(24,4),D=field(96,2),W=field(7,5),cnt=18,da=new Uint8Array(n*n*4*cnt),dn=new Uint8Array(n*n*4*cnt),H=new Float32Array(n*n);
 let r,g,b,q,h;const gray=v=>{r=g=b=v},tint=(R1,G1,B1,k)=>{r=mix(r,R1,k);g=mix(g,G1,k);b=mix(b,B1,k)},at=(F,x,y)=>F[((y%n+n)%n)*n+((x%n+n)%n)];
 const crack=(x,y,w)=>1-sm(0,w,Math.abs(at(A,x,y)-.5)),rnd=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5;return s-Math.floor(s)};
 const fn=[
 (x,y,a,b1,c,d)=>{const k=crack(x,y,.006)*sm(.5,.62,b1),st=sm(.5,.72,b1);gray(.93-.2*(1-c)*.6+.05*d);tint(.66,.57,.42,st*.3);h=c*.5+d*.22-k*.9;tint(.2,.18,.15,k*.7);q=.9;},
 (x,y,a,b1,c,d)=>{const p=sm(.615,.63,b1*.7+c*.3),s=sm(.66,.7,at(W,x,y));gray(.9+.08*d);tint(.45,.42,.34,s*.3);r=mix(r,1.7,p*.55);g=mix(g,1.05,p*.5);b=mix(b,1,p*.5);h=.6+at(D,x>>1,y>>1)*.12+c*.15-p*.55;q=mix(.42+.2*c,.95,p)},
 (x,y,a,b1,c,d)=>{const wv=at(A,x>>1,y)*26,gr=.5+.5*Math.sin((y/n*30+wv*.35)*Math.PI*2/1.0*.5*2),fb=at(D,(x/10)|0,y),fb2=at(C,(x/6)|0,y),pl=y%128<2?1:0;gray(.62+.26*gr*.6+.3*fb-.12*fb2);tint(.25,.17,.1,sm(.6,.75,b1)*.45);h=fb*.45+gr*.12-pl*.9+c*.08;if(pl)gray(.3);q=.5+.3*fb},
 (x,y,a,b1,c,d)=>{const s=at(D,x,(y/14)|0)>.8?1:0,p=sm(.7,.78,b1*.75+c*.25);gray(.9+.06*c);if(s)tint(1.1,1.1,1.1,.25);tint(.42,.2,.09,p*.85);h=.5-p*.3+p*d*.5+c*.12;q=mix(.36+.2*c,.95,p)},
 (x,y,a,b1,c,d)=>{const k=crack(x,y,.005),pit=sm(.7,.78,d)*.5;gray(.72+.3*c*.8+.12*(b1-.5)*2);tint(.4,.37,.32,sm(.52,.68,b1)*.4);tint(.15,.14,.13,k*.8);h=c*.5+d*.3-k*.8-pit*.6;q=.88-.25*sm(.55,.7,b1)},
 (x,y,a,b1,c,d)=>{const t=128,i=x/t|0,j=y/t|0,u=x%t,v=y%t,e=Math.min(u,v,t-1-u,t-1-v),gr=1-sm(1,3,e),m=rnd(i,j),mar=Math.abs(at(A,x+i*90,y+j*170)-.5);gray(((i+j)%2?1.02:.46)*(.9+.14*m));tint(.55,.55,.52,(1-sm(0,.03,mar))*.35);const di=sm(.45,.7,b1);tint(.3,.26,.2,di*.42);const ch=crack(x,y,.004)*(m>.6?1:0);if(gr>.01)tint(.12,.11,.1,gr*.85);tint(.1,.1,.1,ch*.7);h=.7+(m-.5)*.1-gr*.6-ch*.4+c*.05;q=clamp(.2+.4*di+.2*c+gr*.5,0,1)},
 (x,y,a,b1,c,d)=>{const u=Math.sin(x*Math.PI/4),v=Math.sin(y*Math.PI/4),w=((x>>3)+(y>>3))%2?u*u:v*v;gray(.62+.35*w+.2*(c-.5));tint(.35,.3,.24,sm(.55,.75,b1)*.4);h=w*.4+c*.25;q=.95},
 (x,y,a,b1,c,d)=>{const j=y/43|0,off=j%2*51,i=((x+off)%n)/102|0,u=((x+off)%n)%102,v=y%43,e=Math.min(u,v,101-u,42-v)+(c-.5)*3,m=sm(2,5,e),k=rnd(i%5,j%11);gray(.72+.4*k*.8+.25*(c-.5));r*=1+.1*k;const mr=1-m;tint(.75,.8,.8,mr*.8);tint(.25,.24,.22,sm(.5,.7,b1)*.45);h=m*.6+c*.25*m+d*.12;q=.92},
 (x,y,a,b1,c,d)=>{gray(.5+.7*c*.8+.3*d);tint(.8,.6,.4,sm(.55,.68,b1)*.5);h=c*.6+d*.5;q=.97},
 (x,y,a,b1,c,d)=>{const k=crack(x,y,.005);gray(.7+.5*d*.7);tint(.2,.2,.2,k*.8);h=d*.7+c*.2-k*.6;q=.92-.45*sm(.56,.68,b1)},
 (x,y,a,b1,c,d)=>{const t=128,u=x%t,v=y%t,e=Math.min(u,v,t-1-u,t-1-v),fr=1-sm(4,6,e),hole=sm(.72,.8,d);const st=sm(.72,.9,b1);gray(.95-.3*hole*(1-fr));tint(.55,.42,.26,st*.5);tint(1,1,1,fr*.5);h=.4-hole*.5*(1-fr)+fr*.4;q=.95},
 (x,y,a,b1,c,d)=>{const f=at(C,x,(y/5)|0),e=Math.abs(at(W,x,(y/3)|0)-.5)*4;gray(.5+.6*f);h=f*.6+e*.5+d*.1;q=.97},
 (x,y,a,b1,c,d)=>{gray(.95+.08*(c-.5));tint(.5,.46,.4,sm(.55,.75,b1)*.25);h=c*.3+d*.05;q=.5+.25*c},
 (x,y,a,b1,c,d)=>{const e=Math.abs(c-.5)*4;gray(.7+.35*at(W,x,y));tint(.3,.24,.18,sm(.5,.7,b1)*.5);h=.5*Math.min(1,e*1.4)+d*.2;q=.45+.3*b1},
 (x,y,a,b1,c,d)=>{const p=sm(.5,.78,b1*.6+c*.4),s=at(D,x,(y/20)|0)>.78?.25:0;gray(.85+s+.1*c);tint(.36,.16,.07,p*.85);h=.5-p*.2+p*d*.5+c*.2;q=mix(.3+.25*c,.95,p)},
 (x,y,a,b1,c,d)=>{gray(.92+.12*(c-.5));r*=1.03+.12*(b1-.5);h=d*.25+Math.abs(c-.5)*.8;q=.5+.12*c},
 (x,y,a,b1,c,d)=>{const s=sm(.5,.75,b1);gray(1-.4*s);h=.5;q=.05+.5*s},
 ()=>{gray(1);h=.5;q=.07}];
 for(let l=0;l<cnt;l++){const o=l*n*n*4;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;fn[l](x,y,A[i],sm(.2,.8,B[i]),sm(.15,.85,C[i]),D[i]);H[i]=h;const p=o+i*4;da[p]=clamp(r*200,0,255);da[p+1]=clamp(g*200,0,255);da[p+2]=clamp(b*200,0,255);da[p+3]=clamp(q*255,0,255)}
  const S=5*BUMP[l];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,p=o+i*4,dx=(H[y*n+(x+n-1)%n]-H[y*n+(x+1)%n])*S,dy=(H[((y+n-1)%n)*n+x]-H[((y+1)%n)*n+x])*S,m=1/Math.hypot(dx,dy,1);dn[p]=(dx*m*.5+.5)*255;dn[p+1]=(dy*m*.5+.5)*255;dn[p+2]=clamp(H[i],0,1)*255;dn[p+3]=255}}
 const mk=d=>{const t=new THREE.DataArrayTexture(d,n,n,cnt);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};texA=mk(da);texN=mk(dn)}

const fl=a=>'float['+a.length+']('+a.map(v=>v.toFixed(3)).join(',')+')';
const mats=[];
function material(tri,extra={}){textures();const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:.55,...extra});if(tri)m.defines={...m.defines,TRI:1};mats.push(m);
 m.onBeforeCompile=s=>{s.uniforms.tA={value:texA};s.uniforms.tN={value:texN};
  s.vertexShader='attribute float lay;varying vec2 vU;flat varying float vL;varying vec3 vO;varying vec3 vON;varying vec3 vSN;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvU=uv;vL=lay;vO=position;vON=normal;').replace('#include <defaultnormal_vertex>','vSN=objectNormal;\n#include <defaultnormal_vertex>');
  s.fragmentShader=`uniform highp sampler2DArray tA;uniform highp sampler2DArray tN;varying vec2 vU;flat varying float vL;varying vec3 vO;varying vec3 vON;varying vec3 vSN;
#ifdef TRI
uniform mat3 normalMatrix;
#endif
const float SC[18]=${fl(SCALE)};const float ME[18]=${fl(METAL)};
`+s.fragmentShader
  .replace('#include <map_fragment>',`int li=int(floor(vL+.001));float fli=float(li),blood=fract(vL+.001),sc=1./SC[li];vec4 ta;vec3 tn;
#ifdef TRI
vec3 bw=pow(abs(normalize(vON)),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 pp=vO*sc;
ta=texture(tA,vec3(pp.zy,fli))*bw.x+texture(tA,vec3(pp.xz,fli))*bw.y+texture(tA,vec3(pp.xy,fli))*bw.z;
float bn=texture(tA,vec3(vO.xy*.7+vO.z*.3,4.)).g*.6+texture(tA,vec3(vO.xy*2.3,8.)).g*.4;blood=blood>.02?smoothstep(.78-blood*.62,.84-blood*.62,1.-bn):0.;
#else
blood=0.;ta=texture(tA,vec3(vU*sc,fli));float mac=texture(tA,vec3(vU*.071+.3,4.)).g;ta.rgb*=mix(1.,mac*1.6,.45);
if(li<2){float fy=mod(vO.y+3.4,3.4);ta.rgb*=mix(.5,1.,smoothstep(0.,.4,fy))*mix(1.,.62,smoothstep(2.6,3.25,fy));}
#endif
ta.rgb*=255./200.;diffuseColor.rgb*=pow(ta.rgb,vec3(1.8));`)
  .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.003,.002),blood*.93);')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(ta.a,.05,1.),.22,blood);')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=ME[li]*(1.-blood)*(1.-smoothstep(.7,.9,ta.a));')
  .replace('#include <normal_fragment_maps>',`
#ifndef DUSUK
#ifdef TRI
vec2 nx=texture(tN,vec3(pp.zy,fli)).xy*2.-1.,ny=texture(tN,vec3(pp.xz,fli)).xy*2.-1.,nz=texture(tN,vec3(pp.xy,fli)).xy*2.-1.;
vec3 n0=normalize(vON),n1=normalize(vSN),dd=vec3(0.,nx.y,nx.x)*bw.x+vec3(ny.x,0.,ny.y)*bw.y+vec3(nz.x,nz.y,0.)*bw.z;float cd=max(dot(n0,n1),-.98);dd=dd-(n0+n1)*(dot(dd,n0+n1)/(1.+cd))+2.*dot(dd,n0)*n1;vec3 np=normalize(normalMatrix*n1+normalMatrix*dd);normal=dot(np,normal)<-.2?-np:np;
#else
vec2 nm=texture(tN,vec3(vU*sc,fli)).xy*2.-1.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);
vec3 e1=cross(q1,normal),e0=cross(normal,q0),tT=e1*s0.x+e0*s1.x,tB=e1*s0.y+e0*s1.y;float dt=max(dot(tT,tT),dot(tB,tB)),isc=dt==0.?0.:inversesqrt(dt);
normal=normalize((tT*nm.x+tB*nm.y)*isc+normal*sqrt(max(.05,1.-dot(nm,nm))));
#endif
#endif`)
  .replace('#include <emissivemap_fragment>','if(li==16)totalEmissiveRadiance+=vec3(.006,.011,.019)*(.35+ta.g);')};
 return m}
/* Yontma: yumuşak birleşen hacimlerden pürüzsüz model */
const S={cap:(p,a,b,r0,r1)=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=p[0]-a[0],v=p[1]-a[1],w=p[2]-a[2],k=clamp((u*x+v*y+w*z)/(x*x+y*y+z*z),0,1);return Math.hypot(u-x*k,v-y*k,w-z*k)-mix(r0,r1,k)},
 ell:(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.hypot(x,y,z),g=Math.hypot(x/r[0],y/r[1],z/r[2]);return g<1e-6?-Math.min(...r):k*(k-1)/g},
 box:(p,c,b,r)=>{const x=Math.abs(p[0]-c[0])-b[0]+r,y=Math.abs(p[1]-c[1])-b[1]+r,z=Math.abs(p[2]-c[2])-b[2]+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r},
 min:(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},max:(a,b,k)=>-S.min(-a,-b,k)};
function sculpt(lo,hi,h,f,paint){const N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[X,Y,Z]=N,v=new Float32Array(X*Y*Z),id=(x,y,z)=>x+X*(y+Y*z);
 for(let z=0;z<Z;z++)for(let y=0;y<Y;y++)for(let x=0;x<X;x++)v[id(x,y,z)]=f([lo[0]+x*h,lo[1]+y*h,lo[2]+z*h]);
 const vi=new Int32Array(X*Y*Z).fill(-1),P=[],NN=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){const c=[];let m=0;for(let i=0;i<8;i++){const q=v[id(x+(i&1),y+(i>>1&1),z+(i>>2))];c.push(q);if(q<0)m|=1<<i}if(!m||m==255)continue;let a=0,b=0,d=0,k=0;for(const[i,j]of E){if((c[i]<0)==(c[j]<0))continue;const t=c[i]/(c[i]-c[j]);a+=mix(i&1,j&1,t);b+=mix(i>>1&1,j>>1&1,t);d+=mix(i>>2,j>>2,t);k++}
  const p=[lo[0]+(x+a/k)*h,lo[1]+(y+b/k)*h,lo[2]+(z+d/k)*h],e=h*.6,g=[0,1,2].map(i=>{const p1=[...p],p2=[...p];p1[i]+=e;p2[i]-=e;return f(p1)-f(p2)}),l=Math.hypot(...g)||1;vi[id(x,y,z)]=P.length;P.push(p);NN.push(g.map(q=>q/l))}
 const pos=[],nor=[],col=[],lay=[],C=new THREE.Color(),tri=(a,b,c)=>{const m=[0,1,2].map(i=>(P[a][i]+P[b][i]+P[c][i])/3),[hex,la,bl=0]=paint(m);C.set(hex);for(const q of[a,b,c]){pos.push(...P[q]);nor.push(...NN[q]);col.push(C.r,C.g,C.b);lay.push(la+Math.min(.9,bl))}};
 const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?(tri(a,b,c),tri(a,c,d)):(tri(a,c,b),tri(a,d,c))};
 for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){const s=v[id(x,y,z)]<0,g=(a,b,c)=>vi[id(x-a,y-b,z-c)];
  if(s!=v[id(x+1,y,z)]<0)quad(g(0,1,1),g(0,0,1),g(0,0,0),g(0,1,0),s);if(s!=v[id(x,y+1,z)]<0)quad(g(1,0,1),g(1,0,0),g(0,0,0),g(0,0,1),s);if(s!=v[id(x,y,z+1)]<0)quad(g(1,1,0),g(0,1,0),g(0,0,0),g(1,0,0),s)}
 return{pos,nor,col,lay}}

/* ---------- Görüntü sonrası: çevre karartması, parlama, film ---------- */
function post(renderer){
 const full=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc=new THREE.Scene();full.frustumCulled=false;sc.add(full);
 const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,u)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;\n'+fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false});
 const ln='uniform sampler2D tD;uniform vec4 pj;float lin(vec2 u){float z=texture2D(tD,u).x*2.-1.;return 2.*pj.z*pj.w/(pj.w+pj.z-z*(pj.w-pj.z));}\n';
 const ao=mk(ln+`uniform vec2 px;vec3 P(vec2 u){float z=lin(u);return vec3((u*2.-1.)*pj.xy*z,-z);}
void main(){vec3 p=P(v);if(-p.z>40.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,d=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float rot=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.,rad=.55;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,g=rot+float(i)*2.4;vec2 s=vec2(cos(g),sin(g))*k*rad*.5/(pj.xy*max(-p.z,.4));vec3 q=P(v+s)-p;float l=length(q);o+=max(0.,dot(n,q)/(l+1e-4)-.12)*smoothstep(rad*1.6,0.,l);}
gl_FragColor=vec4(clamp(1.-o/12.*2.4,0.,1.),0.,0.,1.);}`,{tD:null,pj:new THREE.Vector4(),px:new THREE.Vector2()});
 const br=mk('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;c+=min(texture2D(t,v+o*px).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.7,2.,l),1.);}',{t:null,px:new THREE.Vector2()});
 const bl=mk('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*.2;float w[5]=float[5](.16,.12,.07,.035,.015);for(int i=0;i<5;i++){vec2 o=px*(float(i)*1.6+1.2);c+=(texture2D(t,v+o).rgb+texture2D(t,v-o).rgb)*w[i];}gl_FragColor=vec4(c,1.);}',{t:null,px:new THREE.Vector2()});
 const co=mk(ln+`uniform sampler2D tC,tO,tB,tB2;uniform vec2 px,apx;uniform float time,useAO,beam,asp,bri;
float A(){if(useAO<.5)return 1.;float d=lin(v),s=0.,w=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 u=v+(vec2(x,y)-.5)*apx;float k=1./(1.+abs(lin(u)-d)*14.);s+=texture2D(tO,u).r*k;w+=k;}return s/w;}
void main(){vec2 q=v-.5;float r2=dot(q,q);vec2 ca=q*r2*.006;vec3 c=vec3(texture2D(tC,v+ca).r,texture2D(tC,v).g,texture2D(tC,v-ca).b);float a=A();c*=mix(a,1.,clamp(dot(c,vec3(.3))*.25,0.,.4));
float d=lin(v);c+=vec3(1.,.9,.72)*beam*exp(-dot(q*vec2(asp,1.),q*vec2(asp,1.))*9.)*(1.-exp(-d*.12));
c+=texture2D(tB,v).rgb*.22+texture2D(tB2,v).rgb*.2;c*=(1.-r2*.95)*bri;
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
float g=fract(sin(dot(gl_FragCoord.xy+fract(time)*vec2(311.,173.),vec2(12.9898,78.233)))*43758.5453);gl_FragColor.rgb+=(g-.5)*.032;}`,{tD:null,pj:new THREE.Vector4(),tC:null,tO:null,tB:null,tB2:null,px:new THREE.Vector2(),apx:new THREE.Vector2(),time:0,useAO:1,beam:0,asp:1,bri:1});
 let T=null,w=0,h=0;const RT=(a,b,o={})=>new THREE.WebGLRenderTarget(Math.max(1,a|0),Math.max(1,b|0),{type:THREE.HalfFloatType,depthBuffer:false,...o});
 const free=()=>{if(T){for(const k in T)T[k].dispose();T.m.depthTexture?.dispose();T=null}};
 function setup(W,H,msaa){free();w=W;h=H;const dt=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);T={m:RT(W,H,{depthBuffer:true,samples:msaa,depthTexture:dt}),o:RT(W/2,H/2,{type:THREE.UnsignedByteType}),a:RT(W/4,H/4),b:RT(W/4,H/4),c:RT(W/12,H/12),d:RT(W/12,H/12)}}
 const go=(m,t)=>{full.material=m;renderer.setRenderTarget(t);renderer.render(sc,oc)};
 return{setup,free,render(scene,cam,o){if(!T)return;const U=(m,k,x)=>m.uniforms[k].value=x;renderer.setRenderTarget(T.m);renderer.render(scene,cam);
  const ty=Math.tan(cam.fov*Math.PI/360),pj=[ty*cam.aspect,ty,cam.near,cam.far],sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  if(o.ao){U(ao,'tD',T.m.depthTexture);ao.uniforms.pj.value.set(...pj);ao.uniforms.px.value.set(1/w,1/h);go(ao,T.o)}
  const blur=(s,a,b,x,y)=>{U(bl,'t',s);bl.uniforms.px.value.set(1/x,0);go(bl,a);U(bl,'t',a.texture);bl.uniforms.px.value.set(0,1/y);go(bl,b)};
  U(br,'t',T.m.texture);br.uniforms.px.value.set(1/w,1/h);go(br,T.a);const s=T.a;blur(s.texture,T.b,T.a,w/4,h/4);blur(T.a.texture,T.c,T.d,w/12,h/12);
  for(const[k,x]of Object.entries({tD:T.m.depthTexture,tC:T.m.texture,tO:T.o.texture,tB:T.a.texture,tB2:T.d.texture,time:o.time%10,useAO:o.ao?1:0,beam:o.beam,asp:cam.aspect,bri:o.bri}))U(co,k,x);co.uniforms.pj.value.set(...pj);co.uniforms.apx.value.set(2/w,2/h);go(co,null);renderer.shadowMap.autoUpdate=sh}}}

/* Yansıma ortamı */
function env(renderer){const s=new THREE.Scene(),m=(c,k)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:2}),b=(a,c,k,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...a),m(c,k));o.position.set(x,y,z);s.add(o)};b([20,8,20],0x223038,.35,0,1,0);b([.1,2,3],0x5f88b8,2.2,-9,1,0);b([3,2,.1],0x5f88b8,2,3,1,-9);b([4,.1,.6],0xfff0d0,1.4,0,4.6,3);const p=new THREE.PMREMGenerator(renderer),t=p.fromScene(s,.03).texture;p.dispose();return t}

/* Gökyüzü ve toz */
function sky(){const m=new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{t:{value:0},md:{value:new THREE.Vector3(46,80,155).normalize()}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform float t;uniform vec3 md;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(d);float y=max(n.y,0.),g=max(dot(n,md),0.);vec3 c=mix(vec3(.030,.042,.058),vec3(.004,.008,.018),pow(y,.45));vec2 p=n.xz/(y+.12)*1.3+t*.006;float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*ns(p);p=p*2.1+3.7;a*=.5;}float cl=smoothstep(.46,.8,f)*smoothstep(0.,.12,n.y);
c+=vec3(.42,.5,.6)*(pow(g,60.)*.25+pow(g,900.)*.5);c=mix(c,vec3(.02,.027,.036)+vec3(.35,.4,.46)*pow(g,14.)*.45*(1.-cl*.6),cl*.85);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const o=new THREE.Mesh(new THREE.SphereGeometry(235,32,20),m);o.renderOrder=-5;o.frustumCulled=false;return o}
function dust(k=420){const p=[];for(let i=0;i<k*3;i++)p.push(R()*7);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},c:{value:new THREE.Vector3()},f:{value:new THREE.Vector3()},k:{value:0},s:{value:600}},
 vertexShader:'uniform float t,k,s;uniform vec3 c,f;varying float a;void main(){vec3 q=position+vec3(sin(t*.3+position.y*9.)*.25+t*.03,-t*.035,cos(t*.23+position.x*7.)*.25);q=mod(q-c,7.)-3.5;float l=length(q);a=k*smoothstep(.86,.97,dot(q/l,f))*smoothstep(3.5,1.8,l)*smoothstep(.35,.8,l);vec4 m=viewMatrix*vec4(q+c,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(.0075*(.5+fract(position.x*13.))*s/-m.z,1.,7.);}',
 fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.92,.78)*a*smoothstep(1.,.1,d)*.5,1.);}'});const o=new THREE.Points(g,m);o.frustumCulled=false;return o}
return{L,layer,material,mats,sculpt,S,post,env,sky,dust,clamp,mix,sm}})();
