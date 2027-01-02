// アメリカ館前の待ち列にかかる白いテント11張。協会の360度実写 172-0・1 と 173-2・3・4 を、点字ブロックの線を基準に一度に解いた。
// 待ち列の3張は、以前の位置（173-4 と 174-0 だけで解いた）から約2m西北へ直した。奥の7張のうち、待ち列の側の2張（最後の2行）は木に隠れ、1mほどの誤差がありうる。
import {workbench} from './facility-kit.js'
import {tents,tentSide} from './ext-common-p-tent.js'
const deg=Math.PI/180
export const usaTentList=[[219.82,-44.63,73.9],[220.98,-40.59,73.9],[222.15,-36.53,73.9],[231.96,-51.79,75.1]]
export const usaFarTents=[[249.19,-58.71,0],[253.85,-58.7,-3.3],[257.96,-58.83,-1.7],[262.05,-59.19,-1.7],[249.65,-54.43,-3],[250.14,-50.05,-8],[252.43,-46.63,-8]]
const corner=(x,z,a,s,t)=>{const c=Math.cos(a*deg),n=Math.sin(a*deg),r=tentSide/2-.05;return [x+r*(s*c-t*n),z+r*(s*n+t*c)]}
// 通れないのは角の支柱の重りだけ。
export const usaTentBlocks=[...usaTentList,...usaFarTents].flatMap(([x,z,a])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{const [u,v]=corner(x,z,a,s,t),h=.17;return {points:[[-h,-h],[h,-h],[h,h],[-h,h],[-h,-h]].map(([a,b])=>[u+a,v+b]),h:.34}}))
export function usaTents(scene,light,ground){
  const put=(name,X,Z,R,L)=>{const set=workbench(scene,light,name,X,Z,R,ground).end();tents(set.group,light,L.map(([x,z,a])=>[x-X,ground(x,z),z-Z,a*deg]),'アメリカ館前・白いテント');return set}
  put('アメリカ館前のリング側の白いテント',255,-54,12,usaFarTents)
  return put('アメリカ館前の白いテント',225,-44,14,usaTentList)
}
