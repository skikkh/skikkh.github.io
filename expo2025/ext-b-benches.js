// ガンダムの館の前の植え込みの縁に並ぶ木の長椅子5台。型は共通の手本K（角材4本、下の角が丸い脚）。P01が先に必要。
// 協会の360度実写 960-0・4。両端の脚の足元の画素から位置を求め、2枚に写る1台で差が0.3m以内。
import {benchField} from './ext-common-p-bench.js'
const ends=[[-334.3,-203.6,-336.3,-203.1],[-337.1,-203.4,-338.9,-203.75],[-340.25,-203,-341.35,-201.8],[-341.55,-201.25,-342.85,-200.15],[-347,-197.1,-347.7,-198.6]]
const rows=ends.map(([a,b,c,d])=>[(a+c)/2,(b+d)/2,Math.atan2(d-b,c-a),'K'])
export const benchBlocks=rows.map(([x,z,t])=>{const c=Math.cos(t),d=Math.sin(t);return {points:[[-.89,-.23],[.89,-.23],[.89,.23],[-.89,.23]].map(([u,v])=>[x+u*c-v*d,z+u*d+v*c]),h:.45}})
export const gundamBenches=(scene,light,ground)=>benchField(scene,light,'ガンダムの館の前の長椅子',rows,ground)
