import {record,follow} from './ext-l-ink.js'
// UAE館前の館名板。文字は会期夜景と館公式資料、位置は近傍点群と写真2枚。
// 長さ4.9m・高さ約2.05mと格子の割りは夜景の首4から読み、協会VR RL-in05（高さ2.11m）で確かめた。
// 点群の板は長さ4.5mで海側の端が欠ける。東側の端を合わせ、写真2枚で読んだ両端の平均（誤差は約0.3m）に中心を置く。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {emiratesLogo} from './emirates-logo.js'

export function emiratesSign(root,light){
 root.updateMatrix()
 const inverse=root.matrix.clone().invert()
 const axis=[.41544723,-.90961728],normal=[.90961728,.41544723]
 const center=[277.68234,117.36493]
 const point=(u,y,n=0)=>new T.Vector3(center[0]+axis[0]*u+normal[0]*n,y,center[1]+axis[1]*u+normal[1]*n).applyMatrix4(inverse)
 const wood=light.material(5,null,[1,.96,.88])
 wood.fragmentShader=wood.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 wood.fragmentShader=wood.fragmentShader.replace('if(any(isnan(result))',`
   result+=base*(vec3(.10,.075,.045)*(1.-night)+vec3(.45,.26,.12)*night);
   if(any(isnan(result))`)
 const timber=batch(root,wood)
 // 2本ずつ束ねた材を約0.2mの升に組み、前後二重に立てる。両端と板の左脇の3か所だけ太い柱が床まで届く。
 const tones=[0xb99a6f,0xc4a87a,0xad8c62]
 for(const [side,n] of [.115,-.115].entries()){
  for(let i=0;i<=24;i++){
   const u=-2.45+i*4.9/24,post=i===0||i===8||i===24
   if(side===0&&i>8&&i<24){timber.bar(point(u,.13,n),point(u,.60,n),.062,tones[i%3],.05);timber.bar(point(u,1.90,n),point(u,2.03+.02*(i%3),n),.062,tones[i%3],.05);continue}
   for(const d of [-.021,.021])timber.bar(point(u+d,post?.02:.13,n),point(u+d,post?2.13:2.03+.02*(i%3),n),.036,tones[(i+(d>0))%3],.036)
  }
  for(let j=0;j<10;j++){
   const y=.16+j*.2015,out=j===9||j===2?.15:.05
   for(const d of [-.019,.019])timber.bar(point(-2.45-out,y+d,n-(side?-.045:.045)),point(2.45+.05,y+d,n-(side?-.045:.045)),.033,tones[(j+side)%3],.033)
   // 交点を黒みのある縄で巻く。
   if(!side)for(let i=0;i<=24;i+=1)if(i<=8||j<3)timber.bar(point(-2.45+i*4.9/24-.036,y,n-.008),point(-2.45+i*4.9/24+.036,y,n-.008),.05,0x4e3a2b,.085)
  }
 }
 // 三本の柱をつなぐ前後の繋ぎ材。
 for(const u of [-2.45,-2.45+8*4.9/24,2.45])for(const y of [.36,1.17,1.97])timber.bar(point(u,y,-.15),point(u,y,.15),.05,tones[0],.05)
 const lattice=timber.add();lattice.name='P18 館名板の格子';timber.close()
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas');cv.width=1536;cv.height=660
 const c=record(cv);c.scale(.75,.75);c.fillStyle='#eeeae1';c.fillRect(0,0,2048,880)
 c.fillStyle='#26231f'
 // 公式Image Kitの輪郭をベクターとして描く。実写の貼り付けではない。
 c.save();c.translate(460,440);c.scale(2.48,2.48);c.translate(-257.9,-206.95)
 for(const outline of emiratesLogo)c.fill(new Path2D(outline),'evenodd')
 c.restore()
 c.textAlign='right';c.direction='rtl';c.font='600 66px Arial,sans-serif'
 c.fillText('جناح دولة الإمارات العربية المتحدة',1876,416,1074)
 c.direction='ltr';c.textAlign='left';c.font='500 58px sans-serif'
 const jp='アラブ首長国連邦館',start=806,end=1822
 for(let i=0;i<jp.length;i++)c.fillText(jp[i],start+i*(end-start)/(jp.length-1),502)
 c.font='600 57px Arial,sans-serif';c.fillText('UNITED ARAB EMIRATES PAVILION',806,583,1070)
 const tex=new T.CanvasTexture(cv)
 tex.anisotropy=2
 const art=follow(light.material(0,tex,[1,1,1]),tex)
 art.side=T.FrontSide
 // 光るサインは汚れの模様を足さず、夜は撮影で見える暖色の光を受ける。
 art.fragmentShader=art.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 art.fragmentShader=art.fragmentShader.replace('if(any(isnan(result))',`
   // 夜は足元の線状の灯を下から受け、中央の下寄りほど黄みを帯びて明るい（首4）。
   float up18=clamp((P.y-.57)/1.36,0.,1.);
   result=mix(max(result,base*.63),base*mix(vec3(1.22,.98,.66),vec3(1.0,.74,.60),smoothstep(0.,.85,up18)),night*.9);
   if(any(isnan(result))`)
 // 板は3.25×1.36m。格子の右寄り三分の二を覆う。
 const a=-.80,b=2.45,bottom=.57,top=1.93
 const corners=[point(a,bottom,.150),point(b,bottom,.150),point(b,top,.150),point(a,top,.150)]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([corners[0],corners[1],corners[2],corners[2],corners[3],corners[0]].flatMap(p=>p.toArray()),3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,1,1,0,1,0,0],2));g.computeVertexNormals()
 art.addEventListener('dispose',()=>tex.dispose())
 const panel=new T.Mesh(g,art);panel.name='P18 三言語の館名板';root.add(panel)
 // 板の0.7m手前の床に置いた、長さ約2.9mの線状の灯（首0・首4、昼は協会VRで白い帯に見える）。
 const strip=light.material(0,null,[.80,.80,.78])
 strip.fragmentShader=strip.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','').replace('if(any(isnan(result))','if(toolNormal.y>.5)result=mix(result,vec3(3.4,2.75,1.9),night);\n  if(any(isnan(result))')
 const bar=batch(root,strip);bar.bar(point(-.55,.045,.69),point(2.35,.045,.69),.05,0xd8d8d4,.05)
 const lamp=bar.add();lamp.name='P18 館名板の足元の灯';bar.close()
}
