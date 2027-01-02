// セルビア館（36-2）の北側の壁際。扉3枚の丸い札、小さい灯り、搬入口の横の札、淡い帯の板、消火の白い箱、濃淡の石敷き、搬入口の前の斜路。
// 位置: 協会の360度実写546の画素を壁の面へ写し、543との方位の交点で確かめた（箱と扉の左右は0.2m以内で一致）。
// 開館中の姿と色: 読売テレビの動画（2025年10月6日10時ごろ、晴れ、548〜552秒）と、360度実写543・546の両方に写る物だけを作った。
// 立ち入り止めの柱と鎖、三角コーン、鉢植え、黒い台車は動画に写らないので作っていない。石の1つずつの形と並びは近似。
import {registerPart,part} from './ext-c-one.js'
import {workbench} from './facility-kit.js'
// u は壁の東の端からの距離、o は壁から手前への距離。
export const A=[-206.3,-178.1],B=[-234.5,-180.4],reach=2.7,rise=.16
const L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L
export const at=(u,o)=>[A[0]+dx*u-dz*o,A[1]+dz*u+dx*o],uo=(x,z)=>[(x-A[0])*dx+(z-A[1])*dz,-(x-A[0])*dz+(z-A[1])*dx]
export const doors=[[10.48,11.6],[15.95,17.1],[17.95,19.06]],sill=.22,lintel=2.41
export const lamps=[5.58,9.62,13.49,17.8]
// 淡い帯の板 [左, 右, 下, 上]。上下の列で互い違いになる。
export const bands=[[5.33,10.15,4.57,5.1],[13.1,15.38,4.57,5.1],[.1,5.2,8.1,8.6],[10.1,15.38,8.1,8.6]]
export const cabinet={u:[27.55,28.47],small:[27.16,27.55],o:[.45,.8],y:[.17,1.66],low:.72}
export const ramp=[1.1,4.75],stones=[[-1.2,1.1,0],[4.75,28.35,0],[28.35,30.8,1]],rim=2.2
const LIGHT=0xa3a5b0 // 隣の広場の舗装と同じ色みで、少しだけ明るい
// 館の角（u=28.35）を過ぎたら、1mかけて広場の高さへ下げる。
const corner=28.35,tall=(o,u=0)=>rise*Math.max(0,1-o/reach)*Math.min(1,Math.max(0,1-(u-corner)))
// 歩く高さ。範囲の外は 0。
export const northLevel=(x,z)=>{const [u,o]=uo(x,z);return o>=0&&o<reach&&(u>=ramp[0]&&u<=ramp[1]||stones.some(([a,b])=>u>=a&&u<=b))?tall(o,u):0}
registerPart('まだら石',`
      base=tint*col;gloss=.05;
      {vec2 mixAt=vec2(dot(P.xz,vec2(-.99669,-.0813)),dot(P.xz,vec2(.0813,-.99669)));mixAt+=.07*sin(mixAt.yx*vec2(9.1,4.3)+vec2(1.3,.4))+.035*sin(mixAt.yx*vec2(23.,17.)+vec2(.2,2.1));
       vec2 mixCell=mixAt/vec2(.55,.27),mixId=vec2(0.);float mixA=9.,mixB=9.;
       for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=floor(mixCell)+vec2(float(i),float(j)),h=fract(sin(vec2(dot(g,vec2(127.1,311.7)),dot(g,vec2(269.5,183.3))))*43758.5453),d=g+.12+.76*h-mixCell;float r=dot(d,d);if(r<mixA){mixB=mixA;mixA=r;mixId=g;}else mixB=min(mixB,r);}
       float mixPx=max(fwidth(mixAt.x)/.55,fwidth(mixAt.y)/.27),mixNear=1.-smoothstep(.35,1.2,mixPx),mixTone=fract(sin(dot(mixId,vec2(12.9898,78.233)))*43758.5453),mixEdge=smoothstep(.03,.11+mixPx,sqrt(mixB)-sqrt(mixA));
       float mixDark=mix(.50,step(mixTone,.62)*mixEdge,mixNear);
       base*=mix(1.,.62+.06*mixNear*(fract(mixTone*7.3)-.5),mixDark);
       base*=.95+.08*texture2D(grain,P.xz*.9).r;}`)
