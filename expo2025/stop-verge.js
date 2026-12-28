// West-17 934-2,3・West-18 935-2。06OC95872Dの縦断を用い、表層の高さと地被を分ける。
// 株の分岐、枝先、個別の草と砂利は描画近似。独立した長椅子は下記。照明、舗装、手前の柵は別の処理。
export const stopTrees=[[2812,-417.145,-151.885,-416.94063,-151.93428,-416.94063,-151.93428,1,0.0,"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","00000000000000000000000000000000"],[2810,-419.65,-152.769,-419.69548,-152.69292,-419.69548,-152.69292,1,0.0,"////AQGSAAAA/w8BdAABAAAVAG4AAgABGwBpAAMAAyEAYwAEAAIk/zQABQAEMP40AAYABDP9NAAHAAQ2/TQACAACPP8wAAkABkX/KgAKAAVI/x0ACwAGV/0QAAwABV39DgANAARj/goADgADb/4HAA8AAXUABQAQAPx7/gN8DwADdfgDfA0ABmP5BwATAAx18QN8DAAJZu4DfAsABEsCEgAWAANXCw4AFwACXRAHABgA/WwVA08XAANaCwsAGgD+Yw4IABsA/mkOBwAcAANyDQUAHQAJeA4DfBoABWALBQAfAAZmCAOBFgAGVxQFACEABmAbA8ALAAJU/goAIwD3af4GACQA9m//BQAlAPZ1AgN8CgAMS/8dACcADU4BGgAoABBUBw8AKQAPXQ4KACoAEWMTBwArABlsGwN8KwANaRsDzioADWMQBQAuAA1sCwN8KQAWWgsIADAAI2YUA3wwABxgCgUAMgAjaQgDfCgADlQBFAA0ABJaARIANQATXQEPADYAF2YBCgA3ACNyAQN8NwAXbAIHADkAE3UFA3w5ABpyAwUAOwAgeAgDfDYAEmb+CAA9ABZs+gUAPgAZdfgDfD0ADG8BA3w1ABpfAQUAQQApZgEDfDUAGGP5BQBDACBs9AN8JwASUf4JAEUAHF35BQBGACZm+AN8RQAjWgEDfAoAB04KBQBJAAlUFQN/CQD9RQsDoQkAAD//FABMAP1C/hEATQD5SwINAE4A9lQLA+BOAPBdCwkAUADrYwcGAFEA62YFBQBSAOtpAwUAUwDwbwIDfFAA8GYOA0xNAPdI/AgAVgDyUfkGAFcA8F3uA5hMAP9CAggAWQAGSxEDTlkA80sLA1MIAAM8+iYAXAAGQvoiAF0ABkX5IABeAAlI+BcAXwAZUfYHAGAAJlrzBQBhAChd8QUAYgAsY+sDfF8ACkv1FQBkAAlR7hAAZQAKV+kMAGYADVrmBwBnAA9g2wN8ZwAcY+EDfGYACF3nCABqAABm6QUAawD8bOsDfGoADGnhA3xlAAZX6QgAbgAAXOcFAG8A+WDlA3xuAAVc4wUAcQADYNsDfGQAD1HyDABzABBa8QcAdAAUY+0FAHUAFmnrA3xzABdX7gcAdwAcWusDRHcAG2DtBQB5ACBm6wN8XgAES/sTAHsAAlH6EgB8APlg+w0AfQD3Y/oJAH4A8Gn2BQB/AOlv9QN8fgDwb/gFAIEA7Hj+A3x9APdv9QYAgwD2dfUFAIQA83v4A3x8AP1a8gUAhgD2Y+4DfF4ABE7yBQCIAAJR7wUAiQD5V+sDSl0AD0vyCACLACJZ6gUAjAApXeQDfF0ABkjzBQCOAAZR4QPJXAAAQvULAJAA/EvqCQCRAPdR5QgAkgDwWuIGAJMA7GblA3xcAAVC8QUAlQAGS94DvQgADD4BEACXAA9CBA8AmAAQRQgNAJkAEkcLCwCaABdRDggAmwAmXQ4DfJsAHVkVBQCdACBdGwN8mgAZSBUD55kADkoPBQCgAA1OGANPmAAYSAYGAKIAKVQEA3yXABZF+wNkBwAGPPELAKUACkLpCQCmAA9I4ggApwAVTt8HAKgAGVfbA1moABxR2wPaBgAGNvcNAKsADTzyCACsAB9I6gUArQApUeEDfKsACTvvCQCvABA/6QUAsAAcReUDzq8ADEvYA38GAA01/hAAswAaPP0OALQAH0L6CwC1AChL+AgAtgAqTvQGALcALFHxA3y3ACxX6wN8tgApVPsDfLUAIEv0Az+0ACFB9gUAvAAmRe4DfAUA/C3+IwC+APsw/SIAvwDxOAITAMAA5DkMBQDBAN05GAPjwADtOwMPAMMA6EIEDQDEAOdLBAsAxQDoUQcJAMYA41oLA2XGAOlXBwcAyADpXQYFAMkA42YFA6vFAOBRAgNawwDgPAIDesAA7UEQBgDNAO1CFQOVzQDtSBUDRr8A+Db7FwDQAPM89REA0QDwP/QOANIA7UXwCwDTAOlR6wkA1ADmWuUD69QA5lrsBQDWAOlj8gPY0gDpRfUGANgA40j1A9DYAONO8gNl0QDzReoFANsA9k7eA+HRAOtE6wUA3QDmSOUD1tAA60X+CgDfAOlO/ggA4ADnVPsHAOEA5lr1A5fhAONg+wPkvwD6M/sNAOQA+jX4CQDlAPs57gUA5gD5POUDYeUA/EXiA4jkAPI88QcA6QDvReUFAOoA6U7bA+u+APQy/gUA7ADvNP4FAO0A4zb7A7G+APQv+AcA7wDvMPgGAPAA5jD8BQDxAOAwAgM1BAAEJAIsAPMABCcCKgD0AAcqBBwA9QAMMg8OAPYADTIcBwD3ABEwJAYA+AAYMSkFAPkAIDMuA3z2AAw1EwoA+wAMNhcJAPwAEDggBQD9ABM5KwN+/AAINSAGAP8ABjYoAx3/AAMwIQNL+wATPxsDWvUAFTIIFQADARo1BwoABAEiOQEGAAUBLEX0A3wEAR4/BgYABwEpSwQDfAMBGjkZCgAJAR07HAcACgEmPB4DfAoBIz8oA3wJARo/IQYADQEgSy4DfAMBGTMJDQAPAR45DQsAEAEhPA4JABEBJUIUBQASASZIGAN8EQEkPw0HABQBJkUMBgAVASZRFAN8EAEWPxEDQQ8BKTMIA3z1AAwzCQUAGQEQOQsDsfQAAyoDHwAbAQMwAxoAHAEEOA0YAB0BAzoRFwAeAQU7FAwAHwENQhwIACABF04fBQAhAR1XJAN8HwEJPx4GACMBDT8rA0sjAQ1FKAO0HgEBPBQTACYB/UIaDgAnAfZOJQOVJwH8URwIACkB91oZBQAqAfZgGwOaKQH9WiEDsicB+EgcBQAtAfBOHgN+JwEARSgDbCYBB0geCAAwAQpOIQcAMQENVCgD2DEBE1ceA1cdAQk/EAUANAENRREDcRsB/TIMDwA2AfEzFQsANwHxMxsHADgB8DMiA5Q4AfUxIwUAOgH9MCgDIDcB4zAOA7g3AeMzHgO9NwHmORsDmzYB+DkaBQA/AfM8IgOVNgHzPBIDuvMACSoJCABCAREuDgcAQwEZMBQFAEQBJjAbA3wEAAcn/A0ARgEIKvkMAEcBCSz0DABIAQ4w7AoASQEUMOIGAEoBFzDYBQBLARwzzgN2SQESOeMGAE0BFkXeA2oEAP8n9hsATwEALOsYAFABADDnFABRAf4y4w4AUgH+Nd0LAFMB/jjZCQBUAfk/1QUAVQHzRdUDd1QBADvVBwBXAQY/zgNDVwH/Rc4DSVMB9jnOA1hSAQA10AUAWwEDOcgD4lIB9jPSA6xSAe8/3gPgUQEFOd8LAF8BBULbBwBgAQZI1QOYYAH8S9UDuF8BCDvcBwBjARM80QN+YwEPRdUD3lAB8jPcBwBmAekz1QM8ZgHsPNUD51AB/zDZBQBpAQMwyAPqUAEIMN4HAGsBDDPVA9JrAQ4x1gUAbQETM8sD2E8B/CnzCgBvAfEu8QUAcAHjM+4DPm8B9i3rBwByAfAz5QUAcwHmPOIDygQACCT+FQB1ARcs+w0AdgEaL/gLAHcBKTfrBQB4ATA55AN8dwEjNfYFAHoBLDn0A3x3ASM28gUAfAEsP+4DfHYBIi/7BgB+ASkw/gN8fgEsMPQDfHUBDyr7DQCBARkw7woAggEmMN4DfIIBHDPrBwCEASM53gNShAEgOeYFAIYBJj/kA3yBARw87gNFBAD/Iv4JAIkB7ib/BQCKAekqBQMqiQHwJPIDAAQAAiULBQCNAQAnFQMcBAD9JgUFAI8B8yoOAxwEAA4lAwUAkQEWJwgDHAQACSfrAxw=","00000000000000000000000000000000"],[2809,-421.452,-153.058,-421.31301,-153.04626,-421.31301,-153.04626,1,0.0,"//8AAQBoAAAAAA8AUgABAAAVAE4AAgABG/1KAAMAAyH7RgAEAAAj+B0ABQD/KvQaAAYA+i/sGAAHAPcy6RYACAD1NecUAAkA8zzlEQAKAPNF4w4ACwDyS+MMAAwA81TiCAANAPFZ5gcADgDwYPADAA4A7VrwAwAMAPFU3QUAEQDzXdoDAAsA8UvfBQATAPZU1wMACgDxQugFABUA8EvtAwAJAPM/1wMACQDzPOkFABgA80LtAwAIAPg24QUAGgD9OdoDAAgA9jPkBwAcAPgz3wUAHQD9M9oDABwA9DXbBQAfAPM21AMABwD1MOEFACEA8zDQAwAGAPM29ANMBgAANvQDAAUA8yTtAwAFAPYq8QYAJgDtMPADACYA8DDqAwAFAAAk8QUAKQD9JOoDAAQAAyT8KAArAAYn/CQALAAKKvwjAC0ADCz+IAAuAA8wAB0ALwARNQkIADAAEDcTBwAxAA05HQMAMQAQMx0DAC8AETYFEAA0ABM8CAwANQARQgoLADYAD0sKCAA3ABJUCgcAOAATYwcDADYAEEgQAwA0ABE8DQUAOwANQhcDADQABzwHAykvAA85ARQAPgAOPwESAD8AEUX/CABAABVO9wYAQQAWWu0DAD8ADEIDEABDAA1FAw4ARAANS/0IAEUADVT9AwBFAA1O8AMARQANVPMDAEQAEksDCQBJABJRBAgASgAQVAYGAEsAClcHAwBLABBaEwMASgATVwADAEMAB0gKAwBDAAdIAwMAPgAKPwUFAFEAA0UHAwAuAA8z/AoAUwAQOfcDZlMADjz9BwBVABBC/AYAVgASR/gFAFcAE0vwAwAuAAww/QYAWQAKNgADXlkADTb3A1suABMwCgMALQASLfkLAF0AFC/2CwBeABYy7QkAXwAXNeoGAGAAGjbgAzlgABo84wMAXwAWM+MDyl8AGjPdA7YsAAot9wPELAAMLfgHAGYAETbxBQBnABY87QMAKwAAKgAMAGkA+TADCgBqAO85AwcAawDqPAQDFWsA7D8EBQBtAOpFBwMAagDtOQoDAGkAADMDA4crAPoq/ggAcQDyMPwFAHIA7Tb6A7JxAOo2BAMCBAAEJPoaAHUAAir5GAB2AP4w+hMAdwD3NvwQAHgA8zz8DwB5APBF/AsAegDtTf0IAHsA6lEEAwB7AO1U+gMAewDsVP8FAH4A6loEAwB6APNO+gMAeQDxQvgGAIEA8kX2BQCCAPRI9QUAgwD6TvcDAHcA/TP7BwCFAPw2/gUAhgD9PAQDqoUA/Tz9A5B2AAQt+QwAiQAGMPcJAIoABzP3BwCLAAY88AM+iwAINvgFAI0ABzz6A3eKABA57QO7iQADM/MFAJAAAzbyBQCRAAA89AM4iQAHM/0DNnYA8Dn3A5l1AAoz6gMABAD6I/8FAJYA8CcAAwsEAAcj+AYAmAANKvADqJgAEyTzAwAEAPcq+gNNBAD+JgMHAJwA+ioNAyWcAPcpBgUAngDwKgcDagQABCbxBgCgAAYw4wMAoAADJ+oDRAQADCb/BQCjABMqBwMABADzKgADjA==","00000000000000000000000000000000"],[2808,-422.752,-153.05,-422.57336,-153.72133,-422.57336,-153.72133,1,0.0,"//8AAQB8AAAAAA8AYwABAAAVAF4AAgABGwFZAAMAASECVAAEAAMkAzQABQADJwM0AAYAAzADLQAHAAUzAysACAAFNgIqAAkABTkAKAAKAAY8ACEACwAFPwEgAAwABUL/HwANAAZO/BsADgAGUfwZAA8ABVT6FAAQAAZg9QsAEQAHZvYJABIAAnL2A1ASAAhp+AcAFAAMcvwDUBQACGwAA1ARAAhm7QNQEAD/Y/oKABgA9Wn9A1AYAP5m+ggAGgD/afwHABsAAm8DA1AbAPhy/QNQGgD4bPMDUBAA/F30BQAfAPJj8wMSDwAIWv8NACEACWAGCAAiAANmCgYAIwACaRADUCMA/GwJA1AiAA9mDANQIQAMYwEHACcAFWwDA1AnAAxsCQNQDgAMVPsHACoAFV35A1AqABVgAwNQDQADRf0LAC0A+FH8BwAuAPVU+QOLLgDyVfwFADAA7Ff9A0wtAPhR8ANODAAFRQcFADMABUsJA9kLAA9F/gUANQAVSwADhAoABjz9FQA3AANL7gsAOAD/UeYDrzgAAVTtCAA6APxd6gYAOwD4YOYDEjsA+2btA1A3AAtC+Q8APgASS/UJAD8AGFTsAxI/ABdU8QUAQQAYXfADUD4AC0jyCQBDAAxL7gcARAAPTukDEkQACk3pBgBGAAhO4wNnRgAFVOMDEkMAC1TpAxIJAAg8BQkASgAQSAwGAEsAEksMA1BLABJREANQCQACPAMIAE4A+kUHBQBPAPhLBgM+TgAAQgcFAFEA/0gNA5EIAAs5AQUAUwAVQgMDrQcAAjMFDABVAPc/DQgAVgDwSw8FAFcA6FEQA1NVAAI/EAOZBgADKgYdAFoAAy8OGwBbAAY2GwUAXAAMPCYDUFsAADMSFwBeAP01FRUAXwD5PBYSAGAA+j8WEQBhAPpCFg8AYgD5RRcKAGMA+UsdA4JjAPdLFQgAZQD1WhYDEmUA+FQJA79iAP5IFgoAaAABSxYIAGkACVEXBQBqAA9XGQNQaQACWhMDEmgA/1EQA01hAP9EGgUAbgACSCADUGAA9EQXBQBwAO9IGQPIXwD1PCMDYl8A8jYZAy1eAAE2FggAdAAFPBoHAHUACUUZA1B1AA9CHANQWwAINRUJAHgADj8VBgB5ABJCEwNQeQAPSBYDUHgADzYgA1BbAAwwHANQWwAHNg8FAH4ADzwQA1BaAAYsCgcAgAAMLRADYIAACS4OBQCCABIwFgNQBgAGKgMKAIQADi8HBwCFABIzDANQhQASNhYDUIQADzL7BQCIABU2+QO3BQALKAMFAIoAFSoDA74EAPgmAxkAjAD1KgMXAI0A8i0EFACOAO8zAQ4AjwDtNv8MAJAA6jn9CwCRAOM/+gYAkgDfQvYDlZIA4kX9A8WRAOhC9AUAlQDoSPADs5EA6Ej5A2CQAOw/AAM4jwDvOQMDtI4A8DAGDQCaAOk5CQoAmwDpPAkIAJwA6D8MBgCdAOhCEAPVnQDoSAkDyJwA5UIDA7ObAN8/CgN5mgDrOBIFAKIA6TwZA9ONAPAsAwoApADnMAQGAKUA4jMDA8ylANgwEAO7pADfOQYDa6QA3zAAA82MAPAsBwUAqgDiMA0D4YwA8C3/BgCsAOI58wO8jADsJwYDUQQAAiQAIgCvAAMn/REAsAADKvcPALEAAizxDACyAAEw5wgAswD/NtkDsbMAAjDdAz2zAAU51gNxsgAANuQGALcABTzdA7C3APs83QOwsQAGLPMHALoADy/tBQC7ABgw5gMeugALMOADrLAADjD2BgC+ABg86QOdrwADKv8cAMAAAy3+GgDBAAEz/w0AwgDvRQAFAMMA7E4DA9TCAAE5/QgAxQD9QvgGAMYA+Uj3BQDHAPJO9gOBwQACMPwVAMkABDP5DgDKAAc58AoAywAIPOsHAMwABUXjA9TMAAtC5QUAzgALSOMDccsADD/qBQDQABVI5gNEygAHOfMHANIABj/tBQDTAARC6gUA1AD/SOYDxckA/Tb3CQDWAPg/6QPY1gD4P/QFANgA9UjzA4vJAA45/AgA2gAVPPwDj9oAEz73BgDcABU/8wPd3AAYSPADn8kAAj/jA6PJAPI8+QN4wQAQPPAFAOEAFULsA9nAAAsz9gYA4wASPOYDuAQA8iwQCADlAO4uEwcA5gDfMBYDSuYA5TAjAxMEAPwjAAoA6QDsLPwFAOoA3zD2A3vpAPMk+QUA7ADsJPYDAOkA8iT8BQDuAOgkAAMABAADIf8JAPAABSL6BwDxAAgi9gUA8gAPJPADAPEABSftA3XwAAsj+QUA9QAOJfcFAPYAFSr2A80EAPwm/AwA+AD5KPkIAPkA9S3zA0j5AOwq9gM5+QD4MOYDPPgA+Sr5BwD9APIz8wOn/QD4NukDb/gA+zDzA7MEAP8nCgcAAQH8KhYDnwEB/ywTBQADAf8wHQO6BAD7J+kDYQQA+CEJBQAGAe8kEAMABAAJIQUFAAgBEiQJAwA=","00000000000000000000000000000000"]]
const section=[[-25,41,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6],[-43,73,6,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,6],[-57,87,6,8,10,10,10,10,10,10,10,10,10,10,10,10,10,8,6],[-69,92,6,8,10,10,10,10,13,18,20,20,20,20,18,13,10,8,6],[-82,97,6,8,10,10,10,12,23,35,40,40,40,40,36,26,18,10,6],[-86,99,6,8,10,10,10,18,35,48,52,52,52,52,48,42,33,13,6],[-91,100,6,8,10,10,10,20,41,55,66,70,70,66,57,51,42,17,6],[-92,101,6,8,10,10,13,26,44,64,92,104,106,97,74,56,48,22,6],[-90,102,6,8,10,10,18,36,49,64,92,108,117,112,87,61,48,22,6],[-89,102,6,8,10,10,20,40,50,56,67,80,97,96,74,56,44,17,6],[-87,102,6,8,10,10,20,41,50,52,54,58,66,66,58,52,42,14,6],[-86,102,6,8,10,12,21,42,50,52,53,54,54,54,52,50,41,14,6],[-85,102,6,8,12,18,28,44,52,58,66,70,67,58,52,50,41,14,6],[-86,101,6,8,15,28,40,49,57,75,98,105,98,75,57,51,41,14,6],[-86,101,6,8,12,24,42,52,66,98,118,124,119,98,67,52,41,14,6],[-87,100,6,8,10,20,42,52,71,107,124,126,124,111,80,56,42,14,6],[-87,100,6,8,10,20,42,58,80,112,125,126,126,120,98,65,42,14,6],[-89,102,6,8,14,26,50,76,102,121,126,126,126,124,107,70,46,17,6],[-91,104,6,10,24,44,72,102,122,128,128,128,128,126,112,80,54,23,6],[-93,106,6,13,36,62,98,124,140,146,146,146,142,132,122,98,64,26,6],[-95,108,6,14,42,68,108,138,168,180,182,181,172,150,130,107,69,27,6],[-97,111,6,14,42,70,110,143,181,198,201,200,194,173,140,110,70,27,6],[-99,113,6,14,42,70,110,143,182,200,204,203,200,186,153,114,70,27,6],[-101,110,6,14,42,69,108,138,173,196,202,202,201,195,170,122,70,27,6],[-103,107,6,15,42,65,98,126,154,186,200,202,201,195,170,122,70,27,6],[-106,103,6,18,44,58,81,114,140,174,196,201,200,187,154,114,70,27,6],[-108,100,6,20,46,57,80,112,132,154,186,200,200,183,144,110,70,27,6],[-111,96,6,18,44,60,88,116,128,142,174,196,199,182,143,110,70,27,6],[-112,93,6,14,41,56,79,112,126,138,166,192,194,173,139,109,70,27,6],[-112,90,6,13,36,50,71,108,130,151,178,195,187,155,131,108,70,28,6],[-112,87,6,12,31,48,71,110,138,172,194,198,182,146,127,108,70,31,6],[-112,84,6,13,36,54,79,113,139,172,194,194,173,141,126,108,70,32,6],[-116,81,6,13,36,58,89,117,132,150,176,180,154,132,126,108,70,30,6],[-125,77,6,12,32,56,88,116,126,134,150,160,142,128,125,108,70,30,6],[-137,75,6,13,37,58,89,116,126,128,134,142,140,131,125,108,70,28,6],[-158,72,6,14,40,56,79,112,126,131,138,142,146,135,126,108,70,28,6],[-180,70,6,13,36,50,71,108,126,139,158,156,150,135,126,108,70,28,6],[-188,64,6,10,26,45,69,106,126,140,166,174,158,136,126,108,70,32,6],[-193,59,6,9,22,43,65,98,121,132,149,162,148,132,125,108,70,32,6],[-199,53,6,10,26,44,58,81,112,126,132,138,132,128,124,106,70,32,6],[-200,47,6,14,36,49,59,82,112,126,127,128,127,126,119,98,65,28,6],[-199,41,6,20,46,58,76,102,121,126,126,126,126,120,102,76,56,26,6],[-186,33,6,32,38,43,54,63,66,66,66,66,64,54,41,32,28,21,6],[-156,24,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6]]
// West-17 934-2/3、West-18 935-2。独立した座面の中心・反射長・軸は06OC95872D。
// 脚の厚み・板の割付は同型の会場用長椅子に合わせた描画近似。
const seats=[[-417.6072,-153.8831,1.752,-.97156,-.23677],[-420.6019,-154.8217,1.7621,-.96509,-.26191]]
const bushes=[[1.16,-0.632,0.6],[1.819,-0.566,0.6],[3.023,-0.654,0.6],[4.616,-0.84,0.75],[6.652,-1.505,0.6]]
const old=[[ -420.456,-153.665,.128],[-422.752,-153.05,.226],[-421.452,-153.058,.198],[-419.65,-152.769,.203],[-416.146,-152.091,.193],[-417.145,-151.885,.203],[-423.16,-154.448,.193]]
const a=-.9875,b=-.1576,den=a*a+b*b
const X=(u,v)=>-416.146+a*u+b*v,Z=(u,v)=>-152.091+b*u-a*v
const axis=(x,z)=>[(a*(x+416.146)+b*(z+152.091))/den,(b*(x+416.146)-a*(z+152.091))/den]
const N=section.length-1,at=i=>i*.2-.72
const edge=(i,j)=>(section[i][0]+(section[i][1]-section[i][0])*j/16)*.01
function support(u,v){
 const d=(u+.72)*5,i=Math.max(0,Math.min(N-1,Math.floor(d))),t=Math.min(1,Math.max(0,d-i))
 const cut=j=>(1-t)*edge(i,j)+t*edge(i+1,j)
 const l=cut(0),r=cut(16)
 if(v<l||v>r||d<0||d>N)return [0,l,r]
 const j=Math.min(15,Math.floor((v-l)/(r-l)*16))
 const A=section[i],B=section[i+1]
 const w=v-cut(j),s=edge(i+1,j+1)-edge(i+1,j)
 const diff=w<t*s?B[2+j]-A[2+j]:B[3+j]-A[3+j]
 const h=w<t*s?A[2+j]+diff*t+(B[3+j]-B[2+j])*w/s:
  A[3+j]+diff*t+(A[2+j]-A[3+j])*(cut(j+1)-v)/(edge(i,j+1)-edge(i,j))
 return [h*.002,l,r]
}
export function stopStems(trees){
 for(let i=0;i<old.length;i++){
  const [x,z]=old[i],n=trees.findIndex(t=>x===t[0]&&z===t[1])
  if(n<0)continue
  const row=trees[n]=trees[n].slice(),stock=stopTrees.find(t=>t[0]===2807+i)
  // G-2811は2812の開く枝、2807は座面裏の低木、2803は2808側の枝葉が重なる範囲。後続の乱数は元の順で消費。
  if(!stock){row.hallFork=true;continue}
  row[0]=stock[3];row[1]=stock[4];row.hallWest=true
 }
}
export function stopSurface(cells,key){
 for(let i=-53;i<=-52;i++)for(let j=-20;j<=-19;j++){
  const t=cells.get(key(i,j))
  if(!t||t.shadowOnly)continue
  for(let k=0;k<1600;k++){
   const x=t.x+(k%40)*.2,z=t.z+Math.floor(k/40)*.2
   if(x< -425||x> -414||z< -156.5||z> -150)continue
   const [u,v]=axis(x,z),[,l,r]=support(u,v)
   // 接触陰影を地被の下に残し、周囲の既存下草が使う乱数の順を保つ。
   let root=0
   for(const [px,pz,diam]of old){
    const d2=(px-x)**2+(pz-z)**2
    if(d2<1.1)root=Math.max(root,Math.round(255*Math.exp(-d2/(.047+.78*diam*diam))))
   }
   const altered=stopTrees.some(row=>{
    const r2=(row[3]-x)**2+(row[4]-z)**2
    return r2<1.1&&t.contact[k]===Math.round(255*Math.exp(-r2/(.047+.78*old[row[0]-2807][2]**2)))
   })
   if(root||altered)t.contact[k]=Math.max(root,altered?0:t.contact[k])
   // 白い砂利の手前は歩道。推定植床からはみ出した下草と土の2か所を除き、隣の盛土は残す。
   const apron=u>=0&&u<=6.25?1.17:.29
   if(u< -1.09||u>7.99||v<l-apron||v>1.965-.021*u)continue
   t.interior[k]=2
   t.data[4*k+2]=0
  }
  // 幹下の補正を終えてから、座面の下だけ接地影を足す。植栽の乱数用の陰影は保つ。
  if(i===-53&&j===-20)for(let k=0;k<1600;k++){
   const x=t.x+k%40*.2,z=t.z+Math.floor(k/40)*.2
   if(z< -155.2||z> -153.2)continue
   for(const [cx,cz,len,c,s]of seats){
    const d=Math.abs(c*(x-cx)+s*(z-cz)),e=Math.abs(c*(z-cz)-s*(x-cx))
    if(d>len*.5+.18||e>.37)continue
    const edge=Math.max(d-len*.5,0),gap=d-len*.5+.08
    const tone=.44*Math.exp(-38*(edge**2+e**2))+.54*Math.exp(-105*(gap**2+Math.max(0,e-.15)**2))
    if(tone*255<=t.contact[k])continue
    t.vergePlacement??=t.contact.slice()
    t.contact[k]=Math.round(tone*255)
   }
  }
 }
}
export function stopEdges(register){
 // 手前の通路と2台の間を残す。載せた座板と同じ向きと幅で判定。
 for(const [cx,cz,len,c,s]of seats)register(cx,cz,Math.hypot(len*.5,.2)+.22,[c,s,len*.5,.2])
 // 中央と道路側の高い部分。白い砂利とベンチ脇の舗装まで一律に塞がない。
 for(let i=1;i<N;i++){
  const u=at(i),v0=edge(i,0)+.071,v1=edge(i,16)-.072
  register(X(u,(v0+v1)/2),Z(u,(v0+v1)/2),(v1-v0)/2+.34,[a,b,.1,(v1-v0)/2])
 }
}
export function stopPlants(T,scene,mat){
 // 座面用の座標は通常の植樹ます用。ここは椅子が独立しており、葉・土・砂利を区別する。
 mat.vertexShader=mat.vertexShader.replace('U=uv;', 'U=uv;\n  if((position.x< -413.&&position.x> -426.)||(modelMatrix[3].x< -413.&&modelMatrix[3].x> -426.)) U=vec2(6.+uv.x,uv.y);')
 mat.fragmentShader=mat.fragmentShader.replace('if(U.x>1.){',`
     if(P.x< -413.&&U.x>7.5){
       vec3 fineGrain=texture2D(grain,P.xz*2.45).rgb;
       vec3 broadGrain=texture2D(grain,P.zx*.71).rgb;
       float grit=.64*fineGrain.g+.36*broadGrain.b;
       float vein=1.-smoothstep(.001,.012,max(fwidth(P.x),fwidth(P.z)));
       base=col*(.53+.56*grit+.22*sampleGrit.r);
       if(U.x>8.5)base=col*(.72+.32*grit+.27*vein*(fineGrain.r-.4));
       else {
         float fleck=texture2D(grain,P.zx*vec2(9.2,5.1)+fineGrain.xy*.075).g;
         base*=vec3(.97,.87,.93)*(.47+.95*fleck+.28*broadGrain.r);
         base+=vec3(.056,.041,.013)*smoothstep(.61,.84,fleck);
       }
       n=normalize(toolNormal+vec3(fineGrain.x-.5,0.,fineGrain.z-.5)*.39);
       occ=.9;
     }else if(P.x>0.&&U.x>1.){`)
 const pos=[],idx=[],col=[],uv=[]
 const green=[.321,.436,.137],earth=[.325,.251,.174],white=[.904,.849,.74]
 let seq=934
 const rand=()=>((seq=Math.imul(seq,1664525)+1013904223>>>0)/4294967296)
 function point(u,v,h,c,f=1,t=2){
  pos.push(X(u,v),h,Z(u,v))
  col.push(c[0]*f,c[1]*f,c[2]*f);uv.push(t,0)
  return pos.length/3-1
 }
 function mesh(name){
  const g=new T.BufferGeometry()
  for(const [k,d,n]of [['position',pos,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(d,n))
  g.setIndex(idx);g.computeVertexNormals()
  const m=new T.Mesh(g,mat)
  // 草・低木・砂利だけ局所座標で量子化。最大丸め幅は0.092mm、元の全頂点と索引順を保持。
  if(name==='西ゲート南②・草と明るい低木'){
   const normal=g.attributes.normal.array
   const packed=new Int16Array(pos.length),N=new Int8Array(pos.length)
   const C=new Uint8Array(col.length)
   for(let i=0;i<pos.length;i++){
    const offset=i%3===0?419.5:i%3===2?153:0
    packed[i]=Math.round((pos[i]+offset)*5461)
    N[i]=Math.round(127*normal[i])
    C[i]=Math.min(255,Math.round(col[i]*255))
   }
   g.setAttribute('position',new T.BufferAttribute(packed,3,true))
   g.setAttribute('normal',new T.BufferAttribute(N,3,true))
   g.setAttribute('color',new T.BufferAttribute(C,3,true))
   g.setAttribute('uv',new T.BufferAttribute(new Uint8Array(uv),2))
   m.position.set(-419.5,0,-153);m.scale.setScalar(32767/5461)
  }
  m.name=name
  scene.add(m)
  pos.length=0;col.length=0;uv.length=0;idx.length=0
  return m
 }
 const root=stopTrees.map(t=>axis(t[3],t[4]))
 const nearRoot=(u,v)=>Math.min(...root.map(([p,q])=>Math.hypot(p-u,q-v)))
 const tau=2*Math.PI
 // 縁の砂利の外まで同じ断面で閉じる。表面格子と幹下部で使う原点を共有。
 for(let i=0;i<=N;i++){
  const u=at(i)
  for(let j=0;j<=16;j++){
   const v=edge(i,j),d=nearRoot(u,v)
   const k=point(u,v,section[i][j+2]*.002,green.map((g,i)=>g+(earth[i]-g)*Math.min(1,Math.max(0,(.465-d+.14*(rand()-.5))/.29))),(.86+rand()*.25)*(.53+.47*Math.min(1,d*1.86)))
   if(i&&j)idx.push(k-18,k-1,k,k-18,k,k-17)
  }
 }
 // 図郭の道路側は明瞭な砂利が読めない。935-2と934-2・3で白い小石の見える縁だけを採る。
 const line=[]
 for(let j=16;j>=0;j--)line.push([at(0),edge(0,j),-.155,j===16?.032:j===0?-.12:0])
 for(let i=1;i<=N;i++)line.push([at(i),edge(i,0),0,-(i<9?.18:.14)])
 function ribbon(points){
  for(let i=0;i<points.length;i++){
   const [u,v,du,dv]=points[i]
   const k=point(u,v,.012,white,.84,3)
   point(u+du,v+dv,.005,white,.97,3)
   point(u+du*1.08,v+dv*1.08,-.014,earth,1,3)
   if(i)for(let j=0;j<2;j++)idx.push(k+j-3,k+j-2,k+j+1,k+j-3,k+j+1,k+j)
  }
 }
 ribbon(line)
 for(const i of [0,N]){
  for(let j=0;j<=16;j++){
   const k=point(at(i),edge(i,j),.012,earth)
   point(at(i),edge(i,j),-.018,earth)
   if(j)idx.push(k-2,k-1,k+1,k-2,k+1,k)
  }
 }
 for(let i=0;i<=N;i++){
  const k=point(at(i),edge(i,16),.012,earth)
  point(at(i),edge(i,16),-.018,earth)
  if(i)idx.push(k-2,k,k+1,k-2,k+1,k-1)
 }
 // 3枚の角を落とした杉板。2枚の縦枠で支持し、脚の内側は空ける。
 // 植込みの砂利と同じ描画単位を使い、光・影と遠近の条件を揃える。
 for(const [cx,cz,len,c,s]of seats){
  const emit=(u,v,y,rgb,f=1)=>{
   pos.push(cx+c*u-s*v,y,cz+s*u+c*v)
   col.push(rgb[0]*f,rgb[1]*f,rgb[2]*f)
   uv.push(3,0)
   return pos.length/3-1
  }
  function prism(u,v,h,w,d,t,rgb,r=0,board=0){
   const x=w*.5,z=d*.5
   const path=r?[[-z,r],[-z,t-r],[r-z,t],[z-r,t],[z,t-r],[z,r],[z-r,0],[r-z,0]]:[[-z,0],[-z,t],[z,t],[z,0]]
   const count=path.length
   for(let i=0;i<count;i++){
    const A=path[i],B=path[(i+1)%count],grain=r&&Math.abs(B[0]-A[0])>.03
    const n=grain?9:1
    for(let j=0;j<=n;j++){
     const a=j/n,q=A[0]+(B[0]-A[0])*a,y=A[1]+(B[1]-A[1])*a
     const tint=grain?1+.044*Math.cos(board+32*j)+.018*Math.sin(12*j):1
     const left=emit(u-x,v+q,h+y,rgb,tint)
     emit(u+x,v+q,h+y,rgb,tint)
     if(j)idx.push(left-2,left,left-1,left-1,left,left+1)
    }
   }
   for(const side of [-1,1]){
    const center=emit(u+side*x,v,h+t*.5,rgb,r?.87:1)
    for(const [a,y]of path)emit(u+side*x,v+a,h+y,rgb,r?.91:1)
    for(let i=0;i<count;i++){
     const j=center+1+i,k=center+1+(i+1)%count
     if(side>0)idx.push(center,j,k)
     else idx.push(center,k,j)
    }
   }
  }
  const width=(.4-.012)/3
  for(let i=-1;i<=1;i++){
   const f=1+.022*i
   prism(0,i*(width+.006),.35,len,width,.09,[.997*f,.88*f,.773*f],.003,i)
  }
  const dark=[.174,.181,.193]
  for(const u of [.08-len*.5,len*.5-.08]){
   for(const y of [0,.339])prism(u,0,y,.046,.358,.011,dark)
   for(const v of [-.1735,.1735])prism(u,v,.011,.046,.011,.328,dark)
  }
 }
 mesh('西ゲート南②・盛土と白い砂利と長椅子')
 // 草・低木と白い砂利は初めから同じ形を使う。
 function field(){
  seq=934
  for(let i=0;i<1098;i++){
   const u=-.68+8.46*rand(),q=rand(),angle=rand()*tau,w=.005+.008*rand(),height=.041+.082*rand()
   const [,l,r]=support(u,0)
   const v=l+.05+(r-l-.1)*q
   if(nearRoot(u,v)<.216||bushes.some(([x,z])=>(x-u)**2+(z-v)**2<.19**2))continue
   const h=support(u,v)[0]-.011
   for(let j=0;j<5;j++){
    const a=angle+2.4*j,C=Math.cos(a),S=Math.sin(a),L=height*(.34+.086*j)
    const s=.86+q*.22
    const k=point(u-w*S,v+w*C,h,green,.53,0)
    point(u+w*S,v-w*C,h,green,.61,0)
    point(u+C*L,v+S*L,h+height*(1-.08*j),[.363,.564,.153],s,0)
    idx.push(k,k+1,k+2)
   }
  }
  // 浅い反射の束。明るい小葉の方向と高さの範囲を参照、個々の枝は近似。
  for(const [u,v,y]of bushes){
   const h=support(u,v)[0]-.029
   seq=Math.round(u*1000)+1019
   for(let j=0;j<46;j++){
    const a=rand()*tau,r0=.13+.20*rand(),dx=r0*Math.cos(a),dz=r0*Math.sin(a)
    const H=(y-h)*(.46+.52*rand())*(1.06-.44*r0)
    const k=point(u-.009,v,h,earth,.75,0)
    point(u+.009,v+.007,h,earth,.71,0)
    point(u+dx,v+dz,h+H,[.632,.718,.361],1,0)
    idx.push(k,k+1,k+2)
    for(let n=0;n<13;n++){
     const f=(n+1)/13,p=u+dx*f,q=v+dz*f,m=h+H*f
     const b=a+2.41*n,w=.017,c=w*Math.cos(b),s=w*Math.sin(b)
     const l=4.5,C=[.626,.712,.329],light=.58+.55*f
     const t=point(p,q,m,C,light*.75,0)
     point(p+c*2+s,q+s*2-c,m+.042,C,light,0)
     point(p+c*2-s,q+s*2+c,m+.035,C,light*.9,0)
     point(p+c*l,q+s*l,m+.063,C,light*1.16,0)
     idx.push(t,t+1,t+2,t+1,t+3,t+2)
    }
   }
  }
  for(let j=1;j<line.length;j++){
   const prev=line[j-1],next=line[j]
   for(let k0=0;k0<23;k0++){
    const t=rand(),q=.079+.83*rand()
    const u=prev[0]*(1-t)+next[0]*t+q*(prev[2]*(1-t)+next[2]*t)
    const v=prev[1]*(1-t)+next[1]*t+q*(prev[3]*(1-t)+next[3]*t)
    const d=rand()*.011+.005,light=.64+.37*rand(),a=rand()*tau
    const k=point(u,v,.013-.006*q+d*.51,white,light,3)
    for(let m=0;m<4;m++){
     const r=a+tau*m*.25
     point(u+d*Math.cos(r),v+d*Math.sin(r)*.78,.003,white,light*.92,3)
     idx.push(k,k+1+m,k+1+(m+1)%4)
    }
   }
  }
  mesh('西ゲート南②・草と明るい低木')
 }
 field()
}
