import {attachDetail} from './detail-assets.js'
// イタリア館 入口の二段のアーチと館名。原版の面とUVを一度だけ使い、既存の投光と重ねない。
import * as T from './lib/three.module.min.js'
const spans=[[0,2358],[2382,3204],[3312,3361],[3388,3488],[4484,4496],[4528,4540],[4560,4700],[4760,4816],[4836,4856],[10200,10202]]
const label='第18便047 イタリア館 入口の二段のアーチと館名'
const coating=`
  // 二層の白い扇形と奥の赤褐色の面は半径が異なる。MCA写真0・3、IEC写真1・3。
  vec2 stage=P.xz-vec2(-244.877,-55.3731);
  vec2 sector=vec2(dot(stage,vec2(-.2847362,.9586059)),dot(stage,vec2(-.9586059,-.2847362))-24.226);
  if(sector.y>=-.002&&P.y>.169&&P.y<6.446&&abs(n.y)<.985){
    float radius=length(sector);
    float angle=atan(sector.x,max(sector.y,.001));
    float joint=abs(fract(angle/0.19634954+.5)-.5);
    float fade=1.-smoothstep(23.,60.,dist);
    if(radius>8.147&&radius<8.209){
      // 奥壁16面。垂直の継ぎ目と上方からの光だまり。展示棚、期間展示は含めない。
      float cut=1.-smoothstep(.003,.011+fwidth(joint),joint);
      float height=P.y<3.862?3.86:6.445;
      float glow=exp(-.682*abs(P.y-height))*(.42+.97*smoothstep(.04,.43,joint));
      vec3 chestnut=vec3(.462,.143,.057);
      result=chestnut*(.346+.37*glow+.38*power+.186*base.r)*(1.-.53*fade*cut);
    }
    if(radius>9.51&&radius<9.81){
      float cornice=exp(-42.*abs(P.y-3.86));
      float edge=abs(fract(angle/0.19634954+.5)-.5)*1.872;
      float high=P.y>3.861?6.445:3.861;
      float seam=abs(edge-(high-P.y)*1.39);
      float width=fwidth(seam);
      float cut=(1.-smoothstep(.001,.006+width,seam))*(1.-smoothstep(.01,.053,width));
      float inner=smoothstep(9.56,9.74,radius);
      vec3 warm=mix(vec3(.178,.115,.086),vec3(.369,.302,.257),inner);
      result=mix(result,warm+vec3(.41,.385,.35)*(1.-power),.69+.14*power+.13*(1.-power))*(1.-.31*cut-.29*cornice);
    }
  }

  // Enelの入口劇場。通常の暖色の竣工写真の状態。イベントごとの調光・切替には固定周期を与えない。
  if(power>.0001){
   vec2 q=P.xz-vec2(-244.877,-55.3731);
   float u=dot(q,vec2(-.2847362,.9586059));
   float d=dot(q,vec2(-.9586059,-.2847362));
   // 館名は正面側の立ち上がった文字のみ。背面・小口は白く飛ばさない。
   if(u>12.48&&d>37.55){
    float whiteFace=smoothstep(37.57,37.645,d);
    result+=vec3(.858,.868,.828)*power*(.17+.76*whiteFace);
   }
   float face=smoothstep(24.02,25.77,d)*(1.-smoothstep(9.6,11.,abs(u)));
   float heat=exp(-1.34*abs(P.y-3.62))+.68*exp(-.94*P.y);
   float red=1.-smoothstep(.14,.51,base.r);
   vec3 theatre=mix(vec3(1.,.752,.579),vec3(.883,.374,.156),red);
   result+=theatre*face*(.087+.389*base.r+.162*heat)*power;
  }

`
export function italyFoyer(meshes,light){
 const src=meshes.find(m=>m.userData.label==='3-40-1')
 if(!src||src.getObjectByName(label))return
 const {index,attributes:{position:p,uv}}=src.geometry,tex=src.material.uniforms?.tex?.value
 if(!index||!uv||!tex||!p.array||index.count<spans[spans.length-1][1]*3)return
 const I=index.array,ids=new Map(),pos=[],U=[],J=[]
 for(const [a,b] of spans)for(let j=a*3;j<b*3;j++){
  const i=I[j]
  if(!ids.has(i)){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(!(x> -286&&x< -260&&z> -83&&z< -48.4&&y>-.15&&y<8.82))return
   ids.set(i,pos.length/3);pos.push(x,y,z);U.push(uv.getX(i),uv.getY(i))
  }
  J.push(ids.get(i))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(J)
 const mat=light.material(0,tex)
 const end='if(any(isnan(result))'
 if(!mat.fragmentShader.includes(end))return
 mat.fragmentShader=mat.fragmentShader.replace(end,coating+end)
 const m=new T.Mesh(g,mat);m.name=label
 for(const [a,b] of spans)for(let j=a*3;j<b*3;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;attachDetail(src,m);fibre(src,light);posts(src,light);italyPlanting(src,light)
}

// 側面だけに i-Mesh の透けを持たせる。頂部の見切り、脚、厚さ30cmの前縁は原版。
function fibre(src,light){
 const cloth=[[3488,3598],[3640,3642],[3736,3756],[10010,10012],[31245,31247]]
 const {index,attributes:{position:p}}=src.geometry
 const I=index.array,pos=[],uv=[]
 for(const [a,b] of cloth)for(let j=a*3;j<b*3;j++){
  const i=I[j],x=p.getX(i)+244.877,z=p.getZ(i)+55.3731,y=p.getY(i)
  const d=-.9586059*x-.2847362*z,u=-.2847362*x+.9586059*z
  if(y<.159||y>8.78||d<37.1||d>39.484||Math.abs(u)>9.767)return
  pos.push(p.getX(i),y,p.getZ(i));uv.push(d-37.12,y-.17)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 const mat=light.material(10,null,[.694,.546,.363])
 mat.transparent=true;mat.depthWrite=false;mat.side=T.FrontSide
 const end='if(any(isnan(result))'
 const finish='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 if(!mat.fragmentShader.includes(end)||!mat.fragmentShader.includes(finish))return
 mat.fragmentShader=mat.fragmentShader.replace(end,`
   // d=37.12〜37.399は木柱。鉱物繊維の側面と重ならない。
   if(U.x<.279)discard;
   vec2 point=U*vec2(23.1,28.3);
   vec2 widthPx=max(fwidth(point),vec2(.00001));
   vec2 masks=abs(fract(point+.5)-.5);
   float dense=1.-smoothstep(1.16,4.79,U.y);
   vec2 weave=mix(vec2(.129,.074),vec2(.083,.148),dense);
   vec2 coverage=clamp(.5+(weave-masks)/widthPx,0.,1.);
   coverage=mix(coverage,2.*weave,smoothstep(.073,.272,widthPx));
   float sumThread=1.-(1.-coverage.x)*(1.-coverage.y);
   float slope=1.-abs(dot(n,view));
   float alpha=.381+.121*dense+.142*sumThread+.18*slope*slope;
   vec2 margin=min(U-vec2(.279,0.),vec2(2.354,8.585)-U);
   float edge=1.-smoothstep(.037,.065,min(margin.x,margin.y));
   alpha=mix(alpha,.97,edge);
   float glow=exp(-1.05*U.y);
   vec3 nightMesh=vec3(1.,.732,.452)*(.619+glow*1.58+.32*sumThread);
   result=mix(result*(.941+.12*sumThread),nightMesh,power)*(1.-.697*edge);
   if(any(isnan(result))`).replace(finish,'gl_FragColor=vec4(clamp(haze(result,P),0.,16.),alpha);')
 const m=new T.Mesh(g,mat)
 m.name='第18便047 鉱物繊維の両側面'
 for(const [a,b] of cloth)for(let j=a*3;j<b*3;j+=3)I[j+1]=I[j+2]=I[j]
 index.needsUpdate=true;attachDetail(src,m)
}

// MCA写真8、i-Mesh俯瞰9、リングからの夜景。軒からの距離と奥行きは屋根の立上りを原点とする。
// 図面にない内周は見えている生垣の芯線から近似。写真や上演中の映像は使用しない。

function italyPlanting(src,light){
 const {index,attributes:{position:p}}=src.geometry,ids=[29963,29971,29972,29973]
 if(index.count<89922)return
 const floor=[]
 for(const i of ids)for(let j=0;j<3;j++){
  const k=index.array[i*3+j],q=[p.getX(k),p.getY(k),p.getZ(k)]
  if(!(q[1]>9.19&&q[1]<9.22&&q[0]>-286&&q[0]<-238))return
  floor.push(q)
 }
 const m=italyGarden(light,floor)
 for(const i of ids)index.array[i*3+1]=index.array[i*3+2]=index.array[i*3]
 index.needsUpdate=true
 attachDetail(src,m)
 src.userData.italiaGarden=m.userData.line
}
function italyGarden(light,floor=[]){
 const boundary=[]
 const pos=[],clr=[],uv=[],index=[]
 function at(a,b,h){
  const u=b-13.3,d=37.56-a
  return [-244.877-.2847362*u-.9586059*d,9.21+h,-55.3731+.9586059*u-.2847362*d]
 }
 function quad(a,b,c,d,tone,type){
  const i=pos.length/3
  for(const v of [a,b,c,d]){
   pos.push(...v);clr.push(...tone)
   if(type===5)uv.push(v===c||v===d?6:5,v===b||v===c?1:0)
   else uv.push(type,v[1])
  }
  if(!b.every((n,k)=>n===c[k]))index.push(i,i+1,i+2)
  if(!a.every((n,k)=>n===d[k]))index.push(i,i+2,i+3)
 }
 const steel=[.388,.237,.149],leaf=[.223,.258,.144],wood=[.326,.23,.154],fence=[.71,.673,.57],olive=[.228,.353,.155]
 // 同じ実測区画で複数回接近しても葉の外縁は動かない。
 let seed=47019
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 // 4枚の元の床の頂点を維持し、元の平面に焼き込まれた植栽を外す。
 for(const pt of floor){index.push(pos.length/3);pos.push(...pt);clr.push(.589,.552,.493);uv.push(4,pt[1])}
 // 生垣からの距離を一度だけ計算。写真は使用せず、接地部の影と照明の広がりに共用する。
 const shade=new Uint8Array(240*160)
 function mark(a,b){
  const x=a*6,y=b*6
  for(let j=Math.max(0,Math.floor(y-10));j<Math.min(160,y+10);j++){
   for(let i=Math.max(0,Math.floor(x-10));i<Math.min(240,x+10);i++){
    const sq=(i+.5-x)**2+(j+.5-y)**2,k=j*240+i
    shade[k]=Math.max(shade[k],Math.min(255,292-31*Math.sqrt(sq)))
   }
  }
 }
 function strip(curve,closed=false,rail=false){
  const line=new T.CatmullRomCurve3(curve.map(([a,b])=>new T.Vector3(a,0,b)),closed)
  const points=line.getSpacedPoints(Math.ceil(line.getLength()/(rail?.46:.55)))
  let prev,first
  for(let j=0;j<points.length;j++){
   const p=points[j],t=line.getTangentAt(j/(points.length-1)),side=(w,h)=>at(p.x-t.z*w,p.z+t.x*w,h)
   boundary.push([p.z-13.3,37.56-p.x,rail?.325:.65])
   if(!rail){
    mark(p.x,p.z)
    if(j)mark((p.x+points[j-1].x)/2,(p.z+points[j-1].z)/2)
   }
   const y=1.207+rnd()*.106,half=.367+rnd()*.062
   let a=rail?[side(-.02,-.008),side(-.02,.994),side(.02,.994),side(.02,-.008)]
    :[side(-.357,-.009),side(-.357,.386),side(-half,.378),side(-half*1.02,y-.135),side(-.236,y),side(.209,y-.013),side(half,y-.132),side(half,.378),side(.357,.386),side(.357,-.009)]
   if(!j)first=a
   if(closed&&j===points.length-1)a=first
   if(prev){
    if(rail){
     quad(prev[1],prev[2],a[2],a[1],fence,3)
     quad(prev[1],a[1],side(-.02,.956),[prev[1][0],prev[1][1]-.038,prev[1][2]],fence,0)
     // 施工写真8。連続した笠木の下に細い縦格子。透明な面の代わりに隙間を残す。
     for(let k=0;k<4;k++){
      const f=k/4,post=(axis,h)=>[prev[axis][0]*(1-f)+a[axis][0]*f,9.21+h,prev[axis][2]*(1-f)+a[axis][2]*f]
      quad(post(0,0),post(0,.965),post(3,.965),post(3,0),fence,0)
      const r=post(0,0),s=post(0,.965),off=[t.x*.015*(-.958606)+t.z*.015*.284736,0,t.x*.015*(-.284736)-t.z*.015*.958606]
      quad(r,s,s.map((x,l)=>x+off[l]),r.map((x,l)=>x+off[l]),fence,0)
     }
    }else for(let i=0;i<9;i++){
     const foliage=i>0&&i<8
     quad(prev[i],prev[i+1],a[i+1],a[i],foliage?leaf:steel,foliage?1:2)
    }
   }
   if(!closed&&!rail&&(j===0||j===points.length-1)){
    quad(a[0],a[1],a[8],a[9],steel,2);quad(a[2],a[4],a[5],a[7],leaf,1)
   }
   if(!rail){
    // 同じ生垣の表層だけを分ける。食事席から見える葉先・鋼板の縁・根元の陰。
    for(const sign of [-1,1]){
     const atEdge=(w,h,k=0)=>{const v=side(w*sign,h);v[0]+=(t.x*.958606-t.z*.284736)*k;v[2]+=(t.x*.284736+t.z*.958606)*k;return v}
     if(prev){
      const b=sign<0?1:8
      const lip=atEdge(.311,.39)
      quad(prev[b],a[b],lip,lip.map((v,i)=>v+prev[b][i]-a[b][i]),steel,2)
     }
     for(let k=0;k<13;k++){
      // 施工11。鋼板を越す葉、刈り込んだ外周の小枝、上向きの枝先を分ける。
      const az=Math.sin(j*471+k*173+sign*27),id=Math.cos(j*129+k*74+sign*8)
      const v=.047*(k-6)+.048*az,r=.059+.018*id
      const h=k%3===0?y-.011:k%3===1?.49+(y-.727)*(.5+.475*az):y-.15+.082*az
      const w=k%3===0?.152+.105*id:k%3===1?half-.015:half-.069
      const c=[.225+.082*id,.269+.073*id,.118+.039*az]
      const t=.039+.052*az
      quad(atEdge(w-.044,h-.105,v-r),atEdge(w+.047,h-.042,v-r),atEdge(w+.061+t,h+.115+.05*id,v+r),atEdge(w-.039,h+.07,v+r),c,5)
      if(k%3===0){
       quad(atEdge(w-.031,h-.05,v-.084),atEdge(w+.079,h-.055,v+.042),atEdge(w+.064,h+.056+.054*id,v+.074),atEdge(w-.093,h+.059+.03*az,v+.041),c,5)
      }
     }
    }
   }
   prev=a
  }
 }
 const paths=[
 [[39.3,1.13],[35,1.09],[32,.75],[29,1.85],[26,.66],[22,.68],[20,1.91],[16,.81],[13,1.2],[7.5,.94],[3.4,1],[1.35,2],[.79,5],[2.23,7.1],[.79,12],[1.84,15.4],[.85,20],[1.37,23.3],[3.6,25.26],[13.35,25.4],[16.4,25.33],[20.98,22.75],[24.2,24.36],[28.9,24.34],[34.85,24.36],[38,24.11],[39.32,22.1]],
 [[1,6.09],[4,6.76],[6.7,5.78],[9.6,4.1],[12.6,4.35],[13.81,7.3],[12.4,10.67],[10.61,15.01],[11.5,18.88],[10.54,22],[9.85,25.3]],
 [[7.42,1.14],[6.2,4.5],[6.68,7.05],[8.76,10.15],[8.4,14.7],[6.85,18.33],[6.45,22.1],[8.5,23.13],[10.02,21.17]],
 [[1.44,12.6],[4.1,10.15],[6.05,10.17],[6.33,12.6],[5.04,15.85],[3.58,17.39],[2.13,17.19],[1.48,15.21]],
 [[1.39,18.7],[4.27,18.57],[6.1,19.53],[5.14,22.14],[3.02,22.37],[1.24,20.13]],
 [[13,1.13],[12.8,3.5],[13.5,4.92]],
 // L02 と竣工写真にある蛇行園路の曲がり口。以前は中央の花壇と外側の生垣がつながっていた。
 [[16.58,5.61],[17.8,5.33],[20.62,5.48],[22.03,8.32],[21.75,12.49],[20.06,16.04],[19.36,19],[16.48,22],[15.18,20.35],[16.82,17.92],[20.26,15.63]],
 [[13.92,7.6],[16.11,8.27],[16.35,10.1],[14.72,12.45],[12.72,15.27],[11.73,19.59]],
 [[22.24,6.69],[24.11,3.7],[27.87,4.54],[28.6,7.81],[26.47,11.91],[25.12,14.93],[24.45,17.57],[22.48,17.62],[20.26,15.63]],
 [[24.42,17.56],[25.85,19.58],[28.46,18.83],[31.09,18.03],[34.71,18.38],[37,17.72],[39.27,16.34],[38.85,13.38],[36.37,11.25],[33.58,10.09],[30.08,10.79],[27.27,11.94],[25.1,15.16]],
 [[30.31,18.19],[32.7,15.4],[34.88,12.81],[36.1,10.94],[37.95,8.97],[37.48,6.19],[35,4.52],[32.38,4.35],[29.9,5.37],[28.01,7.16]],
 [[34.5,4.49],[34.15,7.88],[32.12,10.36]],
 [[26.07,4.43],[24.16,8.64],[23.47,12.81],[24.37,17.14]],
 // 食卓B7・食堂6とL02。テラスに面する二つの弧の間も一続きの生垣。
 [[37.7,9.75],[37.93,11.1],[38.32,12.2],[38.66,13.1]]
 ]
 for(const path of paths)strip(path)
 strip([[38.94,20],[34,20.6],[30.42,20.48],[25,22.15],[21.61,20.67],[17.7,22.49],[14.39,22.22],[13.11,19.87],[14.55,16.38],[18.72,13.27],[19.53,11.58],[18.4,10.64]],false,true)
 strip([[38.11,3.31],[33,3.06],[30.78,4.07],[27.83,3.22],[25.62,2.7],[22.28,3.22],[19.65,3.78],[17.76,3.55],[16.62,4.49],[16.79,5.21]],false,true)
 // 屋上庭園の小高木。幹と枝葉は別の面。
 function tree(a,b,height,radius,color){
  boundary.push([b-13.3,37.56-a,.34])
  const seg=11
  const branch=(f,h,ang)=>at(a+f*Math.cos(ang),b+f*Math.sin(ang),h)
  for(let j=0;j<seg;j++){
   const v=2*Math.PI*j/seg,w=2*Math.PI*(j+1)/seg
   quad(branch(.053,.371,v),branch(.053,.371,w),branch(.034,height*.69,w),branch(.034,height*.69,v),wood,0)
   // 同じ七本の幹から出る枝と大小の葉群。実写で確認できない新品種・追加樹は置かない。
   const dy=.062*Math.cos(23*j+a),spread=radius*(.52+.27*Math.sin(32*j+b))
   const limb=(i,w,h)=>branch(i*spread,height*h,v+w)
   const y=.53+dy
   quad(limb(.04,-.31,.37),limb(.04,.31,.37),limb(1,.026,y+.117),limb(1,-.026,y+.117),wood,0)
   quad(limb(.04,0,.36),limb(.04,0,.38),limb(1,0,y+.124),limb(1,0,y+.11),wood,0)
   for(let p=0;p<5;p++){
    const ca=v+p*.146+Math.cos(a+j*103+p*23)*.135,l=height*(.587+p*.092+dy)
    const s=radius*(.83-.113*p+.172*Math.cos(73*j+21*p))
    const f=(w,h,dr)=>branch(s+dr,l+h,ca+w)
    const shade=color.map(x=>x*(.75+p*.104+.173*Math.sin(j*13)))
    const start=limb(.73,0,y+.089)
    const end=f(0,.01,.017),edge=f(.021,.021,.021)
    quad(start,[start[0],start[1]+.021,start[2]],edge,end,wood,0)
    // 片側に密な房と隙間。7本の幹とは別に小枝の先と葉群を残す。
    for(let k=0;k<6;k++){
     const angle=k*2.4+j*13+p*1.7,up=.178*Math.sin(angle),u=.21*Math.cos(angle)
     const r=.112+.057*Math.sin(17*k+j*23)
     const point=(w,h,x)=>f(u+w,up+h,x+.061*Math.sin(angle))
     quad(point(-.215,-r,-.123),point(-.196,r,-.092),point(.156,r*.47,.054),point(.174,-r*.74,.078),shade,5)
     quad(point(-.128,.02,.121),point(.139,.082,.072),point(.181,-.16,-.034),point(-.22,-.094,-.067),shade,5)
    }
   }
   const profile=[[0,.48],[.49,.568],[.86,.65],[.71,.76],[.6,.85],[.33,.9],[0,.94]]
   for(let i=0;i<6;i++){
    const point=(k,j)=>branch(radius*profile[k][0]*(1+.21*Math.sin(24*k+92*(j%seg)+a)),height*(profile[k][1]+.048*profile[k][0]*Math.cos(21*k+2*(j%seg)+b)),j*2*Math.PI/seg)
    quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),color,1)
   }
  }
 }
 for(const [a,b,h,r,red]of [
   [8.84,10.55,3.59,.99,1],[4.86,16.3,2.12,.76],[12.34,10.816,2.5,1.03],
   [32.07,16.14,3.28,1.12,1],[24.46,7.79,3.27,1.07],[34.73,4.42,3.14,.95,1],[15.81,11.09,2.7,.87]
 ])tree(a,b,h,r,red?[.259,.123,.103]:olive)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(clr,c=>Math.round(c*255)),3,true));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(g.attributes.normal.array,v=>Math.round(v*127)),3,true))
 const mat=light.material(10,null,[1,1,1],true)
 const proximity=new T.DataTexture(shade,240,160,T.RedFormat)
 proximity.magFilter=T.LinearFilter;proximity.minFilter=T.LinearMipmapLinearFilter
 proximity.generateMipmaps=true;proximity.needsUpdate=true
 mat.uniforms.hedgeDistance={value:proximity}
 mat.fragmentShader='uniform highp sampler2D hedgeDistance;\n'+mat.fragmentShader
 const end='if(any(isnan(result))'
 mat.fragmentShader=mat.fragmentShader.replace(end,`
  if((U.x>.9&&U.x<1.1)||U.x>4.9){
   // 面の向きで2軸を選ぶ。斜面で葉が筋になるのを防ぎ、粗密は二つの粒度を混ぜて変える。
   vec3 axis=abs(n);
   vec2 leafCoord=axis.y>max(axis.x,axis.z)?P.xz:(axis.x>axis.z?P.zy:P.xy);
   vec2 q=leafCoord*mat2(.816,.577,-.577,.816);
   float cloud=texture2D(grain,leafCoord*.14).r;
   float flick=texture2D(grain,q*.53).g;
   float detail=1.-smoothstep(17.,65.,dist);
   float speck=texture2D(grain,leafCoord*1.47).g;
   // 枝の先は板の四隅を残さず、中心脈から先へ細くなる形。輪郭の変化は座標で固定。
   vec2 petal=U-vec2(5.5,.5);
   if(U.x>4.9){
    // 1枚の枝の先に短い葉をずらして付ける。遠景では基部を残す。
    vec2 axisUV=vec2(petal.y,petal.x-.16*petal.y);
    float phase=fract((axisUV.x-.28*abs(axisUV.y))*3.71+step(0.,axisUV.y)*.41);
    float lateral=abs(axisUV.y)*(1.+1.97*axisUV.x*axisUV.x);
    float edgeShape=.46+.12*speck-.18*smoothstep(.21,.5,abs(phase-.5));
    if(lateral>edgeShape||abs(axisUV.x)+.49*lateral>.593)discard;
   }
   float textureGain=clamp(.76+.43*cloud+detail*((flick-.5)*.72+(speck-.5)*.31),.4,1.45);
   // 同じ間隔の点が列にならないよう葉ごとに中心、幅、向きと反射量を変える。
   vec2 twig=q*vec2(18.6,21.8)+vec2(.94*flick,.97*speck);
   vec3 stem=fract(floor(twig.xyx)*vec3(.1153,.1099,.0937));
   stem+=dot(stem,stem.yzx+33.33);
   vec3 scatter=fract((stem.xxy+stem.yxx)*stem.zyx);
   vec2 center=fract(twig)-.5-.71*(scatter.xy-.5);
   center.x+=1.29*(scatter.z-.5)*center.y;
   float relief=1.-smoothstep(.015,.049,max(fwidth(q.x),fwidth(q.y)));
   float leafDisc=1.-smoothstep(.1,.46,length(center*vec2(1.36,.86))*(.81+.36*flick));
   float edgeLight=smoothstep(9.66,10.55,P.y);
   float spot=leafDisc*relief*(.13+.87*scatter.z);
   float core=1.-smoothstep(.18,.54,length(center*vec2(.84,1.31)));
   float bunch=texture2D(grain,P.xz*.038+P.yy*.026).g;
   float overlap=.57+.29*bunch+.31*core*relief+.18*cloud;
   float tint=clamp(bunch+.34*(flick-.47),.05,1.);
   vec3 spring=mix(vec3(.62,.89,.82),vec3(1.23,1.06,.89),tint);
   textureGain*=overlap;
   if(U.x>4.9)textureGain*=1.09+.28*scatter.y;
   result*=spring;
   float lit=(.76+.21*axis.y)*(.72+.27*edgeLight)*textureGain;
   result*=lit*(.892+.37*spot);
   result+=col*vec3(.624,.579,.391)*(.26+.74*edgeLight)*textureGain*(1.-power);
   result+=vec3(.175,.153,.102)*spot*(.36+.64*edgeLight)*(1.-power);
   // 施工12とリング夜景の葉裏の連続光。色と取付高は設置位置の測定値ではない。
   float foliageLight=.217+.61*exp(-2.15*abs(P.y-9.759));
   result+=power*col*vec3(3.04,2.66,1.49)*textureGain*foliageLight*(.68+.40*axis.y+.31*spot);
  }else if(U.x>1.9&&U.x<2.1){
   float rim=exp(-10.*abs(P.y-9.583));
   result+=power*vec3(1.55,1.259,.729)*(.044+1.37*rim);
  }
  else if(U.x>3.9){
   vec2 q=P.xz-vec2(-244.877,-55.3731);
   vec2 ab=vec2(37.56-dot(q,vec2(-.9586059,-.2847362)),13.30+dot(q,vec2(-.2847362,.9586059)));
   float nearLeaf=texture2D(hedgeDistance,ab*vec2(.025,.0375)).r;
   float textureGain=.84+.24*texture2D(grain,ab*.118).r;
   textureGain*=.81+.36*texture2D(grain,ab*.84).g;
   float fine=texture2D(grain,ab*2.71).r;
   float pebble=texture2D(grain,ab*7.41).g;
   result*=textureGain*vec3(.917,.918,.909)*(.62+.34*fine+.35*pebble)*(1.-smoothstep(.085,1.,nearLeaf)*.53);
   float indirect=exp(-25.*abs(nearLeaf-.862));
   result+=power*vec3(.661,.543,.357)*(.187+.564*nearLeaf+1.48*indirect)*textureGain;
  }else if(U.x>2.9)result+=power*vec3(.923,.794,.431);
  if(any(isnan(result))`)
 const mesh=new T.Mesh(g,mat)
 mesh.name='第18便047 屋上の生垣と小庭'
 mesh.userData.line=boundary
 mat.addEventListener('dispose',()=>proximity.dispose())
 return mesh
}

