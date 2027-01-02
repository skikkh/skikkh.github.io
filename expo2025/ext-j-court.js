// 迎賓館のまわりで3Dに抜けていた黒い塀と、前庭の北東の角の白い屋根の小屋。
// 塀の線: 大阪市の2025年の空中写真 51357371 の縁石の明るい帯を画素で読んだ（誤差0.5m前後）。
// 塀と小屋があること、黒い塀、足元の明るい縁石、白い屋根: 協会の360度実写 807-1・808-2（リングの上、元の細かさ）。
// 高さ: 807-1で上端と足元を見下ろす角度の比から塀2.2m、808-2で小屋の屋根3.0m（目の高さ21.5m）。
import {parts} from './ext-j-yard.js'

export const westFence=[[356.55,211],[354.6,217],[353.45,222],[351.85,227],[350.35,232],[348.65,237],[347.45,242],[346.05,247],[344.65,252],[342.8,257],[341.3,262],[340.35,267],[340,268.3]]
// 車路の南側。前庭の北西の植え込みから西の塀の角まで。
export const roadFence=[[370.3,203.1],[366,204.6],[361,207],[356.55,211]]
export const booth={x:425.6,z:222.4,a:Math.atan2(1.3,5.1),w:5.4,d:4.9,h:3}
const corner=(u,v)=>{const {x,z,a}=booth,c=Math.cos(a),s=Math.sin(a);return [x+u*c-v*s,z+u*s+v*c]}
export const guestCourtBlocks=[{points:westFence,h:2.2},{points:roadFence,h:2.2},...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>{const [x,z]=corner(p*2.45,q*2.2);return {points:[[x-.08,z],[x+.08,z]],h:3}})]

export function guestCourt(scene,light){
 const s=parts(),{frame,box}=s
 const black=[.205,.207,.217],cap=[.26,.262,.27],seam=[.1,.1,.106],kerb=[.52,.525,.533],white=[.8,.8,.8]
 const run=(line,k)=>{
  for(let i=1;i<line.length;i++){
   const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=frame(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]))
   box(f,-.06,l+.06,0,2.16,-.06,.06,black)
   box(f,-.07,l+.07,2.16,2.2,-.08,.08,cap)
   // 板の継ぎ目。807-1の横の筋が1本と、縦は約2mごとの柱の位置。
   for(const q of [-1,1]){
    box(f,0,l,1.09,1.105,q>0?.06:-.065,q>0?.065:-.06,seam)
    for(let n=Math.max(1,Math.round(l/2)),j=0;j<n;j++)box(f,j*l/n,j*l/n+.02,.02,2.16,q>0?.06:-.065,q>0?.065:-.06,seam)
   }
   if(k)box(f,-.06,l+.06,0,.12,.16,.62,kerb)
  }
 }
 run(westFence,1);run(roadFence,0)
 // 小屋。平らな白い屋根と細い柱4本。中の造りは実写でも暗くて読めないので置かない。
 const {x,z,a,w,d,h}=booth,f=frame(x,z,a)
 box(f,-w/2,w/2,h-.28,h,-d/2,d/2,white)
 for(const p of [-1,1])for(const q of [-1,1])box(f,p*2.45-.06,p*2.45+.06,0,h-.28,q*2.2-.06,q*2.2+.06,white)
 const m=s.mesh(light,'迎賓館のまわりの塀と白い屋根の小屋',scene);scene.add(m);return m
}
