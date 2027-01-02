// インドネシア館（C16、31群）の屋根と前庭の斜面。大阪市の2025年の空中写真（1画素約0.37×0.44m）では、
// 後棟と楕円の棟の屋根は淡い灰色の金属板（後棟に太陽光板7列）、その前の屋根は中央に棟のある淡い灰色の波板、丸い台の両脇は芝。
// 元の画像は屋根まで外壁の木の黄色だった。木の羽根板の上端と外壁は変えない。継ぎ目の間隔は写真の筋からの推定。
import {register,coat,coated,coatable} from './ext-c-one.js'
import {yardWall} from './ext-c-indonesia-yard.js'
// 楕円の屋上の機械の箱4つの側面。元の画像では黒や木の茶色だった。空中写真（晴れ）と動画473・480秒（曇りがち）では淡い灰色の箱。
// 画素の色で選ぶと黒い面が漏れるので、場所で選ぶ。羽根板（貼り先を1点に集めた面）は除く。
export const unitAt=[-.64,33.1,3.4]
const units=`
    {vec2 boxGrid=P.xz-vec2(-124.228,-194.357),boxAt=abs(vec2(-.88621*boxGrid.x+.46329*boxGrid.y,-.46329*boxGrid.x-.88621*boxGrid.y)-vec2(-.64,33.1));
    if(mapped&&abs(n.y)<.5&&P.y>12.02&&P.y<14.5&&max(boxAt.x,boxAt.y)<3.4&&distance(U,vec2(.2840,.5978))>.002)base=vec3(.690,.715,.725)*(.95+.10*sampleGrit.r);
    // 後棟の機械の箱6つの側面も同じ。一部の面が黒と木の色のままだった。
    vec2 rearAt=vec2(-.88621*boxGrid.x+.46329*boxGrid.y,-.46329*boxGrid.x-.88621*boxGrid.y);
    if(mapped&&abs(n.y)<.5&&P.x> -160.&&P.x< -112.&&rearAt.y>12.&&rearAt.y<18.5&&abs(rearAt.x)<7.3&&P.y>12.2+.05*rearAt.y&&P.y<14.)base=vec3(.690,.715,.725)*(.95+.10*sampleGrit.r);}`
