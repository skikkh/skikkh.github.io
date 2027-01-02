// 東ゲートの北の広場（門の前から夢洲駅まで）の舗装の粒と、施工の継ぎ目。
// 形は大阪市の2025年の空中写真（1画素約0.4m、Z-330より南だけ）で読んだ。誤差は0.5m前後。
// 広場が平らな灰色の細かい骨材の舗装であることは、W54の壁際の来場者の写真（nabesan7、IMG_4505）でも確かめた。
// 色は既存の walkFine のまま。新しい色は作っていない。
// 広場の細い白線は、可動柵の列か塗装かを確かめられないので描いていない。
// 施工の継ぎ目。門の座標（広場から見て右が正の横、奥行き）で、空中写真に暗い線として通る位置。m。
export const joints=[-82.8,-75.6,-60.6,-50.1,-38.5,-17.8,7.8,15.1,36.4,45,57.1]
// lateral, depth, p, micro, grit は approach-paving.js の値。同じ画像の1.2mごとの繰り返しが
// 格子に見えるので、向きと大きさの違う2枚を重ね、画素より細かくなる距離で平均へ戻す。
export const northAsphalt=`
   if(east){
     vec2 nq=mat2(.829,.559,-.559,.829)*p.xz,nr=mat2(.342,.94,-.94,.342)*p.xz;
     float npx=length(fwidth(p.xz)),nNear=1.-smoothstep(.012,.09,npx);
     float nMix=.5*texture2D(grain,nq*1.93).r+.5*texture2D(grain,nr*3.17+.37).r-.46555;
     float nWide=.6*texture2D(grain,nq*.0231).g+.4*texture2D(grain,nr*.0587).g-.54802;
     float nCut=0.;
     ${joints.map(x=>`nCut=max(nCut,1.-smoothstep(.011,.013+npx,abs(lateral-(${x.toFixed(1)}))));`).join('\n     ')}
     nCut*=min(1.,.024/max(npx,.0001))*smoothstep(51.9,52.1,depth);
     float nRow=(1.-smoothstep(.011,.013+npx,abs(depth-136.5)))*min(1.,.024/max(npx,.0001))*(1.-smoothstep(5.9,6.1,lateral));
     asphalt=walkFine*(1.+.30*nNear*nMix+.09*nWide)*(1.-.30*max(nCut,nRow));
   }
`
