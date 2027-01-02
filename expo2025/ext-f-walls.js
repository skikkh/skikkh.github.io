// ルーマニア館（70群、S21）とコモンズD・ハンガリー館（67群、S14・S16）の外壁の色。元の画像の暗い面が、日陰の青黒い板に沈んで見えていた。
// ルーマニア館: 協会の360度実写 876-0、859-2（日なたの東面は赤みのある茶色の横板）、867-0（日陰の北面は暗い焦げ茶）。黒い開口の奥、窓、旗と館名は変えない。
// コモンズD: 859-3、860-4、876-1（日なたの東面と南面は、わずかに赤みのある灰色のれんが状の板）。正面の黒い鋼板と看板は変えない。
// ハンガリー館: 859-4、860-0、862-0（塔の短冊は赤みのある淡い茶）。近くの短冊は元の形のまま、離れて見る形だけそろえる。
import {slateGLSL} from './ext-common-slate.js'
import {farFronts} from './ext-f-38-far.js'
import {farMarket} from './ext-f-84-far.js'
import {alignFarWalls,farPaint,lowerAngolaEave} from './ext-f-far.js'
const withSlate=f=>f.includes('slateWall(')&&!f.includes('vec3 slateWall(')?f.replace('void main(){',()=>slateGLSL+'void main(){'):f
const read='if(mapped)base=texture2D(tex,U).rgb;'
// 焼いた杉の横板。timber に板の色が入った状態で使う。
export const planks70=`      float near70=1.-smoothstep(12.,45.,dist);
      // 壁の向きは決まった3方向から選ぶ。面の傾きをそのまま使うと、画素ごとの誤差で節と継ぎ目が点々に崩れる。
      vec2 side70=vec2(.38661,.92224);
      if(abs(dot(n.xz,side70))>.75)side70=vec2(-.92224,.38661);
      if(abs(dot(n.xz,vec2(.1908,.9816)))>.992)side70=vec2(-.9816,.1908);else if(abs(dot(n.xz,vec2(-.9816,.1908)))>.992)side70=vec2(.1908,.9816);
      float line70=P.y/.105,aa70=max(fwidth(line70),.004);
      float grain70=texture2D(grain,vec2(dot(P.xz-vec2(-190.,75.),side70)*.11,P.y*2.3)).r;
      // 板の長さは約2.4〜3.6m。継ぎ目、板ごとの濃淡、節の短い黒い筋（886-0）。
      float along70=dot(P.xz-vec2(-190.,75.),side70),id70=floor(line70),shift70=fract(sin(id70*12.9898)*43758.5)*7.;
      float run70=(along70+shift70)/(2.4+1.2*fract(sin(id70*4.13)*915.3)),cut70=min(fract(run70),1.-fract(run70))*3.,board70=fract(sin(dot(vec2(id70,floor(run70)),vec2(12.99,78.23)))*4375.5);
      vec2 knotAt=vec2(along70/.34+board70*9.,line70),knotId=floor(knotAt);float knot70=fract(sin(dot(knotId,vec2(41.3,289.1)))*7531.3);
      vec2 knotIn=(fract(knotAt)-vec2(.3+.4*knot70,.3+.4*fract(knot70*7.)))*vec2(5.5,3.2);
      float knots=(1.-smoothstep(.12,.55,length(knotIn)))*step(.62,knot70)*(1.-smoothstep(5.,16.,dist));
      timber*=1.+near70*(.34*(grain70-.5)+.22*(board70-.5)-.26*(1.-smoothstep(.05,.05+aa70,min(fract(line70),1.-fract(line70))))-.40*(1.-smoothstep(.004,.004+max(fwidth(along70),.002),cut70)))-.55*knots;
      // 実写でも、下の約2.3mは一段暗い板になっている。
      timber*=1.-.19*(1.-smoothstep(2.93,2.95,P.y));
`
// コモンズの棟の細い割石柄の板。柄は共通部品 ext-common-slate.js（E06）。along67 に壁沿いの座標を入れる。
// 掛けている値は色の微調整: 実写の857（日なた 1:0.91:0.90、影 1:1.01:1.19）と856（日陰 1:1.06:1.24）の両方に近い所。元の値のままでは、3Dの日なたで茶色く寄る。
const slateBase='          base=slateWall(vec2(along67,P.y))*vec3(.981,1.013,1.019);\n'
// 資料が元の貼り画像だけの棟では、棟ごとの明るさに合わせて掛ける。
const slateTint=(r,g,b)=>`          base*=vec3(${r},${g},${b});\n`
// コモンズDの外壁の板。細かな石積み調の横長の小割、455mmごとの板の継ぎ目、上端の塗装の見切り。写真を使わずに面全体を描く。
const siding67=`        // 東、西、北、南の外壁の面。
        float faceE=max(step(.9,n.x)*step(abs(dot(P.xz,vec2(.9993,-.0385))+185.28),.2),step(.9,-n.x)*step(abs(dot(P.xz,vec2(-.9994,.0345))-232.63),.2));
        float faceN=step(.9,-n.z)*step(abs(dot(P.xz,vec2(-.0361,-.9993))-36.23),.2);
        // 南は庇より上と、戸の並びの外側だけ。
        float along67=abs(n.x)>.7?P.z:P.x;
        float faceS=step(.9,n.z)*step(abs(dot(P.xz,vec2(.035,.9994))-29.37),.2)*max(step(3.5,P.y),max(step(-192.6,P.x),step(P.x,-225.2)));
        float skin=max(max(faceE,faceN),faceS)*(1.-art67);
        if(skin>.5){
${slateBase}          // 屋根の縁の塗装の鋼板。下端に影の線、約3mごとの継ぎ目。
          float lip=P.y-(faceN>.5?7.02:7.27);
          if(faceS<.5&&lip>0.){float bay=along67/3.03,ab=max(fwidth(bay),.001);base=vec3(.316,.315,.329)*(1.-.35*(1.-smoothstep(.018,.03,lip)))*(1.-.35*(1.-smoothstep(.0025,.0025+ab,min(fract(bay),1.-fract(bay)))));}
        }
`
// 角波の鋼板。s0 に壁沿いの座標を入れる。山と谷、斜めの面の陰、約3mごとの重ね、離れると平均の明るさへ。
const ribs=(pitch,color)=>`        {float fold=fract(s0/${pitch}),wide=fwidth(s0)/${pitch},fade=1.-smoothstep(.035,.14,wide);
        float up=smoothstep(.38,.46+wide,fold)*(1.-smoothstep(.88-wide,.96,fold));
        float left=smoothstep(.34,.38,fold)*(1.-smoothstep(.42,.47,fold)),right=smoothstep(.86,.90,fold)*(1.-smoothstep(.94,.99,fold));
        base=${color}*(1.+.05*(texture2D(grain,vec2(s0*.13,P.y*.05)).r-.5)+.05*(sampleGrit.r-.5));
        base*=1.+fade*(.10*up-.05+.10*left-.26*right);
        float lap=P.y/4.2,al=max(fwidth(lap),.0005);base*=1.-.22*(1.-smoothstep(.0015,.0015+al,min(fract(lap),1.-fract(lap))))*min(1.,.006/al);
        gloss=.12;}
`
const tones={
70:read+`
    if(mapped&&abs(n.y)<.5){
      float wallTone=dot(base,vec3(.3,.5,.2)),wallCool=base.b-base.r;
      // 焼き色の横板。奥の黒い面と青いガラスは明るさと青みで外れる。
      // 元の画像は下の約3mがほとんど黒い。実写（886-0・1、867-0、876-0）では下まで同じ横板なので、外壁の面だけ色を戻す。
      vec2 at70=P.xz-vec2(-207.2,75.2);float u70=dot(at70,vec2(.38661,.92224)),d70=dot(at70,vec2(-.92224,.38661));
      float low70=max(1.-smoothstep(.09,.13,abs(u70+1.6)),max(1.-smoothstep(.09,.13,abs(d70+.7)),1.-smoothstep(.09,.13,abs(d70+29.7))))*(1.-smoothstep(3.2,4.0,P.y));
      // 北の入口の柱の小口は上まで、奥まった壁と柱の横の面は下まで同じ横板（874）。字の書かれた明るい所と、奥の硝子（d -21.1）は残す。
      float fin70=(1.-smoothstep(.09,.13,abs(u70+1.6)))*step(-16.6,d70)*step(d70,-3.8)*step(P.y,6.2);
      // 奥の壁の「展示」の下の帯は、立体の板に EXHIBITION がつぶれて写っていた。板を壁の色へ戻し、字は ext-l-west-posts.js が輪郭で置く。
      wallTone=mix(wallTone,.14,step(1.6,u70)*step(u70,3.)*step(-18.7,d70)*step(d70,-16.8)*step(2.55,P.y)*step(P.y,2.825));
      float nook70=step(-1.55,u70)*max(step(u70,.60-.2105*(d70+9.47))*step(-19.,d70)*step(d70,-3.9),step(u70,2.2)*step(abs(d70+1.58),.12))*(1.-smoothstep(.175,.205,wallTone))*(1.-smoothstep(3.6,4.6,P.y));
      // 南の壁（英国館の側）の下の約3m。戸4枚の所は残す（887）。
      float s70=dot(P.xz,vec2(-.92224,.38661)),door70=max(max(step(abs(s70-204.4),.5),step(abs(s70-208.05),.5)),max(step(abs(s70-209.6),.5),step(abs(s70-218.),.5)))*step(P.y,2.84);
      float south70=(1.-smoothstep(.09,.13,abs(u70-17.54)))*(1.-smoothstep(3.2,4.,P.y))*(1.-door70);
      low70=max(low70,max(south70,max(fin70,nook70)));
      wallTone=mix(wallTone,max(wallTone,.225),low70);
      float plank=smoothstep(.15,.19,wallTone)*(1.-smoothstep(.36,.46,wallTone))*(1.-smoothstep(.045,.085,wallCool));
      plank=max(plank,low70);
      // 上の方の灰色のにじみ（照明器具の影が元の画像に焼き付いた所）も同じ横板にする。白い館名は残す。
      float plane70=max(1.-smoothstep(.09,.13,abs(u70+1.6)),max(1.-smoothstep(.09,.13,abs(d70+.7)),1.-smoothstep(.09,.13,abs(d70+29.7))))*smoothstep(4.6,5.,P.y);
      float smear70=plane70*smoothstep(.13,.17,wallTone)*(1.-smoothstep(.50,.60,wallTone));
      plank=max(plank,smear70);wallTone=mix(wallTone,.225,smear70*smoothstep(.02,.05,wallCool));
      vec3 timber=mix(vec3(.360,.328,.325),vec3(.460,.420,.415),smoothstep(.15,.30,wallTone));
${planks70}      base=mix(base,timber*(.72+.28*wallTone/.23),plank);
    }`,
67:read+`
    // ハンガリー館の入口の庇（塗装の板）と、その上の屋上（つやの無い灰色の床。丘の側へ約4度下がる所まで）。色は元の画像の平均のまま。
    if(mapped&&P.x>-146.2&&P.x<-138.5&&P.z>-.95&&P.z<11.2){
      float eaves=step(4.46,P.y)*step(P.y,4.66)*step(P.x,-141.2)*step(5.4,P.z),deck=step(.99,n.y)*step(5.03,P.y)*step(P.y,5.53);
      if(eaves>.5){base=vec3(.251,.256,.270)*(1.+.05*(sampleGrit.r-.5));gloss=.12;}
      if(deck>.5){base=vec3(.320,.353,.373)*(1.+.16*(texture2D(grain,P.xz*.31).r-.5)+.14*(sampleGrit.r-.5));gloss=.03;}
    }
    if(mapped&&abs(n.y)<.5){
      float wallTone=dot(base,vec3(.3,.5,.2)),wallCool=base.b-base.r;
      if(P.x> -256.&&P.x< -168.&&P.z> -36.&&P.z<39.){
        // 南西の壁の絵。描き起こすかは利用者の判断を待つので、絵そのものは元のまま。
        // 元の画像は高さが約55cm高く、南へ寄っていた。協会の360度実写856と866で測った位置（Z 28.0〜36.4、高さ1.13〜3.15m）へ動かす。
        vec2 spot67=vec2((P.z-28.0)/8.4,(P.y-1.13)/2.02);
        float art67=step(.9,-n.x)*step(P.x,-231.)*step(0.,min(min(spot67.x,1.-spot67.x),min(spot67.y,1.-spot67.y)));
        if(art67>.5){vec2 was=vec2(28.75+7.92*spot67.x,1.67+2.*spot67.y);base=texture2D(tex,vec2(.09-.005427*(was.y+.025),.53+.002965*(37.491-was.x))).rgb;}
        float brick=mix(smoothstep(.20,.245,wallTone),1.,step(.6,abs(n.x)))*(1.-smoothstep(.44,.52,wallTone))*(1.-smoothstep(mix(.025,.13,step(.6,abs(n.x))),mix(.055,.19,step(.6,abs(n.x))),abs(wallCool)));
        base=mix(base,vec3(.575,.54,.535)*mix(.92,wallTone/.31,.38),brick*(1.-art67));
${siding67}
      }
      // ハンガリー館の低い棟。灰色の鋼板、60cmごとの継ぎ目に細い木の押さえ縁。
      {float w0=dot(P.xz,vec2(-.9999,-.0143))-153.29,n0=dot(P.xz,vec2(.0735,-.9973))-29.87;
       float isW=step(abs(w0),.15)*step(.97,-n.x)*step(P.z,29.5)*step(-39.6,P.z),isN=step(abs(n0),.15)*step(.97,-n.z)*step(-155.6,P.x)*step(P.x,-134.4);
       if(max(isW,isN)>.5){
        float s0=(isW>.5?P.z:P.x)+.12,e=min(fract(s0/.6),1.-fract(s0/.6))*.6,ga=max(fwidth(s0),.0008),id=fract(sin(floor(s0/.6)*12.9898)*43758.5);
        base=vec3(.470,.440,.452)*(1.+.05*(id-.5)+.10*(texture2D(grain,vec2(s0*.3,P.y*.06)).r-.5)+.05*(sampleGrit.r-.5));
        base*=1.-.30*(1.-smoothstep(.022,.024+ga,e))*min(1.,.02/ga);
        base=mix(base,vec3(.62,.40,.24),(1.-smoothstep(.011,.011+ga,e))*min(1.,.022/ga));
        base*=1.-.18*(1.-smoothstep(.0,.25,P.y));wallTone=0.;gloss=.09;
       }}
      // コモンズDの西の仮設の棟。白い組み立て壁。柱、窓、格子は ext-f-lounge.js の立体。
      {vec2 nU=vec2(.9994,-.0352),nV=vec2(.0352,.9994);float u0=dot(P.xz,nU),v0=dot(P.xz,nV);
       float uu=step(.97,abs(dot(n.xz,nU)))*max(step(abs(u0+237.53),.15),step(abs(u0+246.61),.15)),vv=step(.97,abs(dot(n.xz,nV)))*max(step(abs(v0+3.21),.15),step(abs(v0+18.63),.15));
       if(max(uu,vv)>.5&&P.y<3.74&&P.x> -248.&&P.x< -236.&&P.z> -12.&&P.z<8.){
        float s0=uu>.5?v0:u0,lap=(P.y-.36)/.9,al=max(fwidth(lap),.001);
        base=vec3(.66,.665,.665)*(1.+.05*(texture2D(grain,vec2(s0*.4,P.y*.12)).r-.5)+.04*(sampleGrit.r-.5));
        base*=1.-.16*(1.-smoothstep(.004,.004+al,min(fract(lap),1.-fract(lap))))*min(1.,.012/al);
        if(P.y<.30)base=vec3(.20,.205,.21);wallTone=0.;gloss=.08;
       }}
      // オマーン館の赤い塗装の壁。写り込みで黒ずんでいた所も同じ赤にそろえる。861-4、862-3。
      if(P.x> -168.&&P.x< -153.&&P.z> -43.&&P.z<27.&&base.r>1.6*base.g&&base.r>1.35*base.b){
        float s0=abs(n.x)>.7?P.z:P.x,ga=max(fwidth(s0),.0008),e=min(fract(s0/2.4),1.-fract(s0/2.4))*2.4;
        base=vec3(.66,.068,.088)*(1.+.07*(texture2D(grain,vec2(s0*.09,P.y*.11)).r-.5)+.06*(sampleGrit.r-.5));
        base*=1.-.28*(1.-smoothstep(.006,.006+ga,e))*min(1.,.012/ga);base*=1.-.16*(1.-smoothstep(.0,.4,P.y));gloss=.11;wallTone=0.;
      }
      if(P.x> -147.&&P.x< -131.&&P.z> -15.&&P.z<25.){
        float strip67=smoothstep(.20,.28,wallTone)*(1.-smoothstep(.07,.11,wallCool));
        vec2 side67=normalize(vec2(-n.z,n.x)+vec2(1e-5));
        // 段の高さと色の割合は、近くの短冊（hungary-posts.js）と同じ。
        vec2 slip=vec2(dot(P.xz-vec2(-139.,5.),side67)/.17,P.y/.345);slip.x+=.37*mod(floor(slip.y),3.);
        float pick67=fract(sin(dot(floor(slip),vec2(12.99,78.23)))*4375.5),pix67=max(fwidth(slip.x),fwidth(slip.y));
        if(P.y<6.)strip67=1.;
        vec3 ash67=pick67<.3?vec3(.86,.77,.71):pick67<.62?vec3(.733,.588,.50):pick67<.85?vec3(.505,.375,.325):vec3(.30,.215,.19);
        ash67=mix(ash67,vec3(.66,.535,.475),.42);
        ash67*=1.-.3*smoothstep(.86,.98,fract(slip.y));
        // 短冊の下は、柱の奥に入口がある暗い吹き放し（860-0）。遠くでは暗い面と木の壁の縦の帯で表す。
        vec3 mean67=vec3(.66,.535,.475);
        base=mix(base,P.y>4.85?mix(ash67,mean67*(.55+1.2*wallTone),smoothstep(.45,1.4,pix67)):mix(vec3(.105,.092,.088),vec3(.33,.235,.19),smoothstep(.62,.70,fract(dot(P.xz-vec2(-139.,5.),side67)/2.6))*(1.-smoothstep(.80,.86,fract(dot(P.xz-vec2(-139.,5.),side67)/2.6)))*step(P.y,4.4)),strip67);
      }
    }`,
// コモンズE（66-1）の外壁。つや消しの黒に近い灰色の鋼板、約1.82mごとの継ぎ目。862-3、861-4。
66:read+`
    {
      float wallCool=0.;
      vec2 axis66=vec2(.9908,.1352);float d66=dot(P.xz,axis66),s66=-axis66.y*P.x+axis66.x*P.z;
      float side66=step(.9,abs(dot(n.xz,axis66)))*max(step(abs(d66+127.70),.2),step(abs(d66+111.28),.2)+step(abs(d66+111.45),.12));
      side66=min(side66,1.)*step(s66,40.9);
      float end66=step(.9,abs(dot(n.xz,vec2(-axis66.y,axis66.x))))*step(-128.6,d66)*step(d66,-110.4)*max(max(step(abs(s66-2.76),.2),step(min(abs(s66+.77),abs(s66+19.0)),.22)*step(s66,0.)),max(step(abs(s66-40.69),.2)*step(4.1,P.y),0.));
      // 北の端（低い棟の妻）は s66 が -19.4 付近。
      if(mapped&&P.x<-100.&&max(side66,end66)>.5){
        float run=side66>.5?(s66-2.80)/1.818:(d66+127.65)/1.82;
        float aa=max(fwidth(run),.0008),edge=min(fract(run),1.-fract(run))*1.82,id=floor(run);
        float far=min(1.,.02/(aa*1.82));
        float each=fract(sin(id*12.9898+7.)*43758.5)-.5;
        float roll=texture2D(grain,vec2(run*.23,P.y*.05)).r-.5,dust=texture2D(grain,vec2(run*2.1,P.y*.9)).r-.5;
        base=vec3(.262,.262,.272)*(1.+.07*each+.12*roll+.06*dust);
        // 継ぎ目は幅6cmの押さえ縁。両脇に細い影、右の縁に光。
        base*=1.-far*.52*(1.-smoothstep(.034,.040+aa*1.82,edge))*smoothstep(.024-aa,.024,edge)+far*.10*(1.-smoothstep(.02,.024+aa,edge));
        // 下端の水切りと土ぼこり。
        base=mix(base,vec3(.40,.385,.37),.20*(1.-smoothstep(.05,.55,P.y))*(.6+dust));
        float lap=P.y/2.45,al=max(fwidth(lap),.001);base*=1.-.18*(1.-smoothstep(.002,.002+al,min(fract(lap),1.-fract(lap))))*min(1.,.01/al);
        gloss=.12;
      }
    }`,
// イタリア館（40-1）の外壁。割り付け、丸い穴、窓の位置は元の壁の画像で読んだ値（近くの実写は無い）。木の大判の板は2.4mごと、穴は板の中心から左右47.5cm。
40:read+`
    if(mapped&&P.x> -289.&&P.x< -205.&&P.z> -81.&&P.z< -37.&&abs(n.y)<.5){
      float wallCool=0.;
      vec2 A40=vec2(.9586,.2847);float a40=dot(P.xz,A40),b40=dot(P.xz,vec2(-A40.y,A40.x));
      float isS=step(abs(b40-30.19),.15)*step(.95,abs(dot(n.xz,vec2(-A40.y,A40.x)))),isN=step(abs(b40-3.10),.15)*step(.95,abs(dot(n.xz,vec2(-A40.y,A40.x)))),isN3=step(abs(b40-5.38),.15)*step(9.,P.y)*step(.95,abs(dot(n.xz,vec2(-A40.y,A40.x))));
      float isE=step(abs(a40+215.54),.15)*step(.95,abs(dot(n.xz,A40))),isW=step(abs(a40+274.73),.15)*step(.95,abs(dot(n.xz,A40))),isN2=step(abs(b40-29.60),.15)*step(a40,-274.)*step(.95,abs(dot(n.xz,vec2(-A40.y,A40.x))));
      float isS2=step(.99,abs(n.z))*step(abs(dot(P.xz,vec2(-.0096,1.))+35.96),.15);
      float metal=isS*step(a40,-269.68);
      float board=max(isW,isN2);
      float wood=max(max(max(isS*(1.-metal),isN),max(isN3,isS2)),isE);
      // 東の外階段は形の根拠が見つかるまで元のまま。
      wood*=1.-isE*step(13.9,b40)*step(b40,20.4)*step(P.y,7.4);
      float u40=isE>.5?b40:isS2>.5?-P.x:-a40,w40=0.;
      if(wood>.5){
        float pitch=isS2>.5?2.5:2.4,mid=isS2>.5?215.25:isE>.5?3.2:237.35;
        float cell=(u40-mid)/pitch+.5,k=floor(cell),off=(fract(cell)-.5)*pitch;
        float plank=u40/.148,pid=floor(plank),pa=max(fwidth(plank),.002),pt=fract(sin(pid*12.9898)*43758.5);
        float near=1.-smoothstep(.3,1.,pa);
        float fibre=texture2D(grain,vec2(u40*2.6+pt*3.,P.y*.13+pt)).r-.5,cloud=texture2D(grain,vec2(u40*.31,P.y*.06)).r-.5,fine=texture2D(grain,vec2(u40*9.,P.y*.42)).r-.5;
        // 節。板ごとに約0.7mおき、縦長のにじみ。
        vec2 kn=vec2((fract(plank)-.5-.3*(pt-.5))*.148,(fract(P.y/.71+pt*7.)-.5)*.71);float knot=(1.-smoothstep(.006,.015,length(kn*vec2(1.,.55))))*step(.45,fract(pt*31.+floor(P.y/.71+pt*7.)*.377));
        vec3 col=isE>.5?vec3(.760,.612,.460):vec3(.825,.672,.500);
        col*=1.+near*.13*(pt-.5)+.34*fibre*(1.-smoothstep(10.,40.,dist))+.16*cloud+.12*fine*(1.-smoothstep(4.,14.,dist));
        col=mix(col,vec3(.50,.32,.19),knot*.6*(1.-smoothstep(10.,24.,dist)));
        col*=1.-near*.10*(1.-smoothstep(.02,.03+pa,min(fract(plank),1.-fract(plank))));
        // 板どうしの目地。中央に細い押さえ縁、両脇に溝。
        float gap=pitch*.5-abs(off),ga=max(fwidth(u40),.0008);
        float groove=(1.-smoothstep(.055,.055+ga,gap))*(isE>.5?.0:1.);
        col=mix(col,mix(vec3(.20,.135,.085),vec3(.47,.335,.215),1.-smoothstep(.016,.016+ga,gap)),groove);
        // 丸い穴。縁に影、底は暗い灰色。
        float show=0.,yy=P.y;int ik=int(k+20.5)-20;
        float ex=abs(abs(off)-.475);
        if(isE>.5){ex=min(min(abs(abs(b40-4.4)-.45),abs(abs(b40-10.55)-.46)+(yy<9.?9.:0.)),abs(abs(b40-15.35)-.48)+(yy<9.?9.:0.));}
        float ry=yy<4.?abs(yy-2.65):yy<9.?abs(fract((yy-5.65)/.598+.5)-.5)*.598+(yy>7.75||yy<5.35?9.:0.):abs(fract((yy-10.76)/.60+.5)-.5)*.60+(yy>12.86||yy<10.46?9.:0.);
        if(yy<4.){
          if(isS>.5)show=(ik==1||ik==2||(ik>=7&&ik<=12))?1.:0.;
          else if(isN>.5)show=(ik==-6||ik==-4||ik==-2||ik==1||ik==2||(ik>=4&&ik<=12))?1.:0.;
          else if(isS2>.5)show=mod(k,2.)<.5?1.:0.;
        }else show=isS2>.5?(mod(k,2.)<.5?1.:0.):1.;
        float hole=length(vec2(ex,ry)),ha=max(fwidth(P.y),.001);
        col=mix(col,vec3(.13,.13,.145)*(1.-.35*smoothstep(.03,.13,hole)),show*(1.-smoothstep(.132,.132+ha,hole)));
        col*=1.-.16*show*smoothstep(.132,.135,hole)*(1.-smoothstep(.135,.165+ha,hole));
        col*=1.-.14*(1.-smoothstep(.0,.35,P.y));
        base=col;
      }
      if(metal>.5){
        float s0=-a40,ga=max(fwidth(s0),.0008),e=min(min(min(abs(s0-284.),abs(s0-280.9)),min(abs(s0-278.1),abs(s0-275.7))),min(abs(s0-273.5),min(abs(s0-271.7),abs(s0-269.75))));
        base=vec3(.345,.34,.335)*(1.+.10*(texture2D(grain,vec2(s0*.17,P.y*.05)).r-.5)+.07*(sampleGrit.g-.5));
        base=mix(base,vec3(.45,.43,.40),.8*(1.-smoothstep(.045,.045+ga,e)));base*=1.-.6*smoothstep(.040,.050,e)*(1.-smoothstep(.055,.060+ga,e))*min(1.,.012/ga);gloss=.09;
      }
      if(board>.5){
        float s0=isW>.5?b40:a40;vec2 q=vec2(s0/.91,P.y/1.82);q.x+=.0;vec2 qa=max(fwidth(q),vec2(.0008));vec2 e=min(fract(q),1.-fract(q))*vec2(.91,1.82);float id=fract(sin(dot(floor(q),vec2(12.99,78.23)))*4375.5);
        base=vec3(.40,.398,.385)*(1.+.05*(id-.5)+.10*(texture2D(grain,vec2(s0*.13,P.y*.07)).r-.5)+.08*(sampleGrit.r-.5));
        base*=1.-.35*max((1.-smoothstep(.004,.004+qa.x*.91,e.x))*min(1.,.008/(qa.x*.91)),(1.-smoothstep(.004,.004+qa.y*1.82,e.y))*min(1.,.008/(qa.y*1.82)));
      }
    }`,
// アンゴラ館（88-16）の外壁。黒い折り目つきの鋼板、約2.95mごとの柱の押さえ縁。900の元画像。
88:read+`
    if(mapped&&P.x> -152.&&P.x< -105.&&P.z>98.&&P.z<140.&&abs(n.y)<.5){
      float wallCool=0.;
      vec2 A88=vec2(.9587,.2843);float a88=dot(P.xz,A88),b88=dot(P.xz,vec2(-A88.y,A88.x));
      float isS=step(abs(b88-160.58),.2)*step(.95,abs(dot(n.xz,vec2(-A88.y,A88.x)))),isN=step(abs(b88-145.92),.2)*step(.95,abs(dot(n.xz,vec2(-A88.y,A88.x))));
      float isW=step(abs(a88+109.8),.2)*step(.95,abs(dot(n.xz,A88))),isE=step(abs(a88+68.18),.2)*step(.95,abs(dot(n.xz,A88)));
      // 正面に斜めに張った布。900の2方向を正面に直して柄の寸法を測り、色は898と900の両方で合わせた。文字と紋の位置だけは元の画像から取る。
      if(abs(n.y)>.3&&b88>162.5&&b88<166.5&&P.y<7.35){
        float s88=-a88,v88=(7.31-P.y)/.925,aw=max(max(fwidth(s88),fwidth(v88)),.001);
        float ink=smoothstep(.12,.25,base.r-base.g),dark=0.;vec3 cloth;
        bool grey=s88>88.55&&s88<92.7,red=(s88>86.&&s88<88.3)||(s88>93.4&&s88<95.6);
        if(grey){cloth=vec3(.216,.245,.252);ink=0.;}
        else if(red){
          float mid=s88<90.?87.:94.43,t=mod(v88-(s88<90.?3.03:4.21)+1.51,3.02)-1.51,h=abs(t)+.62*abs(s88-mid);
          float k=(h-.53)/.196,e=abs(k-floor(k+.5))*.196;
          float line=(1.-smoothstep(.026,.026+aw,e))*step(-.5,k)*step(k,5.5);
          cloth=mix(vec3(.60,.115,.20),vec3(.70,.64,.68),line*min(1.,.06/aw));ink=0.;
        }else if(s88>80.4){
          bool wide=s88<85.;float t=mod(v88-(wide?2.46:1.93)+1.19,2.38)-1.19,u=abs(mod(s88-(wide?82.29:s88<100.?97.9:101.7)+.75,1.5)-.75);
          float k=(abs(t)+.55*u-.41)/.156,e=abs(k-floor(k+.5))*.156;
          float line=(1.-smoothstep(.012,.012+aw,e))*step(-.5,k)*step(k,5.5);
          cloth=mix(vec3(.702,.685,.668),vec3(.179,.2,.238),line*min(1.,.026/aw)*.9);
        }else{
          vec2 q=vec2(s88/.77,v88/.655);q.x+=.5*mod(floor(q.y),2.);vec2 w88=abs(fract(q)-.5)*vec2(.77,.655);
          float gem=1.-smoothstep(.30,.36,w88.x+1.55*w88.y);
          cloth=mix(vec3(.575,.565,.558),vec3(.68,.665,.65),gem*(1.-smoothstep(.1,.4,aw)));
          dark=(1.-smoothstep(.52,.72,dot(base,vec3(.333))))*(1.-ink)*step(4.45,v88)*step(v88,5.7)*step(73.1,s88)*step(s88,77.8); // 濃い字は館名の片仮名だけ。元の画像の縞は拾わない。
        }
        // 布の織り目と、縦の継ぎ目。
        cloth*=1.+.06*(sampleGrit.r-.5)+.05*(texture2D(grain,vec2(s88*.4,v88*.11)).r-.5);
        base=mix(mix(cloth,vec3(.60,.115,.20),ink),vec3(.085,.105,.15),dark);gloss=.05;
      }
      // 西の壁の館名と紋は担当Lが描き替えるまで元のまま。
      float mark=isW*step(146.3,b88)*step(b88,148.9)*step(3.0,P.y)*step(P.y,6.9);
      // 北に続く低い棟（柱の間は同じ約2.95m）。
      vec2 nA=vec2(.9583,.2859),nB=vec2(.2859,-.9583);
      float isL=step(.95,abs(dot(n.xz,nA)))*max(step(abs(dot(P.xz,nA)+71.52),.2),step(abs(dot(P.xz,nA)+104.14),.2)),isM=step(.95,abs(dot(n.xz,nB)))*max(step(abs(dot(P.xz,nB)+133.29),.2),step(abs(dot(P.xz,nB)+142.51),.2));
      float markM=isM*step(abs(dot(P.xz,nB)+133.29),.2)*step(-76.95,dot(P.xz,nA))*step(1.95,P.y)*step(P.y,4.35);
      // 残すのは紋と館名の画素（赤い所と明るい所）だけ。まわりの板は鋼板に描き替える。
      mark*=smoothstep(.05,.10,max(base.r-base.g,dot(base,vec3(.333))-.24));
      // 低い棟の館名は輪郭で描いた濃い赤と白だけを残す。弱いしきい値だと、灰色の地の三角と印のまわりの赤いにじみまで写真が残る（U16）。
      mark=max(mark,markM*smoothstep(.26,.36,max(base.r-base.g,dot(base,vec3(.333))-.24)));
      if(max(max(max(isS,isN),max(isW,isE)),max(isL,isM))>.5&&mark<.99){vec3 print88=base;
        float s0=isM>.5?dot(P.xz,nA)+71.45:isL>.5?-dot(P.xz,nB)-133.4:max(isS,isN)>.5?a88+68.2:b88-148.62,bay=s0/2.955,ga=max(fwidth(s0),.0008),e=min(fract(bay),1.-fract(bay))*2.955,id=fract(sin(floor(bay)*12.9898)*43758.5);
        // 折り目は約20cmごと。溝の片側に光、片側に影。
        float fold=fract(s0/.2),fade=1.-smoothstep(.02,.09,ga);
        float dent=smoothstep(.0,.08,fold)*(1.-smoothstep(.16,.24,fold));
        base=vec3(.172,.172,.182)*(1.+.08*(id-.5)+.10*(texture2D(grain,vec2(s0*.2,P.y*.06)).r-.5)+.07*(sampleGrit.r-.5));
        base*=1.-fade*.42*dent+fade*.22*smoothstep(.24,.28,fold)*(1.-smoothstep(.28,.34,fold));
        float cap=1.-smoothstep(.055,.055+ga,e);base=mix(base,vec3(.15,.15,.16)*(1.+.25*(1.-smoothstep(.03,.05,e))),cap);
        base*=1.-.45*smoothstep(.055,.06,e)*(1.-smoothstep(.065,.075+ga,e))*min(1.,.015/ga);
        base=mix(base,vec3(.34,.325,.31),.16*(1.-smoothstep(.0,.45,P.y)));gloss=.10;base=mix(base,print88,mark);
      }
    }
    // いのち動的平衡館の西と北の低い壁（88-7）。機器の写真が貼られていた面を、濃い灰色の板の壁へ。機器は立体で別に置く。
    if(mapped&&P.x> -104.5&&P.x< -86.&&P.z>107.4&&P.z<120.4&&abs(n.y)<.5){
      float isW=step(.97,-n.x)*step(abs(dot(P.xz,vec2(-1.,.0068))-104.),.2),isN=step(.97,-n.z)*step(abs(dot(P.xz,vec2(-.0068,-1.))+107.72),.2);
      if(max(isW,isN)>.5){
        float wallCool=0.,s0=isW>.5?P.z:P.x;
        if(P.y>3.86){
`+ribs('.12','vec3(.355,.365,.376)')+`        }else{
          vec2 q=vec2(s0/.91,P.y/1.94),qa=max(fwidth(q)*vec2(.91,1.94),vec2(.0008)),e=min(fract(q),1.-fract(q))*vec2(.91,1.94);float id=fract(sin(dot(floor(q),vec2(12.99,78.23)))*4375.5);
          base=vec3(.295,.302,.317)*(1.+.05*(id-.5)+.12*(texture2D(grain,vec2(s0*.13,P.y*.09)).r-.5)+.07*(sampleGrit.r-.5));
          vec2 cut=(1.-smoothstep(vec2(.004),vec2(.004)+qa,e))*min(vec2(1.),vec2(.01)/qa);base*=1.-.32*max(cut.x,cut.y);
        }
      }
    }
    // 水辺の東の四角い棟（88-9）。コモンズと同じ細かな石積み調の板。西の絵と自販機の所は担当の描き替えまで元のまま。
    if(mapped&&P.x> -107.&&P.x< -92.&&P.z>155.&&P.z<170.&&abs(n.y)<.5&&P.y<5.63){
      vec2 nC=vec2(.0775,-.9970),nD=vec2(.9970,.0775);
      float c0=dot(P.xz,nC),d0=dot(P.xz,nD),ns=step(.97,abs(dot(n.xz,nC)))*max(step(abs(c0+164.95),.2),step(abs(c0+174.39),.2)),ew=step(.97,abs(dot(n.xz,nD)))*max(step(abs(d0+82.25),.2),step(abs(d0+91.74),.2));
      float art=step(abs(d0+91.74),.2)*step(-172.3,c0);
      if(max(ns,ew)*(1.-art)>.5){
        float wallCool=0.,along67=ns>.5?P.x:P.z;
`+slateBase+slateTint("1.183","1.204","1.243")+`
      }
    }`,
// ブルガリア館（77-0）の南北と東の外壁。灰色の断熱板を1.79mごとの縦の押さえ縁で留めた壁。割り付けは元の壁の画像で読んだ値（近くの実写は無い）。
77:read+`
    if(mapped&&abs(n.y)<.5&&P.x> -289.&&P.x< -263.&&P.z>3.&&P.z<26.){
      float wallCool=0.;
      vec2 A77=vec2(.9971,-.0756),B77=vec2(.0756,.9971);
      float a77=dot(P.xz,A77),b77=dot(P.xz,B77);
      float isN=step(.95,-dot(n.xz,B77))*step(abs(b77+13.77),.1),isS=step(.95,dot(n.xz,B77))*step(abs(b77-.74),.1),isE=step(.95,dot(n.xz,A77))*step(abs(a77+265.32),.1);
      if(max(isN,max(isS,isE))>.5){
        float u77=isE>.5?b77:a77;
        float bay=isE>.5?(u77+13.74)/1.797:(u77+286.78)/1.79,aa=max(fwidth(bay),.0006)*1.79;
        float f=abs(fract(bay+.5)-.5)*1.79;
        base=vec3(.615,.618,.619)*(1.+.035*(texture2D(grain,vec2(floor(bay+100.)*.137,.4)).r-.5)+.05*(texture2D(grain,vec2(u77*.21,P.y*.07)).r-.5));
        // 縦の押さえ縁。幅約8cm、両脇に細い影。
        float strip=1.-smoothstep(.040,.041+aa,f),rim=(1.-smoothstep(.004,.005+aa,abs(f-.046)));
        base=mix(base,base*.90,strip*min(1.,.08/aa));base*=1.-.38*rim*min(1.,.010/aa);
        // 高さ3.67mの水切り。東は北寄りの3枚分だけ。
        float cut=P.y-3.67,ay=max(fwidth(P.y),.0008),run=isE>.5?step(-11.92,u77)*step(u77,-6.48):1.;
        base*=1.-run*.42*(1.-smoothstep(.022,.024+ay,abs(cut)))*min(1.,.045/ay);
        // 足元のコンクリートの立ち上がり。
        base=mix(base,vec3(.47,.47,.475)*(1.+.12*(sampleGrit.r-.5)),1.-smoothstep(.165,.166+ay,P.y));
        base*=1.-.35*(1.-smoothstep(.006,.007+ay,abs(P.y-.175)))*min(1.,.012/ay);
        gloss=.08;
      }
    }`,
// バルト館（38-0）の外壁。コモンズと同じ細かな石積み調の板。近くの実写は無く、窓と戸の位置は元の壁の画像で読んだ値。
38:read+`
    if(mapped&&P.x> -262.&&P.x< -160.&&P.z> -116.&&P.z< -55.&&abs(n.y)<.5){
      float wallCool=0.;
      vec2 A38=vec2(.9586,.2846);float a38=dot(P.xz,A38),b38=dot(P.xz,vec2(-A38.y,A38.x));
      float ns=step(.95,abs(dot(n.xz,vec2(-A38.y,A38.x)))),ew=step(.95,abs(dot(n.xz,A38)));
      float inside=step(-259.2,a38)*step(a38,-186.2);
      float isS=step(abs(b38+12.12),.2)*ns*inside,isN=max(step(abs(b38+38.10),.2),step(abs(b38+39.72),.2))*step(3.42,P.y)*ns*inside,isE=step(abs(a38+186.40),.2)*ew,isW=step(abs(a38+258.99),.2)*ew;
      if(max(max(isS,isN),max(isE,isW))>.5){
        float along67=ns>.5?a38:b38;
`+slateBase+slateTint(".948",".974","1.036")+`          if(ew>.5)base*=vec3(1.42,1.36,1.24);
          float lip=P.y-7.12,bay=along67/3.03,ab=max(fwidth(bay),.001);
          if(lip>0.)base=vec3(.40,.405,.42)*(1.-.35*(1.-smoothstep(.018,.03,lip)))*(1.-.35*(1.-smoothstep(.0025,.0025+ab,min(fract(bay),1.-fract(bay)))));
      }
    }`,
// 英国館（71-0）の、白い穴あきの箱が付かない裏の壁と、箱の奥の白い壁、1階の硝子。885、888の元画像。
71:read+`
    if(mapped&&abs(n.y)<.5&&P.x> -200.&&P.x< -140.&&P.z>70.&&P.z<130.){
      float wallCool=0.;
      vec2 A71=vec2(.9587,.2845),C71=vec2(.8791,-.4767);
      float a71=dot(P.xz,A71),b71=dot(P.xz,vec2(-A71.y,A71.x)),c71=dot(P.xz,C71),d71=dot(P.xz,vec2(.4767,.8791));
      float ns=step(.95,abs(dot(n.xz,vec2(-A71.y,A71.x)))),ew=step(.95,abs(dot(n.xz,A71)));
      float isS=step(abs(b71-155.01),.2)*ns,isN=step(abs(b71-134.21),.2)*ns,isE=step(abs(a71+113.50),.2)*ew,isW=step(abs(d71+10.64),.2)*step(.95,abs(dot(n.xz,vec2(.4767,.8791)))),isNE=step(abs(c71+193.37),.2)*step(.95,abs(dot(n.xz,C71)));
      float low=isS*step(P.y,3.12)*step(a71,-113.9)*step(-123.7,a71);
      float plain=max(max(max(isS*step(3.14,P.y),isN),max(isE,isW)),isNE);
      // 北東の壁（isNE）の元の絵には、手前の箱、羽板の囲い、三角の標識が写り込んでいた。壁だけを描き、箱は立体にした。
      if(plain>.5){
        float s0=isW>.5?c71+193.4:isNE>.5?d71+10.6:ns>.5?a71+113.5:b71-134.2;float wide=isW>.5?5.46:1.0,tall=isW>.5?1.27:3.4;
        vec2 q=vec2(s0/wide,P.y/tall),size=vec2(wide,tall),qa=max(fwidth(q)*size,vec2(.0008)),e=min(fract(q),1.-fract(q))*size;float id=fract(sin(dot(floor(q),vec2(12.99,78.23)))*4375.5);
        float soft=texture2D(grain,vec2(s0*.11,P.y*.07)).r-.5;
        base=(isW>.5?vec3(.412,.435,.475):isN>.5?vec3(.620,.635,.651):isNE>.5?vec3(.758,.760,.762):vec3(.843,.838,.831))*(1.+.03*(id-.5)+.06*soft+.04*(sampleGrit.r-.5));
        vec2 cut=(1.-smoothstep(vec2(.006),vec2(.006)+qa,e))*min(vec2(1.),vec2(.012)/qa);
        base*=1.-.30*max(cut.x,cut.y*(isW>.5?.55:1.));
        // 雨だれは継ぎ目の下に薄く。
        base*=1.-.05*smoothstep(.3,.0,e.x)*(.5+soft)*(1.-smoothstep(.0,3.,P.y-1.));gloss=.07;
      }
      if(low>.5){
        float s0=a71+123.6,pane=s0/1.21,pa=max(fwidth(s0),.0008),e=min(fract(pane),1.-fract(pane))*1.21,h=min(abs(P.y-2.45),min(abs(P.y-.14),abs(P.y-3.08)));
        base=mix(vec3(.085,.095,.11),vec3(.158,.16,.16),max(1.-smoothstep(.026,.026+pa,e),1.-smoothstep(.03,.03+pa,h)));gloss=.55;
      }
    }`,
// シンガポール館（76-0）の球の後ろの棟。白に近い銀色の角波の鋼板、山は約20cmごと。割り付けは元の壁の画像で読んだ値。
76:read+`
    if(mapped&&abs(n.y)<.5&&P.x> -291.&&P.x< -254.&&P.z> -46.&&P.z<9.){
      float wallCool=0.;
      vec2 nN=vec2(.0715,-.9974),nS=vec2(.1272,.9919),nE=vec2(.9997,-.0226);
      float isN=step(abs(dot(P.xz,nN)+5.06),.2)*step(.97,abs(dot(n.xz,nN))),isS=step(abs(dot(P.xz,nS)+31.41),.2)*step(.97,abs(dot(n.xz,nS)))*step(-270.3,P.x),isE=step(abs(dot(P.xz,nE)+256.07),.2)*step(.97,abs(dot(n.xz,nE)));
      // 南西の斜めの壁。前にある白い外階段の手すりと段は、明るさで外す。
      vec2 nK=vec2(-.6906,.7232);
      float isK=step(abs(dot(P.xz,nK)-190.33),.12)*step(.97,abs(dot(n.xz,nK)))*(1.-smoothstep(.90,.92,dot(base,vec3(.333))));
      if(max(max(isN,isK),max(isS,isE))>.5){
        float s0=isK>.5?dot(P.xz,vec2(.7232,.6906)):isE>.5?P.z:P.x;
`+ribs('.2','vec3(.70,.708,.722)')+`        if(P.y>11.72)base=vec3(.60,.61,.63);
        base*=1.-.30*(1.-smoothstep(.10,.115,P.y));
      }
    }`,
// ウォータープラザマーケットプレイス西（84-0）。灰色の細かな角波の鋼板、2階の横に長い窓。894-0の元画像。店の中と正面の開口は別の部品が受け持つので触らない。
84:read+`
    if(mapped&&abs(n.y)<.5&&P.x> -292.&&P.x< -222.&&P.z>84.&&P.z<140.){
      float wallCool=0.;
      vec2 nW=vec2(-.9276,.3735),nE=vec2(.9263,-.3769),nM=vec2(.9585,.2850),nN=vec2(.3216,-.9469),nQ=vec2(-.4802,-.8771),nT=vec2(-.2819,.9594);
      float isW=step(abs(dot(P.xz,nW)-(297.23)),.22)*step(.97,abs(dot(n.xz,nW))),isE=step(abs(dot(P.xz,nE)-(-263.85)),.22)*step(.97,abs(dot(n.xz,nE))),isM=step(abs(dot(P.xz,nM)-(-194.90)),.22)*step(.97,abs(dot(n.xz,nM))),isN=step(abs(dot(P.xz,nN)-(-168.72)),.22)*step(.97,abs(dot(n.xz,nN))),isQ=step(abs(dot(P.xz,nQ)-(52.01)),.22)*step(.97,abs(dot(n.xz,nQ))),isT=step(abs(dot(P.xz,nT)-(198.04)),.22)*step(.97,abs(dot(n.xz,nT)));
      vec2 along=isW>.5?nW:isE>.5?nE:isM>.5?nM:isN>.5?nN:isQ>.5?nQ:nT;float s0=-along.y*P.x+along.x*P.z;
      float whole=max(isW,max(isQ,isT)*step(3.05,P.y)),front=max(isE,max(isM,isN))*step(3.03,P.y);
      float band=0.;
      if(isE>.5||isM>.5)band=step(4.25,P.y)*step(P.y,7.18);
      if(isN>.5)band=step(4.28,P.y)*step(P.y,7.12)*step(s0,-203.45)*step(-224.95,s0);
      if(isQ>.5)band=step(4.22,P.y)*step(P.y,7.70)*step(s0,-277.2)*step(-282.9,s0);
      if(max(whole,front)>.5){
        if(band<.5){
`+ribs('.2','vec3(.635,.628,.63)')+`          if(isQ<.5)base*=1.-.35*(1.-smoothstep(.0,.05,P.y-3.05))*(1.-isW);
        }else{
          // 縦の桟は約98cmごと、上の段の小窓との境に横桟。奥は暗い室内、北の棟は水色の布と白い幕。
          float bay=s0/.976,ga=max(fwidth(s0),.0008),e=min(fract(bay),1.-fract(bay))*.976,top=isQ>.5?7.70:7.16,h=min(min(abs(P.y-top),abs(P.y-4.28)),abs(P.y-(top-.72)));
          vec3 deep=mix(vec3(.253,.26,.256),vec3(.422,.43,.421),smoothstep(4.3,7.2,P.y));
          if(isN>.5){float fold=texture2D(grain,vec2(s0*.9,.37)).r;deep=s0> -210.45?vec3(.70,.715,.73)*(.96+.06*fold):mix(vec3(.25,.42,.49),vec3(.46,.63,.68),smoothstep(.30,.70,fold));if(P.y>top-.72)deep*=.72;}
          float bar=max(1.-smoothstep(.028,.028+ga,e),1.-smoothstep(.035,.035+ga,h));
          base=mix(deep,vec3(.74,.72,.70),bar);gloss=mix(.42,.10,bar);
        }
      }
    }`}
