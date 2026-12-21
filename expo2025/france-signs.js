// フランス館の屋外案内。会期写真の図記号を線と円弧で作り、表裏とも正立させる。
import * as T from './lib/three.module.min.js'
import {air,vert,varying,wrap} from './light.js'
import {fixedPrint} from './static-memory.js'
import {batch} from './scenery.js'
const V=(...v)=>new T.Vector3(...v)
const edge=384,H=1024
function graphics(){
 const c=document.createElement('canvas')
 c.width=edge*4;c.height=H
 const g=c.getContext('2d')
 g.lineJoin='round';g.lineCap='round'
 g.fillStyle='#f5f6f5';g.fillRect(0,0,c.width,c.height)
 const path=d=>g.stroke(new Path2D(d))
 function ring(x,y,r){
   g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke()
 }
 function frame(x,y,w,h,b,draw){
   g.save();g.translate(x,y);g.scale(edge/w,(x===3*edge?320:H)/h)
   g.strokeStyle=x===3*edge?'white':'#191c23'
   g.lineWidth=b
   draw()
   g.restore()
 }
 // 杖、妊婦、幌のあるベビーカー、車いす。杖と背もたれを閉じない。
 frame(0,0,210,594,3.3,()=>{
   ring(110,58,8)
   path('M132 105 L118 71 H102 L93 112 H120 L113 147 Q109 157 106 146 L104 122 M128 151 V111 C128 103 136 102 138 110')
   ring(110,193,8)
   path('M120 247 C108 254 92 248 96 229 L101 210 H117 L124 233 Q118 224 104 226 M98 257 L104 294 Q108 300 111 294 L120 263')
   path('M67 346 Q82 345 87 351 L108 382 H92 Q75 381 75 359 H137 Q136 335 112 333 V350 M138 366 V378 Q138 382 133 382 H117')
   ring(99,398,7.4);ring(122,398,7.4)
   ring(106,453,8)
   path('M119 527 A21 21 0 1 1 102 494 H121 L115 474 Q114 469 108 469 H102 V503 Q116 503 122 514 L135 534 Q139 540 142 534 L131 502')
 })
 // クロワッサン二つとクープ三つのバゲット。上下の巻きは別の形。
 frame(edge,0,180,532,2.7,()=>{
   path('M61 71 C48 75 13 83 24 94 C28 98 41 97 47 99 C69 105 83 115 97 144 C106 167 119 148 118 122 M104 82 L121 97 Q128 107 118 114 L89 132 C84 134 75 124 81 119 L114 87 Q119 80 113 75 L101 66 Q91 60 85 69 L60 107 C55 115 39 109 42 101 L56 70 Q60 61 72 64 C88 71 70 71 61 71')
   path('M105 399 C110 373 108 337 105 319 C104 306 79 317 81 328 C82 337 99 342 99 332 Q99 310 94 273 C94 257 65 271 70 283 C75 294 88 295 89 286 Q91 263 84 222 C82 204 48 221 56 234 C59 242 75 246 76 234 C82 196 50 124 35 147 C17 173 54 363 75 412 C96 458 114 442 117 386')
   path('M29 452 C25 428 34 417 40 428 C55 457 70 476 98 481 C128 487 102 505 68 504 M45 496 L28 476 Q22 468 32 462 L52 447 C58 442 65 453 61 458 L33 488 Q29 494 36 500 L48 509 Q57 516 63 505 L78 473 C81 465 95 472 92 479 L79 508 Q76 517 65 512')
 })
 // 演台と三人、肘掛け椅子と脚付きグラス。上部の余白も実物通りに取る。
 frame(2*edge,0,187,526,2.9,()=>{
   ring(93,186,9.4)
   path('M71 252 L67 232 Q66 226 72 226 L104 227 M78 226 L83 203 H104 L110 232 M114 227 Q124 226 123 232 L119 255')
   for(const x of [49,94,139])ring(x,263,9.1)
   path('M29 292 Q28 278 39 278 H58 Q69 278 69 291 Q72 296 75 291 Q74 279 85 279 H104 Q114 279 114 292 Q117 297 120 292 Q120 280 132 280 H147 Q160 280 159 295')
   path('M44 400 V379 Q44 365 59 365 L110 366 Q125 366 125 383 V403 M58 434 V424 A14 14 0 0 0 30 424 V465 Q30 474 38 474 L121 475 M69 432 C98 427 119 436 120 448 C114 451 110 441 111 433 V425 A13 13 0 0 1 137 425 V470 Q137 476 144 476 H158 V410 H141 M143 395 V377 H158 V387 Q158 397 150 397 V410')
 })
 g.fillStyle='#000';g.fillRect(3*edge,0,edge,H)
 frame(3*edge,0,160,135,4,()=>{
   path('M125 117 V58 Q125 48 115 48 Q105 48 105 58 V120 Q105 129 95 129 Q85 129 85 120 V45 Q85 35 75 35 Q65 35 65 45 V111 Q65 120 55 120 Q45 120 45 111 V37 C45 13 26 24 32 32 C34 35 38 36 43 33 C36 46 14 43 14 27 Q14 13 29 13 H128 C158 13 151 45 133 42 C114 39 126 20 135 29')
 })
 frame(3*edge,336,172,148,4.2,()=>{
   path('M19 10 L20 56 L25 59 M31 10 L32 52 M43 10 L47 58 L33 65 Q27 68 29 76 L39 132 Q41 135 43 133 L45 74')
   path('M71 58 Q57 44 68 19 C80 -5 111 33 94 54 Q90 59 81 64 Q75 67 76 74 L86 133 Q88 136 90 133 L92 74')
   path('M121 58 L117 10 Q135 10 136 27 L140 60 L124 67 Q118 70 119 76 L130 133 Q132 136 134 133 L135 74')
 })
 frame(3*edge,672,220,183,5.3,()=>{
   path('M13 53 V130 Q13 136 19 136 H201 Q207 136 207 130 V53 M84 85 L12 44 Q9 39 16 39 H204 Q211 39 208 44 L136 85')
   g.beginPath()
   for(let i=0;i<=24;i++){
     const a=Math.PI*i/12,r=i%2?24:26
     g.lineTo(110+r*Math.cos(a),89+r*Math.sin(a))
   }
   g.stroke();ring(110,89,13)
 })
 const tex=new T.CanvasTexture(c)
 tex.anisotropy=4
 return tex
}

