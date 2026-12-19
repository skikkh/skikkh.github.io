// 325-0、326-0・1と測点。原型の前端v2.54の外側に実在する上桁と幕下の箱。
// 前縁のYはモデルの舞台床を維持。脚下は先行の地面の高さへ合わせる。
const xmin=-46.267,xmax=7.412
const edge=x=>x< -44.72||x>5.62?3.491:3.304
export function apronBlocks(x,z){
  if(x< -803||x> -756||z< -377||z> -344)return false
  const dx=x+797.72516712,dz=z+368.5915151
  const u=-.83121507*dx-.55595099*dz
  const v=.55595099*dx-.83121507*dz
  return u>xmin-.136&&u<xmax+.136&&v>2.417&&v<Math.max(edge(u)+.146,u> -33.222&&u< -5.542?3.591:0)
}
export function arenaApron(box,metal,cabinet){
  const panel=(a,b,y,Y,z,Z,c)=>box(a,b,y,Y,z,Z,c,cabinet)
  const face=(a,b,y,Y,z,Z,c)=>box(a,b,y,Y,z,Z,c,metal)
  for(const [a,b] of [[xmin,-44.72],[-44.72,5.62],[5.62,xmax]]){
    const v=edge((a+b)*.5)
    face(a,b,1.482,1.897,2.535,v,0x181920)
    face(a,b,1.896,1.941,2.535,v+.016,0x343440)
    face(a,b,1.941,2.013,2.535,v+.029,0x63636a)
    face(a,b,1.431,1.482,2.535,v-.066,0x15151c)
    // 背後の閉じた部分は保ち、前縁と同じ面に描いていた暗幕を手前の箱から分ける。
    face(a,b,-.017,1.431,2.532,2.567,0x0d0e15)
  }
  for(const [a,b]of [[xmin,-44.72],[5.62,xmax]])face(a,b,-.015,1.435,2.562,3.474,0x17171e)
  const center=-19.382
  // 正面写真の支柱11本。梁の中央に対して左右を合わせる。
  for(let i=-5;i<=5;i++){
    const x=center+Math.sign(i)*[0,3.065,6.337,9.494,12.266,15.262][Math.abs(i)]
    face(x-.079,x+.079,Math.abs(i)<5?.129:-.014,1.432,2.658,3.287,0x282a33)
    face(x-.064,x+.064,1.49,1.9,3.297,3.328,0x373740)
  }
  // SXH218。メーカーの設置写真と仕様書2頁。上段の背面端子と下段の穴あき鋼板を分ける。
  // 原壁に隠れる背面はそのまま。会期の音・印字・穴の細かい反復は追加しない。
  face(center-13.84,center+13.84,-.011,.129,2.563,3.468,0x767475)
  for(const a of [.786,4.024,5.654,8.818,13.051])for(const sign of [-1,1]){
    const x=center+a*sign,b=.129,d=3.391
    for(let row=0;row<2;row++){
      const y=b+row*.609
      for(const j of [-1,1])face(x+j*.401-.031,x+j*.401+.031,y,y+.018,2.591,d-.065,0x17171c)
      panel(x-.556,x+.556,y+.018,y+.609,d-1.023,d-.018,row?0x282931:0x1c1d23)
      if(!row){
        face(x-.551,x+.551,y+.026,y+.601,d-.018,d,0x15161b)
        for(const j of [-1,1]){
          const u=x+j*.452
          for(const h of [.051,.386])face(u-.079,u+.079,y+h,y+h+.188,d,d+.009,0x202027)
        }
      }else{
        panel(x-.556,x+.556,y+.018,y+.609,d-.018,d,0x282931)
        face(x-.151,x+.151,y+.11,y+.555,d,d+.006,0x31323b)
        face(x-.069,x+.069,y+.35,y+.452,d+.006,d+.015,0x121217)
        face(x-.061,x+.061,y+.312,y+.335,d+.006,d+.011,0x76777d)
      }
      for(const j of [-1,1]){
        const u=x+j*.556
        face(u-.002,u+.002,y+.204,y+.414,d-.57,d-.25,0x101018)
      }
    }
  }
}
