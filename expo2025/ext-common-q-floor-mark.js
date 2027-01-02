// 床に塗ったトイレの印。1辺1.5mの角の丸い地に男女の絵、行き先の矢印が付く所もある。
// 輪郭は873番の真下の実写を正方形に直して読んだ（単位は10cm、x=右、y=絵の上）。はがれと汚れは写さない。
import {ShapeUtils,Vector2} from './lib/three.module.min.js'
const arc=(x,y,rx,ry,a,b,n=6)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return [x+rx*Math.cos(t),y+ry*Math.sin(t)]})
const disc=(x,y,r)=>arc(x,y,r,r,0,345,23)
export const PLATE=[...arc(6.5,6.5,1,1,0,90),...arc(-6.5,6.5,1,1,90,180),...arc(-6.5,-6.5,1,1,180,270),...arc(6.5,-6.5,1,1,270,360)]
export const MAN=[[-4.98,-.7],...arc(-3.68,2.2,1.3,1.33,180,90),...arc(-1.88,2.2,1.33,1.33,90,0),[-.58,-.73],[-1.32,-.73],[-1.36,1.95],[-1.5,1.95],[-1.47,-5.5],[-2.42,-5.5],[-2.65,-.87],[-2.92,-.87],[-3.2,-5.47],[-4.1,-5.47],[-4.08,1.98],[-4.22,1.98],[-4.18,-.7]]
export const WOMAN=[[.38,-.13],[.98,2.5],...arc(2.1,2.43,1.1,1.1,170,90),...arc(3.5,2.43,1.05,1.1,90,8),[5,-.13],[4.38,-.13],[3.86,2.2],[3.7,2.2],[3.76,1.6],[3.57,1.1],[3.95,.5],[4.27,-.35],[4.42,-1.1],[4.48,-1.82],[3.33,-1.82],[3.12,-5.47],[2.28,-5.47],[2.1,-1.82],[.92,-1.82],[.98,-1.1],[1.15,-.35],[1.45,.45],[1.87,1.1],[1.68,1.6],[1.72,2.2],[1.57,2.2],[1.02,-.13]]
export const HEADS=[disc(-2.77,4.7,.76),disc(2.77,4.7,.76)]
export const ARROW=[[.05,13.58],[2.02,11.95],[2.02,11.02],[.46,12.12],[.46,8.55],[-.36,8.55],[-.36,12.12],[-1.92,11.02],[-1.92,11.95]]
// 地と矢印は舗装の約0.55倍、白は約1.6倍の明るさ（873番と318番）。協会の実写1種類だけが根拠。
export const INK=0x77787a,WHITE=0xe2e2df
const cut=p=>{const v=p.map(q=>new Vector2(...q));return ShapeUtils.triangulateShape(v,[]).map(f=>f.map(i=>[p[i][0]*.1,-p[i][1]*.1]))}
let faces
export function floorMark(b,o={}){
  faces||={plate:cut(PLATE),arrow:cut(ARROW),white:[MAN,WOMAN,...HEADS].flatMap(cut)}
  for(const t of faces.plate)b.poly(t,.0022,INK)
  if(o.arrow)for(const t of faces.arrow)b.poly(t,.0022,INK)
  for(const t of faces.white)b.poly(t,.0034,WHITE)
}
