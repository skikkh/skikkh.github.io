// ポップアップステージ北の庭。一面の濃い緑だった床を、砂まじりの土に草がまだらに生え、低い株が間をあけて並ぶ地面にする。
// 輪郭、縁の砂の帯、株の並びは大阪市の2025年の空中写真（1画素約0.4m）。草と株の見え方は協会の360度実写 646-4、648-3・4、650-1 と動画（YouTube b64n-jYLgCk の37〜58秒）。
// 株の数と位置は空中写真の濃い点の間隔（約1.8m）からの近似。樹種は未確認。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
import {floorShape} from './ext-d-hill-rest.js'
import {tuft,within,near} from './ext-d-thai-yard.js'
import {field} from './ext-d-grass-field.js'
import {tentFoot} from './ext-d-stage-tent.js'
const outer=[
 [[64.7,-294.4],[70.6,-293.8],[72.1,-292.6],[71.2,-289.6],[70.4,-286.4],[71.2,-277.9],[73,-277.7],[70,-275.8],[69,-272],[67.5,-268.8],[63,-265],[60,-264.7],[59.7,-271],[60.6,-277],[61.9,-283.5],[63.1,-289.8]],
 [[75.3,-292.2],[79.4,-291.3],[85,-289.1],[87.8,-286.6],[88.4,-281.6],[87.5,-276.6],[85.6,-272.9],[84,-271.2],[81.6,-270.6],[80,-273],[76.5,-276.6],[73,-277.7],[71.2,-277.9],[70.4,-286.4],[72.6,-289.4]],
 [[85,-269.4],[85.3,-264.7],[84.7,-258.5],[83.7,-253.5],[80,-250],[75.6,-247.9],[68.7,-246.9],[62.5,-248.2],[58.4,-251.6],[56.7,-255.4],[57.2,-258.8],[60,-261.5],[64,-260.8],[68,-258.8],[71.5,-260],[73,-261.4],[76,-265],[77.5,-268.5],[81,-269.4]]]
