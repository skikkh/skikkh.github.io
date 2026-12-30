// 014 C09「夜の地球」。短辺22枚と角を回った長辺9枚。写真の複写を使わず二色の大漁旗を作図する。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'

import {air,smooth,attachHangingFlags,windResponse,clothNormals} from './flag-weave.js'
const stock=new WeakMap()
function pattern(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=768
 const g=c.getContext('2d')
 // 公式360° 907-0、907-1と9月1日の外観。元の横長の絵を右へ90度回して上辺を吊る。
 const path=(d,color,ink,w=2)=>{
   const p=new Path2D(d)
   if(ink){g.strokeStyle=ink;g.lineWidth=w;g.stroke(p)}
   if(color){g.fillStyle=color;g.fill(p)}
 }
 const type=(text,x,y,font,w,ink,border,size)=>{
   g.font='900 '+font+'px serif'
   g.lineWidth=size;g.strokeStyle=border;g.strokeText(text,x,y,w)
   g.fillStyle=ink;g.fillText(text,x,y,w)
 }
 g.scale(2,2)
 for(let fish=0;fish<2;fish++){
   g.save();g.translate((fish+1)*256,0);g.rotate(Math.PI/2)
   g.beginPath();g.rect(0,0,384,256);g.clip()
   g.lineJoin='round';g.lineCap='round';g.textAlign='center';g.textBaseline='middle'
   g.fillStyle=fish?'#fff6e9':'#d74a86';g.fillRect(0,0,384,256)
   if(fish){
     g.fillStyle='#f2b553'
     for(let i=0;i<19;i++){
       const a=i*Math.PI*2/19
       g.beginPath();g.moveTo(202,120);g.arc(202,120,340,a,a+.16);g.fill()
     }
     path('M13 -2L77 57L105 0M95 0L145 14L123 40Z','#ca3d72','#fff2e0')
     const body='M187 47Q209 64 207 88L249 87L226 113L258 130L246 144L295 207L226 202Q159 178 159 115Q158 74 187 47'
     path(body,'#d63d44','#fff2de',5)
     g.save();g.clip(new Path2D(body));g.strokeStyle='#ffe4df';g.lineWidth=1.8
     for(let j=0;j<12;j++)for(let i=0;i<9;i++){
       g.beginPath();g.arc(161+i*11+(j%2)*5,127+j*7,6,.31,2.87);g.stroke()
     }
     g.restore()
     path('M161 104Q186 144 208 90M206 83L189 87M199 112Q201 128 229 132L210 111Z',null,'#fff6f0',3)
     g.beginPath();g.arc(184,84,7,0,2*Math.PI);g.stroke()
     g.beginPath();g.arc(184,84,3,0,2*Math.PI);g.fillStyle='#49273c';g.fill()
   }else{
     // 桃地、大字の間の船首と帆、右上の霞。
     path('M95 98Q190 161 287 86L242 223H128Z','#c98c49','#efd68f',4)
     path('M142 45Q121 105 153 159L221 164Q195 96 217 54Z','#e0b762','#ffe0a3',3)
     path('M152 73L209 71L207 124L148 115Z','#cc4239','#ecbe83')
     path('M296 -7H398V73H270Q253 64 270 56H339Q355 49 339 41H246Q231 31 246 23H315Q329 15 296 -7','#458ac4','#fff5ee',4)
     type('宝',179,98,36,39,'#34253d','#fff5ec',3)
   }
   for(let i=0;i<2;i++){
     g.save()
     if(i){g.translate(384,0);g.scale(-1,1)}
     path('M-5 146Q23 120 44 154Q33 148 27 153Q62 190 94 187Q127 199 211 259H-5Z',i?'#357fbc':'#344486','#f9f1ea',6)
     path('M-5 197Q50 171 88 210Q68 188 42 211Q120 203 210 246L219 262H-6Z','#384783','#fff5ef',4)
     for(let j=0;j<4;j++)path('M-4 '+(214+j*12)+'Q46 '+(185+j*8)+' 150 '+(248+j*7),null,'#ffefeb',2)
     g.restore()
   }
   const fill=fish?'#eb824c':'#ffe551',line=fish?'#683543':'#72273e'
   for(const [v,x,y] of [['大',92,99],['漁',265,130]]){
     type(v,x,y,117,120,fill,'#fff5e7',13)
     type(v,x,y,117,120,fill,line,7)
   }
   if(fish)type('歓　迎',249,37,31,100,'#34253d','#fff3ee',3)
   else{
     path('M340 14Q357 79 334 150L371 155Q392 83 376 9Z','#d74b48','#fff5ed',3)
     type('歓',360,40,25,28,'#352136','#ffefe5',2)
     type('迎',354,129,25,28,'#352136','#ffefe5',2)
   }
   type('石川県漁協輪島支所',192,224,29,266,'#302843','#fff3ed',4)
   g.restore()
 }
 const t=new T.CanvasTexture(c);t.anisotropy=4
 return t
}
const check='if(any(isnan(result))'
// li8Mvd7u5G4 193.75・196.60秒。看板前の白い照り返し。地表と通行のデータは読取のみ。
function wash(root,light,ground){
 const g=new T.PlaneGeometry(17.4,6.3,18,7)
 g.rotateX(-Math.PI/2).translate(8.175,0,-40.23)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   const y=ground(24.303709+.97171229*x-.23616767*z,-200.0357+.23616767*x+.97171229*z)
   if(!Number.isFinite(y)||Math.abs(y)>.13)return
   p.setY(i,y+.006)
 }
 const {night,after,captureFloor,grain}=light.uniforms
 const mat=new T.ShaderMaterial({
   uniforms:{night,after,captureFloor,grain},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`
    varying vec2 q,w;
    void main(){
      vec4 v=modelMatrix*vec4(position,1.);
      q=position.xz;
      w=v.xz;
      gl_Position=projectionMatrix*viewMatrix*v;
    }`,
   fragmentShader:`
    varying vec2 q,w;
    uniform float night,after,captureFloor;
    uniform sampler2D grain;
    void main(){
      if(captureFloor>.002)discard;
      float strength=max(night,smoothstep(.2,.8,after))*(1.-smoothstep(46.,95.,distance(w,cameraPosition.xz)));
      vec2 d=vec2(abs(q.x-8.175),-37.09-q.y);
      float area=1.-smoothstep(5.1,8.69,d.x);
      area*=smoothstep(0.,1.75,d.y)*(1.-smoothstep(2.65,6.26,d.y));
      float s=min(min(abs(q.x-12.575),abs(q.x-9.99)),abs(q.x-7.525));
      float loss=.91+.09*texture2D(grain,w*2.3).r;
      gl_FragColor=vec4(vec3(.482,.465,.439)*strength*area*loss*(.92+.08*exp(-s*s)),1.);
    }`})
 const mesh=new T.Mesh(g,mat)
 mesh.name='第16便014 白灯の照り返し'
 mesh.renderOrder=-8
 root.add(mesh)
}
// 上辺で吊る大漁旗。風の法線成分は面圧、接線成分は横ずれとして分ける。
// 下段は壁で遮られ、上段と角を回った面では同じ流速でも裾の開きが異なる。
const trace=[
 [0.0,-106,298,30,-357,368,30,-292,220,30,-178,241,306,-77,343,560,-199,180,503,156,264,580,76,91,375,-44,15,426,254,159,580],
 [0.15,-99,308,30,-356,398,30,-220,240,30,-188,226,328,-67,340,550,-193,178,498,139,260,580,100,88,364,-25,15,431,250,155,580],
 [0.3,-93,314,30,-356,406,30,-158,246,30,-202,209,342,-54,336,536,-188,176,496,118,248,580,118,86,355,-16,15,432,239,146,580],
 [0.45,-89,320,30,-358,395,30,-112,242,30,-215,193,353,-41,333,522,-184,177,497,98,232,580,130,83,347,-9,16,432,233,137,580],
 [0.6,-84,334,30,-356,385,30,-69,244,30,-223,180,367,-30,330,514,-180,181,506,85,212,580,142,83,343,12,22,442,242,136,580],
 [0.75,-77,346,30,-350,383,30,-34,250,30,-225,169,381,-16,328,508,-183,189,521,77,195,580,151,87,353,46,32,454,272,139,580],
 [0.9,-68,348,30,-330,383,30,-22,266,30,-192,178,400,19,335,499,-180,204,544,96,197,580,187,103,383,131,54,479,360,144,580],
 [1.05,-58,349,30,-303,389,30,-18,272,30,-153,188,413,56,341,489,-180,216,563,106,198,580,220,118,411,188,68,492,432,141,580],
 [1.2,-51,345,30,-274,397,30,-3,276,30,-114,196,420,91,345,475,-176,222,571,114,198,580,250,126,423,231,77,495,482,132,580],
 [1.35,-50,339,30,-250,404,30,13,290,30,-78,206,425,128,351,461,-162,227,574,133,204,580,287,133,431,283,87,499,539,125,580],
 [1.47,-50,337,30,-235,403,30,21,296,30,-62,202,435,151,352,452,-165,223,570,121,198,580,291,135,434,289,89,500,556,118,580],
 [1.65,-66,338,30,-260,401,30,8,295,30,-76,200,448,178,356,445,-150,228,574,142,202,580,310,141,442,303,96,510,602,114,578],
 [1.8,-81,337,30,-306,405,30,-4,281,30,-92,200,453,192,354,444,-151,225,570,135,193,580,301,143,449,276,96,521,616,114,580],
 [1.95,-93,332,30,-354,406,30,-14,262,30,-107,204,459,206,354,444,-146,224,568,138,190,580,309,147,457,265,101,536,640,116,580],
 [2.1,-101,323,30,-393,407,30,-16,253,30,-117,205,462,215,354,449,-141,225,568,146,186,580,317,149,459,252,105,551,658,122,580],
 [2.25,-109,317,30,-426,409,30,-20,253,30,-113,205,462,227,356,455,-123,227,569,200,183,580,337,152,461,267,112,560,677,128,580],
 [2.4,-113,315,30,-452,400,30,-23,253,30,-106,201,459,240,358,459,-101,231,570,262,174,580,364,156,462,294,120,565,696,134,580],
 [2.55,-109,319,31,-462,388,30,-24,253,30,-98,191,451,234,349,471,-110,220,558,269,141,580,344,152,461,249,112,566,667,147,580],
 [2.7,-107,323,33,-475,375,30,-32,263,30,-88,190,449,243,351,475,-87,224,560,323,124,576,369,157,465,284,120,569,684,151,580],
 [2.85,-103,330,41,-494,368,30,-46,277,30,-80,192,452,252,354,480,-58,228,560,389,111,559,390,163,472,328,128,570,703,156,580]
]
// li8Mvd7u5G4 193.75〜196.60秒。下段2〜5、7〜12枚目。0列は秒。後は横mm、平均傾斜と曲がりの千分の1ラジアン。
// 看板と上端の画角から裾を再投影。奥行は一意に定まらないので、既存2時点の推定を弱い重みで残す。
const lowerSlot=[-1,1,4,7,10,-1,13,16,19,22,25,28]
// 同じ映像の上段・中段と下段の左隅、6枚目の見える縁。上・中の巻いた旗は端の概算。
// 左隅は1.47秒以後に枠外になるため、風荷重へなだらかに戻す。
const corner=[
 [0,-368,583,800,97,250,390,84,269,455,166,289,1600,89,174,783,-178,419,132,419,365,800,58,153,406,430,306,1600,159,12,764,-259,557,800,8,305,25],
 [0.75,-290,638,61,95,338,336,81,353,233,200,315,1600,70,265,768,-174,401,103,410,413,800,57,165,395,430,199,1600,171,12,789,-275,632,800,-76,222,25],
 [1.47,-272,830,25,98,286,394,89,334,679,229,259,1600,104,382,800,-159,311,42,382,497,800,60,172,559,430,115,1600,303,31,800,-260,687,800,68,236,49],
 [2.1,-272,830,25,99,356,406,102,393,800,200,151,1581,154,401,800,-159,311,42,407,502,800,106,61,680,430,116,1600,370,41,800,-260,687,800,11,286,25],
 [2.85,-272,830,25,101,378,476,130,478,800,281,313,1600,132,419,800,-159,311,42,394,520,800,109,87,737,430,134,1600,448,172,800,-260,687,800,68,317,256]
]
function atTime(frames,t){
 let i=0
 while(i+2<frames.length&&frames[i+1][0]<t)i++
 return i
}
// オーバーシュートで測定外の位置を作らない単調な3次補間
function slope(a,b){return a*b>0?2*a*b/(a+b):0}
function tracked(frames,i,k,t){
 const a=frames[i],b=frames[i+1],h=b[0]-a[0]
 const f=Math.min(1,Math.max(0,(t-a[0])/h))
 const d=(b[k]-a[k])/h
 const m=i?slope((a[k]-frames[i-1][k])/(a[0]-frames[i-1][0]),d):0
 const n=i+2<frames.length?slope(d,(frames[i+2][k]-b[k])/(frames[i+2][0]-b[0])):0
 return a[k]+(b[k]-a[k])*smooth(f)+h*f*(1-f)*(m*(1-f)-n*f)
}
// 折れた列の左右の格子点は上隣と内隣からの距離を保つ。
// 中央線と固定辺を動かさず、2つの球の交円で予測位置に一番近い点を使う。
function lattice(p,base,height,width){
 const dy=height/9
 for(let j=1;j<=9;j++)for(let s=-1;s<=1;s+=2){
   let k=base+21*j+9
   for(let i=1;i<=3;i++){
     const b=k
     k+=s*3
     const a=k-21
     const dx=p[b]-p[a],dy0=p[b+1]-p[a+1],dz=p[b+2]-p[a+2]
     const d2=Math.max(1e-12,dx*dx+dy0*dy0+dz*dz)
     const t=(d2+dy*dy-width*width)/(2*d2)
     const x=p[k]-p[a],y=p[k+1]-p[a+1],z=p[k+2]-p[a+2]
     const along=(x*dx+y*dy0+z*dz)/d2
     const nx=x-along*dx,ny=y-along*dy0,nz=z-along*dz
     const r=Math.sqrt(Math.max(0,dy*dy-t*t*d2)/Math.max(1e-12,nx*nx+ny*ny+nz*nz))
     p[k]=p[a]+t*dx+r*nx
     p[k+1]=p[a+1]+t*dy0+r*ny
     p[k+2]=p[a+2]+t*dz+r*nz
   }
 }
}
function hangingMotion(light,root,mesh,list){
 const g=mesh.geometry,{position,normal}=g.attributes
 const p=position.array,n=normal.array
 const wind=windResponse(light,root.rotation.y,-1.13,3.7)
 const mat=new T.Matrix4(),view=new T.Frustum(),eye=new T.Vector3()
 g.computeBoundingBox();g.boundingBox.expandByScalar(2)
 g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 let last,wasNight,start,shadowAt,shadowNight
 attachHangingFlags(light,camera=>{
   const t=light.uniforms.time.value,night=!!light.uniforms.night.value
   if(!Number.isFinite(t)||!mesh.visible||last===t&&wasNight===night)return
   let node=root
   while(node&&!node.isScene){if(!node.visible)return;node=node.parent}
   if(!node)return
   eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(mat.copy(mesh.matrixWorld).invert())
   const d=eye.distanceToSquared(g.boundingSphere.center)
   if(!camera.isArrayCamera){
     mat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
     view.setFromProjectionMatrix(mat,camera.coordinateSystem,camera.reversedDepth)
     if(!view.intersectsBox(g.boundingBox))return
     if(d>65*65&&t>=last&&t-last<1/20-1e-6&&wasNight===night)return
   }
   // light.update が影用の平行投影を本画面より先に描く。影の位置から観察開始を決めない。
   // 同一時刻の2枚目の影は1枚目を使い、本画面には入場時点の決定を必ず残す。
   const shadow=camera.isOrthographicCamera
   if(shadow&&shadowAt===t&&shadowNight===night)return
   if(!shadow&&(!night||t<last||light.flagWind))start=undefined
   if(night&&!light.flagWind&&start===undefined&&d<=36*36&&!camera.isOrthographicCamera){
     // 遠くから同じ夜のまま接近したら、近景に入る境目ではなく、その後0.68秒かけて拘束する。
     start=t+(wasNight&&t>=last?.68:0)
   }
   if(shadow){shadowAt=t;shadowNight=night}
   else{last=t;wasNight=night;shadowAt=undefined}
   const flow=wind(t),vx=Math.cos(flow.heading),vz=Math.sin(flow.heading)
   const age=start===undefined||!night||light.flagWind||t<last?-1:t-start
   const weight=smooth(1+age/.68)*smooth(1-(age-2.85)/.85)
   const sample=atTime(trace,age),top=atTime(corner,age)
   for(const f of list){
     const {u,side,base,height,tilt}=f
     const length=height+.009
     const across=side?vz:vx,out=side?vx:-vz
     const id=f.index*.719+u*1.76
     const phase=t+u*.121
     const gust=1+.31*air(.73*phase)+.16*air(1.32*phase+5)+.11*air(t*2.8+id)
     const speed=flow.speed*gust
     const pressure=.5*1.225*speed*speed
     const load=pressure/(pressure+2.1)
     const lower=f.level===2
     const exposure=lower?.36:1
     // 同じ横材では風向が急変しない。隣同士で独立なのは細かい折れだけ。
     const common=flow.speed**2/(flow.speed**2+3.43)
     const turn=common*exposure*(across*.25+.165*air(t*.95+.03*u-1)+.009*air(t*1.73+id))
     // 側面下段の風圧は壁に垂直な風速成分の二乗に応じて弱め、細かな波にも壁の遮りを適用する。
     const incidence=Math.max(0,out)
     const force=load*exposure*incidence*(side&&lower?incidence:1)*(.64+tilt*.73+.37*air(phase*.85+id))
     const left=f.index===0||f.index===5||f.index===10
     const roll=f.index===3||f.index===8
     const frames=f.measured?trace:corner
     const time=f.measured?sample:top
     const tip=f.measured?lowerSlot[f.index-10]:1+3*(f.index===15?11:f.index)
     const measured=side?0:left?weight*smooth((2.32-age)/.85):weight
     // 中段右から2枚目。巻いて見える縁の5時点に合わせ、隣の幕を横切らないよう
     // 横の絞りと縦の折返しを同時に解いた近似。隠れた裾中央の実測位置ではない。
     const tucked=f.index===8&&measured>0
     const drift=tucked?0.3899:measured?.001*tracked(frames,time,tip,age):0
     const slope=measured?.001*tracked(frames,time,tip+1,age):0
     const incline=tucked?-0.0423+0.9407*slope:slope
     const curve=tucked?1.9189:measured?.001*tracked(frames,time,tip+2,age):0
     // 風下の隣の裾に近づくと、縁を中央に寄せ、その分を奥行方向に折る。
     // 固定点から裾へ二次で寄せる。各段の縦糸長は傾いた後も一定とする。
     const end=drift*measured+length*turn*(1-measured)
     const gap=!side&&!left&&f.index!==1&&f.index!==6?p[base-3]-p[base]-end:1
     const width=(p[base+(side?2:0)]-p[base+18+(side?2:0)])/6
     const wrap=tucked?0.1123:roll?.065:f.index===10?.125:f.index===0?.071:.022
     const take=side?0:Math.min(.158,Math.max((lower?.012:0)*load+wrap*measured,(.049-gap)/3))
     const ridge=Math.sqrt(Math.max(0,take*(2*width-take)))
     let previous=0
     for(let j=1;j<=9;j++){
       const v=j/9,delay=v*length/(1.1+.7*speed)
       const eddy=air(3.1*(t-delay)+id)
       const ripple=air(5.37*(t-delay)+3.12*id)
       const step=length/9
       // 測定した裾位置は上から緩やかに曲げてつなぐ。自由形状では風が弱まると重力方向へ戻る。
       const dx=length*turn*v*(.72+.28*v)+load*v*(.011*eddy+.004*ripple)
       const x=dx+(drift*v*(tucked?0.8078+0.1922*v:.7+.3*v)-dx)*measured
       const advance=x-previous
       previous=x
       for(let i=0;i<=6;i++){
         const along=advance+(i-3)*take*(roll?1/9:(2*j-1)/81)
         const k=base+3*(j*7+i),s=i/6
         const crease=.011*Math.sin(6.283*s+id+v)+.006*Math.sin(12.566*s+id*.68-2*v)
         const pressureAngle=force*(.67+.58*v)+load*(side&&lower?exposure:1)*(.162*eddy+.091*ripple+.032*(s-.5))+crease
         const arc=tucked?(j-.5)*Math.PI*4.0186/9+0.0955:(j-.5)*Math.PI*2/9
         const angle=incline+curve*Math.sin(arc)+crease*(s-.5)
         const target=pressureAngle*(1-measured)+measured*angle
         const depth=Math.min(roll?1.52:1.43,Math.max(.003-(roll?1.30:.60)*measured,target))
         const drop=Math.sqrt(Math.max(0,step*step-along*along))
         const bend=Math.min(drop*.998,drop*Math.sin(depth)+(i%2?0:ridge*(roll?.27/9+.73*(Math.sqrt(j)-Math.sqrt(j-1))/3:1/9)))
         const h=side?k+2:k,d=side?k:k+2
         p[h]=p[h-21]+along
         p[k+1]=p[k+1-21]-Math.sqrt(Math.max(0,drop*drop-bend*bend))
         p[d]=p[d-21]+(side?1:-1)*bend
       }
     }
     lattice(p,base,length,width)
     clothNormals(p,n,base,7,10)
   }
   position.needsUpdate=true;normal.needsUpdate=true
 })
}
function build(light,ground){
 const root=new T.Group()
 root.name='第16便014 短辺'
 root.position.set(24.303709,0,-200.0357)
 root.rotation.y=-Math.atan2(.23616767,.97171229)
 const pos=[],uv=[],ind=[],list=[]
 function hang(u,y,width,h,variant,shift0,shift1,tilt,side=false,measured=false){
   const index=list.length
   list.push({u,side,index,base:pos.length,height:h,tilt,shift0,shift1,measured,level:y>6?0:y>4?1:2})
   const base=pos.length/3
   // 布の上辺を固定。下端のずれは正面へ射影した実測値。しわと風下の奥行は近似。
   for(let j=0;j<=9;j++)for(let i=0;i<=6;i++){
     const a=i/6,b=j/9
     const edge=.5-a
     const shift=side?0:shift0
     const d=side?.11:tilt
     const along=u+edge*width+shift*b
     const high=y+.009-b*Math.sqrt((h+.009)**2-shift**2-d*d)
     if(side)pos.push(16.39+b*d,high,along)
     else pos.push(along,high,-37.155-b*d)
     uv.push((variant+.01+a*.98)*.5,1-b)
     if(i<6&&j<9){
       const k=base+7*j+i
       ind.push(k,k+7,k+1,k+7,k+8,k+1)
     }
   }
 }
 // 上端を横材の中へ9mm寄せて折れを固定。
 // 上段・中段の奥行は既存の写真の推定値を風当たりの係数に使う。
 const above=[15.41,4.72,3.45,2.2,.95]
 for(const [row,y]of [[0,7.036],[1,5.103]]){
   above.forEach((u,i)=>{
     const shift=row?[0,-.08,.31,0,.22][i]:[.22,-.07,.32,.04,-.09][i]
     const depth=row?[.11,.1,.73,.1,.29][i]:[.51,.12,.94,.23,.57][i]
     hang(u,y,i?1.14:1.24,1.825,(Math.max(0,i-1)+row)%2,shift,shift,depth)
   })
 }
 const down=[15.43,13.97,12.58,11.22,9.94,8.58,7.34,6.05,4.76,3.45,2.16,.92]
 const a=[0,-.048,-.271,-.26,-.247,0,-.126,-.288,-.052,.023,-.137,-.131]
 const b=[0,.031,-.34,-.098,-.196,0,.171,-.195,.072,.254,.091,.226]
 down.forEach((u,i)=>hang(u,3.195,i<4?1.192:1.131,1.79,i%2,a[i],b[i],i===0?.64:.19,false,i!==0&&i!==5))
 // 公式360° 904-4。側面の右隅は奥行−37.03、次の支柱は−34.28。中央上の桃地は9月1日の別角度で確認。
 for(const [row,y]of [7.036,5.103,3.195].entries()){
   for(const [i,z] of [-33.64,-35.023,-36.35].entries()){
     hang(z,y,1.16,row===2?1.79:1.825,(row+i+1)%2,0,0,.52,true)
   }
 }
 const g=new T.BufferGeometry()
 for(const [key,v,s]of [['position',pos,3],['uv',uv,2],['nuriEnd',pos,3]])g.setAttribute(key,new T.Float32BufferAttribute(v,s))
 g.setIndex(ind);g.computeVertexNormals()
 const paint=light.material(10,pattern(),[1,1,1])
 // 既存のWebGPU変換表と属性構成を保つ。頂点と法線は描画前に同時更新し、シェーダーの補間量は常に0。
 paint.uniforms.nuriTime={value:0}
 paint.vertexShader='attribute vec3 nuriEnd;uniform float nuriTime;\n'+paint.vertexShader.replace('vec4(position,1.)','vec4(mix(position,nuriEnd,nuriTime),1.)')
 paint.fragmentShader=paint.fragmentShader.replace(check,`
  float nuriFrame=.8+.2*abs(dot(view,n));
  vec3 ink=texture2D(tex,U).rgb;
  ink=mix(ink,vec3(dot(ink,vec3(.26,.57,.17))),.19+.072*power);
  ink+=vec3(.04,.034,.025)*power;
  float foldLight=.73+.27*abs(dot(n,normalize(vec3(.42,.48,-.77))));
  result=mix(result,ink*foldLight*(.71+.27*power)*nuriFrame,.68+.32*power);
  `+check)
 const flags=new T.Mesh(g,paint)
 hangingMotion(light,root,flags,list)
 flags.name='夜の地球・大漁旗31枚'
 root.add(flags)
 const lamp=light.material(10,null,[1,1,1])
 lamp.fragmentShader=lamp.fragmentShader.replace(check,'if(col.r>.68)result+=vec3(3.26,3.6,4.05)*power;\n  '+check)
 const box=batch(root,lamp)
 // 看板の上下端。実測した枠の内周と面板の段差。
 for(const y of [3.684,7.039])box(9.969,y,-37.098,8.876,.022,.032,0x44434a)
 for(const u of [12.575,9.99,7.525]){
   box(u,7.27,-37.068,.047,.245,.063,0x282936)
   box(u,7.393,-37.447,.051,.054,.81,0x24252c)
   box(u,7.397,-37.851,.307,.13,.203,0x404044,0,-.38)
   box(u,7.328,-37.822,.261,.021,.167,0xe8e8da,0,-.38)
 }
 for(const y of [3.235,5.138,7.071]){
   for(const [x,width]of y<4?[[8.174,16.29]]:[[15.37,1.81],[2.737,5.31]])box(x,y,-37.134,width,.071,.074,0x24242a)
 }
 // 側面は黒い柱の外で細い吊り線が旗の上辺を通る。旗端の留め点を同じ集合に加える。
 for(const y of [3.204,5.112,7.045]){
   box(16.39,y,-34.85,.014,.014,4.42,0x464649)
   for(const z of [-37.035,-34.284,-32.503])box(16.352,y,z,.094,.031,.036,0x494b51)
 }
 for(const f of list)for(const i of [0,6]){
   const k=f.base+i*3
   box(pos[k],pos[k+1],pos[k+2],.025,.049,.023,0x4a4a51)
 }
 box.add().name='第16便014 看板上の白灯と幕の横材'
 wash(root,light,ground)
 return root
}
export function nuriFlags(meshes,light,ground){
 const m=meshes.find(q=>q.userData.label==='3-6-0')
 if(!m)return
 if(!stock.has(light))stock.set(light,build(light,ground))
 m.add(stock.get(light))
 // 既存の看板に上からの白色の配光を重ねる。外壁全体や隣の別棟へ回り込ませない。
 const mat=m.material
 if(!mat.fragmentShader.includes('nuriFrame')){
   mat.fragmentShader=mat.fragmentShader.replace(check,`
  if(P.y>3.66&&P.y<7.07){
    vec2 nuriFrame=P.xz-vec2(24.303709,-200.0357);
    float u=dot(nuriFrame,vec2(.97171229,.23616767));
    float front=dot(nuriFrame,vec2(-.23616767,.97171229));
    if(abs(front+37.083)<.053&&u>5.52&&u<14.4){
      float r=min(min(abs(u-12.575),abs(u-9.99)),abs(u-7.525));
      float y=7.04-P.y;
      float gloss=exp(-2.4*r*r-.96*y*y);
      result=mix(mix(result,base*.82,.54),base*(1.184+.204*gloss)+vec3(.069+.642*gloss),power);
    }
  }
  `+check)
   mat.needsUpdate=true
 }
}
