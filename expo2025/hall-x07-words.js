// 展示の文字と数。公式写真・公式360度動画・来場動画で読めたものだけを収める。
// 判読できない段落はここに書かず、刷り面の側で行の線として残す。個人名と年齢は載せない。

// いのちのショーケース。5品で1列、20列で一周する。12列目までは公式360度映像、残りは企画会社の写真と来場動画で読んだ。
// 「|」の区切りは 名前・英名・年間の数。数が判読できない品は空にし、札の側で線だけを残す。
export const showcase=`さんま|Pike|552,000,000;えび|Shrimp|799,000,000,000;にわとり|Chicken|41,900,000,000;いちご|Strawberry|638,000,000,000;すっぽん|Soft-Shelled Turtle|63,000,000;
あさり|Clams|139,300,000,000;きゃべつ|Cabbage|61,000,000,000;とびうお|Flying Fish|380,000,000;さば|Mackerel|32,700,000,000;やぎ|Goat|134,000,000;
うに|Sea Urchin|140,000,000;あんこう|Monkfish|200,300,000;あひる|Duck|2,000,000,000;すいか|Watermelon|33,000,000,000;ぱいなっぷる|Pineapple|20,000,000,000;
ぶり|Yellowtail|20,500,000;ちょうざめ|Sturgeon|620,000;さくらんぼ|Cherry|350,000,000,000;その他ねずみ・りす等|Other Domesticated Rodents|14,300,000;しちめんちょう|Turkey|365,000,000;
うさぎ・のうさぎ|Rabbit and Wild Rabbit|472,800,000;とまと|Tomato|980,000,000,000;ほうれんそう|Spinach|90,000,000,000;すいぎゅう|Water Buffalo|11,800,000;たい|Sea Bream|298,000,000;
めばる|Rockfish|64,000,000;となかい|Reindeer|15,000;にんじん|Carrot|282,000,000,000;かじき|Swordfish|540,000;からふとししゃも|Capelin|18,400,000,000;
むーるがい|Mussel|39,700,000,000;ほっけ類|Pollack Species|74,000,000;たまねぎ|Onion|578,000,000,000;そらまめ|Broad Beans|649,000,000,000;さつまいも|Sweet Potato|432,000,000,000;
じゃがいも|Potato|2,499,000,000,000;いか類|Squid Species|15,700,000,000;こい|Carp|8,240,000,000;かんがるー|Kangaroo|100,000;れたす|Lettuce|104,000,000,000;
ぴらるく|Arapaima Gigas|10,000;ぐれーぷふるーつ|Grapefruit|33,000,000,000;きうい|Kiwi|57,000,000,000;まんごー|Mango|148,000,000,000;ろば|Donkey|570,000;
ぱぱいや|Papaya|35,000,000,000;あざらし類|Seal Species|106,000;ぶるーべりー|Blueberry|1,229,000,000,000;その他らくだ科動物（らま）|Other Camelidae Animals (Llama)|41,000;かつお|Bonito|290,000,000;
たこ類|Octopus Species|;ぶろっこりー|Broccoli|19,000,000,000;ほたて|Scallop|27,000,000,000;たら類|Cod Species|10,100,000,000;ひつじ|Sheep|588,800,000;
いわし|Sardine|;かに|Crab|;はまぐり|Hard Clams|;ぴーまん|Green Pepper|;だいず|Soybean|;
いちじく|Fig|16,000,000,000;かえる|Frog|1,500,000,000;わに|Crocodile|1,300,000;ふぐ|Pufferfish|160,000,000;あぼかど|Avocado|45,000,000,000;
たちうお|Cutlass fish|500,000,000;ようなし|European pear|132,000,000,000;さけ|Salmon|1,800,000,000;ばなな|Banana|676,000,000,000;とうがらし|Chili pepper|10,470,000,000,000;
がちょう|Goose|1,190,000,000;ほうぼう|Gurnard|105,000,000;りんご|Apple|383,000,000,000;まぐろ|Tuna|165,000,000;うし|Cow|100,000,000;
うなぎ|Eel|;えんどうまめ|Pea|166,000,000,000;はと|Pigeon|37,000,000;おれんじ|Orange|382,000,000,000;さめ・えい類|Shark and Ray Species|8,700,000;
めろん|Melon|29,000,000,000;らば|Mule|28,000;かれい|Flounder|;てぃらぴあ|Tilapia|;ぶどう|Grape|;
ぶた|Pig|;もも|Peach|;ずっきーに|Zucchini|;かわはぎ|Threadsail filefish|;あじ|Horse mackerel|;
さわら|Spanish mackerel|;うま|Horse|;すずき|Sea bass|;かき|Oyster|;かき|Persimmon|;
らくだ|Camel|;あわび|Abalone|;れもん|Lemon|;きゅうり|Cucumber|;ぼら|Mullet|`.split(';').map(e=>{const [n,q,c]=e.trim().split('|');return {n,e:q,c}})

