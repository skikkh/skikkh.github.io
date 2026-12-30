// 画面上の案内だけを切り替える。3Dの表示面、検索欄、共有文、撮影画像は変更しない。
import {terms,references} from './visitor-copy.js'
const prior=new WeakMap(),notes=new WeakMap(),attributes=new WeakMap()
const japanese=/[一-龥ぁ-ゖァ-ヶ々]/
const covered='script,style,svg,canvas,textarea,iframe,[contenteditable],.portLanguage,#travelTips,.harbor-callout,[translate="no"],#visitorLanguage'
const names=['aria-label','aria-description','aria-valuetext','title','alt','placeholder','label']
const current=()=>document.documentElement.lang==='en'
const literal=t=>Object.hasOwn(terms,t)?terms[t]:t
const vtolText={'発着場の見学範囲はここまでです。':'Edge of the virtual landing pad tour.','機体の近くは「機体を見る」で見学できます。':'Choose “Inspect” for a closer view.','空飛ぶクルマの発着場':'Air taxi landing pad','EXPO Vertiport・仮想見学':'EXPO Vertiport · Virtual visit','発着場を歩く':'Walk on pad','柵の外へ戻る':'Leave pad','発着場内の仮想見学':'Virtual visit to the landing pad','仮想体験・会期中はデモ飛行':'Virtual flight · Expo flights were demos','機体を見る':'Inspect','機体の外':'Outside','模型前席':'Mock front','模型後席':'Mock rear','乗り込む':'Board','乗り場へ戻る':'Go back','26年の計器':'2026 panel','後席を見る':'Rear seats','空飛ぶクルマに乗る':'Fly','接写':'Detail','次へ':'Next','飛行機体を選ぶ':'Select an aircraft','HEXA 4月':'HEXA Apr','HEXA 7月':'HEXA Jul','飛行速度を切り替え':'Change flight speed','計器の地図':'Map','現在地周辺':'Nearby','夢洲全図':'Island','標準':'Normal','高速':'Fast','低速':'Slow','仮想飛行':'Virtual flight','機体見学':'Inspection','同型機を参考':'Based on the same model','操縦席':'Cockpit','左扉から':'Boarding','電動機':'Motor','尾の開口':'Tail vent','窓越しの室内':'Cabin through glass','座席':'Seat','計器盤':'Instruments','計器盤の裏':'Panel back','機首':'Nose','画面と操縦桿':'Tablet and controls','室内右横':'Cabin from right'}
export function englishName(t){
 if(!t||!japanese.test(t))return t
 if(Object.hasOwn(vtolText,t))return vtolText[t]
 if(Object.hasOwn(terms,t))return terms[t]
 let m
 if((m=t.match(/^(SD-05|Joby S4|HEXA)・(.+)$/)))return m[1]+' · '+englishName(m[2])
 if((m=t.match(/^(.+)　(\d+ \/ \d+)$/))&&Object.hasOwn(vtolText,m[1]))return vtolText[m[1]]+' '+m[2]
 if((m=t.match(/^([東西南北]+)　(\d+ m)　(\d+ km\/h)$/)))return ({北:'N',北東:'NE',東:'E',南東:'SE',南:'S',南西:'SW',西:'W',北西:'NW'})[m[1]]+'  '+m[2]+'  '+m[3]
 if((m=t.match(/^(\d+)番柱の踏切に移動して開閉を1回再生$/)))return 'Go to the crossing at pillar '+m[1]+' and watch one cycle'
 if((m=t.match(/^([\d.]+)倍$/)))return m[1]+'×'
 if((m=t.match(/^固定　水平 ([\d.]+)°　約 ([\d.]+) mm 相当$/)))return 'Fixed · '+m[1]+'° horizontal · approx. '+m[2]+' mm equivalent'
 if((m=t.match(/^時刻と天気　(\S+) (晴れ|雨上がり)$/)))return 'Time & weather · '+literal(m[1])+' · '+literal(m[2])
 if((m=t.match(/^(\d+)秒$/)))return m[1]+' s'
 if((m=t.match(/^エレベーター(.+?)号機$/)))return 'Elevator '+m[1]
 if((m=t.match(/^(.+)を歩く$/)))return 'Explore '+literal(m[1])
 if((m=t.match(/^(.+)ゾーンを拡大$/)))return 'Zoom to '+literal(m[1])
 if((m=t.match(/^(.+) 内$/)))return 'Inside '+literal(m[1])
 if((m=t.match(/^(.+)　(上り|下り)$/)))return englishName(m[1])+' · '+literal(m[2])
 if((m=t.match(/^(.+)　(\d+)番柱$/)))return literal(m[1])+' · Column '+m[2]
 if((m=t.match(/^保存した場所が来場者エリアの外のため、(.+)に戻りました。$/)))return 'Your saved location is outside the visitor area. Returned to '+literal(m[1])+'.'
 if((m=t.match(/^(.+) ・ (地上|上空|屋上|拡大|観客席)( → 館内へ)?$/)))return englishName(m[1])+' · '+literal(m[2])+(m[3]?' → Explore inside':'')
 if((m=t.match(/^(?:(.+)　)?(.+)へ移動して聴く(?:　(.+))?$/)))return (m[1]?literal(m[1])+' · ':'')+'Go to '+literal(m[2])+' and listen'+(m[3]?' · '+m[3]:'')
 if((m=t.match(/^(.+)を聴く$/))&&literal(m[1])!==m[1])return 'Play '+literal(m[1])
 return t
}
export const visitorText=t=>current()?englishName(t):t
// 保持中の通知・乗降の終了判定には、表示言語に依存しない元文を返す。
export function originalLabel(el){
 const node=el?.firstChild,p=prior.get(node)
 return p&&node?.data===p.value?p.old:el?.textContent
}
function text(node){
 const p=prior.get(node),el=node.parentElement
 if(!current()){
  if(p&&node.data===p.value)node.data=p.old
  prior.delete(node)
  return
 }
 const old=node.data
 if(p&&old===p.value)return
 if(!japanese.test(old)||!el||el.closest(covered))return
 const key=old.trim(),v=el.childNodes.length===1&&el.dataset.en||englishName(key)
 if(!v||v===key)return
 const value=old.replace(key,()=>v)
 prior.set(node,{old,value})
 node.data=value
}
function attribute(el,name){
 const old=el.getAttribute(name),set=attributes.get(el)
 if(!current()){
  const p=set?.get(name)
  if(p&&p.value===old)el.setAttribute(name,p.old)
  set?.delete(name)
  return
 }
 if(set?.get(name)?.value===old)return
 if(!old||!japanese.test(old)||el.closest(covered))return
 const value=englishName(old)
 if(value===old)return
 if(!set)attributes.set(el,new Map())
 attributes.get(el).set(name,{old,value})
 el.setAttribute(name,value)
}
function article(el){
 if(!current()){
  const prev=notes.get(el)
  if(prev){
   for(const [a,nodes]of prev.links)a.replaceChildren(...nodes)
   el.replaceChildren(...prev.nodes)
   notes.delete(el)
  }
  return
 }
 if(notes.has(el))return
 const key=el.textContent.trim()
 if(!Object.hasOwn(references,key))return
 const parts=references[key],links=[...el.querySelectorAll('a')]
 if(links.length*2+1!==parts.length)return
 notes.set(el,{nodes:[...el.childNodes],links:links.map(a=>[a,[...a.childNodes]])})
 el.replaceChildren(...parts.map((v,i)=>{
  if(i%2===0)return v
  const a=links[(i-1)/2];a.textContent=v;return a
 }))
}
const attrSelector=names.map(a=>'['+a+']').join(',')
function subtree(root){
 if(root.nodeType===3){text(root);return}
 if(root.nodeType!==1||root.matches(covered))return
 if(root.matches('p'))article(root)
 for(const el of root.querySelectorAll('p'))article(el)
 const nodes=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(nodes.nextNode())text(nodes.currentNode)
 if(root.matches(attrSelector))for(const n of names)attribute(root,n)
 for(const el of root.querySelectorAll(attrSelector))for(const n of names)attribute(el,n)
}
let active=false
const updates=new MutationObserver(records=>{
 if(!current())return
 for(const record of records){
  const el=record.target
  if(!el.isConnected)continue
  if(record.type==='attributes')attribute(el,record.attributeName)
  else if(record.type==='characterData')text(el)
  else for(const child of record.addedNodes)if(child.isConnected)subtree(child)
 }
})
function apply(){
 updates.disconnect()
 if(document.body&&(current()||active))subtree(document.body)
 active=current()
 if(active&&document.body)updates.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:names})
}
export function visitorLanguage(){
 const change=new MutationObserver(apply)
 change.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true})
 else apply()
}
