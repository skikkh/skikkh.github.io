// 西ゲート施設 東棟2（W55）の広場側一式。entry-runs.js の W55 から呼び、外装、日よけ、塀、案内、照明を組み立てる。
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
import {incandescent} from './fixtures.js'
import {outline,facade,dress,finishes,lamps} from './w55-front.js'
import {shades,shadeFinishes} from './w55-shade.js'
import {yard,yardFinishes,leftRun,tailRun,rightRun,cage} from './w55-yard.js'
import {prints} from './w55-print.js'
import {boardTiles,westSigns} from './ext-w-west2-signs.js'
// 棟の中、塀の内側、背面の業務通路。u と広場側への距離 w。開いた入口だけを除いて一続きに止める。
// 左と背面の外側は実写に写らないため、左は自販機列の端、背面は隣棟との間で終える。
const closed=[
  tailRun.from,tailRun.to,leftRun.to,cage[0],cage[1],cage[2],cage[3],
  [-14.25,0],[23.84,0],rightRun.from,rightRun.to,[37.98,-16],[tailRun.from[0],-16]
]
const within=(u,w)=>{
  let hit=false
  for(let i=0,j=closed.length-1;i<closed.length;j=i++){
    const [a,b]=closed[i],[c,d]=closed[j]
    if((b>w)!==(d>w)&&u<(c-a)*(w-b)/(d-b)+a)hit=!hit
  }
  return hit
}
export const plaza={
  outline,
  build({o,pos,local,near},scene,light,ground){
    const [X,Z]=o.origin
    // 日よけは幕と骨で材質が異なるため、外装とは別の組にする。通行判定は両方を参照する。
    const kit=workbench(scene,light,'トイレ入口 W55',X,Z,46,ground)
    facade(kit,o,pos);boardTiles(kit,pos,ground)
    const sheet=prints(kit,light,pos,X,Z,ground)
    const looks=[finishes,shadeFinishes,yardFinishes],item=dress(kit.end(),looks)
    item.group.add(sheet);westSigns(light,pos,item.group)
    const court=workbench(scene,light,'W55 日よけと塀',X,Z,46,ground)
    shades(court,pos);yard(court,pos)
    const outside=dress(court.end(),looks)
    // 入口の天井灯と翼棟の外壁灯。室内の明るさは夜だけ壁へ反映する。
    const p=[],col=[],ix=[]
    for(const [u0,u1,d0,d1,y0,y1] of lamps){
      const box=[[u0,d0],[u1,d0],[u1,d1],[u0,d1]].map(([u,d])=>pos(u,d)),n=p.length/3
      for(const y of [y0,y1])for(const [x,z] of box){p.push(x-X,y,z-Z);col.push(1,1,1)}
      for(const f of [[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])ix.push(n+f[0],n+f[1],n+f[2],n+f[0],n+f[2],n+f[3])
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
    geo.setIndex(ix)
    const lamp=new T.Mesh(geo,incandescent(light,[1.,.94,.82],1.35,.95));lamp.name='W55 照明'
    item.group.add(lamp)
    // 軒下と、点群で奥の面まで確認した入口。引戸の内側へは入れない。
    const open=(u,t)=>{
      if(t<-1.9||t>4)return false
      if(t<-.176&&u>-14.05&&u<23.6)return true
      for(const [a,b,d,left,right] of o.mouths){
        if(u>a+.1&&u<b-.1&&t<d-.2)return true
        if(d>.6&&t>.34&&t<d-.2&&u>(left??a)+.2&&u<(right??b)-.2)return true
      }
      return false
    }
    return {
      group:item.group,extra:outside.group,
      block(x,z){
        if((x-X)**2+(z-Z)**2>2500)return false
        if(item.block(x,z)||outside.block(x,z))return true
        const [u,t]=local(x,z)
        // 西門外の黄線は翼棟左の広場側（u≈−25.9）。塀の左端を背面へ直線で
        // 延ばした閉鎖域だけを軒端 −24.14 の外で切る。建具、塀、支柱は上の実体判定を保つ。
        if(u< -24.58&&t>=-21.53)return false
        return within(u,-t)&&!open(u,t)
      },
      update(eye){item.update(eye);outside.update(eye)},
      passage(x,z){
        if(!near(x,z))return false
        return open(...local(x,z))
      }
    }
  }
}
