import * as T from './lib/three.module.min.js'

// 座標系は会場の x,z (m)。10 cm 方眼の路面から追跡し、リング下は公式360°の同じ柱間と照合。
// 角度や分岐が違うためルート検索には使用しない。位置計測の詳細は統合.md。

// 分岐点 [x,z]。各列の整数は1始まりの参照。
const junctions=[[300.34,-101.72],[214.94,-94.1],[317.1,1.03],[330.1,-111.89],[462.14,-121.95],[456.14,-102.04],[311.17,-61.19],[328.74,-150.4],[263.66,-176.1],[316.37,22.13],[303.94,90.48],[279.75,149.83],[99.72,-300.94],[63.51,-242.49],[39.98,-163.23],[-53.58,-103.56],[74.4,-89.69],[-10.52,-44.35],[-19.36,30.85],[-52.93,68.65],[-222.94,65.75],[-199.22,124.76],[-55.66,135.52],[-40.87,140.49],[-4.46,73.39],[156.907,148.032],[96.68,211.39],[-398.11,-167.17],[-495.63,-203.27],[-537.39,-218.46],[-662.29,-420.55],[-608.86,-650.52],[-643.07,-602.72],[-665.23,-567.16],[-680.4,-541.34],[-230.05,67.72],[140.43,167.79],[-30.43,154.71],[74.04,-100.03],[-310.6,64.45],[-317.17,-7.46],[-284.39,-140.276],[-235.712,-212.114],[-212.562,-235.308],[-191.648,-252.633],[-1.59,-317.096],[59.052,-311.553],[228.905,-219.373],[221.483,227.422],[205.503,241.704],[-312.872,52.101],[-315.572,31.903],[71.589,-308.913],[267.965,170.017],[235.753,212.547],[-314.093,-44.072],[-312.782,-53.175],[-205.549,-241.458],[-198.089,-247.615],[234.772,-213.005],[240.984,-205.951],[260.084,182.018],[255.004,189.071],[-331.413,33.483],[-247.576,-222.789],[-1.513,-332.817],[232.703,238.058]]
// 62、52の昇降機。既存の線状列の中心線を保ち、末端から150 mm先を横列の中心とする。
junctions.push([332.292059496642,23.616771000592],[277.077150986516,-185.051153734363])
// 東の二連カルバート経由。位置は51357381の黄差線、函内の連続は会期中8月の映像。
const 入口折れ=junctions.length+1
junctions.push([720.54231,-240.71415],[708.58706,-226.12083],[673.68841,-119.31513],[632.25168,-153.13782])
// 鏡周囲の地表色と公式234・235。既存番号を保ち、赤い蓋の脇で丁字に分岐。
const 鏡南分岐=junctions.push([-18.108,171.378])
// 231-0・231-1と06OC95982C。トイレ8の手前、暗い縁の測線と案内面の根元。
const 白棟分岐=junctions.push([-68.741,139.491])
const 白棟前=junctions.push([-70.377,152.275])
// 94-1/2・105-3。案内所から東門への三差路。既存の分岐番号はそのまま。
const 東案内=junctions.length+1
junctions.push([589.6582,-101.1018],[586.7486,-97.5389],[572.7028,-80.3238],[574.6820,-78.7159],[597.6232,-94.6027],[594.7247,-91.0694])
// 94-1・2の両側で細い横断部の手前・先にそれぞれ点状面がある。
junctions.push([491.7190,-91.2080],[509.5660,-83.6120],[592.6255,-98.6802],[593.5447,-97.9355],[589.7224,-95.1095],[590.6425,-94.3627])
const paths={
  白棟横:[[白棟分岐,[-66.465,146.850],[-70.187,151.096],白棟前]],
  東カルバート:[[[743.36021,-221.96884],入口折れ+0,[715.10656,-234.10141],[714.9178,-233.87082],入口折れ+1,[731.40635,-207.47234],[733.00462,-191.99334],入口折れ+2,入口折れ+3,[608.94133,-124.59738],東案内,東案内+1]],
  東内:[[[102.511,-100.839],[138.039,-97.669],[167.896,-94.813],[206.642,-91.477],2,[243.021,-103.568],[254.555,-100.357],[265.828,-96.873],[276.891,-93.783],[292.245,-98.819],1]],
  光:[[2,[226.186,-60.726],[226.689,-58.685],[227.629,-56.57],[229.085,-52.309],[233.89,-36.313],[245.011,-15.399],[264.699,1.08],[310.899,1.249],[313.2,1.003],3]],
  東環口:[[1,[317.589,-107.523],[321.46,-108.875],4,[348.31,-117.788],5,[467.199,-138.789],[474.346,-143.512]]],
  東門:[[5,[461.172,-118.911],[460.455,-115.893],6,[452.791,-90.879]]],
  // 113-1・3と123-0。扉前の折れと横一列。123-2から106-4へは点状面を挟まず折れる。
  東門横:[[6,[477.3152,-95.7164]]],
  東案内西:[[[477.3152,-95.7164],[490.8132,-91.7451],東案内+6]],
  東案内東:[[東案内+7,[511.5677,-83.3678],[519.5084,-80.8788],[549.1442,-99.8337],[562.2292,-89.1460],[566.6869,-85.1969],東案内+2,東案内+3,[576.7590,-76.9937]]],
  東壁沿:[[東案内+1,東案内+2],[東案内+3,[547.9354,-45.8316],[541.9970,-38.8671],[534.3734,-29.9089]]],
  東通路脇:[[東案内,東案内+8],[東案内+9,東案内+4,[618.3715,-77.7502]],[東案内+1,東案内+10],[東案内+11,東案内+5,[614.2529,-75.1574]],[東案内+4,[600.2263,-97.8646]],[東案内+5,[593.8162,-89.9045]]],
  東門南:[[7,[320.935,-63.235],[327.937,-64.432],[333.886,-65.786],[360.887,-70.999],[383.176,-74.731],[428.606,-81.95],[449.0,-85.498]]],
  東口南:[[[453.627,-75.122],[456.138,-61.452],[456.186,-59.023],[457.908,-51.717],[459.871,-42.016]]],
  東門北:[[4,[323.451,-132.043],8,[330.447,-155.926]]],
  東門北西:[[8,[302.136,-158.46]]],
  東門北東:[[[436.223,-149.294],[434.213,-142.586],[434.129,-141.605],[461.915,-133.211]]],
  東環北:[[9,[275.838,-184.254],69]],
  東環南一:[[10,[326.988,23.02],68]],
  東環南二:[[11,[307.953,91.673],[325.865,97.015]]],
  東環南三:[[12,[296.958,159.07],[300.286,160.684],[302.106,161.305]]],
  北外:[[13,[96.461,-291.338],[88.901,-264.494],[84.751,-239.291],[83.731,-239.239],14,[57.993,-243.492],[52.826,-244.183],[48.512,-245.05],[38.688,-247.551],[40.432,-255.471],[50.116,-293.451],[56.6,-302.31],[57.549,-303.574],47]],
  北内:[[14,[43.38,-174.312]],[[42.998,-173.069],[41.135,-166.525],15]],
  森北:[[[-54.672,-99.819],16,[-52.101,-109.176],[-49.855,-116.089],[-49.349,-116.647],[-20.511,-138.865],[-20.169,-139.557],[-18.087,-146.495],[-3.501,-153.965],[5.587,-161.333],[8.268,-163.74],[9.507,-164.753],[10.734,-165.78],[11.192,-165.951],[26.238,-167.218],[32.004,-165.591],[38.095,-163.616],15,[46.544,-161.213],[46.766,-160.975],[47.82,-155.187],[53.851,-139.609],[54.109,-130.609],[57.79,-119.09],[73.943,-100.95]]],
  森南:[[[-54.672,-99.819],[-48.599,-91.45],[-41.288,-86.086],[-37.643,-80.245],[-37.602,-79.795],[-38.017,-78.255]],[[-38.434,-76.814],[-39.575,-72.773],[-39.602,-72.015],[-31.443,-51.164],[-31.089,-50.629],[-30.108,-50.317]],[[-28.894,-49.838],[-20.154,-47.31]],[[-18.483,-46.97],[-15.002,-46.053],[-12.904,-45.029],18,[-9.421,-44.646],[2.227,-50.153],[3.24,-50.955],[8.001,-55.667],[10.004,-56.812],[12.161,-57.629],[17.877,-60.275],[20.376,-61.914],[22.837,-64.117],[28.313,-68.274],[40.802,-69.493],[50.357,-72.753],[56.37,-73.671],[57.756,-73.668],[60.243,-74.393],[72.985,-83.735],[74.516,-88.564],17,[74.547,-90.815],[74.469,-94.814],39,[73.943,-100.95]]],
  森東:[[17,[81.577,-89.003]],[[83.165,-88.779],[89.541,-88.206],[89.963,-88.297],[102.511,-100.839]]],
  森出口:[[18,[-14.996,-29.971],[-7.895,-12.362],[-7.214,-10.319],[-13.716,11.728]],[[-14.124,13.068],19]],
  西内:[[[-262.885,-132.422],[-241.429,-126.326],[-235.706,-124.881],[-226.216,-122.047],[-222.321,-121.119],[-200.356,-114.997],[-186.395,-113.96],[-177.436,-113.05],[-173.427,-113.014],[-168.442,-112.619]],[[-166.846,-112.5],[-111.778,-108.469],[-83.575,-108.96],[-69.233,-107.748],[-58.385,-104.576]],[[-57.133,-104.225],16]],
  南西:[[40,[-294.593,61.262],[-284.855,58.976],[-275.071,56.987],[-243.523,71.329],[-241.308,70.888],36,21,[-203.55,60.338],[-188.43,53.985],[-176.703,50.991],[-172.711,49.659],[-159.418,46.328],[-155.692,45.161],[-141.772,41.424],[-126.874,46.149],[-123.84,46.835],[-116.285,49.15],[-108.167,52.009],[-92.54,56.311],[-86.519,58.512],[-84.525,59.514],[-74.97,62.812],20]],
  南西横:[[21,[-222.063,68.208],[-208.567,100.483],[-198.89,122.982],[-198.823,123.495],22,[-203.768,140.071]]],
  南辺:[[22,[-194.239,126.212],[-192.454,126.526],[-190.692,127.265],[-167.356,134.381],[-165.204,134.861],[-147.325,140.336],[-140.845,142.05],[-108.776,151.667],[-102.554,149.893],[-96.763,147.974],[-95.269,147.731],[-91.989,146.565],白棟分岐,23,24,38,鏡南分岐,[-12.377,179.123],[-11.36,179.447]]],
  南北:[[23,[-55.278,127.226],[-54.818,107.931],[-53.701,102.474],[-52.924,74.786],20,[-51.976,66.014],[-47.814,52.231]],[[-46.509,49.989],[-37.692,35.604],19,[-8.495,36.258],[-2.502,39.543],[-2.928,61.097],[-3.264,69.176]],[[-4.208,72.234],25,[-7.952,84.776],[-23.63,110.35],[-25.686,115.64],[-30.844,124.438],[-34.698,130.173]],[[-36.136,132.575],24]],
  南東:[[25,[15.824,78.014],[30.688,81.19],[94.362,97.361],[107.836,102.714],[126.397,113.155],[137.97,121.724],[148.258,134.083],26,[179.775,182.367],49,[225.979,232.026],67]],
  南東横:[[26,37,[130.938,178.98],[110.435,199.905],[109.647,200.28],[99.295,203.223],27,[93.079,223.861],[92.929,225.068]]],
  水際:[[[-11.36,179.447],[14.403,187.163],[21.16,188.991],[84.363,207.948],27]],
  西環:[[40,[-336.995,70.03]]],
  西路:[[[-674.808,-310.288],[-663.924,-303.0],[-662.052,-302.022],[-661.149,-301.214],[-652.7,-295.501],[-646.122,-291.307],[-601.021,-260.894],[-590.263,-253.957],[-556.561,-231.323]],[[-555.061,-230.328],[-546.775,-224.91],30,[-520.044,-206.977],29,[-470.536,-199.365]],[[-413.102,-190.623],[-412.632,-190.511],[-408.375,-183.323],[-405.998,-179.734],[-399.061,-167.691],28,[-357.563,-155.127]]],
  西門南:[[28,[-402.656,-151.643],[-403.257,-150.049],[-404.619,-148.278],[-404.96,-147.547],[-416.915,-107.034]]],
  西門東:[[29,[-484.381,-220.245]]],
  西門西:[[30,[-532.523,-225.505],[-527.162,-228.354],[-523.369,-234.245]]],
  西交通:[[[-665.645,-565.873],[-667.705,-560.223],[-670.856,-555.709],[-672.671,-552.711],[-676.154,-548.059],[-678.814,-543.58],35,[-683.082,-537.047],[-686.436,-532.189],[-686.658,-531.479],[-678.839,-508.785],[-676.282,-502.154],[-675.483,-499.36],[-673.681,-494.691],[-668.916,-480.672],[-667.886,-474.964]]],
  西交通南:[[[-664.687,-456.985],[-661.091,-437.107],[-661.391,-432.418],[-662.096,-426.856],31,[-663.278,-410.396],[-663.562,-404.7],[-665.198,-384.469],[-677.534,-365.815],[-684.492,-317.013],[-688.917,-310.71],[-689.592,-310.072],[-707.259,-321.881],[-710.412,-324.181]]],
  西交通北:[[[-665.645,-565.873],34,[-663.679,-571.843],[-658.594,-579.74],33,[-642.294,-604.095],[-636.708,-612.271],[-634.616,-614.467],[-618.758,-637.066],32,[-599.177,-665.705],[-597.857,-668.182],[-595.897,-671.086],[-594.98,-672.989],[-590.392,-680.253],[-590.008,-680.351],[-587.44,-678.635]]],
  北端枝:[[32,[-602.12,-650.47]]],
  未来枝:[[33,[-640.125,-600.703]]],
  画廊枝:[[34,[-661.076,-565.907],[-659.894,-568.0]]],
  暮らし枝:[[35,[-672.64,-538.63]]],
  南西枝:[[36,[-228.395,72.809]]],
  南東枝:[[37,[144.602,171.505],[148.233,175.243]]],
  西交通西:[[[-664.687,-456.985],[-677.597,-455.038],[-695.603,-466.912],[-726.341,-487.868],[-730.992,-490.781],[-731.834,-490.812],[-744.014,-489.092]]],
  西交通東:[[31,[-660.756,-419.882],[-650.224,-412.609],[-649.317,-412.157],[-648.797,-412.717],[-638.167,-428.94],[-633.293,-442.062],[-627.903,-455.838],[-601.452,-495.41],[-599.718,-498.822]]],
  東環:[[[90.322,-303.947],13,[108.085,-298.114],[122.218,-292.528],[140.257,-284.38],[156.061,-275.985],[170.869,-267.049],[175.801,-263.815],[190.498,-253.434],[201.786,-244.5],[211.672,-235.914],[219.833,-228.398],[226.793,-221.224],48,60,[239.705,-207.44],61,[249.033,-196.216],[255.689,-187.461],9,[271.053,-164.431],[276.713,-154.884],[285.613,-137.984],[293.865,-119.218],[299.189,-105.195],1,[302.508,-95.128],[305.624,-84.683],[308.732,-72.369],7,[312.402,-54.545],[314.739,-39.524],[316.373,-23.202],[316.741,-17.211],[317.169,-3.615],3,[316.975,9.385],10,[315.254,34.219],[314.03,44.649],[311.658,59.058],[307.66,77.329],11,[302.349,95.887],[298.438,107.552],[292.12,123.662],[284.821,139.905],12,[276.772,155.0]]],
  西環北:[[[-313.701,-47.443],[-313.032,-51.895],57,[-310.321,-66.146],[-307.433,-78.106],[-304.839,-87.662],[-300.435,-101.582],[-297.237,-110.741],[-292.406,-122.81],[-288.908,-130.447]]],
  東森枝:[[39,[77.0,-100.12]]],
  西環南:[[40,[-312.65,53.392],51,[-314.005,44.597],[-315.297,35.086],52,[-316.05,26.118],[-316.511,19.637],[-317.005,13.154],[-317.211,2.256],41,[-316.737,-17.635],[-316.029,-26.004]]],
  鏡横:[[38,[-39.529,161.227],[-43.283,161.957]]],
  鏡南枝:[[鏡南分岐,[-26.307,177.42]]],
  環六外:[[41,[-320.952,-7.553],[-333.604,-8.012],[-339.691,-8.587]]],
  環十三:[[[-286.886,-135.152],42,[-282.024,-145.131]],[[-262.885,-132.422],[-276.573,-136.311],[-277.21,-136.634],42,[-289.586,-142.852],[-303.55,-150.026],[-305.207,-149.828]]],
  環十九:[[[-238.717,-208.765],43,[-232.707,-215.464]],[43,[-244.496,-219.994],65]],
  環二十一:[[[-215.907,-232.298],44,[-209.217,-238.318]],[44,[-220.523,-244.154],[-227.949,-252.269]]],
  環二十三:[[[-195.237,-249.919],45,[-188.059,-255.348]],[45,[-198.826,-262.125],[-205.32,-271.005]]],
  環三十三:[[[-6.089,-317.069],46,[2.91,-317.124]],[46,[-1.662,-328.896],66]],
  環三十七:[[[54.532,-312.405],47,[63.573,-310.702]]],
  環四十九外:[[48,[232.324,-222.668],[245.877,-235.552]]],
  // 78番の海側は現行の地上柵の手前まで。現地の終端ではない。
  環七十七:[[[223.875,225.077],49,[215.531,233.064],[210.832,236.859],50,[212.619,249.96],[221.89,261.046]]],
  // 柱番号02から78まで。始終点の先は直進させず、既存の折れを維持。
  環直進西:[[[-316.029,-26.004],[-315.507,-32.039],[-314.857,-38.062],56,[-313.701,-47.443]],[[-288.908,-130.447],[-286.886,-135.152]],[[-282.024,-145.131],[-278.679,-151.297],[-275.264,-157.423],[-271.715,-163.472],[-268.033,-169.442],[-264.22,-175.328],[-260.278,-181.129],[-256.209,-186.841],[-252.014,-192.462],[-247.695,-197.988],[-243.256,-203.418],[-238.717,-208.765]],[[-232.707,-215.464],[-228.598,-219.762],[-224.437,-224.01],[-220.197,-228.179],[-215.907,-232.298]],[[-209.217,-238.318],58,[-201.842,-244.565],59,[-195.237,-249.919]]],
  環直進北:[[[-188.059,-255.348],[-182.174,-259.548],[-176.21,-263.633],[-170.153,-267.582],[-164.009,-271.392],[-157.779,-275.06],[-151.468,-278.586],[-145.077,-281.966],[-138.611,-285.201],[-132.073,-288.286],[-125.467,-291.222],[-118.795,-294.007],[-112.061,-296.639],[-105.269,-299.117],[-98.423,-301.439],[-91.525,-303.604],[-84.58,-305.612],[-77.591,-307.461],[-70.561,-309.15],[-63.495,-310.678],[-56.396,-312.045],[-49.267,-313.249],[-42.113,-314.291],[-34.937,-315.17],[-27.743,-315.884],[-20.534,-316.434],[-13.315,-316.82],[-6.089,-317.069]],[[2.91,-317.124],[10.321,-316.932],[17.726,-316.604],[25.122,-316.103],[32.504,-315.43],[39.868,-314.584],[47.21,-313.566],[54.532,-312.405]],[[63.573,-310.702],[67.583,-309.814],53,[77.868,-307.391],[84.115,-305.74],[90.322,-303.947]]],
  環直進南東:[[[276.772,155.0],[273.929,160.059],[270.993,165.065],54,[264.093,176.062],62,[257.568,185.562],63,[251.334,193.912],[247.573,198.682],[243.722,203.378],[239.781,208.001],55,[231.87,216.795],[227.911,220.973],[223.875,225.077]]],
  環三外:[[51,[-330.668,54.936],[-336.013,53.213]]],
  環四外:[[52,64]],
  環三十八外:[[53,[76.693,-331.032]]],
  環七十三外:[[54,[275.048,174.998],[287.167,182.963]]],
  環七十六外:[[55,[247.89,223.844],[252.42,228.079]]]
}

// 路面と同じ世界座標。折れの両側では同じ二等分線までを各列の切り口とする。
const plus=([x,z],[u,v],k=1)=>[x+k*u,z+k*v]
const turn=([x,z])=>[-z,x]
const dot=([x,z],[u,v])=>x*u+z*v
function direction(a,b){
  const [x,z]=plus(b,a,-1),r=Math.hypot(x,z)
  return [x/r,z/r]
}
const point=i=>typeof i==='number'?junctions[i-1]:i
const edged=new Set(['西交通北','未来枝','画廊枝','北端枝'])
// 進行方向を横切る点状ブロックの枚数。踏切08・22・50・74の両側と、
// 昇降機04・19・33・77・62・52の手前。62は降車時の片側の張り出しから幅を推定。
const warningRows=new Map([[56,3],[57,3],[58,3],[59,3],[60,3],[61,3],[62,3],[63,3],
                           [64,2],[65,2],[66,2],[67,3],[68,2],[69,2],[白棟前,4],
                           [東案内+6,3],[東案内+7,3],[東案内+8,3],[東案内+9,3],[東案内+10,3],[東案内+11,3]])
function survey(){
  const links=new Map(),runs=[]
  function add(p,q,black){
    const pos=point(p),key=pos.join(',')
    if(!links.has(key))links.set(key,{pos,arms:[],index:typeof p==='number'?p:0,black:0})
    const join=links.get(key)
    if((black!==4&&black!==5)||(p!==6&&p!==東案内+1))join.black||=black
    const arm={d:direction(pos,point(q)),pos}
    join.arms.push(arm)
    return arm
  }
  for(const [name,rows] of Object.entries(paths)){
    for(const row of rows){
      for(let j=1;j<row.length;j++){
        const p=row[j-1],q=row[j]
        // 232-1の分岐からnull²西側まで。左右の暗色帯の谷の間は測線で約38cm。
        const framed=name==='白棟横'||(name==='南辺'&&(q===白棟分岐||q===23||q===24||q===38||p===38||p===鏡南分岐||j===row.length-1))||
          (j===1&&(name==='鏡横'||name==='鏡南枝'))||
          (name==='南北'&&(p===23||q===24))
        // Mori-14・Mori-11。コップの脇の折れと森側の直線。縁の見かけ幅は両側とも約90mm。
        // 113-1・3と123-0・2。中央300mmとした両側比。西の黒縁71mm、東64mm。端の継目と影を含む概算。
        // B03・E012・B21。中央300mm基準で、外縁の暗い目地を含む灰色の側帯。
        const black=name==='東内'&&j===2?6:name==='西交通南'&&j===9?7:name==='東門横'||name==='東案内西'?4:name==='東案内東'||(name==='東壁沿'&&q===東案内+2)?5:name==='森北'&&j>=8&&j<=16?3:framed?2:edged.has(name)
        runs.push({a:add(p,q,black),b:add(q,p,black),black})
      }
    }
  }
  const pads=[]
  for(const {pos,arms,index,black} of links.values()){
    if(!index){
      for(const a of arms){
        const b=arms.find(v=>v!==a)
        if(!b){a.side=turn(a.d);a.end=true;continue}
        const v=turn(plus(a.d,b.d,-1)),scale=1-dot(a.d,b.d)
        a.side=[v[0]/scale,v[1]/scale]
      }
      continue
    }
    const tiles=warningRows.get(index)
    if(tiles){
      const along=arms.length===1?arms[0].d:direction(arms[1].d,arms[0].d)
      for(const [i,arm] of arms.entries()){
        const d=i?[-along[0],-along[1]]:along
        arm.pos=plus(pos,d,index===69?.45:.15)
        arm.side=turn(d)
      }
      // 白棟の横列は線の軸から片側に約17cm偏る。半枚ずらして線を3枚目に合わせる。
      const center=index===白棟前?plus(pos,turn(along),-.15):pos
      pads.push({pos:center,arms,along,lateral:turn(along),index,tiles,black})
      continue
    }
    // 丁字は直進側の一列と枝側の一列。十字だけは中央列の両側に一列ずつ。
    let u,v,score=2
    for(const p of arms)for(const q of arms){
      const d=dot(p.d,q.d)
      if(d<score){score=d;u=p;v=q}
    }
    const bend=arms.length===2
    const branch=bend?v:arms.find(a=>a!==u&&a!==v)
    let along=bend?u.d:direction(v.d,u.d)
    if(dot(branch.d,turn(along))<0)along=bend?v.d:direction(u.d,v.d)
    const lateral=turn(along)
    for(const arm of arms){
      const axis=Math.abs(dot(arm.d,along))>.707?along:lateral
      const sign=dot(arm.d,axis)<0?-1:1
      arm.pos=plus(pos,axis,.45*sign)
      arm.side=turn([axis[0]*sign,axis[1]*sign])
    }
    pads.push({pos,arms,along,lateral,cross:arms.length===4,bend,index,black})
  }
  return {pads,runs}
}

