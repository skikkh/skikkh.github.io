// P18 柱を覆う縦の葉軸。個別の幅・色は会期4Kの近景からの近似。
import * as T from './lib/three.module.min.js'
import {emiratesRoof,emiratesRoofAt,emiratesLamps} from './emirates-interior-data.js'

// 柱に当たる天井灯。位置と点灯は夜景から、向きは真下とみなした近似。
const lamps=emiratesLamps.flatMap(([u,lit])=>lit.map(v=>[u,v,emiratesRoofAt(u)-(u<-8?.62:.32)]))
// 前面と両側面だけの細い材。柱の芯に隠れる背面と、上下の小口は作らない。
function reed(){
 const g=new T.BufferGeometry(),p=[],n=[],uv=[]
 const face=(a,b,c,d,m,u)=>{for(const [q,s,t] of [[a,u[0],0],[b,u[1],0],[c,u[1],1],[a,u[0],0],[c,u[1],1],[d,u[0],1]]){p.push(...q);n.push(...m);uv.push(s,t)}}
 const x=.5,y=.5,z=.5
 face([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[0,0,1],[0,1])
 face([x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],[1,0,0],[.98,1])
 face([-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],[-1,0,0],[0,.02])
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 return g
}
// 輪を締める金具。会期4K 60秒では黒い小片が2個向き合い、間を細いボルトが渡る。
function clampShape(){
 const g=new T.BufferGeometry(),p=[],n=[],c=[]
 const box=(x,w,h,d,k)=>{
  const a=x-w/2,b=x+w/2,t=h/2
  for(const [q,m] of [[[[a,-t,d],[b,-t,d],[b,t,d],[a,t,d]],[0,0,1]],[[[b,-t,d],[b,-t,0],[b,t,0],[b,t,d]],[1,0,0]],[[[a,-t,0],[a,-t,d],[a,t,d],[a,t,0]],[-1,0,0]],[[[a,t,d],[b,t,d],[b,t,0],[a,t,0]],[0,1,0]]])
   for(const i of [0,1,2,0,2,3]){p.push(...q[i]);n.push(...m);c.push(...k)}
 }
 box(-.041,.030,.046,.030,[.075,.07,.066]);box(.041,.030,.046,.030,[.075,.07,.066]);box(0,.062,.010,.020,[.46,.38,.16])
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
 return g
}

export function emiratesFibres(root,light,positions){
 const columns=positions.length/(3*48),perColumn=288
 const geometry=reed()
 const material=light.material(5,null,[1,.965,.955])
 // 同色の葉軸でも、表面の変化が同じ高さに並ばないよう個材の位置を使う。
 material.vertexShader='varying float reedSeed18;\nattribute vec3 lamp18;\nvarying vec3 beam18;\n'+material.vertexShader.replace('  col=vec3(1.);',`
   reedSeed18=0.;beam18=vec3(0.);
   #ifdef USE_INSTANCING
   beam18=lamp18;
   reedSeed18=fract(sin(dot(instanceMatrix[3].xz,vec2(127.1,311.7)))*43758.5453);
   #endif
   col=vec3(1.);`)
 material.fragmentShader='varying float reedSeed18;\nvarying vec3 beam18;\n'+material.fragmentShader
 // 屋根の折れを柱頭の陰に使う。
 material.fragmentShader=material.fragmentShader.replace('void main(){',`
  float head18(vec3 p){
   float u=-.900891*(p.x-269.231127)-.4340454*(p.z-88.590045),h=${emiratesRoof[0][1].toFixed(3)};
   ${emiratesRoof.slice(1).map(([b,t],i)=>{const [a,h]=emiratesRoof[i];return `h=u>${a.toFixed(3)}?mix(${h.toFixed(3)},${t.toFixed(3)},clamp((u-(${a.toFixed(3)}))/${(b-a).toFixed(3)},0.,1.)):h;`}).join('\n   ')}
   return h-p.y;
  }
  void main(){`)
 // 一律の汚れを重ねず、撮影で見える乾いた葉軸の色の差を使う。
 material.fragmentShader=material.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 material.fragmentShader=material.fragmentShader.replace('base*=.89+tile*.237;', 'base*=.97;')
 material.fragmentShader=material.fragmentShader.replace('vec3 base=tint*col;',`
   vec3 base=tint*col;
   // 材ごとの細い繊維と継ぎ目。高周波成分は離れると消し、遠景のちらつきを防ぐ。
   float seedGrain18=reedSeed18;
   float grainPhase18=U.x*7.0+sin(P.y*3.1+seedGrain18*11.)*.13;
   float grainFade18=1.-smoothstep(.18,.65,fwidth(grainPhase18));
   float grain18=(sin(grainPhase18*6.28318)+.35*sin(grainPhase18*12.566+P.y*1.9))*grainFade18;
   float shortGrain18=sin(U.x*29.+P.y*17.+seedGrain18*30.)*(1.-smoothstep(.18,.7,fwidth(U.x*4.62+P.y*2.71)));
   float fleckY18=P.y*4.5+seedGrain18*31.;
   float cell18=floor(fleckY18);
   float fleckHash18=fract(sin(cell18*74.71+seedGrain18*91.77)*43758.5453);
   float fleck18=step(.76,fleckHash18)*(1.-smoothstep(.025,.09,abs(fract(fleckY18)-.5)));
   fleck18*=1.-smoothstep(.18,.6,fwidth(fleckY18));
   base*=1.+.14*grain18+.04*shortGrain18-.13*fleck18;
   // 会期4K 25秒・60秒。輪と輪の間ごとに材が継がれ、輪のすぐ下に不揃いな上端と暗い隙間が並ぶ。
   // 段の高さ20cmは施工者の資料、材ごとの長さ・傾き・色の幅は写真からの近似。
   float tierY18=P.y*5.,tier18=floor(tierY18),rise18=fract(tierY18),tierPixel18=max(.001,fwidth(tierY18));
   float tierNear18=1.-smoothstep(.14,.60,tierPixel18);
   float one18=fract(sin(tier18*71.37+reedSeed18*613.1)*43758.5453);
   float two18=fract(sin(tier18*23.91+reedSeed18*271.7)*24634.6345);
   float gap18=.035+.30*max(0.,two18-.45);
   float cut18=smoothstep(1.-gap18-tierPixel18,1.-gap18+.004+.5*tierPixel18,rise18);
   float lean18=abs(U.x-.5+(one18-.5)*.34*(rise18-.5));
   float slit18=smoothstep(.34+.11*two18,.5,lean18)*(1.-smoothstep(.22,.85,fwidth(U.x)));
   base*=mix(.93,(.82+.36*one18)*(1.-.74*cut18),tierNear18)*(1.-.44*slit18);
   // 柱頭。屋根下面との間の陰と、その約0.3m下を屋根の勾配に沿って巻く輪（首0・首4）。
   float headGap18=head18(P),headPixel18=max(.002,fwidth(headGap18));
   base*=1.-.72*(1.-smoothstep(.03,.075+headPixel18,headGap18));
   base*=1.-.62*(1.-smoothstep(.012,.026+headPixel18,abs(headGap18-.31)))*(1.-smoothstep(.05,.22,headPixel18));`)
 material.fragmentShader=material.fragmentShader.replace('if(any(isnan(result))',`
   // 施工者が示す20cm間隔の締め輪。材の表面を横断する金属の陰を描く。
   float band18=P.y*5.;
   float pixel18=max(.001,fwidth(band18));
   float ring18=1.-smoothstep(.015,.04+.4*pixel18,abs(fract(band18+.5)-.5));
   float visible18=1.-smoothstep(.28,.9,pixel18);
   // 会期近景にある材の重なり。位置・長さは個材の測定値ではない。
   float seed18=reedSeed18;
   float jointPhase18=P.y*(1.1+.45*seed18)+seed18*9.;
   float jointWidth18=max(.001,fwidth(jointPhase18));
   float jointFade18=1.-smoothstep(.22,.7,jointWidth18);
   // 細い葉軸の途中には別の材端が重なる。寸法・位置は写真に基づく近似。
   float part18=floor(jointPhase18);
   float partTone18=fract(sin(part18*113.71+seed18*387.19)*43857.5453);
   float cutTilt18=(U.x-.5)*(.024+.040*seed18);
   float joint18=1.-smoothstep(.008,.026+.4*jointWidth18,abs(fract(jointPhase18+.5)-.5+cutTilt18));
   result*=mix(1.,.85+.30*partTone18,jointFade18);
   result*=1.-.24*joint18*jointFade18;
   result*=1.-.025*ring18*visible18;
   // 夜写真の足元側に強い暖色の照り返し。器具位置・照度は未測定。
   float lowerGlow18=1.-smoothstep(.4,6.,P.y);
   // 会期4K 30秒の柱は日向200,180,161、日陰110,90,79。黄緑に寄らないよう明るさを保って乾いた茶へ戻す。
   float reedLight18=dot(result,vec3(.3333))/max(.02,dot(base,vec3(.3333)));
   result=mix(result,base*vec3(1.03,.985,.96)*reedLight18,.8*(1.-power));
   // 天井灯の光。灯の真下から広がり、柱の面へ斜めに当たる。
   float fall18=beam18.z-P.y;
   result+=base*vec3(1.16,.88,.60)*night*beam18.x*smoothstep(.62,1.45,fall18*.36/max(.06,beam18.y))/(1.+.03*fall18*fall18);
   result+=base*vec3(.34,.305,.27)*(1.-power)+base*(vec3(.18,.12,.07)+vec3(.36,.29,.18)*lowerGlow18)*night;
   if(any(isnan(result))`)
 const mesh=new T.InstancedMesh(geometry,material,columns*perColumn)
 mesh.name='P18 一本ずつのヤシ材'
 const matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3()
 const rotation=new T.Quaternion(),axis=new T.Vector3(0,1,0),leanAxis=new T.Vector3(0,0,1),lean=new T.Quaternion(),color=new T.Color()
 const shades=[0xb59b7c,0xc8ad8d,0xd2bc9b,0xe1caa9,0xae9272,0xc1a989,0xe5d1b1,0x967b5f]
 const centers=new Float32Array(columns*4),light18=new Float32Array(columns*perColumn*3)
 for(let column=0;column<columns;column++){
  let cx=0,cz=0
  for(let j=0;j<24;j++){
   const k=3*(column*48+j*2)
   cx+=positions[k];cz+=positions[k+2]
  }
  cx/=24;cz/=24
  const first=3*column*48,r=Math.hypot(positions[first]-cx,positions[first+2]-cz)
  let top=Infinity
  for(let j=0;j<24;j++)top=Math.min(top,positions[3*(column*48+j*2+1)+1])
  centers.set([cx,cz,r,top],column*4)
  // 柱ごとに近い灯だけを残し、材の向きとの角度で強さを決める。
  const near=lamps.map(([u,v,y])=>[u-cx,v-cz,Math.max(.08,Math.hypot(u-cx,v-cz)-r),y]).filter(l=>l[2]<2.6)
  for(let j=0;j<perColumn;j++){
   const id=column*perColumn+j,a=j*Math.PI*2/perColumn
   const segment=j*24/perColumn,k=Math.floor(segment),fraction=segment-k
   const h0=positions[3*(column*48+2*k+1)+1]
   const h1=positions[3*(column*48+2*((k+1)%24)+1)+1]
   const height=h0+(h1-h0)*fraction
   // 少しずつ異なる幅と色を独立の材として表す。個材の実測ではない。
   const hash=((column*73+j*47+((j*j+column*11)%97)*13)>>>0)
   const width=(2*Math.PI*r/perColumn)*(.63+(hash%67)/100)
   position.set(cx+(r+.007)*Math.sin(a),height*.5,cz+(r+.007)*Math.cos(a))
   scale.set(width,height,.028)
   rotation.setFromAxisAngle(axis,a)
   lean.setFromAxisAngle(leanAxis,((hash>>>5)%200-100)*.00006);rotation.multiply(lean)
   mesh.setMatrixAt(id,matrix.compose(position,rotation,scale))
   color.set(shades[hash%shades.length]).convertLinearToSRGB()
   mesh.setColorAt(id,color)
   let best=0
   for(const [x,z,away,y] of near){
    const facing=Math.max(0,(x*Math.sin(a)+z*Math.cos(a))/(away+r)),s=facing*Math.exp(-.55*away)
    if(s>best){best=s;light18.set([s,away,y],id*3)}
   }
  }
 }
 geometry.setAttribute('lamp18',new T.InstancedBufferAttribute(light18,3))
 mesh.computeBoundingSphere()
 root.add(mesh)

 // 写真で葉軸の前を横切る金属輪。20分割の共通形状を使い、柱ごとに高さを制限。
 let count=0
 // 屋根下面より上の輪は隠れるので作らない。
 for(let column=0;column<columns;column++){const k=column*4;centers[k+3]=Math.min(centers[k+3],emiratesRoofAt(centers[k])-.08);count+=Math.max(0,Math.floor((centers[k+3]-.05)/.2))}
 const ringGeometry=new T.CylinderGeometry(1,1,1,20,1,true)
 const ringMaterial=light.material(10,null,[.47,.44,.41])
 const rings=new T.InstancedMesh(ringGeometry,ringMaterial,count)
 // 輪の締結金具は会期映像で確認できる。各輪での方位と寸法は近似。
 // 金具は人の目に入る高さまで。7mより上は輪の陰だけで表す。
 const clampGeometry=clampShape()
 const clampMaterial=light.material(10,null,[1,1,1],true)
 const clamps=new T.InstancedMesh(clampGeometry,clampMaterial,columns*35)
 let index=0,clampCount=0
 rotation.identity()
 for(let column=0;column<columns;column++){
  const k=column*4,r=centers[k+2]+.036,top=centers[k+3]
  const n=Math.max(0,Math.floor((top-.05)/.2))
  for(let j=1;j<=n;j++){
   position.set(centers[k],.2*j,centers[k+1]);scale.set(r,.012,r)
   rings.setMatrixAt(index,matrix.compose(position,rotation,scale))
   index++
   if(j>35)continue
   // 1本の柱では金具が縦一列に揃い、段ごとにわずかにずれる。列の方位は近似。
   const a=column*2.39996+((column*7+j*13)%5-2)*.007
   position.set(centers[k]+(r-.004)*Math.sin(a),.2*j,centers[k+1]+(r-.004)*Math.cos(a))
   scale.set(1,1,1);rotation.setFromAxisAngle(axis,a)
   clamps.setMatrixAt(clampCount++,matrix.compose(position,rotation,scale))
   rotation.identity()
  }
 }
 rings.count=index
 rings.name='P18 柱を締める金属輪'
 rings.computeBoundingSphere()
 root.add(rings)
 clamps.count=clampCount;clamps.name='P18 輪の締結金具'
 clamps.computeBoundingSphere();root.add(clamps)
}
