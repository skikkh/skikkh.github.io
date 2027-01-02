// 太陽光パネルの敷地（大阪ひかりの森）の地面、管理用の道、土の轍と、まわりの生け垣と草むら。会場の外で、立ち入れない所。
// 形と草・土の分かれ方は大阪市の2025年の空中写真（51357380、51357381）から拾い、敷地の中の道の位置と草・土の並びは国土地理院の写真でも確かめた。
// 株ごとの位置、丈、向きは描画近似。生け垣の樹種と高さは未確認。
import * as T from './lib/three.module.min.js'
import {longTuft} from './ext-common-s-turf.js'
import {shrubTuft} from './ext-common-s-shrub.js'
const pairs=a=>Array.from({length:a.length/2},(_,i)=>[a[2*i],a[2*i+1]])
export const siteEdge=pairs([-531.5,-499.5,-606,-546,-605,-566,-599.5,-577,-536.5,-674,-500,-727,-436,-823,-296,-1031,-100,-1022,74,-1005,80,-1000,64,-976,16,-886,9,-879,-119,-961.5,-323,-647,-333,-631.5,-183,-533.5,-277,-392,-284,-392.5,-501.5,-538,-505.5,-538])
// 舗装の道: [幅, 中心線]
export const serviceRoads=[
  [5.2,pairs([-89,-1014.5,-107.7,-985,-136.3,-940,-335,-645,-339.5,-639.5,-343.5,-633.5,-352,-627.5,-365,-619.2,-370,-615,-377,-604,-383.6,-593.4,-399.6,-576.9,-406,-573.4,-466,-572.7,-475,-570.4,-480,-566.5,-485,-562,-490,-557,-500,-547.5])],
  [5,pairs([-489,-537.8,-283,-401.7])],
  [5.2,pairs([-121,-968,-112,-961.8,-104,-955.6,-82.6,-940.2,2,-886.4])],
  [4,pairs([-521,-679.9,-318,-679.9])],
  [4,pairs([-380,-572.6,-264,-572.6])],
  [4,pairs([-428,-818.6,-232,-818.6])],
  [4,pairs([-334,-949.6,-240,-949.6,-224,-955.8,-134,-955.8])],
]
const aprons=[pairs([-341,-641,-345,-636.3,-361,-636.3,-361,-631,-357,-631,-356.5,-627,-350,-626,-341,-630.5]),pairs([-396,-581,-384.2,-593,-381.7,-590,-379.5,-580,-378,-562.5,-382,-562,-384,-570.5,-400,-572.5]),pairs([-501,-547,-490,-557,-485,-562,-483.5,-560,-487.5,-550,-485.5,-543,-480,-537,-490,-538.5])]
export const tracks=[pairs([-503,-546,-512,-542.5,-518.7,-530,-525,-520,-532.5,-517,-545,-518,-567.5,-530,-587.5,-542.5,-594,-551,-594,-560,-591,-570,-578,-591,-553,-631,-523,-677.5,-498,-715,-438,-805,-398,-864,-291,-1025]),pairs([-284,-406,-290,-411,-279,-414,-270,-420,-255,-442.5,-237.5,-475,-222,-503])]
// 5m格子の土の見え具合（上位3ビット 0=草〜7=土、下位5ビット=続く数）。パネルの下は周りからの補間。
const soil='Hx8CIQEiQ2FBYYLB4cPjwYKhyqKBYaLiwaHC4cGEYUEjBCNCIgEiASEfHwQhASJDYUFhgsHhw+OhgqHKooFhouLBocLhwYRhQSMEI0IiASIBIR8fBSEBIwEhAiKhgSFDYoOhyqKBYaLiwaHC4cGEYUEjBCNCIgEiASEfHwUhASMBIQFBIUHBgUEkASFBgiECIkNigqLC4sGhwuHBgWGCYUEjBCNCIgEiASEfHwUhASEBIQEhAWFBYcGBYSIBIQOBwYEEIQUhgSJhosVjgmFBIwQjQWEiASIBIR8fBCEEIkGhwqHBIQEhQWEhAoGhgWFBIUIhBCGiYSHBgUGhwaHBoSEBIWJCByNBYUEhASECIR8fBCIDQSGBoYGhwYEkQQQhQmEhBSFBgWFCooGhwmEhQSFBIWEhQYJBASIBIkJhoWIEIR8fJEIBImGBocGiwWEjQgRBgWIiBCFBgUJhwYFhgaHBYSFCImFCg0FhgiNhIWGhYUQhHx4iQSJiIUKh4cKiwWFBYSFBIQRhoYFiQgMhQWFBYcGiYqEjQWEBIWODQWdBYaFFIUIfGyFCYSIBIUEiQYHCokJhgWEhBSFBgmEiASNBASGhwYJBYYEhAUFhQYLBgWGCYUFhQWGigkGBwUJhQiFCHxtBIWGBZUFhQoFhwYFBYqXBoWEiQWJCIUEhQgFh4aKCYYFhIUGCosGhQWJBYkEhhGGBoUEhQiNBHxsiQYJiIWJBYqHCoWFBgqZBY0EigUGBYSFixoGiIqHBocMhQSJiIQFBYYUjASQfGyFBYYFCYUGCYoLB4cGlgqNhgWJBAmFBgWEhgcKCosOhQSGhgqGBYUEjRWGBZEEiQSQfGSEBIUFhgSJiocGhg+LGYqKCoWJBI0GBYSGBwoGhgaVhIYFBYaFBIUEEIWSBQWFBIUEhQyMfGiJBIUECYYGkgaIhAYLBocFiQWSBYkEiQYEhQcGhwaLhwqGBQQQkAiNBYUKCQwEhQaYfGkMhQWFBgUKjwmECYcLjzqHBgaLBgWFCYaFhQaFBgaFBJmEhQmGhYUIDYYYfFyFBYYSigaGCxoGjwePB5MHkwYHDoUKiwaFCYYFhQaFjJEEiRGGBQSMBQYcfFmHD4cHjweLB4sHhw4FBIWGhYqJhg2ODYYHBoWFCosOhYYFhg2EiQSJhIUaBQSEBIqKGHxUkAiEDI0GjYcNBoWGhQiGBwaLBoYGhgqKBocGCYUGiw+GhIYKhgkEhASFBIUFhIwEkAqFoHxUiASECIQMjYYKhgcKjgaFhQWGkwaJigaGBosFkgaHGgWKCQSJCIWEiAkFhIQIhQYNmHxQjBCIEIYFiwaHCgWGhwaGCocGhwaLBgmGCYYHBZYGhx4EhYaFiIUEiQSIBJAFBYYFJHxMiASEIQWFBYYFhgaHCYYHCocFBIWGDocGCYYGhgcGhgWSBocmBZUFhQQElQ4FiSB8TIQmBY8KBocKiYYGjgWEhYUGCYYKhQYGiwWehyqFhg2GBQQIjAWRKHxIhDCFBYUKCocKhgmOBwoFhgaGBYoPBoYFmocrhwWKCYSECQiKBIWNJHxonYkFhg6GBYYFhQmGhwaGBoYFiQYFhwaKDZKHK4cKhgSFhQgFCASJBZUcfESEIQSFCI2JCYsGhYUGBYUOBwqHBYUGBIaLBaYHK4cRiQYFEIUKMHxAhByFBAiFBIQEiQiOiQ2GBQYNjQWOBwYFqyeLD4qFhwWJBASFhQWWHHxghQWFCIWEjQSFCIUGBQSNBgaGBYaGBYkFhocGhgmnJ4sPjwaGBYUFjQWeFHxAhAiEDIwEhQYFBAiFBIUEhASFBYoGhYYGhYUFmomyhyOLD5cFkTh8OIQgiBEEhAyMDIUFhgmKBYoKhgqHBbaHH48PlokEhZEsfGCEBIgQiBiKBYkOhYoKhwoEOx+PD5aGBZ0ofDSEGIQghAyIBIgIiQmFBgmGBYYFhgcGhIg3H48PlgWpIHxIhAyIJI2FCYUIhQWJBYUNhQWHBYUEjC8fjw+VsRx8LIgMkASMCIgEhBCJCIWNBYUNjQYGigRBhxuPD5W1GHwshAiRBIQFBBCNBBCVBgmIhASFjIWGiJQxBxuPD5W9EHwokQmFBYYFBAyMGQYFBIkFhIYFiQmKCocJCJgohxuPD5XBDHwklQ2FDIWKBYQMhASEBI2KhYYJBYYFhIWFBgWHBYROBxePD5XFCHxAhQSRBoYIhAUEhBCFBYYHBooFhIWFBgqLBoSMRgcXjw+VyQR8IIQQhASdBg2EhBCRCZ0FhgaGBwSYPYcXjw+VzHwghBCEBIQIjQmKBoSFBIgEhYSEBJWKBYUFhgaHBYRbF48Plcx8HIQUhBCFBI0OkQyNBIQMjASFhgcGhF8Xjw+VzHwYhCiICIwEhQYFhQwEhYUEhYQFCYSIBIaLBQSIVxePD5X9uRCIEIkFngWWBZEGBoYMiQ4FhgqGBYoLBYRiBxOPD5X9wQyIDgaLH4cahyqHB4cXiweLBoUEhF2HE48Plf3JCIQIiAiEBIgEiBSIBI0JhQiFBImGBQgEiQqHCQiMVYcTjw+V/dSIFIkEiASEEIgMhQSFFIWGCYUEBIUJhgcGBO8Tjw+VzHwIiBSEBQiMFIgJCIkMhQaGDQSJDgcE8xOPD5XMfASFBI0EiQ4EhAUKjJEFhAiFBYkGBQWHBoWGBQSJBwUI7xOPD5XMfAUEjQSNhQmFEYYGhJGJCZEIhQYFBYYEhASGhgR1hw+PD5XMfIUEjQSEBQWFBIUJhQiFhgSEBImOCoYFhI0GBYkEhAYGhJhhBw+PD5XMfIUEiQWGBYSFkQYJBAUFhI0EhYoJBYkGiwYFhQgGBwWFCJxUhw+PD5XMeIgFBIWFDIUFhQWJBYYFhQSEBJUGBQWJCgcKhgUFhQcGhPyGhwuPD5XMdIwFBIUEhYkJnQSVBIkFhQWGBoYKigmKhwWFBP4HC48PlcxwjAmEhQSFkgWKBY0EjASFhRWNBYoFhgkGhYT8jwuPD5XMcQSECIkEiZCJBYUEhQgEiQYFhIYFBIUFhQWFBYYFjgcGhPyTC48PlcxsiAyFhIkKCYyJEgkJigUFjgWFBYYJhgWGhwWFDPyHC48PlcxtBBGFBIUEiQ2IlQYEiQiFBYUEhQqGBYYLBosGBPyWBwePD5XIbIUEhA0FhQWFBYUNiQiIBRWFBYkNhgUJiosGhPyaBwePD5XEbQSEFQWKBYYFhQmQiYUEhQ4FjQWFBYYEigWGhwmFBPyWBwePD5XAbIgEmQ6GBY4FhgUEBIkOCYYFBIWGhQmOCocGBYkE/JIHB48PlbxwhQaEDIkFhQWJBY0FjIkEhQWOBQWFFIYGjwj8pwePD5W4cIUGCJEFiIUIhQYQhASVCgqGBQyJBg6HBRj8kwePD5W0dIYGhYSJCYYFhIwEhgaHBoSEHIaGBoYFiIQEhQWKhwWFJPwPiw+VsHSFDJEFhgkIhAUKiQSFBIQEhAiFBYUEhYiEEYaHBoYFiSTwF4cPlax4iASEEQaFBYYJhgaJhQSFBgWEhA0JhQmFBIgJBosE/KgfC5WoaJUIjQyFBIUEhAWGBoYFhIUFhJEEiQYJhQWFBI6LBYUE/KAnB5WkcK0MiQoGiYUEhQWEnQWOhYUGCw6E/KgvkaB0jASMBIQEiYUIhYYHBoYFhAkQlQiEBQSFBgaHBocE/Kg3jZx8kYUIhQSECIWEhQSFBoWJEIUIjRGEhQaHCocFhQj8nEOFmHyEBIQEmAiNBJEJjQiFBYkEjQWKhwaLBgT8qEmQeIUFh4cHhweGhweGhYqHiweKhYoHBocPhosSCwaHiwwE/KRRiHwGBweTB4cThweahxeHE4cKigqHhweHBYT8qHwYwQSEBQQchQSJDJAIlQiFBIkJiwuHBgQE/KR8HMYGhIQMhAiMEIgIhQiFCIUJhQSFDYcKhgcGhPyofCC9BIYFhIwEiQSYBQSECIkEiQYEhQWFEgcOCwWE/Kh8IK0UBJQEiYSJBIwFBAyJCIUGBImNBYaHBoYLBoTcfGytDYUEiQWFBoUIhQSIBI0EkQQFCYUMhQWJBgaGDojUfHiwBYiFBIYJhQSJBJQEiYSRBYSFDYiFBIUGBooLBYQ4kHx8CJwVCIURhRGJBIUIhQSFBIUElQSFBgSNigmGigSIKJx8fAikCIUFhQSFCIWFDYYFhQmFBIWEmAiFBImJCYaGDocFCJAIsHx8CK2JCIkEjAiJBIUIkQiQCI0EhQoGiwaHBYUMxHx8CKAJhggIhQQFBIgEhASVhQSNCIwIhQiFBYUFhQYHBoWJBYjEfHwIqYaHBoUEhQiECIQEiA0IkQmOBAiFCYSOhwWMhYYFhIUEvHx8CKUFhgaGBQSUBJAEjASJCYUNhgUEiQSFCIYGhgWSBYUEhQS8fHwIoQWGCoWFBIQImAiFBIQEhQ2FCIUFhI2EhQmGhgaGBoWKCImEvHx8CJ0FhgaGCQiEBQSJBIUEBIwMlQ2JBIUEhQSFBoYKhgmJCIkIuHx8CJ0IhQWFBIgEpAiVhgWFCIkElQaGCYaJhQgIhQTAfHwKDZEGBZCFBKgEhQSRhgWFCIkEhAiFhomOBZEIhgWEiAisfHwKEYkJiQWGDQSNBI0ImQmEiQyICIWGhQmGBYoFjg2EjAiofHwKEQiNhIWGCQSRBI0MlQmEhASJBIUECYcGhYYFhgUGBQWGCQWGCIUFhAiRCJB8fAkRhIQRBIQJBBCRBIUElQQEhASQCIUHDQ2FBYSFBYkFhgkJhQyJhQiQfHwJBIkEjYSIFIUEiAyNCIWFBYkJhQWOBQWHEYUNiI0NjQWGBYYEiQWElHx8CQiFBIkIjAyZBIkKBYsGkgaGBp8TioeHC56HhweLB4sGiYSMfHwRCIkIjAiRBImEiYaFhoYFigWGCYkFjQWGBpYFhooOhwaGBoYGiwaLBo2FCIgIhHx5DIQIhASEEIgJCIWGBQmGiQWEhQWFEJUGiwaJhQWGBYSRBYUFhgWKhQWOBoYECQgIhHx4jAyMCIwIiQWFBYUFhwWECRWFBIUEhQSJBY4EhQWKBYSIBI2FCYYFigUFiQSECIkEiHx5CImJBBCEEIkEhQoHCQQIlgUIhYYJiQYFiQ2QiASFDYkJiQWGBQQYiHx4jYSVBIgEhQWFBIkGBocKhIQEkQWGBIkFhgmOBYSFDg6FBASFBYkFiQSJkQSEEIUEhYR8dIkJhIQFDYSEBIUQhYULB4cEiAiFBYUIhQiFhgmKBQSFBIWGhgmIhAiEBQWGBQQJBYYFCIQEhBSFBIR8bJUIkQSEBIUFhQWFBIUHB4oEhYUEjgWEhYUEhASEDIWFBImGhgqGBYQNhokIiQSFBIUFiIUEhQSEBIkFhIR8ZJUIiBCFCYUGBI8HjoUEBQWFBgWJCIQUiYUEhQYNBIgIhQSMCQYEhAkFhIgEhBEFhgWFBHxglQSEBQiVCIUEDgeHBoYHBYSFCgUIhQSMBIkGBYUEhYYFhgWIiASEDIgFiIQQkBEFhgWGhPyoOJwJiIQEiYUFhIwGB4aGBYUHBoSJhIgEjASSCYUFjg0IDIQEiAWIhBkEhASIBQWGBYUU/JQ8nAmJBIUEhQWFCI4HhgWFCosFhIQMjQSNBoYKmgWFBgUEEQ2FCBUQBQmM/Kg8mA2JBIUIhQQbhYkKlYQgiQ2GhYYFhIQFBgmIDIUFhQyJBYYEhAyJiQT8qECYDYURhIUEjA+FhQ6XBQSECJEEiQSNBAkFhgmKBQgIhYUJiQidiQT8qESUEYURhIUEkAuFhQ6XCgSVCI0FhIUEhRGOBYUEjQSFBYUIkQSEBIWFBPysRJQRhRGEhQSbhRKeBoUEBImFBJAJBIYFBAkJhgWMiQQEhYUIkQSFBYUEhAT8pEiUEYURhIUEm4USlgkEhoiEBImFCIQEkgQNBhGIhASFBYyaCYT8qEyUEYURhIUEm4USlgWFBIYFhwWECIUFhQSMBIkEjgmNBgWMhASFBASJCgWE/KhQlBGFDYiFBJuFEpWFBIoFhwqEjQiRCIQEjAWFBY4FBYSMBI0FhgT8qFSUEYUNiIUIl4USlQSNiooHBYQFBI0JhQyMBQwFBYUIhQSECQSKBYT8qFSUEYUNiIUIl4USlQSNioYLCoSRCgWMjAUEiASFBIkFhIgFBIUGBQT8pFiUEYUJjIUMk4USlJGKDwqHBYQIhASFlQgIiYUEhQWJBIUOBQR8fASUEYUJjIUMk4USlJGKDwqQhAkEhY0EjAmGBQWFBIUEhQYFhgUEhHx8BJQRhQmMhRCPhRKUkYoPBpIHBYQEiRCFBYkJigmJBYYJhIx8fJQRhQmMhRCPhRKUkYoPBooJhIaIiQSFDIgFBIUGBocGhYoNhQSQfHSUEYUJjIUUi4USlJGKDo4FhQSGBYcGBAyMBIWGhgcGiwaKCQT8qGSUEYUJjIUUi4USlJGKDo2FCIWFCoiEGgmFBgsGhgz8qGiUEYUJjIUYh4USlJGKDo0MhYUEiYcFhBUGBYUGBYSFhgaFCPygbJQRhQmMhR+FEpSRig6NCIkEjQSGiIQRCASFhImFEPyYcJQRhQmMhR+FEpSRig6NCKIFhwQRCASFhIUFhHx8HJQRhQmMhR+FEpSRig6NBKWLBIwEhASIBIYEhHx8HJQRhQmMhR+FEpSRig6NBKWLBJQEiQYEkHx8FJQRhQmMhR+FEpSRig6MqYyNhhUEfHwklBGFCYyFH4USlJGKDoypiQSRBYYEiHx8KJQRhQmMhR+FEpSRig6MqYiUBIWFBHx8LJQRhQmMhR+FEpSRig6MqYiUDIR8fCyUEYUJjIUfhRKUkYoOjKmIkBCEfHwslBGFCYyFH4USlJGKDoypiIwUhHx8L'
// 1.8m格子の株。上位3ビット 1・2=草、5・6=低木。
const plants='Hx8fHx8QIgEhASEBQR8fHx8fHx8fHx8fHiFFwSHCIUEBQSEfHx8fHx8fHx8fHx0iQSEBQaHCIUICQSGhQSEBQR8fHx8fHx8fHx8fFkEhokMBIUIBogFBI0IBIUIBQQJBBkIfHx8fHx8fHx8fHwVCIaEhA0EhoSFBog9CIkEBI0EfHx8fHx8fHx8fHwUioUECQaIiow1CASFBA0EhoSJBIkIHQh8fHx8fHx8fHx8URCFBASFCpA5BpCJBJqEhogejIqEhoSKiIkEiQx8fHx8fHx8fHx9IIaFBASGiHwhBogEioSG1IkEfHx8fHx8fHx8UI0XBoSFBoh8fCiFBoiFDoSJBAkIfFyEBIx8fHx8fHx8GQiNDIkEjHx8fHw5BBCIBIR8fHx8fHx8GQQFEAUEhogFBIaEfHx8fH0ICRB8fHx8fHxVCAUEDIaNBIh8fHx8MQw5BDEIDQR8fHx8fHwyhIQVBpEEhHx8fHxZBBEcmoSKhJEEHQQFCAiECRCQBIgEhHx8fHx8NIkEDQiGjIx8fHx8fASKkIqMhoiNBIUEhQgJBCEEBIQFBAiJCoiMBIR8fHx8fBkEhQQJBAUKkIUEfHx8fHw2lRQ1BAUEhRAFBCiIfHx8fHwIjQSGhQ6MhHx8fHx8fCSVCIUEhQiJCI6IfHx8fGkEEIkEhAUEhQqEhoSFBHx8fHx8fCUIsQSUfHx8fG0EEQwFBIUIhoiFBHx8fHx8fEShBIkIfHx8fGiEGIQNCpCEfHx8fHx8ZJEEfHx8fH0EBQSFCIUKkQR8fHx8fHxlBI0EfHx8fGkEHIaEiAaQhQR8fHx8fHxlBIkEfHx8fHwJCo0EjoSEfHx8fHx8ZQSNCAkEfHx8fG0EBQSKhIUIioUEfHx8fHx8aQSJBA0GhHx8fHxtBAUEBQSFBAUGhIUEBQR8fHx8fHxlCIQShHx8fHxtCAUQBQaEhQh8fHx8fHxtBASIBQaEfHx8fG0EhAkEhAqEhQSFBHx8fHx8fGkIkAiEfHx8fG0EDQQIhwkEhHx8fHx8fG0IjAqEfHx8fG0EGQSGhIkEfHx8fHx8bQiFBAiEfHx8fGyEBIkEDIaEhoSEfHx8fHx8aQyJDHx8fHxwhASFCAkGhIqEhHx8fHx8fGUMhQSJCHx8fHxtBoSNBAUIioiEfHx8fHx8ZQiIBIh8fHx8eIUXBASGjQR8fHx8fHxhBI0EBIR8fHx8eQqHCIsEBQaEhQR8fHx8fHxhBIkEhQx8fHx8eQaHDokEBIUIfHx8fHx8ZRx8fHx8dQgEhw6FBIaEiQR8fHx8fHxkhQyFBIR8fHx8cRKHCIQJEHx8fHx8fGEYBQh8fHx8cQyHCRCFBIR8fHx8fHxlEAkEhHx8fHx1BIsMjoSFBHx8fHx8fGUEBQQRBoR8fHx8dQQFBIqEio0EfHx8fHx8ZQQFBA0EhHx8fHx5EJKFBIR8fHx8fHxpBBSIfHx8fGkEBQyFEIQEhQR8fHxlBHx8eQgUiHx8fHxtBAkSkQSIfHx8YQSEIQh8fFEIFQR8fHx8bQgNBIqEhokEhHx8fGUGhIUEHQgFDHx8OQSJBA0EfHx8fHwJCIcGiIUEhHx8fGEIhAkEJQgFBIUEfHwpBIgRBHx8fHx8DQiGjIh8fHxohDkIiQQFBHx8IIh8fHx8fCEEBQSGiIUEfHx8ZQQFBBUGhCCMfHwpDA0IfHx8fGiECQQRBAUEhoh8fHxtBIQdBIkEKQR8fBkIhA0IfHx8fHEEBQQMhAUGhwaEfHx8bQaEhCCGiQQtBHx8EQwNCHx8fHxxBBaEhoyIfHx8ZIaEhQQpBocFBHx8NQgVBHx8fHxtBAUECQSHCocGiQR8fHxqiIQwioSEHQx8fAkIDQh8fHx8boUIDIcKkIh8fHxlBoUEPQaJBBiNBHx5CBEEfHx8fHEEEIaHBoUEkHx8fG0IRIaFBBiNBAkEfGSMDQSEfHx8fGyFBAyGhIUOhIh8fHxuhQRMhoUEHQgJBHxkhQQQhHx8fHxxBAyKhIUIhoSFBHx8fGUIhFiJBDEIfFUIEQR8fHx8bQQRBIaEio0EfHx8aIhhBoSFBCEEBQR8VQwJCHx8fHxshQgJCocGjIUEfHx8ZIUGhQRkioSFBBiFDHxlBHx8fHxzCIQEhASFCoyFBHx8fGEKhQRxBokEGRR8WQh8fHx8bwaHBoUGjQSGiIUEfHx8aokEeQSFDBEICQR8SQR8fHx8fIcIhwSNBo0EfHx8aIaEhHwIiQQhCHx8fHx8fEULBoSHCQaQhQR8fHxqhIR8EIaFCB0EfHx8fHx8RQiJBIUEhoyIfHx8aQcEhHwYhQSEGQQFBHwpBHx8fHx8DQgFDoUGiIaEhHx8fG8EhHwdBASFDBSFCHwchQQRBHx8fHx2hAUOiIaMhQR8fHxoiHwlBAUEhQh8NQgVBHx8fHxzBokEhQaIhoSJBHx8fG6FBHwtCIUEHQh8EQgRBHx8fHxzDocGhIaHBo0IfHx8aIh8OQwhCCUEWIUEDQh8fHx8dwqLBo8GiIUEfHx8aIx8PQwhBAUEdIx8fHx8fAqLCoiKjIh8fHxohQh8TQgdCHUEBQR8fHx8fAqHDoiGkQh8fHxqhQR8WIQxBA0ECQiEOIUIBQR8fHx8focShwqEhoSFBHx8fGUGiHxhCAUEGQSGhQQJBEyFBAkEBQR8fHx8dosOhwqIhQR8fHxoiHxlCIQgiQQRBEEICQQFBHx8fHx2lwqQhHx8fGkEhQR8bQaEhQgVCA0IGQQhCAkEhHx8fHx4ho8EhpSIfHx8ZQaFBHx0iwgdBAUIFQQFBCEIBQx8fHx8dQSHBIUGhIcGjQSEfHx8aoh8fQSHBQQhBECFBA0EfHx8fHsEho8GlIR8fHxohoSEfHwJBoSEIQQ5CBEEfHx8fHcmjIR8fHxqiHx8FIaEPQQFBAUQEIR8fHx8eyKEioR8fHxohoUEfHwciAUIJQQNBIUECQQFDHx8fHx2hwaLCph8fHxpBoSEfHwkjQgZBAUICQQRCHx8fHx8BIaLEoyIfHx8aoh8fC0EhwglBBkEBQR8fHx8fRMKhwaIiHx8fGiGhQR8fDUGiDEEBIUEDQR8fHx8coUECQcGlIR8fHxpBoSEfHw9BIkEHIQFDIR8fHx8fAqFBAqHBpCIfHx8aIUEfHxIhoggiQh8fHx8fAUHBoUEhwyGhIh8fHxohoR8fFKHBoUEGQiGhHx8fHx8BQSGhIaYhHx8fGiGhIR8fFqNBAkECQh8fHx8fAUEiQsKhIaEhQR8fHxqiHx8YIcGhIQFBAkEBQR8fHx8eIaEhQQJBoyFBHx8fGqJBHx8aocICQR8fHx8fAqEhQgFBIaMhHx8fGiGhIR8fHCHBoUEfHx8fHwGhQSGhIaEhocGiIUEfHx8ZQaIfHx+hwSEfHx8fHkGhIUOjI0EfHx8aoh8fHwOhAUEfHx8fG0KiQiHCoiIfHx8aIaFBHx8fBUEfHx8fGkLBoUIBwaEhoSIfHx8boh8fHx8fHx8fAkEhwiIBokEjHx8fGqIfHx8fHx8fHwJCwaHBoUEhoSQfHx8aIaFBHx8fHx8fHx8EIqIhoSKhIR8fHxlBASGhHx8fHx8fHx8CQQJBI0EhoiIfHx8aokEfHx8fHx8fHwJBIQKjIaEjHx8fGUEBoUEfHx8fHx8fHwNCIQEhwaQhHx8fG6IfHx8fHx8fHwahIqIhoSFBHx8fGqJBHx8fHx8fHx8HQaUhHx8fGkGhQR8fHx8fHx8fCEGiQaEiHx8fGqIfHx8fHx8fH0EIIaMiHx8fGqIfHx8fHx8fHkQhQaECQiGiIUEfHx8aIaEhHx8fHx8fHx8BQSKkIsGiIR8fHxqjHx8fHx8fHxxBoQJBJEGiwSKhIh8fHxhBAaIhHx8fHx8fHxtBA0QhoUEhwaEhoSFBHx8fGSGiHx8fHx8fHx5EAkKhQaUhQR8fHxhBIaEhHx8fHx8fHx8iAkKlIaEiHx8fGUGiIR8fHx8fHx8bQyNDIaEhpCIfHx8ZQaIhHx8fHx8fHxtBIUGhJUIiQSGiQR8fHxkhQaEhHx8fHx8fHxpCIUMkQyGkIh8fHxlBoiEfHx8fHx8fGUEhoiFCJAFBIaIhoSIfHx8aIaEhHx8fHx8fHxlBoSGiwaIjQQEipCIfHx8YQqIfHx8fHx8fGkGhIaHBpiFCocGiIh8fHxqiHx8fHx8fHxlBIaFBw6PCoSFBIcKhIh8fHxohoUEfHx8fHx8fGELBIcWjwSKhwqIhHx8fGkGhIR8fHx8fHx8YQSOhxKLCoSKhwqEiHx8fGqJBHx8fHx8fHxhBIQLGpCGiwqEhHx8fGiGhIR8fHx8fHx8XQSGhIUGhxKPBQiGkIR8fHxpBoSEfHx8fHx8fGEGhwSFBocIhwaLBIQJBoyFBHx8fGqIfHx8fHx8fGEEhwkHEosGhIUIhoSGhIR8fHxuhwUEfHx8fHx8fGEGiIcaiwUEBQaEioR8fHxshoSEfHx8fHx8fGCGhIqHCocOiQQJBoSGhIUEfHx8ZQaEhHx8fHx8fHxhBo0HFoUEhoSEBQaEhQiEfHx8aocFBHx8fHx8fHxihyKEhoSJCIcEhQiEfHx8ZQcFBHx8fHx8fHxihIQEhpcEhowGhIcGiIh8fHxqiHx8fHx8fHxnBoUKhIqHCo0EBQSHBoiEfHx8aocFBHx8fHx8fHxdBwwHBoiJBIaEhQQJBoSJBIR8fHxlBoSEfHx8fHx8fF0GiwqQhoSFCBCGiAUEfHx8aoh8fHx8fHx8YQaIhwqEhw6HBBCGhIkEfHx8aocEhHx8fHx8fHxghwiHBo8KjQQKhJB8fHxuiHx8fHx8fHxhBocEhokGiwqMDIUECQR8fHxqhwR8fHx8fHx8YQaJCosGlwQQhQQFBHx8fGqHBIR8fHx8fHx8YIaFBwaPBpUEBIkGhHx8fHaIfHx8fHx8fGSFBIcGkwaQBQSFBIQJBHx8fGqEhHx8fHx8fHxkhQ8GiwaHBoiECIkEfHx8doiEfHx8fHx8fGEHBIaHBo8GhwaIhASJBoUEfHx8bQaEhHx8fHx8fHxkiQSHBoSKkIQIiASIfHx8bokEfHx8fHx8fGCFBAUIhoUIhQaICQqEBQh8fHxqhwSEfHx8fHx8fGEEhAUEhwSFBIaFCI6EhoSFBHx8fG0GiHx8fHx8fHxhBIUEBQcOjQiKhIaIiQR8fHxqhwSEfHx8fHx8fGCJDpSFBIUIBQSQfHx8aocGhHx8fHx8fHxgiQQFBIaUhQaUkHx8fGUGhIR8fHx8fHx8ZIUECIqUhQaQhoSFBHx8fGqFBHx8fHx8fHxlCAiGhI6EiQSKiI0EfHx8aIkEfHx8fHx8fGCGhQQFBoiFBAkIioiGhQh8fHxtCHx8fHx8fHxmhIQIhoyEBQqIhAaEhAUEfHx8cQR8fHx8fHx8ZQSFBAaHDoyKhIUEBIQFBIR8fHx8fHx8fHx8fEkEEQQPDpSFBoiGhIUEfHx8cQR8fHx8fHx8VQgFCAyGhwaTCoUGjQiEfHx8bQR8fHx8fHx8WoSEBQQJBwaUhocOiRB8fHxxBHx8fHx8fHxahIUEDIaEBoiGiIsKiAkEfHx8cQR8fHx8fHx8WIkIDw6IiQQFBocGhAkEfHx8dQR8fHx8fHx8VIqFCIQHCoyFBIUEBpEEBQR8fHxxBHx8fHx8fHxdBAUIBQaNBIkMBoyFBIR8fHxxBHx8fHx8fHx0hwaEhAUQioiNBHx8fGiEfHx8fHx8fHwIhoUECQQFBoyEBQR8fHxwhHx8fHx8fHxZBCaIhQQFBIaRDHx8fGEEBQR8fHx8fHx8YQQVBJkIBoyECIR8fHxrBAUEfHx8fHx8fF0EDQSJCI0ShI6FBHx8fGkGhQR8fHx8fHx8YQQNBAUGiIUIhAiKiAUEhHx8fGUEBQR8fHx8fHx8Yw0EhoUEhQSJBIkEioSFDHx8fGkIfHx8fHx8fGsOhIkIBQiFBIqECQSEfHx8bQh8fHx8fHx8axCFBIQJBJKJDIR8fHxpBIR8fHx8fHx8cwqHBAkEBQgEioQFBIUEfHx8aQaEfHx8fHx8fHaHBocFBIQFBIUEBQaEhQSFBHx8fG8FBHx8fHx8fHx3CocGhQQEiRiEfHx8bwaEfHx8fHx8fH6JBIUEBQSGiIUGhIUEfHx8aocFBHx8fHx8fHx/BIQJBIUHCQyIfHx8aocFBHx8fHx8fHx8CQwKhwqFBoSEfHx8bwSEfHx8fHx8fHwNBBMIhoiIfHx8aocEfHx8fHx8fHwkiQaIhHx8fGkHBoR8fHx8fHx8fBkEBQiFBIx8fHxrCHx8fHx8fHx8JQSJBIUEfHx8aQcEfHx8fHx8fHwuhQSFBHx8fG8GhHx8fHx8fHx8HQgEkQR8fHxpBIR8fHx8fHx8fCEEhASFDHx8fG8FBHx8fHx8fHx8GwQEhAqEhQR8fHxuhQR8fHx8fHx8fB6EBIQGhIkEfHx8bIR8fHx8fHx8fByEBIcFBIUIfHx8ZQaEiHx8fHx8fHx8HoSHBAUIhHx8fGaHCIR8fHx8fHx8fCMGhwQFBIR8fHxohwaEfHx8fHx8fHwrCQSIfHx8awaEfHx8fHx8fHwqhwkEhHx8fGUGhwSEfHx8fHx8fHwrCoSEfHx8aQcEhHx8fHx8fHx8JIcIjHx8fGsIfHx8fHx8fHwrBoSFBIR8fHxohwSEfHx8fHx8fHwnCoQEhHx8fGkHBoR8fHx8fHx8fCsIhQh8fHxrCIR8fHx8fHx8fCaJBASEfHx8aIcEhHx8fHx8fHx8JwiFBIh8fHxkhwaEfHx8fHx8fHwrCQSFBHx8fGUHBIUEfHx8fHx8fHwnDoSEfHx8aocEhHx8fHx8fHx8JQcJBIR8fHxohwaEfHx8fHx8fHwpBwUEhQR8fHxqhIUEfHx8fHx8fHwlBIUEhQR8fHxkhoSFBHx8fHx8fHx8KwUEhQR8fHxohQSEfHx8fHx8fHwyhQR8fHxpBIh8fHx8fHx8fC0GhHx8fG0EhQaEfHx8fHx8fHwoiQR8fHxshwaEfHx8fHx8fHwyhQSEfHx8ZQcEfHx8fHx8fHwxBIQFBHx8fGsFCHx8fHx8fHx8LQQFBHx8fGqHBIR8fHx8fHx8fDEEfHx8bQaFBHx8fHx8fHx8KQQGhQh8fHxqhASEfHx8fHx8fHwohQgEhHx8fGUHBQR8fHx8fHx8fDCEBIR8fHxqhIR8fHx8fHx8fC0GhIUEfHx8aoUEfHx8fHx8fHwwhQSEfHx8boUEfHx8fHx8fHwpCIUEfHx8aQcEhHx8fHx8fHx8MIR8fHxxBHx8fHx8fHx8NoSEfHx8bQSIfHx8fHx8fHwvBIUEhHx8fGqFBHx8fHx8fHx8MIR8fHxwhQh8fHx8fHx8fC0IfHx8bIkEfHx8fHx8fHwshQQFBHx8fGsFBIR8fHx8fHx8fCiFBHx8fG0GhQaFBHx8fHx8fHx8JQaEfHx8cIaEiHx8fHx8fHx8KIUEfHx8bIcIhHx8fHx8fHx8KIUIfHx8bocEhHx8fHx8fHx8LIUEfHx8bIcIfHx8fHx8fHwohA0EfHx8aocFBHx8fHx8fHx8JIUIhHx8fGkGiIR8fHx8fHx8fC0EfHx8cocGhHx8fHx8fHx8KQR8fHx7BoR8fHx8fHx8fCkEBQQFBHx8fGiIfHx8fHx8fHwtCHx8fHUGhHx8fHx8fHx8LIR8fHx8BQh8fHx8fHx8fCaEBQR8fHx8BoUEfHx8fHx8fHwYhHx8fHwVBoR8fHx8fHx8fBEIfHx8fBkGhIR8fHx8fHx8fAiEBIR8fHx8HQSEfHx8fHx8fHyEBQR8fHx8KoSEfHx8fHx8fHSEBQR8fHx8JQQIhHx8fHx8fHxshAUEfHx8fCyFBIUIfHx8fHx8fHx8fHx8MwaEfHx8fHx8fFkEhAUEfHx8fEEEBoR8fHx8fHx8UIcEBQR8fHx8UoSEfHx8fHx8fEiEfHx8fGSEfHx8fHx8fEEIBQR8fHx8ZIR8fHx8fHx8NIkIfHx8fG0EhHx8fHx8fHwtEHx8fHx0hHx8fHx8fHwlCAUEfHx8fHyIfHx8fHx8fB0EBQh8fHx8fQSIfHx8fHx8fBSEfHx8fHwRCIaEhHx8fHx8fHwIhHx8fHx8IQSGhHx8fHx8fHwFBAkEfHx8fHwUiQaEhHx8fHx8fHwFBHx8fHx8JQqEhHx8fHx8fG0EBQR8fHx8fCkEBQaEhHx8fHx8fGUEBQR8fHx8fDUMhQR8fHx8fHxlBHx8fHx8PJB8fHx8fHxdBIR8fHx8fEEIhQh8fHx8fHxIhAUIfHx8fHxZBHx8fHx8fD0HBQx8fHx8fHx8fHx8fHwihIQFCHx8fHx8XRB8fHx8fHwuhwQFCHx8fHx8bQSIfHx8fHx8IQcECQSEfHx8fHxxCIR8fHx8fHwchQQFCHx8fHx8fAUIfHx8fHx8EQgFCHx8fHx8fA0EhQR8fHx8fHwLBQgFBHx8fHx8fBCJBHx8fHx8fwQFBHx8fHx8fCEMfHx8fHx0iQgEhHx8fHx8fB0GhIh8fHx8fG6FCAUEfHx8fHx8JQSGhIR8fHx8fGcECQR8fHx8fHw1CIh8fHx8fFkHBAUQfHx8fHx8NIqEfHx8fHxVDIUIhHx8fHx8fD6MfHx8fHxJBwQEhQSFCHx8fHx8fECGiHx8fHx8RwUEBRR8fHx8fHxIhoh8fHx8fD8ECQSFDHx8fHx8fEkEhoiEfHx8fHw3BAyJCHx8fHx8fFCJBIR8fHx8fDMICQSIfHx8fHx8WQQEhQSEfHx8fHwrDIQJBIUEfHx8fHx8YIaEfHx8fHwvBoUECQQFBHx8fHx8fFyGiIR8fHx8fCkGhQgNBHxpBHx8fHxxBoSEfHx8fHwvDIQFBHw1CAUEJQh8fHx8coyEfHx8fHwrEAkEfCkEDQwhCHx8fHxyhIUIhHx8fHx8JIcGhQgNBHwRBASFBAqHBAcIHQh8fHx8eoiGhIR8fHx8fCcKhBEEfBSFBAaLCocKhBkKhQh8fHx8boiMfHx8fHwjCASHBQR8GQSEBowOhwwYiQR8fHx8eQyEfHx8fHwohwSFBA0EfAUEhQcMFwyFBBSFCHx8fHx2hQSKhHx8fHx8KQaEhAkIhGkEDQQHDB6HCIQZBJB8fHx8bQaIhoR8fHx8fCiHBAkIBQhhBBEHCoQihwwZBJEEfHx8fHUEhHx8fHx8KwkEcIgFCAcMLocMGI0EfHx8fGEEfHx8fHxKhIgRCE0EhQSFBAaHCIQyhAcIhQQRBIh8fHx8XQgShQR8fHx8fDqHBQQRBEkIhASEBwqEOocGhwkEFQQFDHx8fHxRBAyFBHx8fHx8RQaFBA0EiDkIEwxGhwyEFRSEfHx8fFUEfHx8fHxWiBEIhC0EhQQFBAUHCoROhwqIFQSMfHx8fE0EiHx8fHx8VIcIhA0IiCUIBQgHCoRbDoQYhQiFBHx8fHwxCA6EfHx8fHxihAcFBAiJDJkEDQQLCGKHDAcEEQaIiHx8fHwtBAyIfHx8fHxmhwkECQgQhQwJCAUHCoRmhxQRBo0EfHx8fCkECoh8fHx8fHKHBoUECRQFDAUECwQHBHKHDBiMfHx8fCEIDoR8fHx8fHsMCIQEiQiIEwqEeocMhBUECQSIfHx8fA0EhBCEfHx8fHx8BocKhA0EiQgLDoR8BwQHCBiGjIR8fHx8CQSEDIR8fHx8fHwXCA0EhQQLDoR8DocOhBSGiIR8fHx8BQSEfHx8fHx8KIcJBBqHCHwbDIUEEQSQfHx8cQQFDAaEhHx8fHx8fB8QEw6EfB6HFIQNBoSKiHx8fGkIfHx8fHx8PwgKhwqEfCsEBwwRBIqEiHx8fGEIfHx8fHx8Rxh8MIqHCBSQfHx8XQSFBAUIfHx8fHx8PIcOhHw0hQQHBQQFBA0IkHx8fFCIDQR8fHx8fHxChwh8QoSGhA8EDQSGhIx8fHxBEHx8fHx8fHx8JoSHEBCKiIR8fHxBDHx8fHx8fHx8LogGhwSGhBCMBQSEfHx8NQQMhHx8fHx8fHx8LocGhwqEhBEEhoiFBHx8fCkIBQR8fHx8fHx8fEMQiBKNBHx8fCEEBQQJBIR8fHx8fHx8fD6HDIaEFQiEfHx8KQgGhHx8fHx8fHx8SIcMhQaEDQiFCIR8fHwVBHx8fHx8fHx8XoQEhwgYlHx8fA0EfHx8fHx8fHxvDBkGiIh8fHwFCAUEfHx8fHx8fHxmhIcMGoSIfHx8BIR8fHx8fHx8fHaHEBkEiQSIfHxtCAULBHx8fHx8fHx8bxaEhBCFCIh8fGUIBQSIfHx8fHx8fHx2hxKEhBUGhIR8fGUECQqEfHx8fHx8fHx8hxKEFQSFBIx8fFEEBQQHBoR8fHx8fHx8fHwPEoQYlHx8TQQGhwR8fHx8fHx8fHwWhxgUhQQEhQR8fE0GhIUEfHx8fHx8fHx8GxgZCHx8RQgFBIh8fHx8fHx8fHwihxSEFQSShHx8LQgMhHx8fHx8fHx8fDcShBSGhIkEfHw+hHx8fHx8fHx8fDKEhAcMGI0EfHwlDHx8fHx8fHx8fEqHCocIFQSKhIh8fBUIfHx8fHx8fHx8VpMIGI6IhHx8CQx8fHx8fHx8fHxrCAUEFIaEhQR8fAkEfHx8fHx8fHx8bosMGQSFBHx8CQQMhHx8fHx8fHx8fGKHEB0IjHxxBAUEfHx8fHx8fHx8ew0EBQQRBIaEhQR8fHx8fHx8fHx8fHEGhw6EBoQUiQR8fHx8fHx8fHx8fHqEBxAYhQR8ZQR8fHx8fHx8fHx8FIgHDASEFIqMfFEEfHx8fHx8fHx8fCsKhIQUhoyEfEkEfHx8fHx8fHx8fC8RBBUGiIR8RQQQhHx8fHx8fHx8fHwihw0IFQSOiHw1CAUGhHx8fHx8fHx8fHwuhw0IFIqIhHx8fHx8fHx8fHx8ew6FBBUGiIx8fHx8fHx8fHx8fHKPCAUEFI6EiHx8fHx8fHx8fHx8cocNBIgQloR8DQR8fHx8fHx8fHx8YosOhIQUjoR8CQQFBHx8fHx8fHx8fHxmiwwFBBCGiHwJBAaEfHx8fHx8fHx8fGqIhwkEGJKEcQh8fHx8fHx8fHx8eocQGI6IhGUEhAiEBIR8fHx8fHx8fHx8bocEBwgZBIaIhGkEDwR8fHx8fHx8fHx8fAsIGIaEhGEIfHx8fHx8fHx8fHwUhAsKhBUEmE0ECIQEhHx8fHx8fHx8fHx8GwQdBJBJCHx8fHx8fHx8fHx8MwgcjHx8fHx8fHx8fHx8foQGhwQdCIUIhHx8fHx8fHx8fHx8ewwhDIR8fHx8fHx8fHx8fHaHCoUEIQgpBHx8fHx8fHx8fHx8TIaHDFSEfHx8fHx8fHx8fHxOiwaEhDEEfHx8fHx8fHx8fHxwhocIJQQFBA0GhHx8fHx8fHx8fHx8YIaFBAaEHQQRDoR8fHx8fHx8fHx8fGSGhwiEHQQFBIQHBQR8fHx8fHx8fHx8fGyEDQQUhQh8fHx8fHx8fHx8fHyIIQiEfHx8fHx8fHx8fHx8CQgFCIQJDAqEfHx8fHx8fHx8fHx8hQaHBIaFDAqEhHx8fHx8fHx8fHx8fAUGhAqFBA6EfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fCA=='
const X0=-608,Z0=-1033,STEP=5,NX=139,NZ=130,HX=385,HS=1.8
export function unpack(text){
  const b=atob(text),out=[]
  for(let i=0;i<b.length;i++){const c=b.charCodeAt(i);for(let k=c&31;k>0;k--)out.push(c>>5)}
  return out
}
const GRASS=[74,84,60],SOIL=[126,123,107],SHADE=[45,60,38]
const pack=c=>(c[0]<<16)|(c[1]<<8)|c[2]
let grid
export function soilAt(x,z){
  grid??=unpack(soil)
  const u=Math.min(NX-1.001,Math.max(0,(x-X0)/STEP)),v=Math.min(NZ-1.001,Math.max(0,(z-Z0)/STEP)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,g=(p,q)=>grid[q*NX+p]/7
  return (g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
}
let shrubs
// 低木の足元は、枝の陰の濃い緑。半径2.7mの升のうち低木の割合。
function under(x,z){
  shrubs??=unpack(plants)
  const i=Math.round((x-X0)/HS),j=Math.round((z-Z0)/HS);let n=0
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(shrubs[(j+b)*HX+i+a]>4)n++
  return Math.min(1,n/5)
}
const groundTone=(x,z)=>{const t=soilAt(x,z),u=under(x,z);return GRASS.map((c,i)=>{const g=c+(SOIL[i]-c)*t;return Math.round(g+(SHADE[i]-g)*u)})}
// 敷地の外形を5m格子で切り分ける。面は1枚だけで、重ねない。
export function siteFaces(){
  const out=[],v=siteEdge.map(p=>new T.Vector2(...p))
  const cut=(poly,axis,at,keep)=>{
    const r=[]
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],p=(a[axis]-at)*keep,q=(b[axis]-at)*keep
      if(p>=0)r.push(a)
      if(p*q<0){const t=p/(p-q),c=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];c[axis]=at;r.push(c)}
    }
    return r
  }
  for(const f of T.ShapeUtils.triangulateShape(v,[])){
    const tri=f.map(i=>siteEdge[i]),lo=Math.floor((Math.min(...tri.map(p=>p[0]))-X0)/STEP),hi=Math.ceil((Math.max(...tri.map(p=>p[0]))-X0)/STEP)
    for(let i=lo;i<hi;i++){
      let col=cut(cut(tri,0,X0+i*STEP,1),0,X0+(i+1)*STEP,-1)
      if(col.length<3)continue
      const a=Math.floor((Math.min(...col.map(p=>p[1]))-Z0)/STEP),b=Math.ceil((Math.max(...col.map(p=>p[1]))-Z0)/STEP)
      for(let j=a;j<b;j++){const c=cut(cut(col,1,Z0+j*STEP,1),1,Z0+(j+1)*STEP,-1);if(c.length>2)out.push(c)}
    }
  }
  return out
}
// port.js の面へ加える。point は (x,高さ,z,色,u,v)。u=-1 は草と土の細かなむらの印。
export function siteGround(point,indices,count){
  for(const c of siteFaces()){
    const n=count();for(const [x,z] of c)point(x,.012,z,pack(groundTone(x,z)),-1,0)
    for(let k=1;k+1<c.length;k++){
      const [a,b]=c[0],[x,z]=c[k],[u,v]=c[k+1],s=(x-a)*(v-b)-(z-b)*(u-a)
      if(Math.abs(s)>1e-6)indices.push(n,n+k+(s>0?1:0),n+k+(s>0?0:1))
    }
  }
}
export const siteShade=`
  if(U.x<-.5){
    float px=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
    // 同じ模様の並びが上から見えないよう、向きと大きさの違う3枚を重ねる。
    vec2 q=mat2(.83,.557,-.557,.83)*P.xz,s=mat2(.31,-.951,.951,.31)*P.xz;
    float tuft=(texture2D(grain,q*.137).g+texture2D(grain,s*.223).r-1.)*(1.-smoothstep(.25,1.1,px))+(texture2D(grain,P.xz*.83).r-.5)*(1.-smoothstep(.06,.3,px));
    base*=1.+clamp(.30*tuft,-.24,.24);
  }`