// 舞台と白い天幕の下、側幕つきのテントの下
const under=[[[63.4,-287.4],[71.2,-285.8],[69.7,-278.6],[62,-280.2]],[[72.3,-287.6],[83,-284.6],[81.2,-277.2],[70.8,-280.4]],tentFoot]
// 掌の形に裂けた葉を、細い枝先に水平に広げる低木（483-1、482-1、648-3）。高さ1の形で、置く時に伸縮する。
function palms(seed,lod=0){
 let q=seed;const r=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296)
 const P=[],N=[],C=[]
 const tri=(a,b,c,n,t,u=t,v=t)=>{P.push(...a,...b,...c);N.push(...n,...n,...n);C.push(...t,...u,...v)}
 for(let s=0;s<7;s++){
  const a=s*2.4+r()*.6,lean=.12+.34*r(),top=.55+.4*r(),node=t=>[Math.cos(a)*lean*t*t,top*t,Math.sin(a)*lean*t*t]
  const cut=lod?2:4
  for(let k=0;k<cut;k++){const p=node(k/cut),e=node((k+1)/cut),w=.011*(1-k/6);for(const d of lod?[a]:[0,1.57]){const x=Math.cos(d)*w,z=Math.sin(d)*w,n=[Math.sin(d),.2,Math.cos(d)],t=[.25,.21,.15];tri([p[0]-x,p[1],p[2]-z],[p[0]+x,p[1],p[2]+z],[e[0]+x,e[1],e[2]+z],n,t);tri([p[0]-x,p[1],p[2]-z],[e[0]+x,e[1],e[2]+z],[e[0]-x,e[1],e[2]-z],n,t)}}
  for(let k=0;k<8;k++){
   const h=.32+.68*k/7,o=node(h),b=a+k*2.4+r(),reach=.10+.12*r(),c=[o[0]+Math.cos(b)*reach,o[1]+.05+.05*r(),o[2]+Math.sin(b)*reach],l=.15+.09*r(),drop=.25+.35*r(),g=.72+.45*h*r()+.10*h,tone=[[.30,.45,.12],[.36,.52,.16],[.42,.54,.18]][Math.floor(r()*3)].map(v=>v*g)
   const pt=(ang,m)=>[c[0]+Math.cos(b+ang)*m,c[1]-drop*m*(.4+.6*m/l)*Math.cos(ang*.45),c[2]+Math.sin(b+ang)*m],n=[Math.cos(b)*.25,.93,Math.sin(b)*.25],dark=tone.map(v=>v*.72)
   if(lod===1){for(const [ang,m,half]of [[-1.4,.74,.42],[0,1,.40],[1.4,.74,.42]]){const tip=pt(ang,l*m);tri(c,pt(ang-half,l*m*.62),tip,n,dark,tone,tone);tri(c,tip,pt(ang+half,l*m*.62),n,dark,tone,tone)}continue}
   if(lod===2){const f=pt(0,l*.94),mid=tone.map(v=>v*.92);tri(c,pt(-1.15,l*.72),f,n,dark,mid,mid);tri(c,f,pt(1.15,l*.72),n,dark,mid,mid);continue}
   for(const [ang,m]of [[-1.75,.62],[-.88,.88],[0,1],[.88,.88],[1.75,.62]]){
    const tip=pt(ang,l*m),side=[pt(ang-.30,l*m*.60),pt(ang+.30,l*m*.60)],vein=pt(ang,l*m*.55);vein[1]-=.008
    tri(c,side[0],vein,n,dark,tone,dark);tri(side[0],tip,vein,n,tone,tone,dark);tri(c,vein,side[1],n,dark,dark,tone);tri(vein,tip,side[1],n,dark,tone,tone)
   }
  }
 }
 const g=new T.BufferGeometry();for(const [k,v]of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(v,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g
}
export function stageGarden(scene,light,ground){
 const root=new T.Group();root.name='ポップアップステージ北の庭';scene.add(root)
 const m=accessMaterials(light).pavement
 m.fragmentShader=m.fragmentShader.replace('base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',`
    float inBed=base.r,shadeBed=base.g;
    vec2 g1=mat2(.829,.559,-.559,.829)*P.xz,g2=mat2(.391,-.920,.920,.391)*P.xz;
    float patchA=texture2D(grain,g1*.043).g*.62+texture2D(grain,g2*.137).g*.38;
    float bladeA=texture2D(grain,g1*1.93).g*.5+texture2D(grain,g2*3.7).r*.5;
    float closeBed=1.-smoothstep(5.,24.,length(cameraPosition-P));
    float grassy=smoothstep(.34,.52,patchA+.10*(bladeA-.5)*closeBed)*smoothstep(.22,.62,inBed+.32*(patchA-.47));
    vec3 dirtBed=vec3(.452,.418,.392)*(.90+.20*patchA+closeBed*.34*(bladeA-.5));
    vec3 lawnBed=mix(vec3(.215,.300,.105),vec3(.320,.400,.150),bladeA)*(.86+.28*texture2D(grain,g2*.031).g);
    base=mix(dirtBed,lawnBed,grassy*.86)*shadeBed;`)
 m.polygonOffsetFactor=-1.5;m.polygonOffsetUnits=-8
 const spots=[],blades=[]
 let seed=60411;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 outer.forEach((ring,b)=>{
  const g=floorShape(ring,ground,.5),p=g.attributes.position,c=g.attributes.color
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);p.setY(i,p.getY(i)-.006)
   // 三つの面が接する内側の境は縁ではない。
   const edge=Math.min(...outer.map(q=>within(q,x,z)||near(q,x,z)<.02?near(q,x,z):9)),joint=b<2&&x>70&&x<73.4&&z<-277.5&&z>-289.8
   c.setXYZ(i,joint?1:Math.min(1,edge/1.7),1,1)
  }
  const o=new T.Mesh(g,m);o.name='庭の土と草 '+(b+1);root.add(o)
  const xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1])
  let row=0
  for(let z=Math.min(...zs);z<Math.max(...zs);z+=1.55,row++)for(let x=Math.min(...xs)+(row%2)*.9;x<Math.max(...xs);x+=1.8){
   const X=x+(r()-.5)*.7,Z=z+(r()-.5)*.7,k=r()
   if(within(ring,X,Z)&&near(ring,X,Z)>.75&&!under.some(q=>within(q,X,Z))&&k<.62)spots.push([X,Z,.72+.36*r(),.70+.62*r(),r()*6.283])
  }
  for(let z=Math.min(...zs);z<Math.max(...zs);z+=.42)for(let x=Math.min(...xs);x<Math.max(...xs);x+=.42){
   const X=x+(r()-.5)*.4,Z=z+(r()-.5)*.4,k=r(),d=near(ring,X,Z)
   if(k<.74&&within(ring,X,Z)&&d>.45+.5*k&&!under.some(q=>within(q,X,Z)))blades.push([X,Z,.22+.18*r(),.18+.22*r(),r()*6.283])
  }
 })
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const Q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 for(const [list,shape,name]of [[spots,[0,1,2].map(lod=>palms(8801,lod)),'低い株'],[blades,[0,1,2].map(lod=>tuft(8802,34,.013,.75,[[.29,.42,.12],[.38,.48,.17],[.24,.36,.11]],undefined,lod)),'まばらな草']])

  field(root,'ポップアップステージ北・'+name,shape,leaf,list,([x,z,w,h,a],t)=>t.compose(at.set(x,ground(x,z)-.01,z),Q.setFromAxisAngle(up,a),size.set(w*1.5,h*1.3,w*1.5)),name==='まばらな草'?120:190)
}
