// ドイツ館（17-0）の、ぼやけた写真のままだった壁、窓、扉。
// 木の色: 協会の360度実写 RL-in19・RL-in20（夕方）と、ArchDaily（アーチデイリー）の会期中の昼の写真。柱は赤みのある木、円い棟の壁は淡い木で、3Dでは日陰で灰色のコンクリートに見えていた。
// 南と西の低い棟: 実写は元の立体模型の側面の写真だけ。1.22mごとの縦の継ぎ目、高さ1.43mの横の継ぎ目、引き違いの窓、灰色の扉の位置と割り付けをそこから測った。
import {metalMaterial,finish} from './ext-w-metal.js'
import * as T from './lib/three.module.min.js'
const read='if(mapped)base=texture2D(tex,U).rgb;'
const last='if(any(isnan(result))'
const f=(v,n=3)=>v.toFixed(n)
const side=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];return {a,d,n:[-d[1],d[0]],l}}
// 外から見て左の端から右の端へ。
const south=side([122.853,-168.784],[162.154,-165.691]),west=side([149.895,-216.045],[123.004,-169.117])
const plane=w=>`vec2(dot(P.xz-vec2(${f(w.a[0])},${f(w.a[1])}),vec2(${f(w.d[0],5)},${f(w.d[1],5)})),dot(P.xz-vec2(${f(w.a[0])},${f(w.a[1])}),vec2(${f(w.n[0],5)},${f(w.n[1],5)})))`
const skin=read+`
    if(mapped&&P.x>120.&&P.x<192.&&P.z>-245.&&P.z<-160.&&abs(n.y)<.3&&P.y<11.){
      vec2 dirG=normalize(vec2(-n.z,n.x)+vec2(1e-6));
      float alongG=dot(P.xz,dirG),wideG=max(fwidth(alongG),fwidth(P.y));
      // 木目は縦に長い。遠くでは細い目を消して平均の色へ戻す。
      float fineG=(texture2D(grain,vec2(alongG*2.3,P.y*.13+.31)).r-.5)*(1.-smoothstep(.01,.06,wideG));
      float slowG=texture2D(grain,vec2(alongG*.41+.2,P.y*.031)).r-.5;
      vec2 southG=${plane(south)},westG=${plane(west)};
      bool atS=abs(southG.y)<.07&&southG.x>-.1&&southG.x<${f(south.l+.5)},atW=abs(westG.y)<.07&&westG.x>-.6&&westG.x<${f(west.l+.4)};
      if((atS||atW)&&P.y<3.405){
        float uG=(atS?southG.x:westG.x)/1.22,panelG=floor(uG),lineG=(fract(uG+.5)-.5)*1.22,rowG=P.y-1.43;
        base=vec3(.79,.735,.672)*(.965+.07*fract(sin(panelG*17.3+step(0.,rowG)*5.1+(atS?0.:41.))*4375.5))*(1.+.10*fineG+.07*slowG);
        float cutG=max((1.-smoothstep(.004,.005+wideG,abs(lineG)))*min(1.,.009/max(wideG,.001)),(1.-smoothstep(.005,.006+wideG,abs(rowG)))*min(1.,.011/max(wideG,.001)));
        base*=1.-.42*cutG;
      }else{
        float lumG=dot(base,vec3(.3,.5,.2)),warmG=base.r-base.b;
        // 板の端は、元の画像の隣の暗い余白がにじむ。明るさでなく色味の比で木と分ける。
        float woodG=smoothstep(.015,.105,warmG/max(lumG,.05))*(1.-smoothstep(.27,.33,warmG))*(1.-smoothstep(.13,.17,base.r-base.g))*smoothstep(.36,.42,lumG);
        float ringG=length(P.xz-vec2(167.30325,-229.7981));
        bool postG=ringG<8.7&&P.y<2.86;
        vec3 timberG=postG?vec3(.86,.600,.400):vec3(.835,.775,.705);
        DRUM_WALLS
        FAR_DRUMS
        if(ALL_HEIGHTSringG>10.4||P.y<2.86||P.y>3.7)base=mix(base,timberG*(1.+.24*fineG+.13*slowG),woodG);
      }
    }`
