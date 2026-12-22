// C15 屋外舞台。照明は dtj7zN325ro 630.05〜639.04 秒の2状態を補間。
// 前庭に入ったときだけ変化させる。映像の再生秒と現場の制御周期は別。
export function cueForecourt(mesh,light){
 const u=light.uniforms
 let origin,lit=false
 return ()=>{
  const now=u.time?.value??0,night=(u.night?.value??0)+(u.after?.value??0)>.43
  if(origin===undefined||now<origin||night&&!lit)origin=now
  mesh.material.uniforms.forecourtStart.value=origin
  lit=night
 }
}

// 画面上段は既存のロゴ。残りに、海岸線・砕波・水の色を作る周期性のある乱数を格納。
// 画面全体の画像転送は接近時の一度だけで、実写で確認した2つの表示状態を個別に使う。
export function surfField(c,random,benches){
 const n=256
 if(!c.canvas||!c.createImageData)return
 const data=c.createImageData(n,n),p=data.data
 const band=new Float32Array(n*n),cells=new Float32Array(n*n)
 for(let k=0;k<3;k++){
  band.fill(0)
  for(let size=4,weight=1;size<=n;size*=2,weight*=k===1?.792:.62){
   for(let i=0;i<size*size;i++)cells[i]=random()-.5
   const scale=size/n,mask=size-1
   for(let y=0;y<n;y++){
    const v=y*scale,j=Math.floor(v),r=v-j,t=r*r*(3-2*r)
    const a=j*size,b=((j+1)&mask)*size
    for(let x=0;x<n;x++){
     const u=x*scale,i=Math.floor(u),h=(i+1)&mask,e=u-i,s=e*e*(3-2*e)
     const lo=cells[a+i]*(1-s)+cells[a+h]*s,hi=cells[b+i]*(1-s)+cells[b+h]*s
     band[y*n+x]+=((1-t)*lo+t*hi)*weight
    }
   }
  }
  for(let i=0;i<n*n;i++){
   p[4*i+k]=128+band[i]*(k===1?99:136)
   p[4*i+3]=255
  }
 }
 c.putImageData(data,0,c.canvas.height-n)
 // 上段右。右袖に落ちる光の輪郭を納入会社の正面写真1と夜間公演に合わせて配置。
 c.save()
 c.translate(512,0)
 c.fillStyle='#000'
 c.fillRect(0,0,512,384)
 c.scale(512/180,384/180)
 c.translate(-870,-187)
 const arc=(x,y,r,w,ink)=>{
  c.strokeStyle=ink;c.lineWidth=w
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
 }
 arc(944,277,10.2,8.6,'#ffad26')
 arc(944,277,24.3,9.1,'#ffac35')
 c.beginPath();c.moveTo(936,238)
 c.bezierCurveTo(939,230,970,228,985,241)
 c.bezierCurveTo(1014,260,1014,303,977,324)
 c.bezierCurveTo(959,331,937,329,927,323)
 c.bezierCurveTo(922,319,927,314,938,316)
 c.bezierCurveTo(996,323,1001,238,941,240)
 c.closePath();c.fillStyle='#e753a9';c.fill()
 for(const [x,y,w,h,j] of [[907,309,5,6,0],[899,287,6,7,1],[899,258,6,8,2],[913,235,8,10,0],
  [938,219,9,7,1],[973,213,10,8,2],[997,225,10,6,0],[1013,238,5,5,1],[1022,252,4,5,2],
  [1026,265,4,4,0],[1027,275,3,3,1],[1025,285,2,2,2]]){
  c.beginPath();c.ellipse(x,y,w,h,-.43,0,Math.PI*2)
  c.fillStyle=['#fff03c','#4fb1e0','#ef3956'][j];c.fill()
 }
 c.restore()
 // 下段右の空き領域に座面と脚元の影を入れる。店舗側が置いた卓と椅子の影は重ねない。
 c.save()
 c.translate(512,384)
 c.fillStyle='#ffffff'
 c.fillRect(0,0,512,384)
 c.scale(512/12,384/9)
 c.translate(-11.2,-2)
 c.translate(17.2,5.5)
 for(const [a,b,r]of benches){
  function band(radius,ink,width){
   c.beginPath()
   c.strokeStyle=ink
   c.lineWidth=width
   c.lineCap='round'
   c.arc(0,0,radius,a+.019,b-.019)
   c.stroke()
  }
  band(r,'#28181316',.93)
  band(r,'#28181318',.76)
  band(r,'#28181322',.54)
  band(r-.11,'#28181316',.39)
 }
 c.restore()
}