function strip(line,sides,put){
  // sides: 中心からの距離と色。曲がり角は隣り合う向きの中間で折る。
  let last
  line.forEach(([x,z],i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],d=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return [(q[0]-p[0])/l,(q[1]-p[1])/l]}
    const u=i?d(a,[x,z]):d([x,z],b),v=i<line.length-1?d([x,z],b):u,m=Math.hypot(u[0]+v[0],u[1]+v[1]),t=[(u[0]+v[0])/m,(u[1]+v[1])/m],k=1/Math.max(.5,t[0]*u[0]+t[1]*u[1])
    const row=sides.map(([s,tone])=>put(x-t[1]*s*k,z+t[0]*s*k,tone))
    if(last)for(let j=0;j+1<row.length;j++)put.quad(last[j],row[j],row[j+1],last[j+1])
    last=row
  })
}
export function siteRoads(scene,light){
  const pos=[],col=[],index=[]
  // 交わる所で、細い道の草に混じる縁が太い道を覆わないよう、轍、枝道、幹の道、広がりの順に3mmずつ上げる。
  let y=.012
  const put=(x,z,tone)=>{pos.push(x,y,z);col.push(...(tone??groundTone(x,z)).map(v=>v/255));return pos.length/3-1}
  const tri=(a,b,c)=>{const s=(pos[3*b]-pos[3*a])*(pos[3*c+2]-pos[3*a+2])-(pos[3*b+2]-pos[3*a+2])*(pos[3*c]-pos[3*a]);if(Math.abs(s)>1e-6)index.push(a,...(s>0?[c,b]:[b,c]))}
  put.quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)}
  const road=[112,114,114],verge=[124,122,110],rut=[142,137,120]
  // 端は砕石が草に混じる淡い縁、中は灰色の舗装。
  const lanes=()=>{for(const [w,line] of [...serviceRoads].reverse()){y+=.003;const h=w/2;strip(line,w>5?[[-h-.7,null],[-h,verge],[-h+.35,road],[h-.35,road],[h,verge],[h+.7,null]]:[[-h-.6,null],[-h+.3,[102,103,101]],[h-.3,[102,103,101]],[h+.6,null]],put)}}
  for(const line of tracks)strip(line,[[-2,null],[-1.15,rut],[-.75,rut],[0,null],[.75,rut],[1.15,rut],[2,null]],put)
  lanes();y+=.003
  for(const p of aprons){const n=p.map(([x,z])=>put(x,z,road));for(const f of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))tri(...f.map(i=>n[i]))}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(index);g.computeVertexNormals()
  const m=light.material(17,null,[1,1,1],true)
  m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;','vec3 base=tint*col*(.86+.16*texture2D(grain,P.xz*.81).g+.12*texture2D(grain,P.xz*.13).r);')
  m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4
  const mesh=new T.Mesh(g,m);mesh.name='太陽光の敷地・管理用の道と轍';scene.add(mesh)
}
// 道の上には株を置かない。
const onRoad=(x,z)=>serviceRoads.some(([w,l])=>l.some((p,i)=>{
  const q=l[i+1];if(!q)return false
  const a=q[0]-p[0],b=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*a+(z-p[1])*b)/(a*a+b*b)))
  return Math.hypot(x-p[0]-t*a,z-p[1]-t*b)<w/2+.15
}))
export function siteRows(step=1){
  let s=77291
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296),rows=[]
  unpack(plants).forEach((kind,at)=>{
    if(!kind)return
    const u=rand(),v=rand(),e=rand(),f=rand(),g=rand(),bush=kind>4
    if(step>1&&g>1/step)return
    const x=X0+(at%HX+(u-.5)*.7)*HS,z=Z0+(Math.floor(at/HX)+(v-.5)*.7)*HS
    if(onRoad(x,z))return
    const w=(bush?1.55+.5*e:.95+.35*e)*Math.min(1.35,Math.sqrt(step)),h=bush?(kind>5?1.35:1)+.8*f:.35+.35*f
    rows.push(x,z,w,h,6.2831853*g*step,(bush?.60-.08*(kind-5):.68+.04*kind)+.2*e,bush?.93+.1*f:.90+.08*kind+.08*f,bush?1:0)
  })
  return rows
}
// 近い区画は細かい形、離れた区画は軽い形。同じ株の並びを使い、描く面だけを替える。
function pair(near,far){
  const g=new T.BufferGeometry(),n=near.attributes.position.count
  for(const key in near.attributes){
    const a=near.attributes[key],b=far.attributes[key],v=new Float32Array(a.array.length+b.array.length)
    for(let i=0;i<a.array.length;i++)v[i]=a.normalized?a.array[i]/(2**(8*a.array.BYTES_PER_ELEMENT)-1):a.array[i]
    for(let i=0;i<b.array.length;i++)v[a.array.length+i]=b.normalized?b.array[i]/(2**(8*b.array.BYTES_PER_ELEMENT)-1):b.array[i]
    g.setAttribute(key,new T.BufferAttribute(v,a.itemSize))
  }
  g.setIndex([...near.index.array,...Array.from(far.index.array,i=>i+n)])
  return {g,near:near.index.count,far:far.index.count}
}
export function sitePlants(scene,material,skyView,mobile){
  const rows=siteRows(mobile?2:1),tiles=new Map(),SIZE=96
  for(let k=0;k<rows.length;k+=8){
    const id=Math.floor(rows[k]/SIZE)+','+Math.floor(rows[k+1]/SIZE)+','+rows[k+7]
    if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(k)
  }
  const shape=[pair(skyView(longTuft(true)),skyView(longTuft(false))),pair(skyView(shrubTuft(1)),skyView(shrubTuft(0)))],m4=new T.Matrix4(),tint=new T.Color()
  // 敷地の全部の区画から200mより離れたら、草と低木を1つずつの束にまとめて描く。形と置き場所は遠い形と同じ。
  const centres=[...tiles.keys()].map(k=>k.split(',').map(Number)),edge=e=>Math.min(...centres.map(([a,b])=>{const x=Math.max(a*SIZE-e[12],0,e[12]-(a+1)*SIZE),z=Math.max(b*SIZE-e[14],0,e[14]-(b+1)*SIZE);return x*x+z*z})),apart=e=>edge(e)>40000
  const place=(m,list)=>{list.forEach((k,i)=>{
    const c=rows[k+2]*Math.cos(rows[k+4]),d=rows[k+2]*Math.sin(rows[k+4]),v=rows[k+5],q=rows[k+6]
    m4.set(c,0,-d,rows[k],0,rows[k+3],0,-.02,d,0,c,rows[k+1],0,0,0,1)
    m.setMatrixAt(i,m4);m.setColorAt(i,tint.setRGB(v*q,v,v*(2-q)))
  });m.computeBoundingSphere();m.matrixAutoUpdate=false;m.castShadow=m.receiveShadow=false;scene.add(m)}
  for(const bush of [0,1]){
    const list=[];for(let k=0;k<rows.length;k+=8)if(+!!rows[k+7]===bush)list.push(k);if(!list.length)continue
    const {g,near,far}=shape[bush],own=new T.BufferGeometry();for(const key in g.attributes)own.setAttribute(key,g.attributes[key]);own.setIndex(g.index);own.setDrawRange(near,0)
    const m=new T.InstancedMesh(own,material,list.length);m.name='太陽光の敷地のまわり・'+(bush?'低木':'草')+'の束'
    m.onBeforeRender=(renderer,root,camera)=>{const e=camera.matrixWorld.elements;own.setDrawRange(near,apart(e)&&!(e[13]<8&&edge(e)>202500)?far:0)}
    place(m,list)
  }
  for(const [id,list] of tiles){
    const [tx,tz,bush]=id.split(',').map(Number),{g,near,far}=shape[bush],own=new T.BufferGeometry()
    for(const key in g.attributes)own.setAttribute(key,g.attributes[key])
    own.setIndex(g.index);own.setDrawRange(near,far)
    const m=new T.InstancedMesh(own,material,list.length),reach=(bush?(mobile?26:44):(mobile?14:26))**2
    m.name='太陽光の敷地のまわり・'+(bush?'低木':'草')
    place(m,list)
    m.onBeforeRender=(renderer,root,camera)=>{
      const e=camera.matrixWorld.elements,x=Math.max(tx*SIZE-e[12],0,e[12]-(tx+1)*SIZE),z=Math.max(tz*SIZE-e[14],0,e[14]-(tz+1)*SIZE)
      const d=x*x+z*z
      // 地上から450mより先では、手前の棟と柵に隠れて見えない。リングの上からは描く。
      if(d>202500&&e[13]<8||apart(e))own.setDrawRange(near,0);else if(d+e[13]*e[13]<reach)own.setDrawRange(0,near);else own.setDrawRange(near,far)
    }
  }
}