// 前の屋根の波板。近くで重ねる ext-c-indonesia-tip.js と共用する。
export const tipSheet=`        float tipEdge=1.7+max(max(.8586*(garudaU+1.)+.5128*(garudaD-62.6),.93*(garudaU-3.3)+.366*(garudaD-55.4)),max(-.867*(garudaU+1.)+.4975*(garudaD-62.6),-.93*(garudaU+4.9)+.366*(garudaD-55.8)));
        float tipPx=max(max(fwidth(garudaU),fwidth(garudaD)),.0005),tipRib=.5-abs(fract(garudaD/.225)-.5);
        base=vec3(.715,.745,.760)*(.95+.10*sampleGrit.r);
        base*=1.-.07*mix(smoothstep(.22,.42,tipRib),.42,smoothstep(.05,.16,tipPx));
        float tipRidge=abs(garudaU+(garudaD-40.)/19.3),tipLap=abs(abs(garudaU+.4)-3.4);
        base*=1.-.10*(1.-smoothstep(.02,.02+tipPx,tipLap))*min(1.,.04/max(tipPx,.04));
        base=mix(base,vec3(.80,.815,.815),1.-smoothstep(.16,.16+tipPx,tipRidge));
        float tipStep=garudaD-47.6;
        base=mix(base,vec3(.80,.815,.815),(1.-smoothstep(.13,.13+tipPx,abs(tipStep)))*min(1.,.26/max(tipPx,.26)));
        base*=1.-.62*(1.-smoothstep(.06,.06+tipPx,abs(tipStep-.20)))*min(1.,.12/max(tipPx,.12));
        base=mix(base,vec3(.115,.12,.125),smoothstep(-1.22-tipPx,-1.22,tipEdge));
        base=mix(base,vec3(.888,.889,.875)*(.95+.08*sampleGrit.r),smoothstep(-.95-tipPx,-.95,tipEdge));
`
const roof=`
    bool yardWall=mapped&&distance(U,vec2(.0004,.9996))<.0003;
    if(mapped&&n.y>.55&&P.x> -160.&&P.x< -112.&&P.z> -258.&&P.z< -186.){
      vec2 garudaGrid=P.xz-vec2(-124.228,-194.357);
      float garudaU=-.88621*garudaGrid.x+.46329*garudaGrid.y,garudaD=-.46329*garudaGrid.x-.88621*garudaGrid.y;
      float garudaEdge=garudaD<18.?max(-8.3-garudaU,garudaU-8.7):max(-9.3-garudaU,garudaU-5.7);
      // 屋根の縁。以前の幅は実際の屋根より0.5〜2.5m狭く、縁に元のぼやけた黄色い写真が残っていた。範囲は形の座標から取り直し、羽根板の天端は除く。
      if((P.y>12.95&&garudaD<19.45)||garudaD<18.)garudaEdge=max(-9.15-garudaU,garudaU-9.1);
      else if(P.y>11.3&&P.y<12.02)garudaEdge=max(-10.7-garudaU,garudaU-8.5);
      else if(P.y>12.02)garudaEdge=max(-4.5-garudaU,garudaU-3.3);
      if(P.y>5.5&&garudaD> -4.&&garudaD<39.4&&garudaEdge<0.&&distance(U,vec2(.2840,.5978))>.002){
        float roofSeam=abs(fract(garudaD/.45)-.5)*.45,roofPixel=max(fwidth(garudaD),.0005);
        float roofLine=mix(1.-smoothstep(.012,.012+roofPixel,.225-roofSeam),.09,smoothstep(.12,.4,roofPixel));
        float ovalRoof=smoothstep(17.6,18.1,garudaD);
        vec3 roofSheet=mix(vec3(.715,.745,.760),mix(vec3(.745,.770,.780),vec3(.80,.815,.815),smoothstep(-.75,-.65,garudaU)),ovalRoof);
        base=roofSheet*(1.-.13*roofLine*(1.-.85*ovalRoof))*(.93+.14*sampleGrit.r); // 元の画像の濃淡は掛けない。写り込んだ影がひび割れのような線に見えていた
        vec2 solarAt=vec2((garudaU+6.95)/1.95,(garudaD-4.95)/1.7);
        if(solarAt.x>0.&&solarAt.x<7.&&solarAt.y>0.&&solarAt.y<3.){
          vec2 solarIn=abs(fract(solarAt)-.5);
          float solarCell=(1.-smoothstep(.40,.42,solarIn.x))*(1.-smoothstep(.465,.485,solarIn.y));
          vec2 solarGrid=abs(fract(solarAt*vec2(6.,6.))-.5);
          float solarNear=1.-smoothstep(.02,.09,max(fwidth(solarAt.x),fwidth(solarAt.y)));
          base=mix(base,vec3(.155,.200,.262)*(1.+.35*solarNear*smoothstep(.45,.49,max(solarGrid.x,solarGrid.y))),solarCell);
        }
      }else if(P.y>9.6&&P.y<11.2&&garudaD>=39.4&&garudaD<61.&&garudaU> -9.&&garudaU<8.&&distance(U,vec2(.2840,.5978))>.002){
        // 前の屋根。淡い灰色の波板で、中央の棟、横切る継ぎ目の段、縁の黒いすきまと白い縁がある。
        // 動画（読売テレビ、2025年10月6日10時、484秒、晴れ）と、協会の360度実写RU-out21（夕方、曇り）の両方で同じ。以前の肌色の床は空中写真1点からの誤りだった。
${tipSheet}      }else if(P.y>3.&&n.y>.9&&garudaD>=(P.y>8.2&&P.y<8.5?18.5:30.)&&garudaD<58.&&abs(garudaU)<(P.y>8.2&&P.y<8.5?10.7:9.)&&distance(U,vec2(.2840,.5978))>.002){
        // 床の両脇の細い平屋根。元の写真では木の色と黒い影だった。淡い灰色は、空中写真（晴れ）と、360度実写RU-out21（曇り）で同じ。
        base=vec3(.690,.715,.725)*(.93+.14*sampleGrit.r);
      }else if(P.y>8.2&&P.y<8.5&&n.y>.9&&garudaD>=54.&&garudaD<64.&&distance(U,vec2(.2840,.5978))>.002){
        // 舳先の先端の平らな屋根。色は元の画像の値のまま。
        base=vec3(.851)*(.95+.10*sampleGrit.r);
      }
    }
    // 前庭の白い塗り壁（面は ext-c-indonesia-yard.js の yardWall が選ぶ）。白は、館の壁で既に使っている白と同じ値。
    if(yardWall)base=vec3(.888,.879,.85)*(.79+.2*smoothstep(0.,.25,P.y)+.06*(sampleGrit.g-.5));
    // 舳先の2階。白い床の縁、白い縦枠、上段の高窓。元の写真では黒い影や木の色が写り込んでいた。
    // 協会の360度実写530・531・532（晴れ）と、来場者の曇りの日の写真の両方で、枠と床の縁は白、間はガラス。羽根板（貼り先を1点に集めた面）は除く。
    bool prowOn=false;
    if(mapped&&P.x> -160.&&P.x< -124.&&P.z> -262.&&P.z< -226.&&P.y>2.75&&P.y<10.32&&(n.y<.55||P.y<8.3)&&distance(U,vec2(.2840,.5978))>.002&&!yardWall){
      vec2 prowGrid=P.xz-vec2(-124.228,-194.357);
      float prowU=-.88621*prowGrid.x+.46329*prowGrid.y,prowD=-.46329*prowGrid.x-.88621*prowGrid.y;
      float prowEdge=max(max(.8586*(prowU+1.)+.5128*(prowD-62.6),.93*(prowU-3.3)+.366*(prowD-55.4)),max(-.867*(prowU+1.)+.4975*(prowD-62.6),-.93*(prowU+4.9)+.366*(prowD-55.8)));
      prowOn=prowD>41.3&&prowD<63.3&&prowEdge<.62&&prowEdge> -2.6&&(P.y>3.6||n.y<.4);
      if(prowOn){
        vec3 prowWhite=vec3(.888,.889,.875)*(.95+.08*sampleGrit.r),prowGlass=vec3(.265,.330,.370)*(.92+.14*sampleGrit.g);
        vec2 prowOut=normalize(n.xz+vec2(.00001,0.));
        float prowS=dot(P.xz,vec2(-prowOut.y,prowOut.x)),prowPx=max(fwidth(prowS),.0005);
        base=prowWhite;
        if(abs(n.y)<.4){
          if(P.y>3.75&&P.y<7.95&&abs(prowEdge)<.07)base=prowGlass;
          else if(P.y>8.62&&P.y<9.86){
            float prowBar=(.5-abs(fract(prowS/1.05)-.5))*1.05;
            base=mix(prowGlass,prowWhite,1.-smoothstep(.03,.03+prowPx,prowBar));
          }
        }else if(n.y<-.4&&P.y<3.75)base=vec3(.80,.775,.735)*(.96+.06*sampleGrit.r);
      }
    }
    // 羽根板と木の壁。元は合成の木目で、近くではぼやける。色は、協会の360度実写530（晴れ）と、別のカメラのリング屋上の動画（読売テレビ、2025年10月6日10時、474秒）で、赤1.2〜1.3:緑1:青.86〜.94。来場者の写真では、曇り（2025-05-17）1.29〜1.44:1:.58〜.75、晴れ（06-20）1.40〜1.49:1:.63〜.71、晴れ（08-31）1.26〜1.31:1:.77〜.79、朝（09-30、白い壁の青みを引いて）1.2〜1.3:1:.75〜.80。6種類の真ん中を取る。
    float slatRatio=base.b/max(base.r,.01);
    // 南の棟の外壁は元の画像の板の色が淡く、色だけで選ぶと一部が元のままのまだらになる。棟の範囲ではゆるめる。
    bool slatHall=mapped&&abs(n.y)<.3&&P.x> -143.&&P.x< -116.&&P.z> -217.&&P.z< -189.;
    if(!prowOn&&mapped&&(abs(n.y)<.92||abs(base.b/max(base.r,.01)-.505)<.03)&&P.x> -160.&&P.x< -112.&&P.z> -262.&&P.z< -186.&&slatRatio<(slatHall?.80:.685)&&base.g<(slatHall?.93:.875)*base.r&&base.r>.42){
      vec2 slatSide=normalize(n.xz+vec2(.00001,0.));
      vec2 slatAt=vec2(dot(P.xz-vec2(-138.,-226.),vec2(-slatSide.y,slatSide.x)),P.y);
      vec2 slatWide=max(fwidth(slatAt),vec2(.0004));
      float slatFine=1.-smoothstep(.002,.012,slatWide.x),slatMid=1.-smoothstep(.015,.09,slatWide.x);
      // 幅12cmの挽き板をはぎ合わせた面。板ごとに濃さが少し違う。
      float slatId=floor(slatAt.x/.12),slatTone=fract(sin(slatId*91.17+floor(slatAt.y/3.6+fract(slatId*.377))*37.3)*43758.5453);
      float slatU=slatAt.x+.006*sin(slatAt.y*1.7+slatId*2.1);
      float slatGrain=(texture2D(grain,vec2(slatU*5.7,slatAt.y*.21+slatId*.13)).r-.466)*slatMid+(texture2D(grain,vec2(slatU*23.,slatAt.y*.47)).g-.466)*slatFine;
      float slatGlue=(1.-smoothstep(.0012,.0012+slatWide.x,(.5-abs(fract(slatAt.x/.12)-.5))*.12))*slatFine;
      vec3 slatWood=mix(vec3(.790,.575,.425),vec3(.740,.525,.382),slatTone*slatMid);
      base=slatWood*(1.+.30*slatGrain)*(1.-.10*slatGlue);
      // 屋上の機械の箱は木ではなく淡い灰色の金属。
      vec2 unitGrid=P.xz-vec2(-124.228,-194.357);
      float unitU=-.88621*unitGrid.x+.46329*unitGrid.y,unitD=-.46329*unitGrid.x-.88621*unitGrid.y;
      if(P.y>12.05&&P.y<14.&&unitU>-7.6&&unitU<4.6&&unitD>3.&&unitD<38.)base=vec3(.690,.715,.725)*(.95+.10*sampleGrit.r);
    }
    // 楕円の棟の立ち上がりの壁。元は外壁の木の茶色だった。動画484秒（晴れ）と360度実写RU-out21（曇り）では無地の淡い灰色。内側の羽根板は除く。
    if(mapped&&abs(n.y)<.5&&P.y>8.35&&P.y<12.05&&P.x> -160.&&P.x< -112.&&P.z> -258.&&P.z< -186.&&distance(U,vec2(.2840,.5978))>.002){
      vec2 drumGrid=P.xz-vec2(-124.228,-194.357);
      float drumU=-.88621*drumGrid.x+.46329*drumGrid.y,drumD=-.46329*drumGrid.x-.88621*drumGrid.y;
      vec2 drumSide=vec2(dot(n.xz,vec2(-.88621,.46329)),dot(n.xz,vec2(-.46329,-.88621)));
      if(drumD>18.&&drumD<42.&&drumU> -8.05&&drumU<6.35&&(drumD<39.||drumU<4.8)&&dot(drumSide,vec2(drumU+.9,max(drumD-32.,0.)))>0.)base=vec3(.700,.715,.725)*(.95+.10*sampleGrit.r);
    }
    // 後棟と楕円の棟の段差の壁。元は黒と茶と水色のにじんだ写真だった。近景の元の画像の中央値も、360度実写RU-out21に写る同じ向きの壁も、羽根板と同じ木。
    if(mapped&&abs(n.y)<.5&&P.y>8.35&&P.y<13.2&&P.x> -160.&&P.x< -112.&&P.z> -258.&&P.z< -186.&&distance(U,vec2(.2840,.5978))>.002){
      vec2 stepGrid=P.xz-vec2(-124.228,-194.357);
      float stepU=-.88621*stepGrid.x+.46329*stepGrid.y,stepD=-.46329*stepGrid.x-.88621*stepGrid.y;
      if(stepD>18.5&&stepD<19.8&&abs(stepU)<9.2&&dot(n.xz,vec2(-.46329,-.88621))>.8)base=vec3(.760,.550,.405)*(.97+.06*sampleGrit.r);
    }
    // 羽根板の裏にある楕円の棟の外壁。元は、手前の羽根板や影が写り込んだぼやけた写真だった。上の立ち上がりの壁と同じ淡い灰色（元の画像の西側の中央値も淡い灰色）。
    if(!prowOn&&mapped&&abs(n.y)<.5&&P.y<11.7&&P.x> -160.&&P.x< -112.&&P.z> -258.&&P.z< -186.&&distance(U,vec2(.2840,.5978))>.002){
      vec2 shellGrid=P.xz-vec2(-124.228,-194.357);
      float shellU=-.88621*shellGrid.x+.46329*shellGrid.y,shellD=-.46329*shellGrid.x-.88621*shellGrid.y;
      float shellOut=dot(n.xz,vec2(-.88621,.46329));
      if(shellD>18.6&&shellD<43.15&&(shellU>6.6&&shellU<8.95&&shellOut>.9||shellU> -10.8&&shellU< -8.3&&(shellOut< -.6||shellU< -10.15&&(P.y>2.8||shellD>25.5))))base=vec3(.700,.715,.725)*(.95+.10*sampleGrit.r);
    }
    // 舞台の奥の壁のくぼみ。元は黒い影の写真で、穴に見えた。360度実写530（曇り）と動画476〜480秒（晴れ、日陰）では無地の淡い壁。値は同じ館の床の裏と同じ。
    if(mapped&&!yardWall&&abs(n.y)<.4&&P.y<3.65&&P.x> -160.&&P.x< -140.&&P.z> -250.&&P.z< -238.&&distance(U,vec2(.2840,.5978))>.002){
      vec2 nookGrid=P.xz-vec2(-124.228,-194.357);
      float nookU=-.88621*nookGrid.x+.46329*nookGrid.y,nookD=-.46329*nookGrid.x-.88621*nookGrid.y;
      if(nookU> -5.3&&nookU< -1.2&&nookD>53.6&&nookD<57.3)base=vec3(.80,.775,.735)*(.96+.06*sampleGrit.r);
    }
    // 南東の角の縦長のガラス。元は映り込みごとぼやけた写真で、色で選ぶと木の色がまだらに混じっていた。場所で選び、舳先の高窓と同じガラスで塗る。
    if(mapped&&abs(n.y)<.3&&P.x> -133.&&P.x< -124.&&P.z> -195.&&P.z< -189.8){
      vec2 paneA=P.xz-vec2(-131.5,-193.6),paneB=P.xz-vec2(-130.2,-191.2);
      float paneS=dot(paneA,vec2(.468,.884)),paneD=dot(paneA,vec2(.884,-.468)),paneT=dot(paneB,vec2(.8855,-.4647)),paneE=dot(paneB,vec2(.4647,.8855)),paneAt=-1.;
      if(abs(paneD)<.12&&paneS>2.70&&paneS<3.28&&P.y<3.2)paneAt=min(paneS-2.70,3.28-paneS);
      else if(abs(paneE)<.12&&paneT>4.63&&paneT<6.02)paneAt=min(paneT-4.63,6.02-paneT);
      else if(abs(dot(normalize(n.xz+vec2(.00001,0.)),vec2(.2588,-.9659)))>.97&&P.y>3.05&&P.y<12.9&&P.x< -130.1&&slatRatio>.9&&zoneRaw.r>.2)paneAt=.5*min(abs(P.y-6.8),1.);
      if(paneAt>=0.)base=mix(vec3(.10,.105,.11),vec3(.265,.330,.370)*(.92+.14*sampleGrit.g),smoothstep(.03,.036,paneAt));
    }
    // 丸い植え床の芝と舞台の板。芝の葉と板目は館に近づくと indonesia-visit.js が重ねるが、リングの上など離れた所では、元のぼやけた写真（白と茶のまだら）が見えていた。
    // 緑と赤茶は、360度実写530（晴れ）と、動画462〜488秒（晴れ）で同じ。値は近景の芝と板にそろえた。
    if(mapped&&n.y>.5&&P.x> -159.&&P.x< -138.&&P.z> -258.5&&P.z< -236.){
      bool lawnLeft=P.x< -152.&&P.y>.55&&P.y<3.4&&P.z> -247.6&&U.x<.0805&&U.y>.356&&U.y<.472;
      bool lawnRight=P.x> -147.1&&P.y>1.45&&P.y<3.7&&U.x>.127&&U.x<.1935&&U.y>.295&&U.y<.419;
      if(lawnLeft||lawnRight)base=vec3(.315,.415,.155)*(.80+.42*texture2D(grain,P.xz*1.7).r);
      else if(P.y>.72&&P.y<.88&&P.z< -248.7&&U.x>.071&&U.x<.165&&U.y>.254&&U.y<.352)base=vec3(.706,.635,.624)*(.95+.10*sampleGrit.r);
    }`
