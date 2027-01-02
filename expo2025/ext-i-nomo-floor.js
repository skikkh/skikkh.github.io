// ノモの国の前（X 453〜490、Z -33〜34）と、NTTパビリオンの北東の床の敷き分け。
// 協会の360度実写 East-058・059・064（151、152、157）の5方向から床の真上図を起こし、点字の交点と空中写真で位置を合わせた。誤差は0.3m前後。
// 元の3Dは一面がなめらかな床だった。実物は、点字の両側が淡い敷石、帯の東が濃い敷石で、間を幅0.62mのコンクリートの帯（側溝の上面）が通る。
// 石の割付は東ゲート広場（ext-east-plaza.js）と通し。溝蓋は設備の担当の部品で載せる。
// 帯の西の縁。ext-i-grounds.js の砂地の縁とそろえる。
// 点字の線から東へ、北は2.77m、Z 4から南は2.5m。公式VR 150・151・152の床の真上図と空中写真で測った。
export const nomoGutter=z=>z<-17.1?462.48+.1908*(z+28.17)+2.65+.012*(z+27):464.594+.19084*(z+17.1)+2.766-.266*Math.min(1,(z+17.1)/21)
export const nomoPaving=`
    // NTTパビリオンの北東（X 422〜453、Z -200〜-156）の床。元は広場の外と見なされ、黄緑の無地だった。東の縁は点字の線で、その東と通路は既存の敷石が上から描かれる。
    // 実写 158-0・158-3・158-4・159-0・159-1・159-4 と空中写真では、植え込みの際まで隣の通路と同じ敷石。植え込みは別の立体で、ここでは触れない。
    if(!mapped&&abs(P.y)<.08&&P.x>422.&&P.x<453.&&P.z> -200.&&P.z< -156.){
      float na=clamp(.75*length(fwidth(P.xz)),.004,.4);
      vec2 nq=P.xz;
      // 南西の縁は、館の南東の植え込み（438,-160）から雨よけの角（431,-168.5）へ向かう線。
      float nd=dot(nq-vec2(438.,-160.),normalize(vec2(8.5,-7.)));
      float court=smoothstep(-na,na,nd)*(1.-smoothstep(-na,na,P.x-439.2+.27*(P.z+161.)));
      // 事務所棟の東の壁より通り側だけ。裏庭は ext-i-grounds.js が受け持つ。
      if(P.z<-180.&&P.x<434.4+.2*(P.z+194.6))court=0.;
      const mat2 nt=mat2(.96,-.28,.28,.96);
      const vec2 ns=vec2(.0753,.30);
      vec2 g=nt*(nq-vec2(500.,-85.6)),dd=max(fwidth(g)*.52,vec2(.0001)),cell=g/ns;
      cell.y+=mod(floor(cell.x),4.)*.25;
      vec2 id=floor(cell);
      float keep=1.-smoothstep(.018,.079,dd.x);
      vec2 apart=(fract(cell+.5)-.5)*ns,c0=(apart-dd+.00195)/ns,c1=(apart+dd+.00195)/ns;
      vec2 line=clamp(((floor(c1)-floor(c0))*.0039+min(fract(c1)*ns,vec2(.0039))-min(fract(c0)*ns,vec2(.0039)))/(2.*dd),0.,1.);
      float mortar=line.x+line.y-line.x*line.y;
      const float mean=1.-(1.-.0039/.0753)*(1.-.0039/.30);
      // 淡い石に、やや濃い石が3割ほど混じる（実写159-0）。
      float shadeN=1.+keep*(.045-.15*step(woodSeed(id+vec2(31.,7.)),.3));
      vec3 stone=walkBlock*shadeN*(1.+.13*(woodSeed(id)-.5)*keep+.13*(sampleGrit.r-.466))*((1.-.34*mortar)/(1.-.34*mean));
      base=mix(base,stone,court);
      plazaStone=max(plazaStone,court);
      chowa=max(chowa,court);
      green*=1.-court;
    }
    // 南の停留所の足元の木の皮は ext-common-s-mulch.js（S30）。
    // 入口の広場（X 490〜502）も館の庇の下まで同じ敷石（実写153-4）。元はなめらかな床が残っていた。
    if(!mapped&&abs(P.y)<.08&&P.x>452.&&(P.x<490.||P.x<502.&&P.z<-9.)&&P.z> -33.&&P.z<64.5){
      float gx=P.z<-17.1?462.48+.1908*(P.z+28.17)+2.65+.012*(P.z+27.):464.594+.19084*(P.z+17.1)+2.766-.266*min(1.,(P.z+17.1)/21.),gd=(P.x-gx)*.98;
      float ga=clamp(.75*length(fwidth(P.xz)),.004,.4);
      // 淡い敷石の西の縁。通りのなめらかな床と斜めに接する。
      float z0=P.z;
      float wx=z0<-25.8?mix(454.5,455.4,clamp((z0+26.)*5.,0.,1.)):z0<-23.6?mix(455.4,459.4,(z0+25.8)/2.2):z0<-21.?mix(459.4,461.6,(z0+23.6)/2.6):
        z0<-17.2?mix(461.6,464.6,(z0+21.)/3.8):z0<-14.6?mix(464.6,466.8,(z0+17.2)/2.6):mix(466.8,468.6,(z0+14.6)/2.);
      float nz=P.x<463.7?mix(-31.7,-30.5,clamp((P.x-461.3)/2.4,0.,1.)):P.x<470.?-30.55:mix(-30.6,-32.6,(P.x-470.)*.1);
      float west=smoothstep(-ga,ga,P.x-wx)*smoothstep(-ga,ga,P.z-nz)*(1.-step(-12.6,P.z))*step(P.z<-26.?461.3:452.,P.x);
      // 濃い敷石は帯の東で、北は点字に平行な線まで。
      float north=P.z+27.1+.13*(P.x-466.);
      float eastSide=smoothstep(-ga,ga,gd-.62)*smoothstep(-ga,ga,north)*(1.-smoothstep(7.8,8.,P.z)+step(28.,P.z)*(1.-smoothstep(-ga,ga,P.z-48.3)));
      float strip=smoothstep(-ga,ga,gd)*smoothstep(-ga,ga,.62-gd)*smoothstep(-ga,ga,north);
      west*=1.-smoothstep(-ga,ga,gd)*smoothstep(-ga,ga,north);
      // 砂地の手前の縁（下の e0・e1・e2 と同じ線）から1.1mまでは、元の芝の色を残さず敷石を砂地の際まで続ける。
      vec2 lip0=P.xz-vec2(474.3,-28.),lip1=P.xz-vec2(475.,-21.8),run0=vec2(.7,6.2),run1=vec2(9.,7.3);
      if(min(length(lip0-run0*clamp(dot(lip0,run0)/dot(run0,run0),0.,1.)),length(lip1-run1*clamp(dot(lip1,run1)/dot(run1,run1),0.,1.)))<1.1)green=0.;
      float stones=max(west*(1.-green),eastSide);
      if(max(stones,strip)>.001){
        const mat2 turn=mat2(.96,-.28,.28,.96);
        const vec2 span=vec2(.0753,.30);
        vec2 g=turn*(P.xz-vec2(500.,-85.6)),dd=max(fwidth(g)*.52,vec2(.0001));
        vec2 cell=g/span;
        cell.y+=mod(floor(cell.x),4.)*.25;
        vec2 id=floor(cell),heart=id+.5;
        heart.y-=mod(id.x,4.)*.25;
        vec2 at=(heart*span)*turn+vec2(500.,-85.6);
        float keep=1.-smoothstep(.018,.079,dd.x);
        // 濃い側は、淡い石が数枚ずつ固まって散る。建物へ向かう道と砂地の中の敷石は淡い石が増える。
        float clump=noise2(at*1.9);
        // 階段の前から南は、濃い石のほうが多い（実写150）。
        float share=mix(P.z>28.?clamp(.22+.45*clump,0.,1.):clamp(.40+.45*clump+.30*smoothstep(474.,480.,P.x)+.4*smoothstep(-12.,-8.,P.z),0.,1.),.80,step(gd,0.)+step(north,0.)>0.?1.:0.);
        float pale=mix(share,step(woodSeed(id+vec2(31.,7.)),share),keep);
        // 縁の淡い石の帯（幅0.3m）。砂地の手前を折れて入口へ続く。
        vec2 e0=vec2(474.3,-28.),e1=vec2(475.,-21.8),e2=vec2(484.,-14.5),pa=at-e0,ba=e1-e0,pb=at-e1,bb=e2-e1;
        float edge=min(length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.)),length(pb-bb*clamp(dot(pb,bb)/dot(bb,bb),0.,1.)));
        pale=mix(pale,1.,step(edge,.15)*keep);
        plazaShade=mix(mix(.94,1.07,pale),mix(.91,1.03,pale),step(0.,gd)*step(0.,north));
        vec2 apart=(fract(cell+.5)-.5)*span;
        vec2 c0=(apart-dd+.00195)/span,c1=(apart+dd+.00195)/span;
        vec2 line=clamp(((floor(c1)-floor(c0))*.0039+min(fract(c1)*span,vec2(.0039))-min(fract(c0)*span,vec2(.0039)))/(2.*dd),0.,1.);
        float mortar=line.x+line.y-line.x*line.y;
        const float mortarMean=1.-(1.-.0039/.0753)*(1.-.0039/.30);
        vec3 stone=walkBlock*plazaShade*(1.+.20*(woodSeed(id)-.5)*keep+.13*(sampleGrit.r-.466))*((1.-.34*mortar)/(1.-.34*mortarMean));
        base=mix(base,stone,stones);
        // コンクリートの帯。1mごとの継ぎ目と、両脇の細い暗い線。西寄りに小さな淡い板が並ぶ。152では水色、151では床と同じ灰色に写るので、色は床に合わせる。
        float run=(P.z+27.)*1.02,px=max(ga*.7,.003);
        float seam=(1.-smoothstep(.004,.004+px*2.,abs(fract(run+.5)-.5)))*min(1.,.008/px);
        float rim=(1.-smoothstep(.006,.006+px*2.,min(abs(gd),abs(gd-.62))))*min(1.,.012/px);
        vec3 slab=walkFine*(.94+.10*(sampleGrit.r-.466)+.10*noise2(P.xz*2.3));
        vec2 tag=abs(vec2(gd-.20,(fract(run)-.5)/1.02))-vec2(.055,.10);
        slab=mix(slab,walkFine*1.12,.8*(1.-smoothstep(0.,px*1.5+.002,max(tag.x,tag.y)))*min(1.,.05/px)*step(P.z,48.));
        slab*=1.-.30*seam;
        base=mix(base,slab,strip);
        base*=1.-.45*rim*step(0.,north)*step(-.02,gd)*step(gd,.64);
        plazaStone=max(plazaStone,stones);
        chowa=max(chowa,plazaStone);
      }
    }
`