// 円い棟の中心、半径と、硝子の連窓の範囲[角度の始まり, 終わり, 下端, 上端]（近景の形から測った）。遠景の画像では窓と木の境がにじんで見分けられない。
const drums=[[160.9,-219.93,7.34,7.6,[38,50,3.4,6.2],[63,75,3.4,6.2],[252,350,3.7,7.2]],[153.31,-185.04,7.37,10.1,[104,116,7,9.8],[116,208,5.8,9.8]],
 [169.87,-193.92,8.89,7.9,[338,360,2.4,7.5],[0,18,2.4,7.5],[18,28,3.6,7.5],[28,38,4.7,7.5],[228,268,3.4,7.5]],[164.67,-181.31,7.43,8.9,[35,62,5.7,8.5],[62,126,4.5,8.5]],[155.98,-197.88,8.42,9.2]]
// 円い棟と天窓の外壁。実物は白っぽい木の板で、館名の周りにも染みは無い（リングの上の360度実写 RU-in26・RU-in27）。
// 元の写真は館名の裏と天窓に灰色、紫、黄色の染みがあり、色では木と見分けられないので、位置で決める。国旗の色の帯、窓枠、硝子は元の画像のまま。
// 茶色い板は前の棟の階段ぎわだけにある。
const wallsG=drums.map(([x,z,R,top,...w],i)=>`{
          vec2 wG=P.xz-vec2(${f(x)},${f(z)});float qG=length(wG),bG=mod(degrees(atan(wG.y,wG.x))+360.,360.);
          // 硝子の面は柱より奥にある。映り込みの明るい所を木と間違えない。
          bool glassG=qG<${f(R+.12)}&&(${w.map(([a,b,y,t])=>`bG>${f(a-1)}&&bG<${f(b+1)}&&P.y>${f(y-.05)}&&P.y<${f(t+.05)}`).join('||')||'false'});
          if(!glassG&&dot(wG/max(qG,.01),n.xz)>.6&&(abs(qG-${f(R)})<.42&&P.y<${f(top+.05)}||qG<4.1&&P.y>${f(top)})){
            woodG=max(woodG,smoothstep(.20,.32,lumG)*(P.y>${f(top)}?1.:1.-smoothstep(.17,.24,base.r-base.g)));
            timberG=vec3(.97,.885,.82);
            // 縦に積んだ細い板（幅約14cm）の色むら。離れると平均の色へ戻る。
            float lamG=floor(atan(wG.y,wG.x)*${f(R/.14)}),nearG=1.-smoothstep(.03,.10,wideG);
            timberG*=1.+nearG*(.085*(fract(sin(lamG*12.99+floor(P.y/2.7+fract(lamG*.37))*4.1)*4375.5)-.5)+.30*fineG)*vec3(.8,1.,1.3);
            ${i===2?`
            // 階段に沿って下がる、桟の間の茶色い板5枚（RU-in26 と元の立体の写真）。
            float panelD=bG>268.&&bG<277.||bG>278.5&&bG<287.?5.18:bG>288.5&&bG<297.||bG>298.5&&bG<307.?3.78:bG>308.5&&bG<317.?2.25:-9.;
            timberG=mix(timberG,vec3(.70,.625,.53),1.-smoothstep(panelD,panelD+max(wideG,.005),P.y));`:''}
          }
        }`).join('\n        ')
