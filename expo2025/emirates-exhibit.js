import * as T from './lib/three.module.min.js'
// 調査試案。会期4Kの掲示と測点の膨らみを同一柱に仮対応。位置・方位・寸法は未確定。

export function emiratesInteriorInfo(root,light){
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas');cv.width=1536;cv.height=1152
 const c=cv.getContext('2d');if(!c)return
 c.scale(.75,.75);c.fillStyle='#e7e7df';c.fillRect(0,0,2048,1536);c.fillStyle='#30312e'
 // 実際のパネルから確かめられる見出しのみ。読めない本文は行の濃淡を表す点線。
 c.font='500 58px sans-serif';const title='大地から天空へ';for(let i=0;i<title.length;i++)c.fillText(title[i],1050,155+i*68)
 c.font='500 48px Arial,sans-serif';c.textAlign='right';c.direction='rtl';c.fillText('من الأرض إلى الأثير',1940,390,710)
 c.textAlign='left';c.direction='ltr';c.font='500 56px Arial,sans-serif';c.fillText('Earth to Ether',1390,1430,550)
 let seed=17;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 c.strokeStyle='#595b56';c.lineWidth=2.0
 for(let n=0;n<15;n++)for(let j=0;j<27;j++){
  const x=970-n*40,y=150+j*30
  // 文章を捏造せず、判読不能な字の画数・密度に近い細い断片を残す。
  c.beginPath();c.moveTo(x-5,y+2);c.lineTo(x+5,y+2)
  if(rnd()>.25){c.moveTo(x-6,y+8);c.lineTo(x+7,y+8)}
  if(rnd()>.25){c.moveTo(x-3,y);c.lineTo(x-3,y+15)}
  if(rnd()>.50){c.moveTo(x+5,y+4);c.lineTo(x+5,y+14)}c.stroke()
 }
 for(let paragraph=0;paragraph<3;paragraph++)for(let line=0;line<7;line++){
  const y=455+paragraph*150+line*18;let x=1320
  while(x<1900){const width=8+rnd()*21;c.beginPath();c.moveTo(x,y);c.lineTo(x+width,y+(rnd()-.5)*3);c.stroke();x+=width+4+rnd()*10}
 }
 for(let line=0;line<10;line++){
  const y=1015+line*25;let x=1320
  while(x<1880){const width=7+rnd()*25;c.beginPath();c.moveTo(x,y);c.lineTo(x+width,y);c.stroke();x+=width+5+rnd()*12}
 }
 // 下部の平面と確読できる入口・出口。領域の比率や向きは近似。
 c.strokeStyle='#91938d';c.lineWidth=5;c.beginPath();c.moveTo(90,1090);c.lineTo(90,1420);c.lineTo(840,1420);c.lineTo(965,1100);c.lineTo(90,900);c.stroke()
 c.fillStyle='#494b47';c.font='26px sans-serif';c.fillText('入口',105,1270);c.fillText('出口',105,1050);c.fillText('現在位置',220,1270)
 c.beginPath();c.arc(315,1258,8,0,Math.PI*2);c.fill()
 c.font='20px Arial,sans-serif';c.fillText('Explorers of Space',220,1095);c.fillText('Catalysts of Healthcare',420,1180);c.fillText('Roots of a Nation',200,1350);c.fillText('Stewards of Sustainability',500,1350)
 const tex=new T.CanvasTexture(cv);tex.anisotropy=2
 const mat=light.material(0,tex,[1,1,1]);mat.side=T.DoubleSide
 mat.fragmentShader=mat.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`result=mix(result,base*mix(vec3(.92,.91,.87),vec3(.54,.48,.39),night),.55);if(any(isnan(result))`)
 mat.addEventListener('dispose',()=>tex.dispose())
 const center=[.314,-12.486],radius=1.22,a0=2.70,a1=1.25,positions=[],uv=[]
 function p(a,y){return [center[0]+radius*Math.cos(a),y,center[1]+radius*Math.sin(a)]}
 for(let i=0;i<36;i++){
  const t=i/36,T=(i+1)/36,a=a0+(a1-a0)*t,b=a0+(a1-a0)*T,A=p(a,.42),B=p(b,.42),C=p(b,1.93),D=p(a,1.93)
  positions.push(...A,...B,...C,...C,...D,...A);uv.push(t,0,T,0,T,1,T,1,t,1,t,0)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const panel=new T.Mesh(geo,mat);panel.name='P18 館内の案内板';root.add(panel)
}

// 会期映像に見える編み物の立ち上がり。柱との対応と境界・材料の見えは推定。

