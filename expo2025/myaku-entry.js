import {record,follow,within} from './ext-l-ink.js'
// 062 47-4 のうちP16の入口とGMLの背面・妻。Hikari-01、2025/7/30 協会公式写真。
// P15の表示面、P14の表示面、同じ47番の幕のグループ番号には手を入れない。
import * as T from './lib/three.module.min.js'
const a=.958534,b=.284978
export function myakuSideBlocked(x,z){
 if(x<253.9||x>297.5||z<14.5||z>50.6)return false
 const u=(296.75-x)*a+(25.39-z)*b,d=(25.39-z)*a-(296.75-x)*b
 if(d<.1&&d> -26.05&&(Math.abs(u)<.254||Math.abs(u-36.58)<.254))return true
 if(u>0&&u<36.58&&Math.abs(d+25.89)<.262)return true
 if(u>0&&u<11.74&&d> -2.22&&d<.316){
  if(u<3.42||u>7.91||Math.abs(u-5.67)<.395||d< -1.771)return true
 }
 return false
}
// Hikari-01の3枚。8月13日投稿の正面写真で読めた共通の2段、開館時刻、青枠の札。
function houseNotes(){
 const page=document.createElement('canvas')
 page.width=480;page.height=1024
 const c=record(page),ink='#171b1c',body='#45494c'
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function type(s,x,y,w,h,weight=600,col=ink,latin=false){
  c.fillStyle=col
  c.font=weight+(latin?' 96px Arial,sans-serif':' 96px "Hiragino Sans","Noto Sans JP",sans-serif')
  c.textBaseline='alphabetic';c.textAlign='left'
  const a=c.measureText(s)
  c.save();c.translate(x,y)
  c.scale(w/(a.actualBoundingBoxRight+a.actualBoundingBoxLeft),h/(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent))
  c.fillText(s,a.actualBoundingBoxLeft,a.actualBoundingBoxAscent);c.restore()
 }
 rect(0,0,480,1024,'#fafaf8')
 // 上の紙。赤い枠の左下で青に切り替わり、右下の家の前で切れる。
 const red='#874f59',blue='#275676'
 rect(18,48,444,2,red);rect(18,50,2,222,red);rect(460,50,2,205,red)
 rect(18,272,2,18,blue);rect(18,289,333,2,blue)
 type('ミャクミャクハウス',51,82,379,48,700,'#515659')
 type('【OPEN】',47,164,56,14,700,body)
 type('【CLOSE】',265,164,63,14,700,body)
 type('10:00～21:00',52,189,377,42,700,'#575d60')
 // 入口の館名板と共通の二軒の家。小印の外形を44×17に合わせる。
 c.save();c.translate(378,260)
 c.fillStyle='#5e6569'
 c.fill(new Path2D('M4 7L8 5V17H4ZM20 5L12 0H14L22 4ZM15 9L26 0H28L20 6V17H16V9ZM32 8H33V16H40V8L46 4H48L41 9V17H32Z'))
 c.fillStyle=blue;c.fill(new Path2D('M0 9L10 0H14L4 9Z'))
 c.fillStyle=red;c.fill(new Path2D('M28 0H31L42 9H39Z'))
 for(const x of [11,25,27])rect(x,9,1.6,1.6,body)
 for(const x of [25,27])rect(x,11,1.6,1.6,body)
 c.restore()
 type('ミャクミャク',360,281,54,10,800,blue)
 type('HOUSE',416,280,39,11,700,body,true)
 type('MYAKU-MYAKU',375,293,23,3,700,body,true)
 // 中央は左右を合わせた上下2段。貼り合わせの位置も段で異なる。
 rect(0,346,480,332,'#f7f7f4')
 rect(249,346,1,165,'#dededb');rect(239,512,1.3,166,'#d3d4cf')
 rect(0,511,480,1.2,'#dbdcd8')
 type('スタンプは',27,413,201,38)
 type('ありません',258,413,194,38)
 type('There are',157,465,78,14,400,'#282c2d',true)
 type('NO STAMPS.',258,465,105,14,400,'#282c2d',true)
 type('グッズ販売は',37,581,201,30)
 type('していません',259,581,189,30)
 type('We do not',150,628,85,15,700,ink,true)
 type('sell merchandise.',252,628,147,15,700,ink,true)
 // 下札は青い長方形の内側に3行。
 const line='#2b6a90'
 rect(6,729,467,5,line);rect(6,980,467,5,line)
 for(const x of [6,468])rect(x,734,5,246,line)
 type('ミャクミャクハウスは、',139,767,217,17)
 type('ミャクミャクと会って、',39,818,395,34)
 type('写真撮影できる場所です',32,886,424,34)
 return page
}
function nameplate(){
 const c=document.createElement('canvas')
 c.width=1536;c.height=864
 const ctx=record(c)
 ctx.scale(1.536,1.536)
 const h=562.5
 ctx.fillStyle='#fffcf6';ctx.fillRect(0,0,1000,h)
 const blue='#18479a',red='#ce273a',ink='#242533'
 ctx.fillStyle=blue;ctx.fillRect(0,0,22,h)
 ctx.fillStyle=red;ctx.fillRect(978,0,22,h)
 ctx.fillStyle='#dcdbd5';ctx.fillRect(499,0,2,h)
 function path(col,...ps){
  ctx.fillStyle=col;ctx.beginPath()
  for(let j=0;j<ps.length;j+=2)ctx.lineTo(ps[j],ps[j+1])
  ctx.closePath();ctx.fill()
 }
 const dim='#898891'
 path(blue,291,172,386,106,415,106,319,172)
 path(dim,415,106,476,146,472,149)
 path(dim,319,172,352,150,352,235,319,235)
 path(dim,423,182,532,106,541,106,476,154,476,235,442,235,442,170)
 path(red,541,106,569,106,660,172,633,172)
 path(dim,604,166,611,170,611,228,670,228,670,168,716,136,724,136,676,171,676,235,604,235)
 ctx.fillStyle=dim
 for(const [x,y]of [[386,175],[522,175],[542,175],[522,194],[542,194],[487,116]])ctx.fillRect(x,y,15,15)
 function word(t,x,y,w,h,c,font,spacing=0){
  ctx.save();ctx.fillStyle=c;ctx.font=font;ctx.textBaseline='alphabetic'
  const p=ctx.measureText(t)
  ctx.translate(x,y);ctx.scale(w/(p.width+spacing*(t.length-1)),h/(p.actualBoundingBoxAscent+p.actualBoundingBoxDescent))
  for(const letter of t){ctx.fillText(letter,0,0);ctx.translate(ctx.measureText(letter).width+spacing,0)}
  ctx.restore()
 }
 word('ミャクミャク',108,347,465,78,blue,'900 128px "Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif',-5)
 word('HOUSE',585,345,308,83,ink,'bold 126px Arial,sans-serif',18)
 word('MYAKU-MYAKU',265,386,181,21,ink,'bold 48px Arial,sans-serif',5)
 const tex=new T.CanvasTexture(c)
 tex.anisotropy=4
 return tex
}
export function myakuEntry(meshes,light){
 const old=meshes.find(m=>m.userData.label==='3-47-0')
 if(!old||meshes.some(m=>m.name==='添付7 白い館名板と建具'))return
 const g=old.geometry,p=g.attributes.position,I=g.index.array
 if(p.count!==32070||Math.abs(p.getX(9664)-291.625)>2.56)return
 const P=[],C=[],U=[],J=[],cut=[]
 const v=(u,y,d)=>new T.Vector3(296.75-a*u+b*d,y,25.39-b*u-a*d)
 function vertex(t,c,k,z=0){
  P.push(t.x,t.y,t.z);C.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);U.push(k,z)
 }
 function face(t,c,k=0){
  const start=P.length/3
  for(const pt of t)vertex(pt,c,k)
  J.push(start,start+1,start+2)
  if(t.length===4)J.push(start,start+2,start+3)
 }
 function box(u,y,d,w,h,l,c,k=0){
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]],t=q.map(([x,z])=>v(u+x*w/2,y+z*h/2,d+l/2))
  const r=q.map(([x,z])=>v(u+x*w/2,y+z*h/2,d-l/2))
  face(t,c,k);face(r,c,k)
  for(let i=0;i<4;i++)face([t[i],r[i],r[(i+1)%4],t[(i+1)%4]],c)
 }
 const gray=0x60616a,steel=0x45464b,paper=0xece8e5,metal=0x303239
 // ラベルの既設面は残し、小さな絵柄の範囲だけを窓から見せる。絵柄の再描画はしない。
 for(let j=0;j<I.length;j+=3){
  const i=I[j],l=I[j+1],r=I[j+2],lo=Math.min(i,l,r),hi=Math.max(i,l,r)
  if(lo<12000||hi>12615||l===r)continue
  const tri=[i,l,r].map(k=>new T.Vector3().fromBufferAttribute(p,k))
  const s=tri.map(q=>(296.75-q.x)*a+(25.39-q.z)*b),t=tri.map(q=>(25.39-q.z)*a-(296.75-q.x)*b)
  const west=s.every(x=>Math.abs(x-36.58)<.025),east=s.every(x=>Math.abs(x)<.017)
  const rear=t.every(x=>Math.abs(x+25.89)<.017)
  if((west||east)&&Math.max(...t)-Math.min(...t)>8){
   face(tri,gray,2);cut.push(j)
  }else if(rear&&s.every(x=>x>=-.025&&x<=36.61)){
   face(tri,gray,1);cut.push(j)
  }else if(s.every(x=>x>-.01&&x<12.5)&&t.every(x=>Math.abs(x-0.005)<.012)&&Math.max(...s)-Math.min(...s)>1.2){
   face(tri,gray,1);cut.push(j)
  }
 }
 if(cut.length<140||cut.length>165)return
 function print(x0,x1,y0,y1){
  const j=P.length/3
  for(const [x,y]of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]])vertex(v(2.99+x*5.36,6.707-y*3.044,1.103),0xffffff,8+x,y)
  J.push(j,j+1,j+2,j,j+2,j+3)
 }
 print(0,1,0,1)
 for(const y of [3.643,6.727])box(5.67,y,1.107,5.433,.042,.041,metal)
 for(const u of [2.967,8.373])box(u,5.185,1.107,.044,3.124,.04,metal)
 for(const h of [3.665,6.702])for(let i=0;i<34;i++)box(3.062+i*.158,h,1.135,.019,.021,.016,steel)
 // 下の案内面は張り地・留め具と外形を区別。印刷原画なし。
 for(const u of [1.62,9.57]){
  const w=u<2?2.495:2.32
  box(u,1.49,.048,w+.084,2.929,.079,steel)
  box(u,1.49,.101,w,2.803,.049,u<2?paper:0xd42731)
  for(const x of [u-w/2+.018,u+w/2-.018])box(x,1.49,.129,.02,2.801,.012,0xb1aaaa)
 }
 // 右下の赤い面。波形の縁の白い輪と、「脈」を二つ並べた白い切り絵。公式167（方位29度）と168（方位303.5度）を
 // 重ねて線を読んだ。右下に重なる黒い札の文字は読めないため描かない（未確認）。
 {const at=(x,y,d)=>v(9.57+.859*x,1.49+.859*y,d),n=180
  const edge=(r,j,d)=>{const t=j*Math.PI*2/n,q=r+.011*Math.cos(45*t);return at(q*Math.cos(t),q*Math.sin(t),d)}
  for(let j=0;j<n;j++){
   face([edge(.985,j,.132),edge(.985,j+1,.132),edge(.767,j+1,.132),edge(.767,j,.132)],paper)
   face([edge(.70,j,.132),edge(.70,j+1,.132),at(0,0,.132)],paper)
  }
  const cut=(w,...p)=>{for(let i=2;i<p.length;i+=2){
   const [x,y,X,Y]=p.slice(i-2,i+2),l=Math.hypot(X-x,Y-y),a=(Y-y)/l*w/2,b=-(X-x)/l*w/2
   face([at(x+a,y+b,.134),at(X+a,Y+b,.134),at(X-a,Y-b,.134),at(x-a,y-b,.134)],0xd42731)}}
  cut(.045,0,.72,0,-.72)
  cut(.025,-.40,.59,-.40,-.59);cut(.025,0,.525,-.22,.435,-.22,-.68)
  cut(.025,-.53,.23,-.53,.14);cut(.025,-.53,.04,-.53,-.05)
  cut(.025,-.64,-.33,-.54,-.18,-.51,-.31);cut(.03,0,.27,-.07,.18)
  cut(.035,-.045,-.03,-.045,-.14,-.02,-.40);cut(.025,-.11,-.44,-.07,-.70)
  cut(.025,.335,.63,.335,-.62);cut(.025,.215,.33,.215,.205);cut(.025,.215,.05,.215,-.09)
  cut(.025,.12,-.36,.07,-.70);cut(.025,.61,.36,.48,.355,.48,-.52)
  cut(.025,.55,.15,.69,.15);cut(.035,.565,-.03,.70,-.03);cut(.025,.53,-.16,.57,-.30)
 }
 for(const u of [3.18,5.67,8.17])box(u,1.49,.061,.095,2.98,.103,metal)
 for(const u of [4.375,6.97]){
  for(const x of [u-1.102,u+1.102])box(x,1.482,-1.969,.072,2.99,.136,0x696b73)
  box(u,2.945,-1.965,2.262,.073,.122,0x6d7074)
  box(u,.021,-1.969,2.248,.034,.132,0x979695)
  for(const side of [-1,1]){
   const x=u+.536*side
   box(x,1.477,-1.976,1.054,2.853,.044,0x40444d)
   box(x+.478*side,2.436,-1.941,.036,.157,.028,0x92939a)
   for(const y of [.846,1.12])box(u+side*.089,y,-1.923,.029,.037,.078,0xa0a0a0)
   box(u+side*.089,.983,-1.883,.024,.309,.028,0xafafb1)
  }
 }
 // 正面に3枚の紙が付く、上辺で折り返す立て札。入口の通行範囲は従来のまま。
 function noticePoint(x,y,offset=0,rear=false){
  return v(5.67+x,y,(rear?-.026+.107*y:.308-.088*y)+offset)
 }
 function board(rear){
  const ends=[[-.346,0],[.346,0],[.346,1.704],[-.346,1.704]]
  const layers=[-.014,.014].map(d=>ends.map(([x,y])=>noticePoint(x,y,d,rear)))
  face(layers[1],0x9a6e51);face(layers[0].slice().reverse(),0x906044)
  for(let i=0;i<4;i++)face([layers[0][i],layers[0][(i+1)%4],layers[1][(i+1)%4],layers[1][i]],0x79513c)
 }
 board(false);board(true)
 for(const side of [-1,1])box(5.67+side*.29,.046,.142,.081,.084,.366,0x796359)
 const pages=[],coords=[],order=[]
 for(const [level,width,height,y0,y1] of [[1.576,.318,.224,4,333],[1.29,.451,.317,346,678],[.848,.327,.23,692,1020]]){
  const start=pages.length/3
  for(const [i,j]of [[0,0],[1,0],[1,1],[0,1]]){
   const p=noticePoint((i-.5)*width,level+(j-.5)*height,.017)
   pages.push(p.x,p.y,p.z);coords.push(i,1-(j?y0:y1)/1024)
  }
  order.push(start,start+1,start+2,start,start+2,start+3)
  for(const side of [-1,1]){
   const x=side*(width/2-.038),y=level+(level<1?height/2+.018:-height/2-.009)
   face([[-.031,-.007],[.031,-.007],[.031,.007],[-.031,.007]].map(([u,v])=>noticePoint(x+u,y+v,.016)),0xc4a58a)
  }
 }
 const sheets=new T.BufferGeometry()
 sheets.setAttribute('position',new T.Float32BufferAttribute(pages,3))
 sheets.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 sheets.setIndex(order);sheets.computeVertexNormals();sheets.computeBoundingSphere()
 const map=new T.CanvasTexture(null);map.anisotropy=4
 const note=follow(light.material(10,map,[1,1,1]),map),draw=note.onBeforeRender
 note.onBeforeRender=function(...args){
  map.image=houseNotes();map.needsUpdate=true;note.onBeforeRender=draw
  return draw.apply(this,args)
 }
 note.addEventListener('dispose',()=>map.dispose())
 const sign=new T.Mesh(sheets,note)
 sign.name='ミャクミャクハウス 入口の立て札';sign.userData.group=47
 meshes.push(sign)
 // 庇の下面に見える灯具のレンズと縁。既設上向き投光器はそのまま。
 for(const u of [.296,2.969,5.67,8.37,11.97])for(const x of [-.14,.14]){
  box(u+x,2.964,.321,.237,.097,.228,metal)
  box(u+x,2.911,.321,.211,.018,.21,0xd2d3cc,4)
 }
 for(const u of [.036,36.55]){
  box(u,.066,-12.954,.126,.106,25.88,steel)
  box(u,7.005,-12.954,.143,.133,25.93,steel)
  for(const d of [-.04,-25.844])box(u,3.48,d,.125,6.984,.126,steel)
 }
 for(const u of [1.43,3.23,5.03,6.83,8.63,14.06,15.86,17.66,19.46,21.26,26.66,28.46,30.25,32.05,33.85]){
  box(u+.72,5.75,-25.911,1.44,1.02,.057,0x949eac,3)
  for(const x of [u,u+.72,u+1.44])box(x,5.75,-25.953,.048,1.068,.062,0xb0aba4)
  for(const y of [5.24,6.26])box(u+.72,y,-25.952,1.478,.055,.079,0xb0ada8)
 }
 for(const x of [3.2,14.08,26.67]){
  const w=x<5?1.592:1.403
  if(x<5){
   // 東端の扉。二枚の継ぎ目、上端の左右の吊元と出のある水切りは5203・5208秒。
   for(const side of [-1,1]){
    box(x+w/2+side*(w+.014)/4,1.5,-25.913,(w-.014)/2,3.028,.07,0x788697)
    box(x+w/2+side*(w/2-.056),2.703,-25.98,.046,.312,.072,metal)
   }
   box(x+w/2,3.045,-25.992,w+.12,.033,.172,0xb3b6b9)
  }else box(x+w/2,1.5,-25.913,w,3.028,.07,steel)
  for(const u of [x,x+w])box(u,1.5,-25.956,.069,3.038,.083,gray)
  box(x+w/2,3.012,-25.956,w+.088,.082,.098,gray)
  box(x+w-.122,1.066,-25.989,.034,.286,.077,0xb5b4b0)
 }
 const geo=new T.BufferGeometry()
 for(const [name,list,n]of [['position',P,3],['color',C,3],['uv',U,2]])geo.setAttribute(name,new T.Float32BufferAttribute(list,n))
 geo.setIndex(J)
 const mat=light.material(0,null,[1,1,1],true),hook='vec3 base=tint*col;',tex=nameplate()
 const facade=Array.isArray(old.material)?old.material[0]:old.material
 mat.uniforms.existingPanel=facade.uniforms.tex
 mat.uniforms.letterPanel={value:tex}
 mat.fragmentShader='uniform sampler2D existingPanel;uniform sampler2D letterPanel;\n'+mat.fragmentShader.replace(hook,hook+`
   if(U.x>7.5){
    base=texture2D(letterPanel,vec2(U.x-8.,1.-U.y)).rgb;
    vec2 st=vec2(U.x-8.,U.y);
    float oldPart=1.-smoothstep(.76,1.,length((st-vec2(.804,.294))/vec2(.087,.147)));
    if(oldPart>0.){
      vec3 oldColor=texture2D(existingPanel,vec2(.33951+.01573*st.y,.43305-.02807*st.x)).rgb;
      vec3 ink=min(vec3(1.),oldColor*vec3(1.51,1.41,1.34));
      base=mix(base,ink,oldPart);
    }
    gloss=.026;
   }else if(U.x>.5&&U.x<2.5){
    float along=dot(P.xz-vec2(296.75,25.39),U.x>1.5?vec2(-.284978,.958534):vec2(-.958534,-.284978));
    vec2 q=vec2(along,P.y),px=max(fwidth(q),vec2(.001));
    vec2 pitch=vec2(3.03,.455),e=abs(fract((q-vec2(.0,.12))/pitch+.5)-.5)*pitch;
    vec2 s=(1.-smoothstep(vec2(.001),vec2(.005)+px,e))*min(vec2(1.),vec2(.014,.006)/px);
    float t=cos(q.y*16.+.74*sin(q.x*4.78))*sin(q.x*12.6+3.54*q.y);
    base*=.95+.038*t*(1.-smoothstep(.012,.047,max(px.x,px.y)))-.37*max(s.x,s.y);
    gloss=.023;
   }else if(U.x>2.5&&U.x<3.5){
    vec3 ray=reflect(-view,n);
    base=mix(vec3(.243,.285,.318),vec3(.59,.653,.737),smoothstep(-.18,.3,ray.y));
    gloss=.122;
   }`)
 within(mat,'letterPanel',tex.image)
 const end='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);'
 mat.fragmentShader=mat.fragmentShader.replace(end,`
  if(U.x>7.5){
   float t=max(night,after);
   result+=vec3(.197,.193,.183)*t*base*(.83+.37*U.y);
  }
 `+end)
 mat.addEventListener('dispose',()=>tex.dispose())
 const part=new T.Mesh(geo,mat)
 part.name='添付7 白い館名板と建具';part.userData.group=47
 for(const i of cut)I[i+1]=I[i+2]=I[i]
 g.index.needsUpdate=true
 meshes.push(part)
}
