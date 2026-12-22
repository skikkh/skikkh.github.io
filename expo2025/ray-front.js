import {displayRow,local,shopNorth} from './ray-plan.js'
// 075 E12 57-0。1階の窓際。正面を見て右向きがu。奥行tは z−.06235*u。
import * as T from './lib/three.module.min.js'
export function rayFront({info,quad,bar,pane,P,x0,x1,B,H,z,steel,smooth}){
  const marks=info.rayFront=[]
  const mark=id=>marks.push([info.count(),id])
  const uprights=[x0,12.89,13.69,15.17,16.72,18.22,19.72,21.26,22.72,24.21,25.67,27.15,28.71,30.21,x1]
  // 窓の奥の布は形を持たせ、ガラス面とは別にする。ひだの周期・奥行は写真からの近似。
  mark(1)
  const start=12.76,end=18.42,segments=72
  for(let i=0;i<segments;i++){
    const a=start+(end-start)*i/segments,b=start+(end-start)*(i+1)/segments
    const fold=u=>z-.24+.035*Math.cos((u-start)*23.4)
    quad(P(a,B,fold(a)),P(b,B,fold(b)),P(b,H,fold(b)),P(a,H,fold(a)),0xc8c1b4)
  }
  // 実測建具位置のガラス。透明面だけを別メッシュとして追加する。
  info.rayGlass=[P(x0,B,z),P(x1,B,z),P(x1,H,z),P(x0,H,z)]
  mark(2)
  for(const u of uprights)bar(u-.028,u+.028,.048,H,z,z+.07,steel)
  for(const [y,Y] of [[.002,.072],[2.089,2.142],[3.93,4.006]])bar(x0,x1,y,Y,z+.069,z+.091,steel)
  // 階段右の扉は横桟から下だけ縦枠が増える。VR RL-out03と点群の山を照合。
  for(const u of [13.44,14.42,15.85])bar(u-.032,u+.032,.008,2.057,z,z+.078,0xb3b6bc)
  for(const u of [12.89,13.69,15.17,16.72])bar(u-.052,u+.052,.01,2.06,z+.061,z+.098,0xbdc0c4)
  for(const [y,Y] of [[.002,.117],[2.006,2.102]])bar(x0,16.72,y,Y,z+.091,z+.109,0xb6b9bd)

  // 5本の円弧を別々に当てはめた。両端は壁小口の手前。円柱と見切りを同一平面に置かない。
  mark(3)
  for(const [u,v,r] of [[12.553,14.618,.196],[16.953,14.646,.196],[21.458,14.659,.196],[25.409,14.672,.206],[31.722,14.672,.206]]){
    const start=info.count()
    function point(i,y){
      const a=(i%20)*Math.PI*.1
      return [u+Math.sin(a)*r,y,v+u*.06235+Math.cos(a)*r]
    }
    for(let j=0;j<20;j++)quad(point(j,B),point(j+1,B),point(j+1,H),point(j,H),0xb8b8ba)
    smooth.push([start,info.count()])
  }
  // インターコスモス納入例c244の窓際1台。表示領域1.5m×1m。画面の内容と時刻は記録が不足。
  mark(4)
  function box(a,b,y,Y,v,V,c){
    bar(a,b,y,Y,v,V,c)
    pane(b,a,y,Y,v,c)
  }
  box(17.52,19.17,-.018,.063,14.876,15.212,0x242327)
  box(17.542,19.148,.061,1.966,14.932,15.147,0x202126)
  for(const [a,b]of [[17.542,17.596],[19.094,19.148]])box(a,b,.061,1.966,15.146,15.178,0x17181a)
  for(const [y,Y]of [[.06,.915],[1.915,1.966]])box(17.596,19.094,y,Y,15.146,15.178,0x222226)
  mark(5)
  pane(17.595,19.095,.915,1.915,15.153,0x47464c)
  mark(6)
  pane(17.84,18.85,.623,.813,15.1805,0x232427)
  // 「鮓 晴日」の縦書き。ロイヤルHDの店名と出店者の内観を照合。
  mark(13)
  // 竣工写真1の白い板。建物の軸に沿う北面へ、文字の大きさと高さはそのまま移す。
  const shop=(a,b,y)=>{const [u,z]=local(a,b);return [u,y,z]}
  quad(shop(13.19,shopNorth+.075,5.839),shop(13.517,shopNorth+.075,5.839),shop(13.517,shopNorth+.075,6.67),shop(13.19,shopNorth+.075,6.67),0xc7c5b7)
  // 受付の小瓶の白い英字。読める銘柄を既存の文字領域にまとめる。
  mark(14)
  for(const [x,y,v] of displayRow()){
   // 受付の東面に並ぶ瓶。通路から見て左から右が北向き。
   const p=(a,b)=>shop(x-.0325,v+a*.8,y+.093+b*.8)
   quad(p(-.03,-.012),p(.03,-.012),p(.03,.012),p(-.03,.012),0xeff1de)
  }
  // 来場記3-02。上り切ったドアの左右で大きさの異なる２枚。小紙の未読行は濃淡のみ。
  // ray-steps の s,t を用い、開いた建具のガラス面と金物、紙の位置を揃える。
  mark(8)
  // 扉は平面図のとおり建物の壁面に平行。開いた両扉の硝子と紙は同じ寸法で新しい建具へ移す。
  const glass=info.rayDoor75=[]
  for(const s of [-.029,1.363]){
   const left=s<0,side=left?1:-1
   const p=(y,t,d=0)=>shop((left?7.78:8.96)+d*side,14.25+t,y)
   const A=p(4.638,-.686),B=p(4.638,-.099),C=p(6.604,-.099),D=p(6.604,-.686)
   glass.push(A,B,C,C,D,A)
   const note=(y,Y,t,T,d,c)=>quad(p(y,t,d),p(y,T,d),p(Y,T,d),p(Y,t,d),c)
   for(const d of [.004,-.004]){
    const y=left?5.858:5.972,w=left?.328:.159,mid=-.405
    note(y,y+(left?.139:.102),mid-w*.5,mid+w*.5,d,0xeeeae0)
    if(left){
     for(let j=0;j<10;j++){
      const dot=i=>p(y+.072+.043*Math.sin(i*.62832),mid+.093+.043*Math.cos(i*.62832),d*1.7)
      const centre=p(y+.072,mid+.093,d*1.7)
      quad(centre,dot(j),dot(j+1),centre,0x66817e)
     }
     for(let i=0;i<3;i++)note(y+.04+i*.025,y+.046+i*.025,mid-.124+i*.013,mid+.024,d*1.7,0x969590)
    }else{
     note(y+.081,y+.098,mid-.078,mid+.078,d*1.7,0x6492ac)
     for(let i=0;i<2;i++)note(y+.033+i*.018,y+.038+i*.018,mid-.047+i*.014,mid+.054,d*1.7,0x7a8488)
    }
   }
   // 上寄りの白い機器とドアクローザー。ラベルの印刷は写真でも未判読。
   note(6.093,6.249,-.175,-.1,.034,0xe5e2d8)
   note(6.595,6.628,-.48,-.107,.044,0x665e55)
  }
  mark(0)
}