export function emiratesInteriorMat(root,light){
 if(typeof document==='undefined')return
 const cv=document.createElement('canvas');cv.width=cv.height=1024
 const c=cv.getContext('2d');if(!c)return
 c.fillStyle='#baa987';c.fillRect(0,0,1024,1024)
 let seed=991;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // 編み目の交差を画像ではなく生成。遠景のモアレはミップマップで平均化。
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const lum=155+Math.floor(rnd()*43),alt=(x+y)%2
  c.fillStyle=`rgb(${lum+25},${lum+14},${lum-5})`;c.fillRect(x*8+(alt?1:0),y*8+1,7,3)
  c.fillStyle=`rgba(77,66,49,${.10+rnd()*.13})`;c.fillRect(x*8+1,y*8+5,5,2)
 }
 c.fillStyle='#5d4b3c';c.textAlign='center';c.direction='rtl';c.font='600 92px sans-serif';c.fillText('من الأرض إلى الأثير',512,395,930)
 c.direction='ltr';c.font='600 112px sans-serif';c.fillText('大地から天空へ',512,570,920)
 c.font='600 67px Arial,sans-serif';c.fillText('EARTH TO ETHER',512,720,930)
 const tex=new T.CanvasTexture(cv);tex.anisotropy=2;const mat=light.material(0,tex,[1,1,1]);mat.side=T.DoubleSide
 mat.fragmentShader=mat.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`result=mix(result,base*mix(vec3(1.05,1.02,.94),vec3(.55,.45,.34),night),.55);if(any(isnan(result))`)
 mat.addEventListener('dispose',()=>tex.dispose())
 const x=.314,z=-12.486,a0=2.70,a1=4.62,vertices=[],uv=[]
 function pos(u,v){
  const a=a0+(a1-a0)*u,top=2.42+.12*Math.sin(u*7),y=.018+(top-.018)*v,r=1.18+.26*(1-v)+.035*Math.sin(u*12+v*3)
  return [x+r*Math.cos(a),y,z+r*Math.sin(a)]
 }
 for(let j=0;j<8;j++)for(let i=0;i<32;i++){
  const u=i/32,U=(i+1)/32,v=j/8,V=(j+1)/8,A=pos(u,v),B=pos(U,v),C=pos(U,V),D=pos(u,V)
  vertices.push(...A,...B,...C,...C,...D,...A);uv.push(1-u,v,1-U,v,1-U,V,1-U,V,1-u,V,1-u,v)
 }
 // 床面と立上りを同じジオメトリ・マテリアルにまとめ、描画と解放を一回にする。
 for(let i=0;i<32;i++){
  const u=i/32,U=(i+1)/32,a=a0+(a1-a0)*u,b=a0+(a1-a0)*U
  const q=(ang,r)=>[x+r*Math.cos(ang),.019,z+r*Math.sin(ang)]
  const ra=2.1+.14*Math.sin(u*8),rb=2.1+.14*Math.sin(U*8),A=q(a,1.40),B=q(b,1.40),C=q(b,rb),D=q(a,ra)
  vertices.push(...A,...B,...C,...C,...D,...A);uv.push(u,.02,U,.02,U,.16,U,.16,u,.16,u,.02)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,mat);mesh.name='P18 館内の編み物と敷物';root.add(mesh)
}

// 会期画像で板と敷物の背後に見える縦格子。寸法と位置は測点からの近似。

export function emiratesInteriorLattice(root,light){
 const x=.314,z=-12.486,r=1.08,a0=1.35,a1=4.95,steps=34
 const mat=light.material(5,null,[1,.92,.80]);mat.fragmentShader=mat.fragmentShader.replace('if(any(isnan(result))',`result=mix(result,base*mix(vec3(.96,.84,.66),vec3(.55,.36,.22),night),.62);if(any(isnan(result))`)
 const geo=new T.BoxGeometry(1,1,1),mesh=new T.InstancedMesh(geo,mat,steps)
 const matrix=new T.Matrix4(),pos=new T.Vector3(),scale=new T.Vector3(),rot=new T.Quaternion(),axis=new T.Vector3(0,1,0)
 for(let i=0;i<steps;i++){
  const a=a0+(a1-a0)*i/(steps-1);pos.set(x+r*Math.cos(a),1.25,z+r*Math.sin(a));scale.set(.043,2.45,.04);rot.setFromAxisAngle(axis,-a);mesh.setMatrixAt(i,matrix.compose(pos,rot,scale))
 }
 mesh.name='P18 案内を支える格子';mesh.computeBoundingSphere();root.add(mesh)
 const bands=new T.InstancedMesh(geo,mat,(steps-1)*3);let k=0
 for(const y of [.10,1.15,2.35])for(let i=0;i<steps-1;i++){
  const a=a0+(a1-a0)*i/(steps-1),b=a0+(a1-a0)*(i+1)/(steps-1),m=(a+b)/2
  pos.set(x+r*Math.cos(m),y,z+r*Math.sin(m));scale.set(2*r*Math.sin((b-a)/2),.037,.035);rot.setFromAxisAngle(axis,Math.PI/2-m);bands.setMatrixAt(k++,matrix.compose(pos,rot,scale))
 }
 bands.name='P18 案内格子の横木';bands.computeBoundingSphere();root.add(bands)
}