// 国旗の色の縦の帯[棟, 角度, 色]。
const stripes=[[0,349.1,'.80,.68,.10'],[0,1.6,'.80,.26,.23'],[0,13.4,'.10,.10,.105'],[2,338.3,'.80,.68,.10'],[2,347.9,'.80,.26,.23'],[2,358.2,'.10,.10,.105']]
const farDrums=drums.map(([x,z,R,top,...w],i)=>`{
          vec2 dG=P.xz-vec2(${f(x)},${f(z)});float rG=length(dG),aG=mod(degrees(atan(dG.y,dG.x))+360.,360.);
          if(rG>${f(R-.45)}&&rG<${f(R+(i===0?2.6:.45))}&&dot(dG/rG,n.xz)>.6&&P.y<${f(top)}){
            bool paneG=${w.map(([a,b,y,t])=>`aG>${f(a)}&&aG<${f(b)}&&P.y>${f(y)}&&P.y<${f(t)}`).join('||')||'false'};
            if(paneG${i===2?'||P.y<5.4&&aG>318.&&aG<337.5':''}){
              float barG=min(abs(fract(aG/6.15)-.5)*6.15*${f(R*Math.PI/180)},abs(fract(P.y/1.3)-.5)*1.3);
              ${i===0?'// レストランの奥の棟は、横の桟が無く、約1.4mごとに太い木の柱。\n              barG=(.5-abs(fract((aG-252.)/10.89)-.5))*10.89*.128;':''}
              base=mix(${i===0?'vec3(.62,.575,.52)':'vec3(.085,.092,.10)'},vec3(.155,.215,.275)*(.9+.35*smoothstep(2.4,9.8,P.y)),smoothstep(${i===0?'.10,.12':'.03,.05'}+wideG,barG));gloss=.2;woodG=0.;
            }else woodG=${i===2?'(aG>38.&&aG<86.&&P.y>4.8)?step(.34,lumG)*step(base.r-base.g,.12):1.':'1.'};
            ${stripes.filter(q=>q[0]===i).map(([,a,c])=>`if(abs(aG-${f(a)})<.85){base=vec3(${c});woodG=0.;}`).join('\n            ')}
          }
        }`).join('\n')
// 遠景のレストラン、段の壁、手すり壁。画像は色の境が2m近くにじむので、近景と同じ素材の割り付けで描く。
const farLow=`
        if(ringG>7.8&&ringG<10.7&&P.y<4.&&dot((P.xz-vec2(167.30325,-229.7981))/ringG,n.xz)>.5){
          float aR=mod(degrees(atan(P.z+229.7981,P.x-167.30325))+360.,360.);
          if(P.y>2.9||aR>90.&&aR<160.){woodG=1.;timberG=P.y>2.9&&P.y<3.45?vec3(.86,.62,.42):vec3(.835,.765,.69);}
          else{float postR=abs(fract(aR/8.9)-.5)*8.9*.0174533*8.2;woodG=1.-smoothstep(.09,.10+wideG,postR);timberG=vec3(.86,.60,.40);
            // 634 では硝子ごしに、明るい床と木の椅子、奥の壁が見える。近い形の店内の色の平均を、高さごとに置く。
            float roomR=texture2D(grain,vec2(aR*.021,P.y*.09)).r-.5,seatR=texture2D(grain,vec2(aR*.19,P.y*.31)).r;
            vec3 innerR=mix(vec3(.40,.335,.265),vec3(.31,.225,.155)*(.55+.9*seatR),smoothstep(.25,.35,P.y));
            innerR=mix(innerR,vec3(.27,.245,.215)*(1.+1.1*roomR),smoothstep(.95,1.15,P.y));innerR=mix(innerR,vec3(.15,.14,.13),smoothstep(2.1,2.3,P.y));
            base=mix(vec3(.05,.052,.055),innerR,smoothstep(.13,.14+wideG,postR)*smoothstep(.02,.03+wideG,abs(P.y-2.25)));gloss=.2;
            // 店内は軒の影に入らないので、近い形の店内の明るさになるまで足す（mended の最後の行）。
            roomG=base*smoothstep(.13,.14+wideG,postR);}
        }else if(P.x>164.&&P.z>-225.&&P.z<-166.&&P.y<5.&&woodG<.99&&base.r-base.g<.12&&base.r-base.b<.2){
          // 段の壁。上端は灰色の笠木。
          base=vec3(.70,.665,.61)*(1.+.08*slowG);woodG=0.;
        }`