export function rayFinish(g,m,info){
  const a=new Float32Array(g.attributes.position.count*2)
  const spans=info.rayFront
  for(let j=0;j<spans.length-1;j++)for(let i=spans[j][0];i<spans[j+1][0];i++)a[2*i]=spans[j][1]
  // 実測屋根下面の7三角形だけを識別。構造の面を動かさない。
  if(info.rayRoof)for(let i=info.rayRoof[0];i<info.rayRoof[1];i++)a[2*i]=-1
  g.setAttribute('uv',new T.BufferAttribute(a,2))
  if(!m.fragmentShader||typeof document==='undefined')return
  // 納入写真の胴の社名・年。図案や細かい行の代作なし。
  const cv=document.createElement('canvas')
  cv.width=640;cv.height=320
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#000';ctx.fillRect(0,0,640,320)
  ctx.fillStyle='#f00';ctx.textAlign='center'
  ctx.font='italic 900 56px Arial,sans-serif'
  ctx.fillText('INTER COSMOS',256,56,482)
  ctx.font='bold 23px Arial,sans-serif';ctx.fillText('since 1983',256,86)
  // 欄間の2行だけ。掲示物の細字や時期ごとの価格表示は加えない。
  ctx.font='600 79px Georgia,serif'
  ctx.fillText('LOUNGE',256,194,422)
  ctx.fillText('& DINING',256,285,448)
  ctx.font='600 76px "Hiragino Mincho ProN",serif'
  for(const [i,name] of [...'鮓晴日'].entries())ctx.fillText(name,576,76+i*93,100)
  ctx.font='italic 700 25px Georgia,serif'
  ctx.fillText('Coca-Cola',576,307,119)
  // 階段脇の固定案内は、来場記２件で行と文言を突き合わせた。既存文字の赤と同じ領域の緑を使う。
  ctx.globalCompositeOperation='lighter'
  ctx.fillStyle='#0f0'
  ctx.font='500 34px "Hiragino Kaku Gothic ProN",sans-serif'
  ctx.fillText('ラウンジ＆ダイニング',320,39,366)
  ctx.textAlign='left'
  ctx.font='500 43px "Hiragino Kaku Gothic ProN",sans-serif'
  ctx.fillText('2F ラウンジ＆ダイニング',93,103,499)
  ctx.fillText('専用エレベーター',93,154,450)
  ctx.font='43px Arial,sans-serif'
  ctx.fillText('2F LOUNGE&DINING',93,206,476)
  ctx.font='500 28px "Hiragino Kaku Gothic ProN",sans-serif'
  ctx.fillText('エレベーターをお使いいただき',93,265,423)
  ctx.fillText('2F へお越しください',93,300,364)
  ctx.globalCompositeOperation='source-over'
  const label=new T.CanvasTexture(cv)
  m.addEventListener('dispose',()=>{label.dispose();cv.width=cv.height=1})
  m.uniforms.rayCase={value:label}
  const tag='if(any(isnan(result))'
  m.fragmentShader='uniform sampler2D rayCase;\n'+m.fragmentShader.replace(tag,`
  if(U.x>6.5&&U.x<9.5){
    float y75=max(night,after);
    float side75=.47+.19*abs(n.y)+.081*dot(n.xz,vec2(.91,.414));
    vec3 material75=mix(vec3(.728,.561,.431),vec3(.482,.354,.235),y75);
    float bright75=U.x<7.5?mix(1.60,.79,y75):(U.x<8.5?.91:.78);
    float rise75=smoothstep(.0,4.27,P.y);
    vec3 bounce75=base*material75*(side75+.13*rise75)*bright75;
    if(U.x<7.5)bounce75*=.94+.12*sampleGrit.r;
    result=mix(result,bounce75,.684);
    // 上段の手すり・扉枠は階段側からの反射が届く。取手まで白く潰さない。
    if(U.x>7.5&&U.x<8.5){
      float pale75=smoothstep(.19,.72,base.g);
      result+=base*vec3(.44,.417,.405)*night*pale75*(.63+.37*smoothstep(.01,2.85,P.y));
    }
  }
  if((U.x>6.5&&U.x<7.5)||U.x>9.5){
    vec2 dp75=P.xz-vec2(263.810711,238.695974);
    float a75=.88448605*.88448605-.46656664*.46656664;
    vec2 u75=vec2(a75,2.*.88448605*.46656664);
    vec2 axes75=mat2(cos(.179),sin(.179),-sin(.179),cos(.179))*u75;
    float s75=dot(dp75,vec2(-axes75.x,axes75.y));
    float t75=-dot(dp75,axes75.yx);
    if(U.x>13.5){
      vec2 local75=P.xz-vec2(286.008,253.556);
      float vz75=dot(local75,vec2(-.46656664,-.88448605))-.06235*dot(local75,vec2(-.88448605,.46656664));
      float i75=floor((5.886-vz75)*30./3.65);
      float k75=(i75+.5)/30.;
      float y75=4.586+.298+.137*(2.*k75-1.)*(2.*k75-1.)+.124*k75;
      vec2 at75=vec2((5.886-k75*3.65-vz75)/.06+.5,(P.y-y75-.115)/.024);
      float logo75=texture2D(rayCase,vec2(.802+.196*at75.x,.01+.109*at75.y)).r;
      if(logo75<.28||dist>3.74)discard;
      result=mix(vec3(.128,.224,.179),vec3(.988,.994,.919),logo75);
    }else if(U.x>12.5){
      vec2 room75=P.xz-vec2(286.008,253.556);
      vec2 dir75=vec2((dot(room75,vec2(-.88448605,.46656664))-15.354)/.327,(P.y-5.839)/.831);
      float ink75=texture2D(rayCase,vec2(.804+.192*dir75.x,max(.127,dir75.y))).r;
      result=mix(vec3(.75,.669,.55),vec3(.068,.052,.042),ink75)*mix(.89,.47,night);
    }else if(U.x>11.5){
      vec2 q75=vec2((s75+2.449)/.688,(P.y-.04)/1.735);
      vec2 title75=vec2(q75.x,(q75.y-.724)*5.92);
      float glyph75=0.;
      if(min(title75.x,title75.y)>=0.&&max(title75.x,title75.y)<=1.)
       glyph75=texture2D(rayCase,vec2(title75.x*.80,.034+.574*title75.y)).r;
      // 幅のある白い曲線と２行の英字の上の和文、エレベーター案内３行と下の２行。
      float label75=-1.;
      if(q75.y>.884&&q75.y<.938)label75=(q75.y-.938)*(-1020.);
      if(q75.y>.487&&q75.y<.619)label75=60.+(.619-q75.y)*1230.;
      if(q75.y>.416&&q75.y<.482)label75=232.+(.482-q75.y)*1250.;
      if(label75>=0.)glyph75=max(glyph75,texture2D(rayCase,vec2(q75.x,1.-label75/320.)).g);
      vec3 green75=mix(vec3(.075,.307,.349),vec3(.234,.424,.398),smoothstep(.02,.68,q75.y));
      float seam75=.679-.030*sin(q75.x*4.608+.285);
      float swash75=.006+.022*abs(cos(q75.x*2.35));
      green75=mix(green75,vec3(.93,.937,.901),1.-smoothstep(swash75,swash75+.002,abs(q75.y-seam75)));
      if(q75.x>.156&&q75.x<.844&&q75.y>.092&&q75.y<.412){
       vec2 dish75=(q75-vec2(.5,.252))*vec2(1.,2.43);
       green75=vec3(.082,.075,.069);
       for(int j75=0;j75<2;j75++){
        vec2 bowl75=dish75-(j75==0?vec2(-.054,.187):vec2(.059,-.195));
        float radius75=length(bowl75*vec2(1.,1.19));
        float arc75=abs(radius75-.192);
        green75+=vec3(.72,.568,.346)*(1.-smoothstep(.004,.023,arc75));
        float marbling75=.46+.31*sin(48.*bowl75.x+6.*sin(22.*bowl75.y))+.22*cos(37.*bowl75.y+29.*bowl75.x);
        green75+=vec3(.64,.378,.182)*marbling75*(1.-smoothstep(.142,.179,radius75));
       }
       green75+=vec3(.32,.27,.12)*(1.-smoothstep(.005,.023,abs(dish75.x+.286)));
      }
      result=mix(green75,vec3(.92,.91,.84),glyph75)*mix(.87,.47,night);
    }else if(U.x>10.5){
      float h75=P.y-6.89;
      float edge75=pow(max(.0,1.-abs(dot(n,view))),3.);
      float sky75=smoothstep(-.7,1.5,h75+.6*reflect(-view,n).y);
      vec3 glass75=mix(vec3(.155,.174,.204),vec3(.52,.506,.496),.27+.68*sky75);
      result=mix(result,glass75+.116*edge75,.73-.22*night)*(1.-.44*night);
      // 上階の欄間と扉の奥の暖色。鏡面反射は残し室内の掲示は描かない。
      float upper75=smoothstep(5.3,7.54,P.y+.35*reflect(-view,n).y);
      result+=vec3(.372,.294,.243)*night*(.299+.701*upper75);
      vec2 sign75=vec2((s75-.079)/1.176,(P.y-6.755)/.528);
      if(min(sign75.x,sign75.y)>=0.&&max(sign75.x,sign75.y)<=1.){
        float letter=texture2D(rayCase,vec2(sign75.x*.80,.034+.574*sign75.y)).r;
        result=mix(result,vec3(.065,.060,.055),letter*(1.-smoothstep(14.,25.,dist)));
      }
    }else if(U.x>9.5){
      result=mix(result,vec3(1.,.946,.855),night*(1.-smoothstep(12.,24.,dist)));
    }else if(t75<=3.13&&t75>=-8.105){
      // 上下の踏面と水平になる踊り場の端で強く、中央には戻り光だけ。
      float left75=-1.48+clamp((-t75-4.5)*.205,0.,.72);
      float right75=1.45+.18*max(0.,-t75-5.5);
      if(t75>-4.5){
        left75=-1.48-.115*clamp(t75+4.5,0.,1.5)+.062*max(t75+.6,0.)+.069*max(t75-1.67,0.);
        right75=1.50+.089*max(t75+4.5,0.)+.195*max(t75+1.5,0.)+.07*max(t75-1.,0.);
      }
      float gap75=max(0.,min(s75-left75,right75-s75));
      float fall75=.34*exp(-gap75*7.8)+.263*exp(-gap75*1.47);
      float rim75=.352+.098*smoothstep(.1,4.35,-t75);
      float pathH=t75>-2.978?2.811*(3.13-t75)/6.108:2.811+.575325*max(0.,-t75-5.021);
      result+=vec3(1.,.921,.861)*(fall75+rim75)*night*(.819+.181*abs(n.y))
          *smoothstep(-.045,.006,P.y-pathH)*(.47+.53*base.g);
    }
  }
  if(U.x<-.5){
    // 外部庇の杉板。板幅・木目は公開写真からの近似、実測値ではない。
    vec2 rel=P.xz-vec2(286.008,253.556);
    float across=dot(rel,vec2(-.88448605,.46656664))*8.;
    float along=dot(rel,vec2(-.46656664,-.88448605));
    float fw=max(.001,fwidth(across));
    float seam=(1.-smoothstep(.025,.065+fw*.35,abs(fract(across+.5)-.5)))*(1.-smoothstep(.3,1.,fw));
    float id=floor(across),tone=fract(sin(id*47.137)*13758.545);
    float grainPhase=across*19.+.32*sin(along*1.3+id);
    float detail=1.-smoothstep(.3,1.4,fwidth(grainPhase));
    float grain=sin(grainPhase)*detail;
    result*=mix(.94,1.06,tone)*(1.-.19*seam+.035*grain);
    // 夜の庇に届く暖色の反射光。強さは写真を基にした近似。
    result+=vec3(.21,.165,.125)*night*(1.-.19*seam+.035*grain);
  }
  if(U.x>.5&&U.x<6.5){
    vec2 rel75=P.xz-vec2(286.008,253.556);
    float x75=dot(rel75,vec2(-.88448605,.46656664));
    float dark75=max(night,after);
    vec3 ray75=reflect(-view,n);
    float angle75=1.-clamp(abs(dot(view,n)),0.,1.);
    if(U.x<1.5){
      // 立体の布の面法線を使って襞に陰影をつける。窓ガラスの反射は別メッシュ。
      float clothSide75=.76+.24*abs(dot(normalize(toolNormal),normalize(vec3(-.5,.22,.83))));
      vec3 cloth75=base*clothSide75*mix(vec3(.96,.94,.90),vec3(.58,.42,.29),dark75);
      result=mix(result,cloth75,.80);
    }else if(U.x<2.5){
      result=mix(result,vec3(.43,.439,.47)*(.76+.24*angle75+.2*max(0.,ray75.y))*mix(1.,.38,dark75),.59);
    }else if(U.x<3.5){
      vec3 cn75=normalize(toolNormal);
      float diffuse75=.54+.26*dot(cn75.xz,vec2(-.78,-.62));
      float highlight75=pow(max(0.,dot(reflect(-view,cn75).xz,vec2(-.72,-.693))),9.);
      result=mix(result,(vec3(.61,.613,.637)*diffuse75+.081*highlight75)*mix(vec3(1.),vec3(.57,.47,.38),dark75),.61);
    }else if(U.x<4.5){
      result=base*(.58+.31*angle75)*mix(1.,.55,dark75);
    }else if(U.x<5.5){
      result=base*(.72+.17*angle75+.105*smoothstep(-.15,.43,ray75.y))*mix(1.,.27,dark75);
      // 右側の表示面は会期夜の1.86、2.09秒で白飛び。筐体、文字の面とは分ける。
      result=mix(result,vec3(.93,.951,.998),.93*night);
    }else{
      vec2 at75=(vec2(x75,P.y)-vec2(17.84,.623))/vec2(1.01,.19);
      float ink75=texture2D(rayCase,vec2(at75.x*.80,.7+.3*at75.y)).r*(1.-smoothstep(18.,38.,dist));
      result=mix(vec3(.077,.077,.086),vec3(.78,.77,.762),ink75)*mix(1.,.45,dark75);
    }
  }
  `+tag)
}

// E12の窓は、背面の実際の物体が見える半透明面として描画する。
export function rayGlass(info,light){
  const points=info.rayGlass
  if(!points)return null
  const g=new T.BufferGeometry()
  const panes=[points[0],points[1],points[2],points[2],points[3],points[0],...(info.rayDoor75||[])]
  g.setAttribute('position',new T.Float32BufferAttribute(panes.flat(),3))
  g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(panes.length).fill(info.venue),1))
  g.computeVertexNormals()
  const m=light.material(0,null,[.66,.72,.75],false,true,57)
  m.transparent=true;m.depthWrite=false;m.side=T.DoubleSide
  m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
    vec3 reflection=atmosphere(reflect(-view,n));
    float edge=pow(1.-sat(abs(dot(n,view))),4.);
    result=mix(result,reflection*mix(.72,.17,night),.64+.22*edge);
    if(any(isnan(result))`).replace('haze(result,P),0.,16.),1.);',
    'haze(result,P),0.,16.),.10+.50*edge);')
  const pane=new T.Mesh(g,m);pane.name='E12 前面ガラス'
  return pane
}
