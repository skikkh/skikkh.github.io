// 表示面の原画と再生成手順は調査/原画.js・展示書出し.mjs。
// 先読みはせず、同じ区画に戻るときに中断済みの要求と取り違えない。
import {texture,releaseTexture} from './data.js'
const boxes={
 sign:[1,911,510,112],
 signEN:[1793,548,254,55],
 entry:[1,1,1022,332],
 rug:[1025,1,766,766],
 woods:[1,335,510,286],
 deer:[513,335,510,286],
 forest:[1,623,510,286],
 map:[513,623,510,400],
 future:[1025,769,604,254],
 flag:[1631,769,416,254],
 labels:[null,[1793,79,254,76],[1793,157,254,76],[1793,235,254,76],null,[1793,391,254,76],[1793,469,254,76]],
}
export function prints(signal){
 const name='az-panels'
 const job=texture(name,false,signal)
 signal.addEventListener('abort',()=>releaseTexture(name,job),{once:true})
 return {...boxes,job}
}