const mended=(mat,far)=>{
 if(mat.fragmentShader.includes('southG'))return false
 if(mat.fragmentShader.split(read).length!==2){console.error('E11 色の行が見つからない');return false}
 mat.fragmentShader=mat.fragmentShader.replace(read,()=>skin.replace('DRUM_WALLS',()=>wallsG).replace('FAR_DRUMS',()=>far?farLow+farDrums:'').replace('ALL_HEIGHTS',far?'true||':''));
 if(far){
  if(mat.fragmentShader.split(last).length!==2)console.error('E11 最後の行が見つからない')
  const top='  vec3 view=normalize(cameraPosition-P);'
  if(mat.fragmentShader.split(top).length!==2)console.error('E11 始めの行が見つからない')
  mat.fragmentShader=mat.fragmentShader.replace(top,()=>'  vec3 roomG=vec3(0.);\n'+top).replace(last,()=>'result+=roomG*.5*(1.-after)*(1.-.6*dusk)*(1.-.5*rain);\n  '+last)
 }
 mat.needsUpdate=true
 return true
}
export function germanWood(meshes,light,scene){
 const done=new Map()
 for(const m of meshes){
  const old=m.material
  if(m.userData.group!==17||!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read))continue
  if(!scene){if(m.userData.label==='3-17-0')mended(old);continue}
  // 遠景は材質を他の館と共有しているので、この区画だけ別に作る。
  if(!done.has(old)){
   const mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,17)
   mat.fragmentShader=old.fragmentShader;mat.vertexShader=old.vertexShader;mat.side=old.side;mended(mat,true);done.set(old,mat)
  }
  m.material=done.get(old)
  // 遠景の西の壁は、近景より3〜6cm外に出ていて窓の硝子を隠す。南の壁と同じ引きへ合わせる。
  const p=m.geometry.attributes.position;let moved=0
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)-west.a[0],z=p.getZ(i)-west.a[1],u=x*west.d[0]+z*west.d[1],q=x*west.n[0]+z*west.n[1]
   if(q>.02&&q<.075&&u>-.5&&u<west.l+.5&&p.getY(i)<3.9){p.setX(i,p.getX(i)-west.n[0]*(q+.045));p.setZ(i,p.getZ(i)-west.n[1]*(q+.045));moved++}
  }
  if(moved)p.needsUpdate=true
 }
}
// 低い棟の窓14組と扉7か所。会場に1度だけ置き、近景、遠景、外形だけの近景のどれにも重なる。
export function germanOpenings(scene,light){
 const P=[],C=[],U=[]
 const at=(w,u,y,q)=>[w.a[0]+w.d[0]*u+w.n[0]*q,y,w.a[1]+w.d[1]*u+w.n[1]*q]
 const quad=(q,rgb,mode)=>{for(const k of [0,1,2,0,2,3]){P.push(...q[k]);C.push(...rgb);U.push(0,mode)}}
 const flat=(w,rgb,l,r,b,t,e,mode=finish.paint)=>quad([at(w,l,b,e),at(w,r,b,e),at(w,r,t,e),at(w,l,t,e)],rgb,mode)
 const box=(w,rgb,l,r,b,t,e,d=0)=>{
  flat(w,rgb,l,r,b,t,e)
  const a=(u,y,q)=>at(w,u,y,q),dark=rgb.map(c=>c*.85)
  quad([a(l,b,d),a(l,b,e),a(l,t,e),a(l,t,d)],dark,finish.paint);quad([a(r,b,e),a(r,b,d),a(r,t,d),a(r,t,e)],dark,finish.paint)
  quad([a(l,t,e),a(r,t,e),a(r,t,d),a(l,t,d)],rgb,finish.paint);quad([a(l,b,d),a(r,b,d),a(r,b,e),a(l,b,e)],dark,finish.paint)
 }
 const place=(w,x,z)=>(x-w.a[0])*w.d[0]+(z-w.a[1])*w.d[1]
 const FRAME=[.185,.195,.195],SASH=[.13,.138,.14],SEAL=[.045,.048,.05]
 const window=(w,l,r)=>{
  const b=1.2,t=2.7,k=.075,m=l+(r-l)*.41
  for(const [x0,x1,y0,y1]of [[l,r,b,b+k],[l,r,t-k,t],[l,l+k,b+k,t-k],[r-k,r,b+k,t-k]])box(w,FRAME,x0,x1,y0,y1,.055)
  // 引き違いの2枚。右の障子が手前、左が奥。
  flat(w,SEAL,l+k,r-k,b+k,t-k,.010)
  for(const [x0,x1,e]of [[l+k,m+.02,.026],[m-.02,r-k,.040]]){
   const s=.032
   for(const [a,c,y0,y1]of [[x0,x1,b+k,b+k+s],[x0,x1,t-k-s,t-k],[x0,x0+s,b+k,t-k],[x1-s,x1,b+k,t-k]])box(w,SASH,a,c,y0,y1,e,.010)
   flat(w,w===south?[.60,.62,.585]:[.53,.585,.62],x0+s,x1-s,b+k+s,t-k-s,e-.010,finish.film)
  }
  box(w,[.50,.50,.49],l-.03,r+.03,b-.028,b,.085)
 }
 const DOOR=[.385,.38,.40],STEEL=[.60,.61,.62]
 const door=(w,l,r,t,split,sky)=>{
  const k=.045
  box(w,[.30,.30,.315],l,l+k,0,sky||t,.05);box(w,[.30,.30,.315],r-k,r,0,sky||t,.05);box(w,[.30,.30,.315],l+k,r-k,(sky||t)-k,sky||t,.05)
  flat(w,SEAL,l+k,r-k,0,(sky||t)-k,.016)
  if(sky){box(w,[.30,.30,.315],l+k,r-k,t-.03,t+.03,.05);flat(w,[.53,.60,.65],l+k+.012,r-k-.012,t+.042,sky-k-.012,.024,finish.film)}
  const m=split?l+(r-l)*split:r-k,top=t-(sky?.03:k)-.006
  const leaves=split?[[l+k+.004,m-.003],[m+.003,r-k-.004]]:[[l+k+.004,r-k-.004]]
  for(const [a,b]of leaves)box(w,DOOR,a,b,.012,top,.034)
  // 主の扉の把手と座、丁番。
  const h=(split?m:r-k)-.075
  box(w,[.05,.05,.055],h-.03,h+.03,.90,1.16,.044,.034);box(w,STEEL,h-.135,h+.012,1.045,1.067,.088,.068);box(w,STEEL,h-.010,h+.012,1.045,1.067,.088,.044)
  for(const y of [.24,1.06,1.84]){box(w,STEEL,l+k-.008,l+k+.010,y,y+.10,.056,.034);if(split)box(w,STEEL,r-k-.010,r-k+.008,y,y+.10,.056,.034)}
  box(w,STEEL,l,r,0,.014,.075)
 }
 for(const [x,z,X,Z]of [[157.87,-166.06,159.34,-165.93],[145.49,-167.02,146.94,-166.91],[128.23,-168.38,129.72,-168.27],[140.6,-167.41,142.05,-167.29],[150.26,-166.64,151.74,-166.53],[152.7,-166.45,154.18,-166.34],[135.7,-167.8,137.2,-167.68],[132.56,-168.05,134.01,-167.93]])window(south,place(south,x,z),place(south,X,Z))
 for(const [X,z,x,Z]of [[135.84,-192.82,136.58,-191.54],[132.35,-186.73,133.06,-185.48],[129.6,-181.91,130.32,-180.64],[137.37,-195.5,138.12,-194.21],[125.94,-175.52,126.67,-174.26],[127.16,-177.62,127.86,-176.38]])window(west,place(west,x,z),place(west,X,Z))
 door(south,place(south,155.18,-166.26),place(south,156.81,-166.14),2.25,.48,2.78)
 door(south,place(south,123.96,-168.7),place(south,125.28,-168.6),2.25,0,2.85)
 for(const [X,z,x,Z,t,split,sky]of [[124.77,-173.77,125.67,-172.21,2.25,.52,2.85],[128.41,-179.92,129.19,-178.57,2.25,.52,2.85],[141.96,-203.09,142.46,-202.21,2.24,0,2.78],[149.03,-215.66,149.67,-214.54,2.12,.56,0]])door(west,place(west,x,z),place(west,X,Z),t,split,sky)
 // 東寄りの青みの灰色の両開き。縦に細い格子が2本入る。
 {
  const w=south,l=place(w,160.268,-165.854),r=place(w,162.154,-165.691),GREY=[.50,.56,.62],m=(l+r)/2
  flat(w,SEAL,l,r,0,2.64,.016)
  for(const [a,b,g]of [[l+.03,m-.003,l+.26*(r-l)],[m+.003,r-.03,l+.74*(r-l)]]){
   box(w,GREY,a,b,.012,2.61,.036)
   flat(w,[.17,.19,.21],g-.055,g+.055,.42,2.40,.0375);for(let y=.45;y<2.38;y+=.045)box(w,[.40,.45,.50],g-.05,g+.05,y,y+.018,.044,.0375)
   box(w,[.07,.075,.08],a<m-.1&&b<m?b-.13:a+.05,a<m-.1&&b<m?b-.05:a+.13,.88,1.16,.046,.036)
   for(const y of [.26,.9,1.56,2.2]){const e=b<m?a:b;box(w,STEEL,e-.012,e+.012,y,y+.12,.056,.03)}
  }
  box(w,GREY,l,r,2.61,2.655,.05);box(w,GREY,l,l+.03,0,2.61,.05);box(w,GREY,r-.03,r,0,2.61,.05);box(w,STEEL,l,r,0,.014,.075)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setIndex(Array.from({length:P.length/3},(_,i)=>i));g.computeVertexNormals()
 const m=new T.Mesh(g,metalMaterial(light));m.name='ドイツ館 低い棟の窓と扉';scene.add(m)
}
// 案内所（1-0）の離れて見る形。窓、腰壁、扉、赤と黄の柱の角度は近景の形から測った。
const booth=read+`
    if(mapped&&P.y<4.15&&abs(n.y)<.3&&distance(P.xz,vec2(190.41,-215.36))<4.){
      vec2 dB=P.xz-vec2(190.41,-215.36);float aB=mod(degrees(atan(dB.y,dB.x))+360.,360.),wB=max(fwidth(P.y),.002);
      vec3 wood=vec3(.86,.68,.50)*(1.+.2*(texture2D(grain,vec2(aB*.13,P.y*.13)).r-.5));
      if(P.y<3.2&&(aB>243.||aB<44.)){
        float post=abs(fract(aB/18.)-.5)*18.*.0174533*3.2;
        if(P.y>1.12)wood=mix(vec3(.86,.62,.42),mix(vec3(.055,.056,.06),vec3(.20,.195,.18),smoothstep(.11,.12+wB,post)*smoothstep(.0,.03+wB,min(P.y-1.16,3.14-P.y))),smoothstep(.07,.08+wB,post));
        if(P.y>1.05&&P.y<1.12)wood*=.6;
        if(abs(aB-348.)<2.1)wood=vec3(.80,.26,.23);
        if(abs(aB-291.)<2.1)wood=vec3(.80,.68,.10);
      }else if(P.y<2.3&&aB>44.&&aB<88.){
        float leaf=abs(fract((aB-44.)/22.)-.5);wood=vec3(.80,.80,.76)*(1.-.5*smoothstep(.48,.49,leaf));
      }
      base=wood;
    }`
export function germanBooth(meshes,light){
 const done=new Map()
 for(const m of meshes){
  const old=m.material
  if(m.userData.group!==1||!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||old.fragmentShader?.split(read).length!==2||old.fragmentShader.includes('vec2 dB='))continue
  if(!done.has(old)){
   const mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,1)
   mat.fragmentShader=old.fragmentShader.replace(read,()=>booth);mat.vertexShader=old.vertexShader;mat.side=old.side;done.set(old,mat)
  }
  m.material=done.get(old)
 }
 if(!done.size)console.error('E11 案内所の色の行が見つからない')
}
