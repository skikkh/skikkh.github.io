// ネパール館（11-1・11-2・11-5）の、離れて見るときの屋根と外壁の色と、リング沿いの赤茶の前庭。
// 屋根は協会の360度実写 RL-mid54・56（622-0、819-3）で暗い赤茶の横葺き、大阪市の2025年の空中写真でも暗い灰赤。元の画像は明るい桃色だった。
// 外壁は近景の煉瓦（会期の映像から測った色）の平均へ合わせる。隣の館も同じ画像を使うため、敷地の中だけに掛ける。
import * as T from './lib/three.module.min.js'
const read='if(mapped)base=texture2D(tex,U).rgb;'
// 近景では、第C01便の煉瓦が届いていない側面、妻壁、奥まった壁、軒裏、窓枠に掛かる。
// 色と割り付けは協会の360度実写 622・624（夕方。日なたの桃色は入れない）と、C01 が会期の4K映像から測った煉瓦の寸法と色。
// 離れて見る形の、道に面した窓と入口。両端のX,Z、下端、上端、桟で分かれる枚数。位置は近い形を624・622の画角から測った。
const panes=[[236.52,-179.67,234.35,-182.64,4.66,5.92,3],[236.5,-179.7,234.35,-182.65,.04,2.42,4],[227.47,-191.2,227.2,-191.95,.04,2.43,1],[242.73,-171.1,240.6,-174.2,4.68,5.9,3],[242.85,-171.2,240.7,-174.25,.04,2.3,3],[236.46,-159.9,237.31,-163.33,4.9,6.07,4]]
const paneCode=panes.map(([a,b,c,d,lo,hi,k])=>{
 const l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l,f=o=>o.toFixed(3)
 return `{vec2 fromW=P.xz-vec2(${f(a)},${f(b)});float runW=dot(fromW,vec2(${f(u)},${f(v)}));
          if(runW>0.&&runW<${f(l)}&&abs(dot(fromW,vec2(${f(-v)},${f(u)})))<.6&&P.y>${f(lo)}&&P.y<${f(hi)}){
            float cellW=${f(l/k)},postW=min((.5-abs(fract(runW/cellW)-.5))*cellW,min(P.y-${f(lo)},${f(hi)}-P.y));
            base=mix(vec3(.10,.10,.105),mix(vec3(.13,.155,.18),vec3(.24,.29,.34),smoothstep(${f(lo)},${f(hi)},P.y+.35*sin(runW*2.1))),smoothstep(.045-min(wideN,.04),.045+wideN,postW));
          }}`}).join('\n        ')
// 室外機が並ぶ長い壁と、その西の低い壁。元の色で見分けると斑になるので、彫りのある木の窓、上の窓、戸、裾の煉瓦を位置で塗る（位置と形は元の立体から測った）。
// 始点のX,Z、右向きの単位ベクトル、長さ、下の窓の中心、上の窓の中心、戸の左右。
const yardWalls=[[219.62,-161.25,.99579,.09167,21.4,[1.835,5.235,8.535,11.835,15.135,17.935],[1.835,5.235,8.535,11.835,15.135],[19.55,20.87]],[206.77,-162.61,.9963,.086,8.4,[1.515],[],null]]
const yardCode=yardWalls.map(([x,z,u,v,l,low,high,door])=>{
 const f=o=>o.toFixed(4),near=a=>a.reduce((s,c)=>`min(${s},abs(runY-${f(c)}))`,'9.')
 return `{vec2 fromY=P.xz-vec2(${f(x)},${f(z)});float runY=dot(fromY,vec2(${f(u)},${f(v)})),outY=dot(fromY,vec2(${f(-v)},${f(u)}));
          if(runY>-.35&&runY<${f(l)}&&abs(outY)<.16&&P.y<6.42){
            float lowY=${near(low)},highY=${near(high)};
            if(P.y>1.02&&P.y<2.40&&outY>.02&&lowY<1.05){
              // 横に張り出した上下の框、縦の框、奥まった格子の板。
              float sashY=max(lowY-.43,max(1.46-P.y,P.y-2.02)),lineY=abs(sashY);
              float latY=min(abs(fract((runY+P.y)/.085)-.5),abs(fract((runY-P.y)/.085)-.5))*.085;
              base=vec3(.30,.20,.165)*woodN*(sashY<0.?mix(.42,.78,1.-smoothstep(.010,.012+wideN,latY)):1.)*(1.-.45*(1.-smoothstep(.008,.010+wideN,lineY)));
              base*=1.-.35*(1.-smoothstep(.006,.008+wideN,min(abs(P.y-2.13),abs(P.y-1.24))))*step(0.,sashY);
            }else if(highY<.50&&P.y>4.55&&P.y<5.23&&outY>.02)base=vec3(.30,.20,.165)*woodN;
            else if(highY<.43&&P.y>4.55&&P.y<5.60)base=mix(vec3(.13,.10,.09),vec3(.15,.175,.20),smoothstep(.03,.035+wideN,min(.43-highY,min(highY+.012,5.60-P.y))));
            ${door?`else if(runY>${f(door[0])}&&runY<${f(door[1])}&&P.y<2.10){
              float gapY=min(min(runY-${f(door[0])},${f(door[1])}-runY),2.10-P.y),midY=abs(runY-${f((door[0]+door[1])/2)});
              base=vec3(.262,.245,.224)*(1.-.45*(1.-smoothstep(.004,.006+wideN,min(abs(gapY-.045),midY))));
              if(distance(vec2(runY,P.y),vec2(${f((door[0]+door[1])/2+.09)},1.0))<.035)base=vec3(.62,.62,.60);
            }`:''}
          }}`}).join('\n        ')
