// 東ゲート広場の敷石の敷き分け。大阪市の2025年の空中写真（1画素約0.4m）で、淡い敷石、中間、濃い敷石の帯と、なめらかな床の境を読んだ。
// 元の3Dは案内所の周りと門の前だけが敷石で、間は無地だった。敷石の割付は案内所と同じ（East-044・048・061・070 で向きを確認）。
// 0.5m升、2ビット（0=触れない、1=淡い、2=中間、3=濃い）。木陰と行列の下は、近くの帯から補った推定。
// 画像の枚数を増やさないよう、未来区画の舗装と同じく照明の表の末尾へ詰める。
import {smoothInfo} from './ext-i-plaza-smooth.js'
const wide=1024,cx=544,cz=280,x0=330,z0=-166,futureRows=90,rows=4
const runs='/Pz8RD38eC0W////I/z8/FQ9/HgtFv///yP8/PxUPfx4LRb///8j/Pz8VD38eC0S////Jww1/DhF/Ig9/HgtCv///y8MOfwwTfyEPfx4MQL///8zDD38KFH8gEH8eDEC////MwxB/CRR/IBB/HgtBv///zMMRfwgUfyAQfx8KQr///8vDEn8GFX8fEX8fCUO////LwxN/BRV/HxF/HwlCv///zMMUfwQVfx8Rfx8IQ7///8zDFH8DFn8eEn8fCEK////NwxV/AhZ/HhJ/HwdCv///zsMWfwAXfx4Sfx8GQ7///87DF38Xfx0Tfx8FRL///87DGH4Xfx0Tfx8ERb///87DGXwYfx0Tfx4FRL///8/DGnsYfxwUfx0FRL///9DDG3oYfxwUfxwFRL///9HDHFMBYhl/HBR/HARFv///0cMdUAZfGX8bFX8bBEa////Rwx5NC1wZfxsVfxoER7///9HDIEkQWBp/GhZ/GQRIv///0cMiRRVVGn8aFn8YBEi////SwyRBGFMbfxkXfxcERr///9XDP0FQHGQBchd/FwREv///18M/Q0sfYQVwGH8WBEO////Zwz9ERyJfCG8YfxUFQr///9rDP0ZCJVwMbRp/EgdCv///2sM/b1kRaxp/EQdCv///28M/cFYUaRt/EAhCv///28M/cVIYZxx/DglCv///3MM/dkocZhx/DQlDv///3MM/ekQgYx5/CwlDv///3cM/f2FiHn8JCkO////ewz9/YmAffwgKQ7///9/DP39jXx9/BwpDv///4MM/f2VcIH8FC0K////iwz9/ZloifwMKQ7///+PDP39nVCd/AQtCv///5cM/f2hHM38AC0K////mwz9/f2R+C0K////owz9/f2V7DEK////pwz9/f2Z4DUK////qwz9/f2d1DUOWwb///9LDP39/aHIOQpbEv///0cM/f39pcA5ClsW////Rwz9/f2ptD0OVxr///9HDL0I/f3drD0SVx7///9HDK0g/f3ZoD0WVyL///9HDJk8/f3VlD0WWwoJDv///0cMiVT9/dGIPRZfChEK////Rwx5bMEG/f0BdEUWXxIVBv///0cMcXyxEv39AVRdElseFQb///9HDAIFClWImSb9/QEwdRZLNhEG////RwwaUZCJMgUS/eUQiRY/KgkSEQb///9HDB5NmH1a/f11FkMmFRINAi8a////DB5NnHVi/f1pFjsmKQ4NAisi///7DAMeSZxxbv39VR43IjkOBQIrKv//9wwHBgcKKQoRoGleCwr9/U0aNyJFFisq///3DAcGCwoRKgGkYWIXBv39PR47El0OLyr///cMHxYPIqRdZhsC/f01GkMOaQYzJv//+wxLHqRdYh8G/f0pFksObQI7Iv//+wwCSxqkXV4jCv39GR5LDnECSxL///sMBksWpF1eJwr9/QEmVwoVDBkGKVMK////DAZLFqRZXisKZS79XS5XDhEcCRYZAlcC////AwwGTxKoVV4rCl06/VUWcwoVKCIJBv///18MClMKqFFiKw5VYv0tEncOFTQm////YwwKWwKoUV4zDk1u/SEOew4ZOCL///9jDA5bqE1iMxJFdv0ZCn8OGUQa////YwwSV6hNTgEONw5BVhMS/RUGgwodSBb///9jDBZPAqhRRgkOMxI9UhsO/REKfw4dUA7///9jDB5HAqRVRgkOFwITGgUOIU4fCv0VBoMOHVgK////XwwmP6RZRgkSD1I9Lh8K/REKfxIZYA7///9XDCo7oF1GCRYLbiEuHwr9EQp/EhloDv///08MLjMCnGVCCRoDHg1GFTYbDv0RCnsWGWwSMw7///8DDDIvAphpQgk6FUINOhca/Q0GexoZdBIfMv//6wwyKwaUbUINMhl6Jx79CQp7Fhl8FgsaGQr//+cMMhMKBwoBjHFCDSohdisi/QUKdxoZhC4pCv//3wwLJg8i/Qk6ESYlUhcOKyL9AQZzHhmMJjEK///bDBMaEx79DToVCjlOIxYfJv0GayIVnA5FBv//2wwbDhce/REyYUonGh8m9QpXMhGsTQb//9sMQx79ESptQi8SJyZ1Cm0KUzINuEkG///bDEca/RUaeT4zDismbRZpClMuDcRBBv//2wxHJjkm/UE2Nw4vJg06ESJpClMiFchBBv//2wxLrv0ZKkcGN6phDlMaHcg9Cv//2wxPEge67SJPBjeuXR5DFh28SQ7//9sMmxIrTuUan6pdIj8WHahVFv//2wzzOoUORRKrggceXSI/Eh2cXRr//98M+zpxcqMqF0YLIlkeQw4hjF0m///jDP8fJjUGGXaTOh86EyJVDlMSHYhRKv//8wz/KyoZNi8ynzYjLhsqUQpXDiGATSr///8M/zNqPxK7NiMmHy5RClcOHXw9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'
// 330mより西、大屋根リングの外縁までの続き（X290〜330、Z-180〜-80）。リングの影の中は、明るさを補って帯をつないだ。
const west='/Pz8/Px4Afw0AQb8KAES/CABGvwYIvwUKvwICyIB/AQPHgX8ABMeBfgBBgsiCfAFOgXsDTYF5BU2CdwdNgXYJTIJ0CkqFcQ1Ih28PR4VAgW4PRoVEgGwPRoVFgGsQRoNHgGoQR4FJgGkQT4LBgGgPT4TAgmYOUITAhWQJQIDRhMGHYgdFzoXAi2AESMyGwI1eAkvKhsCSWw7JhcGWVw7IhsCbVA7GhsGjTQ3FhsKjTQ7Dh8KjThjEok4Xx4JCmk8Wz4pAjE8V0oVFilAT1YFIiVAS4YlREOKJUQ/iilIN4otSDNeXUwrXmFMJ15lUB9eaVQXYmlUG15pWB9WaVgnSm1cI0ptXCNKbWAbUmlgF1ZpZA9eZWQHamFodhkSKWiyHWyyGWwmD0YTIhVsGnseFXAOhxoVcAaPGhV0kxYZdI8aGXiDGiF4cyYlfDMOIyIxfC8aFxZBgCciCxZJgB9GUYQXRlWEDy4FDjkGGYgDMk0WEYgyTSIJjCpRKgGMKlEujC5RAiWQKn2QLnmUKnmUKnmYJnmYJiEORZweJQ5FnBotBkmcFoWgCo2gApWkERJtpAkeaagqZaguYaguYawqYawqYbAqXbAqXbAqXbQqHRIltC4VFiW4LglCAbiCuIK8frwaD1LACiMeDw4LwDMSM8B7xHfEd8hzyHPIc8xvzG/Qa9Br0GvUZ9Rn1GfYY9hj2GPcX9xf4FvgW+Bb5FfkV+RX6FPoU+hT7E/sT+xP8EvwS/BL9Ef0R/RH+DsG+DcK+DMO/CsS/CMa/B8e/AAPJgH8AAMuBfwAMgX8BDIB/AQ2/AQ2/Agy/Agy/Agy/Agy/Awu/Awu/Awu/BAq/BAq/BAq/BAq/BQm/BQm/BQm/Bgi/Bgi/Bgi/Bgi/Bwe/Bwe/Bwe/CAa/CAa/CAa/CAa/CQW/CQW/CQW/CQW/CgS/CgS/CgS/CgS/CwO/CwO/CwO/CwO/DAK',wx=80,wz=200
// 三菱未来館の北の濃い帯。空中写真では、なめらかな縁の「中間」の帯1つ。表では内側が「濃い」に、東は木陰を「中間」に読み違えていた。
// 東の部分が淡いことは、公式VR 154番（X524.9、Z-38.1、曇り）でも確かめた。
const band=[[492.7,-36.8],[493.8,-38.3],[495.8,-40.5],[498,-42.8],[500.7,-44.3],[504,-45],[507.3,-44],[511.3,-42.8],[514.7,-41.7],[517.3,-40.2],[518,-38.7],[516.7,-38.2],[512.7,-38.2],[509.7,-38.7],[506.3,-39.2],[502.7,-39.2],[500.3,-38.5],[498.7,-37],[497,-35.7],[494,-35.5]]
export function mendMirai(out){
  for(let j=(-49-z0)*2;j<(-34-z0)*2;j++)for(let i=(490-x0)*2;i<(536-x0)*2;i++){
    const n=j*cx+i,s=2*(n&3),v=out[n>>2]>>s&3;if(!v)continue
    const x=x0+i/2+.25,z=z0+j/2+.25;let c=false
    band.forEach(([a,b],k)=>{const [d,e]=band[(k+19)%20];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c})
    const w=c?2:v>1?1:v
    out[n>>2]=out[n>>2]&~(3<<s)|w<<s
  }
}
export function plazaRows(future){
  if(future.length!==futureRows*wide*12)throw Error('未来区画の舗装の行数が変わりました')
  const out=new Uint8Array(rows*wide*12+future.length),raw=atob(runs)
  let n=0
  for(let i=0;i<raw.length;i++){
    const v=raw.charCodeAt(i)
    for(let k=(v>>2)+1;k;k--,n++)out[n>>2]|=(v&3)<<2*(n&3)
  }
  if(n!==cx*cz)throw Error('東ゲート広場の舗装の升の数が違います')
  for(const c of atob(west)){const v=c.charCodeAt(0);for(let k=(v>>2)+1;k;k--,n++)out[n>>2]|=(v&3)<<2*(n&3)}
  if(n!==cx*cz+wx*wz)throw Error('東ゲート広場の西の舗装の升の数が違います')
  mendMirai(out)
  out.set(future,rows*wide*12)
  return smoothInfo(out)
}
export const plazaGround=`
// 戻り値は（敷石の有無、淡い石の割合×有無）。
// 東ゲートの大屋根の下。x は柱の列からの奥行（広場側が負）、屋根の駅側の縁まで。
float gateFloor(vec2 p){
  vec2 g=p-vec2(556.63,-147.41);float d=dot(g,vec2(.63085,-.77591)),t=abs(dot(g,vec2(-.77591,-.63085))),a=clamp(.7*length(fwidth(p)),.004,.4);
  return smoothstep(-13.45-a,-13.45+a,d)*(1.-smoothstep(14.4,14.6,d))*(1.-step(63.,t))*step(500.,p.x);
}
vec2 plazaCell(ivec2 c){
  int n=c.y*${cx}+c.x;
  if(c.x<0){
    c+=ivec2(${wx},28);
    if(min(c.x,c.y)<0||c.y>=${wz})return vec2(0.);
    n=${cx*cz}+c.y*${wx}+c.x;
  }else if(c.y<0||c.x>=${cx}||c.y>=${cz})return vec2(0.);
  int k=n/48;
  ivec4 t=ivec4(texelFetch(lightList,ivec2(k&1023,textureSize(lightList,0).y-${4+futureRows+rows}+(k>>10)),0));
  int part=n%48,v=(t[part/12]>>(2*(part%12)))&3;
  return v==0?vec2(0.):vec2(1.,v==1?.88:v==2?.5:.12);
}
vec2 plazaTone(vec2 p){
  vec2 q=(p-vec2(${x0}.,${z0}.))*2.-.5,f=fract(q);
  ivec2 c=ivec2(floor(q));
  vec2 sum=vec2(0.);
  for(int i=0;i<4;i++){
    ivec2 o=ivec2(i&1,i>>1);
    vec2 w=mix(1.-f,f,vec2(o));
    sum+=plazaCell(c+o)*w.x*w.y;
  }
  return sum;
}
// 境の線に使う、9升の滑らかな平均（2次のBスプライン）。4升の平均では、斜めの境が0.5mの階段に見えた。
vec2 plazaNine(vec2 q){
  vec2 f=fract(q);
  ivec2 c=ivec2(floor(q));
  vec3 a=vec3(.5*(1.-f.x)*(1.-f.x),.75-(f.x-.5)*(f.x-.5),.5*f.x*f.x),b=vec3(.5*(1.-f.y)*(1.-f.y),.75-(f.y-.5)*(f.y-.5),.5*f.y*f.y);
  vec2 sum=vec2(0.);
  for(int j=0;j<3;j++)for(int i=0;i<3;i++)sum+=plazaCell(c+ivec2(i-1,j-1))*a[i]*b[j];
  return sum;
}
// 境に近い所だけ、上下左右に1升ずらした4つの平均へ広げる。境から離れた所は9升のまま。
vec2 plazaSoft(vec2 p){
  vec2 q=(p-vec2(${x0}.,${z0}.))*2.,m=plazaNine(q);
  if(m.x<.02||m.x>.98)return m;
  return .25*(plazaNine(q+vec2(1.,0.))+plazaNine(q-vec2(1.,0.))+plazaNine(q+vec2(0.,1.))+plazaNine(q-vec2(0.,1.)));
}
// 電力館の芝の西と北。空中写真では縁の芝がにじみ、敷石なしと読んでいた。140-3・682-0 では敷石が芝の縁まで続く。
vec2 plazaEdge(vec2 p,vec2 v){
  float lawn=step(p.x,387.)*step(p.y,-21.6)*step(length((p-vec2(368.,-36.))/vec2(33.,33.)),1.);
  return mix(v,vec2(1.,mix(.5,v.y/max(v.x,.001),smoothstep(.05,.6,v.x))),lawn);
}
`
// 既存の測量済みの敷材より先に描く。案内所まわりの石には同じ濃淡（plazaShade）だけを渡す。
export const plazaPaving=`
    float plazaStone=0.,plazaShade=1.;
    if(!mapped&&abs(P.y)<.08&&P.x>290.&&P.x<602.&&P.z> -180.&&P.z< -26.){
      const mat2 turn=mat2(.96,-.28,.28,.96);
      const vec2 span=vec2(.0753,.30);
      vec2 g=turn*(P.xz-vec2(500.,-85.6)),dd=max(fwidth(g)*.52,vec2(.0001));
      vec2 cell=g/span;
      cell.y+=mod(floor(cell.x),4.)*.25;
      vec2 id=floor(cell),heart=id+.5;
      heart.y-=mod(id.x,4.)*.25;
      float keep=1.-smoothstep(.018,.079,dd.x);
      vec2 at=(heart*span)*turn+vec2(500.,-85.6);
      vec2 here=plazaEdge(P.xz,plazaSoft(P.xz));
      vec2 tone=keep>0.?plazaEdge(at,plazaTone(at)):here;
      float share=here.y/max(here.x,.001),near=tone.y/max(tone.x,.001);
      // 石は濃淡の2種。帯の色は混ぜる割合で決まる。遠くでは割合の平均になる。
      float pale=mix(share,mix(near,step(woodSeed(id+vec2(31.,7.)),near),.42),keep);
      // 表の北と東の端では、既存の敷石の濃さへなだらかに戻す。
      float rim=max(smoothstep(0.,14.,min(602.-P.x,P.z+166.)),1.-smoothstep(322.,330.,P.x));
      // 1枚ずつ見分けられない遠さでは、0.3m角、1.2m角の平均のむらへ移す。平均した枚数の平方根で弱める。前は10mほどで無地になった。
      float wide=max(dd.x,dd.y),far=0.;
      if(keep<1.)far=(1.-keep)*(1.-smoothstep(.10,.34,wide))*.13*(woodSeed(floor(g/.3012)+vec2(7.,3.))-.5)+smoothstep(.10,.34,wide)*(1.-smoothstep(.45,1.4,wide))*.065*(woodSeed(floor(g/1.2048)+vec2(3.,11.))-.5);
      plazaShade=mix(1.,mix(.86,1.10,pale),step(.001,here.x)*rim);
      float aa=clamp(.9*length(fwidth(P.xz)),.02,.5);
      plazaStone=smoothstep(.5-aa,.5+aa,here.x)*max(smoothstep(-26.,-29.,P.z),step(453.,P.x)*step(P.x,461.3))*(1.-green)*smoothstep(340.5,340.7,length(P.xz));
      // 住友館の前。升の表では境が波打つので、敷石となめらかな床の境だけ1本の曲線で切る（157-0/1、空中写真）。
      if(P.z>-63.&&P.z<-31.2&&P.x>448.&&P.x<463.2){
        float t=(P.z+48.)/16.,ca=clamp(.75*length(fwidth(P.xz)),.004,.4);
        plazaStone=(1.-smoothstep(-ca,ca,P.x-455.-(-0.904+t*(1.378+t*(-2.469+t*(4.996+t*(11.354+t*(-1.494+t*(-6.612)))))))))*(1.-green);
      }
      // 公式ストアの手前の通り抜け。敷石の帯の東西の縁を、実写126の真上図から測った線で切る。
      if(P.x>528.6&&P.x<537.&&P.z>-63.&&P.z<-52.5){
        float t=(min(P.z,-54.9)+59.)/4.,over=1.4*max(P.z+54.9,0.),ca=clamp(.75*length(fwidth(P.xz)),.004,.4);
        if(P.x>531.5)plazaStone=(1.-smoothstep(-ca,ca,P.x-over-534.-(-.274+t*(-.2741+t*(1.2805+t*(.3928+t*(-1.1749+t*(-.4115+t*1.4778))))))))*(1.-green);
        else if(P.z>-61.4)plazaStone=smoothstep(-ca,ca,P.x-530.15+.3126*pow(max(-59.3-P.z,0.),2.12))*(1.-green);
      }
      // その西、案内所の南東のなめらかな床の北の縁。同じ真上図の1本の曲線。
      else if(P.x>521.5&&P.x<=528.6&&P.z>-64.&&P.z<-57.5){
        float t=(P.x-525.)/3.5,ca=clamp(.75*length(fwidth(P.xz)),.004,.4);
        plazaStone=(1.-smoothstep(-ca,ca,P.z+60.-(-.9963+t*(-2.0602+t*(.472+t*(.7172+t*.3061))))))*(1.-green);
      }
      // 東ゲートの外側、駅前の広場は approach-paving.js の粗い舗装。升の表の角（X602、Z-166）が三角形に見えていた。
      float outside=smoothstep(14.4,14.6,dot(P.xz-vec2(556.63,-147.41),vec2(.63085,-.77591)))*step(500.,P.x);
      plazaStone*=1.-outside;plazaShade=mix(plazaShade,1.,outside);
      // 大屋根の下は目地のない床（94・97・98番）。敷石は柱の列の約0.3m手前で終わる。
      plazaStone*=1.-gateFloor(P.xz);
      vec2 apart=(fract(cell+.5)-.5)*span;
      vec2 c0=(apart-dd+.00195)/span,c1=(apart+dd+.00195)/span;
      vec2 line=clamp(((floor(c1)-floor(c0))*.0039+min(fract(c1)*span,vec2(.0039))-min(fract(c0)*span,vec2(.0039)))/(2.*dd),0.,1.);
      float mortar=line.x+line.y-line.x*line.y;
      const float mortarMean=1.-(1.-.0039/.0753)*(1.-.0039/.30);
      vec3 stone=walkBlock*plazaShade*(1.+.20*(woodSeed(id)-.5)*keep+far+.13*(sampleGrit.r-.466))*((1.-.34*mortar)/(1.-.34*mortarMean));
      base=mix(base,stone,plazaStone);
      chowa=max(chowa,plazaStone);
    }
`
