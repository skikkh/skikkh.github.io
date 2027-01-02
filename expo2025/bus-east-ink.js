// 7月7日撮影・e Mover案内の図。写真を縮めた点ではなく、写っている形を1つずつ描く。
// 大阪メトロと万博の標章、車体の細部は未確認なので、白い札と車の外形だけにする。
const pattern='/PNfwjSqbzh3t6872E2RD+ta/AKiAY2+mEJPmBH2OD1xJinavjNk9uOFoVNybHmPD+m6SGhCv3/ASRMfuTnLQh/Fpz3207j9G8A8AAAAAA=='
const fill=(c,col,p)=>{
 c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()
}
const island=[95,400,310,272,345,310,440,330,500,368,620,352,760,388,830,430,950,445,1000,425,1110,455,1025,560,1040,630,935,708,880,655,760,652,620,665,500,635,410,575,280,540,300,500,215,470]
// 座標は1212×852。会場の島と大屋根リング。
function site(c,land,edge,ring,color=true){
 c.save();c.translate(0,13);fill(c,edge,island);c.restore()
 fill(c,land,island);c.strokeStyle=edge;c.lineWidth=5;c.lineJoin='round';c.stroke()
 const oval=(rx,ry,col,w)=>{c.beginPath();c.ellipse(628,505,rx,ry,0,0,Math.PI*2);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}}
 oval(182,103,'#f4f7f8');oval(182,103,ring,15);if(color){oval(45,25,'#497142');oval(20,10,'#6695b6')}
}
function bus(c,x,y,w,h){
 c.fillStyle='#252733';c.beginPath();c.roundRect(x,y,w,h*.86,h*.12);c.fill()
 fill(c,'#497142',[x+w*.62,y,x+w*.76,y,x+w*.62,y+h*.86,x+w*.48,y+h*.86])
 c.fillStyle='#8ea6b6';c.fillRect(x+w*.05,y+h*.14,w*.38,h*.27);c.fillRect(x+w*.79,y+h*.14,w*.15,h*.27)
 c.fillStyle='#14161c';for(const u of [.2,.8]){c.beginPath();c.arc(x+w*u,y+h*.86,h*.14,0,Math.PI*2);c.fill()}
}
export function leafletArt(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/1212,h/852)
 c.fillStyle='#dbe7f0';c.fillRect(0,0,1212,852)
 fill(c,'#9a2734',[0,0,760,0,850,62,0,195]);fill(c,'#204e81',[850,10,1212,10,1212,265])
 fill(c,'#204e81',[0,330,470,725,370,852,0,852]);fill(c,'#6695b6',[0,470,300,655,372,852,0,852])
 fill(c,'#585c65',[0,555,300,668,362,852,0,852]);bus(c,85,680,200,125)
 fill(c,'#204e81',[380,835,880,690,935,722,1212,600,1212,852,372,852])
 fill(c,'#ba3a40',[355,768,770,650,885,688,378,838]);fill(c,'#9a2734',[970,600,1212,488,1212,548,1012,626])
 site(c,'#b7c1c4','#1e365a','#6f7e8a');bus(c,938,268,206,96)
 c.fillStyle='#f9f9fb';c.fillRect(1100,30,88,93);c.fillRect(1070,746,120,74)
 c.restore()
}
export function footArt(ctx){
 const values=atob(pattern)
 ctx.fillStyle='#192439'
 for(let i=0;i<625;i++)if(values.charCodeAt(i>>3)&(128>>(i&7)))
  ctx.fillRect(429+i%25*4.78,280+Math.floor(i/25)*4.78,4.88,4.88)
 ctx.save();ctx.translate(30,174);ctx.scale(.338,.332);site(ctx,'#fafaf8','#192439','#192439',false)
 // 停留所の札6枚。字はこの紙の写真では読めない（未確認）。
 for(const [x,y,w]of [[259,329,137],[277,475,133],[855,656,123],[1070,559,137],[836,400,135],[558,346,143]]){ctx.fillStyle='#192439';ctx.fillRect(x-w/2,y-17,w,32)}
 ctx.restore()
}
