// 三菱未来館の前庭の高さ。大阪市の空中写真と床の塗り（ext-mirai-garden.js）では平らだが、実物は広場の溝から入口へ約0.25m上がり、
// 西の退場路の踊り場（高さ0.48m）まで、ごく緩い坂でつながる。坂の両側には、約0.88mおきの白い柱と横桟1本の手すりが立つ。
// 根拠: 協会の360度実写154番。手すりの柱25本の足元の向きと、坂の縁の線から、高さを1本ずつ計算した（東で0.27m、西で0.48m）。
// 153番から測った傾きも約0.01m毎mで一致する。東の店へ向かう道の高さ（東へ約7mで0になる）は、遠くの2点からの推定。
import {workbench} from './facility-kit.js'
const HIGH=.48,ENTRY=.25
// 3点ずつの [X, Z, 高さ]。歩く高さ、床、芝の株、手すりの足元を、すべてここから読む。
const north=[[527.4,-34.98,0],[534.1,-35.87,0]],mid=[[527.6,-28.8,ENTRY],[534.35,-28.6,ENTRY]],stair=[[527.6,-25.55,ENTRY],[534.35,-25.55,ENTRY]]
// 坂はX511でほぼ上がりきる。
const BEND=511,rampA=[[BEND,-26.53,.46],[527.6,-28.8,ENTRY],[527.6,-24.9,ENTRY],[BEND,-22.45,.46]],rampB=[[504.84,-25.69,HIGH],rampA[0],rampA[3],[506.97,-21.86,HIGH]]
const store=[[534.3,-30,.195],[541,-30.75,0],[541,-26.5,0],[534.35,-25.55,ENTRY],[534.35,-28.6,ENTRY]]
const fan=p=>p.slice(2).map((q,i)=>[p[0],p[i+1],q])
export const paved=[...fan([north[0],north[1],mid[1],mid[0]]),...fan([mid[0],mid[1],stair[1],stair[0]]),...fan(rampA),...fan(rampB),...fan(store)]
// 芝は床より少し低い。北の縁は広場の高さのまま。
export const meadow=[[[502.1,-31.5,0],[527.4,-34.5,0],[527.6,-28.8,.22]],[[502.1,-31.5,0],[527.6,-28.8,.22],[511,-26.53,.40]],[[502.1,-31.5,0],[511,-26.53,.40],[504.9,-25.7,.42]],[[534.1,-35.5,0],[541,-30.74,0],[534.3,-30,.17]]]
const at=(tris,x,z)=>{for(const [a,b,c] of tris){
 const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]),u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(z-a[1]))/d,w=((b[0]-a[0])*(z-a[1])-(x-a[0])*(b[1]-a[1]))/d
 if(u>=-1e-4&&w>=-1e-4&&u+w<=1.0001)return a[2]+u*(b[2]-a[2])+w*(c[2]-a[2])}
 return null}
export const miraiFore=(x,z)=>x<502||x>541.1||z< -36||z> -21.8?null:at(paved,x,z)??at(meadow,x,z)
// 手すり2列 [始め, 終わり]。柱は実写で約0.88mおき。
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export const foreRails=[[[526.1,-28.53],[505.25,-25.69]],[[525.7,-24.72],[507.3,-22.0]]]
export const foreRailBlocks=foreRails.map(points=>({points,h:1.05}))
export const posts=foreRails.flatMap(([a,b])=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.882);return Array.from({length:n+1},(_,i)=>lerp(a,b,i/n))})
// 入口の点字の鋲。広場側の丁字に丸い鋲、続いて4本の線。高さの分だけ、真上図の読みを手前へ戻した。
export const dots=[...Array.from({length:75},(_,i)=>{const c=i%15,r=Math.floor(i/15);return [528.81+.0605*c+.009*r,-35.005-.0095*c+.062*r]}),...Array.from({length:25},(_,i)=>{const c=i%5,r=Math.floor(i/5);return [529.165+.064*c+.004*r,-34.735-.004*c+.064*r]})]
export const bars={from:[529.3,-34.42],to:[529.5,-27.85],gap:.079}
export function miraiForecourt(scene,light){
 const kit=workbench(scene,light,'三菱未来館の前庭の坂と手すり',522,-29,24,()=>0),concrete=0x9fa3a8,edge=0x8d9196,pipe=0xd9dcdd,stud=0x55585b
 const up=p=>{const [a,b,c]=p,d=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);kit.surface(p,d>0?[0,1,2]:[0,2,1],concrete)}
 const y=(x,z)=>at(paved,x,z)??0
 for(const t of paved)up(t.map(([x,z,h])=>[x,h+.014,z]))
 // 床の縁。南は半地下のすり鉢へ張り出すので、深めに下ろす。両面を作り、向きに頼らない。
 for(const [p,q,low] of [[rampA[0],rampA[1],-.02],[rampB[0],rampA[0],-.02],[rampA[3],rampA[2],-.6],[rampB[3],rampA[3],-.3],[north[0],mid[0],-.02],[north[1],store[0],-.02],[store[0],store[1],-.02],[store[2],store[3],-.6],[rampA[2],stair[0],-.6]]){
  const f=[[p[0],p[2]+.014,p[1]],[q[0],q[2]+.014,q[1]],[q[0],low,q[1]],[p[0],low,p[1]]];kit.surface(f,[0,1,2,0,2,3],edge);kit.surface(f,[0,2,1,0,3,2],edge)
 }
 for(const [x,z] of posts)kit.pipe([x,y(x,z),z],[x,y(x,z)+1.04,z],.023,pipe,'普通',8)
 for(const [a,b] of foreRails){const m=lerp(a,b,(a[0]-BEND)/(a[0]-b[0]));for(const [p,q] of [[a,m],[m,b]])kit.pipe([p[0],y(...p)+.78,p[1]],[q[0],y(...q)+.78,q[1]],.023,pipe,'普通',8)}
 // 鋲は低い八角の粒、線は幅約3cmの低い棒
 for(const [x,z] of dots){const h=y(x,z)+.014,ring=Array.from({length:6},(_,i)=>[x+.011*Math.sin(i*Math.PI/3),h+.004,z+.011*Math.cos(i*Math.PI/3)]);kit.surface(ring,[0,1,2,0,2,3,0,3,4,0,4,5],stud)}
 const [f,t]=[bars.from,bars.to],l=Math.hypot(t[0]-f[0],t[1]-f[1]),e=[(t[0]-f[0])/l,(t[1]-f[1])/l],n=Math.round(l/.3)
 for(let i=0;i<n;i++)for(let k=0;k<4;k++){
  const o=(k-1.5)*bars.gap,c=(s,w)=>{const x=f[0]+e[0]*s-e[1]*w,z=f[1]+e[1]*s+e[0]*w;return [x,y(x,z)+.0185,z]},a=i*l/n+.006,b=(i+1)*l/n-.006
  kit.surface([c(a,o-.014),c(b,o-.014),c(b,o+.014),c(a,o+.014)],[0,2,1,0,3,2],stud)
 }
 return kit.end()
}