// 各面の接地高を散策側の関数から取る。主材の色は sRGB の頂点色。
const ochre=[217,173,91],face=[223,179,97],edge=[160,112,62]
const rib=[231,189,108],foot=[183,132,68],blackEdge=[49,47,44]
// いのちパークの小割の上。231-0、231-2、231-4、232-1の淡い黄土色。
// 暗い縁材・表示域は従来どおり。両端は測点の外で段階的に既存色に戻す。
const inochiTile=new Map([
  [ochre,[187,160,157]],[face,[193,165,163]],[rib,[203,174,172]],
  [foot,[156,128,125]],[edge,[141,115,113]]
])
// 広場側の横断蓋は既存の gate-approach.js の上端+12mm。両端を1枚でまたぐ。
function crossingLip(x,z){
  if(x<714||x>716||z< -235||z> -233)return 0
  const d=.63085*(x-556.63)-.77591*(z+147.41)
  // 水平の下地と近接時の突起で同じ高さを参照。両側は各端の切り物1枚で元の地表へ接続する。
  return .012*Math.max(0,Math.min(1,(167.394-d)/.1543,(d-166.664)/.2776))
}
function batch(ground,upper=false){
  const xyz=[],rgb=[],indices=[]
  function point(p,h,color){
    const [x,z]=p
    xyz.push(x,(upper?(ground(x,z)??p[3]):ground(x,z))+h+(upper?(p[2]??0):crossingLip(x,z)),z)
    if(upper){
      // 西南西・北西の降り口に接する区間。5号機付近は元の色。
      const t=Math.max(0,Math.min(1,(Math.abs(z+34.99)-93)/17))
      rgb.push(color[0]*.674-3*t,color[1]*.785+13*t,color[2]*.82+59+28*t)
    }
    else if(inochiTile.has(color)&&((x>127&&x<176&&z> -101&&z< -91)||(x> -689&&x< -670&&z> -365&&z< -315))){
      // 250329_054・183。通路によって下地の照りと帯の青みが異なる。
      const side=x>0
      const t=side?Math.min(1,(x-127)/12,(176-x)/12):Math.min(1,(z+365)/14,(-315-z)/11)
      rgb.push(Math.round(color[0]*(1-(side?.046:-.076)*t)),Math.round(color[1]*(1+(side?.008:.235)*t)),Math.round(color[2]+(side?46:104)*t))
    }
    else if(x>454&&x<620&&z> -129&&z< -35&&(inochiTile.has(color)||color===blackEdge)){
      const w=Math.max(0,Math.min(1,(x-454)/14,(620-x)/15,(z+129)/19,(-35-z)/12))
      const t=Math.min(1,Math.max(0,(x-482)/24))
      const inSun=Math.min(1,Math.max(0,(x-519)/3),Math.max(0,(583-x)/4))
      const crossing=Math.min(1,Math.max(0,(x-581)/7))
      const paving=Math.max(Math.min(1,Math.max(0,(477.315-x)*2)),Math.min(1,Math.max(0,(x-523)/5)))
      const door=Math.min(1,Math.max(0,(x-481)/4),Math.max(0,(499-x)/5))
      if(color===blackEdge)rgb.push(Math.round(49+w*(-5+13*t-10*door+39*paving)),Math.round(47+w*(-1+12*t-5*door+44*paving)),Math.round(44+w*(15+6*t-12*door+58*paving)))
      else rgb.push(Math.round(color[0]*(1-(.342-.099*t+.041*door+.104*inSun+.16*crossing)*w)),Math.round(color[1]*(1-(.288-.032*t+.026*door+.016*inSun+.071*crossing)*w)),Math.round(color[2]+w*(35-8*t-6*door+15*inSun+19*crossing)))
    }
    else if(x> -18.33&&x<38.35&&z> -167.5&&z< -146.2&&(inochiTile.has(color)||color===forestEdge)){
      const t=Math.max(0,Math.min(1,(x-5.7)/6.3))
      if(color===forestEdge)rgb.push(Math.round(91+10*t),Math.round(101+6*t),Math.round(128+3*t))
      else rgb.push(Math.round(color[0]*(.559+.047*t)),Math.round(color[1]*(.672+.042*t)),Math.round(color[2]*.81+49+7*t))
    }else if(x>91&&x<180&&z>116&&z<224&&inochiTile.has(color)){
      // 35-4/0/3・36-0。角と短辺は淡い黄土色。北の敷材の色から接続する。
      const south=Math.min(1,Math.max(0,(z-187)/9),Math.max(0,(224-z)/13),Math.max(0,(x-91)/7),Math.max(0,(135-x)/11))
      const t=Math.max(0,Math.min(1,(x-100)/11,(180-x)/13,(z-116)/17,(204-z)/12))*(1-south)
      rgb.push(Math.round(color[0]*(1-.326*t-0.150*south)),Math.round(color[1]*(1-.21*t-0.139*south)),Math.round(color[2]*(1-.2*t-0.160*south)+66*t+61.0*south))
    }else if(x> -108&&x<2&&z>118&&z<193){
      const local=inochiTile.get(color)
      const t=Math.min(1,(x+108)/12,(2-x)/12,(z-118)/9,(193-z)/11)
      // 231-0・2・4の三方向。角で急に変わらないよう、分岐から各方へ測色差をなじませる。
      if((local||color===signatureEdge)&&x> -86&&x< -44&&z>128&&z<149){
        const ramp=a=>Math.max(0,Math.min(1,a))
        const fade=ramp(Math.min(x+86,-44-x,z-128,149-z)/3)
        const w=ramp((-68.74-x)/2.7)*fade
        const e=ramp((x+68.74)/2.1)*ramp((140.1-z)/1.6)*fade
        const far=ramp((x+63)/6)*fade
        const b=ramp((z-139.5)/2.1)*ramp((x+69.1)/1.2)*ramp((-64-x)/2.5)*fade
        if(local)rgb.push(Math.round(local[0]+14*w+6*far-4*b),Math.round(local[1]+3*w+e+1*far),Math.round(local[2]+4*b-w))
        else{
          const k=e*(1-far)
          rgb.push(Math.round(color[0]+2*w-7*k),Math.round(color[1]+w-5*k),Math.round(color[2]+w-4*k-2*b))
        }
      }else if(local)for(let i=0;i<3;i++)rgb.push(Math.round(color[i]*(1-t)+local[i]*t))
      else rgb.push(...color)
    }else rgb.push(...color)
    return xyz.length/3-1
  }
  function plane(frame,a,b,c,d,y,color){
    const i=point(frame(a,c),y,color)
    point(frame(a,d),y,color);point(frame(b,d),y,color);point(frame(b,c),y,color)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  // 進行方向を u、直交方向を v とする。四角錐台の側面と上面を組む。
  function bevel(frame,a,b,c,d,base,top,lip,low,high){
    const i=point(frame(a,c),base,low)
    point(frame(a,d),base,low);point(frame(b,d),base,low);point(frame(b,c),base,low)
    plane(frame,a+lip,b-lip,c+lip,d-lip,top,high)
    for(let k=0;k<4;k++){
      const t=i+k,r=i+(k+1)%4
      indices.push(t,r,r+4,t,r+4,t+4)
    }
  }
  function wall(frame,a,b,c,d,color){
    const i=point(frame(a,b),0,color)
    point(frame(c,d),0,color);point(frame(c,d),.0016,color);point(frame(a,b),.0016,color)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function dome(frame,x,z){
    const i=xyz.length/3
    for(let j=0;j<2;j++){
      const r=j?.006:.011
      for(const [u,v] of circle)point(frame(x+r*u,z+r*v),j?.008:.003,j?rib:foot)
    }
    const n=circle.length
    for(let j=0;j<n;j++){
      const a=i+j,b=i+(j+1)%n
      indices.push(a,b,b+n,a,b+n,a+n)
      if(j&&j<n-1)indices.push(i+n,a+n,b+n)
    }
  }
  function finish(mat){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
    g.setIndex(indices)
    g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,mat)
    m.name='視覚障害者誘導用ブロック'
    return m
  }
  return {plane,bevel,dome,wall,finish,ground}
}
const circle=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6),-Math.sin(i*Math.PI/6)])
// 231-0/2/4・232-1と06OC95982C/D。中央300mm、両側各75mmの灰色の縁。
const signatureEdge=[148,150,175],signatureJoint=[77,79,96]
const forestEdge=[98,106,132],leafEdge=[146,136,157],noteEdge=[147,141,162]
function lineSurface(g,run,near){
  const {frame,step,count,black}=run
  const edging=black===6?leafEdge:black===7?noteEdge:black===3?forestEdge:black===2?signatureEdge:blackEdge
  const border=black===6?.079:black===7?.075:black===3?.09:black===2?.075:black===4?.071:black===5?.064:black?.052:0
  if(!near){
    const w=.15
    // 同じ高さが続く区間は端の切り口を保って面を統合。勾配があれば枚ごとに採る。
    const h=g.ground(...frame(0,0))
    let flat=true
    for(let j=0;j<=count&&flat;j++){
      for(const v of [-w,0,w]){
        if(g.ground(...frame(j*step,v))!==h){flat=false;break}
      }
    }
    for(let i=0;i<count;){
      const next=flat&&i>1&&i<count-2?(black===2?Math.min(i+8,count-2):count-2):i+1
      const a=step*i,b=step*next
      i=next
      g.plane(frame,a,b,-w,w,.0016,ochre)
      if(black===2||black===3||black===6||black===7){
        // 外側の目地も各縁幅に含める。地面側の面と同じメッシュにまとめる。
        const outer=w+border,join=outer-.004
        g.plane(frame,a,b,-outer,-join,.0016,signatureJoint)
        g.plane(frame,a,b,-join,-w,.0016,edging)
        g.plane(frame,a,b,w,join,.0016,edging)
        g.plane(frame,a,b,join,outer,.0016,signatureJoint)
      }else if(black){
        g.plane(frame,a,b,-w-border,-w,.0016,edging)
        g.plane(frame,a,b,w,w+border,.0016,edging)
      }
    }
    return
  }
  for(let i=0;i<count;i++){
    const a=i*step,b=a+step
    const w=.15+border,c=black?edging:edge
    g.wall(frame,a,w,b,w,c)
    g.wall(frame,b,-w,a,-w,c)
    if(i===0&&run.start)g.wall(frame,a,-w,a,w,c)
    if(i===count-1&&run.end)g.wall(frame,b,w,b,-w,c)
    g.bevel(frame,a+.001,b-.001,-.149,.149,.0016,.003,.0014,edge,face)
    for(let j=0;j<4;j++){
      const v=(j-1.5)*.075
      g.bevel(frame,a+.01,b-.01,v-.0135,v+.0135,.003,.008,.005,foot,rib)
    }
  }
}
// 四隅を判別できる警告面。標識のコードは含めない。
const marked=new Set([1,7,13,40,41,42,44,45,46,48,49,50,東案内+2])
function alertSurface(g,pad,near){
  const {pos,along,lateral,cross,bend,index,black}=pad
  const edging=black===2?signatureEdge:blackEdge
  const border=black===2?.075:black===4?.071:black===5?.064:black?.052:0
  const joint=(black===2||black===5&&!pad.tiles)&&!cross&&!bend
  const frame=(u,v)=>{
    if(joint){
      // 分岐から最初に切られた1枚は斜めに出る。灰色の角を両側ともその実際の辺へ寄せる。
      const h=.45+border,w=.15+border
      if((Math.abs(u)===h&&v===w)||(Math.abs(u)===w&&v===h)){
        const side=v===w,axis=side?along:lateral,sign=side?Math.sign(u):1
        const arm=pad.arms.find(a=>sign*dot(a.d,axis)>.707)
        const t=side?dot(arm.side,lateral)*v:dot(arm.side,along)*u
        const p=arm.edgeFrame(0,t),dir=plus(arm.edgeFrame(.30,t),p,-1)
        return plus(p,dir,sign*border/dot(dir,axis))
      }
    }
    return plus(plus(pos,along,u),lateral,v)
  }
  if(pad.tiles){
    const w=.15*pad.tiles
    // 2号機の地上。横の2枚に表示域、その手前に点状1枚（gnSnvSkFMsg 2:09〜2:10）。
    const tail=index===69
    if(!near){
      g.plane(frame,-.15,.15,-w,w,.0016,ochre)
      if(black===4||black===5){
        g.plane(frame,-.15-border,-.15,-w-border,w+border,.0016,edging)
        for(const d of [-1,1]){
          g.plane(frame,-.15,.15,d*w+Math.min(0,d*border),d*w+Math.max(0,d*border),.0016,edging)
          g.plane(frame,.15,.15+border,Math.min(d*(.15+border),d*(w+border)),Math.max(d*(.15+border),d*(w+border)),.0016,edging)
        }
      }
      if(tail)g.plane(frame,.15,.45,-.15,.15,.0016,ochre)
      return
    }
    for(const side of [-1,1]){
      const h=.15*side
      g.wall(frame,-.15,w*side,.15,w*side,edge)
      if(side<0&&pad.arms.length===1)g.wall(frame,h,-w,h,w,edge)
      else{
        const gap=index===白棟前?.15:0
        g.wall(frame,h,-w,h,gap-.15,edge)
        g.wall(frame,h,gap+.15,h,w,edge)
      }
    }
    if(tail)for(const v of [-.15,.15])g.wall(frame,.15,v,.45,v,edge)
    for(let i=0;i<pad.tiles+Number(tail);i++){
      const extra=i===pad.tiles,u=extra?.30:0,v=extra?0:.30*i+.15-w,mark=tail&&!extra
      g.bevel(frame,u-.149,u+.149,v-.149,v+.149,.0016,.003,.0014,edge,face)
      for(let k=-2;k<=2;k++)for(let l=-2;l<=2;l++){
        if(!mark||k||l)g.dome(frame,u+k*.06,v+l*.06)
      }
      if(mark)g.plane(frame,-.04,.04,v-.04,v+.04,.00328,[158,155,71])
    }
    return
  }
  if(!near){
    const lo=cross?-.45:-.15
    for(let i=bend?0:-1;i<=1;i++){
      for(let j=cross?-1:0;j<=1;j++)g.plane(frame,.30*i-.15,.30*i+.15,.30*j-.15,.30*j+.15,.0016,ochre)
    }
    if(joint){
      // 丁字の3本に重ならないよう、縁の外端で切り合わせる。
      const half=.45+border,w=.15+border
      g.plane(frame,-.45,.45,-w,-.15,.0016,edging)
      g.plane(frame,-half,-.45,w,.45,.0016,edging)
      g.plane(frame,.45,half,w,.45,.0016,edging)
      g.plane(frame,-half,-w,.45,half,.0016,edging)
      g.plane(frame,w,half,.45,half,.0016,edging)
    }else if(black){
      g.plane(frame,-.502,.502,lo-.052,lo,.0016,edging)
      g.plane(frame,-.502,-.45,.15,.45,.0016,edging)
      g.plane(frame,.45,.502,.15,.45,.0016,edging)
      g.plane(frame,-.502,-.15,.45,.502,.0016,edging)
      g.plane(frame,.15,.502,.45,.502,.0016,edging)
    }
    return
  }
  const half=.45+border,w=.15+border,c=black?edging:edge
  for(const side of [-1,1]){
    const h=side*half
    if(bend&&side<0){g.wall(frame,-w,-w,half,-w,c);g.wall(frame,-w,-w,-w,half,c);continue}
    if(!cross&&side<0)g.wall(frame,joint?-.45:-half,-w,joint?.45:half,-w,c)
    else{
      if(!bend)g.wall(frame,-half,h,-w,h,c)
      g.wall(frame,w,h,half,h,c)
    }
    g.wall(frame,h,w,h,half,c)
    if(cross)g.wall(frame,h,-w,h,-half,c)
  }
  for(let i=bend?0:-1;i<=1;i++)for(let j=cross?-1:0;j<=1;j++){
    const u=.30*i,v=.30*j
    g.bevel(frame,u-.149,u+.149,v-.149,v+.149,.0016,.003,.0014,edge,face)
    const mark=marked.has(index)&&(bend||i!==0)&&(!cross||j!==0)
    for(let k=-2;k<=2;k++)for(let l=-2;l<=2;l++){
      if(mark&&!k&&!l)continue
      g.dome(frame,u+k*.06,v+l*.06)
    }
    // 公式VR（RL-mid46 ほか）と視察写真で確認した四隅の shikAI 表示域。
    // 色と外形だけを載せる。符号、ファインダー、リンクは作らない。
    if(mark)g.plane(frame,u-.04,u+.04,v-.04,v+.04,.00328,[158,155,71])
  }
}


// RU-in61 と RU-in50 間の木床。19,600分割の方位と半径310mからの差（cm）。
// 点群の軸を内縁の柵と乗場の両手すりで登録。降り口上の既存面を除き、最初に屋上へ近づいた時に生成する。
function skyGuides(add,slab){
  const lines=[
    [9016.08936,9434.10333,2.857684,3.025745,139,[33.893,37,44,54,62,69,77,79,81,82,82,81,79,80,80,81,81,82,81,79,77,76,76,75.984],1],
    [9443.13762,11346.29457,3.025745,-2.624277,632,[75.984,77,78,80,82,81,81,80,77,74,75,78,81,82,81,80,81,80,74,71,72,72,72,72,72,75,76,76,77,76,77,79,79,77,77,79,79,78,76,74,73,73,72,72,72,73,76,78,78,75,73,71,71,73,75,76,75,73,71,69,69,70,72,73,73,73,72,71,70,71,73,74,74,75,76,76,75,75,74,73,72,74,80,84,86,85,81,75,73,72,73,76,77,76,75,74,71,63,52,40,30,24.887],2],
    [9438.62047,310.75951,-312.80291,36.54527,12,0,12.4845]
  ]
  const q=Math.PI/9800
  function run(n,at){
    const step=.3
    for(let j=0;j<n;j+=20){
      const count=Math.min(n-j,20)
      const frame=(s,w)=>at((j+s/step)/n,w)
      add(...frame(count*step*.5,0).slice(0,2),lineSurface,{frame,step,count},slab)
    }
  }
  for(const [a,b,c,d,n,r,stop=0] of lines){
    if(!r){
      // 5号機の分岐。既設の乗場とは別の側にある短い区間。
      const x=Math.cos(a*q),z=Math.sin(a*q),pos=[b*x,b*z]
      add(...pos,alertSurface,{pos,along:[z,-x],lateral:[x,z]},slab)
      run(n,(t,w)=>[(b+.45)*x*(1-t)+c*t-z*w,(b+.45)*z*(1-t)+d*t+x*w,.006*Math.min(1,Math.max(0,3-n*(1-t))),stop])
      continue
    }
    const start=Math.atan2(Math.sin(c-a*q),Math.cos(c-a*q))
    const end=Math.atan2(Math.sin(d-b*q),Math.cos(d-b*q))
    run(n,(t,w)=>{
      const index=t*(r.length-1),j=Math.min(r.length-2,Math.floor(index))
      const theta=q*(a+(b-a)*t)
      const radius=310+.01*(r[j]+(r[j+1]-r[j])*(index-j))
      const l=Math.max(0,1-n*t),h=Math.max(0,1-n*(1-t))
      const cross=theta+l*start+h*end
      const rise=.006*((stop&1?l:0)+(stop&2?h:0))
      return [radius*Math.cos(theta)-w*Math.cos(cross),radius*Math.sin(theta)-w*Math.sin(cross),rise]
    })
  }
}