// 入口に向かって左。街路設備205で四角い台と仮円筒になっている136面だけを差し替える。
// 点群の高さ15cmおきの輪郭と、中心から離れた位置でも連続する14方向の軸。見えない銘文は入れない。
export function italyLeft(scene,ring,light){
 const src=ring.find(m=>m.userData.group===205),g=src?.geometry
 const label='第18便047 正面左の立体と角台'
 if(!g?.index||g.index.count!==304467||scene.getObjectByName(label))return
 const p=g.attributes.position,idx=g.index.array,start=42897*3,end=43033*3
 for(let j=start;j<end;j++){
  const n=idx[j]
  if(Math.abs(p.getX(n)+282.92)>1.67||Math.abs(p.getZ(n)+81.33)>1.67||p.getY(n)>3.65||p.getY(n)<-.02)return
 }
 const point=[],colors=[],uv=[],tris=[],v=(x,y,z)=>new T.Vector3(x,y,z)
 function vert(h,tone,tag){
  const i=point.length/3
  point.push(-282.91949-.2847362*h.x-.9586059*h.z,h.y,-81.33484+.9586059*h.x-.2847362*h.z)
  colors.push(...tone);uv.push(tag,h.y)
  return i
 }
 const stone=[.54,.512,.492],dark=[.107,.106,.101],head=[.613,.606,.599],ray=[.495,.497,.509]
 function face(points,tone,type){
  const [a,b,c,d]=points.map(q=>vert(q,tone,type))
  tris.push(a,b,c,a,c,d)
 }
 function box(r,bot,top,color){
  const ends=[[-r,-r],[r,-r],[r,r],[-r,r]]
  face(ends.map(([x,z])=>v(x,top,z)),color,0)
  ends.forEach(([x,z],i)=>{
   const [u,d]=ends[(i+1)%4]
   face([v(x,bot,z),v(x,top,z),v(u,top,d),v(u,bot,d)],color,0)
  })
 }
 box(1.151,-.016,.092,dark)
 box(1.18,.092,1.956,stone)
 box(1.17,1.955,1.982,dark)
 box(1.182,1.982,2.143,stone)
 const sections=[[2.25, 0.875, 0.869, 0.857, 0.879, 0.879, 0.922, 0.956, 0.95, 0.916, 0.926, 0.925, 0.913, 0.897, 0.88, 0.93, 0.942, 0.927, 0.917, 0.952, 0.952, 0.906, 0.844, 0.826, 0.857], [2.4000000953674316, 0.845, 0.857, 0.796, 0.796, 0.824, 0.865, 0.87, 0.861, 0.861, 0.871, 0.847, 0.822, 0.834, 0.846, 0.785, 0.823, 0.848, 0.849, 0.852, 0.852, 0.812, 0.794, 0.783, 0.796], [2.549999952316284, 0.784, 0.771, 0.764, 0.795, 0.794, 0.829, 0.84, 0.85, 0.824, 0.824, 0.786, 0.785, 0.759, 0.759, 0.759, 0.786, 0.787, 0.79, 0.808, 0.81, 0.812, 0.795, 0.742, 0.783], [2.700000047683716, 0.757, 0.77, 0.77, 0.796, 0.795, 0.811, 0.863, 0.856, 0.806, 0.824, 0.786, 0.785, 0.759, 0.759, 0.772, 0.786, 0.818, 0.808, 0.79, 0.81, 0.853, 0.831, 0.729, 0.763], [2.8499999046325684, 0.764, 0.77, 0.764, 0.769, 0.794, 0.854, 0.882, 0.861, 0.806, 0.824, 0.786, 0.785, 0.759, 0.746, 0.753, 0.785, 0.788, 0.808, 0.752, 0.753, 0.812, 0.844, 0.796, 0.789], [3.0, 0.702, 0.673, 0.687, 0.708, 0.793, 0.829, 0.81, 0.764, 0.775, 0.786, 0.773, 0.785, 0.772, 0.704, 0.753, 0.786, 0.754, 0.756, 0.716, 0.711, 0.7, 0.729, 0.789, 0.763], [3.1500000953674316, 0.657, 0.757, 0.757, 0.672, 0.713, 0.705, 0.697, 0.75, 0.742, 0.7, 0.72, 0.705, 0.661, 0.661, 0.772, 0.785, 0.707, 0.722, 0.695, 0.654, 0.631, 0.608, 0.641, 0.626], [3.299999952316284, 0.634, 0.658, 0.592, 0.574, 0.573, 0.545, 0.561, 0.61, 0.584, 0.656, 0.648, 0.582, 0.622, 0.661, 0.646, 0.566, 0.538, 0.603, 0.626, 0.553, 0.477, 0.498, 0.519, 0.61], [3.450000047683716, 0.744, 0.359, 0.386, 0.41, 0.395, 0.433, 0.417, 0.402, 0.471, 0.538, 0.501, 0.425, 0.447, 0.447, 0.458, 0.426, 0.426, 0.38, 0.367, 0.453, 0.477, 0.456, 0.434, 0.744]]
 const ringAt=(h,r)=>[h,...Array(24).fill(r)]
 // 上端の断面には放射材が重なる。外れ値は同じ断面の中央値寄りに抑える。
 for(const row of sections){
  const median=row.slice(1).sort((a,b)=>a-b)[12]
  for(let j=1;j<row.length;j++)row[j]=Math.max(median-.047,Math.min(median+.047,row[j]))
 }
 sections.unshift(ringAt(2.132,.96));sections.push(ringAt(3.54,.23))
 let last
 for(const [h,...row]of sections){
  const L=row.map((r,i)=>{
   const a=i*Math.PI/12
   r=r*.49+.255*(row[(i+23)%24]+row[(i+1)%24])
   return vert(v(Math.sin(a)*r,h,Math.cos(a)*r),head,1)
  })
  if(last)for(let i=0;i<24;i++){if(h<3.151&&(i<4||i>=20))continue;const j=(i+1)%24;tris.push(last[i],last[j],L[j],last[i],L[j],L[i])}
  last=L
 }
 // JCBA 2025年7月号 p.28 の正面と、会期中の左斜め写真。正面は二つの目と下に開く切欠き。
 // 開口は三角形の境界とし、小口から暗い内側までそれぞれ厚みを付ける。
 const V=(x,y)=>new T.Vector2(x,y)
 const level=sections.findIndex(row=>Math.abs(row[0]-3.15)<.001)
 const angle=Math.PI/12
 const outline=[V(-4*angle,2.132),V(-.277,2.132),V(-.167,2.274),V(-.129,2.433),V(-.079,2.894),V(-.052,2.94),V(0,2.953),V(.058,2.93),V(.089,2.872),V(.144,2.388),V(.184,2.268),V(.292,2.132),V(4*angle,2.132)]
 for(let j=1;j<=level;j++)outline.push(V(4*angle,sections[j][0]))
 for(let j=3;j>=-4;j--)outline.push(V(j*angle,sections[level][0]))
 for(let j=level-1;j>0;j--)outline.push(V(-4*angle,sections[j][0]))
 const eyes=[-1,1].map(sign=>Array.from({length:20},(_,j)=>{
  const t=j*Math.PI/10
  return V(sign*(.473+.228*Math.cos(t)),2.748+.102*Math.sin(t)-.02*Math.cos(t))
 }))
 const shape=T.ShapeUtils.triangulateShape(outline,eyes)
 const plane=[...outline,...eyes[0],...eyes[1]]
 const cavity=[.029,.027,.024]
 function place({x,y},push=0){
  let j=sections.findIndex(row=>row[0]>=y)
  if(j<1)j=1
  const sample=k=>{
   const row=sections[k],r=i=>row[((i+24)%24)+1]
   const k0=Math.floor(x/angle),frac=x/angle-k0
   const get=i=>r(i)*.49+.255*(r(i-1)+r(i+1))
   return get(k0)*(1-frac)+get(k0+1)*frac
  }
  const t=(y-sections[j-1][0])/(sections[j][0]-sections[j-1][0])
  const radius=(1-t)*sample(j-1)+t*sample(j)
  return v(Math.sin(x)*radius,y,Math.cos(x)*radius-push)
 }
 // 曲面の大きな弦が裏側へ抜けないよう、断面の角度と高さに合わせて正面を分割する。
 const facePts=new Map()
 function front(pt){
  const key=(pt.x+2).toFixed(6)+','+pt.y.toFixed(6)
  if(!facePts.has(key))facePts.set(key,vert(place(pt),head,1))
  return facePts.get(key)
 }
 function cut(piece,dim,bound,dir){
  const out=[]
  for(let i=0;i<piece.length;i++){
   const a=piece[i],b=piece[(i+1)%piece.length]
   const s=dir*(a[dim]-bound),t=dir*(b[dim]-bound)
   if(s>=0)out.push(a)
   if(s*t<0)out.push(a.clone().lerp(b,s/(s-t)))
  }
  return out
 }
 for(const ids of shape){
  const pts=ids.map(i=>plane[i])
  for(let i=-4;i<4;i++){
   const band=cut(cut(pts,'x',angle*i,1),'x',angle*(i+1),-1)
   if(band.length<3)continue
   for(let k=0;k<level;k++){
    const cell=cut(cut(band,'y',sections[k][0],1),'y',sections[k+1][0],-1)
    for(let j=2;j<cell.length;j++){
     const a=cell[0],b=cell[j-1],c=cell[j]
     if(Math.abs((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))>1e-7)tris.push(front(a),front(b),front(c))
    }
   }
  }
 }
 for(const loop of [outline.slice(1,12),...eyes]){
  for(let j=0;j<loop.length-(loop.length===11?1:0);j++){
   const a=loop[j],b=loop[(j+1)%loop.length]
   face([place(a),place(b),place(b,.045),place(a,.045)],[.176,.169,.151],0)
  }
 }
 for(let i=-4;i<4;i++){
  const a=angle*i,b=angle*(i+1)
  face([place(V(a,2.132),.24),place(V(b,2.132),.24),place(V(b,3.013),.24),place(V(a,3.013),.24)],cavity,0)
 }
 // 正面写真で台の縁に見える灯具のみ。左右2基ずつ。鏡面と光は別に扱う。
 for(const sign of [-1,1])for(const z of [.67,.98]){
  const pole=v(sign*1.049,2.143,z)
  const tube=(i,h)=>pole.clone().add(v(.042*Math.cos(i*Math.PI/5)-sign*h*.43,h+sign*.018*Math.cos(i*Math.PI/5),.042*Math.sin(i*Math.PI/5)))
  for(let j=0;j<10;j++){
   face([tube(j,-.012),tube(j+1,-.012),tube(j+1,.156),tube(j,.156)],dark,0)
   tris.push(vert(tube(j,.156),stone,3),vert(tube(j+1,.156),stone,3),vert(pole.clone().add(v(-sign*.067,.156,0)),stone,3))
  }
 }
 // 既存の立体館名から前面の輪郭を縮小し、正面左側面の下から上へ。
 const [letters,faces]=[[[12,3495],[12,3613],[19,3153],[19,3285],[19,3978],[19,4088],[19,4261],[19,4371],[46,4527],[46,5004],[60,1],[60,131],[60,262],[60,694],[60,957],[60,993],[60,1343],[60,1473],[60,1805],[60,1935],[60,2295],[60,2331],[69,3591],[69,3847],[72,3472],[104,3103],[117,3232],[136,4997],[155,4527],[155,4879],[159,3425],[179,3041],[179,3540],[179,3717],[186,4872],[190,262],[190,413],[190,543],[190,694],[190,3828],[212,3167],[218,3519],[223,4976],[224,4667],[224,4777],[238,3367],[242,4844],[243,2966],[250,3129],[254,3532],[254,3701],[277,4665],[288,4774],[293,4796],[295,2882],[295,4261],[305,4935],[308,4371],[309,3451],[309,3801],[327,4658],[331,2791],[339,975],[339,2313],[350,3019],[350,4766],[353,4248],[362,3978],[362,4088],[364,3532],[364,3649],[371,4874],[373,4645],[384,4353],[386,3367],[411,4226],[411,4749],[415,2896],[415,4626],[419,3595],[419,3749],[422,4796],[431,933],[431,1016],[431,2272],[431,2355],[451,4601],[455,2791],[458,4326],[460,4197],[469,4722],[470,3509],[480,4571],[494,4164],[499,1473],[499,1687],[501,4538],[504,3425],[505,4527],[506,3663],[512,4128],[519,4081],[522,4686],[527,4285],[561,875],[561,1074],[561,2213],[561,2413],[567,4640],[569,3558],[585,4230],[600,4586],[617,3019],[617,3129],[618,4160],[622,4527],[623,3425],[630,1],[630,131],[630,413],[630,543],[630,702],[630,844],[630,1105],[630,1248],[630,1343],[630,1687],[630,1805],[630,1935],[630,2040],[630,2183],[630,2444],[630,2586],[630,4081]],[122,14,121,104,14,122,15,123,124,15,105,123,62,83,15,82,62,14,104,83,82,62,15,14,15,83,105,82,14,104,105,83,104,130,20,129,106,20,130,21,131,132,21,107,131,63,85,21,84,63,20,106,85,84,63,21,20,21,85,107,84,20,106,107,85,106,96,98,111,92,96,111,86,92,102,78,86,90,78,76,72,72,65,60,60,52,51,51,52,43,98,115,111,92,111,108,102,92,108,52,44,43,86,102,90,65,52,60,78,90,76,72,76,65,103,89,93,93,100,114,88,75,89,73,66,75,93,114,110,103,93,110,55,66,73,100,133,114,103,88,89,101,133,100,88,73,75,55,73,57,7,6,55,55,57,7,5,4,67,5,67,68,13,36,37,38,13,37,13,12,36,12,35,36,37,36,119,119,120,37,11,10,117,11,117,118,19,18,127,19,127,128,34,42,29,34,46,42,46,53,71,46,71,56,42,46,56,53,81,71,42,27,29,27,9,29,8,28,29,29,9,8,70,59,50,32,22,24,50,39,33,33,22,32,49,70,50,32,30,41,58,41,30,69,70,49,79,99,70,70,80,59,109,79,91,50,59,39,70,99,80,39,23,33,23,22,33,99,79,109,109,91,97,58,30,45,30,32,24,97,116,109,0,22,1,0,24,22,58,45,74,47,64,48,31,40,25,2,25,26,54,61,77,54,64,47,47,48,31,113,48,64,48,40,31,25,40,26,54,77,64,2,26,3,61,87,77,112,113,64,94,17,16,125,94,16,126,94,125,95,94,126]]
 const letterStart=point.length/3
 for(const [x,y] of letters)vert(v(-1.185,.47+y*.000263,.882+x*.000263),dark,0)
 for(const i of faces)tris.push(i+letterStart)

 const mid=vert(v(0,3.576,0),head,1)
 for(let i=0;i<24;i++)tris.push(last[i],last[(i+1)%24],mid)
 for(const [x,y,z,u,h,d]of [[-0.565, 0.162, -0.022, -3.223, 1.427, -0.012], [0.588, -0.09, -0.044, 3.639, 0.156, -0.267], [-0.371, 0.418, 0.157, -1.991, 2.39, 0.853], [0.321, 0.477, 0.148, 1.207, 2.753, 0.769], [0.311, 0.248, -0.431, 1.197, 1.347, -2.076], [-0.381, 0.073, -0.442, -1.692, 0.687, -2.072], [-0.058, 0.489, -0.33, -0.433, 2.406, -1.142], [-0.562, -0.106, -0.204, -2.224, 0.092, -0.661], [0.263, 0.189, 0.496, 0.648, 0.772, 1.834], [-0.134, 0.245, -0.515, -0.631, 1.067, -1.822], [0.577, -0.016, 0.185, 1.691, 0.305, 0.583], [-0.32, -0.003, 0.502, -0.955, 0.266, 1.506], [0.112, -0.062, -0.622, 0.209, 0.304, -1.751], [-0.136, 0.269, 0.503, -0.305, 0.82, 1.253]]){
  const a=v(x,2.86+y,z),b=v(u,2.86+h,d),dir=b.clone().sub(a).normalize()
  const rx=v(0,1,0).cross(dir).normalize(),rz=dir.clone().cross(rx)
  const side=(at,r,i)=>at.clone().addScaledVector(rx,Math.cos(i*Math.PI/4)*r).addScaledVector(rz,Math.sin(i*Math.PI/4)*r)
  for(let j=0;j<8;j++){
   face([side(a,.025,j),side(a,.025,j+1),side(b,.019,j+1),side(b,.019,j)],ray,2)
   tris.push(vert(side(b,.019,j),ray,2),vert(side(b,.019,j+1),ray,2),vert(b,ray,2))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(point,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(tris);geo.computeVertexNormals()
 // 内側や棒を除き、鋳肌の表面は測った縦断面に沿って法線を補間。
 const normals=geo.attributes.normal
 for(let j=0;j<normals.count;j++)if(uv[j*2]===1){
  const x=point[j*3]+282.91949,z=point[j*3+2]+81.33484,y=point[j*3+1]
  const slope=.89*Math.max(0,y-2.79)+.52*Math.max(0,2.51-y)
  const normal=v(x,slope,z).normalize()
  normals.setXYZ(j,normal.x,normal.y,normal.z)
 }
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  if(U.x>2.6)result+=power*vec3(.94,.925,.786);
  else if(U.x>.6){
   float rim=pow(1.-abs(dot(n,view)),3.);
   vec2 q=P.xz-vec2(-282.91949,-81.33484);
   float across=dot(q,vec2(-.2847362,.9586059));
   float along=dot(q,vec2(-.9586059,-.2847362));
   float blemish=texture2D(grain,P.xz*1.04+.81*P.yy).r;
   float brushed=texture2D(grain,vec2(across*2.31+along*1.77,P.y*.57)).r;
   result*=(.68+.43*blemish)*(.737+brushed*.46);
   result+=vec3(.186,.189,.201)*rim;
   if(U.x<1.5){
    float wash=exp(-.73*abs(P.y-2.73))*(.52+.48*abs(n.x));
    result+=power*vec3(.847,.866,.684)*wash;
    result+=vec3(.13,.135,.14)*pow(max(.0,abs(dot(n,normalize(view+vec3(.37,.88,-.26))))),8.);
   }else result+=power*vec3(.146,.141,.113);
  }
  if(any(isnan(result))`)
 const obj=new T.Mesh(geo,mat);obj.name=label
 for(let j=start;j<end;j+=3)idx[j+1]=idx[j+2]=idx[j]
 g.index.needsUpdate=true
 scene.add(obj)
}

export function italyLeftBlocked(x,z){
 const a=x+282.91949,b=z+81.33484
 if(Math.abs(a)>1.78||Math.abs(b)>1.78)return false
 const u=Math.abs(-.2847362*a+.9586059*b),d=Math.abs(-.9586059*a-.2847362*b)
 return Math.max(u-1.182,0)**2+Math.max(d-1.182,0)**2<.024025
}

// 幅300mm、側面の折れまで278mm。正面と背面の端部は元の面を維持。
function posts(src,light){
 const pos=[],idx=[],color=[]
 const xyz=(u,y,d)=>[-244.877-.28473619*u-.95860592*d,y,-55.3731+.95860592*u-.28473619*d]
 function quad(a,b,c,d,t){
   const i=pos.length/3
   for(const v of [a,b,c,d]){pos.push(...xyz(...v));color.push(...t)}
   idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function plate(u,y,d,w,h,k,t){
   const a=[u-w/2,y-h/2,d],b=[u+w/2,y-h/2,d],c=[u+w/2,y+h/2,d],l=[u-w/2,y+h/2,d]
   const move=([x,r,z])=>[x,r,z+k]
   quad(l,c,b,a,t)
   for(const [p,q]of [[a,b],[b,c],[c,l],[l,a]])quad(p,q,move(q),move(p),t)
 }
 for(let j=-4;j<=4;j++){
   const x=j*2.4
   for(const dir of [-1,1]){
     const a=x+.15*dir
     for(let i=0;i<3;i++){
       const l=37.12+.093*i,r=l+.093
       quad([a,.17,l],[a,.17,r],[a,8.755,r],[a,8.755,l],[[.807,.616,.411],[.765,.562,.361],[.786,.599,.398]][i])
     }
   }
   // MCAの写真3。柱内面の四点留めの角板。高さと頭部の出は写真の比率。
   plate(x,1.288,37.105,.281,.273,.016,[.203,.205,.207])
   for(const dir of [-1,1])for(const up of [-1,1]){
      const u=x+dir*.089,y=1.288+.09*up
      for(let k=0;k<3;k++){
        const point=t=>[u+.018*Math.cos(Math.PI*t/3),y+.018*Math.sin(Math.PI*t/3),37.092]
        quad([u,y,37.092],point(2*k+2),point(2*k+1),point(2*k),[.118,.117,.107])
        for(let m=2*k;m<=2*k+1;m++){
          const a=point(m),b=point(m+1)
          quad(a,b,[b[0],b[1],37.105],[a[0],a[1],37.105],[.195,.193,.189])
        }
      }
   }
 }
 // MCA竣工写真と入口から見上げた会期写真。外柱内面から奥の見通せる二間まで。
 // 既設の木柱と同じ描画に含める。背面の天井躯体は残し、梁の上下は重ねない。
 const mid=[.564,.302,.135],pale=[.617,.351,.167],dark=[.338,.148,.063]
 function joist(l,r,b,t,z,w,col,ends=false){
   const a=[l,b,z],c=[r,b,z],e=[r,b,w],g=[l,b,w]
   const h=[l,t,z],j=[r,t,z],k=[r,t,w],m=[l,t,w]
   quad(a,c,e,g,col);quad(a,g,m,h,col);quad(c,j,k,e,col)
   quad(e,k,m,g,col);quad(a,h,j,c,col)
   if(ends)quad(j,h,m,k,col)
 }
 for(let j=-4;j<=4;j++){
   const x=j*2.4
   joist(x-.126,x+.126,7.624,8.482,32.32,37.12,mid)
   if(j===4)continue
   const l=x+.126,r=x+2.274
   for(let k=0;k<2;k++){
     const w=37.12-2.4*k,z=w-2.4
     joist(l,r,8.151,8.482,z,z+.104,pale)
     joist(l,r,8.31,8.482,z+1.2,z+1.281,mid)
     for(const u of [z+.104,z+1.281])joist(x+1.151,x+1.249,8.24,8.482,u,u<z+1?z+1.2:w,pale)
   }
 }
 for(let k=0;k<8;k++){
   const z=32.32+k*.6
   joist(-9.726,9.726,8.482,8.594,z,z+.066,pale)
   const c=k%2?dark:[.381,.191,.087]
   quad([-9.726,8.594,z],[9.726,8.594,z],[9.726,8.594,z+.6],[-9.726,8.594,z+.6],c)
 }
 // 正面横梁裏に見える箱形灯具。金物抱きと発光部を分け、白い発光は下面だけ。
 const housing=[.026,.022,.019]
 for(let j=-3;j<=3;j++){
   const x=j*2.4
   joist(x-.04,x+.04,7.282,7.624,36.864,36.961,housing,true)
   joist(x-.149,x+.149,7.124,7.282,36.766,37.044,housing,true)
   for(const side of [-1,1]){
     const u=x+side*.064
     quad([u-.055,7.121,36.819],[u+.055,7.121,36.819],[u+.055,7.121,36.984],[u-.055,7.121,36.984],[1.,.97,.929])
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(idx);g.computeVertexNormals()
 const mat=light.material(10,null,[1,1,1],true)
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`
  if(P.y>7.11){
   vec2 rel=P.xz-vec2(-244.877,-55.3731);
   float depth=dot(rel,vec2(-.9586059,-.2847362));
   if(depth<37.119){
    float run=dot(rel,vec2(-.2847362,.9586059));
    float woodgrain=(texture2D(grain,vec2(run*.23+P.y,depth*1.35)).r-.5)*(1.-smoothstep(7.,16.,dist));
    if(col.r>.96)result=vec3(.815,.781,.716)*(.53+2.1*power);
    else if(col.r>.1){
     float pool=exp(-1.62*length(vec2(abs(fract(run/2.4+.5)-.5)*2.4,depth-36.87)));
     vec3 house=mix(vec3(.262,.241,.218),vec3(.563,.363,.263),power);
     result=result*.258+col*(house*(.884+.15*abs(n.y)+.158*woodgrain)+vec3(.53,.374,.22)*pool*(.34+.72*power));
    }
   }
  }
  if(any(isnan(result))`)
 const m=new T.Mesh(g,mat)
 m.name='047 入口の木柱と取付板';attachDetail(src,m)
}
