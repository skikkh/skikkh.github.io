// 東ゲート・内周・西ゲートゾーン。10cm刻みの色の切替と実写の両方にある帯。ずれの大きい木陰、背後には延長しない。
// 会場X、Zはm、幅はcm。砕石一粒の形状と深さは観測解像度未満であり、陰影用の近似。
const bands=[
  // 155-3。三菱未来館向かい、東の細長い植え床の歩道側。露出した設備の手前で止める。
  [[540.27,-48.92,18],[540.68,-49.40,22],[541.08,-49.89,23],[541.4,-50.43,22],[541.86,-50.86,22],[542.22,-51.37,20],[542.61,-51.91,20],[543.12,-52.30,23],[543.62,-52.70,21],[544.13,-53.10,22],[544.65,-53.51,20],[545.14,-53.93,19]],
  // 135-1/2。NTT正面の2島。水色の作品側から北を見ると、低い株の外で石が曲がる。
  [[440.51,-134.56,18],[440.76,-134.33,22],[441.00,-134.09,23],[441.14,-133.83,24],[441.29,-133.54,22],[441.47,-133.29,22],[441.63,-133.03,22],[441.79,-132.68,20],[441.69,-132.23,20],[441.55,-131.87,17]],
  // 148-0。反対側から読める西側の島の角。黒い背板の手前まで。
  [[429.41,-136.74,15],[429.71,-136.94,18],[429.99,-137.20,18],[430.32,-137.36,20],[430.63,-137.47,21],[430.97,-137.53,21],[431.41,-137.53,19],[431.85,-137.44,15]],
  // 西01 ポーランド館前の西の島。877-2 877-3 860-2 861-3
  [[-153.44,50.3,17],[-153.02,50.37,22],[-152.55,50.36,21],[-152.15,50.34,24],[-151.81,50.14,22],[-151.46,49.89,21],[-151.11,49.63,20],[-150.74,49.33,19],[-150.35,49.04,19],[-150.07,48.78,16]],
  // 西02 コモンズD向かい南東端の島は、全周を ext-common-s-isle.js が敷く。
  // 943-3/4、961-4。W07広場とZERI JAPANの掲示前。砕石が露出する西端から
  // 低木とタイルが接する南のカーブまで。奥の通路や白い壁の陰には延長しない。
  [[-303.38,-201.9,12],[-303.82,-201.78,19],[-304.12,-201.61,23],[-304.36,-201.33,26],[-304.44,-201.03,27],[-304.32,-200.71,28],[-304.06,-200.47,25],[-303.66,-200.28,23],[-303.24,-200.15,19],[-302.77,-200.12,17],[-302.32,-200.14,16],[-301.94,-200.23,14],[-301.51,-200.34,12],[-301.2,-200.48,9]]
]
export function stoneBorders(T,scene,light,ground){
  const positions=[],colors=[],index=[],columns=6
  // 同じ粒で再現するための固定列。近景の凹凸は6mm以内に収める。
  let seed=24657
  const sample=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const line of bands){
    const nodes=line.map(([x,z,w],i)=>{
      const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)]
      const nx=a[1]-b[1],nz=b[0]-a[0],k=w*.005/Math.hypot(nx,nz)
      return [x,z,nx*k,nz*k]
    })
    let first=true
    for(let i=1;i<nodes.length;i++){
      const [x,z,s,t]=nodes[i-1],[X,Z,S,D]=nodes[i]
      const n=Math.ceil(Math.hypot(X-x,Z-z)*26)
      for(let r=first?0:1;r<=n;r++){
        for(let j=0;j<columns;j++){
          const edge=!j||j===columns-1
          const u=(r+(r>0&&r<n?(sample()-.5)*.47:0))/n
          const v=2*j/(columns-1)-1+(sample()-.5)*(edge?.15:.21)
          const a=x+(X-x)*u+(s+(S-s)*u)*v,b=z+(Z-z)*u+(t+(D-t)*u)*v
          const stone=sample(),h=.001+(edge?.002:.006)*stone
          const l=Math.round(77+46*stone+52*sample())
          positions.push(a,ground(a,b)+h,b)
          colors.push(l+5,l+3,l)
          if(!first&&j){
            const k=positions.length/3-1,p=k-columns
            index.push(p-1,p,k,k,k-1,p-1)
          }
        }
        first=false
      }
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  shape.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  shape.setIndex(index)
  shape.computeVertexNormals()
  shape.computeBoundingSphere()
  const mesh=new T.Mesh(shape,light.material(9,null,[1,1,1],true))
  mesh.name='東ゲート・内周西・西ゲートゾーンの石の縁'
  scene.add(mesh)
}
