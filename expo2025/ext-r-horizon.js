import * as T from './lib/three.module.min.js'

// 会場から見える山の稜線。国土地理院の標高タイル（dem_png）から、リングの上（標高21m）を目の位置として、
// 地球の丸みと大気の屈折を入れて計算した仰角。0.5度きざみ、北から時計回り。
// 帯は実際の距離で分ける: 3〜13km、13〜27km（六甲・北摂・生駒）、27〜46km（金剛・和泉・淡路）、46〜128km。
// 値は (仰角+0.2度)/0.0125度。0 は海や低地に隠れて見えない所。
const hills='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'
// 大阪市街の屋根の高さ。協会の360度実写 829・831〜834 の空との境の中央値。0.3度きざみ、方位355度から時計回り、百分の一度。
const city='DAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDBQUFBQUFAwMDAwMDAwMDAwMDAwMDAwMDA8jIyMtLS08PDw8PEFGRkZGUFBQUFBQUFBaWFBQU1VTUFBTU0Y8PDw8LSMoJigSHCMmDwwMDwwMDAwMDAwXDAwMDAwMDAwMDAwMDAwMDAwMDAweEgwZDw8cFBcXIRQXVT8oc3NzcxkXMiYjc3NYKDdYaTcyKDAeFBIUHigoKCgoKChkKDIwNzxVWE4oMDAyMnMePE41EgwwHjBVVTUoKCgeLQwUKCg6MB4ZNzUeMDAoWnNzMhwcHDImKBkoNyEtDAwXDAwMEgwMDBwUDwwrIwwMFAwMFCMZEhIUDxwtczpzKBwPHigMDAwMDAwMDyMXNzoMDAwMDAwMDAwMDAwMDAwUFC0tMFA1NygtNzw8PDw8PD8/NTxBQT9EREtQUEZGc3Nfc3Nzc3Nzc3NGXVpzSUtzc3Nzc3NzPGQ3I0tzHElOTjc3FxcXDBIMFwxaIzwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAw='
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const rad=Math.PI/180
const eye=21
// [描く半径, 実際の代表距離, 色]。遠い帯ほど淡い。
const bands=[[2420,8000,[.46,.55,.62]],[2700,19000,[.56,.65,.75]],[3060,36000,[.62,.70,.79]],[3400,80000,[.66,.73,.81]]]

