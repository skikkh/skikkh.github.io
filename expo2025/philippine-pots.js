// フィリピン館の植木鉢。群205の形を保ち、上の閉じた平面を鉢口と土に置換。
// 協会 Hikari-09、10。列と外形は都市設備、上端は鉢の真上の15cm層。
// 芝や幹の乱数とは独立。稈、枝、葉、砂利の個数・色の揺れは描画近似。
import * as T from './lib/three.module.min.js'
const heights=[
 [2,1,2.7,0.28],
 [2,2,3.0,0.28],
 [1,3,2.85,0.312],
 [2,3,2.85,0.28],
 [1,4,2.85,0.337],
 [2,4,3.0,0.28],
 [0,5,2.85,0.337],
 [1,5,2.85,0.337],
 [2,5,2.85,0.28],
 [-1,6,2.7,0.337],
 [0,6,2.85,0.337],
 [1,6,2.85,0.337],
 [2,6,2.85,0.28],
 [-2,7,2.7,0.337],
 [-1,7,2.85,0.337],
 [0,7,2.85,0.337],
 [1,7,2.85,0.337],
 [2,7,2.7,0.28],
 [-2,17,2.85,0.333],
 [-1,17,2.85,0.337],
 [0,17,3.0,0.337],
 [1,17,2.7,0.337],
 [2,17,2.85,0.28],
 [-1,18,3.0,0.337],
 [0,18,2.7,0.337],
 [1,18,2.85,0.337],
 [2,18,2.7,0.28],
 [0,19,2.85,0.337],
 [1,19,2.85,0.337],
 [2,19,2.7,0.28],
 [1,20,2.7,0.337],
 [2,20,2.85,0.28],
 [1,21,2.7,0.31],
 [2,21,2.85,0.28],
 [2,22,2.85,0.28],
 [2,23,2.7,0.28],
 // 両端の外壁寄り。鉢中心から外側の反射中心と、高さの続く列のみ。
 [2,-1,3,.092,.151,.009],[2,24,3,.144,.166,-.011],[2,25,2.7,.108,.155,.018],[2,26,2.7,.115,.138,-.024],
]
const {sin,cos,PI}=Math,turn=PI*2
function center(i,j){
 return j<12?[203.03732+i*.787743+j*.166317,-76.55907-i*.167152+j*.783794]:
  [202.967305+i*.786842+j*.170481,-76.64159-i*.171337+j*.782899]
}
function buffers(){
 const v=[],c=[],ids=[]
 function put(x,y,z,r,g,b,k=1){
  v.push(x,y,z)
  c.push(r*k,g*k,b*k)
  return v.length/3-1
 }
 function mesh(coarse){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.setIndex(ids)
  if(coarse){
   // 遠景も同じ頂点を参照。頂点属性と GPU バッファを共用する。
   const far=new T.BufferGeometry()
   for(const name of ['position','color'])far.setAttribute(name,geo.attributes[name])
   far.setIndex(coarse)
   geo.userData.far=far
  }
  return geo
 }
 function quad(a,b,d,e){ids.push(a,b,d,a,d,e)}
 return {put,ids,mesh,quad,next:()=>v.length/3}
}
function bowl(rand,flat){
 const {put,quad,mesh,ids}=buffers()
 const levels=[[-.007,.1632,.52],[.118,.2446,.74],[.183,.281,.85],[.25,.3113,.95],[.322,.3315,.98],[.396,.3415,1],[.47,.34645,1],[.544,.3376,1],[.614,.3132,1],[.67924,.2768,1.03],[.678,.257,1.02],[.641,.257,.55]]
 const soil=flat ? .67924 : .641
 if(flat)levels.length=10
 for(let j=0;j<levels.length;j++){
  const [y,r,k]=levels[j]
  for(let i=0;i<16;i++){
   const a=i*turn/16
   const b=put(r*cos(a),y,r*sin(a),.742,.322,.253,k*(.982+.027*rand()))
   const d=i===15?b-15:b+1
   if(j)quad(b-16,b,d,d-16)
  }
 }
 const mid=put(0,flat?soil:.647,0,.29,.244,.202)
 for(let i=0;i<16;i++)put((flat ? .2768 : .257)*cos(i*turn/16),soil,(flat ? .2768 : .257)*sin(i*turn/16),.39,.341,.28,.7+.3*rand())
 for(let i=0;i<16;i++)ids.push(mid,mid+1+(i+1)%16,mid+1+i)
 const far=[]
 let prev=0
 for(const row of flat?[2,6,9]:[2,6,9,10,11]){
  for(let i=0;i<16;i+=2){
   const j=(i+2)%16,a=16*prev,b=16*row
   far.push(a+i,b+i,b+j,a+i,b+j,a+j)
  }
  prev=row
 }
 for(let i=0;i<16;i+=2)far.push(mid,mid+1+(i+2)%16,mid+1+i)
 return mesh(far)
}
function stalk(seed){
 let n=seed
 const rand=()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296
 const {put,mesh,ids,quad,next}=buffers()
 const far=[]
 // 正規化した高さ1の細い稈と、節から葉柄までを一続きにする。
 function path(t){
  return [.037*t*t+.013*sin(t*5),t,.015*t*t-.006*sin(t*6)]
 }
 function branch(p,q,w,y,k){
  const a=next()
  for(const v of [p,q]){
   const r=v===p?w:w*.58
   for(let i=0;i<3;i++){
    const angle=y+i*turn/3
    put(v[0]+r*cos(angle),v[1],v[2]+r*sin(angle),.335,.359,.162,k)
   }
  }
  far.push(a,a+3,a+4,a,a+4,a+1,a+1,a+4,a+5,a+1,a+5,a+2,a+2,a+5,a+3,a+2,a+3,a)
  for(let i=0;i<3;i++)quad(a+i,a+3+i,a+3+(i+1)%3,a+(i+1)%3)
 }
 let prev=0
 for(let i=0;i<=9;i++){
  const start=next()
  const t=i/9,p=path(t),r=.0107-.0077*t
  for(let j=0;j<5;j++){
   const a=turn*j/5
   const b=put(p[0]+cos(a)*r,t,p[2]+sin(a)*r,.231,.182,.175,.88+t*.31)
   const d=j===4?b-4:b+1
   if(i)quad(prev+j,b,d,prev+(j+1)%5)
  }
  if(i)for(const [u,v] of [[0,2],[2,3],[3,0]])far.push(prev+u,start+u,start+v,prev+u,start+v,prev+v)
  prev=start
  if(i<(seed===419?2:3)||i===9)continue
  for(let side=0;side<1+(i===5||i===7);side++){
   const a=2.4*i+side*2.96+rand()*.92
   const f=(.79+.22*rand())*(1-.13*t*t)
   // 既存の株高まで短い枝先が連なる。外周の稈を追加しない。
   const q=[p[0]+.115*f*cos(a),p[1]+(i===8?.066:.014)+.036*rand(),p[2]+.115*f*sin(a)]
   branch(p,q,.0041,a,.67+.33*t)
   for(let j=0;j<5;j++){
    const t0=.25+.18*j
    const x=p[0]+(q[0]-p[0])*t0,y=p[1]+(q[1]-p[1])*t0,z=p[2]+(q[2]-p[2])*t0
    const h=a+(j%2?1:-1)*(.34+rand()*.84),u=cos(h),v=sin(h)
    const l=f*(.094+.082*rand()),w=.011+.008*rand(),rise=.006+.026*rand()
    const k=(.72+.41*rand())*(.78+.22*t)
    const color=[.54+rand()*.11,.593+rand()*.136,.247+rand()*.091]
    const b=put(x,y,z,...color,k*.68)
    put(x+u*l*.42-v*w,y+rise*.68,z+v*l*.42+u*w,...color,k)
    put(x+u*l*.5,y+rise,z+v*l*.5,...color,k*1.12)
    put(x+u*l*.42+v*w,y+rise*.56,z+v*l*.42-u*w,...color,k*.81)
    put(x+u*l,y+rise-.012-rand()*.057,z+v*l,...color,k*.93)
    far.push(b,b+1,b+3,b+3,b+1,b+4)
    ids.push(b,b+1,b+2,b,b+2,b+3,b+2,b+1,b+4,b+2,b+4,b+3)
   }
  }
 }
 return mesh(far)
}
// 南端の見通せる4鉢。白い敷石の見えた範囲。個々の石は描画近似。
function stones(){
 const {put,ids,mesh}=buffers()
 let seed=2468
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 for(let j=23;j<=26;j++){
  const [x,z]=center(2,j)
  for(let a=j===26?-1:j===25?-2:-4;a<=4;a++)for(let b=-4;b<=4;b++){
   if(Math.hypot(a,b)*.052>.22||rand()<.24)continue
   const u=.052*a+.012*(rand()-.5),v=.052*b+.012*(rand()-.5)
   const cx=x+.97757*u+.21061*v,cz=z-.21061*u+.97757*v
   const y=j===26 ? .678 : .64,r=.017+.011*rand(),k=.74+.24*rand(),t=rand()
   const top=put(cx,y+.024,cz,.94,.92,.88,k)
   for(let i=0;i<5;i++){
    const w=turn*i/5+t
    put(cx+cos(w)*r,y,cz+sin(w)*r*.92,.84,.82,.78,k*(.63+.19*rand()))
    ids.push(top,top+1+(i+1)%5,top+1+i)
   }
  }
 }
 // 正面と両脇に写る銀灰の帯。標の縦材の間で切り、隠れた背面は閉じない。
 function strip(u,v,x,z,w,d,h){
  const start=put(203.02479+u*.97757+v*.21061,h,-76.55571+v*.97757-u*.21061,.464,.471,.486)
  for(const [a,b,k] of [[x,z,0],[x+w,z+d,0],[u+w,v+d,0],[u,v,1],[x,z,1],[x+w,z+d,1],[u+w,v+d,1]]){
   put(203.02479+a*.97757+b*.21061,h+k*.052,-76.55571+b*.97757-a*.21061,.66,.677,.699,k?1:.73)
  }
  for(const [a,b,c,d]of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[0,3,2,1],[4,5,6,7]]){
   ids.push(start+a,start+b,start+c,start+a,start+c,start+d)
  }
 }
 for(const north of [true,false]){
  const U=v=>north?1.9685-.003115*v:1.9126+.0022*v
  const h=north ? .462 : .417
  const legs=north?[.40846,1.19851,1.99856,2.79861,3.59866,4.3987,5.19875,5.98881]:[13.88513,14.68517,15.48522,16.28527,17.08532,17.88537]
  let a=north?-1.943:13.18
  for(const b of (north?legs:[...legs,21.075])){
   if(b>a)strip(U(a),a,U(b),b,.028,0,h)
   a=b+.02
  }
  const side=(v,u,d)=>strip(u,v,U(v)+.028,v,0,d,h)
  if(north){side(-1.943,1.43,-.028);side(5.956,-2.43,.028)}
  else{side(13.18,-2.43,-.028);side(21.075,1.56,.028)}
 }
 return mesh()
}
function gravel(light,rand){
 // 砕石の粒度は描画近似。石面の明暗は生成した反復模様で、実写を使わない。
 const n=128,pix=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++)pix.set([100,99,98,255],4*i)
 for(let k=0;k<1850;k++){
  const x=n*rand(),z=n*rand(),r=1.05+rand()*2.65,g=139+rand()*114
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const u=Math.floor(x)+i,v=Math.floor(z)+j
   const d=((u-x)**2+.82*(v-z)**2)/r**2
   if(d>=1)continue
   const c=g*(1-.38*d)+13*rand()
   pix.set([c,c*.981,c*.959,255],4*((u&127)+n*(v&127)))
  }
 }
 const texture=new T.DataTexture(pix,n,n,T.RGBAFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.generateMipmaps=true
 texture.needsUpdate=true
 const {put,mesh,quad}=buffers(),uv=[]
 for(const [a,b] of [[-1.99,6.016],[13.104,21.103]]){
  const nx=20,nz=43
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   const u=-1.84+4.03*i/nx,v=a+(b-a)*j/nz
   const k=put(203.02479+u*.97757+v*.21061,.017+rand()*.007,-76.55571+v*.97757-u*.21061,1,1,1)
   uv.push(u*1.3,v*1.3)
   if(i&&j)quad(k-nz-2,k-nz-1,k,k-1)
  }
 }
 const geo=mesh()
 geo.deleteAttribute('color')
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mat=light.material(0,texture)
 // 砂利帯の端と、80cmピッチの鉢の足元。鉢の外は砂利と舗装の境を見せる。
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
   vec2 bed09=U/1.3;
   vec2 feet09=abs(fract(bed09/vec2(.805,.801)+.5)-.5)*.802;
   result+=col*vec3(.22,.207,.189)*(1.-power);
   result*=.53+.47*smoothstep(.165,.318,length(feet09));
   if(any(isnan(result))`)
 return new T.Mesh(geo,mat)
}
export function philippinePots(scene,light,ring){
 const g=ring.find(m=>m.userData.group===205)?.geometry
 if(!g?.index||!g.attributes.position)return
 const pos=g.attributes.position,idx=g.index.array
 // 108基。外装の奥は植生の有無を判断できないので、ここでは実写で追える外周だけを選ぶ。
 const cells=[]
 for(const [j,k] of [[-2,2],[-1,2],[0,2],[1,1],[2,1],[3,0],[4,0],[5,-1],[6,-2],[7,-4],[17,-4],[18,-2],[19,-1],[20,0],[21,0],[22,1],[23,1],[24,1],[25,1],[26,1]]){
  for(let i=k;i<=2;i++)cells.push([i,j,...center(i,j)])
 }
 const hits=new Uint16Array(cells.length),faces=new Uint32Array(cells.length*316)
 let count=0
 for(let q=0;q<idx.length;q+=3){
  const k=idx[q],x=pos.getX(k),z=pos.getZ(k)
  if(x<198||x>210||z< -80||z> -54||pos.getY(k)>.70)continue
  for(let i=0;i<cells.length;i++){
   if((x-cells[i][2])**2+(z-cells[i][3])**2>.368**2)continue
   for(let j=1;j<=2;j++){
    const r=idx[q+j]
    if((pos.getX(r)-cells[i][2])**2+(pos.getZ(r)-cells[i][3])**2>.368**2||pos.getY(r)>.70)return
   }
   hits[i]++
   faces[count++]=q
   break
  }
 }
 if(count!==faces.length||!hits.every(v=>v===316))return
 for(const q of faces)idx[q+1]=idx[q+2]=idx[q]
 g.index.needsUpdate=true
 let n=7921
 const rand=()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296
 const material=light.material(5,null,[1,1,1],true)
 // 会期の夜映像 56.51〜66.02 秒。下からの光を受ける細い稈と葉、鉢の脚の接触陰。
 material.fragmentShader=material.fragmentShader.replace('if(any(isnan(result))',`
   if(P.y>.69){
     float line09=dot(P.xz-vec2(202.49118,-55.851433),vec2(-.210205354,-.977657256));
     float spot09=.56+.44*pow(abs(cos(1.96*line09)),3.);
     float fall09=pow(max(.0,1.-(P.y-.69)*.33),1.68);
     // 85.07秒の葉の透過光と暗い節。地際まで光る棒にならないよう根元を遮光。
     float culm09=smoothstep(.008,.043,col.r-col.g);
     float light09=(.77+.23*abs(dot(n,normalize(vec3(.22,.31,.71)))))*
       smoothstep(.63,1.06,P.y)*spot09*(1.13*fall09+.173);
     result+=col*vec3(1.39,1.21,.735)*light09*power*mix(1.,.235,culm09);
     result+=col*vec3(.166,.195,.131)*(1.-power);
     float node09=abs(fract((P.y-.64)*4.3+line09*.52)-.5);
     // 4月26日の接写。黒褐色の稈は葉より暗く、節の縁にだけ空色の反射がある。
     float ring09=1.-smoothstep(.006,.016,abs(node09-.022));
     result*=1.-culm09*.64*(1.-smoothstep(.011,.029,node09));
     result+=culm09*vec3(.159,.188,.236)*(.38+ring09+.34*n.x*n.x)*(1.-.72*power);
   }else{
     result*=.56+.44*smoothstep(.014,.145,P.y);
     vec2 to09=P.xz-vec2(202.49118,-55.851433);
     float front09=smoothstep(6.43,6.89,dot(to09,vec2(.977657256,-.210205354)));
     float u09=dot(to09,vec2(-.210205354,-.977657256));
     float spill09=.19+.81*pow(abs(cos(1.96*u09)),3.);
     result+=(vec3(.184,.089,.048)+vec3(1.,.878,.813)*front09*spill09)*power*col;
     // 1_07の複数の鉢口。前面の二列と入口の左右に折り返す列。奥の隠れた鉢端の天端は変えない。
     if(P.y>.6405&&P.y<.648&&n.y>.95){
       vec2 pq09=P.xz-vec2(204.612806,-76.893374);
       float depth09=dot(pq09,vec2(.97822,-.20758));
       float run09=dot(pq09,vec2(.20758,.97822));
       bool mouth09=depth09> -1.09&&(run09<6.||run09>13.23);
       bool end09=depth09> -3.52&&((run09>4.52&&run09<5.98)||(run09>13.21&&run09<14.73));
       if(mouth09||end09){
         // 向きの違う角礫とその間の隙間。鉢口の高さで限定し、陶器の側面や根を塗らない。
         vec2 cell09=vec2(depth09,run09)*vec2(17.6,16.2);
         cell09+=.081*vec2(cos(5.2*cell09.y),sin(3.2*cell09.x));
         vec2 pick09=vec2(0.);
         float near09=9.,next09=9.,size09=0.;
         for(int j09=-1;j09<=1;j09++)for(int i09=-1;i09<=1;i09++){
           vec2 tile09=floor(cell09)+vec2(float(i09),float(j09));
           vec3 grain09=fract(tile09.xyx*vec3(.1031,.103,.0973));
           grain09+=dot(grain09,grain09.yzx+33.33);
           vec3 hash09=fract((grain09.xxy+grain09.yzz)*grain09.zyx);
           vec2 gap09=tile09+.113+hash09.xy*.774-cell09;
           float d09=dot(gap09,gap09);
           if(d09<near09){
             next09=near09;near09=d09;pick09=gap09;size09=hash09.z;
           }else next09=min(next09,d09);
         }
         float bevel09=smoothstep(.008,.113,next09-near09);
         float facet09=step(abs(pick09.x),abs(pick09.y))*.143+.217*pick09.x-.229*pick09.y;
         float stone09=(.24+.76*bevel09)*(.283+.277*size09+facet09);
         result+=vec3(.749,.873,.994)*(stone09+.13*grainRough)*(.918-.54*power);
       }
     }
     if(col.r>1.54*col.g)result+=col*.18*(1.-power);
   }
   if(any(isnan(result))`)
 const tiers=[]
 const create=(m,name)=>{
  m.name='フィリピン・'+name
  if(m.geometry.userData.far)tiers.push([m,m.geometry,m.geometry.userData.far])
  scene.add(m)
  return m
 }
 // 壁面が口元を通る端の14基は従前と同じ天端面を維持する。
 const edge=new Set([0,3,7,22,29,30,36,41,48,53,55,57,59,60])
 const obj=new T.Object3D()
 for(const flat of [false,true]){
  const list=cells.filter((_,i)=>edge.has(i)===flat)
  const pots=create(new T.InstancedMesh(bowl(rand,flat),material,list.length),flat?'鉢端':'鉢')
  for(let i=0;i<list.length;i++){
   const [,j,x,z]=list[i]
   obj.position.set(x,0,z)
   obj.rotation.y=j<12 ? .00607 : .02469
   obj.updateMatrix()
   pots.setMatrixAt(i,obj.matrix)
  }
 }
 create(gravel(light,rand),'砂利')
 create(new T.Mesh(stones(),material),'白石と鉢の帯')
 n=14429
 for(let l=0;l<2;l++){
  const m=create(new T.InstancedMesh(stalk(419+l*937),material,heights.length*(l?2:3)),'竹状の稈'+l)
  let i=0
  for(const [a,j,h,r,u=0,v=0]of heights){
   const [cx,cz]=center(a,j),x=cx+.97757*u+.21061*v,z=cz-.21061*u+.97757*v
   for(let k=0;k<(l?2:3);k++){
    const t=turn*(k+.49*l)/3+.37*rand(),d=(.06+.078*rand())*r/.337
    const g=(.73+.23*rand())*r/.337
    obj.position.set(x+cos(t)*d,.638,z+sin(t)*d)
    obj.rotation.y=-t+1.24+rand()*2.88
    obj.scale.set(g,(h-.638)*(l+k===0?1:.66+.34*rand()),g)
    obj.updateMatrix()
    m.setMatrixAt(i++,obj.matrix)
   }
  }
 }
 // 根元での距離振動を防ぎ、往復してもバッファを作り直さない。
 let near=true
 return p=>{
  const d=(p.x-205.9)**2+(p.z+67.5)**2+(p.y-1.4)**2
  if(near?d<44*44:d>38*38)return
  near=!near
  for(const [m,a,b] of tiers)m.geometry=near?a:b
 }
}
