// ウズベキスタン館（C18、36群）の屋上の木組みの色。uzbekBrick の式に差し込む。
// 元の写真面は淡い黄緑の肌色で、実物より明るく黄色い。2種類の資料で、三角の組子は灰色、柱は暗い赤茶と一致した。
//  組子 協会の360度実写 RU-out22 (141,127,145)、RU-out23 (131,116,126)。読売テレビの動画 2025-10-06 の512秒 (72,71,77)、520秒 (97,95,100)
//  柱は光を受けた画面の色が 1.02:1:1.0 と青黒くなっていた。360度実写541 1.17:1:.94、動画530秒 1.25:1:.87、写真 7月16日 1.25:1:.75、8月5日 1.09:1:.96 に合わせ直した。
//  柱   同 RU-out22 (109,92,102)、RU-out23 (71,53,53)。動画512秒 (89,71,73)、520秒 (95,81,78)
// 明るさは動画の中の煉瓦の壁との比からの推定。奥の焦げ茶の壁、青灰色の床、煉瓦、扉、窓は変えない。
export const timber={grid:[.645,.600,.615],post:[.640,.532,.490]}
const roof='if(P.y>4.80&&uzbekWithin>.5&&base.r>base.b+.05&&base.g>base.b){'
const v=c=>`vec3(${c.map(n=>n.toFixed(3)).join(',')})`
export const timberCode=()=>`float uzRestTone=dot(base,vec3(.3,.5,.2));
      // 元の写真面の明るさは、柱 .89、組子 .70〜.78、奥の壁 .42。
      float uzRestMask=step(4.80,P.y)*step(.5,uzbekWithin)*smoothstep(.50,.60,uzRestTone)*step(base.b+.05,base.r)*step(base.b,base.g);
      // 外周の梁の側面は元の写真が白く、上の条件から漏れていた。高さと位置で拾う。
      float uzRestIn=min(min(uzbekFront,uzbekEast),uzbekPlan.y);
      uzRestMask=max(uzRestMask,step(9.55,P.y)*step(-1.6,uzRestIn));
      if(uzRestMask>.001){
        float uzRestPost=max(1.-smoothstep(9.50,9.60,P.y),smoothstep(.80,.86,uzRestTone)*step(.02,uzRestIn));
        vec2 uzRestAt=abs(n.y)>.5?P.xz*vec2(3.1,2.7):vec2((P.x+P.z)*5.3,P.y*.6);
        vec3 uzRestWood=mix(${v(timber.grid)},${v(timber.post)},uzRestPost);
        base=mix(base,uzRestWood*(.88+.26*texture2D(grain,uzRestAt).r),uzRestMask);
      }
      // 木組みの下、中央の円い部屋の暗い屋根。元は真上の写真で、梁の色と影がまだらに写り込んでいた。色は梁の間に見える暗い青灰色のまま。
      if(n.y>.9&&P.y>8.7&&P.y<8.95&&uzbekWithin>.5){base=vec3(.225,.265,.300)*(.94+.12*texture2D(grain,P.xz*.37).r);uzRestMask=1.;}
      `
export function withTimber(brick){
 if(brick.split(roof).length!==2)throw Error('ウズベキスタン館の屋上の木の行が見つからない')
 return brick.replace(roof,()=>timberCode()+roof.replace('if(','if(uzRestMask<.5&&'))
}
