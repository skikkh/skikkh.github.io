// UAE館前の館名板。文字は会期夜景と館公式資料、位置は近傍点群の板状構造との対応候補。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {emiratesLogo} from './emirates-logo.js'

export function emiratesSign(root,light){
 root.updateMatrix()
 const inverse=root.matrix.clone().invert()
 const axis=[.41544723,-.90961728],normal=[.90961728,.41544723]
 const center=[277.7862,117.13753]
 const point=(u,y,n=0)=>new T.Vector3(center[0]+axis[0]*u+normal[0]*n,y,center[1]+axis[1]*u+normal[1]*n).applyMatrix4(inverse)
 const wood=light.material(5,null,[1,.96,.88])
 wood.fragmentShader=wood.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 wood.fragmentShader=wood.fragmentShader.replace('if(any(isnan(result))',`
   result+=base*(vec3(.10,.075,.045)*(1.-night)+vec3(.45,.26,.12)*night);
   if(any(isnan(result))`)
 const timber=batch(root,wood)
 // 既存点群の板状分布は長さ約4.5m、高さ約1.35m。格子本数と断面は写真からの近似。
 for(let i=0;i<=18;i++){
  const u=-2.25+i*.25
  timber.bar(point(u,.03),point(u,1.39),.048,0xb99a6f,.055)
 }
 for(let i=0;i<=6;i++){
  const y=.07+i*.215
  timber.bar(point(-2.25,y),point(2.25,y),.048,0xc4a87a,.055)
 }
 const lattice=timber.add();lattice.name='P18 館名板の格子';timber.close()
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas');cv.width=1536;cv.height=660
 const c=cv.getContext('2d');c.scale(.75,.75);c.fillStyle='#eeeae1';c.fillRect(0,0,2048,880)
 c.fillStyle='#26231f'
 // 公式Image Kitの輪郭をベクターとして描く。実写の貼り付けではない。
 c.save();c.translate(460,440);c.scale(2.48,2.48);c.translate(-257.9,-206.95)
 for(const outline of emiratesLogo)c.fill(new Path2D(outline),'evenodd')
 c.restore()
 c.textAlign='right';c.direction='rtl';c.font='600 66px Arial,sans-serif'
 c.fillText('جناح دولة الإمارات العربية المتحدة',1930,405,1090)
 c.direction='ltr';c.textAlign='left';c.font='500 58px sans-serif'
 const jp='アラブ首長国連邦館',start=810,end=1900
 for(let i=0;i<jp.length;i++)c.fillText(jp[i],start+i*(end-start)/(jp.length-1),486)
 c.font='600 57px Arial,sans-serif';c.fillText('UNITED ARAB EMIRATES PAVILION',810,558,1110)
 const tex=new T.CanvasTexture(cv)
 tex.anisotropy=2
 const art=light.material(0,tex,[1,1,1])
 art.side=T.FrontSide
 // 光るサインは汚れの模様を足さず、夜は撮影で見える暖色の光を受ける。
 art.fragmentShader=art.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 art.fragmentShader=art.fragmentShader.replace('if(any(isnan(result))',`
   result=mix(max(result,base*.63),base*vec3(.98,.80,.68),night*.88);
   if(any(isnan(result))`)
 // 板の寸法と格子との相対位置は写真からの近似。
 const a=-.98,b=2.02,bottom=.31,top=1.34
 const corners=[point(a,bottom,.055),point(b,bottom,.055),point(b,top,.055),point(a,top,.055)]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([corners[0],corners[1],corners[2],corners[2],corners[3],corners[0]].flatMap(p=>p.toArray()),3))
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,1,1,0,1,0,0],2));g.computeVertexNormals()
 art.addEventListener('dispose',()=>tex.dispose())
 const panel=new T.Mesh(g,art);panel.name='P18 三言語の館名板';root.add(panel)
}