// 面を描き替えたあとに、まだ元の画像のまま残っている小さな部材（軒裏、鼻先の板、階段、手すり、台）。形は元のまま、塗装した鋼とコンクリートで描く。
const deckGrain='(1.+.07*(texture2D(grain,P.xz*.21+P.y*.13).r-.5)+.06*(sampleGrit.r-.5))'
const trims={
// ブルガリア館の南北と東の壁に付く屋上の手すり、笠木、竪樋、戸の庇。白い塗装の鋼。色の付いた面と正面の格子は対象外。
77:`if(P.x> -286.9&&P.x< -263.5&&P.z>3.&&P.z<26.&&dot(abs(base-raw0),vec3(1.))<1e-4&&max(raw0.r,max(raw0.g,raw0.b))-min(raw0.r,min(raw0.g,raw0.b))<.12){float t77=dot(raw0,vec3(.333));base=(t77>.5?vec3(.80,.805,.80):t77>.2?vec3(.42,.43,.435):vec3(.10,.105,.115))*trimGrain;gloss=.14;}`,
// シンガポール館の後ろの棟の、斜めの壁の戸口の奥まった面と小さな出っ張り。壁と同じ塗装。
76:`if(P.x> -291.&&P.x< -254.&&P.z> -20.&&P.z<9.&&P.y<13.6){
      float t76=dot(base,vec3(.333)),c76=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
      if(c76<.13&&t76>.55)base=vec3(.70,.708,.722)*(.97+.06*trimGrain);
      // 東の搬入口のシャッターの上の箱など、灰色の小さな鋼。
      else if(c76<.13&&t76>.2){base=vec3(.40,.405,.41)*trimGrain;gloss=.12;}
    }`,
88:`if(P.x> -152.&&P.x< -105.&&P.z>98.&&P.z<140.){
        bool print=abs(n.y)<.3&&(raw0.r-raw0.g>.05||dot(raw0,vec3(.333))>.24)&&P.y<7.&&min(abs(dot(P.xz,vec2(.9587,.2843))+109.8),abs(dot(P.xz,vec2(.2859,-.9583))+133.29))<.25;
        if(n.y<-.7&&P.y>3.){float rib=fract(dot(P.xz,vec2(.9587,.2843))/.2),rw=max(fwidth(dot(P.xz,vec2(.9587,.2843)))/.2,.001);base=vec3(.60,.615,.61)*(1.-.22*smoothstep(.55,.62,rib)*(1.-smoothstep(.86,.95,rib))*(1.-smoothstep(.1,.35,rw)));gloss=.10;}
        // 屋根2棟は白い折板。山は幅50cmごとで、短い向きに走る（大阪市の2025年の空中写真の縞）。色は元の貼り画像の平均。
        else if(n.y>.7&&P.y>4.&&dot(P.xz,vec2(-.2843,.9587))<161.45&&dot(P.xz,vec2(.9587,.2843))<-66.1&&dot(P.xz,vec2(.9587,.2843))>-111.1){float rib=fract(dot(P.xz,vec2(.9587,.2843))/.5),rw=max(fwidth(dot(P.xz,vec2(.9587,.2843)))/.5,.001);base=vec3(.77,.81,.82)*(1.-(1.-smoothstep(.15,.6,rw))*(.16*smoothstep(.50,.56,rib)*(1.-smoothstep(.94,1.,rib))+.10*(1.-smoothstep(.0,.05,abs(rib-.53)))));gloss=.10;}
        else if(!print){float st=(abs(n.x)>.7?P.z:P.x)/1.82,sw=max(fwidth(st),.0008);base=vec3(.158,.155,.156)*(1.-.35*(1.-smoothstep(.0025,.0025+sw,min(fract(st),1.-fract(st))))*min(1.,.005/sw));gloss=.12;}
        if(!print)base*=trimGrain;}`,
40:`{vec2 q40=vec2(dot(P.xz,vec2(.9586,.2847)),dot(P.xz,vec2(-.2847,.9586)));
       if(P.x> -289.&&P.x< -205.&&P.z> -81.&&P.z< -37.&&q40.x> -268.){
        bool stair=q40.x> -216.&&q40.y>13.&&q40.y<22.6&&P.y<12.;
        if(stair&&raw0.r-raw0.b>.05&&abs(n.y)<.5){float sl=(abs(n.x)>.7?q40.y:q40.x)/.12,sa=max(fwidth(sl),.002),si=fract(sin(floor(sl)*12.9898)*43758.5);base=vec3(.70,.585,.47)*(1.+.12*(si-.5))*(1.-.45*(1.-smoothstep(.05,.05+sa,min(fract(sl),1.-fract(sl))))*min(1.,.1/sa));base*=trimGrain;}
        else if(stair){base=vec3(.422,.425,.416)*trimGrain;gloss=.12;}
        else if(n.y<.5&&dot(raw0,vec3(.333))<.36){float st=(abs(n.x)>.7?q40.y:q40.x)/2.4,sw=max(fwidth(st),.0008);base=vec3(.158,.16,.169)*trimGrain*(1.-.35*(1.-smoothstep(.002,.002+sw,min(fract(st),1.-fract(st))))*min(1.,.004/sw));gloss=.14;}
        // 軒裏と、2階の縦の羽板など、壁の式の面から外れて写真のまま残る画素。
        else if(n.y<.5&&dot(abs(base-raw0),vec3(1.))<1e-4){
          if(n.y<-.5)base=vec3(.50,.50,.505)*trimGrain;
          else {float sl=(abs(n.x)>.7?q40.y:q40.x)/.12,sa=max(fwidth(sl),.002),si=fract(sin(floor(sl)*12.9898)*43758.5);base=vec3(.70,.585,.47)*(1.+.12*(si-.5))*(1.-.45*(1.-smoothstep(.05,.05+sa,min(fract(sl),1.-fract(sl))))*min(1.,.1/sa))*trimGrain;}
        }
       }}`,
71:`if(P.x> -166.&&P.x< -146.&&P.z>84.&&P.z<97.5&&(n.y<.7||P.y<5.5)){base=(P.y<.9?vec3(.56,.56,.55):vec3(.475,.475,.458))*trimGrain;gloss=P.y<.9?.03:.16;}`,
67:`if(P.x> -250.&&P.x< -235.&&P.z> -13.&&P.z<8.5&&P.y<4.6){base=vec3(.64,.65,.645)*trimGrain;gloss=.10;}
      else if(P.x> -158.&&P.x< -131.&&P.z> -46.&&P.z< -28.&&raw0.r-raw0.g<.12){
        if(P.y<1.36&&abs(n.y)<1.1&&dot(raw0,vec3(.333))>.16){base=vec3(.55,.55,.54)*trimGrain;gloss=.03;}
        else if(P.y>1.36&&abs(n.y)<.5&&dot(raw0,vec3(.333))>.2){float st=(abs(n.x)>.7?P.z:P.x)/.6,sw=max(fwidth(st),.0008);base=vec3(.470,.440,.452)*trimGrain*(1.-.30*(1.-smoothstep(.03,.03+sw,min(fract(st),1.-fract(st))))*min(1.,.06/sw));gloss=.09;}
        else if(P.y>3.&&n.y<-.7){base=vec3(.36,.37,.39)*trimGrain;}
        else {base=vec3(.158,.155,.151)*trimGrain;gloss=.16;}
      }
      else if((P.x< -231.9&&P.x> -233.5||P.x> -186.6&&P.x< -183.)&&P.z> -31.&&P.z<38.5&&P.y>5.&&P.y<7.4&&!(abs(n.x)>.9&&P.y>7.)){base=vec3(.316,.31,.311)*trimGrain;}
      // コモンズDの北の軒の鼻先と軒裏、荷さばき口の庇。
      else if(P.x> -234.5&&P.x< -183.&&P.z> -39.&&P.z<38.5&&P.y>2.6&&n.y<.5&&n.x>-.8){base=vec3(.316,.31,.311)*trimGrain;gloss=.09;}`,
84:`if(n.y<-.7&&P.x> -292.&&P.x< -222.&&P.z>84.&&P.z<140.&&P.y>2.5){float ax=dot(P.xz,vec2(.3769,.9263))/(P.y<4.2?.2:.6),aw=max(fwidth(ax),.001);
        base=(P.y<4.2?vec3(.174,.17,.169):vec3(.60,.60,.595))*trimGrain*(1.-.25*(1.-smoothstep(.02,.02+aw,min(fract(ax),1.-fract(ax))))*min(1.,.04/aw));gloss=.08;}
      // 店先の長い庇の鼻先、腕、柱。黒い塗装の鋼。硝子や掲示の明るい画素には掛けない。
      else if(P.x> -292.&&P.x< -222.&&P.z>84.&&P.z<140.&&P.y<4.6&&n.y<.5&&dot(raw0,vec3(.333))<.34&&max(raw0.r,max(raw0.g,raw0.b))-min(raw0.r,min(raw0.g,raw0.b))<.07){base=vec3(.150,.148,.150)*trimGrain;gloss=.16;}`
}
export function wallTones(meshes,light,group){
 const done=new Map()
 alignFarWalls(meshes,group);if(group===88)lowerAngolaEave(meshes)
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read)||old.fragmentShader.includes('wallCool'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,group)
   mat.vertexShader=old.vertexShader;for(const k in old.uniforms)mat.uniforms[k]=old.uniforms[k]
   mat.side=old.side
   const rest=trims[group]?'\n    if(mapped&&dot(abs(base-raw0),vec3(1.))<1e-5){float trimGrain='+deckGrain+';'+trims[group]+'}':''
   const far=m.userData.label?.startsWith('2-')&&farPaint[group]?'\n    if(mapped)'+farPaint[group]:''
   mat.fragmentShader=old.fragmentShader.replace(read,()=>tones[group].replace(read,()=>read+'\n    vec3 raw0=base;')+rest+far)
   // 離れて見る形は画像の並びが違うので、西の壁の絵（spot67）を読む場所もそちらの値にする。
   if(group===67&&m.userData.label?.startsWith('2-')){const near67='vec2(.09-.005427*(was.y+.025),.53+.002965*(37.491-was.x))';if(!mat.fragmentShader.includes(near67))throw Error('コモンズDの壁の絵の式が変わっています');mat.fragmentShader=mat.fragmentShader.replace(near67,'vec2(.103234-.006406*was.y,.199-.00354*was.x)')}
   mat.fragmentShader=withSlate(mat.fragmentShader)
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===group)m.traverse(visit)
 if(group===84)farMarket(meshes,light)
 if(group===38)farFronts(meshes,light)
}
// コモンズDの正面（庇の下）。857、858の元画像: 壁は東の面と同じ細かな石積み調の板、戸は青みの中灰色の塗装、足元は約11cmの明るいコンクリートの縁。
export function commonsDFront(mat){
  const at='gloss=kind==10?.153:.077;'
  if(!mat.fragmentShader.includes(at))throw Error('コモンズDの正面の材質が変わっています')
  mat.fragmentShader=mat.fragmentShader.replace(at,at+`
    if(P.y<8.){
      vec3 tint67=base;
      float along67=P.x,deep67=dot(P.xz-vec2(-231.47655,37.49115),vec2(.0349979,.9993874));
      if(abs(deep67)<.012&&abs(n.y)<.4&&abs(tint67.r-.282)<.012&&abs(tint67.b-.314)<.012){
`+slateBase+`
        base=mix(base,vec3(.55,.535,.53)*(1.+.12*(texture2D(grain,P.xy*vec2(.7,2.)).r-.5)),1.-smoothstep(.105,.112,P.y));
        base*=1.-.6*smoothstep(.105,.112,P.y)*(1.-smoothstep(.128,.140,P.y));
        gloss=.05;
      }
      // 戸の塗装の鋼板だけ。枠と金物は元の色のまま。
      else if(abs(tint67.r-.294)<.012&&abs(tint67.g-.318)<.012&&abs(tint67.b-.361)<.012)base=vec3(.406,.42,.43);
    }`)
  mat.fragmentShader=withSlate(mat.fragmentShader)
  mat.needsUpdate=true
}