// 広域では道筋を残し、目地、突起、表示域だけを近距離で生成する。
export function tactile(scene,light,ground,mobile=false,terrain){
  const {pads,runs}=survey()
  const wide=new Map(),detail=new Map()
  // 既存の床と同じ投光・雨天反射を受け、舗装柄の決定だけは頂点色に任せる。
  // 場外のアスファルト領域 (wet.js) では、ひび割れが黄帯に重ならないよう汎用材にする。
  function surface(kind,offset){
    const m=light.material(kind,null,[1,1,1],true)
    delete m.defines.PAVING
    if(kind===1&&offset)m.fragmentShader=m.fragmentShader.replace('vec3 tile=vec3(.214+sampleGrit.r*.719);',`
      vec3 tile=vec3(.214+sampleGrit.r*.719);
      if(col.b>col.r+.08&&P.y<3.&&((P.x> -93.&&P.x< -10.&&P.z>126.&&P.z<181.)||(P.x> -18.33&&P.x<38.35&&P.z> -167.5&&P.z< -146.2))){
        vec3 chip=texture2D(grain,P.xz*1.19).rgb;
        base*=.55+.64*chip.r+.164*sampleGrit.b;
      }`)
    // リング下の突起の面取りが画素より細いとき、照明計算を路面の法線に寄せる。
    // 近接時の立体と影はそのまま。遠景下地や路面案内の材質は変えない。
    if(kind===1&&!offset){
      m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',`
        vec3 base=tint*col;
        float footprint=max(length(dFdx(P)),length(dFdy(P)));
        if(r>306.&&r<341.){
          float fade=smoothstep(.003,.014,footprint);
          n=normalize(mix(n,vec3(0.,1.,0.),fade));
          if(P.y<8.&&col.r>col.g+.10)base=mix(base,vec3(217.,173.,91.)/255.,smoothstep(5.,15.,dist));
        }`)
    }
    // 停留所の誘導帯。513-2/3/4・514-1/2・516-2/3の木陰で黄土色が沈まないよう周辺の反射光を足す。
    if(kind===1)m.fragmentShader=m.fragmentShader.replace('float nd=nh*nh',`
      if(P.y<.08&&P.x>193.&&P.z>204.&&r>304.&&r<342.){
        float u=dot(P.xz-vec2(213.4,239.4),vec2(-.7604,.6495));
        float w=smoothstep(.0,6.,min(min(21.-abs(u),r-304.),342.-r));
        light+=vec3(.399,.246,.341)*w*(1.-vis)*(1.-after)*(1.-dusk*.59);
        base.b*=1.+.213*w;
      }
      float nd=nh*nh`)
    m.polygonOffset=offset
    m.polygonOffsetUnits=-1
    return m
  }
  const inside=[surface(1,true),surface(1,false)]
  const outer=[surface(5,true),surface(5,false)]
  function add(x,z,draw,item,slab){
    const external=x< -420||x>425
    const material=external?outer:inside
    const k=Math.floor(x/96)+64*Math.floor(z/96)+(external?4096:slab?8192:0)
    if(!wide.has(k))wide.set(k,{g:batch(slab||ground,!!slab),material})
    draw(wide.get(k).g,item,false)
    const i=Math.floor(x/10),j=Math.floor(z/10),id=i+256*j+(external?65536:slab?131072:0)
    if(!detail.has(id))detail.set(id,{x:10*i+5,z:10*j+5,items:[],mesh:null,material,slab})
    detail.get(id).items.push({draw,item})
  }
  for(const pad of pads)if(pad.black!==2&&pad.black!==5)add(...pad.pos,alertSurface,pad)
  for(const {a,b,black} of runs){
    const [x,z]=a.pos,[dx,dz]=plus(b.pos,a.pos,-1)
    const length=Math.hypot(dx,dz)
    // 標準部は300 mmピッチ。測線の余りは端の切り物だけで吸収する。
    const step=.30,n=Math.ceil(length/step),cut=(n*step-length)*.5
    const u=-dz/length,v=dx/length
    // 黒縁を含む直角の内側が反転しないよう、斜めの切り口は隣接二枚までで戻す。
    const reach=Math.min(2,n)
    for(let i=0;i<n;i+=20){
      const count=Math.min(20,n-i)
      const frame=(s,w)=>{
        const t=i+s/step
        const l=Math.max(0,1-t/reach),r=Math.max(0,1-(n-t)/reach),m=1-l-r
        const along=(t*step-cut*(Math.min(1,t)+Math.max(0,1-n+t)))/length
        return [x+dx*along+w*(l*a.side[0]+m*u-r*b.side[0]),
                z+dz*along+w*(l*a.side[1]+m*v-r*b.side[1])]
      }
      if(!i)a.edgeFrame=frame
      if(i+count===n)b.edgeFrame=(s,w)=>frame(count*step-s,-w)
      add(...frame(count*step*.5,0),lineSurface,{frame,step,count,black,start:!i&&a.end,end:i+count===n&&b.end})
    }
  }
  for(const pad of pads)if(pad.black===2||pad.black===5)add(...pad.pos,alertSurface,pad)
  function show(){
    for(const {g,material} of wide.values())scene.add(g.finish(material[0]))
    wide.clear()
  }
  show()
  let roofReady=false
  const signs=wayfinding(scene,light,ground,mobile,pads)
  const radius=mobile?19:26
  let lastX=Infinity,lastY=Infinity,lastZ=Infinity
  function update({x,y=0,z}){
    if((x-lastX)**2+(y-lastY)**2+(z-lastZ)**2<.36)return
    lastX=x;lastY=y;lastZ=z
    signs({x,y,z})
    if(!roofReady&&y>8&&x< -210&&z> -212&&z<142&&Math.abs(Math.hypot(x,z)-311)<65&&terrain?.sky){
      skyGuides(add,terrain.sky.slab)
      show()
      roofReady=true
    }
    for(const tile of detail.values()){
      const d=tile.slab&&y<7?Infinity:(x-tile.x)**2+(z-tile.z)**2+(tile.slab?(y-12)**2:y*y)
      if(!tile.mesh&&d<radius*radius){
        const g=batch(tile.slab||ground,!!tile.slab)
        for(const {draw,item} of tile.items)draw(g,item,true)
        tile.mesh=g.finish(tile.material[1])
        scene.add(tile.mesh)
      }else if(tile.mesh&&d>(radius+7)**2){
        tile.mesh.removeFromParent()
        tile.mesh.geometry.dispose()
        tile.mesh=null
      }
    }
  }
  return {update}
}

// リング分岐の路面案内。列は交点から見て手前から奥へ。左・右は矢印を向いて判定。
// 内外=半径方向、昇降=柱番号が増える/減る方向。空欄は判読不能で描かない。
// 森は日本語・英語併記、森印は森の F（黄緑）。F はフューチャーライフ（黄）。
const bands=[
  [40,'昇',-1,'S12 S01 L C W','581-3'],
  [41,'昇',-1,'S09 S01 L 森印 C W','572-0'],
  [41,'降',1,'_ _ E P X','572-4'],
  [42,'昇',-1,'_ _ _ _ E','557-4'],
  [42,'降',-1,'W11','557-4'],
  [42,'内',-1,'森 森印 _ _ _','557-4'],
  [42,'外',-1,'_ _ W? W? L','557-3'],
  [43,'昇',-1,'C18 C01 W05 W01 P E','543-2'],
  [43,'降',1,'_ _ _ _ L X F S','543-1'],
  [43,'外',-1,'昇降機','543-1'],
  [44,'昇',-1,'C17 C01 W05 W01 P E','539-0'],
  [44,'降',1,'C23 C18 W11 W06 L X F S','539-1'],
  [45,'昇',-1,'C16 C01 W05 W01 P E','535-3'],
  [45,'降',1,'_ _ W11 W06 L X F S','535-4'],
  [46,'昇',-1,'C11 C01 P 森印 E','660-3'],
  [46,'降',1,'C23 C12 L X S W','660-3'],
  [46,'外',-1,'昇降機','660-3'],
  [47,'内',-1,'森 森印 C10 C06','652-4'],
  [47,'降',-1,'_ _ _ X S W','652-0'],
  [13,'降',-1,'C23 C11 L S W','646-4'],
  [13,'昇',1,'_ _ X P E','646-4'],
  [13,'内',-1,'森 森印 _ _','646-4'],
  [48,'降',1,'C23 C03 L S W F','628-1'],
  [48,'昇',-1,'_ C01 X P E','628-2'],
  [48,'外',-1,'案内','628-1'],
  [1,'降',-1,'P01 E02 E01 L W C','614-1'],
  [1,'昇',-1,'P38 P17 E15 E08 S X','614-0'],
  [1,'内',-1,'森 森印 _ _','614-0'],
  [7,'降',1,'P01 E02 E01 L W C','610-1'],
  [7,'昇',-1,'P38 P17 E15 E08 S X','610-0'],
  [3,'降',-1,'P01 E08 E01 L W F C','604-2'],
  [10,'降',1,'P16 P01 E09 E01 L W F C','602'],
  [12,'降',1,'P18 P01 E10 E01 L W C','566'],
  [49,'降',1,'P19 P01 C E','516-2'],
  [49,'外',-1,'昇降機','516-2'],
  [50,'外',1,'矢印のみ','514-2'],
  [50,'降',1,'L W C S F X P E','514-1']
]
const palette={X:0x9a568d,S:0xdf6951,W:0x2464a2,L:0x78ae55,E:0xd74559,C:0x228acc,P:0x25977e,F:0xd5b548,森印:0xb5c94d}
const paper=0xf6f6ef,slate=0x424d57,ink=0x2f3640
const glyphCache=new Map()
function lettering(text){
  if(glyphCache.has(text))return glyphCache.get(text)
  const [w,h,loops]=signGlyph[text]
  const vertices=[],indices=[]
  for(const paths of loops){
    const rings=paths.map(p=>{
      const a=[]
      for(let i=0;i<p.length;i+=2)a.push(new T.Vector2(p[i]/w-.5,p[i+1]/h-.5))
      return a
    })
    const faces=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
    for(const f of faces)indices.push(...f.map(v=>v+vertices.length))
    for(const r of rings)for(const v of r)vertices.push([v.x,v.y])
  }
  const result={vertices,indices,ratio:w/h}
  glyphCache.set(text,result)
  return result
}
function signBatch(){
  const positions=[],colors=[],index=[]
  function vertex(p,c){
    positions.push(...p)
    colors.push(c>>16,c>>8&255,c&255)
  }
  function draw(frame,xy,tris,h,c){
    const start=positions.length/3
    for(const [x,y] of xy)vertex(frame(x,y,h),c)
    for(const i of tris)index.push(start+i)
  }
  function edge(frame,xy,h0,h,c){
    const start=positions.length/3
    for(const p of xy){vertex(frame(...p,h0),c);vertex(frame(...p,h),c)}
    for(let i=0;i<xy.length;i++){
      const a=start+2*i,b=start+2*((i+1)%xy.length)
      index.push(a,b,b+1,a,b+1,a+1)
    }
  }
  function shape(frame,xy,h,c,h0=null){
    if(h0!==null)edge(frame,xy,h0,h,0x393e43)
    const tris=[]
    for(let i=2;i<xy.length;i++)tris.push(0,i-1,i)
    draw(frame,xy,tris,h,c)
  }
  function capsule(frame,x,y,w,d,h,c,h0=null){
    const r=d/2,l=w/2-r,xy=[]
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/12
      xy.push([x+l+r*Math.sin(a),y-r*Math.cos(a)])
    }
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/12
      xy.push([x-l-r*Math.sin(a),y+r*Math.cos(a)])
    }
    shape(frame,xy,h,c,h0)
  }
  function text(frame,id,x,y,w,d,h,c,rotate=false){
    const {vertices,indices}=lettering(id)
    draw(frame,vertices.map(([u,v])=>rotate?[x+v*d,y-u*w]:[x+u*w,y+v*d]),indices,h,c)
  }
  function arrow(frame,x,y,size,h,c,dir=0){
    const p=[[-.088,-.52],[.088,-.52],[.088,.19],[.334,-.053],[.46,.073],[0,.53],[-.46,.073],[-.334,-.053],[-.088,.19]]
    draw(frame,p.map(([u,v])=>dir?[x+dir*v*size,y-dir*u*size]:[x+u*size,y+v*size]),
      [0,1,2,0,2,8,8,2,5,2,3,4,2,4,5,8,5,6,8,6,7],h,c)
  }
  function badge(frame,code,x,y,w,d,h,wall=false){
    const key=code==='森印'?'F':code
    const border=wall?.002:.004
    capsule(frame,x,y,w,d,h,paper,wall?0:null)
    capsule(frame,x,y,w-border*2,d-border*2,h+.00045,palette[code==='森印'?code:key[0]])
    if(key.endsWith('?'))text(frame,key[0],x-w*.265,y,d*.34,d*.44,h+.00091,paper)
    else if(key.length===1)text(frame,key[0],x,y,d*({W:.65,L:.36}[key]||.438),d*.48,h+.00091,paper)
    else{
      const label=key.slice(1)
      const d0=wall?.44:.48,unit=wall?.22:.245
      text(frame,key[0],x-w*.265,y,d*unit*1.53,d*d0,h+.00091,paper)
      if(label.length===2){
        for(let i=0;i<2;i++)text(frame,label[i],x+w*(.039+i*.195),y,d*unit,d*(wall?.351:.423),h+.00091,paper)
      }else text(frame,label,x+w*.112,y,w*.522,d*.292,h+.00091,paper)
    }
  }
  function finish(mat,name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
    g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mat)
    mesh.name=name
    return mesh
  }
  return {shape,capsule,text,arrow,badge,finish}
}


// 各枝の帯は直線の矩形を投影せず、警告面とその先のタイルの縁を共有する。
function band(pad,mode,side,codes,g,ground){
  const {pos,along,lateral}=pad
  const r=Math.hypot(...pos)
  let d=[pos[0]/r,pos[1]/r]
  if(mode==='昇'||mode==='降')d=turn(d)
  if(mode==='降'||mode==='内')d=d.map(x=>-x)
  const a=Math.abs(dot(d,along))>.7?along:lateral
  d=dot(d,a)<0?a.map(x=>-x):a
  const arm=pad.arms.find(p=>dot(d,p.d)>.71)
  if(!arm)return
  function frame(x,y,h){
    const [u,v]=arm.edgeFrame(y,side*.30+x)
    return [u,ground(u,v)+h,v]
  }
  const items=codes.split(' ')
  const info=items[0]==='案内',lift=items[0]==='昇降機'
  // 516-2。矢印のすぐ後ろにP19の緑。514-2の曲がりは矢印からLまで間隔が広い。
  const stop=pad.index===49||pad.index===50
  let y=items[0]==='森'||pad.index===49?.325:.535
  const rows=[]
  for(const token of items){
    const w=token==='森'?.67:token==='森印'||token.length===1?.222:.167
    rows.push([token,y+w/2])
    y+=w
  }
  const partial=items[0]==='矢印のみ'
  const length=partial?1.84:info?1.05:lift?.62:Math.ceil((y+.036)*10)/10
  g.shape(frame,[[-.149,.001],[.149,.001],[.149,length],[-.149,length]],.00145,stop?0x797679:0x4b535c,0)
  g.arrow(frame,0,.156,.151,.0023,paper)
  // 514-2の白い見出しと丸印は字形がつぶれているので保留。
  if(partial)return
  if(info||lift){
    const at=info?.86:.431
    g.capsule(frame,0,at,.192,.192,.00193,paper)
    if(info)g.text(frame,'i',0,at,.042,.126,.00259,ink)
    else elevator(g,frame,0,at)
    return
  }
  for(const [id,at] of rows){
    if(id==='_')continue
    if(id==='森'){
      g.text(frame,'静けさの森',.047,at,.481,.085,.00229,paper,true)
      g.text(frame,'Forest of Tranquility',-.039,at,.566,.052,.00229,paper,true)
    }else{
      const single=id==='森印'||id.length===1
      g.badge(frame,id,0,at,single?.194:.239,single?.194:.135,.00186)
    }
  }
}
function elevator(g,frame,x,y){
  const rect=(a,b,w,d)=>g.shape(frame,[[a,b],[a+w,b],[a+w,b+d],[a,b+d]],.0025,ink)
  rect(x-.058,y-.046,.116,.009);rect(x-.058,y+.028,.116,.009)
  rect(x-.058,y-.037,.009,.065);rect(x+.049,y-.037,.009,.065)
  for(let k=-1;k<=1;k++){
    const p=x+k*.029
    rect(p-.008,y-.033,.016,.033)
    g.capsule(frame,p,y+.012,.017,.017,.0025,ink)
  }
  g.arrow(frame,x-.021,y+.058,.029,.0025,ink)
  g.arrow((a,b,h)=>frame(x+.021-a,y+.058-b,h),0,0,.029,.0025,ink)
}


// 既存の番号板を調査済みの柱だけ差し替える。未照合の柱には影響させない。
export function replacedPlate(x,z){
  return signPosts.some(row=>Math.hypot(x-row[1],z-row[2])<.015)
}
function onPost(g,post){
  const [number,x,z,w,d,t,numberFace,directionFace,lines,extra]=post
  function face(key){
    const angle=t+'opim'.indexOf(key)*Math.PI/2
    const a=Math.cos(angle),b=Math.sin(angle),r=key==='o'||key==='i'?w:d
    return (u,v,h)=>[x+a*(r+h)+b*u,v,z+b*(r+h)-a*u]
  }
  const letters=String(number).padStart(2,'0'),h=(number===79||number===85)?2.13:2.33
  if(numberFace){
    const frame=face(numberFace)
    g.capsule(frame,0,h,.209,.209,.010,slate,-.001)
    const three=letters.length===3
    for(let i=0;i<letters.length;i++){
      const offset=(i-(letters.length-1)/2)*(three ? .045 : .061)
      g.text(frame,letters[i],offset,h,three ? .036 : .048,three ? .072 : .087,.011,paper)
    }
  }
  if(extra.startsWith('案内')){
    for(const side of extra.slice(2)){
      const f=face(side),y=h+.253
      g.capsule(f,0,y,.218,.218,.009,ink,-.001)
      g.capsule(f,0,y,.204,.204,.01,paper)
      g.text(f,'i',0,y,.049,.135,.011,ink)
    }
  }else if(extra.startsWith('昇降')){
    const f=face(extra[2]),y=4.35
    g.capsule(f,0,y,.255,.255,.009,slate,-.001)
    const xy=[[-.093,-.039],[-.047,-.039],[.042,.047],[.092,.047],[.092,.07],[.034,.07],[-.059,-.017],[-.093,-.017]]
    for(let i=0;i<3;i++)g.shape(f,[xy[i],xy[i+1],xy[6-i],xy[7-i]].map(([a,b])=>[a,y+b]),.01,paper)
    g.capsule(f,-.034,y+.057,.027,.027,.01,paper)
    g.shape(f,[[-.046,y],[-.022,y+.016],[-.022,y+.039],[-.046,y+.039]],.01,paper)
  }
  if(!lines)return
  const f=face(directionFace)
  lines.split(';').forEach((entry,i)=>{
    const arrow=entry[0]
    const dir=arrow==='↑'?0:arrow==='←'?-1:1
    const h0=dir===0?2.07:i?1.189:2.107
    g.arrow(f,dir===1?.127:-.127,h0,.086,.002,ink,dir)
    entry.slice(1).split('/').forEach((line,j)=>{
      const names=line.split(' ')
      const widths=names.map(id=>id==='森印'||id.length===1?.096:id.length===3?.157:.212)
      let u=dir===1?.162-widths.reduce((a,b)=>a+b)-.009*(names.length-1):-.162
      for(let k=0;k<names.length;k++){
        const w=widths[k]
        if(names[k]!=='_')g.badge(f,names[k],u+w*.5,h0-.111-j*.115,w,.096,.0035,true)
        u+=w+.009
      }
    })
  })
}
// 既存の貫の面（幅210 mm・成420 mm）に合わせる。横の座標は歩行者から見た右方向。
function onBeam(g,[n,i,j,x,z,a]){
  const dir=i?-1:1,c=dir*Math.cos(a),s=dir*Math.sin(a)
  const f=(u,v,h)=>[x+c*u-s*(.105+h),v,z+s*u+c*(.105+h)]
  const h=4.64
  if(n===56||n===58){
    g.arrow(f,-1.275*dir,h,.238,.002,ink,dir)
    g.badge(f,'E03-07',-.726*dir,h,.65,.258,.002,true)
    g.badge(f,'E',-.196*dir,h,.255,.255,.002,true)
    g.text(f,'東ゲート',.393*dir,h+.035,.673,.157,.002,ink)
    g.text(f,'East Gate',.393*dir,h-.102,.358,.071,.002,ink)
  }else{
    const hall=n===72
    g.arrow(f,-1.342*dir,h,.226,.002,ink,dir)
    g.badge(f,hall?'E11':'E08',-.945*dir,h,.409,.248,.002,true)
    g.text(f,hall?'EXPO ホール「シャインハット」':'電力館 可能性のタマゴたち',.363*dir,h+.037,2.022,.154,.002,ink)
    g.text(f,hall?'EXPO Hall "Shining Hat"':'Electric Power Pavilion -Eggs of Possibilities',.363*dir,h-.101,hall?1.059:1.77,.068,.002,ink)
  }
  if((n===56||n===58)&&j===3){
    // 柱側は梁端より手前。縦書きと90度回転した欧文。
    const column=(u,v,d)=>f(u+1.8*dir,v,.105+d)
    g.arrow(column,0,5.205,.208,.003,ink,-dir)
    g.badge(column,'F',0,4.936,.247,.247,.003,true)
    const title='静けさの森'
    for(let k=0;k<title.length;k++)g.text(column,title[k],.046,4.692-.139*k,.122,.126,.003,ink)
    g.text(column,'Forest of Tranquility',-.075,4.405,.765,.067,.003,ink,true)
  }
}
function highColumn(g,post,key,codes){
  const [,x,z,w,d,t]=post,angle=t+'opim'.indexOf(key)*Math.PI/2
  const a=Math.cos(angle),b=Math.sin(angle),r=key==='o'||key==='i'?w:d
  const frame=(u,v,h)=>[x+a*(r+h)+b*u,v,z+b*(r+h)-a*u]
  const up=codes.startsWith('↑')
  if(up)g.arrow(frame,0,5.205,.21,.003,ink)
  const labels=(up?codes.slice(1):codes).split(' ')
  labels.forEach((label,i)=>{
    const round=label.length===1
    const y=up?4.93-i*.258:(post[0]===76?4.52:labels.length>1?5.36:5.205)-i*.236
    g.badge(frame,label,0,y,round ? .232 : .353,round ? .232 : .204,.003,true)
  })
}
function wayfinding(scene,light,ground,mobile,pads){
  const sectors=new Map()
  function add(x,z,draw){
    const k=Math.floor(x/16)+64*Math.floor(z/16)
    if(!sectors.has(k))sectors.set(k,{x:16*Math.floor(x/16)+8,z:16*Math.floor(z/16)+8,draws:[],mesh:null})
    sectors.get(k).draws.push(draw)
  }
  for(const [index,mode,side,codes] of bands){
    const pad=pads.find(p=>p.index===index)
    add(...pad.pos,g=>band(pad,mode,side,codes,g,ground))
  }
  for(const [index,face,codes] of raisedSigns){
    const post=signPosts[index]
    add(post[1],post[2],g=>highColumn(g,post,face,codes))
  }
  for(const beam of beamFaces)add(beam[3],beam[4],g=>onBeam(g,beam))
  for(const post of signPosts)add(post[1],post[2],g=>onPost(g,post))
  const material=light.material(5,null,[1,1,1],true)
  // 516-2・514-1/2。点状面に接する矢印と案内面だけで、白い文字と灰色の差を保つ。
  material.fragmentShader=material.fragmentShader.replace('float nd=nh*nh',`
    if(P.y<.03&&P.x>202.&&P.x<225.&&P.z>223.&&P.z<246.){
      light+=vec3(.603,.527,.632)*(1.-vis)*(1.-after)*(1.-dusk*.59);
    }
    float nd=nh*nh`)
  material.polygonOffset=true
  material.polygonOffsetUnits=-1
  const radius=mobile?46:75
  return ({x,y=0,z})=>{
    for(const cell of sectors.values()){
      const d=(x-cell.x)**2+(z-cell.z)**2+y*y
      if(!cell.mesh&&d<radius**2){
        const g=signBatch()
        for(const draw of cell.draws)draw(g)
        cell.mesh=g.finish(material,'大屋根リングの木柱・路面の案内')
        scene.add(cell.mesh)
      }else if(cell.mesh&&d>(radius+9)**2){
        cell.mesh.removeFromParent()
        cell.mesh.geometry.dispose()
        cell.mesh=null
      }
    }
  }
}

// 公式VRの画像番号は手元照合用。素材や外部参照は含まない。
const signPosts=[
  [2,-304.293494,67.722498,0.210071,0.210059,2.91107,"p","o","↑X F P/E S?","","581"],
  [2,-311.302505,69.3675,0.210062,0.210063,2.911072,"p","","","案内pi","581"],
  [11,-301.056992,-105.482498,0.210374,0.209899,-2.826989,"p","i","←X P/W11/S09-23","","561"],
  [11,-307.904782,-107.709429,0.210294,0.209905,-2.827771,"p","o","←C F E/L W?/S?;→P X/W11/S09-23","","560"],
  [13,-282.098007,-140.927505,0.21032,0.209875,-2.666757,"m","o","↑森印 C?/S?","","557-4"],
  [13,-288.502494,-144.218504,0.209765,0.209762,-2.666209,"m","","","案内im","557-3"],
  [16,-265.209501,-170.598502,0.210035,0.21004,-2.581994,"p","o","↑森印 C?/S?","","550-3"],
  [23,-192.018997,-259.229492,0.210388,0.210087,-2.18621,"m","o","←E P/W?/C?;→X F S/W? L/C?","","534-3"],
  [30,-59.927277,-313.320709,0.21042,0.210347,-1.737093,"m","i","←S X L/W02-11/C14-23;→P F E/W01/C?","","666-3"],
  [34,21.698,-318.2005,0.209692,0.210151,-1.492026,"m","i","←W S X/L C?;→P F E/C?","","658-2"],
  [34,22.268517,-325.378468,0.210172,0.210189,-1.489735,"m","o","←E F P/C?;→X S W/C? L","","657-3"],
  [37,61.4695,-309.290497,0.209956,0.209951,-1.364533,"m","o","↑森印 C06-10","","652-4"],
  [40,94.716,-300.77951,0.210294,0.210143,-1.277284,"p","o","↑森印 C?","昇降p","646-0"],
  [44,152.345505,-280.272995,0.210316,0.209879,-1.095944,"p","i","←森印 W S/L C?;→X P E/C?","","638-1"],
  [51,253.445502,-199.593504,0.209926,0.209923,-0.689278,"p","o","←P F X/E?/C?;→L S W/C?","","623-4"],
  [56,299.800576,-97.97377,0.210295,0.210386,-0.293511,"m","o","↑森印 P?","昇降m","614-0"],
  [58,308.854731,-63.936056,0.210433,0.210079,-0.227061,"p","o","↑森印 P?","昇降p","610-1"],
  [58,315.870733,-65.55605,0.210418,0.210069,-0.22709,"p","","","案内pi","610"],
  [62,322.027003,19.226,0.210159,0.210158,0.038103,"p","o","←X S/E?/P17-38;→W F C/E01-09 L/P01-16","","601-4"],
  [77,216.328499,224.548004,0.210027,0.210362,0.826678,"m","o","↑X F S/W L/P?","","516-4"],
  [7,-320.995469,-32.132496,0.210126,0.210146,-3.017386,"m","","","案内mi","570-3"],
  [16,-267.691801,-179.927285,0.210324,0.209981,-2.537406,"m","","","案内mi","550-1"],
  [27,-118.718001,-296.086991,0.209801,0.209799,-1.928727,"m","","","案内mi","526-3"],
  [40,96.799999,-307.671509,0.210294,0.210143,-1.277286,"p","","","案内pi","646-2"],
  [44,153.993498,-283.474247,0.210314,0.210426,-1.093854,"p","o","←E P X/C?;→S W 森印/C? L","","637-4"],
  [49,233.106003,-228.100998,0.210009,0.210009,-0.785398,"p","","","案内po","627"],
  [51,250.667499,-197.303498,0.209921,0.209926,-0.689252,"p","i","←W S L/C?;→X F P/E?/C?","","624-2"],
  [56,314.592885,-110.395554,0.210446,0.209973,-0.359756,"p","","","案内pi","613"],
  [66,308.98802,79.049142,0.210191,0.210123,0.260301,"m","","","案内mi","594-3"],
  [69,298.658005,111.917,0.21004,0.210045,0.347357,"p","i","←C W L/E?/P?","","588-0"],
  [73,274.809998,168.964996,0.209762,0.209755,0.529771,"p","o","←X F S/W L/E?/P?;→E? C/P?","","533-4"],
  [77,221.203003,229.847504,0.210365,0.210024,0.82664,"m","","","案内mi","516-2"],
  [16,-280.459503,-180.163498,0.210041,0.210043,-2.581979,"p","i","↑L W?","","549-4"],
  [30,-60.52346,-316.871009,0.210394,0.209937,-1.735749,"m","o","←E F P/W?/C?;→L X S/W?/C?","","665-3"],
  [69,305.427994,114.368,0.210039,0.210047,0.347354,"p","o","←_ _ L/E?/P?;→_ W C/E?/P?","","587-4"],
  [58,326.394553,-67.986012,0.209942,0.210374,-0.225637,"p","i","↑E03-07","","609-1"],
  [56,317.035031,-103.17316,0.210522,0.210458,-0.292031,"m","i","↑E03-07","","613-2"],
  [1,-318.530764,85.463431,0.21045,0.210063,2.857923,"p","","","昇降p","582-1"],
  [78,201.248724,238.075775,0.209926,0.210272,0.879859,"m","","","昇降m","514-3"],
  [78,208.125117,246.404148,0.210236,0.21043,0.880609,"m","","","昇降m","513-3"],
  [1,-301.250767,80.419429,0.210451,0.210065,2.857915,"p","","","","583-2"],
  [1,-308.162474,82.437349,0.210435,0.210367,2.859373,"p","","","","583-3"],
  [1,-311.618798,83.445835,0.210297,0.210441,2.85788,"p","","","","582-4"],
  [1,-302.647491,74.732499,0.210059,0.210061,2.911046,"m","","","","583-1"],
  [1,-309.657501,76.377499,0.210058,0.210059,2.911035,"m","","","","583-4"],
  [1,-316.667511,78.022999,0.210118,0.209629,2.910782,"m","","","","582-3"],
  [1,-323.677496,79.668497,0.210071,0.210059,2.91107,"m","","","","582-1"],
  [2,-318.3125,71.0135,0.210058,0.210059,2.911035,"p","","","","580"],
  [2,-325.322498,72.658498,0.210071,0.210061,2.911045,"p","","","","580-1"],
  [2,-305.564786,61.731803,0.210148,0.210244,2.953312,"m","","","","581-4"],
  [2,-312.638413,63.076482,0.210241,0.21015,2.954925,"m","","","","581-3"],
  [2,-319.712268,64.420452,0.210147,0.210397,2.953754,"m","","","","580-3"],
  [2,-326.785965,65.76524,0.21049,0.210246,2.953752,"m","","","","580-2"],
  [3,-306.908969,54.657899,0.210241,0.2102,2.952352,"p","","","","579-4"],
  [3,-313.982469,56.0024,0.210241,0.210198,2.954703,"p","","","","579"],
  [3,-321.05679,57.346805,0.210147,0.210244,2.953311,"p","","","","578"],
  [3,-328.130417,58.691482,0.210241,0.210152,2.954926,"p","","","","578-0"],
  [3,-307.942961,48.893497,0.209935,0.210405,3.007938,"m","","","","579-3"],
  [3,-315.078506,49.858,0.210369,0.20994,3.007785,"m","","","","579-2"],
  [3,-318.646277,50.340286,0.210368,0.210439,3.006912,"m","","","","578-3"],
  [3,-325.781998,51.305,0.209884,0.209877,3.007785,"m","","","","578-2"],
  [4,-309.872473,34.62243,0.21045,0.210404,3.007943,"p","","","","576-0"],
  [4,-317.007996,35.587002,0.209869,0.209877,3.00778,"p","","","","576-1"],
  [4,-320.575971,36.069495,0.20995,0.210404,3.007943,"p","","","","575-4"],
  [4,-327.711288,37.033971,0.210368,0.210159,3.006751,"p","","","","575"],
  [4,-310.443497,29.063,0.210254,0.210285,3.071306,"m","","","","576-4"],
  [4,-317.626007,29.5685,0.210291,0.210252,3.071312,"m","","","","576-2"],
  [4,-321.217499,29.821,0.210238,0.210285,3.071303,"m","","","","575-3"],
  [4,-328.399994,30.327001,0.210006,0.210003,3.072502,"m","","","","575-2"],
  [5,-311.454498,14.6975,0.210025,0.210037,3.070114,"p","","","","574-3"],
  [5,-318.637497,15.203,0.210253,0.210285,3.071305,"p","","","","574-0"],
  [5,-322.2285,15.456,0.210254,0.210285,3.071306,"p","","","","573-2"],
  [5,-329.411014,15.961485,0.210526,0.210037,3.070201,"p","","","","573-3"],
  [5,-311.668003,9.113,0.210009,0.210006,3.13685,"m","","","","574-2"],
  [5,-318.8685,9.1575,0.209999,0.210008,3.134461,"m","","","","574-1"],
  [5,-322.468493,9.1795,0.210012,0.210008,3.134462,"m","","","","573-1"],
  [5,-329.668503,9.224,0.210256,0.210253,3.135651,"m","","","","573-4"],
  [6,-311.7565,-5.2875,0.209999,0.210008,-3.148725,"p","","","","572-3"],
  [6,-318.956985,-5.2435,0.210258,0.210249,-3.147561,"p","","","","572-4"],
  [6,-322.556995,-5.221,0.210009,0.210006,-3.146372,"p","","","","571-2"],
  [6,-329.757494,-5.1765,0.210012,0.210008,-3.148724,"p","","","","571-3"],
  [6,-311.611767,-10.874485,0.210349,0.210113,-3.083226,"m","","","","572-1"],
  [6,-325.988495,-11.7085,0.20985,0.209846,-3.084393,"m","","","","571-0"],
  [6,-333.17676,-12.125767,0.210334,0.210371,-3.083331,"m","","","","571-4"],
  [7,-317.966256,-25.668262,0.210349,0.210372,-3.083199,"p","","","","570"],
  [7,-325.1545,-26.0855,0.209847,0.209848,-3.084355,"p","","","","569-0"],
  [7,-332.342763,-26.502487,0.210349,0.210106,-3.083263,"p","","","","569-1"],
  [7,-313.84875,-31.255969,0.210065,0.210302,-3.018714,"m","","","","570-4"],
  [7,-324.569,-32.571001,0.210065,0.210053,-3.019906,"m","","","","569-4"],
  [7,-331.715988,-33.4475,0.210366,0.210296,-3.018689,"m","","","","569-2"],
  [8,-312.095001,-45.549,0.210066,0.210054,-3.019901,"p","","","","568-4"],
  [8,-319.241997,-46.426,0.210065,0.21006,-3.01987,"p","","","","568"],
  [8,-322.815271,-46.864291,0.210049,0.210115,-3.018396,"p","","","","567-4"],
  [8,-329.961998,-47.740998,0.210065,0.21006,-3.01987,"p","","","","567"],
  [8,-311.201447,-51.29974,0.210394,0.21015,-2.956094,"m","","","","568-3"],
  [8,-318.277499,-52.632498,0.210163,0.21015,-2.954932,"m","","","","568-2"],
  [8,-321.815461,-53.299491,0.210148,0.210197,-2.954704,"m","","","","567-3"],
  [8,-328.89145,-54.631741,0.210394,0.21015,-2.956094,"m","","","","567-2"],
  [9,-308.535796,-65.451802,0.210055,0.210152,-2.956099,"p","","","","565"],
  [9,-315.611498,-66.784499,0.210147,0.210152,-2.954931,"p","","","","565"],
  [9,-319.149464,-67.4514,0.210147,0.210106,-2.954709,"p","","","","564-0"],
  [9,-326.225798,-68.783803,0.210055,0.210152,-2.956099,"p","","","","564-1"],
  [9,-303.787494,-70.241499,0.210044,0.210042,-2.891423,"m","","","","565-0"],
  [9,-310.763504,-72.024502,0.210045,0.210043,-2.891412,"m","","","","565-3"],
  [9,-317.739501,-73.808502,0.210031,0.210042,-2.891414,"m","","","","564-4"],
  [9,-324.7155,-75.591499,0.210046,0.210039,-2.891412,"m","","","","564-2"],
  [10,-300.220505,-84.193501,0.210047,0.210041,-2.891421,"p","","","","563-4"],
  [10,-307.196502,-85.9775,0.210031,0.210042,-2.891414,"p","","","","563-0"],
  [10,-314.172501,-87.760502,0.210045,0.210043,-2.891412,"p","","","","562-4"],
  [10,-321.148466,-89.544369,0.210155,0.210102,-2.891125,"p","","","","562-1"],
  [10,-305.510772,-91.787428,0.210295,0.209907,-2.827759,"m","","","","563-1"],
  [10,-312.358498,-94.014497,0.20983,0.209826,-2.826652,"m","","","","562-3"],
  [10,-319.205937,-96.241224,0.210532,0.210295,-2.828476,"m","","","","562-2"],
  [11,-294.209355,-103.255952,0.209817,0.210299,-2.826606,"p","","","","561-0"],
  [11,-314.752406,-109.936298,0.209975,0.210295,-2.828107,"p","","","","560-1"],
  [11,-292.311503,-108.512496,0.209843,0.209845,-2.763277,"m","","","","561-4"],
  [11,-299.002502,-111.1735,0.20983,0.209837,-2.763294,"m","","","","561-3"],
  [11,-305.69331,-113.834373,0.210296,0.210484,-2.762194,"m","","","","560-3"],
  [11,-312.384302,-116.49537,0.21031,0.210486,-2.762202,"m","","","","560-2"],
  [12,-293.680495,-124.554499,0.209845,0.209839,-2.763311,"p","","","","559"],
  [12,-300.371506,-127.2155,0.209844,0.209837,-2.763308,"p","","","","558-4"],
  [12,-307.061998,-129.876502,0.210297,0.210022,-2.763294,"p","","","","558-1"],
  [12,-287.862137,-128.744448,0.210291,0.209841,-2.709354,"m","","","","559-0"],
  [12,-294.401001,-131.758995,0.210298,0.210295,-2.709832,"m","","","","559-3"],
  [12,-297.670911,-133.266205,0.210528,0.210304,-2.710927,"m","","","","558-3"],
  [12,-304.209907,-136.280952,0.210305,0.210411,-2.709344,"m","","","","558-2"],
  [13,-284.847316,-135.28391,0.209848,0.210293,-2.708867,"p","","","","557-0"],
  [13,-291.386891,-138.297949,0.210291,0.210414,-2.710401,"p","","","","557-1"],
  [13,-294.656492,-139.805501,0.209853,0.209848,-2.708851,"p","","","","556-4"],
  [13,-301.195307,-142.819912,0.209848,0.210298,-2.708875,"p","","","","556-1"],
  [13,-291.704514,-145.863998,0.209872,0.210323,-2.666773,"m","","","","556-3"],
  [13,-298.109,-149.154997,0.210213,0.21021,-2.667321,"m","","","","556-2"],
  [14,-278.806992,-147.331497,0.210323,0.209872,-2.666773,"p","","","","554-3"],
  [14,-285.211502,-150.623001,0.209872,0.210323,-2.666773,"p","","","","554-0"],
  [14,-294.818008,-155.559494,0.21032,0.209875,-2.666757,"p","","","","553"],
  [14,-275.818499,-152.8525,0.210064,0.210057,-2.623627,"m","","","","554-2"],
  [14,-282.076499,-156.414503,0.21006,0.210057,-2.623643,"m","","","","554-1"],
  [15,-272.257004,-159.110504,0.210264,0.210026,-2.624667,"p","","","","552-3"],
  [15,-278.514496,-162.672501,0.210048,0.210059,-2.623625,"p","","","","552-4"],
  [15,-281.643494,-164.452995,0.210022,0.210271,-2.624667,"p","","","","551"],
  [15,-287.901498,-168.014501,0.21006,0.210057,-2.623631,"p","","","","551-3"],
  [15,-269.035499,-164.498499,0.210048,0.210045,-2.581958,"m","","","","552-1"],
  [15,-275.135498,-168.324501,0.210033,0.21004,-2.581994,"m","","","","552-0"],
  [15,-278.185498,-170.237501,0.210048,0.210039,-2.581988,"m","","","","551-1"],
  [15,-284.285503,-174.063497,0.210044,0.210046,-2.581983,"m","","","","551-4"],
  [16,-271.309501,-174.424498,0.210048,0.210046,-2.581979,"p","","","","550-0"],
  [16,-274.359497,-176.337502,0.210033,0.21004,-2.581994,"p","","","","549-3"],
  [16,-261.761,-175.843997,0.209985,0.209981,-2.539073,"m","","","","550-2"],
  [16,-270.656996,-181.968997,0.209985,0.209981,-2.539073,"m","","","","549-1"],
  [16,-276.587996,-186.052001,0.209981,0.209984,-2.539048,"m","","","","549-0"],
  [17,-257.677992,-181.774996,0.209985,0.209981,-2.539073,"p","","","","548-2"],
  [17,-263.608992,-185.858,0.209981,0.209984,-2.539048,"p","","","","548-3"],
  [17,-266.573994,-187.900001,0.209977,0.209981,-2.539073,"p","","","","547-2"],
  [17,-272.504993,-191.982994,0.209981,0.209975,-2.539048,"p","","","","547-3"],
  [17,-254.007793,-186.868778,0.209947,0.210302,-2.496424,"m","","","","548-1"],
  [17,-259.758987,-191.2015,0.210056,0.21045,-2.495462,"m","","","","548-4"],
  [17,-262.634368,-193.367664,0.2105,0.210297,-2.497148,"m","","","","547-1"],
  [17,-268.385498,-197.7005,0.210297,0.210297,-2.496205,"m","","","","547-4"],
  [18,-249.674784,-192.61978,0.209952,0.210297,-2.496428,"p","","","","546-0"],
  [18,-258.301705,-199.118895,0.210099,0.210306,-2.497119,"p","","","","545-4"],
  [18,-264.05249,-203.4515,0.210305,0.2103,-2.496191,"p","","","","545-1"],
  [18,-243.227172,-195.094393,0.21024,0.210426,-2.441377,"m","","","","546-4"],
  [18,-248.738774,-199.727981,0.210108,0.210432,-2.44292,"m","","","","546-2"],
  [18,-257.005997,-206.678497,0.210275,0.209889,-2.44304,"m","","","","545-2"],
  [19,-233.959771,-206.116974,0.210107,0.210426,-2.442883,"p","","","","543-4"],
  [19,-239.471084,-210.750653,0.210426,0.210267,-2.443026,"p","","","","543-1"],
  [19,-242.22667,-213.067895,0.210237,0.210426,-2.442883,"p","","","","542-4"],
  [19,-247.738169,-217.701392,0.21024,0.210432,-2.441377,"p","","","","542-1"],
  [19,-230.22761,-210.277126,0.210415,0.210238,-2.377224,"m","","","","543-3"],
  [19,-235.431,-215.254501,0.210238,0.20988,-2.37893,"m","","","","543-2"],
  [19,-238.032613,-217.743131,0.210415,0.210246,-2.377212,"m","","","","542-3"],
  [19,-243.235616,-222.720136,0.210415,0.210246,-2.377212,"m","","","","542-2"],
  [20,-225.47612,-225.660631,0.21041,0.210235,-2.378918,"p","","","","541-1"],
  [20,-228.077991,-228.149495,0.210072,0.210062,-2.378064,"p","","","","540-4"],
  [20,-233.280749,-233.126757,0.210417,0.210072,-2.379759,"p","","","","540"],
  [20,-218.510506,-227.361,0.209949,0.210294,-2.325044,"m","","","","541-3"],
  [20,-225.905495,-235.233002,0.209946,0.210286,-2.325031,"m","","","","540-3"],
  [21,-218.192257,-237.53901,0.210105,0.210466,-2.325031,"p","","","","539-2"],
  [21,-220.657261,-240.16301,0.210105,0.210477,-2.325031,"p","","","","538-4"],
  [21,-225.587502,-245.410995,0.209946,0.210286,-2.325031,"p","","","","538"],
  [21,-208.596001,-236.489998,0.209879,0.209879,-2.282021,"m","","","","539-0"],
  [21,-213.296997,-241.944,0.209885,0.209885,-2.281997,"m","","","","539-3"],
  [21,-215.647499,-244.670998,0.210208,0.21026,-2.282021,"m","","","","538-3"],
  [21,-220.348999,-250.125,0.209885,0.209885,-2.281997,"m","","","","538-2"],
  [22,-203.14166,-241.191114,0.210584,0.210402,-2.282916,"p","","","","537-0"],
  [22,-207.84288,-246.645358,0.21026,0.210396,-2.282891,"p","","","","537-1"],
  [22,-210.193504,-249.372002,0.210205,0.210263,-2.282009,"p","","","","536-4"],
  [22,-214.894998,-254.826002,0.209882,0.209885,-2.281982,"p","","","","536-1"],
  [22,-198.299971,-245.187526,0.210017,0.210058,-2.239773,"m","","","","537-4"],
  [22,-202.763694,-250.837106,0.210364,0.210174,-2.239055,"m","","","","537-3"],
  [22,-204.995686,-253.662106,0.21037,0.210173,-2.23903,"m","","","","536-3"],
  [22,-209.459686,-259.312103,0.210364,0.210183,-2.239055,"m","","","","536-1"],
  [23,-192.649689,-249.651108,0.21037,0.210179,-2.23903,"p","","","","535-0"],
  [23,-197.113683,-255.301098,0.21037,0.210173,-2.23903,"p","","","","535"],
  [23,-199.345783,-258.126024,0.210376,0.210054,-2.239004,"p","","","","534-3"],
  [23,-203.809561,-263.775843,0.210215,0.210375,-2.240716,"p","","","","534"],
  [23,-185.785004,-250.4095,0.210382,0.210092,-2.186185,"m","","","","535-3"],
  [23,-189.940994,-256.289505,0.210375,0.210096,-2.18621,"m","","","","535-2"],
  [23,-196.1745,-265.110001,0.210104,0.210392,-2.186189,"m","","","","534-2"],
  [24,-174.024498,-258.721008,0.210088,0.210385,-2.186225,"p","","","","532-0"],
  [24,-178.180504,-264.601013,0.210088,0.210385,-2.186225,"p","","","","532-1"],
  [24,-180.25779,-267.541213,0.210594,0.210237,-2.185498,"p","","","","531-4"],
  [24,-184.414001,-273.421494,0.210375,0.210096,-2.18621,"p","","","","531-1"],
  [24,-169.358994,-261.798004,0.210099,0.210099,-2.121828,"m","","","","532-4"],
  [24,-173.130001,-267.933008,0.210099,0.210105,-2.121797,"m","","","","532-3"],
  [24,-175.014999,-271.0,0.210099,0.210099,-2.121828,"m","","","","531-3"],
  [24,-178.7855,-277.134003,0.210228,0.209806,-2.122447,"m","","","","531-2"],
  [25,-160.860887,-275.473814,0.210099,0.210305,-2.120815,"p","","","","530-2"],
  [25,-162.745999,-278.540987,0.210103,0.210099,-2.121847,"p","","","","529-0"],
  [25,-166.516502,-284.674988,0.21023,0.209805,-2.122441,"p","","","","529-2"],
  [25,-153.922296,-275.293091,0.210032,0.210467,-2.057876,"m","","","","530-0"],
  [25,-158.976997,-284.837997,0.210036,0.210039,-2.05896,"m","","","","529-4"],
  [25,-162.346391,-291.201048,0.210356,0.210035,-2.056249,"m","","","","529-2"],
  [26,-141.194839,-282.032197,0.210477,0.210137,-2.057339,"p","","","","528-4"],
  [26,-144.564797,-288.395617,0.210463,0.210029,-2.058928,"p","","","","528-1"],
  [26,-146.249787,-291.577096,0.210473,0.210249,-2.05674,"p","","","","527-4"],
  [26,-149.619499,-297.940506,0.2098,0.209796,-2.056808,"p","","","","527-1"],
  [26,-134.489801,-281.306128,0.210574,0.210387,-1.993047,"m","","","","528-4"],
  [26,-137.445007,-287.872498,0.210356,0.210153,-1.993974,"m","","","","528-2"],
  [26,-140.399994,-294.438507,0.210354,0.210155,-1.993964,"m","","","","527-3"],
  [26,-143.354996,-301.004486,0.210361,0.210148,-1.993998,"m","","","","527-2"],
  [27,-121.356865,-287.216187,0.210588,0.210256,-1.993485,"p","","","","526-0"],
  [27,-124.3125,-293.782501,0.209922,0.209922,-1.992888,"p","","","","526-1"],
  [27,-127.267498,-300.348511,0.209923,0.209925,-1.992888,"p","","","","525-4"],
  [27,-130.222504,-306.91449,0.209922,0.209922,-1.992888,"p","","","","525-1"],
  [27,-116.189499,-289.344986,0.209975,0.210262,-1.92874,"m","","","","526-4"],
  [27,-119.982001,-299.457993,0.209801,0.209799,-1.928727,"m","","","","525-3"],
  [28,-105.233501,-301.143494,0.209978,0.209977,-1.930965,"p","","","","524-1"],
  [28,-106.497783,-304.514578,0.210036,0.210444,-1.929851,"p","","","","523-4"],
  [28,-109.026001,-311.2565,0.210036,0.210211,-1.929851,"p","","","","523-1"],
  [28,-97.411998,-296.194994,0.210056,0.210054,-1.865465,"m","","","","524-3"],
  [28,-99.502996,-303.084997,0.210056,0.210059,-1.86542,"m","","","","524-2"],
  [28,-101.593998,-309.974992,0.210056,0.210054,-1.865465,"m","","","","523-3"],
  [28,-103.684998,-316.865005,0.210059,0.210056,-1.865455,"m","","","","523-2"],
  [29,-83.631001,-300.376999,0.21006,0.210058,-1.865446,"p","","","","668-4"],
  [29,-85.721997,-307.267004,0.210056,0.210059,-1.86542,"p","","","","668-1"],
  [29,-87.813503,-314.156998,0.210133,0.20965,-1.865795,"p","","","","667-4"],
  [29,-89.904996,-321.047003,0.210056,0.210059,-1.86542,"p","","","","667-1"],
  [29,-78.233501,-301.827499,0.210062,0.210059,-1.801319,"m","","","","668-3"],
  [29,-79.879501,-308.837494,0.210058,0.210062,-1.801352,"m","","","","668-2"],
  [29,-81.524498,-315.847504,0.210058,0.210062,-1.801352,"m","","","","667-3"],
  [29,-83.169998,-322.857498,0.210108,0.209619,-1.801591,"m","","","","667-2"],
  [30,-64.213501,-305.1185,0.210058,0.210062,-1.801352,"p","","","","666-0"],
  [30,-65.858429,-312.128202,0.210071,0.210361,-1.802795,"p","","","","666-1"],
  [30,-67.504501,-319.138,0.209635,0.210115,-1.801618,"p","","","","665-4"],
  [30,-69.149391,-326.147517,0.210058,0.210172,-1.801352,"p","","","","665-1"],
  [30,-58.73426,-306.220042,0.210104,0.210432,-1.737128,"m","","","","666-4"],
  [30,-61.715974,-323.972088,0.210378,0.210429,-1.735754,"m","","","","665-2"],
  [31,-44.532,-308.605515,0.210177,0.210108,-1.737084,"p","","","","664-1"],
  [31,-45.724782,-315.706196,0.210435,0.210349,-1.736724,"p","","","","664-2"],
  [31,-46.321259,-319.257044,0.210088,0.21043,-1.737134,"p","","","","663-4"],
  [31,-47.513917,-326.357514,0.210435,0.209941,-1.738302,"p","","","","663-1"],
  [31,-38.993499,-309.353493,0.210118,0.210112,-1.673341,"m","","","","664-0"],
  [31,-39.7285,-316.51651,0.210103,0.210103,-1.673305,"m","","","","664-3"],
  [31,-40.096475,-320.098262,0.210102,0.210353,-1.672113,"m","","","","663-3"],
  [31,-40.831501,-327.260498,0.210103,0.210103,-1.673305,"m","","","","663-2"],
  [32,-24.6675,-310.824493,0.210103,0.210103,-1.673307,"p","","","","662-0"],
  [32,-25.4025,-317.987488,0.210103,0.210103,-1.673305,"p","","","","662-2"],
  [32,-25.7705,-321.568512,0.210103,0.210103,-1.673305,"p","","","","661-4"],
  [32,-26.5055,-328.731506,0.210103,0.210103,-1.673305,"p","","","","661-1"],
  [32,-19.092,-311.216503,0.209656,0.210164,-1.608906,"m","","","","662-4"],
  [32,-19.367,-318.412003,0.210161,0.210154,-1.608861,"m","","","","662-3"],
  [32,-19.504762,-322.009516,0.209903,0.210152,-1.610099,"m","","","","661-3"],
  [32,-19.7795,-329.204498,0.209658,0.209655,-1.608952,"m","","","","661-2"],
  [33,-4.70148,-311.765997,0.210159,0.209658,-1.608991,"p","","","","660-1"],
  [33,-4.976,-318.961498,0.209656,0.210164,-1.608908,"p","","","","660-2"],
  [33,-5.114,-322.558996,0.210159,0.210158,-1.6089,"p","","","","659-0"],
  [33,-5.388981,-329.754001,0.210144,0.210174,-1.608863,"p","","","","659-1"],
  [33,0.8875,-311.800502,0.210079,0.210076,-1.544591,"m","","","","660-0"],
  [33,1.0745,-318.998489,0.210068,0.210076,-1.544591,"m","","","","660-3"],
  [33,1.1675,-322.5975,0.210079,0.210076,-1.544591,"m","","","","659-4"],
  [33,1.3545,-329.795486,0.210068,0.210076,-1.544591,"m","","","","659-3"],
  [34,15.283503,-311.42749,0.210074,0.210072,-1.544596,"p","","","","658-4"],
  [34,15.470503,-318.625488,0.210073,0.210072,-1.544597,"p","","","","658-1"],
  [34,15.7505,-329.422501,0.210082,0.210075,-1.544629,"p","","","","657"],
  [34,21.127019,-311.022954,0.210169,0.210188,-1.492118,"m","","","","658-3"],
  [34,22.839253,-332.55598,0.210395,0.210149,-1.490992,"m","","","","657-2"],
  [35,28.305001,-310.452009,0.210152,0.210152,-1.492214,"p","","","","656-0"],
  [35,28.876011,-317.629949,0.210161,0.210187,-1.492079,"p","","","","656-1"],
  [35,29.446516,-324.807453,0.210173,0.210189,-1.489735,"p","","","","655-4"],
  [35,30.017516,-331.985462,0.210173,0.210188,-1.489735,"p","","","","655-1"],
  [35,34.398002,-309.836007,0.210065,0.210061,-1.449069,"m","","","","656-4"],
  [35,35.275001,-316.983001,0.210065,0.210055,-1.449109,"m","","","","656-3"],
  [35,36.152061,-324.129996,0.210065,0.210115,-1.449105,"m","","","","655-3"],
  [35,37.029036,-331.27628,0.210065,0.210334,-1.44777,"m","","","","655-2"],
  [36,41.545,-308.959,0.210051,0.210054,-1.449105,"p","","","","654-1"],
  [36,42.421999,-316.106003,0.210051,0.210054,-1.449105,"p","","","","654-2"],
  [36,43.29906,-323.252996,0.21005,0.210116,-1.4491,"p","","","","653-4"],
  [36,44.176035,-330.399282,0.210049,0.210332,-1.44777,"p","","","","653-1"],
  [36,47.60604,-308.083253,0.210353,0.210597,-1.407221,"m","","","","654-4"],
  [36,48.7875,-315.186005,0.210394,0.209896,-1.405844,"m","","","","654-3"],
  [36,49.969581,-322.288988,0.210353,0.209854,-1.405647,"m","","","","653-4"],
  [36,51.151001,-329.391495,0.209897,0.21039,-1.405843,"m","","","","653-2"],
  [37,54.709243,-306.901464,0.210021,0.210349,-1.406823,"p","","","","652-0"],
  [37,55.890952,-314.004468,0.209856,0.210349,-1.405843,"p","","","","652"],
  [37,57.072547,-321.107281,0.210353,0.210061,-1.407028,"p","","","","651-4"],
  [37,58.254,-328.209991,0.210353,0.210348,-1.406039,"p","","","","651"],
  [37,62.953501,-316.336502,0.209942,0.209951,-1.364525,"m","","","","652-2"],
  [37,63.695552,-319.859235,0.210448,0.210301,-1.363356,"m","","","","651-3"],
  [37,65.179501,-326.904999,0.210186,0.210301,-1.363353,"m","","","","651-2"],
  [38,68.515499,-307.806503,0.209942,0.209953,-1.364526,"p","","","","650-1"],
  [38,69.9995,-314.852509,0.209956,0.209952,-1.364533,"p","","","","650-2"],
  [38,70.741501,-318.375,0.210185,0.210299,-1.363344,"p","","","","649-0"],
  [38,72.226002,-325.421005,0.21006,0.210056,-1.362187,"p","","","","649-1"],
  [38,74.6295,-306.3815,0.210031,0.210042,-1.320615,"m","","","","650-0"],
  [38,76.413502,-313.357498,0.210046,0.210042,-1.320618,"m","","","","650-3"],
  [38,77.3055,-316.845505,0.210047,0.210041,-1.320624,"m","","","","649-4"],
  [38,79.0895,-323.821503,0.210032,0.210039,-1.320607,"m","","","","649-3"],
  [39,81.605501,-304.597503,0.210031,0.210042,-1.320609,"p","","","","648-4"],
  [39,83.3895,-311.573502,0.210047,0.210041,-1.320624,"p","","","","648-1"],
  [39,84.281502,-315.061507,0.210045,0.210039,-1.320615,"p","","","","647-4"],
  [39,86.065501,-322.037499,0.210045,0.210045,-1.320653,"p","","","","647-1"],
  [39,87.823498,-302.863495,0.209912,0.209909,-1.278425,"m","","","","648-3"],
  [39,89.907497,-309.755997,0.210155,0.210294,-1.277283,"m","","","","648-2"],
  [39,90.949723,-313.201928,0.210138,0.210528,-1.277273,"m","","","","647-3"],
  [39,93.034004,-320.094006,0.210055,0.210056,-1.276136,"m","","","","647-2"],
  [40,97.842003,-311.117996,0.210059,0.210056,-1.276138,"p","","","","645-4"],
  [40,99.926502,-318.009995,0.210153,0.210295,-1.277277,"p","","","","645-1"],
  [40,100.684506,-298.8345,0.209856,0.209848,-1.233213,"m","","","","646-4"],
  [40,103.061523,-305.631319,0.210217,0.210313,-1.235853,"m","","","","646-3"],
  [40,104.250026,-309.029814,0.210232,0.210314,-1.233604,"m","","","","645-3"],
  [40,106.626656,-315.826939,0.210317,0.209845,-1.23321,"m","","","","645-2"],
  [41,107.481656,-296.457951,0.210317,0.209848,-1.233213,"p","","","","644-1"],
  [41,109.858196,-303.254858,0.210317,0.210152,-1.234343,"p","","","","644-2"],
  [41,111.046994,-306.652997,0.210317,0.210313,-1.234038,"p","","","","643-4"],
  [41,113.424025,-313.449828,0.210233,0.210318,-1.233607,"p","","","","643-1"],
  [41,112.02938,-290.91494,0.210015,0.21049,-1.190714,"m","","","","644-0"],
  [41,114.6945,-297.604004,0.210078,0.210256,-1.191389,"m","","","","644-4"],
  [41,117.359497,-304.292999,0.210078,0.210257,-1.191397,"m","","","","643-3"],
  [41,120.024581,-310.982219,0.210296,0.210245,-1.191431,"m","","","","643-2"],
  [42,118.718583,-288.249966,0.210405,0.210021,-1.192953,"p","","","","642-0"],
  [42,121.383499,-294.938995,0.210078,0.210257,-1.191397,"p","","","","642-2"],
  [42,124.048725,-301.627916,0.210071,0.210486,-1.191431,"p","","","","641-4"],
  [42,126.714001,-308.317001,0.210014,0.210023,-1.190278,"p","","","","641-1"],
  [42,124.357504,-285.8625,0.209939,0.209932,-1.14872,"m","","","","642-4"],
  [42,127.306503,-292.431502,0.209938,0.209932,-1.148723,"m","","","","642-3"],
  [42,130.254867,-299.000454,0.209936,0.210374,-1.149202,"m","","","","641-3"],
  [42,133.203501,-305.569488,0.209927,0.209929,-1.148696,"m","","","","641-2"],
  [43,130.927509,-282.913506,0.209936,0.209937,-1.148662,"p","","","","640-1"],
  [43,133.875504,-289.482986,0.210474,0.210035,-1.149147,"p","","","","640-2"],
  [43,136.824493,-296.051987,0.210474,0.210035,-1.149147,"p","","","","639-0"],
  [43,139.772501,-302.62149,0.209927,0.209929,-1.148696,"p","","","","639-1"],
  [43,136.245605,-280.460944,0.210309,0.209985,-1.095977,"m","","","","640-0"],
  [43,139.540843,-286.862956,0.210443,0.210203,-1.095944,"m","","","","640-3"],
  [43,141.188498,-290.06424,0.210316,0.210433,-1.093846,"m","","","","639-4"],
  [43,144.483106,-296.466453,0.210103,0.210209,-1.094878,"m","","","","639-2"],
  [44,149.050607,-273.87095,0.210309,0.209978,-1.095977,"p","","","","638-4"],
  [44,157.288105,-289.876458,0.210098,0.210203,-1.094886,"p","","","","637-1"],
  [44,153.935612,-271.155436,0.21047,0.210341,-1.030968,"m","","","","638-3"],
  [44,157.634207,-277.333369,0.210345,0.209908,-1.030411,"m","","","","638-2"],
  [44,159.483481,-280.422214,0.210208,0.210341,-1.030983,"m","","","","637-3"],
  [44,163.18222,-286.600377,0.210343,0.209915,-1.030361,"m","","","","637-2"],
  [45,166.291741,-263.758404,0.210341,0.210129,-1.031391,"p","","","","636-0"],
  [45,169.990478,-269.936221,0.210213,0.210347,-1.030977,"p","","","","636-1"],
  [45,175.538478,-279.203221,0.210215,0.210341,-1.030968,"p","","","","635-0"],
  [45,170.993195,-260.735288,0.209981,0.21033,-0.966599,"m","","","","636-4"],
  [45,175.079551,-266.663462,0.210325,0.210252,-0.966623,"m","","","","636-3"],
  [45,179.166496,-272.591995,0.21047,0.210183,-0.967275,"m","","","","635-3"],
  [45,183.253622,-278.520424,0.210403,0.210267,-0.965622,"m","","","","635-2"],
  [46,186.936801,-258.489968,0.210263,0.209981,-0.967596,"p","","","","634"],
  [46,191.023505,-264.418497,0.210263,0.210262,-0.966323,"p","","","","633-4"],
  [46,195.110617,-270.346671,0.210267,0.210468,-0.967275,"p","","","","633-1"],
  [46,189.576999,-252.070999,0.210063,0.210059,-0.903489,"m","","","","634-0"],
  [46,194.035011,-257.725,0.210065,0.210064,-0.903478,"m","","","","634-3"],
  [46,196.264219,-260.551954,0.210364,0.210063,-0.902538,"m","","","","633-3"],
  [46,200.723,-266.206497,0.209828,0.210217,-0.902743,"m","","","","633-2"],
  [47,200.886216,-243.15427,0.210058,0.210414,-0.901831,"p","","","","632-0"],
  [47,205.344004,-248.809,0.210063,0.210066,-0.903489,"p","","","","632-1"],
  [47,207.572998,-251.636002,0.210059,0.210059,-0.903503,"p","","","","631-4"],
  [47,212.032005,-257.290002,0.210065,0.210064,-0.903478,"p","","","","631-1"],
  [47,205.338997,-239.405998,0.210319,0.210318,-0.839215,"m","","","","632-4"],
  [47,210.150018,-244.762986,0.210335,0.210313,-0.839318,"m","","","","632-3"],
  [47,212.555898,-247.44164,0.210142,0.210313,-0.838451,"m","","","","631-3"],
  [47,217.367347,-252.79889,0.210318,0.210131,-0.838504,"m","","","","631-2"],
  [48,216.053001,-229.783501,0.210113,0.210487,-0.838412,"p","","","","630-1"],
  [48,220.8645,-235.140497,0.209947,0.20995,-0.837623,"p","","","","630-2"],
  [48,223.270013,-237.818986,0.210335,0.210313,-0.839318,"p","","","","629-0"],
  [48,228.082001,-243.176003,0.210316,0.210321,-0.839227,"p","","","","629-1"],
  [48,220.378004,-225.552999,0.210019,0.210017,-0.785411,"m","","","","630-0"],
  [48,225.468506,-230.645004,0.210189,0.21054,-0.786232,"m","","","","630-3"],
  [48,228.014008,-233.191498,0.210543,0.210187,-0.786244,"m","","","","629-4"],
  [48,233.104748,-238.283996,0.210009,0.21036,-0.786234,"m","","","","629-3"],
  [49,230.561007,-225.554998,0.210017,0.210014,-0.785411,"p","","","","628-0"],
  [49,227.163502,-213.494499,0.209844,0.20985,-0.743262,"m","","","","628-3"],
  [49,232.467003,-218.364502,0.210388,0.210012,-0.742451,"m","","","","628-2"],
  [49,235.118625,-220.799867,0.210365,0.210209,-0.744156,"m","","","","627-2"],
  [49,240.422501,-225.669998,0.210009,0.21038,-0.742463,"m","","","","627-2"],
  [50,232.033501,-208.191002,0.21002,0.21038,-0.742465,"p","","","","626-0"],
  [50,237.337348,-213.061119,0.210368,0.21055,-0.742522,"p","","","","626-1"],
  [50,239.988998,-215.496498,0.210377,0.210012,-0.742451,"p","","","","625-4"],
  [50,245.292503,-220.366501,0.209844,0.209844,-0.743274,"p","","","","625-1"],
  [50,235.951502,-203.835497,0.20992,0.209923,-0.68925,"m","","","","626-4"],
  [50,241.5075,-208.415497,0.209918,0.209923,-0.68925,"m","","","","626-3"],
  [50,244.285501,-210.705503,0.209923,0.209921,-0.689275,"m","","","","625-3"],
  [50,249.841499,-215.2855,0.209915,0.209915,-0.689261,"m","","","","625-2"],
  [51,245.1115,-192.723499,0.209926,0.209921,-0.689238,"p","","","","624-1"],
  [51,259.001999,-204.1735,0.210312,0.210238,-0.68925,"p","","","","623-1"],
  [51,248.893002,-187.815003,0.209944,0.209948,-0.623014,"m","","","","624-0"],
  [51,254.739002,-192.018001,0.209949,0.209944,-0.623029,"m","","","","624-3"],
  [51,257.661994,-194.119997,0.209944,0.209953,-0.623033,"m","","","","623-3"],
  [51,263.509003,-198.322998,0.209944,0.209944,-0.623004,"m","","","","623-2"],
  [52,257.298996,-176.122498,0.210434,0.210153,-0.623998,"p","","","","622-0"],
  [52,266.069,-182.427002,0.209944,0.209944,-0.623004,"p","","","","621-4"],
  [52,271.915009,-186.630501,0.21044,0.21014,-0.623987,"p","","","","621-1"],
  [52,260.748726,-170.97464,0.210462,0.210204,-0.556312,"m","","","","622-4"],
  [52,266.859497,-174.783005,0.210324,0.209899,-0.556946,"m","","","","622-3"],
  [52,269.915001,-176.686998,0.209781,0.209779,-0.55758,"m","","","","621-3"],
  [52,276.026505,-180.494995,0.210197,0.210047,-0.55761,"m","","","","621-2"],
  [53,268.364759,-158.752594,0.210243,0.210465,-0.557328,"p","","","","620-0"],
  [53,274.476006,-162.561006,0.209781,0.209779,-0.55758,"p","","","","620-0"],
  [53,283.642502,-168.272995,0.21033,0.209913,-0.556977,"p","","","","619"],
  [53,274.640991,-155.086502,0.20994,0.210384,-0.490795,"m","","","","620-3"],
  [53,284.165009,-160.181,0.209821,0.209821,-0.49136,"m","","","","619-3"],
  [53,290.514008,-163.577499,0.20994,0.210384,-0.490795,"m","","","","619-1"],
  [54,281.434095,-142.388309,0.210281,0.210265,-0.492417,"p","","","","618-4"],
  [54,287.783094,-145.784556,0.210058,0.210384,-0.490795,"p","","","","618-1"],
  [54,290.958008,-147.483002,0.209821,0.209821,-0.49136,"p","","","","617"],
  [54,284.280191,-136.617091,0.210347,0.210129,-0.424245,"m","","","","618-3"],
  [54,290.840009,-139.587239,0.210347,0.210233,-0.424739,"m","","","","618-2"],
  [54,294.119507,-141.072006,0.209774,0.210232,-0.424772,"m","","","","617-2"],
  [54,300.679004,-144.042001,0.210129,0.210136,-0.424278,"m","","","","617-1"],
  [55,290.219986,-123.498497,0.210233,0.209777,-0.424753,"p","","","","615-2"],
  [55,296.779593,-126.468047,0.209888,0.210233,-0.424739,"p","","","","615-3"],
  [55,300.059192,-127.953087,0.210333,0.210129,-0.424278,"p","","","","616-2"],
  [55,306.618866,-130.923048,0.210125,0.210343,-0.424772,"p","","","","616-4"],
  [55,292.679016,-117.552197,0.210445,0.210356,-0.359744,"m","","","","615-0"],
  [55,299.420224,-120.082581,0.210446,0.210032,-0.359042,"m","","","","615-4"],
  [55,302.790881,-121.347554,0.210445,0.209973,-0.359747,"m","","","","616-1"],
  [55,309.532521,-123.877698,0.210445,0.210351,-0.357523,"m","","","","616-0"],
  [56,297.739613,-104.069702,0.210124,0.21044,-0.358636,"p","","","","614-1"],
  [56,304.480638,-106.600051,0.210271,0.210124,-0.358643,"p","","","","614-2"],
  [56,307.851665,-107.86506,0.209975,0.210446,-0.360177,"p","","","","613-4"],
  [56,306.694494,-100.053503,0.209912,0.209913,-0.292347,"m","","","","614-3"],
  [56,310.141167,-101.093551,0.210394,0.210223,-0.293174,"m","","","","613-3"],
  [57,303.960507,-84.186502,0.209911,0.209908,-0.292363,"p","","","","612-0"],
  [57,310.854004,-86.266499,0.210144,0.210286,-0.293495,"p","","","","612-1"],
  [57,314.300507,-87.306499,0.209912,0.209909,-0.292372,"p","","","","611-4"],
  [57,321.194489,-89.386002,0.21029,0.210152,-0.293486,"p","","","","611-1"],
  [57,305.614502,-77.967501,0.209832,0.209833,-0.225903,"m","","","","612-4"],
  [57,312.630547,-79.587764,0.210185,0.210316,-0.227052,"m","","","","612-3"],
  [57,316.138519,-80.397619,0.210433,0.21038,-0.227961,"m","","","","611-3"],
  [57,323.154537,-82.017625,0.210432,0.210374,-0.22795,"m","","","","611-2"],
  [58,319.37851,-66.365997,0.210185,0.210077,-0.227052,"p","","","","609-0"],
  [58,310.094997,-57.621503,0.210191,0.209771,-0.16043,"m","","","","610-0"],
  [58,317.202243,-58.775042,0.210191,0.21043,-0.161226,"m","","","","610-3"],
  [58,320.756042,-59.35172,0.210466,0.210187,-0.161412,"m","","","","609-4"],
  [58,327.863958,-60.50503,0.210191,0.210267,-0.160271,"m","","","","609-3"],
  [59,312.401722,-43.406708,0.210191,0.210265,-0.161601,"p","","","","608"],
  [59,319.509003,-44.559999,0.210193,0.210189,-0.160044,"p","","","","608-1"],
  [59,323.062711,-45.136701,0.210176,0.210265,-0.161637,"p","","","","607-4"],
  [59,330.170238,-46.29004,0.210191,0.21044,-0.161261,"p","","","","607-1"],
  [59,313.222,-37.023998,0.209959,0.20996,-0.095374,"m","","","","608-3"],
  [59,320.390025,-37.705224,0.210175,0.210451,-0.094076,"m","","","","608-2"],
  [59,323.973999,-38.046,0.209956,0.209959,-0.095415,"m","","","","607-3"],
  [59,331.142474,-38.728024,0.210456,0.209955,-0.095301,"m","","","","607-2"],
  [60,314.585512,-22.68755,0.210456,0.210432,-0.095298,"p","","","","606-0"],
  [60,321.753494,-23.368999,0.210202,0.210157,-0.094218,"p","","","","606-1"],
  [60,325.337509,-23.71,0.210202,0.210156,-0.094218,"p","","","","605-4"],
  [60,332.505726,-24.391724,0.210393,0.210452,-0.094221,"p","","","","605-1"],
  [60,314.983002,-16.264,0.210094,0.210087,-0.028554,"m","","","","606-4"],
  [60,322.180002,-16.471,0.210092,0.210091,-0.028593,"m","","","","606-3"],
  [60,325.779001,-16.575,0.210092,0.210091,-0.028593,"m","","","","605-3"],
  [60,332.976508,-16.781516,0.210092,0.210093,-0.030979,"m","","","","605-2"],
  [61,315.3965,-1.869,0.209598,0.210094,-0.02859,"p","","","","604"],
  [61,326.193002,-2.18,0.210092,0.210092,-0.028591,"p","","","","603"],
  [61,333.389999,-2.387,0.210079,0.210087,-0.028556,"p","","","","603-1"],
  [61,311.771243,4.432009,0.210159,0.210389,0.036951,"m","","","","604-0"],
  [61,318.966746,4.700746,0.21014,0.210153,0.036914,"m","","","","604-4"],
  [61,329.759745,5.103746,0.21014,0.210153,0.036913,"m","","","","603-2"],
  [62,311.234003,18.823,0.210159,0.210158,0.038103,"p","","","","602"],
  [62,318.429491,19.091512,0.210141,0.210152,0.035722,"p","","","","602-2"],
  [62,329.222508,19.494518,0.210158,0.210146,0.035722,"p","","","","601-1"],
  [62,314.347992,24.99,0.209863,0.209864,0.090653,"m","","","","602-4"],
  [62,321.519036,25.642247,0.210164,0.21036,0.091872,"m","","","","602-2"],
  [62,325.104551,25.968504,0.210408,0.210361,0.090437,"m","","","","601-3"],
  [62,332.274994,26.621,0.209863,0.209864,0.090653,"m","","","","601-3"],
  [63,313.695747,32.160522,0.210348,0.21061,0.09163,"p","","","","600-1"],
  [63,320.866501,32.813,0.210384,0.209882,0.090547,"p","","","","600-2"],
  [63,324.451996,33.1395,0.209885,0.210384,0.090543,"p","","","","599-0"],
  [63,331.622513,33.792,0.210383,0.209883,0.090551,"p","","","","599-1"],
  [63,312.992996,38.401001,0.209884,0.209877,0.133808,"m","","","","600-0"],
  [63,320.129064,39.35951,0.209869,0.210372,0.133813,"m","","","","600-4"],
  [63,323.697457,39.839029,0.210368,0.209876,0.133653,"m","","","","599-4"],
  [63,330.833719,40.797528,0.210368,0.210581,0.132499,"m","","","","599-2"],
  [64,312.0345,45.537498,0.210368,0.210372,0.133495,"p","","","","598-4"],
  [64,319.17075,46.496031,0.210383,0.210059,0.132619,"p","","","","598-1"],
  [64,322.738998,46.974998,0.209884,0.209877,0.133808,"p","","","","597-4"],
  [64,329.875,47.934,0.209869,0.209875,0.133813,"p","","","","597-1"],
  [64,311.065491,51.7425,0.209787,0.209789,0.177305,"m","","","","598-3"],
  [64,318.154224,53.005199,0.210194,0.210282,0.176123,"m","","","","598-1"],
  [64,321.699017,53.636095,0.210282,0.210238,0.177093,"m","","","","597-3"],
  [64,328.788009,54.899001,0.210282,0.210282,0.176883,"m","","","","597-1"],
  [65,309.803021,58.831094,0.210282,0.210238,0.177093,"p","","","","596-0"],
  [65,316.891998,60.094,0.210288,0.210286,0.176847,"p","","","","596-1"],
  [65,320.436206,60.725201,0.210194,0.210282,0.176122,"p","","","","595-4"],
  [65,327.525052,61.987759,0.210529,0.210282,0.175708,"p","","","","595"],
  [65,308.569504,64.9895,0.209993,0.209991,0.218408,"m","","","","596-4"],
  [65,315.598496,66.553497,0.209991,0.209991,0.218419,"m","","","","596-3"],
  [65,319.112503,67.335999,0.210341,0.210233,0.219569,"m","","","","595-3"],
  [65,326.140493,68.900502,0.20999,0.209993,0.218391,"m","","","","595-2"],
  [66,307.005509,72.0175,0.209993,0.209991,0.218408,"p","","","","594"],
  [66,317.548004,74.364502,0.210238,0.210344,0.219578,"p","","","","593-4"],
  [66,324.576493,75.928497,0.209991,0.209991,0.218419,"p","","","","593-1"],
  [66,302.032501,77.185501,0.210194,0.210191,0.262298,"m","","","","594-0"],
  [66,315.942679,80.912545,0.210192,0.210364,0.261452,"m","","","","593-3"],
  [66,322.897701,82.775671,0.210062,0.210189,0.261747,"m","","","","593-2"],
  [67,300.169522,84.140642,0.210192,0.210129,0.262607,"p","","","","592-0"],
  [67,307.124559,86.004267,0.210421,0.210189,0.261149,"p","","","","592-1"],
  [67,314.079498,87.8675,0.210194,0.210191,0.262298,"p","","","","591-4"],
  [67,321.034568,89.730517,0.210192,0.210245,0.262572,"p","","","","591-0"],
  [67,298.457504,90.023502,0.210167,0.210168,0.304453,"m","","","","592-4"],
  [67,305.327089,92.182201,0.20985,0.210166,0.303675,"m","","","","592-3"],
  [67,312.196008,94.341002,0.209699,0.209687,0.305138,"m","","","","591-3"],
  [67,319.065002,96.5,0.209686,0.209691,0.30517,"m","","","","591-2"],
  [68,296.298996,96.892498,0.209766,0.210243,0.304778,"p","","","","590-1"],
  [68,303.167999,99.051502,0.209759,0.21024,0.304813,"p","","","","590-3"],
  [68,310.037003,101.210499,0.209771,0.210238,0.304802,"p","","","","589-0"],
  [68,316.90658,103.369277,0.210405,0.210166,0.303318,"p","","","","589-1"],
  [68,294.337997,102.695999,0.21004,0.210045,0.347357,"m","","","","590-0"],
  [68,301.108002,105.147003,0.210057,0.210047,0.347341,"m","","","","590-4"],
  [68,314.649002,110.048,0.210039,0.210047,0.347354,"m","","","","589-3"],
  [69,291.887002,109.467002,0.210054,0.210048,0.347319,"p","","","","588"],
  [69,312.199,116.818003,0.210053,0.210043,0.347344,"p","","","","587-1"],
  [69,289.679592,115.181535,0.210314,0.210407,0.390677,"m","","","","588-3"],
  [69,296.339205,117.919125,0.210124,0.21031,0.389124,"m","","","","588-2"],
  [69,302.998722,120.657091,0.210313,0.209888,0.390014,"m","","","","587-3"],
  [69,309.658505,123.394502,0.210313,0.210311,0.390215,"m","","","","587-2"],
  [70,293.601501,124.578999,0.21041,0.209946,0.390668,"p","","","","586-1"],
  [70,300.26152,127.316715,0.210314,0.210215,0.390677,"p","","","","585-4"],
  [70,306.921021,130.054213,0.210314,0.210218,0.388458,"p","","","","585-1"],
  [70,287.760498,128.966499,0.209849,0.209842,0.432725,"m","","","","586-4"],
  [70,294.296997,131.986504,0.210396,0.209943,0.432231,"m","","","","586-3"],
  [70,297.565205,133.496105,0.210291,0.210509,0.432823,"m","","","","585-3"],
  [70,304.101598,136.51579,0.210286,0.210298,0.433813,"m","","","","585-2"],
  [71,284.740601,135.503048,0.210059,0.210405,0.432238,"p","","","","584-4"],
  [71,291.277593,138.522794,0.210286,0.210298,0.433813,"p","","","","584-1"],
  [71,294.545598,140.032788,0.210286,0.210298,0.433813,"p","","","","577-4"],
  [71,301.082114,143.05255,0.210291,0.210174,0.433326,"p","","","","577-1"],
  [71,281.985704,141.146597,0.210213,0.210433,0.476418,"m","","","","584-3"],
  [71,288.387212,144.443102,0.210213,0.210426,0.475344,"m","","","","584-2"],
  [71,291.588008,146.091252,0.21043,0.210316,0.474819,"m","","","","577-3"],
  [71,297.98959,149.3878,0.210211,0.210209,0.476434,"m","","","","577-2"],
  [72,278.689499,147.5485,0.20975,0.209757,0.475352,"p","","","","566-0"],
  [72,288.291848,152.493047,0.210209,0.21044,0.474828,"p","","","","555-4"],
  [72,294.693216,155.789103,0.210214,0.210433,0.475336,"p","","","","555-1"],
  [72,272.752502,151.082001,0.210317,0.209883,0.529197,"m","","","","566-3"],
  [72,278.969009,154.7155,0.209883,0.210317,0.529197,"m","","","","566-2"],
  [72,288.293503,160.166,0.210307,0.209873,0.529184,"m","","","","555-2"],
  [73,271.702011,167.148499,0.209883,0.210317,0.529197,"p","","","","544-0"],
  [73,281.026493,172.598499,0.210187,0.21019,0.528588,"p","","","","533-1"],
  [73,265.495726,170.262161,0.20996,0.210368,0.593934,"m","","","","544-3"],
  [73,271.4665,174.2865,0.209967,0.209965,0.593944,"m","","","","544-2"],
  [73,274.4517,176.298718,0.210032,0.210368,0.592279,"m","","","","533-3"],
  [73,280.422501,180.323502,0.20996,0.209962,0.593934,"m","","","","533-2"],
  [74,257.446774,182.203598,0.210166,0.210376,0.59164,"p","","","","522-0"],
  [74,263.417728,186.228157,0.20996,0.210376,0.593934,"p","","","","522-1"],
  [74,266.403,188.240501,0.210516,0.210103,0.593304,"p","","","","521-4"],
  [74,272.373693,192.264719,0.210028,0.210368,0.592279,"p","","","","521-1"],
  [74,254.055438,186.79983,0.210297,0.210151,0.646113,"m","","","","522-4"],
  [74,259.807302,191.131107,0.210105,0.210297,0.644444,"m","","","","522-3"],
  [74,262.683443,193.296836,0.210302,0.210142,0.646124,"m","","","","521-3"],
  [74,268.435211,197.628219,0.209957,0.210306,0.645172,"m","","","","521-2"],
  [75,249.724235,192.551677,0.209901,0.210304,0.646823,"p","","","","520"],
  [75,258.351803,199.048604,0.210103,0.210297,0.645887,"p","","","","519-0"],
  [75,243.274414,195.031849,0.210432,0.210273,0.700349,"m","","","","520-0"],
  [75,248.786623,199.664105,0.210051,0.210275,0.698555,"m","","","","520-3"],
  [75,251.542496,201.980499,0.209728,0.209728,0.699326,"m","","","","519-4"],
  [75,257.055004,206.613007,0.210119,0.210112,0.697767,"m","","","","519-2"],
  [76,234.009499,206.056503,0.209731,0.209726,0.699312,"p","","","","518-4"],
  [76,239.521771,210.689015,0.210102,0.210432,0.698566,"p","","","","518-1"],
  [76,242.278246,213.005207,0.210435,0.210113,0.69777,"p","","","","517-4"],
  [76,247.790228,217.637731,0.210464,0.210113,0.699483,"p","","","","517-1"],
  [76,230.274763,210.222005,0.210067,0.210415,0.76265,"m","","","","518-3"],
  [76,235.47925,215.19824,0.210415,0.21007,0.761833,"m","","","","518-1"],
  [76,238.081243,217.686239,0.210412,0.210067,0.761859,"m","","","","517-3"],
  [76,243.285004,222.662506,0.210243,0.209874,0.762637,"m","","","","517-2"],
  [77,220.322878,220.630363,0.210415,0.210243,0.762662,"p","","","","516-0"],
  [77,225.527,225.606506,0.210075,0.210054,0.763466,"p","","","","516-1"],
  [77,228.128861,228.094619,0.210233,0.210415,0.764344,"p","","","","515-4"],
  [77,233.332762,233.071004,0.210067,0.210415,0.76265,"p","","","","515-1"],
  [77,223.640396,232.497133,0.210377,0.21055,0.826582,"m","","","","515-3"],
  [77,228.514622,237.796882,0.21038,0.21018,0.828333,"m","","","","515-2"],
  [78,205.729627,234.297135,0.210209,0.210368,0.826653,"p","","","","514-4"],
  [78,210.604011,239.59649,0.210189,0.210209,0.827477,"p","","","","514-1"],
  [78,213.0415,242.246498,0.20985,0.209844,0.827534,"p","","","","513-4"],
  [78,217.916,247.545998,0.210188,0.210182,0.825771,"p","","","","513-1"],
  [78,205.832998,243.628004,0.210242,0.210239,0.879701,"m","","","","514-2"],
  [78,212.709503,251.956497,0.209921,0.209921,0.881558,"m","","","","513-2"],
  [79,198.472504,240.368004,0.210112,0.210428,0.880648,"m","","","","514-3"],
  [80,195.696745,242.660297,0.209915,0.210239,0.881547,"m","","","","514-3"],
  [81,203.056733,245.920476,0.210242,0.209921,0.880634,"m","","","","514-2"],
  [82,200.280502,248.212502,0.209918,0.209923,0.881547,"m","","","","514-2"],
  [83,205.348999,248.696503,0.210436,0.210115,0.880634,"m","","","","513-3"],
  [84,202.573122,250.988896,0.210402,0.210242,0.878945,"m","","","","513-3"],
  [85,209.933502,254.249001,0.210112,0.210428,0.880648,"m","","","","513-2"],
  [86,207.157501,256.541,0.210115,0.210436,0.880634,"m","","","","513-2"],
  [87,212.225502,257.025009,0.210117,0.210433,0.88062,"m","","","","669-3"],
  [88,209.449501,259.317505,0.209923,0.209918,0.881547,"m","","","","669-3"],
  [89,214.517819,259.801394,0.21023,0.210043,0.880611,"m","","","","669-3"],
  [90,211.741501,262.093506,0.209921,0.209921,0.881558,"m","","","","669-3"],
  [92,-295.777496,86.323002,0.210062,0.210197,2.857915,"p","","","","583"],
  [94,-300.242084,83.875456,0.210437,0.209957,2.857099,"p","","","","583"],
  [95,-299.233371,87.331959,0.20996,0.210441,2.856763,"p","","","","583"],
  [96,-298.224368,90.787958,0.209957,0.210441,2.856772,"p","","","","583-2"],
  [97,-317.522003,88.919498,0.210207,0.210059,2.85789,"p","","","","582"],
  [98,-316.513496,92.375497,0.209968,0.209964,2.856763,"p","","","","582"],
  [99,-315.504501,95.831501,0.209971,0.209965,2.856738,"p","","","","582"],
  [100,-314.495766,99.287429,0.21045,0.210058,2.857899,"p","","","","582"],
  [101,-320.977929,89.928481,0.209967,0.210369,2.859364,"p","","","","723-3"],
  [102,-320.977929,89.928481,0.209967,0.210369,2.859364,"o","","","","723-3"],
  [103,-319.969426,93.384296,0.210127,0.210441,2.858223,"p","","","","582-1"],
  [105,-318.960424,96.840297,0.210127,0.210441,2.858223,"p","","","","582-1"],
  [109,-324.433924,90.936729,0.210204,0.210296,2.857899,"p","","","","723-4"],
  [111,-323.424978,94.392847,0.210435,0.210373,2.857073,"p","","","","723-4"],
  [113,-322.416358,97.848956,0.209968,0.21044,2.856738,"p","","","","723-4"],
  [115,-321.4078,101.304836,0.210297,0.210441,2.85788,"p","","","","723-4"],
  [114,-322.416358,97.848956,0.209968,0.21044,2.856738,"o","","","","記事西端"],
  [116,-321.4078,101.304836,0.210297,0.210441,2.85788,"o","","","","記事西端"]
]
const beamFaces=[
  [56,0,3,306.166152,-107.232555,-0.358998,"614-2"],
  [56,1,3,308.417831,-100.573527,-0.293065,"614-3"],
  [56,0,5,316.278193,-111.028027,-0.359022,"613-1"],
  [56,1,5,318.758269,-103.693079,-0.293025,"613-2"],
  [58,0,3,317.624621,-65.961024,-0.226923,"610-2"],
  [58,1,3,318.979143,-59.063381,-0.160869,"610-3"],
  [58,0,5,328.148378,-68.391097,-0.226992,"609-1"],
  [58,1,5,329.640741,-60.793309,-0.160846,"609-2"],
  [60,0,3,323.545502,-23.5395,-0.094859,"605-4"],
  [60,1,3,323.979502,-16.523,-0.028889,"605-3"],
  [60,0,5,334.297861,-24.562112,-0.094791,"605-1"],
  [60,1,5,334.775753,-16.833258,-0.02875,"605-2"],
  [72,1,4,289.847498,161.074251,0.528916,"555-2"]
]
const raisedSigns=[[95,"m","↑C F L","567-3"],[123,"m","↑C F E","558-3"],[431,"o","P01","613-4"],[433,"o","P17 P38","613-3"],[442,"o","P01","609-0"],[445,"o","P17 P38","609-4"],[574,"m","P20 P38","517-3"]]
const signGlyph={
  "0":[80,105,[[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "1":[80,101,[[[40,101,37,92,31,86,23,82,11,81,11,67,35,67,36,66,36,1,55,1,55,101]]]],
  "2":[80,103,[[[23,99,12,89,6,75,5,63,24,63,24,69,27,78,34,85,37,86,47,85,54,79,56,74,56,66,53,60,44,51,20,35,11,26,4,12,3,1,76,1,76,18,30,18,29,19,37,28,61,44,70,53,75,64,75,79,71,89,63,97,52,102,35,103]]]],
  "3":[80,105,[[[34,105,20,100,13,94,8,86,5,71,23,71,25,80,31,87,36,89,43,89,48,87,53,82,54,71,48,64,42,62,33,62,33,49,42,49,49,47,55,41,56,38,55,26,51,21,46,18,35,17,30,19,25,24,22,30,21,37,3,37,3,28,9,14,18,6,33,1,46,1,57,4,64,8,74,20,76,26,75,43,73,47,67,53,59,57,65,60,69,64,72,70,73,81,69,91,65,96,58,101,45,105]]]],
  "4":[80,101,[[[46,101,2,42,2,24,44,24,45,23,45,1,63,1,63,23,64,24,77,24,77,40,64,40,63,41,63,101],[44,76,45,75,45,41,44,40,19,40,18,41]]]],
  "5":[80,104,[[[16,104,6,49,24,49,28,54,32,56,43,57,48,55,55,48,57,42,57,34,54,26,49,21,43,18,35,18,30,20,23,28,22,33,3,33,4,23,12,11,24,4,33,2,46,2,56,5,68,14,75,26,76,46,72,57,65,65,51,71,40,71,30,67,27,64,25,65,30,88,71,88,71,104]]]],
  "6":[80,105,[[[36,105,23,100,16,94,11,87,6,76,4,67,3,43,8,22,12,15,20,7,30,2,47,1,59,5,70,15,74,23,76,31,75,47,71,56,63,64,50,69,40,69,33,67,28,64,23,58,22,64,24,74,29,84,34,89,39,91,45,91,49,89,53,85,56,78,74,78,74,81,68,94,60,101,48,105],[37,55,47,54,53,49,56,43,57,37,56,29,54,25,47,18,44,17,37,17,31,20,26,26,24,31,24,41,27,48,32,53]]]],
  "7":[80,101,[[[6,101,6,83,52,83,53,82,43,69,31,47,24,28,21,15,20,1,40,1,43,25,51,51,61,70,73,83,73,101]]]],
  "8":[80,105,[[[34,105,19,100,11,93,8,88,6,81,7,70,10,64,14,60,20,57,11,52,6,47,2,37,2,27,6,16,15,7,27,2,46,1,62,6,73,16,77,27,76,41,73,47,67,53,59,57,65,60,69,64,73,74,73,81,68,93,60,100,46,105],[28,46,35,49,44,49,54,43,57,38,58,31,56,24,49,17,44,15,36,15,29,18,24,23,21,33,24,42],[31,89,36,91,44,91,49,89,53,85,55,81,55,72,54,69,50,65,44,62,36,62,29,65,26,68,24,72,24,81]]]],
  "9":[80,105,[[[32,105,19,100,8,89,3,74,4,58,8,49,15,42,29,36,39,36,46,38,51,41,56,47,57,42,54,29,51,23,45,17,41,15,34,15,30,17,26,21,23,28,5,28,5,25,11,12,19,5,31,1,43,1,53,4,59,8,67,17,72,27,75,38,76,63,73,79,69,88,63,96,58,100,49,104],[35,89,42,89,48,86,53,80,55,74,55,64,52,57,47,52,42,50,32,51,27,55,23,63,22,70,24,79,31,87]]]],
  "X":[98,103,[[[3,103,36,54,1,1,25,1,48,36,71,1,97,1,61,54,94,103,70,103,49,71,44,77,29,103]]]],
  "S":[93,107,[[[33,106,19,100,11,92,7,82,8,67,13,59,23,52,53,44,62,40,68,33,68,27,62,20,54,17,42,17,35,19,27,26,24,36,3,36,4,27,10,15,15,10,26,4,39,1,55,1,65,3,76,8,85,17,89,28,88,42,85,48,75,57,65,61,42,66,32,70,28,75,28,81,36,89,49,90,58,87,62,83,65,74,85,74,84,86,80,93,73,100,65,104,52,107]]]],
  "W":[136,103,[[[1,103,22,20,28,1,50,1,67,70,69,68,85,1,107,1,134,103,113,103,96,32,94,36,78,103,57,103,41,37,39,33,37,37,22,103]]]],
  "E":[93,103,[[[10,103,10,1,87,1,87,19,33,19,32,20,32,44,33,45,81,45,81,62,33,62,32,63,32,84,33,85,86,85,86,103]]]],
  "P":[96,103,[[[71,101,63,103,10,103,10,1,32,1,32,37,33,38,68,39,80,45,87,53,91,66,90,80,85,91,80,96],[32,85,33,86,56,86,64,83,70,75,70,66,68,62,64,58,56,55,33,55,32,56]]]],
  "F":[85,103,[[[81,103,10,103,10,1,32,1,32,42,33,43,75,43,75,60,33,60,32,61,32,84,33,85,81,85]]]],
  "L":[85,103,[[[10,103,10,1,82,1,82,19,33,19,32,20,32,103]]]],
  "i":[37,103,[[[8,74,8,1,28,1,28,74]],[[8,103,8,87,28,87,28,103]]]],
  "C":[107,107,[[[48,107,39,105,30,101,24,97,14,86,9,76,6,65,5,54,6,42,12,25,25,10,36,4,43,2,62,1,68,2,80,7,92,18,97,27,100,42,79,42,78,35,75,29,68,22,60,19,46,20,39,24,34,29,28,42,27,60,30,72,34,79,39,84,50,89,60,89,66,87,76,78,78,71,99,71,99,75,97,82,91,92,82,100,68,106]]]],
  "静けさの森":[630,119,[[[11,62,11,4,10,2,11,1,23,1,23,22,24,23,43,23,44,22,44,14,42,12,34,13,36,2,48,2,53,4,55,8,55,60,56,62],[23,37,24,38,43,38,44,33,43,32,24,32],[23,52,24,53,43,53,44,48,42,46,24,46]],[[585,68,586,66,585,57,567,57,567,46,581,46,582,44,575,35,557,19,564,10,575,19,585,33,586,32,585,1,598,1,597,33,598,34,605,23,619,10,627,21,615,29,600,45,601,46,623,46,623,57,598,57,597,58,598,68]],[[533,68,532,57,510,57,511,45,512,46,529,46,530,45,520,31,507,20,515,10,525,20,533,32,534,31,533,29,533,1,545,1,544,34,545,35,550,27,556,22,562,30,562,32,558,34,548,45,549,46,562,46,562,57,546,57,545,68]],[[434,106,415,100,406,94,397,84,391,73,388,63,387,53,388,42,394,27,400,21,407,18,416,18,423,21,433,33,440,48,445,64,450,92,454,93,464,89,472,82,477,74,479,66,478,50,472,38,465,31,450,24,437,22,444,8,459,11,470,16,476,20,485,30,490,39,493,49,494,59,493,70,488,84,484,90,474,99,466,103,455,106],[434,93,435,92,434,80,427,54,419,38,415,34,410,33,403,40,401,47,401,57,403,66,408,76,416,85,423,90]],[[147,112,141,68,142,33,146,10,160,10,165,31,174,51,164,56,156,36,155,37,155,54,154,55,157,89,162,111]],[[221,114,207,114,208,86,207,85,172,86,172,73,208,73,209,72,209,58,206,39,201,30,192,21,181,15,192,4,204,11,211,18,217,28,222,47,222,66,223,67,222,73,224,75,230,75,242,78,241,92,225,87,222,88]],[[359,102,342,97,328,95,321,115,306,113,313,96,311,92,268,91,269,77,318,80,332,58,329,57,319,60,300,60,288,57,279,52,271,42,270,27,273,20,280,13,286,10,298,7,325,7,351,13,349,28,327,21,303,20,290,24,285,30,285,37,293,45,305,48,326,47,333,45,340,40,355,46,341,66,333,82,360,88]],[[515,108,515,95,518,96,548,96,549,95,538,87,526,81,511,76,514,73,517,66,539,75,551,83,558,90,559,89,559,64,572,64,572,88,571,89,572,90,583,81,596,73,616,65,619,72,623,77,602,83,589,90,583,95,584,96,616,96,618,95,618,108,616,107,573,107,572,117,559,117,558,107,517,107]],[[7,109,7,99,11,100,27,100,28,99,27,93,10,93,10,84,27,84,28,79,27,78,5,78,5,68,59,68,59,78,41,78,40,79,41,84,55,84,56,90,63,83,66,85,67,84,67,76,79,76,80,75,79,65,62,65,61,66,61,54,79,54,80,53,79,42,64,42,64,31,79,31,80,30,80,16,78,14,65,15,69,2,83,2,90,5,92,10,92,30,93,31,102,31,103,26,116,26,115,53,122,54,122,65,115,66,116,87,101,87,100,88,111,104,107,109,86,109,85,110,89,117,77,119,70,106,56,92,40,94,41,100,58,99,58,109,41,109,40,118,28,118,27,109],[92,53,102,54,103,43,93,42],[92,75,102,76,103,66,93,65],[93,98,91,93,86,87,70,87,69,88,79,99,92,99]]]],
  "Forest of Tranquility":[1379,129,[[[1377,100,1357,100,1341,50,1339,51,1323,100,1302,100,1329,30,1329,23,1325,18,1323,17,1310,18,1309,17,1309,2,1314,1,1332,2,1337,4,1344,11]],[[1223,100,1223,27,1243,27,1243,100]],[[1149,100,1149,27,1169,27,1169,100]],[[1064,100,1064,46,1068,34,1073,29,1079,26,1095,25,1106,29,1113,37,1114,27,1133,27,1133,100,1113,100,1113,54,1110,46,1106,42,1101,40,1090,41,1084,49,1083,100]],[[989,98,981,91,974,77,973,53,977,41,985,31,999,25,1009,25,1022,30,1027,36,1028,35,1028,1,1047,1,1047,100,1029,100,1028,91,1020,99,1011,102,1000,102],[1007,88,1014,88,1019,86,1025,80,1028,72,1029,61,1027,51,1025,47,1019,41,1014,39,1006,39,1000,42,995,48,992,58,993,74,996,80,1002,86]],[[950,98,939,102,928,102,918,98,910,90,909,100,891,100,891,27,910,27,911,76,914,82,922,87,933,86,938,81,940,76,940,27,960,27,959,83,956,92]],[[816,96,809,88,807,79,827,79,828,84,832,88,837,90,844,90,850,88,853,85,854,76,851,73,846,71,823,68,810,62,805,53,805,40,808,34,813,29,824,25,840,26,850,30,854,34,856,27,876,27,874,32,874,83,872,91,869,95,861,100,853,102,831,102,821,99],[854,62,853,47,846,39,831,38,825,43,824,50,828,56,834,59,845,60,853,63]],[[798,102,790,102,784,100,778,96,771,87,770,88,770,100,752,100,752,27,771,27,772,70,775,76,780,81,787,84,798,83,799,84,799,101]],[[512,101,498,94,491,86,488,80,485,64,488,47,493,38,499,32,506,28,517,25,530,25,541,28,554,38,559,47,561,54,561,73,559,80,553,90,543,98,530,102],[519,88,527,88,534,85,539,79,542,70,542,57,540,50,534,42,528,39,519,39,513,42,509,46,505,57,506,75,509,81,513,85]],[[265,102,257,100,249,96,240,87,234,74,233,58,238,42,248,31,259,26,277,25,288,28,293,31,300,38,305,49,288,49,282,42,278,40,267,39,261,41,255,47,253,52,253,58,254,59,306,59,306,72,300,87,293,95,281,101],[253,76,255,80,261,86,266,88,274,88,279,86,284,81,287,72,286,71,254,71]],[[227,102,219,102,213,100,207,96,200,87,199,88,199,100,181,100,181,27,200,27,201,70,204,76,209,81,216,84,227,83,228,84,228,101]],[[117,101,103,94,96,86,93,80,90,64,93,47,98,38,104,32,111,28,122,25,135,25,146,28,159,38,164,47,166,54,166,73,164,80,158,90,148,98,135,102],[124,88,132,88,139,85,144,79,147,70,147,57,145,50,139,42,133,39,124,39,118,42,114,46,110,57,111,75,114,81,118,85]],[[333,101,327,98,321,92,319,88,318,75,323,67,330,63,360,55,364,51,365,47,364,44,358,39,346,38,341,40,335,46,335,50,316,50,317,43,320,37,329,29,343,25,358,25,372,29,381,37,383,41,384,55,382,60,374,67,366,70,346,74,340,77,337,83,338,86,344,90,354,90,359,88,363,84,364,80,382,80,379,91,372,98,362,102,342,103]],[[1265,123,1265,102,1253,101,1253,88,1265,87,1265,40,1266,36,1270,30,1276,27,1281,26,1300,27,1300,41,1290,41,1285,45,1285,87,1286,88,1300,88,1300,101,1286,101,1285,102,1285,123]],[[402,123,402,102,390,101,390,88,402,87,402,40,403,36,407,30,413,27,418,26,437,27,437,41,427,41,422,45,422,87,423,88,437,88,437,101,423,101,422,102,422,123]],[[1223,129,1223,113,1243,113,1243,129]],[[1186,129,1186,27,1206,27,1206,129]],[[1149,129,1149,113,1169,113,1169,129]],[[658,129,658,111,688,111,689,110,689,27,710,27,710,110,711,111,741,111,741,129]],[[615,128,599,129,588,125,581,115,580,102,568,101,568,88,580,87,580,27,600,27,600,87,601,88,614,88,614,101,601,101,600,110,605,115,615,115]],[[81,129,10,129,10,27,32,27,32,68,33,69,75,69,75,86,33,86,32,87,32,110,33,111,81,111]]]],
  "02-16":[379,105,[[[168,50,168,33,210,33,210,50]],[[259,103,256,94,250,88,242,84,230,83,230,69,254,69,255,68,255,3,274,3,274,103]],[[335,105,322,100,315,94,310,87,305,76,303,67,302,43,307,22,311,15,319,7,329,2,346,1,358,5,369,15,373,23,375,31,374,47,370,56,362,64,349,69,339,69,332,67,327,64,322,58,321,64,323,74,328,84,333,89,338,91,344,91,348,89,352,85,355,78,373,78,373,81,367,94,359,101,347,105],[336,55,346,54,352,49,355,43,356,37,355,29,353,25,346,18,343,17,336,17,330,20,325,26,323,31,323,41,326,48,331,53]],[[103,101,92,91,86,77,85,65,104,65,104,71,107,80,114,87,117,88,127,87,134,81,136,76,136,68,133,62,124,53,100,37,91,28,84,14,83,3,156,3,156,20,110,20,109,21,117,30,141,46,150,55,155,66,155,81,151,91,143,99,132,104,115,105]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "17-38":[379,105,[[[168,50,168,33,210,33,210,50]],[[86,103,86,85,132,85,133,84,123,71,111,49,104,30,101,17,100,3,120,3,123,27,131,53,141,72,153,85,153,103]],[[40,103,37,94,31,88,23,84,11,83,11,69,35,69,36,68,36,3,55,3,55,103]],[[333,105,318,100,310,93,307,88,305,81,306,70,309,64,313,60,319,57,310,52,305,47,301,37,301,27,305,16,314,7,326,2,345,1,361,6,372,16,376,27,375,41,372,47,366,53,358,57,364,60,368,64,372,74,372,81,367,93,359,100,345,105],[327,46,334,49,343,49,353,43,356,38,357,31,355,24,348,17,343,15,335,15,328,18,323,23,320,33,323,42],[330,89,335,91,343,91,348,89,352,85,354,81,354,72,353,69,349,65,343,62,335,62,328,65,325,68,323,72,323,81]],[[253,105,239,100,232,94,227,86,224,71,242,71,244,80,250,87,255,89,262,89,267,87,272,82,273,71,267,64,261,62,252,62,252,49,261,49,268,47,274,41,275,38,274,26,270,21,265,18,254,17,249,19,244,24,241,30,240,37,222,37,222,28,228,14,237,6,252,1,265,1,276,4,283,8,293,20,295,26,294,43,292,47,286,53,278,57,284,60,288,64,291,70,292,81,288,91,284,96,277,101,264,105]]]],
  "09-23":[379,105,[[[168,50,168,33,210,33,210,50]],[[333,105,319,100,312,94,307,86,304,71,322,71,324,80,330,87,335,89,342,89,347,87,352,82,353,71,347,64,341,62,332,62,332,49,341,49,348,47,354,41,355,38,354,26,350,21,345,18,334,17,329,19,324,24,321,30,320,37,302,37,302,28,308,14,317,6,332,1,345,1,356,4,363,8,373,20,375,26,374,43,372,47,366,53,358,57,364,60,368,64,371,70,372,81,368,91,364,96,357,101,344,105]],[[242,101,231,91,225,77,224,65,243,65,243,71,246,80,253,87,256,88,266,87,273,81,275,76,275,68,272,62,263,53,239,37,230,28,223,14,222,3,295,3,295,20,249,20,248,21,256,30,280,46,289,55,294,66,294,81,290,91,282,99,271,104,254,105]],[[112,105,99,100,88,89,83,74,84,58,88,49,95,42,109,36,119,36,126,38,131,41,136,47,137,42,134,29,131,23,125,17,121,15,114,15,110,17,106,21,103,28,85,28,85,25,91,12,99,5,111,1,123,1,133,4,139,8,147,17,152,27,155,38,156,63,153,79,149,88,143,96,138,100,129,104],[115,89,122,89,128,86,133,80,135,74,135,64,132,57,127,52,122,50,112,51,107,55,103,63,102,70,104,79,111,87]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "02-11":[379,105,[[[168,50,168,33,210,33,210,50]],[[339,103,336,94,330,88,322,84,310,83,310,69,334,69,335,68,335,3,354,3,354,103]],[[259,103,256,94,250,88,242,84,230,83,230,69,254,69,255,68,255,3,274,3,274,103]],[[103,101,92,91,86,77,85,65,104,65,104,71,107,80,114,87,117,88,127,87,134,81,136,76,136,68,133,62,124,53,100,37,91,28,84,14,83,3,156,3,156,20,110,20,109,21,117,30,141,46,150,55,155,66,155,81,151,91,143,99,132,104,115,105]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "06-10":[379,105,[[[168,50,168,33,210,33,210,50]],[[259,103,256,94,250,88,242,84,230,83,230,69,254,69,255,68,255,3,274,3,274,103]],[[333,105,319,100,309,89,303,71,302,43,304,30,311,14,319,6,325,3,333,1,344,1,358,6,366,14,370,21,375,42,375,64,370,85,366,92,358,100,349,104],[335,89,342,89,351,82,354,74,356,59,354,32,350,23,342,17,335,17,331,19,327,23,322,37,322,50,321,51,322,70,326,82]],[[116,105,103,100,96,94,91,87,86,76,84,67,83,43,88,22,92,15,100,7,110,2,127,1,139,5,150,15,154,23,156,31,155,47,151,56,143,64,130,69,120,69,113,67,108,64,103,58,102,64,104,74,109,84,114,89,119,91,125,91,129,89,133,85,136,78,154,78,154,81,148,94,140,101,128,105],[117,55,127,54,133,49,136,43,137,37,136,29,134,25,127,18,124,17,117,17,111,20,106,26,104,31,104,41,107,48,112,53]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "12-23":[379,105,[[[168,50,168,33,210,33,210,50]],[[40,103,37,94,31,88,23,84,11,83,11,69,35,69,36,68,36,3,55,3,55,103]],[[333,105,319,100,312,94,307,86,304,71,322,71,324,80,330,87,335,89,342,89,347,87,352,82,353,71,347,64,341,62,332,62,332,49,341,49,348,47,354,41,355,38,354,26,350,21,345,18,334,17,329,19,324,24,321,30,320,37,302,37,302,28,308,14,317,6,332,1,345,1,356,4,363,8,373,20,375,26,374,43,372,47,366,53,358,57,364,60,368,64,371,70,372,81,368,91,364,96,357,101,344,105]],[[242,101,231,91,225,77,224,65,243,65,243,71,246,80,253,87,256,88,266,87,273,81,275,76,275,68,272,62,263,53,239,37,230,28,223,14,222,3,295,3,295,20,249,20,248,21,256,30,280,46,289,55,294,66,294,81,290,91,282,99,271,104,254,105]],[[103,101,92,91,86,77,85,65,104,65,104,71,107,80,114,87,117,88,127,87,134,81,136,76,136,68,133,62,124,53,100,37,91,28,84,14,83,3,156,3,156,20,110,20,109,21,117,30,141,46,150,55,155,66,155,81,151,91,143,99,132,104,115,105]]]],
  "03-23":[379,105,[[[168,50,168,33,210,33,210,50]],[[333,105,319,100,312,94,307,86,304,71,322,71,324,80,330,87,335,89,342,89,347,87,352,82,353,71,347,64,341,62,332,62,332,49,341,49,348,47,354,41,355,38,354,26,350,21,345,18,334,17,329,19,324,24,321,30,320,37,302,37,302,28,308,14,317,6,332,1,345,1,356,4,363,8,373,20,375,26,374,43,372,47,366,53,358,57,364,60,368,64,371,70,372,81,368,91,364,96,357,101,344,105]],[[242,101,231,91,225,77,224,65,243,65,243,71,246,80,253,87,256,88,266,87,273,81,275,76,275,68,272,62,263,53,239,37,230,28,223,14,222,3,295,3,295,20,249,20,248,21,256,30,280,46,289,55,294,66,294,81,290,91,282,99,271,104,254,105]],[[114,105,100,100,93,94,88,86,85,71,103,71,105,80,111,87,116,89,123,89,128,87,133,82,134,71,128,64,122,62,113,62,113,49,122,49,129,47,135,41,136,38,135,26,131,21,126,18,115,17,110,19,105,24,102,30,101,37,83,37,83,28,89,14,98,6,113,1,126,1,137,4,144,8,154,20,156,26,155,43,153,47,147,53,139,57,145,60,149,64,152,70,153,81,149,91,145,96,138,101,125,105]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "14-23":[379,105,[[[168,50,168,33,210,33,210,50]],[[126,103,82,44,82,26,124,26,125,25,125,3,143,3,143,25,144,26,157,26,157,42,144,42,143,43,143,103],[124,78,125,77,125,43,124,42,99,42,98,43]],[[40,103,37,94,31,88,23,84,11,83,11,69,35,69,36,68,36,3,55,3,55,103]],[[333,105,319,100,312,94,307,86,304,71,322,71,324,80,330,87,335,89,342,89,347,87,352,82,353,71,347,64,341,62,332,62,332,49,341,49,348,47,354,41,355,38,354,26,350,21,345,18,334,17,329,19,324,24,321,30,320,37,302,37,302,28,308,14,317,6,332,1,345,1,356,4,363,8,373,20,375,26,374,43,372,47,366,53,358,57,364,60,368,64,371,70,372,81,368,91,364,96,357,101,344,105]],[[242,101,231,91,225,77,224,65,243,65,243,71,246,80,253,87,256,88,266,87,273,81,275,76,275,68,272,62,263,53,239,37,230,28,223,14,222,3,295,3,295,20,249,20,248,21,256,30,280,46,289,55,294,66,294,81,290,91,282,99,271,104,254,105]]]],
  "10-15":[379,106,[[[168,51,168,34,210,34,210,51]],[[315,104,305,49,323,49,327,54,331,56,342,57,347,55,354,48,356,42,356,34,353,26,348,21,342,18,334,18,329,20,322,28,321,33,302,33,303,23,311,11,323,4,332,2,345,2,355,5,367,14,374,26,375,46,371,57,364,65,350,71,339,71,329,67,326,64,324,65,329,88,370,88,370,104]],[[259,104,256,95,250,89,242,85,230,84,230,70,254,70,255,69,255,4,274,4,274,104]],[[40,104,37,95,31,89,23,85,11,84,11,70,35,70,36,69,36,4,55,4,55,104]],[[114,106,100,101,90,90,84,72,83,44,85,31,92,15,100,7,106,4,114,2,125,2,139,7,147,15,151,22,156,43,156,65,151,86,147,93,139,101,130,105],[116,90,123,90,132,83,135,75,137,60,135,33,131,24,123,18,116,18,112,20,108,24,103,38,103,51,102,52,103,71,107,83]]]],
  "01-09":[379,105,[[[168,50,168,33,210,33,210,50]],[[120,103,117,94,111,88,103,84,91,83,91,69,115,69,116,68,116,3,135,3,135,103]],[[331,105,318,100,307,89,302,74,303,58,307,49,314,42,328,36,338,36,345,38,350,41,355,47,356,42,353,29,350,23,344,17,340,15,333,15,329,17,325,21,322,28,304,28,304,25,310,12,318,5,330,1,342,1,352,4,358,8,366,17,371,27,374,38,375,63,372,79,368,88,362,96,357,100,348,104],[334,89,341,89,347,86,352,80,354,74,354,64,351,57,346,52,341,50,331,51,326,55,322,63,321,70,323,79,330,87]],[[253,105,239,100,229,89,223,71,222,43,224,30,231,14,239,6,245,3,253,1,264,1,278,6,286,14,290,21,295,42,295,64,290,85,286,92,278,100,269,104],[255,89,262,89,271,82,274,74,276,59,274,32,270,23,262,17,255,17,251,19,247,23,242,37,242,50,241,51,242,70,246,82]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "01-16":[379,105,[[[168,50,168,33,210,33,210,50]],[[259,103,256,94,250,88,242,84,230,83,230,69,254,69,255,68,255,3,274,3,274,103]],[[120,103,117,94,111,88,103,84,91,83,91,69,115,69,116,68,116,3,135,3,135,103]],[[335,105,322,100,315,94,310,87,305,76,303,67,302,43,307,22,311,15,319,7,329,2,346,1,358,5,369,15,373,23,375,31,374,47,370,56,362,64,349,69,339,69,332,67,327,64,322,58,321,64,323,74,328,84,333,89,338,91,344,91,348,89,352,85,355,78,373,78,373,81,367,94,359,101,347,105],[336,55,346,54,352,49,355,43,356,37,355,29,353,25,346,18,343,17,336,17,330,20,325,26,323,31,323,41,326,48,331,53]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "03-07":[379,105,[[[168,50,168,33,210,33,210,50]],[[305,103,305,85,351,85,352,84,342,71,330,49,323,30,320,17,319,3,339,3,342,27,350,53,360,72,372,85,372,103]],[[253,105,239,100,229,89,223,71,222,43,224,30,231,14,239,6,245,3,253,1,264,1,278,6,286,14,290,21,295,42,295,64,290,85,286,92,278,100,269,104],[255,89,262,89,271,82,274,74,276,59,274,32,270,23,262,17,255,17,251,19,247,23,242,37,242,50,241,51,242,70,246,82]],[[114,105,100,100,93,94,88,86,85,71,103,71,105,80,111,87,116,89,123,89,128,87,133,82,134,71,128,64,122,62,113,62,113,49,122,49,129,47,135,41,136,38,135,26,131,21,126,18,115,17,110,19,105,24,102,30,101,37,83,37,83,28,89,14,98,6,113,1,126,1,137,4,144,8,154,20,156,26,155,43,153,47,147,53,139,57,145,60,149,64,152,70,153,81,149,91,145,96,138,101,125,105]],[[34,105,20,100,10,89,4,71,3,43,5,30,12,14,20,6,26,3,34,1,45,1,59,6,67,14,71,21,76,42,76,64,71,85,67,92,59,100,50,104],[36,89,43,89,52,82,55,74,57,59,55,32,51,23,43,17,36,17,32,19,28,23,23,37,23,50,22,51,23,70,27,82]]]],
  "東ゲート":[504,122,[[[261,68,261,51,262,52,367,52,368,51,368,68,365,67,264,67]],[[412,114,412,7,411,6,428,6,427,8,427,61,428,62,453,50,476,36,484,50,450,68,429,76,427,78,427,112,428,113,427,114]],[[241,92,238,91,172,91,171,93,179,110,165,114,163,113,161,104,154,89,143,73,131,62,143,52,154,63,164,78,194,78,195,74,192,56,184,40,178,33,168,25,152,18,161,5,178,13,186,19,197,31,206,50,209,63,210,77,211,78,239,78,241,77]],[[223,116,215,112,219,107,226,93,234,97,230,106]],[[6,107,6,94,54,95,56,93,55,87,17,87,17,75,18,74,17,39,18,40,43,40,44,39,38,33,29,27,15,20,4,17,10,4,38,18,50,28,55,34,56,33,55,2,69,2,68,8,68,33,69,34,80,23,90,16,114,5,117,6,123,17,106,22,94,28,80,39,81,40,107,40,108,39,109,40,108,41,108,86,109,87,69,87,68,94,69,95,119,94,119,107,116,106,69,106,68,107,69,117,55,117,56,108,55,106,9,106],[68,57,70,59,94,59,96,57,96,51,95,50,69,50],[30,58,31,59,54,59,56,57,56,51,55,50,31,50],[68,76,69,77,95,77,96,69,95,68,69,68],[30,76,31,77,55,77,56,69,55,68,31,68]],[[231,118,235,113,241,100,250,103,240,121,237,121]]]],
  "East Gate":[670,107,[[[623,78,615,76,607,72,598,63,592,50,591,34,596,18,606,7,617,2,635,1,646,4,651,7,658,14,663,25,646,25,640,18,636,16,625,15,619,17,613,23,611,28,611,34,612,35,664,35,664,48,658,63,651,71,639,77],[611,52,613,56,619,62,624,64,632,64,637,62,642,57,645,48,644,47,612,47]],[[469,72,462,64,460,55,480,55,481,60,485,64,490,66,497,66,503,64,506,61,507,52,504,49,499,47,476,44,463,38,458,29,458,16,461,10,466,5,477,1,493,2,503,6,507,10,509,3,529,3,527,8,527,59,525,67,522,71,514,76,506,78,484,78,474,75],[507,38,506,23,499,15,484,14,478,19,477,26,481,32,487,35,498,36,506,39]],[[109,72,102,64,100,55,120,55,121,60,125,64,130,66,137,66,143,64,146,61,147,52,144,49,139,47,116,44,103,38,98,29,98,16,101,10,106,5,117,1,133,2,143,6,147,10,149,3,169,3,167,8,167,59,165,67,162,71,154,76,146,78,124,78,114,75],[147,38,146,23,139,15,124,14,118,19,117,26,121,32,127,35,138,36,146,39]],[[197,77,191,74,185,68,183,64,182,51,187,43,194,39,224,31,228,27,229,23,228,20,222,15,210,14,205,16,199,22,199,26,180,26,181,19,184,13,193,5,207,1,222,1,236,5,245,13,247,17,248,31,246,36,238,43,230,46,210,50,204,53,201,59,202,62,208,66,218,66,223,64,227,60,228,56,246,56,243,67,236,74,226,78,206,79]],[[549,99,549,78,537,77,537,64,549,63,549,16,550,12,554,6,560,3,565,2,584,3,584,17,574,17,569,21,569,63,570,64,584,64,584,77,570,77,569,78,569,99]],[[266,99,266,78,254,77,254,64,266,63,266,16,267,12,271,6,277,3,282,2,301,3,301,17,291,17,286,21,286,63,287,64,301,64,301,77,287,77,286,78,286,99]],[[10,105,10,3,87,3,87,21,33,21,32,22,32,46,33,47,81,47,81,64,33,64,32,65,32,86,33,87,86,87,86,105]],[[368,97,358,86,353,76,350,65,349,54,350,42,354,29,360,19,372,8,380,4,392,1,405,1,415,4,427,14,429,13,431,3,444,3,444,58,402,58,402,42,423,42,424,41,424,36,421,29,412,21,405,19,394,19,383,24,376,32,371,47,371,60,374,72,378,79,386,86,394,89,404,89,412,86,419,79,422,72,442,72,441,80,436,90,427,99,422,102,406,107,392,107,383,105]]]],
  "電力館 可能性のタマゴたち":[1554,123,[[[1360,47,1355,36,1355,26,1357,21,1363,15,1374,11,1396,10,1417,13,1417,27,1396,23,1377,24,1373,26,1369,31,1369,37,1375,47,1366,51,1363,51]],[[614,59,614,12,618,7,624,5,650,5,658,7,664,15,666,29,654,33,653,21,650,17,632,16,626,20,626,32,628,34,635,35,649,40,665,48,655,58,638,48,627,45,626,46,627,59]],[[17,62,18,58,17,15,30,15,31,22,54,22,55,10,59,5,63,4,106,4,115,7,118,11,120,26,112,28,107,31,107,62],[67,21,68,22,106,22,107,18,105,15,98,13,73,13,67,16],[67,38,68,39,93,39,94,32,93,31,68,31],[30,38,31,39,54,39,55,32,54,31,31,31],[67,52,68,53,93,53,94,48,93,47,68,47],[30,52,31,53,54,53,55,48,54,47,31,47]],[[74,74,74,67,99,67,99,74]],[[26,74,26,67,49,67,49,74]],[[558,77,558,4,557,3,558,2,570,2,571,3,570,5,570,28,571,29,591,29,592,28,592,17,590,15,581,16,583,4,595,4,601,6,604,10,604,76,605,77],[570,47,571,48,591,48,592,40,591,39,571,39],[570,66,571,67,591,67,592,59,591,58,571,58]],[[1364,74,1365,61,1370,63,1385,65,1413,64,1413,78,1384,78]],[[74,86,74,79,99,79,99,86]],[[26,86,26,79,49,79,49,86]],[[440,87,441,84,440,25,454,25,455,36,492,36,494,35,494,85,495,87],[455,76,480,76,482,74,482,48,481,47,454,47,453,48,453,74]],[[680,94,679,78,675,62,684,59,687,69,689,93]],[[1062,104,1062,89,1064,90,1142,90,1143,89,1131,71,1111,51,1088,72,1084,71,1075,64,1086,55,1103,37,1116,21,1124,8,1136,18,1136,20,1121,38,1121,40,1133,51,1147,67,1166,96,1158,105,1157,104]],[[854,107,835,101,826,95,817,85,811,74,808,64,807,54,808,43,814,28,820,22,827,19,836,19,843,22,853,34,860,49,865,65,870,93,874,94,884,90,892,83,897,75,899,67,898,51,892,39,885,32,870,25,857,23,864,9,879,12,890,17,896,21,905,31,910,40,913,50,914,60,913,71,908,85,904,91,894,100,886,104,875,107],[854,94,855,93,854,81,847,55,839,39,835,35,830,34,823,41,821,48,821,58,823,67,828,77,836,86,843,91]],[[427,114,427,101,511,101,512,100,512,17,510,15,488,16,492,3,515,3,523,6,525,10,525,100,526,101,540,101,540,113,539,114,537,113,431,113]],[[1441,98,1441,84,1465,82,1458,62,1449,43,1463,38,1469,44,1475,47,1489,51,1502,52,1515,49,1521,42,1521,36,1519,32,1512,26,1504,23,1482,22,1463,26,1459,28,1460,13,1478,9,1503,9,1522,15,1532,24,1536,32,1536,45,1533,52,1527,58,1515,63,1493,64,1477,60,1471,56,1470,57,1480,83,1495,83,1532,87,1531,101,1517,98,1484,96,1483,99,1487,115,1472,117,1470,102,1467,96,1449,96]],[[1339,117,1338,101,1336,95,1314,96,1314,82,1333,82,1334,81,1325,45,1317,24,1312,15,1313,13,1326,8,1329,13,1339,42,1348,81,1352,83,1360,83,1373,86,1373,98,1372,99,1359,96,1351,97,1354,115]],[[1274,117,1265,115,1272,103,1271,101,1193,101,1192,102,1192,86,1193,87,1262,87,1263,86,1263,31,1262,30,1190,31,1190,16,1262,16,1263,9,1279,9,1278,10,1278,95,1284,99]],[[8,100,8,74,7,73,19,73,19,90,20,91,54,91,55,90,55,66,68,66,67,71,67,90,68,91,104,91,105,90,105,73,117,73,116,77,117,100,68,100,67,101,68,106,109,106,109,117,107,116,18,116,15,117,15,106,54,106,55,101,54,100]],[[1026,103,1017,101,983,101,982,103,988,114,973,118,970,109,960,91,954,83,935,65,946,55,962,70,976,89,1014,89,1015,88,1011,77,1001,59,999,59,988,68,976,75,966,65,979,57,992,46,974,30,963,23,947,16,957,4,970,10,988,22,999,32,1009,44,1023,69,1033,94,1033,96]],[[613,118,615,70,617,68,624,66,650,66,658,68,662,72,664,79,665,88,653,92,652,81,646,77,630,77,626,80,627,90,648,97,664,105,655,116,649,111,635,104,627,102,626,103,627,118]],[[280,118,276,111,264,99,256,94,260,80,264,83,265,82,265,19,263,17,257,17,260,4,284,10,297,15,299,13,301,6,312,11,302,32,297,39,288,35,293,25,278,20,277,21,277,41,278,42,304,42,306,41,306,85,293,84,291,86,292,95,281,95,280,84,268,84,267,85,287,106,294,97,304,88,309,97,310,96,310,82,315,81,315,2,327,2,328,8,354,8,355,2,368,2,367,6,367,42,368,44,328,44,327,53,328,54,363,54,363,81,371,82,371,108,370,107,346,107,345,108,346,118,332,118,333,116,332,107,310,107,309,100,297,111,292,118],[327,32,328,33,354,33,355,32,355,20,354,19,328,19,327,20],[277,58,278,59,293,59,294,52,293,51,278,51],[277,74,278,75,293,75,294,69,293,68,278,68],[327,75,328,76,350,76,351,65,350,64,328,64],[322,95,323,96,358,96,359,87,358,86,323,86]],[[137,94,137,80,150,80,151,81,173,81,174,80,174,73,171,59,161,39,145,24,131,17,141,5,146,7,160,17,175,34,183,51,187,68,188,79,190,81,222,81,223,80,223,52,220,26,218,22,214,19,190,21,193,7,218,6,223,7,229,11,232,17,235,35,237,94,236,93,190,93,189,94,190,118,175,118,176,96,174,93]],[[691,119,692,116,692,6,691,2,705,2,705,92,706,93,710,83,711,76,716,78,718,77,712,66,722,60,722,46,727,47,746,47,747,46,747,20,746,19,712,19,712,6,716,7,787,7,791,6,791,19,760,19,759,20,759,46,760,47,786,46,786,58,785,59,784,58,760,58,759,59,759,80,760,81,788,80,788,93,761,92,759,94,760,119,746,119,747,94,745,92,737,92,735,95,738,108,725,110,723,91,721,84,719,83,714,97,707,94,705,95,705,119],[733,81,746,81,747,80,747,59,746,58,724,58,723,59]],[[551,95,552,82,598,87,601,81,603,81,612,87,597,112,587,108,593,98,592,97,575,96,574,98,584,117,571,120,567,108,561,96]],[[1281,119,1287,111,1291,101,1300,104,1295,115,1290,122,1287,122]]]],
  "Electric Power Pavilion -Eggs of Possibilities":[3064,131,[[[1629,76,1629,59,1671,59,1671,76]],[[2875,102,2875,29,2895,29,2895,102]],[[2787,102,2787,29,2807,29,2807,102]],[[2713,102,2713,29,2733,29,2733,102]],[[2588,102,2588,29,2608,29,2608,102]],[[1379,102,1379,29,1399,29,1399,102]],[[1305,102,1305,29,1325,29,1325,102]],[[1223,102,1248,29,1270,29,1295,102,1276,102,1260,53,1258,54,1244,101,1243,102]],[[748,102,771,29,792,29,802,71,805,78,808,71,818,30,819,29,839,29,862,102,842,102,828,52,826,56,815,102,796,102,795,101,783,52,779,62,769,102]],[[411,102,411,29,431,29,431,102]],[[2940,104,2932,102,2924,98,2915,89,2909,76,2908,60,2913,44,2923,33,2934,28,2952,27,2963,30,2968,33,2975,40,2980,51,2963,51,2957,44,2953,42,2942,41,2936,43,2930,49,2928,54,2928,60,2929,61,2981,61,2981,74,2975,89,2968,97,2956,103],[2928,78,2930,82,2936,88,2941,90,2949,90,2954,88,2959,83,2962,74,2961,73,2929,73]],[[2370,103,2356,96,2349,88,2346,82,2343,66,2346,49,2351,40,2357,34,2364,30,2375,27,2388,27,2399,30,2412,40,2417,49,2419,56,2419,75,2417,82,2411,92,2401,100,2388,104],[2377,90,2385,90,2392,87,2397,81,2400,72,2400,59,2398,52,2392,44,2386,41,2377,41,2371,44,2367,48,2363,59,2364,77,2367,83,2371,87]],[[2098,103,2084,96,2077,88,2074,82,2071,66,2074,49,2079,40,2085,34,2092,30,2103,27,2116,27,2127,30,2140,40,2145,49,2147,56,2147,75,2145,82,2139,92,2129,100,2116,104],[2105,90,2113,90,2120,87,2125,81,2128,72,2128,59,2126,52,2120,44,2114,41,2105,41,2099,44,2095,48,2091,59,2092,77,2095,83,2099,87]],[[1939,102,1921,102,1920,93,1915,99,1910,102,1903,104,1893,104,1882,100,1872,90,1868,81,1866,67,1868,53,1874,41,1881,35,1892,31,1903,31,1910,33,1915,36,1920,42,1921,41,1920,24,1915,17,1908,14,1896,15,1890,20,1888,24,1869,24,1872,14,1880,6,1895,1,1910,1,1919,3,1927,7,1935,15,1939,26],[1899,90,1907,90,1912,88,1917,83,1921,72,1921,62,1917,52,1913,48,1907,45,1899,45,1895,47,1889,53,1886,62,1887,78,1889,82,1895,88]],[[1851,102,1833,102,1832,93,1827,99,1822,102,1815,104,1805,104,1794,100,1784,90,1780,81,1778,67,1780,53,1786,41,1793,35,1804,31,1815,31,1822,33,1827,36,1832,42,1833,41,1832,24,1827,17,1820,14,1808,15,1802,20,1800,24,1781,24,1784,14,1792,6,1807,1,1822,1,1831,3,1839,7,1847,15,1851,26],[1811,90,1819,90,1824,88,1829,83,1833,72,1833,62,1829,52,1825,48,1819,45,1811,45,1807,47,1801,53,1798,62,1799,78,1801,82,1807,88]],[[1563,100,1552,104,1541,104,1531,100,1523,92,1522,102,1504,102,1504,29,1523,29,1524,78,1527,84,1535,89,1546,88,1551,83,1553,78,1553,29,1573,29,1572,85,1569,94]],[[1440,103,1426,96,1419,88,1416,82,1413,66,1416,49,1421,40,1427,34,1434,30,1445,27,1458,27,1469,30,1482,40,1487,49,1489,56,1489,75,1487,82,1481,92,1471,100,1458,104],[1447,90,1455,90,1462,87,1467,81,1470,72,1470,59,1468,52,1462,44,1456,41,1447,41,1441,44,1437,48,1433,59,1434,77,1437,83,1441,87]],[[1155,98,1148,90,1146,81,1166,81,1167,86,1171,90,1176,92,1183,92,1189,90,1192,87,1193,78,1190,75,1185,73,1162,70,1149,64,1144,55,1144,42,1147,36,1152,31,1163,27,1179,28,1189,32,1193,36,1195,29,1215,29,1213,34,1213,85,1211,93,1208,97,1200,102,1192,104,1170,104,1160,101],[1193,64,1192,49,1185,41,1170,40,1164,45,1163,52,1167,58,1173,61,1184,62,1192,65]],[[1001,104,993,104,987,102,981,98,974,89,973,90,973,102,955,102,955,29,974,29,975,72,978,78,983,83,990,86,1001,85,1002,86,1002,103]],[[900,104,892,102,884,98,875,89,869,76,868,60,873,44,883,33,894,28,912,27,923,30,928,33,935,40,940,51,923,51,917,44,913,42,902,41,896,43,890,49,888,54,888,60,889,61,941,61,941,74,935,89,928,97,916,103],[888,78,890,82,896,88,901,90,909,90,914,88,919,83,922,74,921,73,889,73]],[[691,103,677,96,670,88,667,82,664,66,667,49,672,40,678,34,685,30,696,27,709,27,720,30,733,40,738,49,740,56,740,75,738,82,732,92,722,100,709,104],[698,90,706,90,713,87,718,81,721,72,721,59,719,52,713,44,707,41,698,41,692,44,688,48,684,59,685,77,688,83,692,87]],[[477,104,464,100,458,96,450,86,446,74,445,65,446,55,453,40,462,32,477,27,489,27,500,30,505,33,513,41,516,47,518,56,499,56,497,49,490,42,487,41,476,42,469,48,465,59,465,71,468,81,472,86,479,90,487,90,492,88,496,84,498,77,517,77,517,82,513,91,506,98,494,103]],[[401,104,393,104,387,102,381,98,374,89,373,90,373,102,355,102,355,29,374,29,375,72,378,78,383,83,390,86,401,85,402,86,402,103]],[[250,104,237,100,231,96,223,86,219,74,218,65,219,55,226,40,235,32,250,27,262,27,273,30,278,33,286,41,289,47,291,56,272,56,270,49,263,42,260,41,249,42,242,48,238,59,238,71,241,81,245,86,252,90,260,90,265,88,269,84,271,77,290,77,290,82,286,91,279,98,267,103]],[[166,104,158,102,150,98,141,89,135,76,134,60,139,44,149,33,160,28,178,27,189,30,194,33,201,40,206,51,189,51,183,44,179,42,168,41,162,43,156,49,154,54,154,60,155,61,207,61,207,74,201,89,194,97,182,103],[154,78,156,82,162,88,167,90,175,90,180,88,185,83,188,74,187,73,155,73]],[[3008,103,3002,100,2996,94,2994,90,2993,77,2998,69,3005,65,3035,57,3039,53,3040,49,3039,46,3033,41,3021,40,3016,42,3010,48,3010,52,2991,52,2992,45,2995,39,3004,31,3018,27,3033,27,3047,31,3056,39,3058,43,3059,57,3057,62,3049,69,3041,72,3021,76,3015,79,3012,85,3013,88,3019,92,3029,92,3034,90,3038,86,3039,82,3057,82,3054,93,3047,100,3037,104,3017,105]],[[2524,103,2518,100,2512,94,2510,90,2509,77,2514,69,2521,65,2551,57,2555,53,2556,49,2555,46,2549,41,2537,40,2532,42,2526,48,2526,52,2507,52,2508,45,2511,39,2520,31,2534,27,2549,27,2563,31,2572,39,2574,43,2575,57,2573,62,2565,69,2557,72,2537,76,2531,79,2528,85,2529,88,2535,92,2545,92,2550,90,2554,86,2555,82,2573,82,2570,93,2563,100,2553,104,2533,105]],[[2447,103,2441,100,2435,94,2433,90,2432,77,2437,69,2444,65,2474,57,2478,53,2479,49,2478,46,2472,41,2460,40,2455,42,2449,48,2449,52,2430,52,2431,45,2434,39,2443,31,2457,27,2472,27,2486,31,2495,39,2497,43,2498,57,2496,62,2488,69,2480,72,2460,76,2454,79,2451,85,2452,88,2458,92,2468,92,2473,90,2477,86,2478,82,2496,82,2493,93,2486,100,2476,104,2456,105]],[[1970,103,1964,100,1958,94,1956,90,1955,77,1960,69,1967,65,1997,57,2001,53,2002,49,2001,46,1995,41,1983,40,1978,42,1972,48,1972,52,1953,52,1954,45,1957,39,1966,31,1980,27,1995,27,2009,31,2018,39,2020,43,2021,57,2019,62,2011,69,2003,72,1983,76,1977,79,1974,85,1975,88,1981,92,1991,92,1996,90,2000,86,2001,82,2019,82,2016,93,2009,100,1999,104,1979,105]],[[2829,125,2829,104,2817,103,2817,90,2829,89,2829,42,2830,38,2834,32,2840,29,2845,28,2864,29,2864,43,2854,43,2849,47,2849,89,2850,90,2864,90,2864,103,2850,103,2849,104,2849,125]],[[309,125,309,104,297,103,297,90,309,89,309,42,310,38,314,32,320,29,325,28,344,29,344,43,334,43,329,47,329,89,330,90,344,90,344,103,330,103,329,104,329,125]],[[2875,131,2875,115,2895,115,2895,131]],[[2787,131,2787,115,2807,115,2807,131]],[[2750,131,2750,29,2770,29,2770,131]],[[2713,131,2713,115,2733,115,2733,131]],[[2625,131,2625,29,2643,29,2644,38,2649,32,2657,28,2673,27,2682,30,2691,38,2696,47,2698,54,2699,71,2697,81,2693,90,2685,99,2673,104,2663,104,2656,102,2645,94,2644,95,2644,131],[2658,90,2665,90,2670,88,2675,83,2679,73,2678,54,2675,48,2670,43,2665,41,2658,41,2653,43,2646,51,2644,57,2644,74,2646,80,2653,88]],[[2588,131,2588,115,2608,115,2608,131]],[[2313,129,2305,131,2252,131,2252,29,2274,29,2274,65,2275,66,2310,67,2322,73,2329,81,2333,94,2332,108,2327,119,2322,124],[2274,113,2275,114,2298,114,2306,111,2312,103,2312,94,2310,90,2306,86,2298,83,2275,83,2274,84]],[[2201,130,2185,131,2174,127,2167,117,2166,104,2154,103,2154,90,2166,89,2166,29,2186,29,2186,89,2187,90,2200,90,2200,103,2187,103,2186,112,2191,117,2201,117]],[[1690,131,1690,29,1767,29,1767,47,1713,47,1712,48,1712,72,1713,73,1761,73,1761,90,1713,90,1712,91,1712,112,1713,113,1766,113,1766,131]],[[1379,131,1379,115,1399,115,1399,131]],[[1342,131,1342,29,1362,29,1362,131]],[[1305,131,1305,115,1325,115,1325,131]],[[1114,129,1106,131,1053,131,1053,29,1075,29,1075,65,1076,66,1111,67,1123,73,1130,81,1134,94,1133,108,1128,119,1123,124],[1075,113,1076,114,1099,114,1107,111,1113,103,1113,94,1111,90,1107,86,1099,83,1076,83,1075,84]],[[634,129,626,131,573,131,573,29,595,29,595,65,596,66,631,67,643,73,650,81,654,94,653,108,648,119,643,124],[595,113,596,114,619,114,627,111,633,103,633,94,631,90,627,86,619,83,596,83,595,84]],[[411,131,411,115,431,115,431,131]],[[101,131,101,29,121,29,121,131]],[[10,131,10,29,87,29,87,47,33,47,32,48,32,72,33,73,81,73,81,90,33,90,32,91,32,112,33,113,86,113,86,131]]]],
  "EXPO ホール「シャインハット」":[1938,120,[[[1853,68,1840,68,1839,67,1839,15,1838,14,1817,14,1817,1,1853,1]],[[561,69,561,52,562,53,667,53,668,52,668,69,665,68,564,68]],[[509,68,518,41,526,24,532,16,545,24,538,34,531,48,523,72]],[[465,69,453,72,452,71,451,62,445,45,440,35,432,24,444,16,446,16,450,22,459,40,467,67]],[[952,82,946,73,945,69,965,60,976,52,978,52,985,65,972,73]],[[1589,84,1580,81,1585,72,1592,51,1605,56,1594,83]],[[1665,84,1650,87,1648,71,1638,48,1631,39,1620,29,1611,23,1599,18,1608,6,1629,18,1639,27,1647,37,1657,56]],[[1046,79,1034,89,1030,78,1021,63,1012,52,999,41,975,30,959,26,947,25,951,9,984,17,1000,24,1014,33,1023,41,1033,53,1039,62,1045,74]],[[1619,90,1607,86,1614,72,1618,58,1621,58,1631,61,1631,64,1626,78]],[[1423,81,1410,92,1402,74,1396,65,1376,45,1355,34,1338,29,1323,27,1327,12,1328,11,1335,12,1362,20,1386,33,1396,41,1407,53,1418,70]],[[1155,84,1144,81,1109,76,1107,79,1105,95,1091,93,1095,74,1090,72,1073,70,1075,57,1092,61,1096,61,1098,59,1107,4,1121,6,1110,63,1116,65,1144,69,1145,68,1139,59,1130,50,1125,47,1136,38,1150,52,1163,76]],[[1333,105,1324,94,1340,83,1355,69,1365,82,1346,98,1337,104]],[[1507,104,1512,75,1519,52,1529,30,1539,15,1542,13,1554,24,1539,45,1531,63,1524,88,1522,106,1521,107]],[[1485,104,1470,107,1469,106,1467,83,1461,60,1453,42,1439,23,1451,13,1454,14,1462,25,1473,47,1480,70]],[[723,110,707,111,708,110,708,82,706,61,703,48,694,30,683,19,695,7,702,14,709,24,718,45,722,70]],[[255,109,246,111,197,111,198,106,198,16,197,11,215,11,214,12,214,48,215,49,251,50,263,56,269,63,273,75,272,91,266,102],[214,97,215,98,237,98,246,97,250,95,256,87,257,80,254,70,245,63,215,62,214,63]],[[93,111,124,68,126,63,88,11,110,11,136,52,149,34,163,11,185,11,175,23,147,63,148,67,180,111,159,111,152,98,137,76,135,77,119,101,114,111]],[[962,112,956,104,955,100,970,94,987,83,994,97,978,106]],[[757,112,741,112,740,15,747,7,768,16,779,24,789,35,799,53,787,64,782,51,773,39,758,28,755,29,756,109]],[[78,112,74,111,9,111,10,106,10,16,9,11,75,11,80,10,80,25,79,26,76,25,27,25,26,26,26,55,27,56,73,55,73,70,27,70,26,71,26,96,27,97,75,97,78,96]],[[323,113,314,111,304,106,292,94,287,84,284,72,284,50,291,30,300,19,318,10,337,9,353,14,366,25,374,40,377,55,377,67,373,85,363,101,355,107,343,112],[325,99,336,99,347,94,355,85,360,70,360,53,355,37,347,28,335,23,325,23,315,27,305,38,300,56,301,73,306,86,315,95]],[[1720,115,1720,8,1719,7,1736,7,1735,9,1735,62,1736,63,1761,51,1784,37,1792,51,1758,69,1737,77,1735,79,1735,113,1736,114,1735,115]],[[1278,115,1274,109,1262,97,1236,78,1210,65,1189,58,1193,53,1196,46,1199,45,1217,52,1241,65,1242,64,1242,8,1241,7,1258,7,1257,12,1257,74,1272,86,1291,105]],[[480,115,481,112,481,96,480,95,440,95,437,96,437,81,438,82,480,82,481,81,481,10,480,6,496,6,496,81,497,82,539,82,540,81,541,82,541,96,538,95,497,95,496,96,496,115]],[[924,120,888,120,888,53,901,53,902,54,902,106,903,107,924,107]]]],
  "EXPO Hall \"Shining Hat\"":[1666,133,[[[1116,102,1116,29,1136,29,1136,102]],[[994,102,994,29,1014,29,1014,102]],[[1481,98,1474,90,1472,81,1492,81,1493,86,1497,90,1502,92,1509,92,1515,90,1518,87,1519,78,1516,75,1511,73,1488,70,1475,64,1470,55,1470,42,1473,36,1478,31,1489,27,1505,28,1515,32,1519,36,1521,29,1541,29,1539,34,1539,85,1537,93,1534,97,1526,102,1518,104,1496,104,1486,101],[1519,64,1518,49,1511,41,1496,40,1490,45,1489,52,1493,58,1499,61,1510,62,1518,65]],[[1308,102,1290,102,1289,93,1284,99,1279,102,1272,104,1262,104,1251,100,1241,90,1237,81,1235,67,1237,53,1243,41,1250,35,1261,31,1272,31,1279,33,1284,36,1289,42,1290,41,1289,24,1284,17,1277,14,1265,15,1259,20,1257,24,1238,24,1241,14,1249,6,1264,1,1279,1,1288,3,1296,7,1304,15,1308,26],[1268,90,1276,90,1281,88,1286,83,1290,72,1290,62,1286,52,1282,48,1276,45,1268,45,1264,47,1258,53,1255,62,1256,78,1258,82,1264,88]],[[1212,100,1201,104,1190,104,1180,100,1172,92,1171,102,1153,102,1153,29,1172,29,1173,78,1176,84,1184,89,1195,88,1200,83,1202,78,1202,29,1222,29,1221,85,1218,94]],[[1090,100,1079,104,1068,104,1058,100,1050,92,1049,102,1031,102,1031,29,1050,29,1051,78,1054,84,1062,89,1073,88,1078,83,1080,78,1080,29,1100,29,1099,85,1096,94]],[[560,98,553,90,551,81,571,81,572,86,576,90,581,92,588,92,594,90,597,87,598,78,595,75,590,73,567,70,554,64,549,55,549,42,552,36,557,31,568,27,584,28,594,32,598,36,600,29,620,29,618,34,618,85,616,93,613,97,605,102,597,104,575,104,565,101],[598,64,597,49,590,41,575,40,569,45,568,52,572,58,578,61,589,62,597,65]],[[1561,125,1561,104,1549,103,1549,90,1561,89,1561,42,1562,38,1566,32,1572,29,1577,28,1596,29,1596,43,1586,43,1581,47,1581,89,1582,90,1596,90,1596,103,1582,103,1581,104,1581,125]],[[1638,131,1638,86,1652,86,1652,131]],[[1611,131,1611,86,1626,86,1626,131]],[[1368,131,1368,29,1390,29,1390,72,1391,73,1431,73,1432,72,1432,29,1454,29,1454,131,1432,131,1432,92,1431,91,1391,91,1390,92,1390,131]],[[1116,131,1116,115,1136,115,1136,131]],[[994,131,994,115,1014,115,1014,131]],[[909,131,909,29,928,29,929,78,932,84,940,89,951,88,956,83,958,78,958,29,978,29,978,77,974,94,968,100,962,103,947,104,937,100,929,92,928,93,928,131]],[[780,131,780,86,794,86,794,131]],[[753,131,753,86,768,86,768,131]],[[672,131,672,29,692,29,692,131]],[[635,131,635,29,655,29,655,131]],[[447,131,447,29,469,29,469,72,470,73,510,73,511,72,511,29,533,29,533,131,511,131,511,92,510,91,470,91,469,92,469,131]],[[260,129,252,131,199,131,199,29,221,29,221,65,222,66,257,67,269,73,276,81,280,94,279,108,274,119,269,124],[221,113,222,114,245,114,253,111,259,103,259,94,257,90,253,86,245,83,222,83,221,84]],[[95,131,128,82,93,29,117,29,140,64,163,29,189,29,153,82,186,131,162,131,141,99,136,105,121,131]],[[10,131,10,29,87,29,87,47,33,47,32,48,32,72,33,73,81,73,81,90,33,90,32,91,32,112,33,113,86,113,86,131]],[[841,132,827,126,819,118,815,108,816,93,821,85,831,78,861,70,870,66,876,59,876,53,870,46,862,43,850,43,843,45,835,52,832,62,811,62,812,53,818,41,823,36,834,30,847,27,863,27,873,29,884,34,893,43,897,54,896,68,893,74,883,83,873,87,850,92,840,96,836,101,836,107,844,115,857,116,866,113,870,109,873,100,893,100,892,112,888,119,881,126,873,130,860,133]],[[324,131,309,123,299,112,294,102,291,91,290,80,292,64,295,55,301,45,313,34,321,30,333,27,354,28,371,36,381,46,384,51,390,68,391,81,389,96,382,112,372,123,360,130,348,133,333,133],[335,115,346,115,357,110,364,102,369,86,369,73,367,64,364,58,357,50,346,45,335,45,324,50,317,58,312,73,313,92,317,102,324,110]]]],
  "静":[126,119,[[[11,62,11,4,10,2,11,1,23,1,23,22,24,23,43,23,44,22,44,14,42,12,34,13,36,2,48,2,53,4,55,8,55,60,56,62],[23,37,24,38,43,38,44,33,43,32,24,32],[23,52,24,53,43,53,44,48,42,46,24,46]],[[7,109,7,99,11,100,27,100,28,99,27,93,10,93,10,84,27,84,28,79,27,78,5,78,5,68,59,68,59,78,41,78,40,79,41,84,55,84,56,90,63,83,66,85,67,84,67,76,79,76,80,75,79,65,62,65,61,66,61,54,79,54,80,53,79,42,64,42,64,31,79,31,80,30,80,16,78,14,65,15,69,2,83,2,90,5,92,10,92,30,93,31,102,31,103,26,116,26,115,53,122,54,122,65,115,66,116,87,101,87,100,88,111,104,107,109,86,109,85,110,89,117,77,119,70,106,56,92,40,94,41,100,58,99,58,109,41,109,40,118,28,118,27,109],[92,53,102,54,103,43,93,42],[92,75,102,76,103,66,93,65],[93,98,91,93,86,87,70,87,69,88,79,99,92,99]]]],
  "け":[126,112,[[[21,110,15,66,16,31,20,8,34,8,39,29,48,49,38,54,30,34,29,35,29,52,28,53,31,87,36,109]],[[95,112,81,112,82,84,81,83,46,84,46,71,82,71,83,70,83,56,80,37,75,28,66,19,55,13,66,2,78,9,85,16,91,26,96,45,96,64,97,65,96,71,98,73,104,73,116,76,115,90,99,85,96,86]]]],
  "さ":[126,110,[[[107,97,90,92,76,90,69,110,54,108,61,91,59,87,16,86,17,72,66,75,80,53,77,52,67,55,48,55,36,52,27,47,19,37,18,22,21,15,28,8,34,5,46,2,73,2,99,8,97,23,75,16,51,15,38,19,33,25,33,32,41,40,53,43,74,42,81,40,88,35,103,41,89,61,81,77,108,83]]]],
  "の":[126,101,[[[56,100,37,94,28,88,19,78,13,67,10,57,9,47,10,36,16,21,22,15,29,12,38,12,45,15,55,27,62,42,67,58,72,86,76,87,86,83,94,76,99,68,101,60,100,44,94,32,87,25,72,18,59,16,66,2,81,5,92,10,98,14,107,24,112,33,115,43,116,53,115,64,110,78,106,84,96,93,88,97,77,100],[56,87,57,86,56,74,49,48,41,32,37,28,32,27,25,34,23,41,23,51,25,60,30,70,38,79,45,84]]]],
  "森":[126,118,[[[81,68,82,66,81,57,63,57,63,46,77,46,78,44,71,35,53,19,60,10,71,19,81,33,82,32,81,1,94,1,93,33,94,34,101,23,115,10,123,21,111,29,96,45,97,46,119,46,119,57,94,57,93,58,94,68]],[[29,68,28,57,6,57,7,45,8,46,25,46,26,45,16,31,3,20,11,10,21,20,29,32,30,31,29,29,29,1,41,1,40,34,41,35,46,27,52,22,58,30,58,32,54,34,44,45,45,46,58,46,58,57,42,57,41,68]],[[11,108,11,95,14,96,44,96,45,95,34,87,22,81,7,76,10,73,13,66,35,75,47,83,54,90,55,89,55,64,68,64,68,88,67,89,68,90,79,81,92,73,112,65,115,72,119,77,98,83,85,90,79,95,80,96,112,96,114,95,114,108,112,107,69,107,68,117,55,117,54,107,13,107]]]]
}
