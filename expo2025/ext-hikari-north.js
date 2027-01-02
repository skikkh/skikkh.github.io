// 光の広場の北、コモンズ-A館・フィリピン館・マレーシア館に挟まれた広場の敷石。
// 協会の360度実写 Hikari-09〜13・20〜22（175〜179・186〜188）で、約7.5×30cmの石の敷石と、なめらかな床の境を読んだ。
// 濃い石の帯の形は、大阪市の2025年の空中写真（1画素約0.4m）から。人の列に隠れた所は前後をつないだ推定。
// 測線で描かれている既存の区画（181・182・184〜186・188〜193）は、この後に描かれて優先する。
// 点 p から線分 a–b までの離れ − 半幅 w
const band=(ax,az,bx,bz,w)=>{
  const dx=bx-ax,dz=bz-az,q=dx*dx+dz*dz,n=v=>v.toFixed(5)
  return `(length(p-vec2(${n(ax)},${n(az)})-vec2(${n(dx)},${n(dz)})*clamp(dot(p-vec2(${n(ax)},${n(az)}),vec2(${n(dx/q)},${n(dz/q)})),0.,1.))-${n(w)})`
}
export const hikariNorth=`
      float northShade=1.;
      if(!mapped&&!measuredWest&&P.x>90.&&P.x<303.&&P.z> -114.&&P.z< -53.&&P.y<.091){
        float x=P.x,z=P.z;
        vec2 p=P.xz;
        // 濃い石の帯。芯の線からの離れで割合を変える。
        float dark=min(min(${band(160,-92,174,-89.5,3.2)},${band(174,-89.5,186,-87,4)}),
          min(${band(186,-87,200,-90,3.2)},${band(200,-90,214,-94.5,1.6)}));
        dark=min(dark,min(${band(212,-97,222,-96,2)},${band(223,-101,231,-100,2.2)}));
        dark=min(dark,min(${band(245,-95,255,-99,2.4)},${band(255,-99,267,-98,2.6)}));
        float pale=mix(.16,.80,smoothstep(-1.1,1.7,dark));
        northShade=mix(.80,1.09,pale);
        // 北はコモンズの壁とマレーシア館の前、南は店舗棟とフィリピン館の前まで。
        float north=x<175.5?-106.2+.0933*(x-100.):-113.4;
        float south=x<163.?-60.7-.277*(x-101.7):x<170.5?-71.5:x<205.5?-71.7-.23*(x-170.8):-55.6+.07*(x-214.);
        float guide=x-215.9-.30*(z+94.);
        float east=mix(231.-x,-guide,smoothstep(-74.,-69.,z));
        float reach=min(min(z-north,south-z),east);
        // 177-3・178-4。竹の衝立の周りと、180-1・4の植え込みの北は、目地のない細粒面。
        float bare=min(length((p-vec2(201.,-99.5))/vec2(13.,7.2))-1.,length((p-vec2(143.5,-91.5))/vec2(14.,3.3))-1.)*3.3;
        // 185-0〜4。空飛ぶクルマの棟の前。東の折れは既存の測線と同じ。
        bare=min(bare,max(max(x-134.8,118.-x),max(z+79.3,-87.-z)));
        float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
        float lay=smoothstep(-px,px,min(reach,bare))*smoothstep(90.,95.,x);
        lay*=(1.-smoothstep(.028,.091,P.y))*smoothstep(-.09,-.05,P.y)*(1.-smoothstep(.028,.269,max(leafCover,green)));
        if(lay>.0){
          const vec2 e=vec2(.9563,.2924);
          vec2 uv=vec2(dot(p-vec2(214.94,-94.1),e)/.077,dot(p-vec2(214.94,-94.1),vec2(-e.y,e.x))/.309);
          // 石の幅と長さに対する画素の大きさを別々に見て、奥行き方向に伸びた画素でも石の濃淡を残す。
          vec2 cells=fwidth(uv);
          uv.y+=.25*mod(floor(uv.x)*3.,4.);
          vec2 seam=abs(fract(uv+.5)-.5)*vec2(.077,.309);
          float joint=(1.-smoothstep(.0016-px,.0016+px,min(seam.x,seam.y)))*min(1.,.0048/px);
          float keep=1.-smoothstep(.55,1.9,max(cells.x,cells.y));
          float grain=noise2(p*127.)*(1.-smoothstep(.003,.018,px));
          vec2 id=floor(uv);
          float pick=woodSeed(id+vec2(17.,5.)),key=woodSeed(id);
          float tone=mix(northShade,mix(.85,1.07,step(pick,pale)),.62*keep);
          vec3 unit=walkBlock*tone*(.90+.05*(noise2(p*1.7)-.5)+.21*(key-.5)*keep+.13*sampleGrit.r+.12*grain)*(1.-.36*joint);
          base=mix(base,unit*(1.+rain*.118),lay);
          chip=mix(chip,.083,lay);
          vitrified=mix(vitrified,.128,lay);
          futureSmooth=max(futureSmooth,lay);
        }
      }
`
