// E15 ポップアップステージ 南。57番の躯体にあった平板の舞台と黒い箱を外し、実測の位置に舞台を組む。
import * as T from './lib/three.module.min.js'
import {attachDetail} from './detail-assets.js'
import {stageParts} from './east-stage.js'
import {at,turn,centre,axis,deck,main,back,bridge,inside} from './south-stage-plan.js'
import {platform,steps,canopy,footing,kind,tag,white,beam} from './south-stage-parts.js'
import {rigging} from './south-stage-rig.js'
import {barrier,nameCase,namePrint} from './south-stage-post.js'
import {plaza,lawn} from './south-stage-ground.js'
const V=(...p)=>new T.Vector3(...p)
// 躯体の (u,w) で測った旧い屋根の四隅。
const envelope=[[38.18,12.47],[46.48,16.10],[43.76,22.31],[35.46,18.69]]
const pillar=[42.42,12.34]
function obsolete(t){
 const H=t.map(p=>p[1]),U=t.map(p=>p[0]),W=t.map(p=>p[2]),hi=Math.max(...H),u=Math.max(...U)
 if(hi>7.7||hi<2.06||u<32.4||u>46.6||Math.min(...U)<32.2||Math.min(...W)<1.88||Math.max(...W)>22.4)return false
 if(t.every(p=>inside(envelope,p[0],p[2],.12)))return true
 return hi<2.88&&t.every(p=>p[2]<16.4)&&!t.every(p=>Math.hypot(p[0]-pillar[0],p[2]-pillar[1])<.3)
}
// 索引の数を変えずに面だけを縮退させる。件数が測量時と違う版には触れない。
export function clearSouthStage(g,under,local,info){
 const found=[under,g].map(G=>{
  const ix=G.index.array,p=G.attributes.position,list=[]
  for(let j=0;j<ix.length;j+=3){
   if(ix[j]===ix[j+1]||ix[j]===ix[j+2]||ix[j+1]===ix[j+2])continue
   if(obsolete([0,1,2].map(k=>local(p,ix[j+k]))))list.push(j)
  }
  return list
 })
 info.southStage=found.map(q=>q.length)
 // 屋上の作り直し（removeEnvelope）が棟の2枚を先に外した後は150枚になる。
 if(found[0].length!==79||found[1].length!==150&&found[1].length!==152){info.southStage.push('件数が異なるため適用しない');return false}
 for(const [n,G] of [under,g].entries()){
  const ix=G.index.array
  for(const j of found[n])ix[j+1]=ix[j+2]=ix[j]
  G.index.needsUpdate=true
 }
 info.hasSouthStage=true
 return true
}

