// サウジアラビア館の前庭、東端の棟（31-3）の足元。低い台形の植え床と、棟の東の壁の奥まった開口。
// 形は協会の360度実写（リング内側30番と31番の朝）を元の細かさで見て決めた。植え床の外形と高さ0.68mは元の3Dのまま。
// 植え床の側面は目地のない荒い叩き仕上げ、天端は幅約0.36mの平らな縁、内側は淡い砂利。
// D04で植えた竜舌蘭と蘇鉄は、隣の床（X-73 Z-286）の写真を読み違えた物だった。正しい床へ移した（ext-d-saudi-court.js）。
import * as T from './lib/three.module.min.js'
const bed=[[-78.94,-282.55],[-76.89,-276.30],[-76.97,-276.12],[-78.78,-276.95],[-78.70,-277.13],[-80.31,-279.35],[-80.43,-281.67]],top=.683
const rand=n=>()=>{n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return((n^n>>>14)>>>0)/4294967296}
// 縁の幅だけ内側へ寄せた外周。細い突き出し（棟の角の短い2辺）は先に除く。
export function innerBed(w=.36){
 const R=[bed[0],bed[1],bed[4],bed[5],bed[6]],n=R.length,c=R.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0])
 const L=R.map((p,i)=>{const q=R[(i+1)%n],d=Math.hypot(q[0]-p[0],q[1]-p[1]);let x=(q[1]-p[1])/d,z=-(q[0]-p[0])/d;if((c[0]-p[0])*x+(c[1]-p[1])*z<0){x=-x;z=-z}return [x,z,x*p[0]+z*p[1]+w]})
 return L.map((b,i)=>{const a=L[(i+n-1)%n],D=a[0]*b[1]-a[1]*b[0];return [(a[2]*b[1]-a[1]*b[2])/D,(a[0]*b[2]-a[2]*b[0])/D]})
}
function store(){
 const P=[],C=[]
 return {P,C,tri(a,b,c,A,B=A,D=A){P.push(...a,...b,...c);C.push(...A,...B,...D)},
  quad(a,b,c,d,A,B){this.tri(a,b,c,A,A,B);this.tri(a,c,d,A,B,B)},
  geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();return g}}
}
const mul=(c,k)=>c.map(v=>v*k)
// 竜舌蘭。厚い葉が根元から放射に立ち、中ほどが最も広く、先は尖る。断面は浅い谷形。
function agave(k,x,y,z,size,count,seed,steps){
 const r=rand(seed),body=[.255,.350,.265],rim=[.47,.52,.36]
 for(let i=0;i<count;i++){
  const a=i*2.39996+r()*.25,t=i/count,up=1.32-1.05*t+.12*(r()-.5),len=size*(.78+.3*r()),c=Math.cos(a),s=Math.sin(a),bend=.35+.55*r()*t,tone=.82+.3*r();let last
  for(let j=0;j<=steps;j++){
   const q=j/steps,e=up-bend*q*q,rad=.03+len*q*Math.cos(e),h=len*q*Math.sin(Math.max(e,-.05))+.02,w=size*.105*(q<.45?.62+.38*Math.sin(q/.45*1.5708):Math.pow(Math.max(0,1-(q-.45)/.55),.72)),dip=w*.42
   const p=(side,lift)=>[x+c*rad-s*w*side-c*Math.sin(e)*lift,y+h+Math.cos(e)*lift,z+s*rad+c*w*side-s*Math.sin(e)*lift]
   const now=[p(-1,dip),p(-.8,dip*.62),p(0,0),p(.8,dip*.62),p(1,dip)]
   if(last)for(let m=0;m<4;m++){const edge=m===0||m===3,f=tone*(.62+.38*q);k.quad(last[m],last[m+1],now[m+1],now[m],mul(edge?rim:body,f),mul(edge?rim:body,Math.min(1.15,f+.08)))}
   last=now
  }
 }
}
// 蘇鉄。少し傾いた太い幹に葉の跡の段があり、頂から羽のような葉が弓なりに広がる。
function cycad(k,x,y,z,seed,fronds,leaflets){
 const r=rand(seed),rings=16,sides=14,bark=[.205,.165,.130],H=.88,lean=[.17,-.10],at=(j,i)=>{const h=j/rings,a=(i+(j%2)*.5)/sides*6.28318,R=(.135+.035*Math.exp(-h*7))*(1+(j%2?.13:-.05));return [x+lean[0]*h*h+R*Math.cos(a),y-.03+H*h,z+lean[1]*h*h+R*Math.sin(a)]}
 for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){const f=(j%2?.72:1.12)*(.85+.3*r());k.quad(at(j,i),at(j+1,i),at(j+1,i+1),at(j,i+1),mul(bark,f),mul(bark,f*1.05))}
 const X=x+lean[0],Y=y+H-.03,Z=z+lean[1],green=[.17,.29,.09],gold=[.42,.40,.12]
 for(let i=0;i<fronds;i++){
  const a=i*2.39996,t=i/fronds,up=1.15-1.12*t,len=.72+.26*r(),c=Math.cos(a),s=Math.sin(a),curve=.7+.35*r(),pt=q=>{const e=up-curve*q*.62;return [X+c*(.05+len*q*Math.cos(e)),Y+len*q*Math.sin(e),Z+s*(.05+len*q*Math.cos(e))]},tone=(t>.72?.55:0)+.12*r()
  for(let j=0;j<6;j++){const p=pt(j/6),q=pt((j+1)/6),w=.008*(1-j/8);k.quad([p[0]-s*w,p[1],p[2]+c*w],[p[0]+s*w,p[1],p[2]-c*w],[q[0]+s*w,q[1],q[2]-c*w],[q[0]-s*w,q[1],q[2]+c*w],mul(gold,.8),mul(gold,.9))}
  for(let j=0;j<leaflets;j++){
   const q=.10+.88*j/leaflets,p=pt(q),n=pt(q+.02),dx=n[0]-p[0],dy=n[1]-p[1],dz=n[2]-p[2],d=Math.hypot(dx,dy,dz),l=(.17*Math.sin(Math.min(1,q*2.6+.2)*1.5708)*(1-.72*Math.max(0,q-.55)/.45))
   const col=green.map((v,m)=>(v*(1-tone)+gold[m]*tone)*(.82+.32*r())),w=.0065*24/leaflets
   for(const side of[-1,1]){const e=[p[0]+side*-s*l+dx/d*l*.62,p[1]+l*.34+dy/d*l*.4,p[2]+side*c*l+dz/d*l*.62];k.tri([p[0]-dx/d*w,p[1]-dy/d*w,p[2]-dz/d*w],[p[0]+dx/d*w,p[1]+dy/d*w,p[2]+dz/d*w],e,mul(col,.8),mul(col,.8),mul(col,1.12))}
  }
 }
}
// 細い葉の低い丸い株と、小さい葉が重なる低木。
function mound(k,x,y,z,R,H,count,seed,tones,leaf){
 const r=rand(seed)
 for(let i=0;i<count;i++){
  const u=1-Math.pow(r(),1.25),a=r()*6.28318,h=Math.sqrt(1-u*u),q=.80+.26*r(),n=[Math.cos(a)*h,u,Math.sin(a)*h],b=[x+n[0]*R*q,y+n[1]*H*q,z+n[2]*R*q],c=mul(tones[Math.floor(r()*tones.length)],(.52+.55*u)*(.8+.35*r())*(.55+.5*q))
  const t=r()*6.28318,d=new T.Vector3(...n),e=new T.Vector3(Math.cos(t),.35,Math.sin(t)).cross(d).normalize(),f=e.clone().cross(d).multiplyScalar(.7).add(d).normalize(),l=leaf*(.7+.6*r()),w=l*.27
  const A=[b[0]-e.x*w+f.x*l*.45,b[1]-e.y*w+f.y*l*.45,b[2]-e.z*w+f.z*l*.45],B=[b[0]+e.x*w+f.x*l*.45,b[1]+e.y*w+f.y*l*.45,b[2]+e.z*w+f.z*l*.45],D=[b[0]+f.x*l,b[1]+f.y*l,b[2]+f.z*l]
  k.tri(b,B,A,mul(c,.8),c);k.tri(A,B,D,c,c,mul(c,1.12))
 }
}
// 低木の株立ち。細い幹が数本まっすぐ立ち、上へ行くほど小さな葉が付く。
function clump(k,x,y,z,R,H,stems,count,seed,tones,leaf){
 const r=rand(seed),bark=[.40,.35,.28],S=[]
 for(let i=0;i<stems;i++){
  const a=i*2.39996+r(),h=H*(.78+.22*r()),b=.03+.05*r(),t=R*(.35+.5*r()),P=q=>[x+Math.cos(a)*(b+t*q*q),y+h*q,z+Math.sin(a)*(b+t*q*q)];S.push(P)
  for(let j=0;j<5;j++){const p=P(j/5),q=P((j+1)/5),w=.013*(1-j/6);for(let m=0;m<4;m++){const e=m*1.5708,f=e+1.5708,d=(o,u)=>[o[0]+Math.cos(u)*w,o[1],o[2]+Math.sin(u)*w],c=mul(bark,.75+.2*(m%2));k.quad(d(p,e),d(q,e),d(q,f),d(p,f),c,c)}}
 }
 for(let i=0;i<count;i++){
  const q=.28+.72*Math.sqrt(r()),p=S[i%stems](q),a=r()*6.28318,d=(.06+.2*r())*(R/.45)*(1.25-.6*q),b=[p[0]+Math.cos(a)*d,p[1]+.1*(r()-.4),p[2]+Math.sin(a)*d],u=a+(r()-.5)*1.6,l=leaf*(.7+.6*r()),w=l*.26,lift=l*(.1+.5*r()),c=mul(tones[Math.floor(r()*tones.length)],.72+.45*r())
  const t=[b[0]+Math.cos(u)*l,b[1]+lift,b[2]+Math.sin(u)*l],m=[b[0]+Math.cos(u)*l*.5,b[1]+lift*.6,b[2]+Math.sin(u)*l*.5],A=[m[0]-Math.sin(u)*w,m[1],m[2]+Math.cos(u)*w],B=[m[0]+Math.sin(u)*w,m[1],m[2]-Math.cos(u)*w]
  k.tri(b,B,A,mul(c,.85),c);k.tri(A,B,t,c,c,mul(c,1.1))
 }
}
// 細い葉が球のように開く株（ユッカ）。短い幹の頂から出る。
function yucca(k,x,y,z,size,trunk,count,seed){
 const r=rand(seed),body=[.27,.36,.23],bark=[.50,.45,.37]
 if(trunk>.02)for(let m=0;m<7;m++){const e=m/7*6.28318,f=(m+1)/7*6.28318,R=.055,d=(h,u)=>[x+Math.cos(u)*R,y+h,z+Math.sin(u)*R],c=mul(bark,.8+.3*r());k.quad(d(-.02,e),d(trunk,e),d(trunk,f),d(-.02,f),c,mul(c,.8))}
 for(let i=0;i<count;i++){
  const a=i*2.39996,up=1.45-1.75*i/count,l=size*(.8+.3*r()),c=Math.cos(a),s=Math.sin(a),e=Math.cos(up),h=Math.sin(up),w=size*.035,t=mul(body,.75+.4*r()),b=[x+c*.03,y+trunk,z+s*.03],m=[x+c*(.03+l*.45*e),y+trunk+l*.45*h,z+s*(.03+l*.45*e)],q=[x+c*(.03+l*e),y+trunk+l*h-.06*size,z+s*(.03+l*e)],A=[m[0]-s*w,m[1],m[2]+c*w],B=[m[0]+s*w,m[1],m[2]-c*w]
  k.tri(b,B,A,mul(t,.7),t);k.tri(A,B,q,t,t,mul(t,1.15))
 }
}
export {agave,cycad,mound,clump,yucca,store,mul}
// 31-3の床。撮影位置を解き直して読んだ物だけ（リング内側30番の方位210〜213度、31番の134度）: 株立ち2本、灰みの暗い低木、手前の小さい株。
function planting(l){
 const k=store(),y=top+.012,n=l?.3:1,g=l?2:1,pale=[[.33,.43,.20],[.27,.37,.16]],grey=[[.17,.25,.15],[.21,.29,.18]]
 clump(k,-79.15,y,-280.15,.42,2.15,5,Math.round(900*n),61,pale,.085*g)
 clump(k,-79.75,y,-280.75,.36,1.75,4,Math.round(640*n),62,pale,.085*g)
 mound(k,-79.35,y,-279.35,.52,.78,Math.round(2300*n),63,grey,.07*g)
 mound(k,-78.72,y,-278.55,.40,.55,Math.round(1400*n),64,grey,.07*g)
 mound(k,-79.0,y,-281.35,.34,.42,Math.round(1100*n),65,grey,.065*g)
 return k.geometry()
}
export function gravelMaterial(light){
 const bedMat=light.material(9,null,[1,1,1],true);bedMat.side=T.DoubleSide
 const at='float lambert=sat(dot(n,sun));'
 if(bedMat.fragmentShader.includes(at))bedMat.fragmentShader=bedMat.fragmentShader.replace('void main(){','float bedHash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.17)))*43758.5453);}\nvoid main(){').replace(at,`
  {vec2 qB=P.xz/.034;float wB=length(fwidth(qB)),kB=1.-smoothstep(.35,1.1,wB);
   if(kB>.01&&abs(n.y)>.5){vec2 iB=floor(qB),fB=fract(qB),oB=vec2(0.);float mB=9.,sB=9.,hB=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+vec2(bedHash(iB+g),bedHash(iB+g+31.7))-fB;float d=dot(r,r);if(d<mB){sB=mB;mB=d;oB=r;hB=bedHash(iB+g+7.3);}else if(d<sB)sB=d;}
    float gapB=smoothstep(.02,.22,sqrt(sB)-sqrt(mB));
    base*=mix(1.,(.80+.42*hB)*mix(.42,1.,gapB),kB);n=normalize(n+kB*.55*vec3(-oB.x,0.,-oB.y));}
   base*=.94+.12*texture2D(grain,P.xz*.71).g;}
  ${at}`)
 return bedMat
}
export function saudiBed(scene,light){
 const root=new T.Group();root.name='サウジアラビア館の東端の植え床';scene.add(root)
 // 砂利。縁より12mm高いだけの平らな面で、粒は式で描く
 const R=innerBed(),k=store(),stone=[.566,.552,.532]
 for(const [a,b,c]of T.ShapeUtils.triangulateShape(R.map(p=>new T.Vector2(...p)),[])){
  const p=[a,b,c].map(i=>[R[i][0],top+.012,R[i][1]]),flip=(p[1][2]-p[0][2])*(p[2][0]-p[0][0])-(p[1][0]-p[0][0])*(p[2][2]-p[0][2])<0
  k.tri(p[0],p[flip?2:1],p[flip?1:2],stone)
 }
 R.forEach((p,i)=>{const q=R[(i+1)%R.length];k.quad([p[0],top-.02,p[1]],[p[0],top+.012,p[1]],[q[0],top+.012,q[1]],[q[0],top-.02,q[1]],mul(stone,.8),mul(stone,.8))})
 const bedMat=gravelMaterial(light)
 const gravel=new T.Mesh(k.geometry(),bedMat);gravel.name='サウジアラビア館の東端の植え床・砂利';gravel.receiveShadow=true;root.add(gravel)
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const lod=new T.LOD(),mid=new T.Vector3(-79.1,top,-279.6);lod.name='サウジアラビア館の東端の植え床・植物';lod.position.copy(mid)
 for(const [l,d]of[[0,0],[1,38]]){const g=planting(l);g.translate(-mid.x,-mid.y,-mid.z);const o=new T.Mesh(g,leaf);o.name=lod.name;o.castShadow=o.receiveShadow=true;lod.addLevel(o,d,.04)}
 const none=new T.Object3D();lod.addLevel(none,190,.04);root.add(lod);root.updateMatrixWorld(true)
 return root
}
// 植え床の側面と、棟の東の壁の開口の奥。近景、離れて見る形、外形だけの近景のどれにも呼べる。skinPhotosの後に呼ぶ。
export function saudiBlockSkin(meshes){
 let count=0
 for(const o of meshes){
  const m=o.material,at='float lambert=sat(dot(n,sun));'
  if(!m?.fragmentShader||m.fragmentShader.includes('SAUDI_BED')||!m.fragmentShader.includes(at))continue
  m.fragmentShader=m.fragmentShader.replace(at,`
  #define SAUDI_BED
  if(abs(n.y)<.7&&P.z<-277.2&&P.z>-282.7&&P.x<-76.8&&P.x>-80.6&&P.y<.72){
   // 荒い叩き仕上げ。目地は無い
   float aB=dot(P.xz,abs(n.x)>.7?vec2(.31,.95):vec2(.86,-.51)),nB=1.-smoothstep(5.,26.,dist);vec2 qB=vec2(aB,P.y);
   // 荒く叩いた石のような、大小3段の不ぞろいな凹凸
   float tB=texture2D(grain,qB*6.1+.17).b,nC=1.-smoothstep(.25,.9,length(fwidth(qB))/.07);
   base=vec3(.815,.785,.765)*(.955+.05*texture2D(grain,qB*.11).g)*(1.+nB*.08*(tB-.5));
   if(nC>.01){vec3 tgB=normalize(vec3(-n.z,0.,n.x)+1e-5);
    for(int k=0;k<3;k++){vec2 wB=qB/(k==0?.13:k==1?.055:.024)+float(k)*7.3;wB+=.4*sin(wB.yx*1.7);vec2 iB=floor(wB),fB=fract(wB),uB=fB*fB*(3.-2.*fB),duB=6.*fB*(1.-fB);
     vec4 hB=fract(sin(vec4(dot(iB,vec2(127.1,311.7)),dot(iB+vec2(1.,0.),vec2(127.1,311.7)),dot(iB+vec2(0.,1.),vec2(127.1,311.7)),dot(iB+1.,vec2(127.1,311.7))))*43758.5453);
     float vB=mix(mix(hB.x,hB.y,uB.x),mix(hB.z,hB.w,uB.x),uB.y),aK=k==0?1.:k==1?.8:.5;
     vec2 gB=duB*vec2(mix(hB.y-hB.x,hB.w-hB.z,uB.y),mix(hB.z-hB.x,hB.w-hB.y,uB.x));
     n=normalize(n-nC*aK*.42*(tgB*gB.x+vec3(0.,1.,0.)*gB.y));base*=1.+nC*aK*.16*(vB-.5);}
   }
   gloss=.02;
  }
  if(n.x>.9&&P.x<-76.9&&P.x>-77.35&&P.z>-274.32&&P.z<-272.94&&P.y<2.74){base=vec3(0.061,0.091,0.145)*(.96+.08*texture2D(grain,vec2(P.z,P.y)*.8).g);gloss=.03;}
  { // saudiNorth 裏（北）の壁。離れた形に残っていた写真をやめ、近い形と同じ石張りと開口にする
   vec2 qN=P.xz-vec2(-48.96,-183.35);float sN=-dot(qN,vec2(.99657,.0828)),dN=dot(qN,vec2(-.0828,.99657));
   bool sideN=P.z>-206.&&P.z<-182.9&&P.x>-68.&&P.x<-44.5;
   ${m.fragmentShader.includes('saudiPlaster')?`
   if(sideN&&((n.z>.5&&abs(dN)<.4)||(n.x>.5&&P.x>-56.)||(n.y>.7&&P.y>9.&&abs(dN+.2)<.4))){
    base=vec3(.815,.785,.765)*(.95+.10*texture2D(grain,vec2(P.x+P.z,P.y)*.31).g);gloss=.022;
    if(n.z>.5){
     float eN=max(fwidth(sN),1e-3);vec2 wN=vec2(min(abs(sN-5.595),abs(sN-8.13))-.45,abs(P.y-8.37)-.82);
     float holeN=1.-smoothstep(0.,eN,max(wN.x,wN.y));base=mix(base,vec3(.115,.140,.160),holeN);
     vec3 dockN=vec3(abs(sN-6.90)-1.98,abs(sN-14.39)-1.,abs(sN-17.72)-.78);
     float dN2=min(max(dockN.x,max(1.16-P.y,P.y-4.21)),max(min(dockN.y,dockN.z),max(1.16-P.y,P.y-3.70)));
     base=mix(base,vec3(.045,.052,.062),1.-smoothstep(0.,eN,dN2));
    }
   }`:`
   if(sideN&&n.z>.5&&dN<-.10&&dN>-.9&&abs(P.y-8.37)<.95&&min(abs(sN-5.595),abs(sN-8.13))<.55){base=vec3(.115,.140,.160);gloss=.35;}`}
  }
  ${at}`)
  m.needsUpdate=true;count++
 }
 return count
}
