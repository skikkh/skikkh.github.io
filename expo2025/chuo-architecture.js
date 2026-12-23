import * as T from './lib/three.module.min.js'

function texture(w,h,colour){
 const pixels=new Uint8Array(4*w*h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const k=4*(j*w+i),c=colour(i,j)
   for(let n=0;n<3;n++)pixels[k+n]=Math.min(255,Math.max(0,c[n]))
   pixels[k+3]=255
 }
 const map=new T.DataTexture(pixels,w,h)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}
function mottled(){
 const noise=texture(192,256,(i,j)=>{
   const f=39+6*Math.sin(.19*i+1.07*Math.cos(j*.49))+5*Math.cos(.236*j+i*.17)+6*Math.sin(i*12.361+j*14.63)
   const k=f+Math.max(0,Math.cos(.928*i+.546*j)*Math.sin(.84*i-.921*j))**3*33
   return [k,k+2,k+5]
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.repeat.set(2,4)
 return noise
}
// ホーム柱の石目と曲面の角。門形の帯の内側に照明を設ける。
export function columns(b){
 const map=mottled(),mat=b.material({map,metalness:.13,roughness:.46})
 const shape=new T.Shape()
 const w=.288,r=.102,d=.255
 shape.moveTo(-w+r,-d);shape.lineTo(w-r,-d);shape.quadraticCurveTo(w,-d,w,-d+r)
 shape.lineTo(w,d-r);shape.quadraticCurveTo(w,d,w-r,d);shape.lineTo(-w+r,d)
 shape.quadraticCurveTo(-w,d,-w,d-r);shape.lineTo(-w,-d+r);shape.quadraticCurveTo(-w,-d,-w+r,-d)
 const form=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:6})
 const uv=form.getAttribute('uv'),pos=form.getAttribute('position')
 for(let j=0;j<uv.count;j++)uv.setXY(j,.5+Math.atan2(pos.getX(j),pos.getY(j))/(Math.PI*2),pos.getZ(j))
 form.rotateX(-Math.PI/2)
 const section=form.clone().scale(1,3.87,1),rim=form.clone().scale(1.007,.066,1.007)
 form.dispose()
 return (x,z)=>{
   b.detail(section,mat,x,.062,z,0xffffff)
   b.detail(rim,'金属',x,0,z,0xb9b9b9)
   for(const k of [-1,1]){
     b.box(x+.282*k,1.922,z,.012,3.81,.014,0x17191c)
     b.box(x+.29*k,1.88,z-Math.sign(z)*.141,.021,3.76,.065,0xfffaf3,'灯')
   }
 }
}
export function opposite(b,id,len){
 // 対面の金属板。継手で途切れる反射とLEDの近傍の回り込みを帯の上下につなぐ。
 const map=texture(1536,240,(i,j)=>{
   const y=(j+.5)*5.78/240-1.325,x=(i+.5)*2*len/1536-len
   const dist=Math.abs(x-Math.round(x/3.2)*3.2)
   const stripe=.59+.41*Math.cos(.986*x+.27*Math.sin(x*.5))
   const reflection=33*stripe*Math.exp(-((y-2.19)**2)*6)+18*stripe*Math.exp(-((y-1.28)**2)*7)
   const light=id?0:Math.exp(-Math.abs(y-1.68)*9.7)
   const grain=Math.sin(1324.12*i+12.1*j)+Math.sin(3541.05*j-.3*i)
   const f=(id?107:27)+reflection+1.45*grain+4*Math.cos(x*.62)+4*Math.sin(y*9)-(dist<.043?9:0)
   return [f,f+2+73*light,f+3+47*light]
 })
 const wall=b.material({map,metalness:id?.19:.412,roughness:id?.58:.37})
 const plane=new T.PlaneGeometry(2*len,5.78)
 for(const side of [-1,1]){
   const angle=side>0?Math.PI:0
   b.detail(plane,wall,0,1.565,side*8.203,0xffffff,angle)
   for(const y of [.561,2.78,2.853])b.box(0,y,side*8.191,2*len,.019,.023,0x15191b)
   for(let i=-Math.floor(len/3.2);i<=Math.floor(len/3.2);i++){
     const x=i*3.2
     b.box(x,1.56,side*8.187,.014,5.53,.029,0x111416)
     b.box(x+.012,1.56,side*8.185,.006,5.53,.023,0x80817f,'金属')
   }
   const h=id?1.36:1.68
   b.box(0,h,side*8.16,2*len,id?.16:.102,.035,id?0x009046:0x00965e,'灯')
   if(!id)b.box(0,h,side*8.137,2*len,.063,.015,0x24fa9d,'灯')
   for(const a of [-14,-6,2,10,16]){
     const x=(a+.5)*3.2
     b.box(x,h+.111,side*8.14,3.197,1.341,.059,0x0b0d0f)
     b.box(x,h+.111,side*8.102,3.154,1.306,.018,0x6d6e69,'金属')
     const mesh=b.sign(x,h+.111,side*8.086,3.133,1.289,angle,'駅案内'+id+side)
     const tex=mesh.material.map
     if(tex.name)continue
     tex.name='壁面駅名'+(id?'C10':'C09')+side
     const canvas=tex.image;canvas.width=1120;canvas.height=460
     const c=canvas.getContext('2d')
     const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     const text=(t,x,y,size,w,col='#f6fdff')=>{
       c.fillStyle=col;c.font='600 '+size+'px "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
       c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
     }
     for(let i=0;i<280;i++){
       const a=i*4,p=Math.round((id?73:22)+14*Math.cos(i*.024)+13*Math.exp(-((i-75)**2)/650))
       rect(a,0,4,460,'rgb('+p+','+(p+4)+','+(p+6)+')')
       rect(a,24,4,172,'rgba(211,211,196,'+(.067+.049*Math.sin(i*.027))+')')
     }
     rect(0,248,1120,45,'#02af6b');rect(0,254,1120,32,'#05c986')
     text('C',62,48,57,68,'#22e485')
     text('中央線',61,91,17,104);text('Chuo Line',61,111,13,105)
     text(id?'こすもすくえあ':'ゆめしま',560,77,30,385)
     text(id?'コスモスクエア':'夢　洲',560,146,80,804)
     text(id?'Cosmosquare':'Yumeshima',560,213,43,640)
     text(id?'C10':'C09',560,271,37,108)
     const right=side<0
     for(const dir of id?[-1,1]:[1]){
       const end=dir*(right?1:-1)
       const endName=id?(dir>0?'大阪港':'夢洲'):'コスモスクエア'
       text(endName,560+end*399,347,38,306)
       text(id?(dir>0?'Osakako':'Yumeshima'):'Cosmosquare',560+end*410,391,26,281)
       text(id?(dir>0?'C11':'C09'):'C10',560+end*495,271,31,99)
       for(const dx of [170,408])text(end<0?'≪':'≫',560+end*dx,271,38,57)
     }
     tex.needsUpdate=true
   }
 }
}
// 映像面の保護ガラス。目と表示面を結んだ反射光が軌道側照明と交わる位置に映り込みを出す。
export function boardLens(b){
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`varying vec3 point;
   void main(){
     vec4 p=vec4(position,1.);
     #ifdef USE_INSTANCING
      p=instanceMatrix*p;
     #endif
     vec4 q=modelMatrix*p;
     point=q.xyz;
     gl_Position=projectionMatrix*viewMatrix*q;
   }`,
   fragmentShader:`varying vec3 point;
   void main(){
     vec3 ray=normalize(point-cameraPosition);
     float track=abs(point.z+ray.z*(3.52-point.y)/max(.015,ray.y));
     float d=abs(track-4.683);
     float lamp=(1.-smoothstep(.022,.073,d))+.35*exp(-9.*d);
     float atEdge=pow(1.-abs(ray.x),3.);
     float strength=(.012+.29*clamp(lamp,0.,1.)+.10*atEdge);
     gl_FragColor=vec4(mix(vec3(.13,.21,.3),vec3(.99,.95,.82),min(1.,lamp)),strength);
     #include <colorspace_fragment>
   }`
 })
 return (x,h,z,width,height)=>{
   b.box(x,h,z,.16,height+.022,width+.011,0xffffff,mat)
 }
}