const tone=read+`
    if(mapped&&P.x>204.&&P.x<249.&&P.z> -193.5&&P.z< -156.&&P.y>.12){
      // 面の種類は、少しぼかした元の色で見分ける。細かな点で煉瓦と硝子が混じるのを防ぐ。
      base=texture2D(tex,U,LODN).rgb;float detailN=FARN*dot(texture2D(tex,U).rgb,vec3(.3,.5,.2));
      float sumN=dot(base,vec3(.3,.5,.2)),warmN=base.r-base.b;
      vec2 dirN=normalize(vec2(-n.z,n.x)+vec2(1e-6));
      float alongN=dot(P.xz-vec2(228.,-175.),dirN),wideN=max(fwidth(alongN),fwidth(P.y));
      float woodN=1.+.30*(texture2D(grain,vec2(alongN*.35,P.y*2.7)).r-.5);
      // 北西の角の灰色の小屋。360度実写 622 では、淡い灰色の金属の板と、青みの白い隅の見切り。
      vec2 hutN=P.xz-vec2(242.05,-161.05);hutN=vec2(dot(hutN,vec2(.841,.541)),dot(hutN,vec2(.542,-.840)));
      if(hutN.x>-.1&&hutN.x<3.84&&hutN.y>-.1&&hutN.y<4.84){
        if(abs(n.y)<.3){
          float edgeH=min(hutN.x,3.734-hutN.x),sideH=min(hutN.y,4.738-hutN.y);
          float nearH=abs(dot(n.xz,vec2(.841,.541)))>.7?sideH:edgeH;
          float ribH=(1.-smoothstep(.004,.006+wideN,abs(fract(alongN/.455)-.5)*.455))*min(1.,.01/max(wideN,.001));
          base=mix(vec3(.70,.655,.615)*(1.-.13*ribH),vec3(.73,.775,.83),1.-smoothstep(.11,.12+wideN,nearH));
        }else base=vec3(.64,.635,.625);
      }else if(abs(n.y)<.3){
        // ルクセンブルク館との間の車路に面した壁。628（高精細）で、上の窓は硝子の下半分が焦げ茶の板、裾まで同じ煉瓦。元の色で見分けると斑になる所は位置で塗る。
        vec2 laneN=P.xz-vec2(223.55,-188.69);float runL=dot(laneN,vec2(-.5413,.8409)),outL=dot(laneN,vec2(-.8409,-.5413));
        bool yardN=P.y<6.42&&(${yardWalls.map(([x,z,u,v,l])=>`abs(dot(P.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}),vec2(${(-v).toFixed(5)},${u.toFixed(5)})))<.16&&dot(P.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}),vec2(${u.toFixed(5)},${v.toFixed(5)}))>-.35&&dot(P.xz-vec2(${x.toFixed(3)},${z.toFixed(3)}),vec2(${u.toFixed(5)},${v.toFixed(5)}))<${l.toFixed(3)}`).map(q=>'('+q+')').join('||')});
        bool faceL=abs(outL)<.3&&runL>-6.5&&runL<26.8;
        float midL=abs(runL-(runL<3.6?1.62:5.66+3.345*clamp(floor((runL-5.66)/3.345+.5),0.,6.)));
        // 奥まった通用門。624 では焦げ茶の鋼板で、中ほどが縦の棒の格子戸。
        float gateN=dot(P.xz-vec2(232.73,-183.77),vec2(-.546,-.838));
        if(P.y<2.2&&gateN>-.05&&gateN<3.34&&abs(dot(P.xz-vec2(232.73,-183.77),vec2(.838,-.546)))<.25){
          float barN=1.-smoothstep(.014,.016+wideN,abs(fract(gateN/.125)-.5)*.125),jambN=min(abs(gateN-1.72),min(abs(gateN-.86),abs(gateN-2.53)));
          float solidN=gateN<.86||gateN>2.53?1.:max(barN,1.-smoothstep(.03,.032+wideN,min(jambN,min(abs(P.y-2.1),abs(P.y-.25)))));
          base=mix(vec3(.06,.052,.05),vec3(.43,.30,.25)*(1.-.4*(1.-smoothstep(.006,.008+wideN,jambN))),solidN);
        }
        else if(faceL&&(outL>.04&&P.y>4.7&&P.y<5.46||outL>.025&&P.y>.9&&P.y<2.7))base=vec3(.30,.20,.165)*woodN;
        else if(faceL&&midL<.45&&P.y>5.45&&P.y<5.98)base=mix(vec3(.13,.10,.09),vec3(.15,.175,.20),smoothstep(.035,.045+wideN,min(.45-midL,min(midL+.02,min(P.y-5.45,5.98-P.y)))));
        else if(faceL&&runL>11.70&&runL<12.93&&P.y<2.13)base=vec3(.15,.175,.20);
        // 金色の門（離れて見る形だけに残る）。
        else if(base.b<.52*base.r&&base.r>.36&&P.y<6.5&&min(distance(P.xz,vec2(238.57,-176.85)),distance(P.xz,vec2(228.98,-190.)))<2.3)base=vec3(.78,.55,.17)*(.55+.8*sumN);
        else if(yardN||sumN>.40&&warmN>.06||P.y>7.&&sumN>.22||faceL&&P.y<.95&&outL<.04){
          vec2 sizeN=vec2(.228,.074),qN=vec2(alongN,P.y)/sizeN;qN.x+=.5*mod(floor(qN.y),2.);
          vec2 edgeN=min(fract(qN),1.-fract(qN))*sizeN;
          float lotN=fract(sin(dot(floor(qN),vec2(4.278,56.119)))*891.57),farN=smoothstep(.04,.11,wideN);
          vec3 clayN=mix(vec3(.672,.578,.517),vec3(.628,.548,.494),smoothstep(.3,.62,lotN));
          clayN=mix(clayN,vec3(.492,.42,.382),smoothstep(.79,.85,lotN))*(.93+.14*fract(lotN*37.7));
          clayN=mix(vec3(.69,.625,.58),clayN,smoothstep(.0046-min(.0045,wideN*.5),.0046+wideN,min(edgeN.x,edgeN.y)));
          // 動画 vpPcCDuBP5g の104〜112秒で、白い丸屋根に対する壁は 赤1.15〜1.31:緑1:青0.87〜0.95。離れて見る形だけ赤が強かった。
          base=mix(clayN,vec3(.634,.552,.497),farN)*mix(vec3(1.),vec3(.90,.94,.97),FARN);
        }else if(warmN>.035)base=vec3(.30,.20,.165)*woodN*(FARN>.5?.45+2.1*detailN:1.);
        // 離れて見る形は硝子と枠が1枚の面なので、明るさの差だけを残して、桟と映り込みを読めるようにする。
        else if(FARN>.5)base=mix(vec3(.085,.088,.095),vec3(.36,.40,.45),smoothstep(.08,.60,detailN));
        else if(base.b>base.r+.05)base=vec3(.15,.175,.20);
        else if(sumN<.40)base=vec3(.135,.138,.145);
        else base=vec3(.60,.595,.58);
        ${yardCode}
        PANES
      }else if(n.y<-.3)base=vec3(.215,.15,.125)*woodN;
      else if(P.y>5.9&&base.r-base.g>.04){
        float lapN=abs(fract((P.y-6.54)*7.98+.5)-.5),blurN=clamp(fwidth(P.y)*6.,.018,.39);
        base=vec3(.405,.30,.30)*(.70+.30*smoothstep(.052-blurN,.052+blurN,lapN));
      }else if(sumN>.2)base=mix(vec3(.50,.50,.50),vec3(.42,.32,.29),step(.06,warmN));
    }`
