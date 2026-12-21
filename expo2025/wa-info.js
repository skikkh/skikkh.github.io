import {waCaps} from './wa-caps.js'
// 1-0 ドイツ館の案内所。中央の窓・赤黄の柱・腰板・円屋根は実測モデルを残す。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {fixedPrint} from './static-memory.js'
import {attachDetail} from './detail-assets.js'
const cache=new WeakMap()
const check='if(any(isnan(result))'
function counter(light){
 const group=new T.Group()
 const trim=light.material(10,null,[1,1,1])
 trim.fragmentShader=trim.fragmentShader.replace(check,`
  if(col.b>.82&&P.y>3.4){
    float nearLine=1.-smoothstep(13.,34.,distance(cameraPosition,P));
    result+=vec3(2.43,2.52,2.81)*power*nearLine;
  }
  `+check)
 const box=batch(group,trim)
 // 各面は等分円でなく張り出し端の折点。裏側の未確認区間に延長しない。
 const points=[[188.734,-218.002],[189.816,-218.518],[189.931,-218.552],[191.437,-218.611],[191.549,-218.577],[192.735,-217.993],[192.832,-217.929],[193.657,-216.397],[193.681,-216.276],[193.608,-214.886],[193.57,-214.755],[192.846,-213.438]]
 waCaps(box,points)
 for(let j=0;j<points.length-1;j++){
  const [x,z]=points[j],[u,v]=points[j+1]
  const a=Math.atan2(u-x,v-z),r=Math.hypot(u-x,v-z)
  function edge(y,w,h,d,k){
    box((x+u)/2+Math.cos(a)*d,y,(z+v)/2-Math.sin(a)*d,w,h,r+.017,k,a)
  }
  edge(3.458,.036,.058,.001,0x877664)
  edge(3.461,.017,.038,.024,0xebe5e1)
 }
 // 正面二枚だけ、ガラスに見える二条の暗い横桟。既設枠の見付け内に収める。
 for(const [x,z,u,v]of [[191.479,-217.744,192.345,-217.095],[192.45,-216.974,192.93,-216.057]]){
   const a=Math.atan2(u-x,v-z)
   // 写真の赤柱・黄柱の間。両面の上と下の押縁、縦の見付けをガラスの端に合わせる。
   const len=Math.hypot(u-x,v-z),nx=Math.cos(a),nz=-Math.sin(a)
   for(const y of [1.174,3.209]){
     box((x+u)/2+nx*.006,y,(z+v)/2+nz*.006,.025,.032,len,0x685c49,a)
   }
   for(const w of [.013,len-.013]){
     box(x+w*(u-x)/len+nx*.006,2.1915,z+w*(v-z)/len+nz*.006,.025,2.003,.026,0x584f42,a)
   }
   for(const y of [1.692,2.163]){
    box((x+u)/2+Math.cos(a)*.009,y,(z+v)/2-Math.sin(a)*.009,.036,.043,len-.052,0x413c38,a)
   }
 }
 box.add().name='第16便108 案内所の軒先と横桟'
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=86
 const ctx=canvas.getContext('2d')
 ctx.font='bold 78px sans-serif';ctx.fillStyle='#fff'
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Information',256,45,504)
 return {group,label:new T.CanvasTexture(canvas)}
}
// 案内欄ごとの文字と細い印の濃淡。用紙・外枠・色帯と分けて描く。
function wayStrokes(c,x,y,w,h,n,m,source,col,opacity){
 const code='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ._'
 c.fillStyle=col
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const k=i+n*j
  const a=code.indexOf(source[Math.floor(k/3)])>>(4-2*(k%3))&3
  if(a){
   c.globalAlpha=a*opacity/3
   c.fillRect(x+i*w/n,y+j*h/m,w/n+.08,h/m+.06)
  }
 }
 c.globalAlpha=1
}

