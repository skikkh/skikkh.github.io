// ノモの国の前の砂地に残る、すり切れた短い芝（S50）。植え込みの側は密で、通り側へ向かって砂が出る。
// 根拠: 公式VR 151・152（秋）と、大阪市の2025年の空中写真。範囲は区域Iの砂地の輪郭（ext-i-grounds.js）。むらの1つずつの形は近似、草の種類は未確認。色は会場共通の芝のまま。
import {nomo,dryLawn} from './ext-i-grounds.js'
const N=40
export const within=(p,x,z)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))hit=!hit}return hit}
// 輪郭までの隔たり。内側が正
export const depth=(p,x,z)=>{let d=99;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[j],u=p[i][0]-a,v=p[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t))}return within(p,x,z)?d:-d}
const hash=(x,z,s)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v)}
const swell=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(i,j,1)*(1-a)+hash(i+1,j,1)*a)*(1-b)+(hash(i,j+1,1)*(1-a)+hash(i+1,j+1,1)*a)*b}
// 芝の濃さ 0〜1。北の砂地は中ほどが擦り切れ、縁の側に残る。南の砂地は膜の側が密。
export function cover(x,z){
  if(within(nomo[0],x,z)){const e=depth(nomo[0],x,z);return e<.12?0:.40+.30*Math.min(1,Math.max(0,(x-476)/9))-.30*Math.exp(-(((x-480)/3.2)**2+((z+22.5)/2)**2))}
  if(!within(nomo[1],x,z)||depth(nomo[1],x,z)<.15)return 0
  const e=depth(dryLawn,x,z);return e>0?.62+.34*Math.min(1,e/1.1):.62*Math.max(0,1+e/2.4)**1.6
}
export const grown=(x,z)=>{const c=cover(x,z);return c>0&&.62*swell(x*1.15,z*1.15)+.25*swell(x*3.1+7,z*3.1)+.13*hash(x,z,2)<.16+.72*c?c:0}
// 砂地と敷石の範囲。測量の土の断片は t.banks にも別に残り、升を空にしても緑と茶色の地面として描かれるので、描かない印を付ける。
export const bare=(x,z)=>x>480.9&&x<483.6&&z> -12.6&&z< -8.9||x>466.5&&x<481&&z> -32&&z<37||x>481&&x<493&&z> -33&&z< -21
export function nomoLawn(cells,key){
  let n=0
  for(let v=-149;v<172;v++)for(let u=2345;u<2453;u++){
    const x=u/5+.1,z=v/5+.1,c=grown(x,z);if(!c)continue
    const a=Math.floor(u/N),b=Math.floor(v/N),id=key(a,b);let t=cells.get(id)
    if(!t||t.shadowOnly){t={x:a*8,z:b*8,data:new Uint8Array(6400),contact:t?.contact??new Uint8Array(1600),interior:new Uint8Array(1600)};cells.set(id,t)}
    const i=u-a*N+N*(v-b*N),k=4*i,inner=t.interior??=new Uint8Array(1600);if(t.data[k]||inner[i]===2)continue
    t.data[k]=60<<2|3;t.data[k+1]=Math.round(2.4+3.6*c*(.55+.45*hash(x,z,3)));t.data[k+3]=20;inner[i]=1;n++
  }
  return n
}
// 植え床の処理が全部終わった後に呼ぶ。芝の升のほかは、後から足された土も含めて描かない。
export function nomoBare(cells){
  for(const t of cells.values()){
    if(t.shadowOnly&&!t.banks||t.x<460||t.x>492||t.z<-40||t.z>39)continue
    for(let i=0;i<1600;i++)if((t.data[4*i]!==243||t.interior?.[i]!==1)&&bare(t.x+i%N/5+.1,t.z+Math.floor(i/N)/5+.1))(t.interior??=new Uint8Array(1600))[i]=2
  }
}