export function nepalFar(meshes,light,far=false){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read)||old.fragmentShader.includes('sumN'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,11)
   mat.vertexShader=old.vertexShader;for(const k in old.uniforms)mat.uniforms[k]=old.uniforms[k]
   mat.fragmentShader=old.fragmentShader.replace(read,()=>tone.replaceAll('FARN',far?'1.':'0.').replace('LODN',far?'1.':'2.').replace('PANES',far?paneCode:''))
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===11)m.traverse(visit)
}
// 前庭の赤茶の敷石。空中写真で、建物の外壁からリング下の床の手前までの三角形。近景では館側の細かな床がこの上に重なる。
export function nepalYard(scene,light,ground){
 const edge=[[224.6,-193.9],[228.5,-197.5],[236,-190.5],[243,-183.5],[250,-175],[254.5,-167.5],[258.5,-156.8],[240.4,-156.4],[240.4,-162.6],[246.6,-167.6],[243,-171],[233.6,-184.4],[231,-187.2]]
 const P=[],J=[]
 for(const [x,z]of edge)P.push(x,ground(x,z)+.004,z)
 for(const [a,b,c]of T.ShapeUtils.triangulateShape(edge.map(q=>new T.Vector2(...q)),[])){
  const [p,q,r]=[a,b,c].map(j=>edge[j]),up=(q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])
  J.push(a,...(up>0?[b,c]:[c,b]))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(J);g.computeVertexNormals()
 const mat=light.material(17,null,[.585,.52,.535])
 mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-12
 const m=new T.Mesh(g,mat);m.name='ネパール館の赤茶の前庭';scene.add(m)
}