export const coastFunctions=`
 uniform float forecourtStart;
 vec3 tide(vec2 at){
  // 画素境界の向こうのロゴ領域を補間に混ぜない。
  vec2 scale=vec2(1.)/vec2(textureSize(display,0));
  return textureLod(display,(fract(at)*254.+1.)*scale,0.).rgb-.5;
 }
 vec3 surf(vec2 uv){
  // 来場記の公演写真。真上からの岩礁、白波、砂浜。波の速さは特定できないので静止画で示す。
  vec2 p=vec2(2.17*uv.x,uv.y);
  vec3 bed=tide(p*.69+vec2(.26,.07));
  vec3 cliff=tide(p*2.14+.14*bed.rb);
  float seabed=bed.x+.376*cliff.z+.13*cliff.y;
  float reef=smoothstep(.073,.3,seabed+.16*(1.-smoothstep(.02,.72,uv.x)));
  vec3 stone=mix(vec3(.154,.193,.188),vec3(.612,.462,.307),.47+cliff.g);
  vec3 turquoise=mix(vec3(.162,.426,.52),vec3(.501,.775,.794),.65+bed.b+.21*cliff.g);
  float edge=.035+.085*sin(p.x*3.8)+.156*bed.x+.053*cliff.g;
  float height=p.y-edge;
  vec3 sand=vec3(.834,.65,.496)*(.84+.21*cliff.g+.19*bed.z);
  vec3 floorTint=mix(sand,mix(turquoise,stone,reef),smoothstep(-.05,.209,height));
  float deep=smoothstep(.1,1.12,height);
  vec3 base=mix(floorTint,vec3(.109,.331,.417),deep*(.39-.15*bed.x));
  vec3 body=tide(p*vec2(.93,1.24)+.035*bed.br);
  vec3 crests=tide(p*vec2(3.26,4.97)+.12*body.rb);
  vec3 cells=tide(p*vec2(6.3,8.45)+.145*crests.rb);
  float run=p.y+.177*body.r+.055*crests.r+.027*cells.g-.092*sin(p.x*3.);
  float swell=fract(run*1.91+.109);
  float lip=min(swell,1.-swell);
  float bank=1.-smoothstep(.012,.116,lip);
  float flow=abs(cells.y+.38*crests.g+.27*body.x);
  float lace=(1.-smoothstep(.015,.075,flow))*(1.-smoothstep(.37,.88,fwidth(p.x)*92.));
  float spread=(1.-smoothstep(.06,.87,swell))*(.73+.38*body.z);
  float foam=bank*(.7+.66*crests.y+.43*cells.y)+spread*(.21+lace+.51*cells.g);
  float shore=smoothstep(-.055,.047,height+.038*sin(body.b)+.033*crests.g);
  foam+=.63*(1.-smoothstep(.015,.096,abs(height+.037*sin(body.b))))*(.58+lace);
  foam+=.62*reef*smoothstep(.29,.52,crests.g+body.x)*(.56+lace);
  base*=.94+.15*crests.b+.079*cells.g-.22*(1.-smoothstep(.01,.127,abs(swell-.84)));
  return mix(base,vec3(1.23,1.255,1.32),clamp(foam*shore,.0,1.));
 }
`

export const stagePicture=`
 if(id==17.){
  // 2.97 mm ピッチ、500 mm 角。二次元の実写を壁に転写せず、曲面の見込みと視距離を使う。
  vec2 m=vec2(uv.x*11.5,uv.y*5.12);
  vec2 grad=fwidth(m);
  float oblique=clamp(dot(eye,n),0.,1.);
  // 観測した代表画面を個別に表示。会期の進行表と切替効果は不明。
  // 夕方の表示モードでは既存の館名。それ以外は公演時の海岸。
  vec3 picture;
  if(dusk>.76&&nightfall<.36){
   vec2 logoAt=clamp(vec2(.5*uv.x,.5+.5*uv.y),vec2(.003,.504),vec2(.497,.996));
   picture=texture2D(display,logoAt).rgb;
  }else picture=surf(uv);
  vec2 px=m*(168./.5);
  float magnify=1.-smoothstep(.19,1.04,max(grad.x,grad.y)*336.);
  float dotMask=1.-smoothstep(.31,.52,length(fract(px)-.5));
  vec2 seam=abs(fract(m*2.+.5)-.5)*.5;
  float gap=1.-smoothstep(.00028,.0013+max(grad.x,grad.y),min(seam.x,seam.y));
  vec3 light=picture*(.91+.14*oblique+.115*nightfall);
  light*=1.-.72*magnify*(1.-dotMask)-.23*gap/(1.+172.*max(grad.x,grad.y));
  c=light*(.77+.23*smoothstep(.05,.79,oblique));
 }
`

