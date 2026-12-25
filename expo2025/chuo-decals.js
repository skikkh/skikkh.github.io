// 扉・床・車体の図記号。資料18頁の写真の輪郭を測り、線と面で描く。写真の画素は使わない。
const white='#f1f5f7'
// すべて1辺100の枠で描き、呼び出し側で位置と大きさを決める。
function frame(p,x,y,size,col,draw){
 const {c}=p
 c.save();c.translate(x-size/2,y-size/2);c.scale(size/100,size/100);c.fillStyle=c.strokeStyle=col;draw(c);c.restore()
}
const limb=(c,w,...pts)=>{c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
const poly=(c,...pts)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
const head=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()}
export function wheelchair(p,x,y,size,col=white){
 frame(p,x,y,size,col,c=>{
   head(c,41,10,9.3)
   poly(c,[32,23],[44,23],[44,31.5],[64.5,31.5],[64.5,42],[44,42],[44,50],[67,50],[80,83.5],[92,78],[96,85],[75,94.5],[61,61],[32,61])
   c.lineWidth=11;c.lineCap='butt';c.beginPath();c.arc(41,67,27.5,-1.95,.24,true);c.stroke()
 })
}
export function stroller(p,x,y,size,col=white){
 frame(p,x,y,size,col,c=>{
   head(c,67,8.5,7.8)
   poly(c,[59.5,18.5],[72.5,18.5],[77,30],[89,99],[77.5,99],[71,68],[65,99],[54,99],[63.5,54],[63,37]);limb(c,6,[62,22],[54,49])
   head(c,36,52.5,6.6);poly(c,[28,61],[43,61],[41,75],[24,76],[16,85],[11,79],[19,69],[27,68])
   limb(c,4.2,[59,53],[48.5,52],[42,82],[20,83]);head(c,25,94,4.6);head(c,38.5,94,4.6)
 })
}
// 左を向いて座る人。extra で赤ちゃん連れ、妊娠中、松葉づえ、つえ、内部障がいを描き分ける。
export function seated(p,x,y,size,extra='',col=white){
 frame(p,x,y,size,col,c=>{
   head(c,65,10.5,10)
   poly(c,[54,25],[72,24],[79,34],[80,64],[74,70],[42,70],[33,99],[20,99],[30,62],[37,57],[55,56]);limb(c,5,[46,79],[80,79])
   if(extra==='子'){head(c,37,34,7);limb(c,9,[40,46],[45,54]);limb(c,6,[62,34],[46,48],[34,48])}
   if(extra==='妊'){c.beginPath();c.ellipse(52,48,14,14,0,0,7);c.fill()}
   if(extra==='怪'){limb(c,4.6,[7,33],[23,33]);limb(c,4.6,[15,33],[15,97]);limb(c,6.5,[62,34],[38,46],[15,46])}
   if(extra==='杖'){limb(c,4.6,[13,53],[17,45],[24,48],[24,97]);limb(c,6.5,[62,34],[42,49],[25,49])}
 })
}
export function heart(p,x,y,size,col){
 frame(p,x,y,size,col,c=>{head(c,33,36,20);head(c,67,36,20);poly(c,[15,46],[85,46],[50,90])})
}
// 会社の記号。折り返す3本の帯。
export function mark(p,x,y,size,col=white){
 frame(p,x,y,size,col,c=>{
   poly(c,[7,84],[24,16],[43,16],[26,84]);poly(c,[39,84],[51,34],[58,16],[71,16],[58,84]);poly(c,[71,84],[75,60],[83,46],[94,46],[90,84])
 })
}
// 車体側面の札。白い記号と社名。
export function crest(p,w,h){
 p.rect(0,0,w,h,'#1e2a78');mark(p,w*.49,h*.41,w*.80);p.text('Osaka Metro',w/2,h*.85,h*.115,w*.84)
}
export const doorArt={
 車いす:(p,w,h)=>wheelchair(p,w/2,h/2,Math.min(w,h)*.95),
 ベビーカー:(p,w,h)=>stroller(p,w/2,h/2,Math.min(w,h)*.95),
 着席:(p,w,h)=>{const s=Math.min(w*.54,h*.9);seated(p,w*.27,h*.52,s);seated(p,w*.73,h*.52,s)},
 優先席:(p,w,h)=>{
   const s=h*.44
   p.text('Priority',w*.19,h*.17,h*.105,w*.36,white,'center',700);p.text('Seat',w*.13,h*.29,h*.105,w*.32,white,'center',700)
   seated(p,w*.56,h*.24,s,'子');seated(p,w*.86,h*.24,s,'妊');seated(p,w*.17,h*.76,s,'怪');seated(p,w*.50,h*.76,s,'杖');seated(p,w*.83,h*.76,s)
 }
}
