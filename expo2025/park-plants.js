import {registerGrove} from './venue-branches.js'
import {buildVenueNormals} from './normal-fast.js'
import {innerGrove} from './wind-inner.js'
import {southGrove} from './wind-south.js'
import {windGrove} from './wind-bed.js'
import {islandStems} from './ntt-island.js'
import {playStock} from './playground-stems.js'
import {clumpStems} from './woods-clump.js'
import {rowStems} from './woods-row.js'
import {innerStems} from './woods-copse.js'
import {entryStems} from './woods-entry.js'
import {endStems} from './jordan-end.js'
import {gardenStems} from './jordan-verge.js'
import {stems} from './park-stems.js'
import {northStems} from './park-north.js'
import {peruStems} from './peru-verge.js'
import {approachPlants} from './peru-grove.js'
const allStems=stems.concat(northStems,peruStems,approachPlants,gardenStems,endStems,entryStems,innerStems,rowStems,clumpStems,playStock,islandStems)
// いのちパーク南東・南西。地上の主幹と枝の広がりは会期測量、残る葉と株元は協会 Inochi-32 と35。
// 各7バイトは接続先、X・Z (2cm)、Y (2.5cm)、半径 (mm)、枝先の葉の相対量。
// 上部の接続、葉形・色と下草の密度は描画近似。撮影日と樹種は未同定。
// Inochi-31・30・32・33で座板のない4か所。測量の地表色と実写の外周を照合。
// X、Z、回転、半径。幹の反射中心と植穴の中心は一致しない。
export const openPlots=[
 [-68.293,146.158,0,0.9],
 [-84.087,153.637,0,0.91],
 [-41.866,131.016,0,0.87],
 [-42.511,151.847,0,0.88]
]
// Inochi-34・35。無座面の穴は06OC95982Dの低層から。上枝の接続と夏の葉量は描画近似。
openPlots.push([-27.353,171.411,0,0.89])
allStems.push([-26.159,168.796,"////AAFKAAAA/xIBQgABAP4YBD8AAgD+HgQ8AAMA/iQEOgAEAPsqBDcABQD6MAU0AAYA+jYEMgAHAP88Ai8ACADqXgkQAAkA3XQOCQAKANOEEQOhCADqUAQQAAwA3VwGCQANAN1sEQOTDQDiYAcDjA0A4mwHA5MNANNmBwOPDQDYYP0DjAgA/0MLEAATAABKEgkAFAAKWgwDiBQAAE4RA4EUAABaFgOICAAGcv0QABgAC5X6CQAZAB6u+AO6GQAZovgDsxkABaj4A7cZAA+u6QO6GQAZtAcDvhkAD674A7oZABmoAgO3CAD7QwQQACEA+EoGCQAiAPZUBwOEIgAATgIDgSIA504RA4EiAA9U/QOEIgD2VPgDhCIA7FoRA4giAOdOAgOBIgD7YAIDjAgA+28SEAArAPiQHQkALAD2rjQDuiwA9qglA7csAPuoGwO3LAAFrhsDuggA8WkEEAAxAOiHBgkAMgDinAcDsDIA55AHA6gyANOiAgOzMgDsnAwDsAgA7XQCEAA3AOGaAgkAOADYtAIDvggA+FUJEAA6APRiDgkAOwAAeAcDmjsAAHgWA5o7APFyEQOWOwDxcgIDljsAAGwMA5M7APZmDAOPOwDsfgwDnggA/2P2EABDAAB+7gkARAAAnOkDsEQACoruA6VEAA+c5AOwRAAPlt8DrEQAD5DuA6hEAPuc2gOwRAAAkOkDqAgA/VjvEABMAPxr4wkATQDsftoDnk0A+3jaA5pNAA9y2gOWCADqU/0QAFEA3WH6CQBSANNs+AOTCAD9YxUQAFQA/H4hCQBVAPuQKgOoVQDxkCUDqFUA+4obA6VVAACWOQOsCAAET/YQAFoAB1buCQBbAApm6QOPWwAUWvgDiFsA+2bfA49bAApg+AOMWwAFZtUDjwgA5Wn7EABhANWH9gkAYgDJnPMDsAgA728eEABkAOWQMQkAZQDdlj4DrGUA3ag+A7cIAAZpBBAAaAAMhgYJAGkACpwWA7BpAAqQDAOoaQAZogwDs2kACpb4A6xpAAWKBwOlaQAZqBYDt2kAD5wHA7BpAA+oFgO3CAD9aQIQAHIA/IcCCQBzAPucAgOwcwAAogwDswgA6FsCEAB2ANlvAgkAdwDTeAcDmncA2IT9A6F3AMmEAgOhdwDOfgIDnggA+1X5EAB8APhi8gkAfQDsfvMDnn0A9nLuA5Z9AABs+AOTfQD2ZvMDj30ABX7zA54IAOFjABAAgwDNfv4JAIQAv5D9A6iEAM6Q+AOoCAD7bwAQAIcA+JD+CQCIAOeo/QO3iAD2rv0DuogA9qj9A7cIAP1J9hAAjAD8UO4JAI0A+1rpA4iNAApU7gOECAACaRIQAJAABIcdCQCRABSoJQO3kQD2nCUDsJEACpYgA6yRAAWcJQOwkQAAoi8Dsw==",5448,-26.301,168.914,0.49,null])
allStems.push([-27.353,171.411,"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",5450,-27.287,171.12,0,[-27.353,171.411,0,0.89]])
allStems.push([-24.086,172.745,"///8AAJDAAAA/BICPAABAPsYADkAAgD8HgA3AAMA/CQBNAAEAPwqATIABQD8MAEvAAYA/DYBLQAHAPw8ASoACADvfQEQAAkA7agOCQAKAOC0DgO+CgDv0gkD0AoA1sb/A8kKAO/GEwPJCgDgxhMDyQgA+WH/EAAQAPR5+gkAEQD0ivoDpREA/pb6A6wIAAiLExAAFAASvyEJABUAF+Q7A9sVAAjkHQPbFQAX5CcD2xUA/tgsA9QIABGI+RAAGgAguusJABsAJt7/A9cbACHM6wPMGwAl3uYD1xsANeT5A9sbADTS2wPQCAADVQwQACEADWYsCQAiAAhsOwOTIgASeCIDmiIAEnI7A5YIAA10CxAAJgATmvUJACcAIbT1A74nACC04QO+JwAwtP8DvicADa76A7oIABFpExAALAAThx0JAC0AF6IiA7MtADWcJgOwLQAmqDYDty0AIZwnA7AIAOF3ARAAMgDinhMJADMAzKgYA7czAMy6GAPCMwDCuv8DwjMAuMAOA8UIANxy+RAAOADUle8JADkA0K7XA7o5AL2i8AOzOQDCrvUDujkA1qLrA7M5AMGu4QO6CAAIdx0QAD8AEZ4tCQBAABK6QAPCQAD+ujEDwkAAErQsA75AABLGMQPJQAASqEADt0AACMxFA8xAAPm6RQPCCAADff8QAEgACKj6CQBJAALG5gPJSQAcwAQDxUkAHNL/A9BJAAPMEwPMSQAD0v8D0EkADcb6A8lJABLA6wPFSQAS2AkD1EkADMzcA8wIAApYChAAUwAmaCQJAFQAHIQTA6FUACZsLAOTVAAweBwDmggA12P6EABYAMd++gkAWQC4kPUDqAgAEn0JEABbACaoGgkAXAA62BcD1FwAMMYSA8lcADXM+QPMCAAbaQwQAGAAM4YDCQBhADqcAwOwYQArnA4DsGEAP5YSA6xhADWQ/gOoYQA6iggDpQgA6oUBEABnAOC2FAkAaADM3g4D12gA1tgdA9RoAOrSJwPQaADl2BgD1GgAwtIOA9AIAOVTAxAAbgDWYf8JAG8AzGz/A5MIAAJsDxAAcQAHjBkJAHIAA6InA7NyAPSuGAO6cgADnBgDsHIA6qgnA7cIAAJbAxAAdwADaAcJAHgA9HL/A5Z4AA1sEwOTeAANihgDpXgACH7/A54IAAx0DRAAfQAWmhsJAH4AJroiA8J+AAjAIgPFfgActBgDvn4ACK4YA7oIAPlDBBAAgwD0SgQJAIQAEk4EA4GEAPRUBAOECADfWwMQAIcAy2//CQCIAMKEDgOhiADRfv8DnogAvX76A54IAPtp/RAAjAAah+oJAI0AFpzhA7CNABGcwwOwjQACqNwDt40A/ZbmA6wIAOqF+RAAkgDYtu8JAJMAxtLcA9CTANHG6wPJkwDa2OED1JMA0MzNA8wIABKFGBAAmAAhticJAJkANcYrA8mZACHSQAPQmQAw2DAD1AgA9G//EACdAPOQ+gkAngDvqPoDt54A9Lr1A8KeAPm6CQPCngDlnPUDsJ4A1q7/A7qeAO+iDgOzCAD0hfkQAKUA7rb0CQCmAOXq6wPepgDpzNwDzKYA1tL6A9CmAODe+gPXpgD53vUD16YA78z1A8ymAPTq/wPepgDq2OsD1AgABGECEACvABJ5AQkAsAArivADpbAAF5D6A6iwACGKBAOlsAAcivADpQ==",5451,-24.177,172.701,0.392,null])
const trees=[
 [-54.597,139.889,'//8FAARaAAAABQwERwABAAUYBD8AAgAGJAQ6AAMABzAGNgAEAAU2BzQABQACSAU0AAYAAk4GNAAHAANgCzAACAADZg4mAAkAAXEUJAAKAAJ3FiEACwAChBkdAAwA/4odHAANAPqcJBgADgD5oigVAA8A+7M0DQAQAPq5NwwAEQD6xjsGABIA+t5HAyIRAPrGTAMAEQD1zEEGABUA9NhBBQAWAPDkPQMiEAD/tzkFABgACbpHAwAPAPSuLg0AGgDwtDIKABsA0thHAwAbAOjLRwUAHQDm2FYDABoA48xABQAfANzeRwMADgD0qCcHACEA4MwkAwAOANfGLgMADQDxnCUJACQA3LMsBQAlANK6LgMAJADlrTMFACcA3LQ9AwAMAPmWGAcAKQD0nBUDACkA764QAwALAAKGJAsALAAFljMHAC0ADqJCAwAtAP+iPQMALAD1kjYFADAA8JxHAwAKAPhxIgsAMgDxczMFADMA8HI9A1UzAPB4OANOMgD/cjMDOzIA5mwuAwAyAP5sJAMeMgD3cikFADkA+nI9Ax0KAO+KJAM1CQD3dxsFADwA8IQuA0IJAA1yEANpCAAEbAYcAD8ABHIGGwBAAP9+/AsAQQDykO8GAEIA9JzjA7xCAOqc7QNaQQABivIHAEUAAJbpBQBGAAOo4wMAQAD+hAATAEgA65z8BwBJANa6AQMASADzovsOAEsA8qj6DABMAPW0/AgATQDqzBADAE0A+MD8BQBPAPnS/AMiTADhwPIFAFEA28ztAwBLAOW0/wUAUwDWxgsDAEAAC34NDABVABCQEAoAVgARnBAIAFcADagQBwBYAAO0EAMAWAD+wBADAD8ACHj8A3cHAAFUBhIAXAD0bAgPAF0A5X4MCgBeANGWHwMAXgDhhA0HAGAA0ZYGAwBgANqQFQUAYgDbnB8DA10A73AMCQBkAON+GgYAZQDgfiQDSGUA4IokAwBkAOVyFQN7XAADYAMFAGkAA3L3A5sHAPRgBwUAawDvZQgFAGwA4GwLA0UGAPlU/xQAbgDvZvsSAG8A5W/7EABwAN9x/QcAcQDRcvwDfXEAzHIGA2FwAOJ2+w4AdADbhPIDAHQA3Hn8CAB2AMx+BgMAdgDHfvIDAHYAx3j8Ayt0AOCW8gMAdADdigAGAHsA26IBA0NwANZy8gOybwDveO0DAAUAAEEQBQB/AP5IGgMABAAJPAY0AIEAC0gFMgCCAA9UAjEAgwAXZgQuAIQAGGwELQCFAB1+BSkAhgAvnAoMAIcANa4KCQCIAD/AAQMiiAA2ugwHAIoAOsYVAyKKADXMCwMihwBEtBoDAIYAIZYAFACOACGcARIAjwAgogQNAJAAG64GCQCRAA/AAwUAkgAI0vwDIpEAGLoJBQCUABfMAQMikAAjuhQFAJYAJsYaAyKPACOoAgsAmAAuwAEGAJkAMMwBBQCaADDYBgMimAAhugkGAJwAHNILAyKOACKo+QcAngAmxvcDIoYAHoQKHACgACGKEBYAoQAhjxUVAKIAIZwdEQCjACa6IwYApAAx0jMDIqMAIKgnDgCmACKzMQsApwAdujwHAKgAHcBHAwCoAA7MRwMApwApwDwFAKsALMxHAwCnACLAMwUArQAnzDMDIqYAGrQpBgCvABjMMwMAogAtqCAFALEANbQkAwCiACScKAUAswAsrjgDAKEAOqgkAwCgABiWGA4AtgAVnB0MALcAEqgiCQC4AA60JAgAuQAN0h8DIrkAA8ApAwC3AA2tLgUAvAAJtDgDALYAHMAaAwCGABuo9gsAvwAcxu0DIr8AGK70CADBAAi68gMAwQAXwPMFAMMAF8z3AyKFABSK8wkAxQASlugDAMUAE5DyBwDHABCc9QUAyAAIqPcDAMcAEqLoAwCEAB9v/AUAywAmeO0DcYMAElr9DQDNABJg+AsAzgAUZfYKAM8AEmzyBwDQAP5+3gMA0AAXeO0DOM8AHGz3A6fPABxy7QM1zgAPZfMFANUAA2zoA+DNACFs7QNfgQAbVAsbANgAJWAJFwDZAClmCxUA2gAwchUMANsASY8yBQDcAE+WPQMA2wAtgSMHAN4AJ5A9AwDaADV+GA8A4ABClhoIAOEAU6geAwDhAESiJAMA4QBEohADAOAAOYQeCgDlADqKIwgA5gBBlisFAOcARagzAwDmADGWLgMA5QBEkCYFAOoAVKItAwDZACtyAwcA7AAxfAEGAO0AOn4GAwDtADCK/AMA2AAlZRILAPAAL3IaCADxADqEKAcA8gA/lTcFAPMAQJxCAwDwACZpFgUA9QAmbCQDAAQAEjgHBQD3ACFICwMA'],
 [-16.775,179.278,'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'],
 [-68.335,146.17,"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",5400],
 [-84.191,153.567,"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",5415],
 [-41.733,131.007,"///zAAInAAAA8wwCIwABAPESAiIAAgDuHgIgAAMA7DAGHAD///8A/iMABQD/DP4gAAYAABL9HwAHAAUe/R0ACAAFMAEZAP//+wAEIQAKAPsMBB0ACwD8EgUcAAwA/B4GGwANAP0wBxgABADpSAYSAA8A6E4JDgAQAOVUCwwAEQDWZQoJABIAt34MAwASAMF++AMAEQDaZhoDOhAA6VkOBQAWAOlmGgMKDwDlVPMJABgA4lntBwAZANVm4wM5GQDkYOgDmxkA5GDeA2cYAOdX6wUAHQDuYN4DjwQA72YFKgAfAOx4ByUAIADohAoiACEA4ZAGFAAiAN6WBhIAIwDbnAQRACQA16ICDwAlANKoAAoAJgDMrQAHACcAvMD9AwAnALy0BwMAJgDHuvMFACoAwcbuAwAlANauAwkALADWugkFAC0A2sYLAwAsANW0AQcALwDVwPcDAC8Ay8z8AwAkAN2o/wYAMgDkwO0DACMAxrQRAwAiANii+AcANQDQwN4DAiEA55YQGQA3AOacEBQAOADmohQSADkA5acZCQA6AOWxKQYAOwDqxj0DADoA37oaAwI5AOmoFw8APgDytBgMAD8A98YaBgBAAPjeGgMAPwD6wBEJAEIAAMYMBgBDAAfMBgMAQwAC2PwDAEIA+NgLAwA+AOy6HgUARwDqxiQDADgA7q4GAwA4AOm6CwMANwDzpxkNAEsA+7AnCABMAP66MQcATQD+xjMDAE0ACMZCAwBLAATGGwcAUAAI0iQDAFAAB9gQAwAgAOaHAAoAUwDglu4HAFQA5KjjAx5UANCi3gMCHwDyePcNAFcA6onpCwBYAOaO5AgAWQDblNwFAFoA0JbPAwBZAOKX2gUAXADVqMoDAFgA6ajKAwkJAAc8AjQAXwAGSAEyAGAAB00AMQBhAANsAioAYgAIfgobAGMACYQMGQBkABCQDBUAZQAUlQwPAGYAGK4bDABnABjAKAgAaAAX2D0DAGgAK9guAwBnACG6IQUAawAwxiQDAGYAJaIGAwBlABGiEA0AbgASrg4MAG8AFbQLCQBwAB7G/QUAcQAg2PcDAHAAGMAOBQBzABvMFQMAbwAOxgMFAHUAEdL8AwBkAAiWGQoAdwAOoiEJAHgAFqspBwB5ACuuOAMAeQAhwD0DAGMAFpAIBgB8ACqi9wMAYgAAcgAeAH4A/n78HAB/APuK9xgAgAD7kPcWAIEA+Jb1FACCAPii8RIAgwD5rOcMAIQA9rLiCgCFAPO/2wcAhgDp0soDAIYA7czcBQCIAOTY3gMAhQDztMoDEIQADMDKAwiDAPqu7QsAjAD4uu0IAI0A+NLmBQCOAP3k3gMAjAD/uuMFAJAAAsbZAwCCAOWu4wUAkgDfutkDAIEAC6j7BgCUAA6u+wUAlQAMwPIDAIAAApzjBgCXAAyoygMHfwAMj/cLAJkAFZXxCACaACqc6AMAmgAgotQDAJkAEpv0BgCdABu06AMAfgD8fvcHAJ8A/YftBQCgAAKQ2QMAYQAHUvsTAKIABlb0EACjAAdg6Q0ApAAJaNkFAKUADHjKA2CkAAJx2QcApwD4eM8DSacA/YTKAwGkABZ41ANppAAIct4FAKsADH7UA3CjAABc6QUArQD4Zt4DcqIABlb3CQCvABFm6AUAsAAgeN4DK68A+2btBQCyAPhy4wNOogACbO0DPGAAAFT+BwC1AO5s7gUAtgDkeOgDR18AEFoaBwC4AA9sKQUAuQASeDMDAA4A/UgMGwC7AP1gCxYAvAD+chAUAL0A+nwbDAC+APeDHwsAvwDvkikIAMAA1qIuAwDAAO+WOAMAvwD5iC4FAMMA/oo9AwC+AAiEKQMAvQACihMMAMYABKIkCQDHAA2zNAUAyAASukIDAMcABKovBQDKAAWrNQUAywAIqEIDAL0AB30VBQDNABGEGgMAuwD8TREKAM8AAl8kBwDQAP5yQgMAzwDuWh8DAA==",5437],
 [-42.305,151.911,"///vAPcjAAAA8Az3IAABAOwS9h8AAgDkHvgdAAMA3jD8GQD///YA8xoABQD2DPQYAAYA9xLxFwAHAPce7RUACAD4MOgTAP//+gD3HAAKAPoM9xkACwD8EvYYAAwAAh72FgANAAQw9RQA///zAP8eAA8A8wz/GwAQAPESARoAEQDyHgQYABIA8zAGFgD///oA/x0AFAD6DP8aABUA+xIBGQAWAPweBRcAFwD9MAoVAP///QADHQAZAP0MAxoAGgD/EgUZABsABR4GFwAcAAowBhUABADWSPkVAB4A0k33FAAfAMZU/AMhHwDYZuoQACEA1mzmDQAiANV32wgAIwDVfs8DACMA1IrTBQAlANCWygMAIgDUcuQJACcAy37jAwAnANWQ3AUAKQDVnNQDCCEA2nLiBwArANuK3gUALADfltkDBSEA2WzsBgAuAN9y7QMALgDQePIDAB8AxlTtAxIeANBUBgMcCQD3NugbADMA9VTZEQA0APNg1A0ANQDzZtMLADYA8WzTCQA3AO5+ywUAOADukMADNjcA73jUBQA6APiK2QMANgACeMUDADUA73LGBQA9AOmEuwMANAD0YM8HAD8AAmzAAwA/APBrxQUAQQDucrsDADMA/k7nDwBDAAdm3gkARAAJctgHAEUAEYTKAwBFAAZ9zwUARwAChMUDAEMA/XLdBgBJAP142QMASQAChNkDADMA60jqBwBMAOla7QMUTADkWuMDEgkA5EjoDABPANxU4woAUADGZtkDAFAA2WXQBgBSANpmwAMAUgDVcsoDAA4AAkLuEwBVAANg7BAAVgAGZuwOAFcACHLpDABYAAd46QsAWQAIfuoJAFoAB6jeAwBaABGQ8gMQWQD4iu0DAVgADXfrBQBeABt+8gMAVwARcvIDAFYA+HLtBQBhAOmE6AMADgACSPwNAGMA/lr9CwBkAAFmAQcAZQACeAEDAGUAAn4LAwBkAPpm/AYAaAD4fvwDAA4ACkL0BgBqABta9wMBEwDyNgYlAGwA60L/FABtAOZO/RMAbgDjbPwQAG8A33j8DgBwANKL6QUAcQDQnOMDL3AA4H76CQBzAOmW7QMAcwDglvcFAHUA5KjtAwBwAMuQ/AMAcADahAsDAGwA7kIKHQB5AO5IDBwAegDuZg0ZAHsA73gLFgB8AO1+DBQAfQDrigsQAH4A7JALCQB/AO2WDwcAgADzohADFoAA6agaAy1/AO6bBAUAgwDpogEDAX4A85YFCQCFAPei/ggAhgD9uvwDAIYAB7roAwB+AOGWCAUAiQDaogYDAH4AAqgVAwB9AN+QGgMBfQDvhAoIAI0A9pX8BQCOAPic8gMAjQAClgsDF3wAAo8CBwCRABGoAQMAkQAHnPIDIXsA5HgaAwF6AO1NEAUAlQDkVBoDC3kA31QLAw8YAP42DB4AmAD+QhQTAJkA/logDwCaAPlsLQUAmwD5fjgDAJoA/GYhCwCdAPN4HwMAnQD6cigJAJ8A934tBQCgAPSKLgMAnwADfi0FAKIADYouAwCfAOp+LgMAmgAIZikDAJkA/kgaBwCmAAhaKQMTpgD0VCkDE5gAATwOFgCpAAZOERQAqgALbBsOAKsAEHIeBwCsABx+LgMArAAqhB8DAKsACXIcCgCvAAOEHAYAsAD9ih8DALAAB5YVAwCvAAl+GAUAswAMihADAKsAEX4bBQC1ABGKHwMAqgARWBsIALcAFlokAxW3ABVfHwYAuQAWZiQDALkAJXIkAwCqAAJaCwMTqQAMRBYFAL0AFkgfAwAdABFCBxkAvwASVAYVAMAAFVoIFADBABdsCg8AwgAbeAwJAMMAJ5AHBQDEADSiBgMJwwAbkBUDAMIAFn4FCADHAAyQAQMIxwAbivwDAMcAFpb8AwDBAClyCwkAywA0fgoFAMwAPooGAwDLADOECAUAzgA+lvwDAMAAEWD8AwC/ACZYAwYA0QAvWgEDIdEAL2YBAwC/ABtaFQMT",5447]
]
import {polandIsland} from './poland-island.js'
allStems.push(...polandIsland)
export function localPlant(x,z){
 if(x>=-46&&x<=-36&&z>125&&z<152){
   for(const s of stems)if(x===s[4]&&z===s[5])return true
 }
 if(x>=-85&&x<=-41&&z>130&&z<154){
   for(let n=2;n<trees.length;n++)if(x===trees[n][0]&&z===trees[n][1])return true
 }
 return x===-54.573&&z===139.986||x===-16.801&&z===179.193
}
// 第164回の追加株のうち、斜面側の根の下面が出る箇所だけ。キーは原番号×65536＋根節、値はmm。
const measuredRootDepth={61734912:25,309002240:7,63504384:8,310247424:33,18939904:16,34275328:6,250937344:12,41418752:22,49086464:18,50266112:5,55771136:7,64290816:10,65339392:50,80609291:34,88735744:4,136380416:15,137101312:79,167247872:125,189857792:46,221839360:6,221839371:13,250478592:100,265879552:9,284098560:10,287834112:48,288751616:68,290127872:85,297074688:62,310312960:26,325648384:13,325779456:52,329711616:20}
export function measuredPlants(T,scene,mat){
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const tau=2*Math.PI
 const summerSize={5317:0.96,5311:1.04,5314:1.15,5315:1.03,5319:1.11,1:1.25,5:1.18,7:1.02,5437:1.04,52:1.14,5447:1.06,5400:1.18,5395:1.01,5456:0.885}
 // 遠景も同じ節と枝の接続を使い、見えない細片だけをまとめる。
 // 初期の粗い株を順に作る間だけ、作業領域を使い回す。形状の共有や解像度の変更はしない。
 let scratch,indexSpace
 function workspace(size){
   return {pos:new Float32Array(size),rgb:new Uint8Array(size),xyz:new Int16Array(size)}
 }
 function shape(n,code,far,wind=null,base=null){
   const row=wind||(n>=trees.length?allStems[n-trees.length]:null),plot=row?(wind?.[6]===35?undefined:row[7]):openPlots[n-2],id=row?row[3]:trees[n][3]
   // 先行の株数が異なる場合もこの3株の葉と下草の並びを保つ。
   const southSeat=id===5448||id===5450||id===5451
   if(southSeat)n=id
   const stall=row&&id>=5278&&id<=5298
   const jordan=row&&row[5]>0&&id>=3623&&id<=3646
   // 実測高木では1節7バイトのまま、高さは1/16m、水平は2.5cm刻み。
   const tall=wind?.[6]===35
   const entry=tall||row?.[6]===34
   const grove=entry||jordan||id===3632||id===3637||id===3641
   const peru=grove||id===4325||id===4327
   const north=row&&(id>5300||id===5205||stall)
   let seed=id||(n?5456:5395)
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   // 横に広い樹冠は株元を動かさず、X/Zの記録原点を整数で戻してから長さに換算。
   const shiftX=tall?(wind[7]??0):0,shiftZ=tall?(wind[8]??0):0
   const data=atob(code),byte=i=>data.charCodeAt(i),pts=[],children=[]
   for(let j=0;j<data.length;j+=7){
     const parent=byte(j)+256*byte(j+1)
     const unit=(tall||id===4769||id===4772||id===4766||id===4760||id===4758||id===4771||id===4777)?.025:.02
     const p=V(((byte(j+2)<<24>>24)+shiftX)*unit,byte(j+3)*(tall?1/16:grove?1/24:id===5319||id===5282||peru?1/32:.025),((byte(j+4)<<24>>24)+shiftZ)*unit)
     children.push(0)
     if(parent!==65535)children[parent]++
     pts.push([parent,p,byte(j+5)*.001,byte(j+6)/255])
   }
   const unit=tall?32767/16:grove?2979:id===5319||id===5282?3640:4681
   let buffer=indexSpace??new Uint32Array(16384),maxIndex=0
   const ix={length:0,push(){
     const end=this.length+arguments.length
     if(end>buffer.length){
       const grown=new Uint32Array(buffer.length*2)
       grown.set(buffer)
       buffer=grown
     }
     for(let i=0;i<arguments.length;i++){
       const v=arguments[i]
       if(v>maxIndex)maxIndex=v
       buffer[this.length++]=v
     }
     return end
   }}
   let used=0
   let {pos,rgb,xyz}=scratch??workspace(24576)
   // 夏の樹冠。会期測量の枝の接続を残し、春の点群で葉が写らない小枝も含めて萌芽後の姿を描く。
   // いのちパーク。値は房の大きさ。葉の枚数と向き・色は描画近似、実測の樹種ではない。
   const summer=summerSize[id??(n?5456:5395)]
   function lamina(a,turn,L,w,up,c,f){
     if(far){
       blade(a,turn,L,w,up,c,f,true)
       return
     }
     const co=Math.cos(turn),si=Math.sin(turn)
     const slope=.83*rand()-.415
     const d=V(L*co,up,L*si),v=V(-si,slope,co).multiplyScalar(w)
     const knee=a.clone().addScaledVector(d,.36).addScaledVector(axis,w*.34)
     const top=a.clone().addScaledVector(d,.72).addScaledVector(axis,w*.29)
     const k=point(a,c,.65*f)
     point(knee.clone().add(v),c,.85*f)
     point(knee.clone().addScaledVector(axis,w*.28),c,1.13*f)
     point(knee.clone().addScaledVector(v,-.87),c,.97*f)
     point(top.clone().addScaledVector(v,.71),c,.91*f)
     point(top.clone().addScaledVector(v,-.69),c,1.02*f)
     point(a.clone().add(d),c,(1.02+.14*rand())*f)
     ix.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+5,k+3,k+2,k+4,k+5,k+4,k+6,k+5)
   }
   function shoot(a,b,d,light,i){
     const crown=Math.min(1,Math.max(0,(b.y-2.1)*.64))
     const phase=rand()*tau
     const vigor=(.78+.22*rand())*(.84+.16*crown)*(.94+Math.min(.18,light*.46))*summer
     const m=vigor>.72?3:2
     const tone=rand()
     const dark=tone<.26?[76,116,49]:tone<.63?[94,140,53]:[116,149,63]
     const lit=tone<.46?[128,163,64]:[159,171,72]
     for(let j=0;j<m;j++){
       // 同じ節と方位を両距離で使う。太い主枝に沿う部分から隣の房まで空を通す。
       seed=15131*(i+1)+53087*(n+2)+18013*j
       const t=1-(m-1-j)*Math.min(.29,.152/a.distanceTo(b))
       const angle=phase+j*2.399+.32*rand()
       const tip=a.clone().lerp(b,t)
       const end=tip.clone().addScaledVector(d,vigor*(.094+.115*rand()))
       end.x+=Math.cos(angle)*vigor*(.089+.109*rand())
       end.z+=Math.sin(angle)*vigor*(.089+.109*rand())
       end.y+=vigor*(.016+.111*rand())
       const mode=far===2||far&&m===3&&j===0
       const count=far?(mode?2:3):vigor>.8?6:5
       const size=far?(mode?1.94:1.68):1
       const reach=Math.min(1.24,.37+.73*vigor)
       // 葉柄は細枝の中心から伸ばす。
       rod(tip,end,.0032,.00155,bark,3)
       for(let u=0;u<count;u++){
         const s=(u+1)/count,turn=angle+2.399*u+.37*rand()
         const joint=tip.clone().lerp(end,s)
         const col=rand()<.09+.17*s+.12*crown?lit:dark
         const k=size*reach*(.81+.38*rand())
         lamina(joint,turn,.105*k,.034*k,(.070-.149*rand())*k,col,(.71+.37*rand())*(.88+.14*crown))
       }
     }
   }
   // 末端の葉をつなぐ直径6.4mm以下の補助枝のみ。測った幹と枝、葉は全距離で残す。
   const twigs=far&&row&&playStock.includes(row)?[]:null
   function point(p,c,f){
     if(used===pos.length){
       const m=workspace(used*2)
       m.pos.set(pos);m.rgb.set(rgb);m.xyz.set(xyz)
       pos=m.pos;rgb=m.rgb;xyz=m.xyz
     }
     const k=used
     pos[k]=p.x;pos[k+1]=p.y;pos[k+2]=p.z
     // 法線にはFloat32を使う。位置の量子化は丸め前の座標から行う。
     xyz[k]=Math.round(p.x*unit);xyz[k+1]=Math.round(p.y*unit);xyz[k+2]=Math.round(p.z*unit)
     rgb[k]=Math.min(255,c[0]*f);rgb[k+1]=Math.min(255,c[1]*f);rgb[k+2]=Math.min(255,c[2]*f)
     used+=3
     return k/3
   }
   const axis=V(0,1,0),east=V(1,0,0)
   function rod(a,b,ra,rb,c,sides,faces=ix){
     const d=b.clone().sub(a)
     if(d.lengthSq()<.000029)return
     d.normalize()
     const h=V().crossVectors(d,Math.abs(d.y)>.85?east:axis).normalize(),v=V().crossVectors(d,h)
     const start=used/3
     for(let j=0;j<sides;j++){
       const angle=j*tau/sides,k=start+2*j,l=start+2*((j+1)%sides)
       const u=h.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle))
       const f=.83+.28*rand()
       point(a.clone().addScaledVector(u,ra).addScaledVector(d,-.3*ra),c,f*(a.y<.05?.54:.98))
       point(b.clone().addScaledVector(u,rb).addScaledVector(d,.32*rb),c,f)
       faces.push(k,l,k+1,l+1,k+1,l)
       if(far!==2&&j>=2)faces.push(start,start+2*j,start+2*j-2,start+1,start+2*j-1,start+2*j+1)
     }
   }
   function blade(a,angle,len,w,up,c,f,fold=false){
     const h=V(Math.cos(angle),0,Math.sin(angle))
     const d=h.clone().multiplyScalar(len).addScaledVector(axis,up)
     const side=V(-h.z,.38*rand()-.19,h.x).multiplyScalar(w)
     const m=a.clone().addScaledVector(d,.47).addScaledVector(axis,.25*w)
     const k=point(a,c,.56*f)
     if(far===2||peru&&far||fold){
       point(m.clone().add(side),c,.83*f)
       point(m.clone().sub(side),c,.94*f)
       point(a.clone().add(d),c,(.88+rand()*.27)*f)
       ix.push(k,k+1,k+3,k,k+3,k+2)
       return
     }
     point(m.clone().add(side),c,.83*f)
     point(m.clone().addScaledVector(axis,.34*w),c,1.07*f)
     point(m.clone().sub(side),c,.94*f)
     point(a.clone().add(d),c,(.88+rand()*.27)*f)
     ix.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3)
   }
   // 上下を追跡した幹を滑らかにつなぐ。分岐で親と同じ太さの子を複製しない。
   const bark=id===4746?[126,123,110]:id===4769?[125,118,104]:id===4772?[120,114,102]:id===4766?[119,111,97]:id===4773?[136,126,107]:id===4776?[118,111,92]:id===4764?[114,105,83]:id===4765?[109,101,81]:id===4760?[122,115,102]:id===4761?[132,115,86]:id===4757?[119,110,92]:id===4758?[119,115,101]:id===4756?[111,102,82]:id===4777?[137,135,114]:id===4771?[145,139,125]:id===4759||id===4775?[117,105,86]:id===4763?[134,131,117]:id===747?[127,112,96]:id===774?[174,164,151]:id===803?[120,111,102]:id===785?[142,133,117]:id===771?[119,105,93]:id===760?[175,165,151]:id===739?[119,106,88]:id===769?[142,125,109]:entry?(id===874?[109,89,78]:id===3616?[140,124,110]:[130,115,96]):id===3635?[147,143,131]:id===3623?[111,99,89]:id===3631?[110,89,64]:jordan?(id===3633?[91,77,65]:id===3644?[142,130,119]:[133,121,103]):id===3637?[105,97,81]:id===3641?[175,161,139]:peru?[152,147,132]:stall?[165,151,137]:row?[181,157,140]:plot?[187,159,135]:n?[168,143,125]:[166,146,121]
   const forks=pts.map(()=>[]),branchStart=new Map()
   for(const [j,[id]]of pts.entries())if(id!==65535)forks[id].push(j)
   function spine(k){
     const [,p,r]=pts[k],kids=forks[k]
     for(const child of kids){
       const ids=[k,child]
       while(forks[ids.at(-1)].length===1)ids.push(forks[ids.at(-1)][0])
       const last=ids.at(-1)
       const rr=kids.length===1?r:Math.min(r,pts[child][2]*1.22)
       const m=far?3:rr>.029?10:rr>.013?7:rr>.007?5:plot||row?3:4
       // 実測樹の根元は幹の測点と地面の照会位置が異なる。株を動かさず、最下段の円周だけを斜面へつなぐ。
       // 光の広場の三株は独立した遊具用の植込みの高さで取り付け済み。
       const foot=base?.park?.stemHeight&&pts[k][0]===65535&&id!==4741&&id!==4748&&id!==4749
       let u
       const first=used/3
       const nodes=ids.map((i,j)=>{
         const p=pts[i][1].clone()
         if(j>0&&j<ids.length-1){
           p.multiplyScalar(.70).addScaledVector(pts[ids[j-1]][1],.15).addScaledVector(pts[ids[j+1]][1],.15)
         }
         return p
       })
       branchStart.set(last,nodes.at(-2))
       const profile=ids.map((i,j)=>j?Math.min(rr,pts[i][2]):rr)
       for(let j=0;j<ids.length;j++){
         const tangent=nodes[Math.min(j+1,ids.length-1)].clone().sub(nodes[Math.max(0,j-1)]).normalize()
         if(!u)u=V().crossVectors(tangent,Math.abs(tangent.y)>.85?east:axis).normalize()
         else u.addScaledVector(tangent,-tangent.dot(u)).normalize()
         const v=V().crossVectors(tangent,u)
         const center=nodes[j].clone().addScaledVector(tangent,j===0?-.34*rr:j===ids.length-1?.31*profile[j]:0)
         if(!j&&wind&&entry&&n===40000+id&&pts[k][0]===65535)center.y-=(measuredRootDepth[id*65536+k]||0)*.001
         const radius=profile[j]
         for(let l=0;l<m;l++){
           const a=l*tau/m,spoke=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
           const variation=1+.21*(rand()-.5)+.078*Math.sin(6*a+j*.19+child)
           const q=center.clone().addScaledVector(spoke,radius*(.95+.1*rand()))
           if(foot&&!j){
             const level=base.park.stemHeight(base.x+q.x,base.z+q.z),h=level-base.y
             // 地表から見える隙間を塞ぐ。深く埋まる側も次の節との間隔を保つ。
             const cap=nodes[1].y-profile[1]*Math.hypot(tangent.x,tangent.z)*1.06-.014
             // 急な下りの三角断面では谷側の節を浅く差し、斜辺の埋め込み過ぎを避ける。
             if(q.y>h-.025)q.y=h-(m===3&&level>0&&h<-.065&&q.y>h ? .007 : .029)
             else if(q.y<h-.075)q.y=Math.max(q.y,Math.min(h-.048,cap))
           }
           const next=point(q,bark,variation*(center.y<.08?.52:1))
           if(j){
             const b=l===m-1?next+1-m:next+1
             ix.push(next-m,b-m,next,next,b-m,b)
           }
         }
       }
       if(foot&&m===3){
         // 中景の長い辺が小さな谷をまたぐ場合は、辺の途中も土に接するようにする。
         for(let l=0;l<m;l++){
           const i=3*(first+l),k=3*(first+(l+1)%m)
           let d=0
           for(const t of [.25,.5,.75]){
             const s=1-t
             const level=base.park.stemHeight(base.x+pos[i]*s+pos[k]*t,base.z+pos[i+2]*s+pos[k+2]*t)
             // 盛土の端は舗装の23mm下に回り込んでいる。
             d=Math.max(d,pos[i+1]*s+pos[k+1]*t+base.y-level+(level===0 ? .025 : .016))
           }
           if(d>0)for(const j of [i+1,k+1]){
             pos[j]-=d
             xyz[j]=Math.round(pos[j]*unit)
           }
         }
       }
       const end=used/3-m
       if(far!==2||k<8)for(let j=2;j<m;j++)ix.push(first,first+j,first+j-1,end,end+j-1,end+j)
       spine(last)
     }
   }
   for(const [j,[id]]of pts.entries())if(id===65535)spine(j)
   // 182-1の低木の支柱。手前側は円弧、奥は草に隠れた径を含む描画近似。
   if(id===3631){
     rod(V(0.1894,-0.0119,0.2321),V(-0.0035,0.6940,0.0362),0.032,0.032,[166,146,114],far?5:8)
     rod(V(-0.2071,-0.0284,-0.2095),V(0.0367,0.6810,0.0636),0.025,0.025,[166,146,114],far?5:8)
   }
   for(const [i,[parent,b,r,light]]of pts.entries()){
     if(parent===65535)continue
     const a=branchStart.get(i)

     if(children[i]||b.y<(peru?.26:1.57))continue
     const d=b.clone().sub(a).normalize()
     seed=i+8191*(n+2)
     const leaf=stall?light>(id===5292?.085:id===5282?.008:id===5286?.013:.056):north?light>(id===5320?.051:id===5317?.063:.039):row?light>(id===53||id===57?.071:id===7?.068:.031):plot?light>(id===5447?.039:id===5437?.021:id===5415?.11:.062):n?light>.169:light>.018
     if(summer&&b.y>2.45&&a.y>2.12){
       shoot(a,b,d,light,i)
       continue
     }
     if(far&&!leaf)continue
     const tuft=id===4325&&b.y<1.94||id===3646||id===3631
     for(let j=0;j<(far?2:peru&&!tuft?3:row?leaf?4:2:leaf?5:3);j++){
       const t=.24+j*(far?.55:peru&&!tuft?.345:row?.226:.176),angle=rand()*tau,tip=a.clone().lerp(b,t)
       const end=tip.clone().addScaledVector(d,.096+.095*rand()).addScaledVector(V(Math.sin(angle),.46,Math.cos(angle)),.067+.056*rand())
       const lowTip=(id===4769||id===4772||id===4766||id===4773||id===4776||id===4764||id===4765||id===4760||id===4761||id===4757||id===4758||id===4756||id===4777||id===4771||id===4759||id===4775||id===739||id===769||id===740)&&b.y<2.18
       if(lowTip)end.lerp(tip,id===4758&&b.x<-.37&&b.z>.18?.76:.46)
       if(id===4746)end.lerp(tip,.67)
       if(id===3632&&b.y<2.12&&b.z< -1.06&&b.x>.57){
         end.z=tip.z+Math.abs(end.z-tip.z)
       }
       if(id===3641&&b.y<2.12&&b.z>.64&&b.x>.74){
         end.z=tip.z-Math.abs(end.z-tip.z)
       }
       if(id===3639&&b.y<1.90&&b.z>1.62)end.z=tip.z-Math.abs(end.z-tip.z)
       // 端の小枝と葉は測量した下層の内側へ向ける。歩行帯へ張り出す推定分だけを戻す。
       const westTip=id===3631&&b.x<-.27&&b.z>.18
       const northTip=id===4325&&b.y<1.74&&b.z<-.4&&b.x>-.02
       if(westTip)end.x=tip.x+Math.abs(end.x-tip.x)
       if(northTip)end.z=tip.z+Math.abs(end.z-tip.z)
       rod(tip,end,.0032,.00155,bark,3,twigs||ix)
       if(!leaf)continue
       const count=far?3:tuft?7:row?3+Math.floor(rand()*2+light*5):(plot?3:n?2:5)+Math.floor((plot?3:5)*light+rand()*2)
       for(let u=0;u<count;u++){
         const joint=tip.clone().lerp(end,(u+1)/count)
         const green=rand()<(southSeat?.91:entry?(id===874?.38:id===-36151?.56:.78):peru?(jordan?(id===3631?.78:id===3642?.62:id===3646?.46:id===3644?.68:.81):id===4327?.61:grove?id===3641?.58:.86:.91):stall?id===5292?.34:id===5278?.81:.68:north?id===5205?.68:id===5320?.82:id===5319?.73:.47:row?id===53||id===57?.89:id===5?.65:.42:id===5447?.16:id===5437?.33:plot?.89:n?.29:.82)
         const turn=angle+u*2.396
         blade(joint,westTip?Math.asin(Math.sin(turn)):northTip?Math.acos(Math.cos(turn)):id===3639&&b.y<1.90&&b.z>1.62?-Math.acos(Math.cos(turn)):id===3632&&b.y<2.12&&b.z< -1.06&&b.x>.57?Math.acos(Math.cos(turn)):
           id===3641&&b.y<2.12&&b.z>.64&&b.x>.74?-Math.acos(Math.cos(turn)):turn,(.042+.041*rand())*(southSeat?(far?2.32:1.42):lowTip?1.09:entry?(id===874?(far?2.93:1.81):(far?2.23:1.48)):id===3632?(far?2.084:1.468):tuft?(far?2.22:1.74):peru?(far?1.73:1.16):far?1.59:n?1:1.15),(.015+.017*rand())*(southSeat?(far?2.48:1.59):lowTip?1.31:entry?(id===874?(far?3.64:2.27):(far?2.83:1.65)):id===3632?(far?2.41:1.5):tuft?(far?2.58:1.83):peru?(far?1.92:1.14):far?1.85:n?1:1.14),.027-.066*rand(),entry?(green?(id===874?[116,123,66]:[126,149,72]):(id===874?[144,102,72]:[159,135,67])):id===3646?(green?[119,155,54]:[150,158,63]):green?(tuft?[108,149,51]:[122,159,61]):[182,146,64],.64+.5*rand())
       }
     }
   }
   // 低い葉群の開きと草丈。座板・脚から離し、葉元は植樹穴内の土へ埋める。
   const rise=id===5292?.114:id===5282?.085:0
   if(rise){
     const m=24,base=point(V(0,rise,0),[78,65,39],.7)
     for(let i=0;i<4;i++)for(let j=0;j<m;j++){
       const t=j*tau/m,r=[.205,.39,.592,.775][i],h=[rise,.063,.031,.008][i]
       const a=point(V(r*Math.cos(t),h,r*Math.sin(t)),[81,69,44],.7+.24*Math.cos(11*t+i))
       const b=j===m-1?a-m+1:a+1
       if(i)ix.push(a-m,b,a,a-m,b-m,b)
       else ix.push(base,b,a)
     }
   }
   if(plot){
     // 231-0では案内板と反対側、230-2ではカメラから奥側、232-3はほぼ土、233-2は外周まで草。
     const origin=row||trees[n],dx=plot[0]-origin[0],dz=plot[1]-origin[1],R=plot[3]
     // Inochi-31。器具外径に20mmを加えた円内と重なる葉だけを除く。
     // 中心は5400の幹からの差分。平面上で葉を2本の斜辺で挟む。
     const lamps=id===5400?[[-.392,-.166,.0895,.1062],[-.055,.533,.090,.0922],[.355,-.268,.0965,.1092]]:null
     function clips(q,t,k,w,tip){
       const c=Math.cos(t),s=Math.sin(t)
       for(const [x,z,r,top]of lamps){
         const u=x-q.x,v=z-q.z
         if(u*u+v*v>(r+k)**2)continue
         const a=u*c+v*s,b=Math.abs(v*c-u*s)
         // 上半分の三角形の内部、または斜辺までの距離が半径以内。
         const m=.25*k
         if((a-m)**2+Math.max(0,b-w)**2<=r*r)return true
         for(const origin of [0,k]){
           if(origin===k&&tip>top)continue
           const dx=m-origin
           if(a>=Math.min(m,origin)&&a<=Math.max(m,origin)&&b<=w*(a-origin)/dx)return true
           const d=Math.min(1,Math.max(0,((a-origin)*dx+b*w)/(dx*dx+w*w)))
           if((a-origin-d*dx)**2+(b-d*w)**2<=r*r)return true
         }
       }
       return false
     }
     const amount=id===5205?182:id===5317?353:id===5311?168:id===5437?10:id===5415?289:236
     for(let i=0;i<(far?Math.ceil(amount*.36):amount);i++){
       seed=(i+401)*31337+id
       const a=tau*rand(),r=R*(id===5205?.149+.726*Math.sqrt(rand()):north?.114+.778*Math.sqrt(rand()):.129+.724*Math.sqrt(rand())),s=Math.sin(a),c=Math.cos(a)
       const cover=id===5205?Math.min(1,.19+1.3*r/R+.18*c):id===5317?Math.min(1,1.055-.35*Math.max(0,c+.28*s)):id===5400?Math.max(.018,.35-.54*c-.29*s):id===5415?Math.max(.064,.52+.54*s):1
       if(rand()>cover)continue
       // 218-3。中心に低い草をまばらに残し、外縁の草を補う。突起が見える北東部は開ける。
       if(id===5205&&(dx+r*c-.54)**2+(dz+r*s+.68)**2<.167**2)continue
       const base=V(dx+r*c,.008,dz+r*s)
       const h=(.47+.61*rand())*(id===5205?(.066+.089*(1-r/R))*(1+.36*c):id===5317?.376*(1.11-.59*r/R+.18*s):id===5311?.186:id===5400?.247:id===5415?.084:id===5450?.152:id===5447?.113:.061)
       for(let j=0;j<(far?3:8);j++){
         const t=a+2.391*j,k=north?Math.min(R-r-.033,.061+rand()*.102):.035+rand()*.058
         const q=base.clone().add(V(.047*(rand()-.5),0,.047*(rand()-.5)))
         const w=(.005+.006*rand())*(far?1.84:north?.84:1)
         const edge=V(-w*Math.sin(t),0,w*Math.cos(t))
         const m=q.clone().add(V(.25*k*Math.cos(t),h*(.27+.45*rand()),.25*k*Math.sin(t)))
         const end=q.clone().add(V(k*Math.cos(t),Math.max(.027,m.y+h*(.45*rand()-.14)),k*Math.sin(t)))
         const v=north?.68+.42*rand():.93+.62*rand()
         if(lamps&&clips(q,t,k,w,Math.min(m.y,end.y)))continue
         const o=point(q,[46,73,18],v)
         point(m.clone().add(edge),[97,143,34],v)
         point(m.clone().sub(edge),[121,155,41],v)
         point(end,[157,176,67],v)
         ix.push(o,o+1,o+2,o+1,o+3,o+2)
       }
     }
   }else if(!peru)for(let i=0;i<(row?far?37:109:far?72:168);i++){
     seed=(i+173)*107979+(n+1)*831713
     const a=tau*rand(),r=.25+.566*Math.sqrt(rand())
     const x=r*Math.cos(a)*(stall?.932:1),z=r*Math.sin(a)*(stall?.932:1)
     // 実測座板の支持脚と水平材に寄せない。
     const slot=(row?a-row[6]:a+(n?.392:.15))*6
     const limit=stall?.827:Math.cos(slot)>.53?.838:.952
     const f=.48+.34*(1+Math.sin(a*3+.7))*.5+.3*rand()
     const cover=north?(.61+.31*Math.cos(a-(id===5320?-1.64:id===5319?-2.44:id===5314?.36:2.47))):row?(.54+.34*Math.cos(a-(id===53?-.82:id===57?.77:id===52?-2.11:id===1?1.9:id===3?.31:id===5?-1.7:0))):n?1:.57+.43*Math.max(0,Math.cos(a-.16))
     const high=stall?(.57+.61*rand())*(id===5278?.25:id===5292?.18:id===5282?.123:.145):row?(.086+.141*f+.131*rand())*Math.max(.46,cover):((n?.161:.201)*f+.157*rand())*cover
     for(let j=0;j<(far===2?2:row?far?3:6:far?4:9);j++){
       const angle=tau*rand()
       const root=V(x+.074*(rand()-.5),.009,z+.074*(rand()-.5))
       if(rise){
         const d=Math.hypot(root.x,root.z)
         const y=d<=.205?rise:d<.39?rise+(.063-rise)*(d-.205)/.185:d<.592?.063-.032*(d-.39)/.202:.031-.023*(d-.592)/.183
         root.y=Math.max(.009,y-.009)
       }
       const h=high*(.48+.44*rand()),w=(row?.006+.005*rand():.009+.009*rand())*(far===2?2.57:far?1.8:1.)
       const base=point(root,[36,57,18],f)
       for(let s=1;s<=2;s++){
        const t=s*.5,d=(.042+.094*rand())*t*t
        const q=V(root.x+Math.cos(angle)*d,root.y+h*(s===1?.71:1),root.z+Math.sin(angle)*d)
        const u=V(-Math.sin(angle)*w,0,Math.cos(angle)*w)
        const scale=Math.max(1,Math.hypot(q.x,q.z)/limit)
        q.x/=scale;q.z/=scale
        point(q.clone().addScaledVector(u,s===1?1:.09),[93,140,48],f*t+.23)
        point(q.clone().addScaledVector(u,s===1?-1:-.09),[120,146,48],f*t+.2)
       }
       ix.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4)
     }
   }
   if(row&&id>50&&!north&&!peru){
     // 233-2・3 で幹から離れて見える低い枝葉。53 は細い立ち上がり。
     const [x,z,h]=id===53?[-.159,-.44,1.17]:id===57?[.36,.112,.818]:[-.285,-.353,.719]
     const fine=id===53
     for(let j=0;j<(fine?2:far?4:7);j++){
       seed=id*43700+j*214249
       const angle=tau*rand()
       const p=V(x+.071*(rand()-.5),.008,z+.071*(rand()-.5))
       const b=V(x+(fine?.07:.166)*Math.cos(angle),h*(.54+.53*rand()),z+(fine?.075:.17)*Math.sin(angle))
       rod(p,b,fine?.005:.007,.002,[91,78,39],4)
       for(let i=0;i<19;i+=far?3:1){
         const t=.14+.86*(i+1)/19,l=angle+2.39*i
         const q=p.clone().lerp(b,t)
         const L=fine?0:(.036+.107*rand())*(1-t*t*.7)
         const twig=q.clone().add(V(L*Math.cos(l),.68*L,L*Math.sin(l)))
         if(!fine)rod(q,twig,.0021,.0011,[86,95,40],3)
         for(let u=0;u<(far?2:4);u++){
           const joint=q.clone().lerp(twig,(u+1)*.25)
           blade(joint,l+u*1.87,(fine?.039:.061)+.05*rand(),(fine?.009:.021)*(.81+rand()*.62),.119*rand()-.047,[136,156,76],.57+.65*rand())
         }
       }
     }
   }
   if(id===5317){
     // 手前の外縁に見える褐色の薄片。外縁より内側で土面に片側を埋める。
     for(let j=0;j<(far?13:74);j++){
       seed=277921+j*197
       const t=-.71+1.43*rand(),d=.64+.172*rand(),u=Math.cos(t),v=Math.sin(t)
       const p=V(.014+u*d,.0115,.042+v*d)
       const c=[128,92,59],f=.72+.66*rand(),a=rand()*tau
       const x=.024*Math.cos(a),z=.024*Math.sin(a)
       const i=point(p,c,f)
       point(p.clone().add(V(x,.014,z)),c,f*1.24)
       point(p.clone().add(V(-z*.8,.011,x*.8)),c,f*1.09)
       point(p.clone().add(V(x-z*.8,.007,z+x*.8)),c,f)
       ix.push(i,i+1,i+2,i+2,i+1,i+3)
     }
     // 225-2の右縁の直立した葉群と幹の左奥。密度・葉形は描画近似。
     for(const [cx,cz,height,len]of [[.298,-.611,.716,.073],[-.458,.379,.555,.106]]){
       for(let j=0;j<(far?3:7);j++){
         seed=510317+971*j
         const a=tau*rand(),p=V(cx+.057*(rand()-.5),.007,cz+.06*(rand()-.5))
         const b=p.clone().add(V(.052*Math.cos(a),height*(1-.038*j),.078*Math.sin(a)))
         rod(p,b,.0043,.002,[89,79,33],3)
         for(let i=0;i<20;i+=far?3:1){
           const t=.09+.91*(i+1)/20,l=a+i*2.395
           const q=p.clone().lerp(b,t)
           const size=(.8+.38*rand())*len*(1-.63*t**7)
           blade(q,l,far?1.22*size:size,(far?.038:.022)*(.74+.4*rand()),.037+.043*rand(),[89,139,32],.5+.66*t+.25*rand())
         }
       }
     }
   }
   if(id===5205||id===5320||id===5315||id===5319){
     // 225-2の左側、中央の幹脇と225-3の手前。細い立上りを座板の内側に収める。
     const [x,z,h]=id===5205?[.512,-.031,.437]:id===5320?[.26,.415,.604]:id===5315?[.34,-.23,.493]:[-.47,-.16,.62]
     for(let j=0;j<(far?3:6);j++){
       seed=id*677+j*73649
       const a=tau*rand(),p=V(x+.058*(rand()-.5),.008,z+.06*(rand()-.5))
       const b=p.clone().add(V(.115*Math.cos(a),h*(1-.083*j),.112*Math.sin(a)))
       rod(p,b,.004,.002,[85,71,28],3)
       for(let i=0;i<14;i+=far?3:1){
         const q=p.clone().lerp(b,.09+.91*(i+1)/14)
         blade(q,a+i*2.39,.074+.047*rand(),far?.046:.025,.075*rand(),[87,127,43],.71+.44*rand())
       }
     }
   }
   if(n===1){
     // 235-3、主幹の手前左の葉群。
     for(let j=0;j<(far?7:12);j++){
       seed=76543+j*223331
       const a=tau*rand(),p=V(.342+.115*(rand()-.5),.01,.337+.111*(rand()-.5))
       const b=V(p.x+.125*Math.cos(a),.62+rand()*.425,p.z+.125*Math.sin(a))
       rod(p,b,.007,.003,[76,64,29],4)
       for(let i=0;i<22;i+=far?3:1){
         const t=.11+.89*(i+1)/22,l=a+2.39*i
         const q=p.clone().lerp(b,t)
         const end=q.clone().add(V(.075*Math.cos(l),.028,.075*Math.sin(l)))
         rod(q,end,.0021,.0014,[71,85,27],3)
         for(let u=0;u<(far?2:4);u++)blade(q.clone().lerp(end,.25+.25*u),l+u*1.87,.051+.044*rand(),.018+.023*rand(),.057-.091*rand(),[95,150,47],.62+.51*rand())
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(pos.subarray(0,used),3))
   g.setAttribute('color',new T.BufferAttribute(rgb.slice(0,used),3,true))
   if(twigs?.length){
     g.userData.stemCount=ix.length
     for(let j=0;j<twigs.length;j++)ix.push(twigs[j])
   }
   const view=buffer.subarray(0,ix.length)
   g.setIndex(new T.BufferAttribute(maxIndex>=65535?view.slice():new Uint16Array(view),1))
   if(far&&scratch!==null)indexSpace=buffer
   buildVenueNormals(g)
   const normals=g.getAttribute('normal').array,packed=new Int8Array(normals.length)
   for(let i=0;i<packed.length;i++)packed[i]=Math.round(127*normals[i])
   g.setAttribute('normal',new T.BufferAttribute(packed,3,true))
   // 16mの高木用でも、頂点座標を16ビットに丸める際の誤差は各軸約0.25mm以内。
   g.setAttribute('position',new T.BufferAttribute(xyz.slice(0,used),3,true))
   if(far&&scratch!==null)scratch={pos,rgb,xyz}
   return g
 }
 const list=trees.concat(allStems).map(([ox,oz,code],n)=>{
   const id=allStems[n-trees.length]?.[3],stall=id>=5278&&id<=5298
   const coarse=shape(n,code,stall?2:true)
   const m=new T.Mesh(coarse,mat)
   const extra=allStems[n-trees.length]
   const jordan=extra?.[5]>0&&id>=3623&&id<=3646
   const entry=extra?.[6]===34
   const west=entry||jordan||id===3632||id===3637||id===3641
   m.scale.setScalar(west?11:extra?.[3]===5319||extra?.[3]===5282?9:7)
   m.name=id<=-61570&&id>=-61573?'東・NTT前の株立ち'+(-61570-id):id===4746?'光の広場・西の細い幹':id===4769?'光の広場・高い枝が交わる株':id===4772?'光の広場・南に広がる五軸':id===4766?'光の広場・東端の二股':id===4773?'光の広場・東端の四軸':id===4776?'光の広場・東端の座面側':id===4764?'光の広場・芝際の小枝':id===4765?'光の広場・芝際の株立ち':id===4760?'光の広場・遊具と座面の間の幹':id===4761?'光の広場・座面の裏の植込み':id===4757?'光の広場・東の細い幹':id===4758?'光の広場・砂利奥の高木':id===4756?'光の広場・手前の株立ち':id===4777?'光の広場・縁の高木':id===4771?'光の広場・横枝のある高木':id===4759||id===4775?'光の広場・低い株'+id:id===4763?'光の広場・遊具南の株立ち':entry?'森東の株立ち・'+id:extra?.[6]===1&&jordan?'ヨルダン館西端・'+id:jordan?'ヨルダン館前の庭・'+id:west?'ペルー館前の西・'+id:id===4325?'ペルー館前の株立ち':id===4327?'ペルー館前の低木':extra?.[7]?'座面なしの株・'+extra[3]:n>=trees.length?'座面の植栽・'+extra[3]:n>1?'座面なしの株・'+trees[n][3]:'円内の実測株・'+(n?63:49)
   m.position.set(ox,id===739?.65:id===769?.033:west?extra[4]:id===4325?.131:id===4327?.17:0,oz)
   scene.add(m)
   let fine=null,close=false,mid=null,level=2
   return p=>{
     const d=(p.x-ox)**2+(p.z-oz)**2+(p.y-2.5)**2
     if(coarse.userData.stemCount)coarse.setDrawRange(0,d>54**2?coarse.userData.stemCount:Infinity)
     if((west||id===4325||id===4327)&&!close&&fine&&d>54**2){
       fine.dispose()
       fine=null
     }
     // 120mを超えて粗い形状に戻った株だけ、使っていない近景を解放する。
     // 表示中の形状・材質は保持する。戻ったときは同じ節と乱数で再構築。
     if(d>120*120&&m.geometry===coarse){
       if(fine){fine.dispose();fine=null}
       if(mid){mid.dispose();mid=null}
     }
     if(stall){
       const current=d<(level===0?14:10)**2?0:d<(level===2?31:38)**2?1:2
       if(level!==current){
         level=current
         if(level===0&&!fine)fine=shape(n,code,false)
         if(level===1&&!mid)mid=shape(n,code,true)
         m.geometry=level===2?coarse:level===1?mid:fine
       }
       return
     }
     if(n>=trees.length?(close?d<14**2:d>=10**2):n>1?(close?d<22**2:d>=16**2):(close?d<43**2:d>=34**2))return
     close=!close
     if(close&&!fine)fine=shape(n,code,false)
     m.geometry=close?fine:coarse
   }
 })
 scratch=null
 indexSpace=null
 registerGrove(scene,T,mat,shape)
 const insideStone=innerGrove(T,scene,mat,shape)
 const low=southGrove(T,scene,mat,shape)
 const wind=windGrove(T,scene,mat,shape)
 return p=>{for(let j=0;j<list.length;j++)list[j](p);wind(p);low(p);insideStone(p)}
}