export function farHorizon(scene,light,batch,rand){
  const root=new T.Group(),follow=[]
  root.name='遠景（標高と実写から）'
  const data=bytes(hills),n=data.length/4
  for(let j=3;j>=0;j--){
    const [r,far,color]=bands[j],pos=[],idx=[]
    for(let i=0;i<=n;i++){
      const a=i*360/n*rad,v=data[j*n+i%n]
      const h=v?eye+r*Math.tan((v*.0125-.2)*rad):-21
      pos.push(r*Math.sin(a),-21,-r*Math.cos(a),r*Math.sin(a),h,-r*Math.cos(a))
      if(i&&(v||data[j*n+i-1]))idx.push(i*2-2,i*2-1,i*2,i*2-1,i*2,i*2+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setIndex(idx)
    const m=new T.Mesh(g,light.material(4,null,color))
    m.name='稜線 '+['3〜13','13〜27','27〜46','46〜128'][j]+'km'
    m.frustumCulled=false
    root.add(m)
    follow.push([m,1-r/far])
  }
  // 市街。約9km先を2360mに縮めて置く。
  const town=new T.Group(),put=batch(town,light.material(6,null,[1,1,1]))
  const roofs=bytes(city),tones=[0xaab7c4,0x8b9aae,0x9ea9b6,0xd2d1cb]
  function block(az,deg,wide,r,tone){
    const h=eye+r*Math.tan(deg*rad),a=az*rad
    if(h<3)return
    put(r*Math.sin(a),h*.5-3,-r*Math.cos(a),14+rand()*10,h+6,wide*rad*r,tone,Math.PI/2-a)
  }
  for(let i=0;i<roofs.length;i++){
    const az=355+i*.3
    block(az,roofs[i]*.01*(.93+.1*rand()),.17+.15*rand(),2360+rand()*46,tones[i%4])
    block(az+.15,-.18+.32*rand(),.3,2322,tones[(i*3+1)%4])
  }
  // 六甲の麓の街（方位270〜354度）と、堺から泉州の岸（125〜185度）。実写では水際の低い白い粒の並び。個々の棟は近似。
  for(let az=276;az<354;az+=.32)block(az,-.24+.34*rand()**2,.12+.2*rand(),2350,tones[az>300?3:(az*7|0)%4])
  for(let az=125;az<186;az+=.4)block(az,-.26+.24*rand()**2,.16+.3*rand(),2350,tones[(az*5|0)%4])
  put.add().name='対岸の建物'
  put.close()
  town.traverse(m=>{m.frustumCulled=false})
  root.add(town)
  follow.push([town,1-2360/9000])
  // 位置の分かる物は実際の座標に置く。
  const near=batch(root,light.material(6,null,[1,1,1])),plain=batch(root,light.material(5,null,[1,1,1]))
  // 咲洲の高層棟（高さ256m）。方位は実写829〜834・806・846の7地点と一致。柱身の上に外へ張り出す展望部。
  const tx=2901,tz=1201,ta=.35
  near(tx,107,tz,46,216,40,0x8e9aa6,ta)
  near(tx,223,tz,52,17,45,0x8e9aa6,ta)
  near(tx,239,tz,43,17,37,0x98a4ae,ta)
  plain(tx,251,tz,24,9,22,0x9aa3aa,ta)
  // 北西隣の宿泊棟。実写806・834で塔の約半分の高さ。
  near(2763,55,1013,40,112,22,0xa3a6a6,ta)
  // 南港の発電所の煙突。実写の6地点の方位の交点。高さは仰角から約200m。
  plain(2139,100,3952,7,200,7,0xb0aeb0,0)
  for(const x of [-9,9])plain.bar(new T.Vector3(2139+x,0,3952),new T.Vector3(2139+x*.35,168,3952),1.6,0xa6a6aa)
  plain(2070,24,3968,150,48,60,0x9aa0a6,.2)
  // 南西の海辺の四角い塔。実写828〜835の8地点の方位が一点で交わる。高さ約48m、幅約8m。
  // 淡い灰色の柱身の上に、白い帯、緑がかった濃い格子の頭部。細部は写真が粗く、見える範囲だけ。
  const ux=-407,uz=634
  plain(ux,18.5,uz,7.8,45,7.8,0xb9b6b8,.3)
  plain(ux,42,uz,8.2,2.2,8.2,0xd6dcdc,.3)
  plain(ux,45.4,uz,7.2,4.6,7.2,0x4c6163,.3)
  for(const i of [-1,0,1])for(const [q,w,d]of [[1,1.1,.3],[-1,1.1,.3]]){
    const c=Math.cos(.3),n=Math.sin(.3),b=i*3.4,e=q*3.75
    plain(ux+b*c+e*n,45.4,uz-b*n+e*c,w*.6,4.6,d,0xa9bcba,.3);plain(ux+e*c+b*n,45.4,uz-e*n+b*c,d,4.6,w*.6,0xa9bcba,.3)
  }
  plain(ux,48,uz,8.3,.7,8.3,0x8ba09f,.3)
  near.add().name='咲洲の高層棟';plain.add().name='南港の煙突と海辺の塔'
  near.close();plain.close()
  scene.add(root)
  // 描く半径を実際より縮めているため、見る人が動いた分だけ一緒に動かし、方位のずれを無くす。
  return p=>{for(const [m,k] of follow){m.position.set(p.x*k,0,p.z*k)}}
}
