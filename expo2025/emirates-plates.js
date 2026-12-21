// UAE前庭の杉柱に見える小さな説明板。会期映像では文字列は判読できない。
import * as T from './lib/three.module.min.js'
import {emiratesCourtRows as rows} from './emirates-court-data.js'

export function emiratesPlates(root,light){
 if(typeof document==='undefined')return
 root.updateMatrix()
 const inverse=root.matrix.clone().invert(),axis=[.41544723,-.90961728],normal=[.90961728,.41544723]
 // 前庭の近接4K画像に2枚を確認。柱の対応・大きさは視点からの候補であり未実測。
 const centers=[rows[0][1],rows[0][2]]
 const cv=document.createElement('canvas');cv.width=1024;cv.height=320
 const c=cv.getContext('2d');c.clearRect(0,0,1024,320)
 function plate(offset,color,lines,round){
  c.save();c.translate(offset,0);c.fillStyle=color;c.strokeStyle='#a59b83';c.lineWidth=4
  c.beginPath()
  if(round){
   c.moveTo(80,34);c.lineTo(432,34);c.quadraticCurveTo(486,34,486,88);c.lineTo(486,232)
   c.quadraticCurveTo(486,286,432,286);c.lineTo(80,286);c.quadraticCurveTo(26,286,26,232)
   c.lineTo(26,88);c.quadraticCurveTo(26,34,80,34);c.closePath()
  }else c.ellipse(256,160,239,126,0,0,Math.PI*2)
  c.fill();c.stroke()
  // 動画上で見える行だけ。文字列・言語は未確認。
  c.strokeStyle='rgba(83,78,66,.46)';c.lineWidth=2
  for(const [y,l,r] of lines){c.beginPath();c.moveTo(l,y);c.lineTo(r,y);c.stroke()}
  if(!round){c.fillStyle='#847b69';for(const x of [42,470]){c.beginPath();c.arc(x,160,6,0,Math.PI*2);c.fill()}}
  c.restore()
 }
 plate(0,'#d9d1b8',[[104,105,408],[118,96,415],[132,99,412],[146,125,398],[171,101,410],[185,98,414],[210,101,408],[224,108,405]],false)
 plate(512,'#c6bc79',[[112,105,405],[130,100,410],[148,96,417],[166,98,412],[184,101,405],[202,108,395]],true)
 const tex=new T.CanvasTexture(cv);tex.anisotropy=2
 const mat=light.material(0,tex,[1,1,1]);mat.side=T.FrontSide
 mat.fragmentShader=mat.fragmentShader.replace('if(mapped)base=texture2D(tex,U).rgb;',
  'if(mapped){vec4 mark=texture2D(tex,U);if(mark.a<.35)discard;base=mark.rgb;}')
 mat.fragmentShader=mat.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 mat.addEventListener('dispose',()=>tex.dispose())
 const positions=[],uv=[]
 for(const [index,center] of centers.entries()){
  const point=(u,y)=>new T.Vector3(center[0]+axis[0]*u+normal[0]*.115,y,center[1]+axis[1]*u+normal[1]*.115).applyMatrix4(inverse)
  const p=[point(-.10,1.19),point(.10,1.19),point(.10,1.31),point(-.10,1.31)]
  for(const i of [0,1,2,2,3,0]){positions.push(...p[i].toArray());uv.push(...[[index*.5,0],[(index+1)*.5,0],[(index+1)*.5,1],[index*.5,1]][i])}
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 const plates=new T.Mesh(g,mat);plates.name='P18 前庭の小さな説明板';root.add(plates)
}