// 平面の座標は館の間口方向と広場方向。手前2本は布の面と矢印が直交。
// 奥の左・優先はPLATEAUの柱芯。残りは Hikari-06 と同じ画面に写る4本を投影して照合。
const poles=[
 [-5.326,20.835,0,-1,.005,-1,0],
 [10.218,12.668,1,-1,.078,-1,0],
 [11.448,12.733,2, 1,.078, 1,0],
 [8.945,20.376,1, 1,0,0,-1],
 [10.859,20.361,2,-1,0,0,-1]
]
export function pennants(group,light,origin,angle,frame){
 const root=new T.Group()
 root.position.copy(origin);root.rotation.y=angle;group.add(root)
 const pipe=batch(root,frame,new T.CylinderGeometry(.5,.5,1,16))
 const xyz=[],uv=[],idx=[]
 const tex=wrap(null)
 const cloth=new T.ShaderMaterial({
   uniforms:{...light.uniforms,imprint:tex},vertexShader:vert,
   fragmentShader:varying+air+`
    uniform float captureFloor;
    uniform sampler2D imprint;
    void main(){
      if(P.y<captureFloor)discard;
      vec3 printColor=texture2D(imprint,U).rgb;
      if(U.x>.75){
        if(printColor.r<.39)discard;
        gl_FragColor=vec4(haze(vec3(.93,.95,.975)*mix(.98,.77,night),P),1.);
      }else{
        vec3 n=normalize(cross(dFdx(P),dFdy(P)));
        float edge=smoothstep(.469,.5,abs(U.y-.5));
        float gain=.915+.08*dot(sun,n)+.081*edge-.135*smoothstep(.479,.49,abs(fract(U.x*4.)-.5));
        vec3 color=mix(vec3(.955,.972,1.)*gain,vec3(.53,.525,.606)*gain,night);
        gl_FragColor=vec4(haze(printColor*color,P),1.);
      }
    }`})
 // 旗5枚と3門の白いピクトグラム。WebGLの手前面規則で反対側の図柄を隠す。
 function surface(cols,rows,fn){
   const start=xyz.length/3
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const [p,s,t]=fn(i/cols,j/rows)
     xyz.push(p.x,p.y,p.z);uv.push(s,1-t)
     if(i&&j){
       const d=start+j*(cols+1)+i,a=d-cols-2
       idx.push(a,d,a+1,a,d-1,d)
     }
   }
 }
 const dark=0x353641
 for(const [x,z,art,side,a,dx,dz] of poles){
   const c=Math.cos(a),s=Math.sin(a)
   const pt=(u,y,v=0)=>V(x+c*u-s*v,y,z+s*u+c*v)
   const arrow=(t,y)=>pt(t*dx,y,t*dz)
   const turn=j=>arrow(.104*(1-Math.cos(j*Math.PI/20)),3.548+.104*Math.sin(j*Math.PI/20))
   pipe(x,1.774,z,.078,3.548,.078,dark)
   for(let j=0;j<10;j++)pipe.bar(turn(j),turn(j+1),.078,dark)
   pipe.bar(turn(10),arrow(.784,3.652),.078,dark)
   for(const sign of [-1,1]){
     pipe.bar(arrow(.801,3.652),arrow(.687,3.652+.113*sign),.08,dark)
     pipe.bar(arrow(.685,3.652+.115*sign),arrow(.681,3.652+.119*sign),.074,0xbabcc3)
   }
   for(const y of [2.102,3.511]){
     pipe.bar(pt(.03*side,y),pt(.578*side,y),.037,0xf4f5f6)
     pipe.bar(pt(.578*side,y),pt(.595*side,y),.041,dark)
   }
   for(const face of [1,-1]){
     surface(8,10,(u,v)=>{
       const t=.5+(u-.5)*face
       const ripple=.012*Math.sin(Math.PI*v)*Math.sin(5*t+v*4+art)
       const p=pt(.309*side+.54*(t-.5),3.512-v*1.411,ripple+.0021*face)
       return [p,(art+.015+.97*u)*.25,.006+.988*v]
     })
   }
 }
 function icon(i,root,face){
   const [x,y,w,h]=[[.422,3.343,.288,.276],[.409,3.343,.293,.322],[.424,3.343,.287,.244]][i]
   const q=new T.Quaternion().setFromAxisAngle(V(0,1,0),root.rotation.y-angle)
   const offset=root.position.clone().sub(origin).applyAxisAngle(V(0,1,0),-angle)
   surface(1,1,(u,v)=>[V((x+(u-.5)*w)*face,y+(.5-v)*h,.0265*face).applyQuaternion(q).add(offset),.752+.246*u,(i*336+2+316*v)/H])
 }
 function end(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(idx)
   const signs=new T.Mesh(geo,cloth)
   signs.name='優先・パン・演台と椅子の旗、三門の図記号'
   signs.onBeforeRender=()=>{
     if(!tex.value){
       tex.value=graphics()
       fixedPrint(tex.value)
     }
   }
   root.add(signs)
   pipe.add().name='旗の支柱と曲管、矢印、袋縫い'
 }
 return {icon,end}
}