// RL-in19。入口脇の7本。添字は既存の timber の順。色面は正面・側面とも柱ごとの幅に合わせる。
const wayText=[
 ['Exhibition','展示','#ee5759',.38,.18,1],
 ['Exhibition Fast Lane','優先入場レーン','#ffda36',.66,.51,0],
 ['Garden of Federal States','ドイツ連邦州の庭','#8fd34e',.91,.61,1],
 ['Shop','ショップ','#ba66aa',.17,.295],
 ['Stage','ステージ','#f297ae',.197,.29],
 ['Info Counter','インフォメーション','#25252c',.44,.69,0],
 ['Restaurant','レストラン','#9084dc',.423,.388,1]
]
// 上からの余白、下まで、各面の中心・横方向・幅。最初の面はリング側で、柱の横断面は正方形とは限らない。
const wayBases=[[2.753733,0.135,0.915,[198.983215,-226.863228,-2.471569,0.103567],[198.992241,-226.786842,-0.950971,0.10867],[198.92009,-226.77478,0.670139,0.103577],[198.911064,-226.851166,2.190703,0.108658]],[2.993122,0.11,1.73,[199.068909,-226.601898,-2.583845,0.106323],[199.082443,-226.525513,-0.991381,0.115319],[199.005775,-226.50943,0.619561,0.110786],[198.992241,-226.585815,2.190703,0.108658]],[3.118091,0.14,2.135,[198.446541,-226.091301,-2.522144,0.110777],[198.455566,-226.014915,-0.886619,0.114145],[198.378899,-226.002853,0.670048,0.103589],[198.369873,-226.079239,2.190817,0.108666]],[2.262513,0.135,0.965,[198.874985,-226.485306,-2.566332,0.118244],[198.888512,-226.408913,-0.886515,0.114154],[198.807335,-226.396851,0.619561,0.110786],[198.793808,-226.473244,2.190736,0.108679]],[2.638232,0.115,0.905,[198.302231,-225.870171,-2.465471,0.115653],[198.315765,-225.789764,-0.950775,0.108666],[198.234581,-225.777702,0.575082,0.118248],[198.221046,-225.858109,2.212879,0.120493]],[2.891957,0.14,1.765,[198.644981,-226.183769,-2.465389,0.115641],[198.653999,-226.103363,-0.886431,0.114143],[198.572823,-226.095322,0.676101,0.115632],[198.563805,-226.175728,2.255077,0.114154]],[2.504336,0.145,1.31,[198.672035,-226.457161,-2.583647,0.106318],[198.68557,-226.380768,-0.991492,0.11531],[198.608902,-226.364685,0.619481,0.110799],[198.595367,-226.441078,2.190736,0.108679]]]
function wayArtwork(c){
 for(const [i,[en,ja,bg,w,h,dir]] of wayText.entries()){
  const [,a,b]=wayBases[i],len=b-a
  c.save();c.translate((i+.5)*108,8);c.scale(930,930)
  c.fillStyle=bg;c.fillRect(-.058,-.008,.116,len+.016)
  c.fillStyle=c.strokeStyle=i===5?'#fffdf2':'#21202a'
  c.lineCap='round';c.lineJoin='round';c.lineWidth=.007
  if(dir!==undefined){
   c.save();c.translate(0,.061);c.rotate(dir*Math.PI/2)
   c.beginPath();c.moveTo(0,.026);c.lineTo(0,-.026)
   c.moveTo(-.021,-.006);c.lineTo(0,-.026);c.lineTo(.021,-.006);c.stroke()
   c.restore()
  }
  if(i===5){
   c.beginPath();c.arc(-.007,.167,.017,.32,4.28);c.stroke()
   c.beginPath();c.arc(-.005,.132,.006,0,2*Math.PI);c.fill()
   c.beginPath();c.moveTo(-.004,.145);c.lineTo(-.002,.161);c.lineTo(.014,.161)
   c.lineTo(.02,.175);c.lineTo(.026,.173);c.stroke()
  }
  c.translate(0,len-.045);c.rotate(-Math.PI/2)
  c.textAlign='left';c.textBaseline='middle'
  for(const [text,start,width] of [[en,0,w],[ja,w+.062,h]]){
   c.save();c.font=text===ja?'600 65px sans-serif':'600 74px sans-serif'
   c.translate(start,0);c.scale(width/Math.max(1,c.measureText(text).width),.001)
   c.fillText(text,0,0);c.restore()
  }
  c.restore()
 }
 // 黄の優先入場レーンの下。印刷の濃淡だけ読める掲示。
 c.fillStyle='#eee8e3';c.fillRect(758,8,162,228)
 wayStrokes(c,770,22,137,25,23,4,'05lllk001k5ll0002XRrXKu06CqLBFA','#312727',.81)
 wayStrokes(c,768,57,89,28,15,5,'001ll001ll001ll005L.005_K','#312727',.81)
 wayStrokes(c,861,56,45,32,8,5,'g00005k1FUJlmM','#312727',.81)
 wayStrokes(c,770,110,138,16,23,4,'Rp1ll503BA5llk0emglllg0.Fllllg0','#312727',.81)
 wayStrokes(c,770,130,135,16,22,4,'_A5lpl0fA0lmlg1k1lllg005mGGGlg','#312727',.81)
 wayStrokes(c,765,177,142,29,24,5,'001H_Bg0001GKFg0001G.Fg0001H.Zg2001H_.mb','#312727',.81)
}
function waySigns(parent,light){
 const xyz=[],uv=[],ix=[]
 function plane(face,y,h,u0,u1,v0,v1,offset=0,lift=.003,width){
  const [x,z,angle,w]=face,C=Math.cos(angle),S=Math.sin(angle)
  const base=xyz.length/3
  for(const k of [-1,1,1,-1]){
   const u=offset+k*(width??w)/2
   xyz.push(x+C*u-S*lift,y+(xyz.length/3-base>=2?h:0),z+S*u+C*lift)
  }
  uv.push(u0,1-v1,u1,1-v1,u1,1-v0,u0,1-v0)
  ix.push(base,base+1,base+2,base,base+2,base+3)
 }
 for(const [i,[top,a,b,...faces]] of wayBases.entries()){
  for(const [j,f] of faces.entries()){
   // 向きが確定しない矢印は元の柱面の印刷を生かす。
   const skip=j===0&&wayText[i][5]!==undefined?0:i===5?.214:.117
   plane(f,top-b,b-a-skip,(108*i+4)/928,(108*i+104)/928,(8+930*skip)/1896,(8+930*(b-a))/1896)
  }
  if(i===1)plane(faces[0],top-b-.241,.241,758/928,920/928,8/1896,236/1896,-.02,.004,.172)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
 const tex=new T.Texture(),mat=light.material(11,tex,[1.09,1.06,1.02])
 const mesh=new T.Mesh(g,mat)
 mesh.name='ドイツ館の案内所前・七本の案内と貼紙'
 mesh.onBeforeRender=(_r,_s,_c,_g,m)=>{
  if(m!==mat||tex.image)return
  const page=document.createElement('canvas');page.width=928;page.height=1896
  wayArtwork(page.getContext('2d'))
  tex.image=page;tex.anisotropy=4;fixedPrint(tex);tex.needsUpdate=true
 }
 g.addEventListener('dispose',()=>tex.dispose())
 attachDetail(parent,mesh)
}
export function waInfo(meshes,light){
 const m=meshes.find(o=>o.userData.label==='3-1-0')
 if(!m)return
 if(!cache.has(light))cache.set(light,counter(light))
 const {group,label}=cache.get(light)
 m.add(group)
 const mat=m.material
 if(mat.uniforms.waLetters)return
 waySigns(m,light)
 mat.uniforms.waLetters={value:label}
 mat.fragmentShader='uniform sampler2D waLetters;\n'+mat.fragmentShader.replace(check,`
  if(P.x>188.8&&P.x<193.19&&P.z< -213.52&&P.z> -218.1){
   vec2 off=P.xz-vec2(190.230536,-215.211237);
   if(P.y<1.107&&P.y>.008&&abs(length(off)-2.806)<.079){
     float g=min(min(length(off-vec2(1.68,-2.22)),length(off-vec2(2.46,-1.3))),
                 min(length(off-vec2(2.78,-.05)),length(off-vec2(.51,-2.73))));
     float wash=exp(-3.27*g*g-3.34*(.68-P.y)*(.68-P.y));
     result+=vec3(.544,.383,.247)*wash*power;
   }
   // 二枚のガラスの平面内だけ。案内の文字、赤い柱、黄の柱には掛けない。
   if(P.x>191.47&&P.x<192.94&&P.y>1.158&&P.y<3.225){
     vec2 a=P.xz-vec2(191.479,-217.744),b=P.xz-vec2(192.450,-216.974);
     vec2 d=vec2(.866,.649),e=vec2(.480,.917);
     float u=dot(a,d)/dot(d,d),v=dot(b,e)/dot(e,e);
     if((u>.0&&u<1.&&abs(dot(a,vec2(d.y,-d.x)))<.002)||
        (v>.0&&v<1.&&abs(dot(b,vec2(e.y,-e.x)))<.002)){
       vec3 sky=reflect(-view,n);
       float sheen=pow(1.-sat(abs(dot(n,view))),4.);
       float edge=smoothstep(2.95,3.225,P.y)+1.-smoothstep(1.158,1.32,P.y);
       result=mix(result,atmosphere(sky)*mix(.52,.09,power),(.075+.35*sheen)*smoothstep(-.18,.35,sky.y));
       result*=1.-.19*edge;
     }
   }
   if(abs(P.x-193.007)<.022&&P.z> -215.731&&P.z< -215.515&&P.y>1.19&&P.y<2.53){
     float ink=texture2D(waLetters,vec2((P.y-1.19)/1.34,(P.z+215.731)/.216)).a;
     result=mix(result,vec3(.917,.922,.91)*mix(1.,.283,power),ink*(1.-smoothstep(10.,23.,distance(P,cameraPosition))));
   }
  }
  `+check)
 mat.needsUpdate=true
}
