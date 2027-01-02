// マルタ館（60-0、館の番号74）の壁と屋根。マルタのセメントタイル風の6種類の図柄を、画像でなく輪郭の式から描く。
// 図柄の形、並びの細かさ、色は元の資料写真（近景の画像、1枚約1.07m）から読み取った。屋根は同じ図柄が日に褪せた淡い色。
import {applySkin} from './ext-g-skins.js'
const label='3-60-0'
export const tileArt=`
float tileFill(float d,float w){return 1.-smoothstep(-w,w,d);}
float tileLine(float d,float h,float w){return 1.-smoothstep(h,h+w,abs(d));}
vec3 tileArt(vec2 u,float pale){
  vec2 c=floor(u),p=fract(u)-.5,q=abs(p);if(q.y>q.x)q=q.yx;
  float w=max(length(fwidth(u))*.6,.004),far=smoothstep(.06,.30,w),a=atan(p.y,p.x),r=length(p);
  vec3 white=vec3(.735,.745,.785),grey=vec3(.455,.475,.525),tan_=vec3(.565,.485,.405),brown=vec3(.455,.365,.350),rose=vec3(.625,.455,.375),light=vec3(.565,.595,.645),k=white;
  // 斜めにずらした6種類の並び
  float s=mod(c.x*2.+c.y*3.+floor(c.x/4.)*1.+floor(c.y/5.)*4.,6.);
  float corner=length(q.yx-vec2(.5)),leaf=corner-(.15+.045*cos(atan(.5-q.y,.5-q.x)*6.));
  if(s<.5){ // 渦の十字
    float o=r-(.40+.075*cos(4.*a));
    k=mix(k,grey,tileFill(leaf,w));k=mix(k,brown,tileLine(o,.022,w));k=mix(k,white,tileLine(o+.045,.014,w));k=mix(k,grey,tileLine(o+.085,.018,w));
    k=mix(k,grey,tileLine(length(q-vec2(.135,.10))-.052,.014,w));k=mix(k,grey,tileLine(length(q-vec2(.265,.06))-.040,.012,w));
    k=mix(k,rose,max(tileLine(q.y,.011,w)*step(q.x,.30),tileFill(abs(q.x-.31)+q.y-.035,w)));
  }else if(s<1.5){ // 四つ葉
    float d=length(q-vec2(.215,0.))-.185;
    k=mix(k,grey,tileFill(leaf,w));k=mix(k,grey,tileFill(d-.075,w));k=mix(k,white,tileFill(d-.045,w));k=mix(k,brown,tileFill(d-.012,w));k=mix(k,tan_,tileFill(d+.012,w));
    k=mix(k,brown,tileLine(p.x*p.x<p.y*p.y?abs(p.x)-abs(p.y):abs(p.y)-abs(p.x),.010,w)*step(r,.25));
    k=mix(k,white,tileFill(r-.125,w));k=mix(k,brown,tileLine(r-.078,.012,w));k=mix(k,tan_,tileFill(r-.045,w));
  }else if(s<2.5){ // 八つの角の星
    float d=length(q-vec2(.155,0.))-.135;
    k=mix(k,grey,tileFill(corner-(.21+.035*cos(atan(.5-q.y,.5-q.x)*8.)),w));k=mix(k,tan_,tileFill(corner-.10,w));
    k=mix(k,light,tileFill(d,w));k=mix(k,brown,tileFill(r-(.115+.045*cos(8.*a)),w));k=mix(k,rose,tileFill(abs(q.x-.5)+q.y-.085,w));
  }else if(s<3.5){ // マルタ十字
    k=mix(k,light,tileFill(max(q.y-.055,.20-q.x),w));k=mix(k,light,tileLine(length(q-vec2(.36,.23))-.075,.026,w));k=mix(k,light,tileLine(length(q-vec2(.40,.40))-.055,.022,w));
    k=mix(k,light,tileFill(r-.29,w));k=mix(k,white,tileFill(r-.245,w));
    float arm=max(q.y-q.x*.42,q.x-.175+.055*(1.-smoothstep(0.,.05,q.y)));k=mix(k,brown,tileFill(arm,w)*step(.012,q.x));
  }else if(s<4.5){ // 丸と放射
    float o=r-(.39+.07*cos(4.*a));
    k=mix(k,grey,tileFill(leaf-.02,w));k=mix(k,white,tileLine(leaf,.012,w));k=mix(k,brown,tileLine(o,.020,w));k=mix(k,grey,tileLine(o+.05,.016,w));
    k=mix(k,brown,tileLine(r-.105,.014,w));k=mix(k,tan_,tileFill(r-.092,w));
    float f=abs(fract(a/6.28318*12.)-.5)/12.*6.28318*r;k=mix(k,grey,(1.-smoothstep(.010,.010+w,f))*step(.14,r)*step(r,.225));k=mix(k,grey,tileLine(r-.245,.008,w));
  }else{ // ひし形と花
    float d=abs(p.x)+abs(p.y);
    k=mix(k,brown,tileFill(leaf-.01,w));k=mix(k,tan_,tileFill(corner-.075,w));k=mix(k,grey,tileLine(d-.455,.045,w));k=mix(k,white,tileFill(d-.40,w));
    float petal=r-.29*pow(abs(cos(2.*a)),1.5)*(1.+.10*cos(16.*a))-.03;k=mix(k,brown,tileFill(petal,w));k=mix(k,tan_,tileFill(petal+.045,w));
  }
  k*=1.-.22*(1.-smoothstep(.0,.006+w,.5-q.x))*(1.-far);
  k=mix(k,vec3(.590,.575,.590),far);
  return mix(k,mix(vec3(.77,.775,.78),k,.34),pale);
}
`
const tones={roof:'vec2(13.35,11.2)'},art=(x,y,pale)=>`tileArt((q-vec2(${x},${y}))/${tones.roof},${pale})`
const steel=[.44,.50,.54],plaster=[.60,.60,.615],glass=[.115,.135,.14]
const win=(b,n)=>[b,n,[],glass]
const curve='(61.5-pow((q.y-918.)/118.,2.)*28.)'
const areas=[
 [[69.5,777,79.5,1011],'paint',[steel],.2],[[123.5,832,133.5,986],'paint',[steel],.2],
 [[0,745,53.2,798.3],'raw',[art('0.','745.','0.')],.16],
 [`q.x<${curve}&&q.y>798.3&&q.y<1010.`,'raw',[art('0.','745.','0.')],.16],
 [`q.x>=${curve}&&q.x<${curve}+5.&&q.x<68.&&q.y>798.3&&q.y<1010.5`,'paint',[steel],.2],
 [[67.8,777,120.2,1010.5],'raw',[art('66.75','776.','0.')],.16],[[120,832.5,173,985.7],'raw',[art('120.15','832.','0.')],.16],[[232,832,297,862],'raw',[art('232.','832.','0.')],.16],
 [[167.8,652.5,410,820],'raw',[art('168.','653.','1.')],.10],[[234,866,297,917.5],'raw',[art('234.','866.','1.')],.10],
 [[0,708,79,738.5],'paint',[[.066,.092,.126]],.12],[[79,699.5,156,777.4],'paint',[[.066,.092,.126]],.12],
 [[105,702.5,130,725.6],'paint',[[.22,.215,.22]]],[[118,656.8,142.5,691.6],'paint',[[.22,.215,.22]]],
 [[120,985.7,172.5,1010.5],'boards',[[.60,.455,.235],.06,.6],.08],
 [[142,653,168,817],'paint',[[.15,.20,.255]],.14],[[226.5,920.5,264.3,956.5],'paint',[[.82,.825,.83]],.14],
 [[217.5,924,299.5,993],'paint',[[.135,.195,.295]],.14],[[172,836,214,1010.5],'paint',[[.31,.375,.41]],.14],
 ['q.x>247.&&q.x<326.&&q.y>820.&&q.y<1004.&&texture2D(tex,U).b-texture2D(tex,U).r>.06','paint',[[.235,.305,.36]],.14],
 [[61,670.5,72.8,698.5],'paint',[[.52,.53,.53]],.10],[[76.5,671,101.5,699],'paint',[[.46,.47,.47]],.10],[[102.5,656.5,115.2,683.5],'paint',[[.52,.53,.53]],.10],
 [[327.5,825,407,999],'keep',[]]]
const panes=[[4.6,656.3,17,667],[21,656,33.5,666.5],[36.7,656.8,49,667.3],[54,656.3,66.5,666.8],[69.5,656.3,82,667],[86,656.8,98.5,667.5]].map(b=>win(b,1))
 .concat([[4.5,671,31,682.5],[32.5,671,59,682.5],[4.5,684.5,30.5,706],[33,684.5,59,706]].map(b=>win(b,2)))
export function maltaWalls(meshes){
 if(!meshes.some(m=>m.userData.label===label))return
 applySkin(meshes,label,{scale:.082,venues:[74],areas,panes,fallback:plaster})
 for(const m of meshes)if(m.userData.label===label)for(const t of [m.material].flat())if(t?.fragmentShader?.includes('tileArt(')&&!t.fragmentShader.includes('vec3 tileArt('))t.fragmentShader=t.fragmentShader.replace('vec3 skinPaint(',a=>tileArt+a)
}