// 離れて見る軽い形は羽根板が絵だけで、色も灰色に寄っていた。リングの上からはこの形が見える。絵の縞は使わず、縞も色も近景にそろえて描く。
const farWood=`
    // 羽根板と後棟の壁の天端。軽い形では元のぼやけた写真（白と茶）のままだった。側面と同じ木で塗る。
    if(mapped&&n.y>.55&&P.y>11.2&&P.x> -160.&&P.x< -112.&&P.z> -262.&&P.z< -186.){
      vec2 capGrid=P.xz-vec2(-124.228,-194.357);
      float capU=-.88621*capGrid.x+.46329*capGrid.y,capD=-.46329*capGrid.x-.88621*capGrid.y;
      bool capFin=capD>=19.2&&capD<62.&&P.y>12.1&&(capD>19.45||P.y<12.95||P.y>13.16)&&(capU>4.5-.5*max(capD-45.,0.)||capU< -5.+.55*max(capD-50.,0.));
      bool capWall=capD> -3.&&capD<19.95&&P.y>12.3+.05*max(capD,0.)&&(capU>5.||capU< -7.65||capD< -.05);
      if(capFin||capWall)base=vec3(.760,.550,.405)*(.97+.06*sampleGrit.r);
    }
    if(mapped&&abs(n.y)<.5&&P.y<2.45&&P.x> -160.&&P.x< -124.&&P.z> -260.&&P.z< -230.){
      vec2 rimGrid=P.xz-vec2(-124.228,-194.357);
      float rimU=-.88621*rimGrid.x+.46329*rimGrid.y,rimD=-.46329*rimGrid.x-.88621*rimGrid.y;
      if(rimD>50.&&rimD<68.7&&rimU> -11.7&&rimU<9.&&!(rimU> -5.&&rimU<5.&&rimD<57.4))base=vec3(.888,.879,.85)*(.79+.2*smoothstep(0.,.25,P.y)+.06*(sampleGrit.g-.5));
    }
    if(mapped&&abs(n.y)<.92&&P.x> -160.&&P.x< -112.&&P.z> -262.&&P.z< -186.){
      // 画素の色で選ぶとまだらになるので、羽根板の並ぶ場所で選ぶ（近景の羽根板207枚の範囲）。
      vec2 hullGrid=P.xz-vec2(-124.228,-194.357);
      float hullU=-.88621*hullGrid.x+.46329*hullGrid.y,hullD=-.46329*hullGrid.x-.88621*hullGrid.y;
      // オーストラリア館の西の壁（白い板）の面は除く。
      float sailSide=dot(P.xz-vec2(-136.3,-258.0),vec2(-.91590,.40145));
      bool hullRear=hullD<19.&&hullD> -3.&&P.y>.1&&(abs(hullU)>7.6||hullD<.6)||hullD>=19.&&hullD<20.&&abs(hullU)>6.6&&P.y>.1;
      bool hullFins=hullD>=19.&&hullD<62.&&P.y>2.6&&(hullU>5.-.5*max(hullD-45.,0.)||hullU< -5.5+.55*max(hullD-50.,0.));
      // 舳先の2階のガラスの階。羽根板の範囲と重なる所も木で塗らず、近景と同じ高さの白い縁、ガラス、白い縦枠を描く。
      vec4 farLine=vec4(.8586*(hullU+1.)+.5128*(hullD-62.6),.93*(hullU-3.3)+.366*(hullD-55.4),-.867*(hullU+1.)+.4975*(hullD-62.6),-.93*(hullU+4.9)+.366*(hullD-55.8));
      float farEdge=max(max(farLine.x,farLine.y),max(farLine.z,farLine.w));
      // 楕円の棟の立ち上がりの壁（外を向く面）は、近景と同じ灰色のままにする。
      bool farDrum=P.y>8.35&&P.y<12.05&&hullD>18.&&hullD<42.&&hullU> -8.05&&hullU<6.35&&(hullD<39.||hullU<4.8)&&dot(vec2(dot(n.xz,vec2(-.88621,.46329)),dot(n.xz,vec2(-.46329,-.88621))),vec2(hullU+.9,max(hullD-32.,0.)))>0.;
      if(P.y>2.55&&P.y<10.32&&hullD>41.3&&hullD<63.3&&farEdge>(P.y>8.?-2.6:-1.2)&&farEdge<.9){
        base=vec3(.888,.889,.875)*(.95+.08*sampleGrit.r);
        bool farHall=P.y>3.75&&P.y<7.95,farTop=P.y>8.62&&P.y<9.86;
        if(abs(n.y)<.5&&(farHall||farTop)){
          // 縦枠は、面の向きの揺れで粒が出ないよう、壁4面の決まった向きに沿って割る。
          float farAt=(farEdge==farLine.x?.8586*hullD-.5128*hullU:farEdge==farLine.y?.93*hullD-.366*hullU:farEdge==farLine.z?.867*hullD+.4975*hullU:.93*hullD+.366*hullU)/1.05,farPx=max(fwidth(farAt),.001);
          float farBar=1.-smoothstep(.03,.03+farPx,.5-abs(fract(farAt)-.5));
          base=mix(vec3(.265,.330,.370)*(.92+.14*sampleGrit.g),base,min(farBar,.07/max(farPx,.07)));
        }
      }else if(!farDrum&&sailSide>1.5&&(hullRear||hullFins)){
        // 羽根板の縞。間隔0.55mは近景の207枚と周の長さからの推定。
        vec2 hullSide=normalize(n.xz+vec2(.00001,0.));float hullAt=dot(P.xz-vec2(-138.,-226.),vec2(-hullSide.y,hullSide.x))/.55,hullPx=max(fwidth(hullAt),.001);
        float hullGap=1.-smoothstep(.13,.13+hullPx,.5-abs(fract(hullAt)-.5));
        base=vec3(.760,.550,.405)*(1.-.34*mix(hullGap,.27,smoothstep(.3,1.,hullPx)))*(.97+.06*sampleGrit.r);
      }
    }`