// 世界のレシート。品目は英名と量で持ち、日本語名は下の対訳から引く。「|」は2行に分かれた品。
const ja={}
for(const e of `Fava Bean=ファバ豆;Tomato=トマト;Onion=タマネギ;Eggplant=ナス;Green Pepper=ピーマン;Egg=卵;Chard=フダンソウ;Dried Coriander=乾燥パクチー;Coriander=パクチー;Pumpkin=カボチャ;Fresh Okra=オクラ;Vermicelli=ヴェルミチェッリ;Lentil=レンズ豆;White Bean=白いんげん豆;Rice=米;Sorghum Flour=ソルガム粉;Wheat Flour=小麦粉;Fenugreek Seed=フェヌグリーク;Mallow Leave=マロウの葉;Yogurt=ヨーグルト;Peanut Butter=ピーナッツバター;Lemon=レモン;Garlic=ニンニク;Butter=バター;Bread=パン;Spices=スパイス;Corn Flour=トウモロコシ粉;Beef=牛肉;Chicken=鶏肉;Lamb=ラム肉;Liver=レバー;Date=デーツ;Hibiscus Fruit=ハイビスカスの実;Flour=小麦粉;Sugar=砂糖;Carrot=ニンジン;Mozzarella Cheese=モッツァレラチーズ;Potato=ジャガイモ;Lettuce=レタス;Noodle=麺;Milk=牛乳;Cucumber=キュウリ;Beet=ビーツ;Cocoa=ココア;Peach=桃;Grape=グレープ;Apple=りんご;Kimchi=キムチ;Broccoli=ブロッコリー;Spaghetti=スパゲティ;Melon=メロン;Kiwi=キウイ;Banana=バナナ;Orange=オレンジ;Green Bean=いんげん豆;Spinach=ほうれん草;Tuna=マグロ;Corn=トウモロコシ;Whipped Cream=ホイップクリーム;Frozen Vareniki=冷凍ヴァレニキ;Mutton=羊肉;Ham=ハム;Green Onion=長ネギ;Red Pepper=唐辛子;Turnip=カブ;Japanese Raddish=大根;Cabbage=キャベツ;Fresh Basil=バジル;Small Tomato=ミニトマト;Candied Walnut=クルミの砂糖漬け;Bone Soup=骨スープ;Cream=クリーム;Sesame=ゴマ;Celery=セロリ;Raisin=レーズン;Bean=豆;Mango=マンゴー;Nopal (Edible Cactus)=ノパル（サボテン）;Chili=ハラペーニョ;Zucchini=ズッキーニ;Avocado=アボカド;Tortilla=トルティーヤ;Oat=オーツ麦;Almond=アーモンド;Oaxaca Cheese=オアハカチーズ;Pumpkin Leave=カボチャの葉;Coconut=ココナッツ;Peanut=ピーナッツ;Penne Pasta=ペンネパスタ;Paprika=パプリカ;Milk Cream=ミルククリーム;Mint=ミント;Cheese=チーズ;Beef Liver=牛レバー;Pork=豚肉;Olive Oil=オリーブオイル;Juice=ジュース;Parsley=パセリ;Chinese Sauce=中華ソース;Chinese Pasta=中華パスタ;Corn Couscous=トウモロコシクスクス;Tapioca Flour=タピオカ粉;Dried Meat=乾燥肉;Coffee=コーヒー;Fish=魚;Shrimp=エビ;Salmon=鮭;Mushroom=マッシュルーム;Cauliflower=カリフラワー;Natto=納豆;Kanikama=カニカマ;Cheese Bread=チーズパン;Bacon=ベーコン;Kari-Kari (Fried Potato)=ポテトスナック;Mayonnaise=マヨネーズ;Miso / Soybean Paste=味噌;Tofu=豆腐;Cassava=キャッサバ;Fiddlehead Fern=ゼンマイ;Chilli=唐辛子;Wood Ear Mushroom=キクラゲ;Minced Beef=牛ひき肉;Sag (Leaf Mustard)=からし菜;Thin Noodle (Dry)=細麺（乾麺）;Beef Skin=牛皮;Chayote=ハヤトウリ;Beans Soup=豆スープ;Tea=紅茶;Cottage Cheese=カッテージチーズ;Mushroom (Champ)=マッシュルーム（チャンプ）;Watermelon=スイカ;Tomato Paste=トマトペースト;Fish Fillet=魚の切り身;Buckwheat=ソバ;Corn Porridge=コーン粥;Pearl Barley Porridge=大麦粥;Semolina=セモリナ粉;Sour Cream=サワークリーム;Dill=ディル;Olive=オリーブ;Cinnamon=シナモン;Bay Leave=ベイリーフ;Mustard=マスタード;Soy Sauce=醤油;Honey=はちみつ;Cardamon=カルダモン`.split(';')){const [k,v]=e.split('=');ja[k]=v}
const list=s=>s.split(';').map(e=>{const [n,q]=e.split(',');if(n.includes('|')){const [a,c]=n.split('|');return [a+' /',q,c]}return [(ja[n]||'')+' / '+n,q]})
export const receiptData=[
 {name:'Sudan',jp:'スーダン',y:.67,at:[.54,.42],items:list('Fava Bean,800 kg;Tomato,2 kg;Onion,3 kg;Eggplant,500 g;Green Pepper,1 kg;Egg,12 pcs;Chard,1 kg;Dried Coriander,3 g;Coriander,250 g;Pumpkin,500 g;Fresh Okra,500 g;Vermicelli,500 g;Lentil,300 g;White Bean,500 g;Rice,120 g;Sorghum Flour,500 g;Wheat Flour,1.5 kg;Fenugreek Seed,17 g;Mallow Leave,800 g;Yogurt,250 g;Peanut Butter,160 g;Lemon,6 pcs;Garlic,500 g;Butter,500 g;Bread,40 pcs;Spices,120 g;Corn Flour,500 g;Beef,4 kg;Chicken,2 kg;Lamb,1 kg;Liver,500 g;Date,1 cup;Hibiscus Fruit,1 cup')},
 {name:'Kyrgyz Republic',jp:'キルギス共和国',y:.53,at:[.64,.27],zig:1,items:list('Flour,650 g;Egg,31 pcs;Butter,210 g;Sugar,295 g;Chicken,3.5 kg;Carrot,9 pcs;Rice,3.3 kg;Mozzarella Cheese,300 g;Potato,27 pcs;Beef,5.5 kg;Onion,19 pcs;Lettuce,1.3 kg;Noodle,2 kg;Milk,700 ml;Tomato,2.4 kg;Cucumber,1.5 kg;Beet,300 g;Cocoa,50 g;Peach,200 g;Grape,200 g;Apple,300 g;Kimchi,100 g;Broccoli,100 g;Eggplant,8 pcs;Spaghetti,600 g;Melon,200 g;Kiwi,100 g;Banana,100 g;Orange,100 g;Green Bean,150 g;Bread,200 g;Spinach,700 g;フンチョーザ（乾燥麺）|Funchoza (Dry; a kind of Noodle),200 g'.replace('Dry; a','Dry a')+';Tuna,30 g;Corn,3 pcs;Green Pepper,13 pcs;Whipped Cream,300 ml;Coriander,400 g;Frozen Vareniki,200 g')},
 {name:'Mongolia',jp:'モンゴル',y:.58,at:[.69,.24],items:list('Beef,745 g;Mutton,5.61 kg;Ham,100 g;Rice,400 g;Onion,129 g;Green Onion,11 g;Carrot,410 g;Potato,1.24 kg;Garlic,6.5 g;Green Pepper,172 g;Red Pepper,8 g;Turnip,155 g;Japanese Raddish,20 g;Cabbage,1.23 kg;Tomato,100 g;Fresh Basil,8 g;Broccoli,100 g;Cucumber,505 g;サラダ用野菜|4 Types of Leaves (for Vegetable Salad),200 g;Apple,420 g;Small Tomato,200 g;Candied Walnut,80 g;Milk,1 L;乳製品（馬乳とヨーグルト）|Dairy Products (Horse Milk and Yogurt),5 kg;Flour,150 g;Bone Soup,2.67 L;Spaghetti,60 g;Cream,130 g;Sesame,10 g;Celery,9 g;Raisin,5 g;Bean,10 g;Egg,3 pcs;Banana,10 pcs;Bread,6 pcs')},
 {name:'Mexico',jp:'メキシコ',y:.97,at:[.13,.38],items:list('Apple,500 g;Banana,400 g;Mango,500 g;Tomato,1 kg;Garlic,5 pcs;Nopal (Edible Cactus),1 kg;Chili,100 g;Carrot,100 g;Zucchini,500 g;Avocado,200 g;Onion,400 g;Potato,100 g;Egg,1 kg;Tortilla,1 kg;Oat,300 g;Almond,50 g;Milk,1 L;Bean,500 g;Oaxaca Cheese,600 g;ソペス（トルティーヤの一種）|Sopes (a kind of Tortilla),10 pcs;Bread,6 pcs;Rice,250 g')},
 {name:'Mozambique',jp:'モザンビーク',y:.71,at:[.55,.68],items:list('Rice,2.1 kg;Pumpkin Leave,350 g;Coconut,3 unit;Tomato,1.75 kg;Onion,1.75 kg;Garlic,750 g;Peanut,600 g;Penne Pasta,500 g;Paprika,10 g;Milk Cream,150 ml;Mint,5 g;Cheese,100 g;Ham,150 g;Beef Liver,1 kg;Cucumber,800 g;Beef,1.6 kg;Potato,500 g;ペリペリ（辛いソース）|Peri-peri (Hot Sauce),50 g;Cabbage,600 g;Pork,1.5 kg;Lettuce,900 g;栄養素強化トウモロコシ粉|Enriched Corn Flour,500 g;Olive Oil,50 ml;Juice,8 L;Parsley,100 g;Coriander,100 g;Carrot,400 g;Green Bean,400 g;Chinese Sauce,75 ml;Chinese Pasta,800 g')},
 {name:'Brazil',jp:'ブラジル連邦',y:.55,at:[.28,.6],items:list('Corn Couscous,20 g;Tapioca Flour,60 g;Rice,4.2 kg;Egg,30 pcs;Ham,13 slices;Cheese,13 slices;Dried Meat,1 kg;Coffee,12 cups;Chicken,2 kg;Fish,1.6 kg;Shrimp,400 g;Beef,1 kg;Salmon,800 g;Bean,500 g;Cabbage,200 g;Tomato,200 g;Cucumber,200 g;Onion,300 g;豚皮を揚げたもの|Crackling (Fried Pork Skin),100 g;Beet,200 g;Zucchini,200 g;Carrot,200 g;Mushroom,200 g;Cauliflower,400 g;Lettuce,200 g;Kimchi,200 g;Pumpkin,200 g;Natto,100 g;Kanikama,250 g;Potato,800 g;Cheese Bread,400 g;Bacon,200 g;Kari-Kari (Fried Potato),200 g;Mayonnaise,50 g;Miso / Soybean Paste,50 g;Tofu,100 g;Cassava,500 g')},
 {name:'Bhutan',jp:'ブータン',y:.88,at:[.7,.33],items:list('Rice,10 kg;Small Tomato,8 pcs;Tomato,4 pcs;Lettuce,50 g;Fiddlehead Fern,300 g;Egg,33 pcs;Broccoli,1.1 kg;Chilli,100 g;Onion,150 g;Potato,1.5 kg;Wood Ear Mushroom,80 g;Fish,400 g;Minced Beef,100 g;Cheese,200 g;Sag (Leaf Mustard),15 leaves;Corn,40 g;Pumpkin,100 g;Mushroom,30 g;Thin Noodle (Dry),20 g;Cauliflower,200 g;Beef Skin,350 g;Coriander,40 g;Chayote,100 g;Cucumber,100 g;Beans Soup,15 cups;Cabbage,200 g;Tea,23 spoon')},
 {name:'Ukraine',jp:'ウクライナ',y:.42,at:[.51,.2],zig:1,items:list('Cottage Cheese,600 g;Bread,2 loafs;Egg,20 pcs;Potato,3 kg;Carrot,2 kg;Beet,500 g;Onion,2 kg;Tomato,3 kg;Cucumber,2 kg;Cabbage,3 big heads;Green Pepper,2 kg;Mushroom (Champ),500 g;Garlic,500 g;Green Onion,500 g;Zucchini,1 kg;Lemon,2 pcs;Green Bean,300 g;Apple,1 kg;Watermelon,1 pc;Tomato Paste,500 g;Chicken,3 kg;Beef,500 g;Pork,1 kg;Fish Fillet,1 kg;Buckwheat,1 kg;Rice,1 kg;Corn Porridge,500 g;Pearl Barley Porridge,500 g;Semolina,1 kg;Raisin,500 g;Butter,200 g;Flour,500 g;Sour Cream,600 g;Dill,200 g;Parsley,200 g;Olive,200 g;Milk,1 L;Cinnamon,15 g;Bay Leave,20 g;Paprika,15 g;Mustard,100 g;Soy Sauce,150 g;Honey,200 g;Cardamon,15 g;Eggplant,1 pc')}
]
// 凍結粉砕の粉。12本×2段。名前の読めない2本は空のまま。
export const powders=[['ウニの殻',[.55,.53,.46]],['未利用魚',[.82,.8,.64]],['ワインの搾りかす',[.27,.09,.08]],['殻ごとの卵',[.86,.6,.28]],['カカオ',[.33,.16,.12]],['皮ごとバナナ',[.8,.76,.6]],['ほうれん草',[.5,.53,.3]],['あおのり',[.3,.42,.18]],['酢',[.85,.79,.58]],['ショートニング（油脂）',[.88,.89,.9]],['',[.6,.55,.18]],['にんじん',[.82,.62,.42]],
 ['樹皮（くろもじ）',[.6,.46,.32]],['ロスフラワー（バラ）',[.42,.17,.25]],['米',[.88,.89,.9]],['マッシュルーム',[.78,.74,.6]],['ビーツ',[.42,.045,.12]],['鶏肉',[.8,.75,.56]],['じゃがいも',[.83,.8,.64]],['醤油の搾りかす',[.66,.4,.17]],['ごま',[.065,.065,.075]],['納豆',[.76,.57,.35]],['ブロッコリー',[.74,.74,.48]],['',[.8,.74,.58]]]
