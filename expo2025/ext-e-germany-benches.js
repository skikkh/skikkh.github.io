// ドイツ館の前の庭の、木の角材の長椅子4台。元は高さ0.73mの橙色の箱だった。
// 高さと足元は協会の360度実写 632（リングの下）と RL-in19（館の正面、夕方）。2025年の空中写真でも、敷石の約2.6倍明るい淡い色。
// 天板は日に焼けた淡い灰白、側面は灰みの薄茶で、木目に沿って細い割れが走る。裾は床から少し浮き、奥に電球色の線状の灯がある。
const mark='base*=.89+tile*.237;'
const end='if(any(isnan(result))'
const here='P.x>185.3&&P.x<193.5&&P.z> -233.&&P.z< -224.2&&P.y<.75'
const code=`
    if(${here}){
      float runD=dot(P.xz,vec2(.5062,-.8624)),overD=n.y>.5?dot(P.xz,vec2(.8624,.5062)):P.y,wideD=max(.0015,fwidth(overD));
      float fibreD=noise2(vec2(runD*1.7,overD*46.))-.5,slowD=noise2(vec2(runD*.8,overD*7.)+4.)-.5;
      base=n.y>.5?vec3(.735,.71,.695):vec3(.69,.625,.58);
      base*=1.+.10*slowD+.09*fibreD*(1.-smoothstep(.006,.03,wideD));
      // 木目に沿う割れ。場所ごとに途切れる。
      float crackD=abs(fract((overD+.012*noise2(vec2(runD*2.3,3.)))/.118)-.5)*.118,breakD=smoothstep(.52,.66,noise2(vec2(runD*1.3,floor(overD/.118)*7.3)));
      base*=1.-.42*breakD*(1.-smoothstep(.0014,.0022+wideD,crackD))*min(1.,.004/wideD);
      if(n.y<.5&&P.y<.035){base=vec3(.07,.055,.05);benchLamp=1.;}
    }`
export function germanBenches(ring){
 const seats=ring.find(m=>m.userData.group===209&&m.geometry?.attributes.position.count===1992)
 const mat=seats?.material
 if(!mat?.fragmentShader?.includes(mark)||mat.fragmentShader.includes('benchLamp'))return
 const p=seats.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  if(x>185.5&&x<193.3&&z> -232.7&&z< -224.4&&p.getY(i)>.6)p.setY(i,.46)
 }
 p.needsUpdate=true
 mat.fragmentShader=mat.fragmentShader.replace(mark,mark+code).replace('void main(){','float benchLamp=0.;\nvoid main(){')
  .replace(end,'result+=vec3(1.,.55,.24)*benchLamp*.9*max(night,after);\n  '+end)
 mat.needsUpdate=true
}