// 羽根板は1枚ずつ離れた箱で、元の画像では横の面に窓ガラスの青や黒が写り込んでいた。実写では4面とも同じ木。
// 羽根板の箱だけを形で選び、画像の木の1点を指すようにして、下の木目が全部の面に掛かるようにする。
export function finsWhole(mesh){
 const g=mesh.geometry,p=g?.attributes?.position,uv=g?.attributes?.uv,ix=g?.index
 if(!p?.array||!uv?.array||!ix?.array||mesh.userData.finsWhole)return 0
 mesh.userData.finsWhole=true
 const I=ix.array,ids=new Map(),node=new Int32Array(p.count).fill(-1),up=[]
 const root=a=>{while(up[a]!==a)a=up[a]=up[up[a]];return a}
 const at=i=>{
  if(node[i]>=0)return node[i]
  const k=Math.round(p.getX(i)*50)+','+Math.round(p.getY(i)*50)+','+Math.round(p.getZ(i)*50)
  let n=ids.get(k);if(n===undefined){n=up.length;up.push(n);ids.set(k,n)}
  return node[i]=n
 }
 const inside=i=>{const x=p.getX(i),z=p.getZ(i);return x>-160&&x<-112&&z>-262&&z<-186}
 const T=[];for(let i=0;i<I.length;i+=3){if(I[i]===I[i+1]||!inside(I[i])||!inside(I[i+1])||!inside(I[i+2]))continue;const a=root(at(I[i]));up[root(at(I[i+1]))]=a;up[root(at(I[i+2]))]=root(a);T.push(i)}
 const box=new Map();for(const i of T){const r=root(node[I[i]]);let b=box.get(r);if(!b)box.set(r,b={n:0,lo:1e9,hi:-1e9,t:[]});b.n++;b.t.push(i);for(let j=0;j<3;j++){const y=p.getY(I[i+j]);if(y<b.lo)b.lo=y;if(y>b.hi)b.hi=y}}
 let n=0;for(const b of box.values())if(b.n>=28&&b.n<=72&&b.hi-b.lo>3.5){n++;for(const i of b.t)for(let j=0;j<3;j++)uv.setXY(I[i+j],.2840,.5978)}
 if(n)uv.needsUpdate=true
 return n
}
register('indonesia',roof+units);register('indonesiaFar',farWood+units)
export function indonesiaTop(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!coatable(old)||coated(old,'indonesia'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,31)
   mat.uniforms=old.uniforms
   mat.vertexShader=old.vertexShader
   mat.fragmentShader=old.fragmentShader
   coat(mat,'indonesia',...(m.userData.label?.startsWith('2-')?['indonesiaFar']:[]))
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===31){if(m.userData.label==='3-31-2'){finsWhole(m);yardWall(m)};m.traverse(visit)}
}
