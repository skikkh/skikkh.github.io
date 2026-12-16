import {notStock} from './collar.js'
// 地上植樹候補のうち、会場点群で支柱や面の輪郭を追える座標だけを除く。
// grove.json の元の座標を使う。近くの樹木には距離判定を広げない。
export function avenueNonTree(x,z){
  if(notStock(x,z))return true
  if(x>0){
    // リング55番柱外側の斜格子、東ゲート連絡路の柱2本
    return x===325.854&&z===-130.926 ||
      x===439.243&&z===-82.322 || x===258.241&&z===-100.916
  }
  if(x===-493.07&&z===-205.718)return true
  // 西交通南。舗装上の縦長の面2枚に重なる3候補。上に張り出す隣の樹木は残す。
  if(z> -321&&z< -318)return x===-693.061&&z===-320.49 ||
    x===-693.955&&z===-319.585 || x===-694.149&&z===-318.583
  // 西交通東。上屋の端にある支柱と低い仕切り、案内面。
  return z< -496&&z> -502&&(
    x===-600.178&&z===-501.85 || x===-603.878&&z===-501.828 ||
    x===-601.566&&z===-499.942 || x===-599.157&&z===-498.457 ||
    x===-598.145&&z===-496.563)
}

// 既存の有効判定に 2（舗装）を予約。高さ・密度を消すと同じ区画の乱数列がずれる。
// 描画前の格子集計で一度だけ行う。高さのある盛土は対象外。
export function avenuePaving(cells,key){
  function clip(a,b,east){
    const t=cells.get(key(a,b))
    if(!t?.interior)return
    for(let i=0;i<t.interior.length;i++){
      if(!t.data[4*i]||t.data[4*i+2])continue
      const x=t.x+(i%40)/5,z=t.z+Math.floor(i/40)/5
      if(east){
        // 06OC95892C。斜格子の直下に独立した28格子。
        if(x>=326.8&&x<=328.4&&z>=-130.8&&z<=-130)t.interior[i]=2
      }else{
        // 06OC95764E。植込みの手前に沿う舗装とその上の柵。南側の植樹帯は残す。
        const u=x+707.259,v=z+321.881
        const along=.83137639*u+.55570973*v,across=.83137639*v-.55570973*u
        if(along>=-2&&along<=12&&across>=-2&&across<=.55)t.interior[i]=2
      }
    }
  }
  clip(-89,-41,false)
  clip(-89,-40,false)
  clip(-88,-40,false)
  clip(40,-17,true)
  clip(41,-17,true)

  // 同じ植樹帯の株元で舗装が露出する箇所。断面の地表反射と高さ層が
  // 周囲の植樹床に続く20cm格子のみ。既存の表土を使い、草や比高は足さない。
  function bare(z,x0,x1){
    const b=Math.floor(z/40)
    for(let x=x0;x<=x1;x++){
      const a=Math.floor(x/40),t=cells.get(key(a,b))
      if(!t?.interior)continue
      const i=4*(x-a*40+(z-b*40)*40)
      if(!t.data[i]&&!t.data[i+1]&&!t.data[i+2])t.data[i]=4
    }
  }
  bare(-673,1638,1642)
  bare(-672,1638,1643)
  bare(-671,1639,1643)
  bare(-670,1639,1643)
  bare(-669,1639,1643)
  bare(-668,1640,1643)
  bare(-667,1641,1641)
  bare(-1605,-3486,-3486)
  bare(-1604,-3487,-3486)
  bare(-1603,-3489,-3486)
  bare(-1602,-3491,-3485)
  bare(-1601,-3492,-3484)
  bare(-1600,-3493,-3484)
  bare(-1599,-3493,-3484)
  bare(-1598,-3494,-3484)
  bare(-1597,-3493,-3485)
  bare(-1596,-3493,-3486)
  bare(-1595,-3492,-3486)
  bare(-1594,-3491,-3488)
}

// 植樹床だけ。表土を合成した後に舗装の割れ目が上書きされるのを防ぐ。
// 既存の舗装マスクに同じ混合率を渡す。雨や照明、門前の舗装判定は維持。
export function avenueSoil(shader){
  const joint='road*=1.-apron;'
  if(!shader.includes(joint))return shader
  return 'float avenueSoilMix=0.;\n'+shader
    .replace('vitrified*=1.-blend;',`vitrified*=1.-blend;
      avenueSoilMix=blend;`)
    .replace(joint,'apron=max(apron,avenueSoilMix);'+joint)
}