export const frozen=[['大人のためのタコさんウインナー','Octopus-shaped Sausage for Adults'],['魚へんのパスタ','Fish Themed Pasta'],['いくらみたいなたまご','Eggs like Ikura (Salmon Fish Roe)'],['いのちまるごとブイヨン','Bouillon made with the Whole Life'],['世界に運べる魚おにぎり','Fish Onigiri that can be Transported around the World'],['オールイン麺','All-in Noodles'],['おいしい“お好まない”焼き','A Delicious “Okonomanai-yaki”'],['親子丼サンドイッチ','Oyakodon Sandwich'],['本当のたい焼き','The Real Taiyaki']]
export const rices=[['骨太米',['Hearty Rice'],0],['美容米',['Beauty Rice'],0],['高菜チャーハン米',['Takana Fried rice','flavored Rice'],1],['パエリア米',['Paella Rice'],1],['トマト米',['Tomato Rice'],1]]
// 鮨の木札。画面の左右それぞれ、上段・中段・下段を画面に近い側から。空は読めない札。
export const neta=[['しろあしえび','肉厚アワビ','カワハギにぎり','真冬のブリ','いずみ鯛','','若サーモン','アンチエイジング真鯛'],['真紅いくら軍艦','肉厚牡蠣','＿＿＿コハダ','＿＿＿＿穴子','小骨なし穴子','甘いか','大えんがわ','濃厚あじ'],['濃厚あかうに軍艦','いずみ鯛','しめ＿＿','アンチエイジングエビ','真夏のヒラメ','超甘エビ','あんこう軍艦','あたらないかき']]
// EARTH FOODS 25品。h 日本語の見出し、b 英語の見出し、e 縦書きの英名。
export const westNames=['米粉','餅','豆乳','高野豆腐','あんこ','大根','わさび','山椒','かんぴょう','こんにゃく','抹茶','香酸かんきつ']
export const eastNames=['梅干し','椎茸・干し椎茸','昆布','わかめ','のり','寒天','ふぐ','すり身','鰹節','麹・種麹','日本酒・みりん','しょうゆ・みそ','野菜の漬物']
export const foodText={
 米粉:{e:'Kome-ko (Rice Flour)',h:['コメの可能性を広げる','ライスパウダー'],b:['Rice powder that unlocks','the endless potential of rice']},
 餅:{e:'Mochi (Japanese Rice Cake)',h:['手軽で消化バツグンの','エネルギー保存食'],b:['Convenient and highly digestible','energy-sustaining food']},
 豆乳:{e:'Tonyu (Soy Milk)',h:['大豆生まれの','プラントベースミルク'],b:['Plant-based milk','born from soybeans']},
 高野豆腐:{e:'(Freeze Dried Tofu)',b:['Light and Long-lasting','Freeze-dried tofu']},
 あんこ:{e:'(Red Bean Paste)',b:['From Japanese sweets to the world,','the promising red bean paste']},
 大根:{b:['A large root vegetable','where nothing goes to waste']},
 わさび:{b:['A top condiment that delivers','a spicy punch along with functional benefits']},
 山椒:{e:'(Japanese Pepper)',b:['A Japanese herb with a rich aroma','and a refreshing tingling sensation']},
 かんぴょう:{e:'(Dried Gourd Strips)',b:['A stringy dried food','with an interesting texture']},
 こんにゃく:{e:'Konnyaku (Konjac)',b:['A satisfying, jiggly food','made from yams']},
 抹茶:{b:['Take in the all the nutritional benefits','of green tea in powdered form']},
 香酸かんきつ:{e:'Kosan Kankitsu (Japanese Citrus Fruits)',b:['A versatile companion fruit where juice','and peel play their part']},
 梅干し:{h:['梅と塩だけでつくる','酸っぱい保存食']},
 昆布:{h:['うま味と栄養豊富たっぷり、','縁起のよい海藻'],b:['Seaweed of good fortune:','Packed with umami and nutrients']},
 わかめ:{e:'Wakame (Seaweed)',h:['身近で万能な','シーベジタブルの代表選手'],b:['Your go-to, all-around hero','of sea vegetables']},
 のり:{e:'Nori (Dried Seaweed Sheets)',h:['巻く、はさむ、ふりかける、','乾燥海藻'],b:['Dried seaweed for wrapping,','stuffing and sprinkling']},
 寒天:{e:'Kanten (Agar)',h:['演出上手な海藻由来の','ノンカロリー食材'],b:['Seaweed-derived, calorie-free ingredient','that excels in presentation']},
 ふぐ:{e:'Fugu (Pufferfish)',h:['日本の高級魚、','世界の未利用魚'],b:['A luxury fish in Japan,','yet an unexplored treasure around the world']},
 すり身:{e:'Surimi (Fish Paste)',h:['変幻自在の','魚加工クリエイター'],b:['A versatile creator','of processed fish']},
 鰹節:{e:'Katsuobushi (Dried Bonito Flakes)'},
 'しょうゆ・みそ':{h:['日本の食に欠かせない、','大豆発酵調味料']}
}
