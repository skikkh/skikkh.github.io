// 風の広場マーケットプレイスD（会場25-2、L75、WC02）の北の角のトイレの入口まわり。
// 来場者の昼の写真（2025-04-16、薄曇り）から撮影位置を解いて測った。平均のずれ1.7画素。寸法の基準は30cm角の点字ブロック。
// 協会の360度実写266（Kaze-21、夕方の曇り）でも撮影位置を解いて確かめた。向きの差は平均0.25度。箱の幅、柵の3本の足、口の奥の枠と灯はこちらで測った。
// a は北の角から北東の壁に沿って奥（南東）へ、q は壁から外へのm。壁と屋根は ext-grand-court.js。
import {workbench} from './facility-kit.js'
import {guideBoard} from './ext-w-guide-maps.js'
import {facilityGuide,facilitySize,toiletBoard} from './ext-w-toilet-board.js'
import {mark} from './ext-w-grand-mark.js'
import {front} from './ext-grand-court.js'
import {surfaces} from './ext-w-metal.js'
const C=.8327,S=.5538
export const northPos=(a,q)=>{const u=a-21.3,v=-14.6-q;return [-650+u*C-v*S,-543+u*S+v*C]}
export const northUV=(x,z)=>[(x+650)*C+(z+543)*S+21.3,(x+650)*S-(z+543)*C-14.6]
export const northDoor=[.71,2.29],northTop=2.5
// 案内板は L77 と同じ型（0.604×1.475m）。動画 viVzYGfvKVc の11280秒から撮影位置を解き、下端0.61m、上端2.09mと測った。
const sign=[.035,.639,.615,2.09]
// 点字ブロックの曲がり角。l は枝の向き、k は壁へ寄る向き。どちらも m。
const turnAt=[-1.866,1.558],T=.0671
export const blockAt=(k,l)=>[turnAt[0]-k*Math.sin(T)+l*Math.cos(T),turnAt[1]-k*Math.cos(T)-l*Math.sin(T)]
export const grandToilet={
  groups:[25],
  build(scene,light,ground){
    const [X,Z]=northPos(1.5,1),kit=workbench(scene,light,'グランドフードコートの棟 北の角のトイレ',X,Z,22,ground)
    const P=(a,q,y)=>{const [x,z]=northPos(a,q);return [x,y,z]},g0=(a,q)=>ground(...northPos(a,q))
    const box=(a0,a1,y0,y1,q0,q1,c,kind='普通')=>kit.strip(northPos(a0,(q0+q1)/2),northPos(a1,(q0+q1)/2),y0,y1,q1-q0,c,kind)
    const quad=(list,lift,c)=>kit.surface(list.map(([a,q])=>P(a,q,g0(a,q)+lift)),[0,1,2,0,2,3,0,2,1,0,3,2],c,'普通')
    const flat=(a0,a1,q0,q1,lift,c)=>quad([[a0,q0],[a1,q0],[a1,q1],[a0,q1]],lift,c)
    const pipe=(p,q,r,c,n=16)=>kit.pipe(P(...p),P(...q),r,c,'普通',n)
    const dark=0x2b2c2f,grey=0x4b4d51,pale=0x78776f
    // 入口。濃い枠、奥の抱きは濃い灰青で奥行0.52m、その奥は淡い壁と引き戸。中は写真に写る手前だけで行き止まり。
    const [a,b]=northDoor,h=northTop,deep=-1.55
    for(const m of [a-.03,b+.03])kit.strip(northPos(m,.02),northPos(m,-.05),0,h+.03,.05,dark)
    box(a-.055,b+.055,h,h+.03,-.05,.02,0x6d6f72)
    kit.strip(northPos(b+.02,-.05),northPos(b+.02,-.515),0,h,.05,0x3a4046);kit.strip(northPos(a-.02,-.05),northPos(a-.02,-.515),0,h,.05,0x3a4046)
    kit.strip(northPos(b+.02,-.515),northPos(b+.02,-.70),0,h,.06,pale,'灯の下');kit.strip(northPos(b+.035,-.70),northPos(b+.035,-1.12),0,h,.05,pale,'灯の下')
    // 戸の先は左へ開き、奥の壁は暗い（実写266。奥行と左の端は推定）。
    const side=3.0,dim=0x55545a
    box(b+.06,side,0,h,-1.12,-1.08,dim,'灯の下');kit.strip(northPos(side,-1.08),northPos(side,deep),0,h,.05,dim,'灯の下');box(b,side,h-.02,h,deep,-1.12,0xc9c8c0,'灯の下');flat(b,side,deep,-1.12,.011,0x8a8983)
    kit.strip(northPos(a-.02,-.515),northPos(a-.02,deep),0,h,.05,pale,'灯の下')
    box(a-.05,side+.03,0,h,deep-.05,deep,dim,'灯の下');box(a,b,h-.02,h,deep,-.05,0xc9c8c0,'灯の下')
    kit.strip(northPos(b-.012,-.735),northPos(b-.012,-.765),1.02,1.15,.03,0x1f2022)
    // 奥の壁の黒い枠（中身は読めないので地だけ）と、天井の細い灯り
    box(2.07,2.40,1.59,2.0,deep,deep+.03,0x141416);box(2.11,2.36,1.63,1.96,deep+.03,deep+.032,0x3a3b3d)
    box(1.45,2.0,h-.05,h-.02,-1.05,-1.0,0xf2efe6,'灯')
    flat(a,b,deep,.03,.011,0x8a8983)
    kit.collide(northPos(a,-.12),northPos(b,-.12),.1)
    // 縦長の案内板
    box(...sign,0,.034,0x262629)
    // 竪樋。軒から出て、途中で壁へ寄る。明るい継ぎ目が2本。
    pipe([2.45,.365,3.35],[2.45,.365,2.78],.08,grey);pipe([2.45,.365,2.78],[2.45,.155,2.52],.08,grey);pipe([2.45,.155,2.52],[2.45,.155,.02],.092,grey)
    pipe([2.45,.365,2.80],[2.45,.365,2.75],.088,0x54565a);for(const y of [2.4,1.86])pipe([2.45,.155,y],[2.45,.155,y+.016],.095,0xa9abad)
    // 軒下の黒い太い管。壁から出て上がり、奥へ走る。
    const fat=0x1f1f22
    pipe([.85,0,2.76],[.85,.17,2.76],.078,fat);pipe([.85,.17,2.72],[.85,.17,3.17],.075,fat);pipe([.85,.17,3.13],[4.85,.19,3.04],.075,fat)
    pipe([.85,.17,2.70],[.85,.17,2.80],.088,fat);for(const s of [1.6,3.1])box(s,s+.03,3.0,3.2,0,.26,0x3b3c3f)
    // 投光器
    pipe([.9,0,2.98],[.9,.2,2.98],.012,0x8f8d86,8);pipe([.93,.23,2.94],[.88,.39,2.88],.055,0xd2cab4)
    // 角い黒い管が箱へ下りる。箱は淡い灰色のコンクリートの台に載る。
    box(4.79,4.91,.12,3.1,.13,.26,fat)
    box(3.45,3.92,.17,1.60,.2,.66,0x4a4c4e);box(3.444,3.45,.23,1.54,.235,.625,0x55575a);box(3.41,3.96,1.60,1.63,.16,.70,0x3a3b3d)
    for(const s of [3.47,3.84])for(const q of [.22,.58])box(s,s+.06,.12,.17,q,q+.06,0x1b1b1d)
    // 赤い札は字が読めないので地だけ。取っ手と小さい白い札。
    box(3.58,3.80,1.01,1.11,.66,.664,0xb02a2c);box(3.865,3.89,1.36,1.46,.66,.664,0xc9c9c6);pipe([3.74,.66,1.42],[3.74,.685,1.42],.018,0x1b1b1d,12)
    box(3.12,4.95,0,.12,.14,.79,0xa9a79f)
    // 箱の手前を守る黒い管の柵
    for(const q of [.22,.53,.75])pipe([3.1,q,.02],[3.1,q,.91],.026,0x222326,12);pipe([3.1,.195,.91],[3.1,.775,.91],.03,0x222326,12)
    // 換気の覆い5つ。上が丸い。位置は実写266で竪樋との差から測った。
    for(const [m,w]of [[2.95,.075],[4.0,.09],[6.15,.1],[6.95,.09],[7.98,.09]]){box(m-w,m+w,2.63,2.74,0,.2,0x2e2f32);pipe([m,0,2.74],[m,.2,2.74],w,0x2e2f32,20);box(m-w+.01,m+w-.01,2.61,2.63,.02,.18,0x17181a)}
    pipe([9.15,.09,0],[9.15,.09,3.35],.06,grey);for(const y of [1.55,2.45])pipe([9.15,.09,y],[9.15,.09,y+.016],.063,0xa9abad)
    // 足元の溝。3本の細い格子。角ます、奥のます、台の外の溝。
    const steel=0x858c8d,slot=0x3a3f41
    const slots=(list,n)=>{ // 四隅 [手前の壁側,奥の壁側,奥の外側,手前の外側]
      quad(list,.011,steel);const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
      for(let i=0;i<n;i++){const t=(i+.22)/n,w=(i+.80)/n;quad([mix(list[0],list[3],t),mix(list[1],list[2],t),mix(list[1],list[2],w),mix(list[0],list[3],w)],.0135,slot)}
    }
    slots([[-.26,.09],[2.12,.09],[2.12,.36],[-.26,.36]],3)
    const west=(along,out)=>[along*.2714-out*.9625,-along*.9625-out*.2714] // 北西の壁に沿う長さと、壁からの距離
    slots([west(-.02,.33),west(6.2,.33),west(6.2,.58),west(-.02,.58)],3)
    const grate=(a0,a1,q0,q1)=>{flat(a0,a1,q0,q1,.0115,0xa3a9a9);flat(a0+.03,a1-.03,q0+.03,q1-.03,.0125,0x33383a);for(let s=a0+.05;s<a1-.04;s+=.03)flat(s,s+.009,q0+.03,q1-.03,.0145,0x7b8284);for(let q=q0+.09;q<q1-.05;q+=.1)flat(a0+.03,a1-.03,q,q+.007,.0148,0x8b9293)}
    grate(-.91,-.275,.25,.90);grate(2.135,2.755,.15,.74);slots([[2.15,.80],[4.98,.80],[4.98,1.04],[2.15,1.04]],3)
    // 点字ブロック。列は tactile.js。曲がり角の4枚と、入口前の8枚、黒い縁。
    const yellow=0x9b8069,ridge=0xa38870,rubber=0x242426
    const patch=(k0,k1,l0,l1,lift,c)=>quad([blockAt(k0,l0),blockAt(k0,l1),blockAt(k1,l1),blockAt(k1,l0)],lift,c)
    const tile=(k,l)=>{
      patch(k+.002,k+.298,l+.002,l+.298,.0245,yellow)
      for(let i=0;i<5;i++)for(let j=0;j<5;j++){const p=blockAt(k+.03+i*.06,l+.03+j*.06),y=g0(...p)+.0245;kit.pipe(P(...p,y),P(...p,y+.005),.0105,ridge,'普通',6)}
    }
    const rim=list=>list.forEach(v=>patch(...v,.0215,rubber))
    rim([[-.09,0,-.09,.69],[0,.69,-.09,0],[.6,.69,.3,.69],[.3,.6,.6,.69]])
    for(const k of [0,.3])for(const l of [0,.3])tile(k,l)
    const L=1.76;rim([[-.09,0,L-.09,L+.69],[0,.3,L+.6,L+.69],[.3,.99,L-.13,L-.04],[.9,.99,L-.04,L+.95],[.21,.9,L+.86,L+.95],[.21,.3,L+.69,L+.86]])
    for(const l of [0,.3])tile(0,L+l);for(const k of [.3,.6])for(const l of [-.04,.26,.56])tile(k,L+l)
    for(const k of [-.09,.3])patch(k,k+.09,.69,L,.0125,rubber) // 入口への列の両側
    kit.collide(northPos(3.08,.46),northPos(4.95,.46),.66)
    const item=kit.end();surfaces(item.group,['灯の下'],{fill:.10})
    const [s0,s1,y0,y1]=sign,[m0,m1,h0,h1]=mark.map,at=item.group.position
    item.group.add(guideBoard(light,[P(s1,.0365,y0),P(s0,.0365,y0),P(s0,.0365,y1),P(s1,.0365,y1)],[540,1271],p=>toiletBoard(p,'L75'),'北の角のトイレの案内板',at),
      guideBoard(light,[[m0,h0],[m1,h0],[m1,h1],[m0,h1]].map(([a,y])=>front.at(a,y,.052)),facilitySize,facilityGuide,'棟の施設案内の板',at))
    return item
  }
}
