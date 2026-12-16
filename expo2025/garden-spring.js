import {air,shade} from './light.js'
// Dialogue Theater「記憶の庭」中央。06OC95980D等の地上断面と会期実写。
// 外法と幹心は分ける。下草、枝の接続、芽吹き、草際と水際の細部は描画近似。
const X=-34.363,Z=2.394,tau=Math.PI*2,cos=Math.cos,sin=Math.sin
const trunk=[[-0.03,2.175,-0.202,0.307],[-0.031,2.475,-0.203,0.302],[-0.02,2.775,-0.202,0.303],[-0.018,3.075,-0.213,0.301],[-0.011,3.375,-0.21,0.306],[-0.004,3.675,-0.21,0.314],[0.001,3.975,-0.207,0.313],[0.059,4.275,-0.199,0.295],[0.074,4.575,-0.208,0.308]]
const tufts=[[18,-80,92],[-22,-70,91],[230,128,87],[-80,130,77],[-82,-200,76],[-40,140,76],[129,-61,75],[140,229,72],[-201,11,72],[170,169,66],[-10,100,66],[-231,-39,65],[128,-191,64],[-90,210,64],[-151,31,62],[-121,90,62],[198,-92,61],[139,39,60],[-170,231,60],[51,279,59],[279,28,59],[-29,270,58],[-142,-139,57],[160,119,57],[78,-181,56],[-160,111,56],[-90,170,55],[-81,90,55],[-42,-110,55],[-170,171,51],[-72,-70,51],[98,-131,49],[80,209,48],[100,109,46],[167,-241,46],[190,219,45],[158,-141,45],[-261,81,43],[-191,-29,41],[-111,50,41],[-121,-10,41],[-130,220,40],[189,-11,40],[109,-21,38],[-202,-139,37],[219,18,32],[-2,-150,32],[38,-141,31],[-262,-129,30],[-201,71,30],[10,140,29],[210,178,28],[-113,-250,28],[60,119,28],[-192,-69,28],[90,169,25],[-251,41,25]]
// 親節と相対X,Y,Z、枝半径。5cm、4.5cm、5cm、1.1mm刻み。
const crown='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'
export function springTree(x,z){return x===-34.219&&z===2.366}
export function springBlocked(x,z){
 return x> -39&&x< -29&&z> -3&&z<8&&(x-X)**2+(z-Z)**2<4.63**2
}
export function springBed(cells,key){
 // 新しい斜面の下で、もとの平坦な下草だけを出さない。周囲の生成順と地表を維持。
 for(let a=-5;a<=-4;a++)for(let b=-1;b<=0;b++){
   const t=cells.get(key(a,b))
   if(!t?.interior)continue
   for(let j=0;j<1600;j++){
     if((t.x+j%40*.2-X)**2+(t.z+Math.floor(j/40)*.2-Z)**2<4.44**2)t.interior[j]=2
   }
 }
}
function bank(T,near){
 // 頂点数は実測節と草の集計から固定。初期化時の可変長配列とそのコピーを避ける。
 const count=near?60964:11941,faces=near?50919:12816
 const xyz=new Int16Array(3*count),tint=new Uint8Array(4*count),ix=new Uint16Array(3*faces)
 let cursor=0,used=0
 const indices={push(a,b,c,d,e,f){
   ix[used++]=a;ix[used++]=b;ix[used++]=c
   if(d!==undefined){ix[used++]=d;ix[used++]=e;ix[used++]=f}
 }}
 let seed=4903
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let part=0
 function pt(x,y,z,c,f=1){
   const j=cursor++
   xyz[3*j]=Math.round(x*(32767/16));xyz[3*j+1]=Math.round(y*(32767/16));xyz[3*j+2]=Math.round(z*(32767/16))
   for(let k=0;k<3;k++)tint[4*j+k]=Math.min(255,Math.round(c[k]*f))
   tint[4*j+3]=part
   return j
 }
 const grass=[83,95,42],earth=[49,41,22],lip=[32,35,12],dark=[14,12,7]
 const inner=[[0,1.655,earth],[.32,1.605,earth],[.47,1.565,lip],[.8,1.46,grass],[1.28,1.368,grass],[1.8,1.273,grass],[2.16,1.21,grass],[2.55,1.106,grass],[2.87,1.047,grass],[3,1.019,grass],[3.088,.962,lip],[3.135,.89,lip],[3.125,.77,dark],[3.09,.57,dark]]
 const outer=[[3.657,.57,dark],[3.674,.747,lip],[3.74,.797,grass],[3.838,.785,grass],[3.926,.703,grass],[4.01,.6,grass],[4.115,.433,grass],[4.205,.312,grass],[4.31,.148,grass],[4.409,.035,lip],[4.457,-.024,earth]]
 function band(rows){
   const n=near?124:58,base=cursor
   for(const [j,[r,h,c]]of rows.entries()){
     for(let i=0;i<n;i++){
       const a=tau*i/n,k=base+j*n+i,l=base+j*n+(i+1)%n
       const f=.85+.16*sin(9*a+r*5.3)+.19*sin(4*a-r*3)+.27*rand()
       pt(r*cos(a),h,r*sin(a),c,f)
       if(j)indices.push(k-n,l-n,k,l-n,l,k)
     }
   }
 }
 band(inner);band(outer)
 part=255
 band([[3.075,.685,dark],[3.712,.685,dark]])
 part=149
 function blade(x,y,z,h,w,u,a,c,f){
   const dx=cos(a),dz=sin(a),vx=-dz*w,vz=dx*w
   const j=pt(x-vx,y,z-vz,c,.52*f)
   pt(x+vx,y,z+vz,c,.45*f)
   pt(x+.36*u*dx-vx*.68,y+h*.72,z+.36*u*dz-vz*.68,c,f)
   pt(x+.36*u*dx+vx*.68,y+h*.72,z+.36*u*dz+vz*.68,c,f*.89)
   pt(x+u*dx,y+h,z+u*dz,c,1.23*f)
   indices.push(j,j+1,j+2,j+2,j+1,j+3)
   indices.push(j+2,j+3,j+4)
 }
 function tuft(r,a,h,count,w,c){
   const rows=r<3.1?inner:outer
   const i=rows.findIndex(t=>t[0]>=r),[r0,y0]=rows[i-1],[r1,y1]=rows[i]
   const x=r*cos(a),z=r*sin(a),y=y0+(r-r0)*(y1-y0)/(r1-r0)
   const alpha=tau*rand()
   for(let j=0;j<count;j++){
     const t=alpha+j*2.399,q=.55+1.13*rand(),l=h*(.54+.48*rand())
     blade(x,y-.028,z,l+.024,w*(.6+.55*rand()),l*q*.58,t,c,.64+.69*rand())
   }
 }
 // 10cm格子で斜面よりも上に明瞭な反射を持つまとまり。個体数ではない。
 for(const [x,z,h]of tufts){
   const r=Math.hypot(x,z)*.01
   tuft(r,Math.atan2(z,x),h*.007,near?13:5,near?.013:.024,h>60?[84,99,28]:[91,85,37])
 }
 if(near)for(let i=0;i<1560;i++){
   const r=i<740?Math.sqrt(.24+rand()*8.84):3.73+rand()*.645
   const h=.046+.122*rand()
   tuft(r,tau*rand(),h,3,.0068,rand()<.16?[117,108,54]:grass)
 }
 return {xyz,tint,ix,indices,pt,rand,use:k=>{part=k},size:()=>cursor,valid:()=>cursor===count&&used===ix.length}
}
function shape(T,near){
 const {pt,xyz,tint,ix,indices,rand,use,size,valid}=bank(T,near)
 use(71)
 const V=(x,y,z)=>new T.Vector3(x,y,z),east=V(1,0,0),up=V(0,1,0)
 const bark=[88,76,61],wood=[107,88,67],bud=[122,125,42]
 // 地際から枝分かれまでの10断面。太りの内側は実測断面から補間。
 const stem=[[-.03,1.47,-.20,.377],[-.03,1.66,-.20,.35],[-.03,1.9,-.2,.322],...trunk,[.102,4.875,-.178,.322]]
 const n=near?66:19
 const ridge=Array.from({length:n},()=>rand())
 const bottom=size()
 for(const [i,[x,y,z,r]]of stem.entries()){
   for(let j=0;j<n;j++){
     const a=j*tau/n+.016*sin(j*2+y*3.13)+.013*y,k=bottom+i*n+j,l=bottom+i*n+(j+1)%n
     const w=r+ridge[j]*.018-.009+.005*sin(5*y+a*3)
     pt(x+w*cos(a),y+(i===stem.length-1?.049*sin(3*a)+.039*cos(5*a):0),z+w*sin(a),bark,(.75+.42*ridge[j])*(.92+.17*rand())*(i>1?1:.51))
     if(i)indices.push(k-n,k,l-n,l-n,k,l)
   }
 }
 // 最初の分岐の奥の切れ目を閉じる。
 const top=bottom+(stem.length-1)*n
 const hub=pt(...stem.at(-1).slice(0,3),bark)
 for(let i=0;i<n;i++)indices.push(top+(i+1)%n,top+i,hub)
 const code=atob(crown),byte=j=>code.charCodeAt(j)
 const nodes=[V(...trunk.at(-1))],counts=new Uint8Array(1+code.length/6)
 for(let j=0;j<code.length;j+=6){
   nodes.push(V((byte(j+2)<<24>>24)*.05,4.4+byte(j+3)*.045,(byte(j+4)<<24>>24)*.05))
   counts[byte(j)+256*byte(j+1)]++
 }
 function segment(a,b,ra,rb,t){
   const dir=b.clone().sub(a).normalize()
   const u=V().crossVectors(dir,Math.abs(dir.y)>.86?east:up).normalize(),v=V().crossVectors(dir,u)
   const first=size()
   for(let i=0;i<t;i++){
     const k=first+2*i,l=first+2*((i+1)%t)
     const s=tau*i/t,f=.78+.37*rand(),o=u.clone().multiplyScalar(cos(s)).addScaledVector(v,sin(s))
     const m=a.clone().addScaledVector(dir,-.32*ra).addScaledVector(o,ra)
     const q=b.clone().addScaledVector(dir,.41*rb).addScaledVector(o,rb)
     pt(m.x,m.y,m.z,ra>.047?bark:wood,f)
     pt(q.x,q.y,q.z,rb>.047?bark:wood,f)
     indices.push(k,l,k+1,l+1,k+1,l)
   }
   return dir
 }
 // 実写で枝が透けている状態。枝先の小さな扇形と短枝は配置近似。
 for(let i=1,j=0;i<nodes.length;i++,j+=6){
   const p=byte(j)+256*byte(j+1),a=nodes[p],b=nodes[i]
   use(71)
   const rb=byte(j+5)*.00073,ra=Math.min(p?byte(6*p-1)*.00073:.308,rb*1.27+.00084)
   const dir=segment(a,b,ra,rb,near?(ra>.091?12:ra>.045?8:ra>.022?6:4):ra>.052?5:3)
   if(!near||counts[i])continue
   for(let k=0;k<3;k++){
     const o=b.clone().lerp(a,.045+.218*k)
     const t=rand()*tau,rr=.091+.195*rand()
     const v=V(cos(t),.82+rand(),sin(t)).addScaledVector(dir,.9).normalize()
     const e=o.clone().addScaledVector(v,rr)
     use(71)
     segment(o,e,.0046,.0024,3)
     use(150)
     const w=V().crossVectors(v,up).normalize()
     const id=pt(e.x,e.y,e.z,bud,.51)
     for(let l=-2;l<=2;l++){
       const angle=l*.43
       const f=e.clone().addScaledVector(v,.041*cos(angle)).addScaledVector(w,.04*sin(angle))
       pt(f.x,f.y+.008*(l&1),f.z,bud,.7+.45*rand())
       if(l> -2)indices.push(id,id+l+2,id+l+3)
     }
   }
 }
 // 射影距離の短い面も同一座標で接続する。16m内に収めた正規化整数、1軸最大約0.25mm。
 const g=new T.BufferGeometry()
 if(!valid())throw Error('記憶の庭の形状配列が不一致')
 g.setAttribute('position',new T.BufferAttribute(xyz,3,true))
 g.setIndex(new T.BufferAttribute(ix,1))
 g.computeVertexNormals()
 const normal=g.getAttribute('normal').array,packed=new Int8Array(normal.length)
 for(let j=0;j<packed.length;j++)packed[j]=Math.round(127*normal[j])
 g.setAttribute('normal',new T.BufferAttribute(packed,3,true))
 g.setAttribute('finish',new T.BufferAttribute(tint,4,true))
 return g
}
function surface(T,light){
 return new T.ShaderMaterial({
   uniforms:light.uniforms,side:T.DoubleSide,
   vertexShader:`
     attribute vec4 finish;
     varying vec4 base;
     varying vec3 P,N;
     void main(){
       vec4 world=modelMatrix*vec4(position,1.);
       P=world.xyz;N=mat3(modelMatrix)*normal;
       base=finish;
       gl_Position=projectionMatrix*viewMatrix*world;
     }`,
   fragmentShader:air+shade+`
     uniform sampler2D grass,grain;
     uniform float captureFloor;
     varying vec4 base;
     varying vec3 P,N;
     void main(){
       if(P.y<captureFloor)discard;
       vec3 v=normalize(cameraPosition-P);
       vec3 n=normalize(N+vec3(0.,.00001,0.));
       if(dot(n,v)<0.)n=-n;
       vec2 p=P.xz-vec2(-34.363,2.394);
       float r=length(p);
       float power=max(night,smoothstep(.18,.97,after));
       vec3 key=mix(vec3(.89,.81,.63),vec3(.99,.62,.304),dusk);
       vec3 skyLight=mix(vec3(.593,.66,.747),vec3(.456,.498,.695),dusk);
       vec3 c=base.rgb;
       if(base.a>.91){
         // 既設の空から方向別に反射。縁の遮蔽と水際は測量断面の比高を使用。
         vec3 refl=reflect(-v,vec3(0.,1.,0.));
         vec3 sky=atmosphere(refl);
         float edge=smoothstep(3.103,3.205,r)*(1.-smoothstep(3.51,3.683,r));
         vec2 slope=refl.xz/max(.03,refl.y);
         float inner=length(p+slope*.296),outer=length(p+slope*.11);
         float opening=smoothstep(3.02,3.19,inner)*(1.-smoothstep(3.58,3.74,outer));
         vec3 shore=vec3(.112,.119,.052)*(.33+.58*edge)*(1.-power*.84);
         float f=.13+.72*pow(1.-sat(v.y),3.);
         vec3 pool=vec3(.074,.083,.049)*(1.-power*.81);
         float glint=pow(sat(dot(refl,sun)),316.);
         c=mix(pool,mix(shore,sky+key*glint*.55,opening),f)*(.62+.38*edge);
       }else{
         float thin=step(.45,base.a);
         float facing=dot(n,sun);
         float shade=night>.99?0.:lightAt(P,thin>.5&&facing<0.?-n:n);
         float through=thin*sat(-facing)*.51;
         float direct=shade*(.08+.92*sat(facing)+through);
         float grainR=texture2D(grain,P.xz*1.8+P.y*vec2(.67,.47)).g;
         if(base.a<.15){
           vec2 at=p+P.y*vec2(.271,.618);
           vec3 cover=texture2D(grass,at*.421).rgb;
           vec3 fine=texture2D(grass,mat2(.71,-.63,.63,.71)*at).rgb;
           float fleck=smoothstep(.28,.66,grainR);
           vec3 dry=mix(vec3(.919,.977,.86),vec3(1.036,.817,.87),smoothstep(.39,.48,fine.r));
           c=(c*(.33+.41*fleck)+cover*vec3(.353,.48,.278)+fine*vec3(.17,.198,.155))*dry;
           c*=mix(.69,1.,smoothstep(.308,.657,length(p+vec2(.026,.2))));
           c*=mix(.48,1.,max(smoothstep(.69,1.09,P.y),step(3.67,r)));
           vec2 rough=texture2D(grain,at*6.3).rg;
           float near=1.-smoothstep(5.,14.,distance(cameraPosition,P));
           float bits=fract(52.982*fract(dot(floor(at*256.),vec2(.06711056,.00583715))));
           float grit=(bits-.5)*near*(1.-smoothstep(.002,.009,length(fwidth(at))));
           c*=.46+.84*rough.r+.29*rough.g+.42*grit;
           c=mix(c,vec3(dot(c,vec3(.245,.665,.09))),.18);
           direct*=.69+.52*rough.g;
         }else if(thin<.5){
           vec2 at=vec2(p.x-p.y*.83+.045*P.y,P.y);
           vec2 t=texture2D(grain,at*vec2(4.1,.43)).rg;
           float crease=texture2D(grain,vec2(p.x+p.y*1.18,P.y)*vec2(6.8,.75)).r;
           float detail=1.-smoothstep(5.,21.,length(cameraPosition-P));
           float arc=atan(p.y+.204,p.x+.01);
           float ridge=cos(46.*arc+14.7*t.r+P.y*2.3+5.2*crease+7.*grainR);
           float fissure=smoothstep(.43,.98,ridge)*smoothstep(.37,.68,t.g)*detail;
           float spot=smoothstep(.53,.68,.52*grainR+.48*t.r);
           c*=.29+.71*t.r+.66*crease+.36*grainR-.27*fissure;
           c=mix(c,vec3(.52,.47,.396),.55*spot*detail);
           c=mix(c,vec3(dot(c,vec3(.27,.62,.11))),.26);
           c*=mix(.68,1.,smoothstep(1.58,1.98,P.y));
         }else{
           c=sqrt(c)*vec3(.91,1.,.8);
           direct*=.74;
         }
         vec3 ambient=skyLight*(.87+.23*n.y+.29*thin)+vec3(.083,.058,.04);
         vec3 day=c*(ambient+key*direct);
         vec3 evening=c*vec3(.154,.188,.251)*(.98+.23*n.y);
         c=mix(day,evening,power);
       }
       gl_FragColor=vec4(haze(c,P),1.);
     }`
 })
}
export function springGarden(T,scene,light){
 const coarse=shape(T,false),tree=new T.Mesh(coarse,surface(T,light))
 tree.scale.setScalar(16)
 tree.name='記憶の庭・イチョウと築山'
 tree.position.set(X,0,Z)
 scene.add(tree)
 let fine,close=false
 return p=>{
   const d=(p.x-X)**2+(p.z-Z)**2+(p.y-4)**2
   if(close?d<31**2:d>=24**2)return
   close=!close
   if(close&&!fine)fine=shape(T,true)
   tree.geometry=close?fine:coarse
 }
}