function finish(light,ground=false){
 const m=light.material(9,null,[1,1,1],true)
 m.side=T.DoubleSide
 const v=(a,b)=>`vec2(${a.toFixed(6)},${b.toFixed(6)})`,l=Math.hypot(bridge[1][0]-bridge[0][0],bridge[1][1]-bridge[0][1]),way=[(bridge[1][0]-bridge[0][0])/l,(bridge[1][1]-bridge[0][1])/l]
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
 {
  float k15=floor(U.x+.002);
  vec2 o15=P.xz-${v(...centre)};
  vec2 s15=vec2(dot(o15,${v(...axis)}),dot(o15,${v(-axis[1],axis[0])}));
  vec2 m15=vec2(dot(n.xz,${v(...axis)}),dot(n.xz,${v(-axis[1],axis[0])}));
  vec2 way15=${v(...way)},side15=${v(-way[1],way[0])};
  float px15=max(length(dFdx(P)),length(dFdy(P)));
  // 会期の昼公演は点灯、日没後の写真は舞台灯をすべて落としている。夕景では白く残る。
  float show15=(1.-night)*(1.-after);
  float eve15=after*(1.-night);
  float high15=clamp((P.y-${deck.toFixed(3)})/3.4,0.,1.);
  bool span15=s15.x>2.9&&dot(s15-vec2(2.85,2.72),side15)>-.2;
  if(k15>.5&&k15<3.5){
   // 檜の床板。本舞台は奥行方向、奥は間口方向、橋掛りは長手方向に張る。
   vec2 b15=k15<1.5?vec2(s15.x,s15.y):k15<2.5?vec2(s15.y,s15.x):vec2(dot(s15,side15),dot(s15,way15));
   float row15=floor(b15.x/.105),seed15=fract(sin(row15*17.137)*43758.55);
   float len15=b15.y/3.65+seed15,cell15=fract(sin(row15*31.7+floor(len15)*7.13)*24634.6);
   vec2 gap15=vec2(abs(fract(b15.x/.105+.5)-.5)*.105,abs(fract(len15+.5)-.5)*3.65);
   float line15=1.-smoothstep(.0011,.0024+px15*.7,min(gap15.x,gap15.y));
   line15*=1.-smoothstep(.006,.045,px15);
   float fine15=1.-smoothstep(.0009,.008,px15);
   float fibre15=(noise2(vec2(b15.x*330.+cell15*50.,b15.y*5.))-.5)*fine15;
   float cathedral15=(noise2(vec2(b15.x*46.+cell15*31.,b15.y*1.35+cell15*9.))-.5)*(1.-smoothstep(.006,.05,px15));
   float worn15=noise2(s15*.62)*.6+noise2(s15*2.3+7.)*.4;
   vec3 face15=base*(.94+.14*cell15+.12*cathedral15+.10*fibre15-.36*line15);
   result*=.94+.14*cell15+.12*cathedral15+.10*fibre15-.36*line15;
   result=mix(result,vec3(dot(result,vec3(.33)))*vec3(1.03,1.,.95),.10+.20*worn15);
   // 屋根の下でも床に届く空の光と、公演灯の白い重なり。
   float cover15=(1.-smoothstep(3.6,4.7,abs(s15.x)))*(1.-smoothstep(3.1,4.6,abs(s15.y)));
   result+=face15*vec3(.105,.103,.098)*show15*cover15;
   // 夜は隣の大屋根の木の軒裏から暖色が返る。
   result+=face15*vec3(.46,.42,.41)*max(night,.66*eve15)*(.62+.38*noise2(s15*.31+3.));
  }else if(k15>3.5&&k15<4.5){
   float a15=abs(n.y)>.6?s15.x:span15?dot(s15,way15):abs(m15.x)>abs(m15.y)?s15.y:s15.x;
   float y15=abs(n.y)>.6?s15.y:P.y;
   float near15=1.-smoothstep(.002,.018,px15);
   float grain15=noise2(vec2(a15*2.6,y15*88.+1.8*noise2(vec2(a15*1.7,y15*7.))))-.5;
   vec2 tile15=vec2(a15/.43,y15/.095),id15=floor(tile15);
   vec2 off15=fract(sin(vec2(dot(id15,vec2(12.99,78.23)),dot(id15,vec2(39.35,11.14))))*43758.5);
   vec2 dot15=(fract(tile15)-.2-.6*off15)*vec2(.43,.095);
   float knot15=step(.52,off15.y*.6+off15.x*.4)*(1.-smoothstep(.004,.0125+.006*off15.x,length(dot15*vec2(.75,1.))));
   result*=1.+.17*grain15*near15-.10*(1.-near15)*.2;
   result=mix(result,result*vec3(.58,.40,.27),knot15*.86*(1.-smoothstep(.004,.03,px15)));
   result+=base*vec3(.040,.035,.027)*show15;
   if(P.y>${(deck-.2).toFixed(3)})result+=base*vec3(.225,.185,.15)*max(night,.62*eve15);
  }else if(k15>4.5&&k15<5.5){
   // 半透明の膜。棟と平行な織り目、1.8mごとの溶着の継ぎ目。裏からは空の明るさが透ける。
   float weave15=sin(abs(s15.x)*118.)*(1.-smoothstep(.004,.022,px15));
   float seam15=1.-smoothstep(.013,.019+px15,abs(fract(s15.y/1.82+.42)-.5)*1.82);
   float dirt15=smoothstep(.77,.92,noise2(s15*vec2(17.,13.)))*(1.-smoothstep(.006,.03,px15));
   result*=1.+.018*weave15-.055*seam15*(1.-smoothstep(.012,.08,px15));
   if(n.y<0.){
    vec3 sky15=mix(vec3(.70,.775,.83),vec3(.77,.66,.57),dusk)*(1.-night);
    float glow15=.86+.20*vis;
    result=mix(result,sky15*glow15*(1.-.22*dirt15)*(1.-.10*seam15),.80*(1.-night)*(1.-.55*after));
    result+=vec3(.115,.12,.022)*show15*exp(-.75*(abs(s15.x)-2.1)*(abs(s15.x)-2.1));
    result+=vec3(.36,.43,.38)*eve15*.55;
    result+=base*vec3(.20,.155,.125)*night;
   }else{
    float streak15=noise2(vec2(s15.y*7.,abs(s15.x)*.8));
    result*=.965+.055*streak15;
    result+=base*vec3(.125,.098,.066)*night;
   }
  }else if(k15>5.5&&k15<6.5){
   // 妻と軒裏の膜。引張りの皺と、軒先に溜まった淡い汚れ。
   float pull15=noise2(vec2((s15.x+s15.y)*5.3,(s15.x-s15.y)*1.1+P.y*4.));
   float low15=smoothstep(.0,.8,abs(s15.x)-3.55)*smoothstep(.45,.75,noise2(vec2(s15.y*3.1,abs(s15.x)*8.)));
   result*=.965+.06*pull15-.09*low15;
   // 妻の軒裏の割付と、軒の隅へ斜めに走る折れ。
   float hem15=abs(s15.y-.15)-2.76;
   if(n.y<-.2&&abs(s15.x)<2.8&&hem15>0.){
    float rib15=1.-smoothstep(.008,.02+px15,abs(fract(abs(s15.x)/.93+.5)-.5)*.93);
    result*=1.-.13*rib15*(1.-smoothstep(.01,.08,px15));
   }
   if(n.y<-.2&&abs(s15.x)>2.7&&hem15>-.1){
    float fold15=abs((abs(s15.x)-2.72)*.50-hem15*.86);
    result*=1.-.15*(1.-smoothstep(.004,.05+px15,fold15));
   }
   if(n.y<-.25){
    result+=base*vec3(.10,.104,.108)*(1.-night)*(1.-.4*after);
    float spot15=exp(-3.2*(abs(s15.x)-3.02)*(abs(s15.x)-3.02))*(.35+.65*smoothstep(.55,.95,noise2(vec2(s15.y*1.4,3.))));
    result+=vec3(.10,.105,.018)*show15*spot15;
    result+=base*vec3(.075,.058,.045)*night;
   }
   result+=base*vec3(.12,.098,.08)*max(night,.5*eve15);
  }else if(k15>6.5&&k15<7.5){
   float edge15=pow(1.-abs(dot(view,n)),3.);
   result=result*.86+vec3(.020,.022,.025)*(1.-night*.7)+vec3(.06,.066,.072)*edge15*(1.-night*.85);
  }else if(k15>7.5&&k15<8.5){
   result=mix(vec3(.055,.056,.064)+.10*atmosphere(reflect(-view,n))*(1.-night),vec3(1.34,1.29,1.13),.86*show15);
  }else if(k15>8.5&&k15<9.5){
   vec2 g15=vec2((abs(m15.x)>.7?s15.y:s15.x)*170.,P.y*170.);
   g15.x+=.5*mod(floor(g15.y),2.);
   float hole15=(1.-smoothstep(.26,.40,length(fract(g15)-.5)))*(1.-smoothstep(.0012,.006,px15));
   result=result*(.92-.5*hole15)+vec3(.012)*(1.-night);
  }else if(k15>9.5&&k15<10.5){
   float speck15=noise2(P.xz*41.+P.y*23.)-.5,vein15=noise2(P.xz*9.+P.y*31.);
   result*=1.10+.24*vein15+.38*speck15*(1.-smoothstep(.004,.03,px15));
   float shade15=inside15(s15)*.40;
   result*=1.-shade15;
  }else if(k15>10.5&&k15<11.5){
   float fleck15=noise2(P.xz*130.)-.5,stain15=noise2(P.xz*3.7);
   result*=.93+.12*stain15+.16*fleck15*(1.-smoothstep(.002,.016,px15));
  }else if(k15>11.5&&k15<12.5){
   result+=base*vec3(.055,.06,.066)*(1.-night)*(.4+.6*abs(n.y-1.)*.5);
   result+=base*vec3(.10,.085,.065)*night;
  }else if(k15>12.5&&k15<13.5){
   // 十列六段のLED。消灯時も桝目の樹脂面が見える。
   vec2 f15=vec2(fract(U.x+.002)-.002,U.y)/vec2(.0316,.036);
   vec2 c15=fract(f15)-.5;
   float w15=max(fwidth(f15.x),fwidth(f15.y));
   float cell15=mix(1.-smoothstep(.36,.47,max(abs(c15.x),abs(c15.y))),.72,smoothstep(.35,1.1,w15));
   float hot15=mix(exp(-9.*dot(c15,c15)),.40,smoothstep(.35,1.1,w15));
   result=mix(vec3(.17,.175,.18)*(.32+.68*cell15)*(1.-.72*night),vec3(1.02,1.03,.98)*(.40+.5*cell15+.62*hot15),show15*.92);
  }else if(k15>13.5&&k15<14.5){
   result+=base*.05*(1.-night);
  }else if(k15>14.5&&k15<15.5){
   // 細かい骨材の見える土色の舗装。人の通る帯の薄い汚れ。
   float chip15=noise2(P.xz*155.)-.5,stain15=noise2(P.xz*.83)*.6+noise2(P.xz*3.1+9.)*.4;
   result*=.93+.12*stain15+.17*chip15*(1.-smoothstep(.0015,.012,px15));
   result+=base*vec3(.055,.05,.042)*(1.-night)*(1.-.5*after);
   result*=mix(.92,.52,max(night,.5*eve15));
  }else if(k15>15.5&&k15<16.5){
   // 土の見える斑は雑音画像の平均に左右されないよう、位置だけから決める。
   float patch15=.5+.27*sin(P.x*1.9+2.1*sin(P.z*1.3))+.23*sin(P.z*2.9+1.7*sin(P.x*1.1)),clod15=noise2(P.xz*47.)-.5;
   vec2 turn15=vec2(noise2(P.xz*3.1),noise2(P.xz*3.1+17.))*2.6;
   float blade15=noise2(vec2(dot(P.xz,vec2(.83,.56)),dot(P.xz,vec2(-.56,.83)))*vec2(150.,26.)+turn15*7.)*.55+noise2(vec2(dot(P.xz,vec2(.31,-.95)),dot(P.xz,vec2(.95,.31)))*vec2(135.,30.)-turn15*6.)*.45;
   float cover15=smoothstep(.20,.44,patch15+.30*(blade15-.4));
   vec3 grass15=result*vec3(.66,.99,.36)*(.52+1.15*blade15);
   result=mix(result*(.9+.34*clod15*(1.-smoothstep(.004,.03,px15))),mix(result*vec3(.66,.99,.36)*.94,grass15,1.-smoothstep(.006,.05,px15)),cover15);
  }else if(k15>16.5&&k15<17.5){
   result*=.72+1.5*clamp(P.y,0.,.3);
   result+=base*vec3(.07,.08,.03)*(1.-night)*(1.-.6*after);
  }else{
   // 白い塗装。膜を通った昼の光と、夜の軒裏からの返し。
   float paint15=noise2(vec2((s15.x+s15.y)*9.,P.y*6.))-.5;
   result*=1.+.035*paint15;
   if(P.y>${deck.toFixed(3)}){
    result+=base*vec3(.125,.125,.118)*(1.-night)*(1.-.5*after);
    result+=base*vec3(.085,.088,.03)*show15*smoothstep(.72,1.,high15);
    result+=base*vec3(.205,.178,.16)*max(night,.6*eve15);
   }else result+=base*vec3(.12,.098,.075)*night;
  }
 }
 if(any(isnan(result))`)
 if(ground){
  // 外周は既存の舗装へ溶かす。深度は書かず、既存の地面のすぐ上にだけ重ねる。
  m.transparent=true;m.depthWrite=false;m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-1
  m.fragmentShader=m.fragmentShader.replace('haze(result,P),0.,16.),1.);','haze(result,P),0.,16.),clamp(U.y,0.,1.));')
 }
 const [a,A,b,B]=main,[c,C,d,D]=back
 m.fragmentShader=m.fragmentShader.replace('void main(){',`float inside15(vec2 p){
  float h=smoothstep(${a.toFixed(3)},${(a+1.1).toFixed(3)},p.x)*(1.-smoothstep(${(A-.8).toFixed(3)},${A.toFixed(3)},p.x))*smoothstep(${b.toFixed(3)},${(b+1.1).toFixed(3)},p.y)*(1.-smoothstep(${(B-.6).toFixed(3)},${B.toFixed(3)},p.y));
  float g=smoothstep(${c.toFixed(3)},${(c+.9).toFixed(3)},p.x)*(1.-smoothstep(${(C-.6).toFixed(3)},${C.toFixed(3)},p.x))*smoothstep(${(d-.5).toFixed(3)},${d.toFixed(3)},p.y)*(1.-smoothstep(${(D-1.).toFixed(3)},${D.toFixed(3)},p.y));
  return max(h,g);
 }
 void main(){`)
 return m
}

// 橋掛りの突当り。既存のサッシを新しい床の高さまで下ろし、隠れていた円柱の胴を継ぐ。扉の形式は写真で読めないので割付だけを延ばす。
function joints(m,f){
 const C=Math.cos(turn),S=Math.sin(turn),Q=(u,y,w)=>{const a=u-at[0],b=w-at[1];return V(-C*a-S*b,y,S*a-C*b)}
 const edge=w=>32.392-(w-1.94)*.0455,pane=tag(kind.gear,0x2d3437),bars=[2.05,2.78,2.92,3.65,3.84,4.56,4.74,5.47,5.67,6.18]
 for(let i=0;i<bars.length;i+=2)m.quad(Q(edge(bars[i])+.012,deck+.07,bars[i]),Q(edge(bars[i+1])+.012,deck+.07,bars[i+1]),Q(edge(bars[i+1])+.012,2.43,bars[i+1]),Q(edge(bars[i])+.012,2.43,bars[i]),pane)
 const sash=(w,W,y,Y)=>{const o=.045;m.quad(Q(edge(w)+o,y,w),Q(edge(W)+o,y,W),Q(edge(W)+o,Y,W),Q(edge(w)+o,Y,w),white)
  for(const t of [w,W])m.quad(Q(edge(t),y,t),Q(edge(t)+o,y,t),Q(edge(t)+o,Y,t),Q(edge(t),Y,t),white)
  for(const t of [y,Y])m.quad(Q(edge(w),t,w),Q(edge(w)+o,t,w),Q(edge(W)+o,t,W),Q(edge(W),t,W),white)}
 for(const [w,W] of [[1.98,2.05],[2.80,2.90],[3.69,3.80],[4.60,4.70],[5.52,5.62],[6.18,6.25]])sash(w,W,deck,2.44)
 sash(1.98,6.25,deck,deck+.07);sash(1.98,6.25,2.40,2.45)
 const low=Q(pillar[0],2.05,pillar[1]),high=low.clone().setY(2.4)
 m.tube(low,high,.171,tag(kind.paint,0x8e9092),14)
}

export function southStage(parent,light,info){
 if(!info.hasSouthStage)return
 const m=stageParts(),f=stageParts(),film=stageParts(),holder={add(){}},material=finish(light)
 platform(m,f);steps(m);canopy(m,f,film);footing(m,f);rigging(m,f);joints(m,f);barrier(m,f);nameCase(m);lawn(m,f)
 const pavement=stageParts();plaza(pavement)
 const place=part=>{
  part.rotation.y=Math.atan2(Math.sin(turn),-Math.cos(turn))
  part.position.set(at[0],0,at[1])
  attachDetail(parent,part)
 }
 for(const [p,name] of [[m,'南舞台 構造'],[f,'南舞台 金物'],[film,'南舞台 膜']]){
  // 材質は共有する。複製すると昼夜の変数と光の画像まで別物になり、時刻の切替が届かない。
  place(p.mesh(holder,material,name))
 }
 const around=pavement.mesh(holder,finish(light,true),'南舞台 観覧広場の舗装')
 around.renderOrder=1;place(around)
 place(namePrint(light))
}