export function directionSign(b,x,id,side){
 const angle=side>0?Math.PI:0,z=side*4.676
 b.box(x,3.801,side*4.718,4.069,.485,.054,0x17191c,'金属')
 const mesh=b.sign(x,3.799,z,4.012,.437,angle,'番線標'+id+'-'+side)
 const tex=mesh.material.map
 if(tex.name)return
 tex.name='番線標'+id+'-'+side
 const canvas=tex.image;canvas.width=1380;canvas.height=152
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const text=(s,x,y,n,l,col='#eff4f5')=>{
   c.fillStyle=col;c.font='600 '+n+'px "Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'
   c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,l)
 }
 const inbound=id&&side>0
 rect(0,0,1380,152,'#121517')
 for(let j=0;j<38;j++)rect(0,j*4,1380,4,'rgba(180,186,195,'+(.035+.024*Math.cos(j*.13))+')')
 rect(0,145,1380,7,'#00ad5d')
 rect(10,7,132,130,'#46a644')
 text(side>0?'2':'1',76,73,123,98)
 text(inbound?'夢洲 方面':id?'本町・長田・学研奈良登美ヶ丘 方面':'コスモスクエア・本町・長田・学研奈良登美ヶ丘 方面',716,48,57,1071)
 text(inbound?'for Yumeshima':id?'for Hommachi, Nagata and Gakken-Nara-Tomigaoka':'for Cosmosquare, Hommachi, Nagata and Gakken-Nara-Tomigaoka',716,111,28,1067,'#ccd2d9')
 text('C',1315,56,61,85,'#21dd75');text('中央線',1315,106,19,94)
 tex.needsUpdate=true
}
export function dots(b){
 const map=texture(320,160,(i,j)=>{
   const x=(i+.5)%32-16,y=(j+.5)%32-16
   const r=Math.hypot(x,y)
   const k=r<5.3?9:r<7.7?8*(x*.56+y):r<9.5?-31:r<12?-11:0
   const v=(i%160<2||j%160<2)?-66:k
   return [249+.6*v,202+v,28+.53*v]
 })
 return b.material({map,bumpMap:map,bumpScale:.0012,roughness:.49})
}