export function serbiaNorth(scene,light,ground){
 const kit=workbench(scene,light,'セルビア館の北側の扉と箱と石敷き',-220,-180,34,ground)
 const line=(l,r,b,t,o,d,c,k)=>kit.strip(at(l,o),at(r,o),b,t,d,c,k)
 const knob=(u,y,o0,o1,r,c)=>{const p=at(u,o0),q=at(u,o1);kit.pipe([p[0],y,p[1]],[q[0],y,q[1]],r,c,'普通',16)}
 // 曲がった壁の側の扉2枚。続いた1本の足元の台に載る。
 for(const [l,r]of doors.slice(1)){
  line(l+.07,r-.07,sill,lintel-.07,.03,.05,0x8b8d98)
  for(const [a,b,c,d]of [[l,l+.07,sill,lintel],[r-.07,r,sill,lintel],[l,r,lintel-.07,lintel]])line(a,b,c,d,.05,.09,0x9a9ca4)
  line(r-.2,r-.18,1.08,1.26,.08,.05,0xc9cdce)
 }
 line(doors[1][0]-.35,doors[2][1]+.2,.1,sill,.15,.30,0x83868a)
 for(const [i,[l,r]]of doors.entries())knob((l+r)/2,1.76,i?.05:.14,i?.07:.158,.065,0x2c2e33)
 // 壁の小さい灯り。黒い受けと丸い頭。
 for(const u of lamps){const o=u<15.5?.10:.02;knob(u,2.6,o,o+.05,.035,0x2f3438);knob(u,2.585,o+.05,o+.15,.07,0x24282b)}
 // 換気口の丸い頭（曲がった壁）
 {const p=at(19.55,.02),q=at(19.55,.16);kit.pipe([p[0],2.3,p[1]],[q[0],2.27,q[1]],.14,0xd6d9d9,'普通',20);const s=at(19.55,.2);kit.pipe([q[0],2.27,q[1]],[s[0],2.24,s[1]],.10,0xb9bdbe,'普通',18)}
 // 搬入口の東の、壁の札
 line(.58,.88,1.78,2.14,.125,.02,0x33373b)
 // 下の板と上の板の境、淡い帯の板
 for(const y of [4.565,5.11,8.09,8.61])line(.08,15.4,y-.005,y+.005,.114,.008,0x9c9b99)
 for(const [l,r,b,t]of bands)line(l,r,b,t,.114,.014,0xcac8c5)
 // 消火の白い箱。字は文字の担当。
 {const {u:[l,r],small:[a,b],o:[i,f],y:[lo,hi],low}=cabinet,w=0xd9d9d7,m=(i+f)/2,d=f-i,n=.012
  line(l+.02,r-.02,lo-.06,lo+.07,m,d-.04,0x85888b);line(a+.02,b,lo-.06,lo+.07,m,d-.04,0x85888b)
  kit.strip(at(l,m),at(r,m),lo+.07,hi-.03,d,w,'普通',true);line(l-.02,r+.02,hi-.03,hi,m,d+.05,0xcfcfcd);line(a,b-.005,lo+.07,low,m,d-.03,w)
  line(l+.03,r-.03,1.332,1.34,f+.002,.006,0x8f9192);line(l+.03,l+.038,lo+.1,1.332,f+.002,.006,0x8f9192);line(r-.038,r-.03,lo+.1,1.332,f+.002,.006,0x8f9192);line(r-.12,r-.09,.80,.94,f+n,.03,0x9a9d9e)
  knob((l+r)/2-.02,1.49,f-.01,f+.02,.055,0x8d8f90);knob((l+r)/2-.02,1.49,f+.02,f+.06,.042,0xa02a26);line((l+r)/2-.14,(l+r)/2+.14,1.2,1.28,f+.004,.006,0xb5312b);line(a+.05,b-.06,low-.12,low-.05,f-.011,.006,0xb5312b)
  line(r,r+.09,.92,1.04,m+.04,.10,0xb4b7b8)}
 // 石敷き、外の縁の帯、斜路。壁へ向かって約16cm上がる。
 const lay=(u0,u1,o0,o1,color,name)=>{const n=Math.max(1,Math.ceil((u1-u0)/(u0<corner?2:.25))),P=[],F=[];for(let i=0;i<=n;i++)for(const o of [o1,o0]){const [x,z]=at(u0+(u1-u0)*i/n,o);P.push([x,.036+tall(o,u0+(u1-u0)*i/n),z])}
  for(let i=0;i<n;i++){const k=i*2;F.push(k,k+1,k+2,k+2,k+1,k+3)}kit.surface(P,F,color,name)}
 for(const [a,b,c]of stones){lay(a,b,c,rim,LIGHT,'まだら石');lay(a,b,rim,reach,LIGHT,'素地')}
 // 角の外側の、石敷きの横の面
 for(let i=0;i<4;i++){const u=corner+i*.25,v=u+.25,p=at(u,1),q=at(v,1);kit.surface([[p[0],.036+tall(1,u),p[1]],[p[0],.02,p[1]],[q[0],.02,q[1]],[q[0],.036+tall(1,v),q[1]]],[0,1,2,0,2,3,0,2,1,0,3,2],LIGHT,'素地')}
 lay(ramp[0],ramp[1],0,reach,0x9a9ca6,'素地')
 const item=kit.end();for(const m of item.group.children)if(m.name==='まだら石'||m.name==='素地')part(m.material,m.name)
 return item
}
