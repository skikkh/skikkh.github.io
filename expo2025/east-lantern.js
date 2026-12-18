// 公式187-4、06OC95893Aと会期の歩行映像。別の灯柱と間隔で並べず、当該の1本だけを置く。
import * as T from './lib/three.module.min.js'
const x=161.746,z=-89.556
// 円盤の発光部の下縁。既存の照明と同じ深度検査で、柱の裏側への透過を避ける。
export function eastLanternLight(push,ground){
 const y=ground(x,z)+5.823
 for(const [a,b] of [[.224,0],[0,.224],[-.224,0],[0,-.224]])push(x+a,y,z+b,1.077,[1.947,1.297,.623])
}
export function eastLanternAt(X,Z){
 const u=X-x,v=Z-z
 if(Math.abs(u)>.672||Math.abs(v)>.623)return false
 if(u*u+v*v<.258**2)return true
 const rect=(i,j,w,d,r)=>Math.max(Math.abs(i)-w,0)**2+Math.max(Math.abs(j)-d,0)**2<r*r
 return rect(u-.017,v-.206,.144,.103,.155)||rect(u+.321,v+.087,.162,.161,.121)
}
function flag(group,light,y){
 const pts=[],uv=[],indices=[]
 // 布の裏面は187-4で見える水色の丸、表は正面の夜の映像の深緑の曲線。
 const profile=[[2.714,.733,.033],[2.903,.827,.029],[3.217,.797,.022],[3.451,.824,.023],[3.798,.849,.018],[4.03,.863,.016],[4.276,.864,.007]]
 for(const [i,[high,d,b]]of profile.entries())for(let j=0;j<=8;j++){
   const t=j/8,k=pts.length/3
   pts.push(x+b+.022*Math.sin(Math.PI*t)*Math.cos(i*.73),y+high+.043*t*(1-i/6),z-.146-(d-.146)*t)
   uv.push(t,(high-2.714)/1.562)
   if(i&&j)indices.push(k-10,k-9,k,k-10,k,k-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
 const mat=light.material(5,null,[1,1,1])
 mat.side=T.DoubleSide
 mat.fragmentShader=mat.fragmentShader.replace('vec3 base=tint*col;',`
   vec2 t=vec2(U.x,U.y*2.223);
   float aa=clamp(length(fwidth(t)),.003,.087);
   vec3 base=mix(vec3(.632,.813,.383),vec3(.933,.829,.189),smoothstep(.3,1.6,t.y));
   if(gl_FrontFacing){
     float band=abs(t.y-1.52-.287*t.x);
     base=mix(vec3(.021,.542,.435),base,smoothstep(.275-aa,.275+aa,band));
     base=mix(vec3(.974,.944,.806),base,smoothstep(.68-aa,.68+aa,length(t-vec2(.727,.434))));
     base=mix(vec3(.034,.484,.368),base,smoothstep(.694-aa,.694+aa,length(t-vec2(.32,.211))));
     base=mix(vec3(.059,.104,.104),base,smoothstep(.176-aa,.176+aa,length(t-vec2(.729,.811))));
   }else{
     float h=t.y-.75+.27*t.x+.067*cos(5.*t.x);
     base=mix(vec3(.837,.941,.993),base,smoothstep(.246-aa,.246+aa,abs(h)));
     base=mix(vec3(.573,.817,.969),base,smoothstep(.0,.36,2.291-t.y));
     float crest=t.y-1.3+.21*t.x*(1.-t.x);
     float ball=distance(t,vec2(.482,1.585));
     base=mix(base,vec3(.008,.673,.836),smoothstep(-aa,aa,crest)*(1.-smoothstep(.453-aa,.453+aa,ball)));
     base=mix(vec3(.96,.974,.954),base,smoothstep(.181-aa,.181+aa,distance(t,vec2(.374,1.176))));
     base=mix(vec3(.039,.317,.577),base,smoothstep(.084-aa,.084+aa,distance(t,vec2(.374,1.202))));
   }`)
 const m=new T.Mesh(g,mat);m.name='モザンビーク前の旗の両面';group.add(m)
}
export function eastLantern(group,light,nav,box,pipe,lit,shadow){
 const y=nav.ground(x,z),steel=0x373739,dark=0x222328
 const stem=(a,b,width,k=steel)=>pipe(x,y+(a+b)/2,z,width,b-a,width,k)
 stem(0,.036,.326);stem(.036,2.68,.22);stem(2.68,4.37,.178)
 stem(4.37,5.475,.143);stem(5.475,5.831,.076)
 for(const t of [1.112,1.722,2.647,4.327,4.568])stem(t-.022,t+.022,t>4?.194:.231,dark)
 const pad=(u,h,v,w,d,l,color=steel)=>box(x+u,y+h,z+v,w,d,l,color)
 pad(.016,1.411,.205,.292,.587,.201,dark)
 pad(.017,1.411,.309,.262,.526,.012,0x515359)
 pad(.175,2.367,.013,.212,.065,.102)
 pad(.303,2.357,.026,.115,.338,.297,0x494b4d)
 pad(.356,2.358,.024,.016,.217,.202,dark)
 pad(.014,4.584,-.023,.553,.087,.134,dark)
 pad(.145,5.061,-.081,.179,.11,.171,dark)
 pad(.209,5.071,-.183,.196,.34,.227,0x434649)
 pad(.212,5.072,-.301,.151,.288,.01,dark)
 pad(.008,4.344,-.494,.034,.036,.822)
 for(const v of [-.196,-.804])pad(.009,4.308,v,.029,.119,.023,0x808284)
 stem(5.817,5.883,.174)
 lit(x,y+5.852,z,.55,.052,.55,0xffead0)
 stem(5.881,5.966,.615);stem(5.966,5.988,.554)
 light.rig.line([x-.156,y+5.815,z],[x+.156,y+5.815,z],[15.62,11.48,6.61],11.392,.841,.971,[0,-1,0])
 flag(group,light,y)
 shadow(x,z,.231,.23,.434,0,y+.004,.267)
 // 赤白のカラーコーン。柄の切替だけ分節して、支柱と同じ描画に含める。
 const a=-.321,b=-.087
 pad(a,.023,b,.325,.046,.325,0x242324)
 for(let i=0;i<12;i++){
   const w=.261-.019*i
   pipe(x+a,y+.069+i*.049,z+b,w,.05,w,i===7||i===8||i===9?0xe8e8df:0xbc2a24)
 }
 shadow(x+a,z+b,.301,.301,.437,0,y+.004,.166)
}
