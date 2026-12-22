// P18 柱を覆う縦の葉軸。個別の幅・色は会期4Kの近景からの近似。
import * as T from './lib/three.module.min.js'

export function emiratesFibres(root,light,positions){
 const columns=positions.length/(3*48),perColumn=288
 const geometry=new T.BoxGeometry(1,1,1)
 const material=light.material(5,null,[1,.965,.955])
 // 同色の葉軸でも、表面の変化が同じ高さに並ばないよう個材の位置を使う。
 material.vertexShader='varying float reedSeed18;\n'+material.vertexShader.replace('  col=vec3(1.);',`
   reedSeed18=0.;
   #ifdef USE_INSTANCING
   reedSeed18=fract(sin(dot(instanceMatrix[3].xz,vec2(127.1,311.7)))*43758.5453);
   #endif
   col=vec3(1.);`)
 material.fragmentShader='varying float reedSeed18;\n'+material.fragmentShader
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
   base*=1.+.14*grain18+.04*shortGrain18-.13*fleck18;`)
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
   result+=base*vec3(.34,.305,.27)*(1.-power)+base*(vec3(.18,.12,.07)+vec3(.36,.29,.18)*lowerGlow18)*night;
   if(any(isnan(result))`)
 const mesh=new T.InstancedMesh(geometry,material,columns*perColumn)
 mesh.name='P18 一本ずつのヤシ材'
 const matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3()
 const rotation=new T.Quaternion(),axis=new T.Vector3(0,1,0),leanAxis=new T.Vector3(0,0,1),lean=new T.Quaternion(),color=new T.Color()
 const shades=[0xb59b7c,0xc8ad8d,0xd2bc9b,0xe1caa9,0xae9272,0xc1a989,0xe5d1b1,0x967b5f]
 const centers=new Float32Array(columns*4)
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
  }
 }
 mesh.computeBoundingSphere()
 root.add(mesh)

 // 葉軸の短い重なりを共通の薄面から生成。個別の長さ・位置は実測ではない。
 // 4本に1本、3高さに限り、画面全体の形状量を抑える。
 const overlapGeometry=new T.PlaneGeometry(1,1)
 const overlap=new T.InstancedMesh(overlapGeometry,material,columns*72*3)
 let overlapCount=0
 for(let column=0;column<columns;column++){
  const k=column*4,cx=centers[k],cz=centers[k+1],r=centers[k+2],top=centers[k+3]
  for(let j=0;j<72;j++){
   const hash=((column*353+j*131+j*j*17)>>>0)
   const strand=j*4+hash%4,a=strand*Math.PI*2/perColumn
   const width=(2*Math.PI*r/perColumn)*(.58+(hash%28)/100)
   for(let n=0;n<3;n++){
    const other=((hash+n*379+((hash+n*73)%97)*37)>>>0)
    const y=top*(.12+n*.28+(other%100)*.0014)
    const len=Math.min(.32+(other%59)*.01,2*Math.min(y,top-y))
    if(len<.05)continue
    position.set(cx+(r+.024)*Math.sin(a),y,cz+(r+.024)*Math.cos(a))
    scale.set(width,len,1);rotation.setFromAxisAngle(axis,a)
    overlap.setMatrixAt(overlapCount,matrix.compose(position,rotation,scale))
    color.set(shades[(other>>>2)%shades.length]).convertLinearToSRGB()
    overlap.setColorAt(overlapCount++,color)
   }
  }
 }
 overlap.count=overlapCount;overlap.name='P18 葉軸の重なり'
 overlap.computeBoundingSphere();root.add(overlap)

 // 写真で葉軸の前を横切る金属輪。24分割の共通形状を使い、柱ごとに高さを制限。
 let count=0
 for(let column=0;column<columns;column++)count+=Math.max(0,Math.floor((centers[column*4+3]-.05)/.2))
 const ringGeometry=new T.CylinderGeometry(1,1,1,24,1,true)
 const ringMaterial=light.material(10,null,[.47,.44,.41])
 const rings=new T.InstancedMesh(ringGeometry,ringMaterial,count)
 // 輪の締結金具は会期映像で確認できる。各輪での方位と寸法は近似。
 const clampGeometry=new T.BoxGeometry(1,1,1)
 const clampMaterial=light.material(10,null,[.2,.19,.18])
 const clamps=new T.InstancedMesh(clampGeometry,clampMaterial,count)
 let index=0
 rotation.identity()
 for(let column=0;column<columns;column++){
  const k=column*4,r=centers[k+2]+.036,top=centers[k+3]
  const n=Math.max(0,Math.floor((top-.05)/.2))
  for(let j=1;j<=n;j++){
   position.set(centers[k],.2*j,centers[k+1]);scale.set(r,.012,r)
   rings.setMatrixAt(index,matrix.compose(position,rotation,scale))
   const a=(column*2.39996)+(j%7-3)*.018
   position.set(centers[k]+r*Math.sin(a),.2*j,centers[k+1]+r*Math.cos(a))
   scale.set(.052,.028,.024);rotation.setFromAxisAngle(axis,a)
   clamps.setMatrixAt(index++,matrix.compose(position,rotation,scale))
   rotation.identity()
  }
 }
 rings.count=index
 rings.name='P18 柱を締める金属輪'
 rings.computeBoundingSphere()
 root.add(rings)
 clamps.count=index;clamps.name='P18 輪の締結金具'
 clamps.computeBoundingSphere();root.add(clamps)
}
