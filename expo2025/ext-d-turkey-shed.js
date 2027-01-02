// トルコ館の黒い棟の南面と西面に掛かる赤い幕と窓。
// 元は壁の写真1枚で、字も幕もにじんでいた。幕と窓の位置は元の画像と壁の対応から求め、字は読めた物だけを組む。
// 南の幕は TÜRKİYE／トルコ と TÜRKİYE CENTURY。下の紋章と、西の幕の小さな字は読み切れないので入れていない（未確認）。
import * as T from './lib/three.module.min.js'
import {record,follow} from './ext-l-ink.js'
// 壁の上の位置。uは元の画像の横、yは高さ、dは壁からの出
const faces={south:{at:(u,y,d)=>[.1482*u-53.0736-d*.1093,y,.0163*u-266.2999+d*.9940]},west:{at:(u,y,d)=>[7.6338-.0163*u-d*.9940,y,.1482*u-297.7164-d*.1093]}}
const banners=[['south',406.7,418.9,0],['south',430.9,442.8,1],['south',455,466.6,0],...[[121.9,133.6],[145.9,157.4],[169.7,181.9],[194,205.7],[218.2,229.9],[242.2,253.9]].map(q=>['west',...q,2])]
const panes=[['south',395.7,400.3,1.04,2.21],['south',400.8,405.6,1.04,2.21],['south',419.6,424.6,1.04,2.21],['south',424.9,429.8,1.04,2.21],
 ['west',135,139.6,5.30,5.91],['west',140,144.6,5.30,5.91],['west',182.6,187.5,1.05,2.26],['west',188.1,193.1,1.05,2.26],['west',207.2,212.1,1.05,2.26],['west',212.6,217.5,1.05,2.26]]
function print(){
 const c=document.createElement('canvas');c.width=768;c.height=1024;const g=record(c)
 g.fillStyle='#c3202c';g.fillRect(0,0,768,1024);g.fillStyle='#f3efee';g.textAlign='right';g.textBaseline='middle'
 const fit=(text,font,x,top,long,high)=>{g.save();g.translate(x,top);g.rotate(-Math.PI/2);g.font=font;const m=g.measureText(text),h=(m.actualBoundingBoxAscent||70)+(m.actualBoundingBoxDescent||0);g.scale(long/m.width,high/Math.max(1,h));g.textBaseline='alphabetic';g.fillText(text,0,0);g.restore()}
 const px=y=>y/587*1024,sans='"Arial Black","Helvetica Neue",Arial,"Noto Sans",sans-serif'
 fit('TÜRKİYE','900 100px '+sans,(357-300)/116*256,px(68),px(187),(357-330)/116*256*1.22)
 fit('トルコ','500 100px "Hiragino Sans","Noto Sans CJK JP",sans-serif',(383-300)/116*256,px(68),px(85),(383-362)/116*256)
 fit('TÜRKİYE CENTURY','900 100px '+sans,256+(600-530)/112*256,px(70),px(297),(600-580)/112*256*1.22)
 const t=new T.CanvasTexture(c);t.anisotropy=8;return t
}
export function turkeyShed(scene,light){
 const build=()=>{const P=[],U=[],I=[];return {P,U,I,quad(q,uv){const n=P.length/3;q.forEach((p,i)=>{P.push(...p);U.push(...uv[i])});I.push(n,n+1,n+2,n,n+2,n+3)},
  mesh(name,m){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();m.side=T.DoubleSide;const o=new T.Mesh(g,m);o.name=name;o.castShadow=o.receiveShadow=true;scene.add(o)}}}
 const cloth=build(),pane=build(),bar=build(),none=[[0,0],[1,0],[1,1],[0,1]]
 for(const [f,a,b,k]of banners){
  const at=faces[f].at,y0=.06,y1=7.24,d=.045,s=k*256,uv=k===2?none.map(([u,v])=>[(700+u*60)/768,.02+v*.02]):none.map(([u,v])=>[(s+u*256)/768,v])
  cloth.quad([at(a,y0,d),at(b,y0,d),at(b,y1,d),at(a,y1,d)],uv)
  for(const u of [a,b])cloth.quad([at(u,y0,0),at(u,y0,d),at(u,y1,d),at(u,y1,0)],none.map(()=>[.99,.01]))
  for(const y of [y0,y1-.05])bar.quad([at(a,y,d+.012),at(b,y,d+.012),at(b,y+.05,d+.012),at(a,y+.05,d+.012)],none)
 }
 for(const [f,a,b,y0,y1]of panes){const at=faces[f].at,w=.045/.149
  pane.quad([at(a+w,y0+.045,.02),at(b-w,y0+.045,.02),at(b-w,y1-.045,.02),at(a+w,y1-.045,.02)],none)
  for(const [p,q,r,s]of [[a,b,y0,y0+.045],[a,b,y1-.045,y1],[a,a+w,y0,y1],[b-w,b,y0,y1]])bar.quad([at(p,r,.035),at(q,r,.035),at(q,s,.035),at(p,s,.035)],none)}
 const words=print();cloth.mesh('トルコ館の黒い棟・赤い幕',follow(light.material(10,words,[1,1,1]),words))
 pane.mesh('トルコ館の黒い棟・窓',light.material(9,null,[.20,.215,.215]));bar.mesh('トルコ館の黒い棟・窓枠',light.material(10,null,[.11,.11,.12]))
}