// 外皮の受光。稜線の間隔は PLATEAU の頂部と ES Global の004/005に合わせて補間。
// 上辺の連続器具、背後の斜めの金属、暖白と緑・赤紫の2状態を別に読む。
export const forecourtFinish=`
   if(id==55.){
    float upper=.0611*f.x+13.818-h;
    float span=clamp(1.-pow(abs(f.x-14.13)*.0832,2.),0.,1.);
    float arc=8.268*sqrt(span);
    float rise=h-arc;
    float column=(f.x-3.205)/.995;
    float ribDist=abs(fract(column+.5)-.5);
    float surface=field(vec2(f.x,h)*7.);
    float aa=max(.002,min(.076,fwidth(uv.y)));
    float gap=1.-smoothstep(.012-aa*.45,.021+aa*.46,uv.y);
    // x=4.2〜24.94 の押縁22本は既設の立体なので同じ位置に線を描かない。
    gap*=min(1.,.041/aa)*max(1.-smoothstep(3.42,3.91,f.x),smoothstep(25.23,25.76,f.x));
    float interval=abs(fract(column*.5)*2.-1.);
    float diagonal=abs(h-(4.35+.51*arc+.216*upper+.097*interval));
    float brace=(1.-smoothstep(.042,.122,diagonal))*(1.-smoothstep(22.,32.,f.x));
    float strip=exp(-.43*upper*upper-10.*ribDist*ribDist);
    float panel=clamp(.47+.47*dot(n,normalize(vec3(-.8,.7,.55))),0.,1.);
    float fold=clamp(1.-2.*abs(interval-.47),.0,1.);
    float shade=mix(.742,.985,panel)+.02*surface-.045*fold;
    shade*=.88+.12*smoothstep(.06,.96,rise);
    vec3 daylight=vec3(.916,.942,.988)*shade;
    daylight+=vec3(.081,.075,.043)*smoothstep(.2,.87,panel)*smoothstep(.4,2.8,upper);
    float divide=.93*arc+2.63+.59*sin(.413*f.x)+.21*surface;
    vec3 gold=vec3(.941,.674,.502)+vec3(.251,.238,.247)*strip;
    vec3 mint=mix(vec3(.254,.58,.325),vec3(.268,.95,.536),smoothstep(.56,3.44,upper));
    vec3 greenWhite=mix(mint,gold,smoothstep(-.92,1.64,h-divide));
    vec3 berry=mix(vec3(.938,.153,.295),vec3(.738,.07,.663),smoothstep(-1.3,2.46,h-divide));
    berry+=vec3(.111,.014,.014)*exp(-.16*rise*rise);
    vec3 lit=mix(greenWhite,berry,redPhase);
    lit*=.91+.104*panel+.049*surface+.041*cos(6.28318*column);
    lit*=(1.-.32*brace)*(1.-.68*gap);
    lit*=.61+.39*smoothstep(.01,1.46,rise);
    c=mix(daylight*(1.-.17*gap),lit,nightfall);
   }
   if(id==56.||id==57.){
    float b=1.-smoothstep(4.9,6.9,abs(f.x-12.92));
    float bleed=.39+.36*b+.19*abs(n.y);
    vec3 paint=vec3(.934,.872,.696)*(.806+.141*b+.039*field(f*17.));
    vec3 wall=mix(vec3(.721,.816,.64),vec3(.797,.398,.507),redPhase);
    c=mix(paint,wall*(.87+.13*bleed),nightfall);
    if(id==57.)c=c*.738+vec3(.223,.188,.119)*abs(n.x);
    c+=vec3(.065,.085,.108)*bleed;
   }
   if(id==60.){
    // 面が折れて暗くなる舞台の横。発光する膜とは輝度を分ける。
    float corner=smoothstep(-13.,0.,f.y);
    vec3 ambient=vec3(.17,.168,.205)+washTone*.198;
    vec3 spread=mix(vec3(.48,.47,.251),vec3(.551,.116,.262),redPhase);
    float structure=1.-smoothstep(.012,.035,abs(fract(f.y*.872)-.5));
    c=mix(vec3(.658,.677,.71),mix(ambient,spread,.76*corner),nightfall);
    c*=.76+.24*smoothstep(.06,3.,h)-.057*structure+.018*field(vec2(f.y,h)*5.);
   }
`
