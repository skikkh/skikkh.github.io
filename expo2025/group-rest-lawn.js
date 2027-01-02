// S18 団体休憩所。公式862-1/2・880-1、TSP太陽の外観、06OC95884C・95980Cの地表の四辺。
// 水平の芝に誤った植樹床と草が重なるところだけを除外。誘導、標高、遊具の形と幹は従来のまま。
import {edgeStones} from './ext-f-commons-floor.js'
// 南の縁（3つ目）は、協会の360度実写862と遊具の位置から0.2m通りの側。
const sides=[[-0.177148,0.9841842,-21.306274],[-0.9640557,-0.2657001,74.1654576],[0.2837776,-0.9588901,-68.4758332],[0.9908985,0.1346113,-108.6149203]]
const inside=(x,z)=>sides.every(([u,v,k])=>u*x+v*z>=k)
// 06OC95980B/C・95981B/C。S19の軒先から舗装まで広がる芝。北端は西から東へ開く。
function south(x,z){
 const a=x+115.8647,b=z-82.5191,u=.958662*a+.284538*b,v=.958662*b-.284538*a
 return Math.abs(u)<=12.44&&v>=-21.72-.165*u&&v<=11.3
}
// B007。公式962の西ゲート側にある芝。北・西・東の直線と、東で強く回り込む南の南北断面。
function west(x,z){
  const a=Math.max(-402,Math.min(-364,x))+383,b=Math.max(0,a-8)
  return z>=21.67954874+0.66758481*x&&x<=-510.89658766-0.70516848*z&&x>=-538.08150497-0.67019649*z&&
    z<=-200.43947376+a*(0.00642727-0.00932217*a)+b*b*(-0.03194698-0.00049022*b)
}
export function restLawn(plaza,cells){
  const tag='float lambert=sat(dot(n,sun));'
  const source=plaza.fragmentShader
  if(source.includes('float restLawnEdge='))return
  if(!source.includes(tag)||!source.includes('vec2 soilWidth='))return
  for(const t of cells.values()){
    if(!t.interior)continue
    const test=t.x+8>=-115&&t.x<=-67&&t.z+8>=-41&&t.z<=45?inside:
      t.x+8>=-132&&t.x<=-96&&t.z+8>=59&&t.z<=98?south:
      t.x+8>=-403&&t.x<=-356&&t.z+8>=-235&&t.z<=-199?west:null
    if(!test)continue
    for(let i=0;i<1600;i++){
      // 前の植樹床の盛土（数cm）が、芝の中に段のある台として残る。団体休憩所の前だけ平らにする。
      if(test===inside&&t.data[4*i+2]&&inside(t.x+(i%40)/5,t.z+Math.floor(i/40)/5))t.data[4*i+2]=0
      if(!t.data[4*i]||t.interior[i]===2)continue
      const x=t.x+(i%40)/5,z=t.z+Math.floor(i/40)/5
      if(test(x,z))t.interior[i]=2
    }
    // 境界の外から位置の揺らぎで芝に入る根だけを除く。抽選済みの株は残す。
    const limit=t.bankLimit
    t.bankLimit=rows=>{
      if(limit)rows=limit(rows)
      let next=0
      for(let i=0;i<rows.length;i+=9){
        if(test(rows[i],rows[i+2]))continue
        if(i!==next)for(let j=0;j<9;j++)rows[next+j]=rows[i+j]
        next+=9
      }
      return next===rows.length?rows:rows.slice(0,next)
    }
  }
  // 島の面はX軸に−π/2回転。南側は丸めで負の微小量になる。舗装面の許容を西と共用。
  const coords=sides.map(([a,b,k])=>'dot(P.xz,vec2('+a+','+b+'))-('+k+')').join(',')
  plaza.fragmentShader=source.replace(tag,`
    if(P.x> -115.&&P.x< -67.&&P.z> -41.&&P.z<45.&&P.y>-.004&&P.y<.16){
      vec4 strip=vec4(${coords});
      float edge=min(min(strip.x,strip.y),min(strip.z,strip.w));
      float fw=clamp(.54*length(soilWidth),.018,.21);
      float restLawnEdge=smoothstep(-fw,fw,edge);
      float tuft=textureLod(grass,P.xz*.69,clamp(log2(max(.5,dist*.33)),0.,5.)).g-.379;
      // 緑の敷材。座面と屋根の投影は照明側に任せ、測量時の暗部は焼き込まない。
      // 協会の360度実写 862-1。日なたの芝は、同じ画面の舗装に比べて赤と青が残る、くすんだ黄緑。
      vec3 lawn=vec3(.285,.330,.183)*(1.+.63*tuft+.17*(sampleGrit.r-.466));
      base=mix(base,lawn,restLawnEdge);
      vitrified*=1.-restLawnEdge;
      ${edgeStones('min(-strip.z,min(strip.x,min(strip.y,strip.w)))','.095+strip.z','dot(P.xz,vec2(.9588901,.2837776))')}
    }
    if(P.x> -132.&&P.x< -96.&&P.z>59.&&P.z<98.&&abs(P.y)<.004){
      vec2 q=P.xz-vec2(-115.8647,82.5191);
      vec2 uv19=vec2(dot(q,vec2(.958662,.284538)),dot(q,vec2(-.284538,.958662)));
      float width19=clamp(.54*length(soilWidth),.018,.21);
      float edge19=min(12.44-abs(uv19.x),min(uv19.y+21.72+.165*uv19.x,11.3-uv19.y));
      float cover19=smoothstep(-width19,width19,edge19);
      float grain19=textureLod(grass,P.xz*.69,clamp(log2(max(.5,dist*.33)),0.,5.)).g-.379;
      base=mix(base,vec3(.285,.330,.183)*(1.+.63*grain19+.17*(sampleGrit.r-.466)),cover19);
      vitrified*=1.-cover19;
    }
    if(P.x> -403. &&P.x< -356.&&P.z> -235.&&P.z< -199.&&abs(P.y)<.004){
      float a=clamp(P.x,-402.,-364.)+383.,b=max(0.,a-8.);
      float front=-200.43947376+a*(0.00642727-0.00932217*a)+b*b*(-0.03194698-0.00049022*b)-P.z;
      float back=P.z-(21.67954874+0.66758481*P.x);
      float left=P.x-(-538.08150497-0.67019649*P.z);
      float right=-510.89658766-0.70516848*P.z-P.x;
      float width=clamp(.6*length(soilWidth),.018,.21);
      float westLawnEdge=smoothstep(-width,width,min(min(front,back),min(left,right)));
      float stem=textureLod(grass,P.xz*.69,clamp(log2(max(.5,dist*.33)),0.,5.)).g-.379;
      // 毛足の粒と、敷いた向きのゆるい濃淡。協会の360度実写962（曇り）の明るさのむら（約1割）に合わせる。
      float pile=textureLod(grass,mat2(.8,.6,-.6,.8)*P.xz*2.63,clamp(log2(max(.5,dist*.3)),0.,6.)).g-.379;
      float lay=textureLod(grass,mat2(.28,.96,-.96,.28)*P.xz*.071,2.5).g-.379;
      // 色は962と大阪市の2025年の空中写真の両方が、前の値より青の残る緑を示す。
      vec3 turf=vec3(.343,.430,.205)*(1.+.61*stem+1.5*pile+.34*lay+.17*(sampleGrit.r-.466));
      base=mix(base,turf,westLawnEdge);
      vitrified*=1.-westLawnEdge;
    }
    `+tag)
  plaza.needsUpdate=true
}
