// 館の前庭の案内板: インド館の「ランゴリ」の黒い案内台。
// 文面: 来場者の写真 odekake.blog の IMG_4034（2025年、撮影者 lago）を読んだ。「欠かせないもです」は実物の脱字のまま。
// 置き場所: 敷物の床の横に立つ ext-c-india-court.js の signs の2番目の台。写真は、敷物が左、車輪と水盤が奥に写るので、この台だけが合う。
// 右上の白い丸は実物では木の絵と小さい字だが、読めないので丸だけにする（未確認）。ほかの2台の文面も読める資料が無いので空けたまま。
import {outline} from './ext-l-ink.js'
const w='#e8eaec',n='#aeb4ba'
const ja=['ランゴリはインドの伝統芸術で、米、花びら、砂、食用穀物など自然のものから','作られた色とりどりの粉を使って、地面に複雑な模様を描きます。','幾何学的な形や花、宗教的なアイコンを特徴とし、今日では装飾という目的を超えて、','コミュニティや世代間の習慣を示すものとなっています。','インダス文明の頃から行われており、インド各地の文化祭や結婚式、新築祝い等','特別な行事に欠かせないもです。','この入り口では、一つの家族として団結するように陽気に世界を招いています。']
const en=['Rangoli is a traditional Indian art form where intricate patterns are','drawn on the bare ground using colourful powders made from natural','sources like rice, flower petals, sand, or food grains.','Featuring geometric shapes, floral motifs, and religious icons,','Rangoli reaches beyond the purpose of decoration today, it is a sign of','community and generational customs.','Practised since the Indus Valley civilisation in Bharat, Rangoli is a crucial','part of cultural festivals across India and special occasions like weddings','and housewarming ceremonies, among other festive customs.','At the entrance here, it cheerfully invites the world to unite as one family.']
export const forecourtBoards={32:[{name:'インド館のランゴリの案内台の字',at:[-177.0636,1.713,-238.6802],dir:[.3284,.9445],down:[-.3018,-.4476,.105],w:.34,h:.55,size:[680,1100],draw:({c})=>{
 const put=(s,x,y,size,color=w,weight=400)=>{c.font=`${weight} ${size}px sans-serif`;c.fillStyle=color;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(s,x,y)}
 put('ランゴリ',34,88,38);put('Rangoli',34,140,38);outline(c,'M34 170H312V172H34Z',n)
 outline(c,'M612 102C612 139.6 581.6 170 544 170C506.4 170 476 139.6 476 102C476 64.4 506.4 34 544 34C581.6 34 612 64.4 612 102Z',w)
 ja.forEach((s,i)=>put(s,42,232+i*34.5,15.6));en.forEach((s,i)=>put(s,42,506+i*33,17.2))}}]}
