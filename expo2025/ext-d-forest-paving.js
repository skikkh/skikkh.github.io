// 静けさの森の北側の道と広場の敷石。タイ館の裏手の卓の広場から東の黒い事務棟、休憩所の丘の西の道、西のスシロー前まで。
// 約7.5×30cmの石を、既にある中央の区画（370番の写真の前）と同じ向きで続ける。根拠は協会の360度実写 361・362・368・370〜380・402〜407。
// 「夜の地球」とアゼルバイジャン館の間の通りは、実写 Sora-02・03 では平らな舗装。敷石は植え込みの手前（Z -190〜-194）から南だけ。
// 境は大阪市の2025年の空中写真（1画素約0.4m）。植え込み、土の小道、池のまわりの洗い出しの道は元の区分をそのまま残す。
export const forestPaving=`
      if(!measuredWest&&P.x> -92.&&P.x<84.5&&P.z> -207.&&P.z< -95.&&P.y<.35&&P.y> -.09){
        float x=P.x,z=P.z;
        float westLane=min(-149.-x-z,min(z-(x< -57.?-141.5:x< -42.?-147.5:x< -24.5?-150.:-171.),.5-x));
        float northLane=min(min(x,84.-x),min(z-(x<10.?-176.:x<35.?-187.5:x<60.2?-190.5-(x<48.?.40*min(48.-x,13.):.022*(x-48.)*(x-48.)):-174.),(x<41.?-150.:-141.)-z));
        float rimWest=z< -140.?41.+.9*(z+150.):z< -125.?50.+.067*(z+140.):z< -110.?51.+.4*(z+125.):57.+.9*(z+110.);
        float southLane=min(min(x-rimWest,(z< -112.?60.6+.25*max(z+122.,0.):84.)-x),z+146.);
        // 丘の西と事務棟の間は元の区分で土の小道と読まれているが、361番の実写では敷石が続く。
        float eastD=max(southLane,min(northLane,x-41.));
        float dpD=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float pxD=clamp(.62*dpD,.0009,.074);
        float layD=smoothstep(-pxD,pxD,max(westLane,max(northLane,southLane)));
        layD*=smoothstep(-.09,-.05,P.y)*(1.-smoothstep(.028,.269,max(max(leafCover,green),eastD>0.?0.:footpath)))*(1.-courseMix)*(eastD>0.?1.:1.-smoothstep(.06,.075,P.y));
        if(layD>.0){
          vec2 uvD=vec2(dot(P.xz,vec2(.96,.28))/.07524,dot(P.xz,vec2(-.28,.96))/.3);
          vec2 cellD=fwidth(uvD);
          uvD.y+=mod(floor(uvD.x),4.)*.25;
          vec2 seamD=abs(fract(uvD+.5)-.5)*vec2(.07524,.3);
          float jointD=(1.-smoothstep(.0016-pxD,.0016+pxD,min(seamD.x,seamD.y)))*min(1.,.0048/pxD);
          float keepD=1.-smoothstep(.55,1.9,max(cellD.x,cellD.y));
          vec2 idD=floor(uvD);
          float pickD=woodSeed(idD+vec2(17.,5.)),keyD=woodSeed(idD);
          float paleD=.60+.16*sin(x*.071+z*.043)*sin(z*.057-x*.021);
          float toneD=mix(mix(.86,1.12,paleD),mix(.90,1.11,step(pickD,paleD)),.72*keepD);
          vec3 unitD=walkBlock*toneD*(.90+.05*(noise2(P.xz*1.7)-.5)+.16*(keyD-.5)*keepD+.13*sampleGrit.r+.12*noise2(P.xz*127.)*(1.-smoothstep(.003,.018,pxD)))*(1.-.36*jointD);
          base=mix(base,unitD*(1.+rain*.118),layD);
          futureSmooth=max(futureSmooth,layD);
        }
      }
`
