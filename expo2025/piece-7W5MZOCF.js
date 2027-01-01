import{recordVisit,releaseChildren,visitStart,watchVisit}from"./piece-OL4KRDFD.js";import{discardBuffer,uploadLighting}from"./piece-SOILGYMO.js";import{buildVenueNormals}from"./piece-42O5ET72.js";var hashes={"model/hall-w03-media.webp":"baac3626bf","model/hall-w03-walls.webp":"7fdea96397","model/hall-w03-right.webp":"c5d81ad165","model/grove-6_m5.dat":"db4c03555a","model/grove-5_m5.dat":"48fb519e0d","model/grove-8_m2.dat":"c7381b4e9a","model/grove-8_m1.dat":"8ca65d7917","model/grove-7_m3.dat":"d58850ec66","model/grove-7_m2.dat":"026eb98472","model/grove-7_m1.dat":"ff3c45f357","model/grove-6_m4.dat":"4788c640b7","model/grove-6_m3.dat":"8e4373593d","model/grove-6_m2.dat":"85c365fc1b","model/grove-5_3.dat":"e2af61cc7a","model/grove-5_0.dat":"008e1cbd41","model/grove-5_m3.dat":"7e6f10d385","model/grove-5_m2.dat":"b3ca8503ed","model/grove-4_3.dat":"d57e4ea0bc","model/grove-4_2.dat":"effac8d893","model/grove-4_1.dat":"9f1bef8f73","model/grove-4_0.dat":"12c215f5da","model/grove-4_m3.dat":"21f36b0b36","model/grove-4_m2.dat":"a21ffb1302","model/grove-3_m4.dat":"63beb7bc51","model/grove-3_m2.dat":"811a7f81c6","model/grove-3_m1.dat":"eb4cad2618","model/grove-2_3.dat":"4c88c21bbb","model/grove-2_2.dat":"88897780ec","model/grove-2_1.dat":"1567a461e8","model/grove-2_m4.dat":"772e8d3f2d","model/grove-2_m2.dat":"b33c696773","model/grove-1_2.dat":"33c04d1b90","model/grove-1_1.dat":"324b39d720","model/grove-1_m6.dat":"c7f2690c9a","model/grove-1_m5.dat":"9238c65bce","model/grove-1_m3.dat":"38b461add3","model/grove-1_m2.dat":"c157ff0b3b","model/grove-1_m1.dat":"740803d913","model/grove-0_1.dat":"de026e17d5","model/grove-0_0.dat":"96bd36508a","model/grove-0_m7.dat":"ad319217c8","model/grove-0_m6.dat":"75e02ff943","model/grove-0_m5.dat":"43d47ec3a3","model/grove-0_m4.dat":"ac0b31ac72","model/grove-0_m3.dat":"27c8b16651","model/grove-0_m2.dat":"0f73f0a674","model/grove-0_m1.dat":"d9a872a575","model/grove-m9_m4.dat":"7ed35d0b03","model/grove-m8_m4.dat":"af07d40817","model/grove-m8_m3.dat":"b0e796bbd3","model/grove-m7_m4.dat":"4352f6222d","model/grove-m7_m3.dat":"87a719c747","model/grove-m6_m4.dat":"467f959011","model/grove-m6_m3.dat":"543c64b81c","model/grove-m5_0.dat":"a7913ec3b6","model/grove-m5_m3.dat":"03815825f4","model/grove-m4_1.dat":"094fe42ada","model/grove-m4_0.dat":"6c5fafd624","model/grove-m4_m5.dat":"9f53b5ed7f","model/grove-m4_m3.dat":"adf22a47fa","model/grove-m4_m2.dat":"09411bdb7e","model/grove-m3_2.dat":"6130541873","model/grove-m3_m5.dat":"d8ef47a624","model/grove-m3_m3.dat":"96e158ff2b","model/grove-m3_m2.dat":"f75fdbdfe7","model/grove-m2_m5.dat":"ad265105f1","model/grove-m2_m3.dat":"e10876f4ff","model/grove-m2_m2.dat":"a50a7bd3eb","model/grove-m12_m6.dat":"23e17554fb","model/grove-m12_m5.dat":"7c81c302c3","model/grove-m11_m9.dat":"36c0d313b7","model/grove-m11_m8.dat":"3bde9fb310","model/grove-m11_m7.dat":"d8b04debe9","model/grove-m11_m6.dat":"7e9e4f6ccb","model/grove-m11_m5.dat":"3711964abb","model/grove-m11_m4.dat":"0813a5b14e","model/grove-m10_m4.dat":"801a71a738","model/grove-m1_1.dat":"6dcd7c31e3","model/grove-m1_0.dat":"9ad81d1b3f","model/grove-m1_m7.dat":"346882a1e6","model/grove-m1_m3.dat":"4a527d48bd","model/grove-m1_m2.dat":"36aaab1f5d","model/grove-m1_m1.dat":"be7df99a99","model/osaka-reborn-print.webp":"cdf15121a7","model/osaka-court.dat":"bd3d653763","model/japan-plant-letter.webp":"12d7b5d1ba","model/japan-letter.webp":"2472a28997","model/japan-hall.json":"3405d229ae","model/az-water.webp":"ea6284f1e9","model/az-tea.webp":"88ccc6c0fa","model/az-gowns.dat":"60f80809bb","model/italia-deposizione.webp":"66755fc6cc","model/italia-codice-63.webp":"00e67b64c3","model/italia-codice-62.webp":"25b240b279","model/psyche-158.dat":"4295f0ddd9","model/m-lux-visit.webp":"32330273e9","model/lux-visit.webp":"12c34a234e","model/az-panels.webp":"ff2239d2c9","model/az-figures.dat":"36c9616d14","model/gate-gloss.webp":"757ba6fc17","model/osaka-stage-guide.webp":"0df0c3130c","model/osaka-ale-guide.webp":"f05bf5fe01","model/osaka-water-guide.webp":"b660de7ac8","model/kansai-lines.dat":"7dd44f1257","model/2-0-0.webp":"dd690b651c","model/2-1-0.webp":"c90d03bb53","model/2-2-0.webp":"be40c08717","model/2-3-0.webp":"f9cf0ae42d","model/3-0-0.webp":"388d8b8d52","model/3-1-0.webp":"e9922b7ba4","model/3-10-0.webp":"14d87c04d0","model/3-11-0.webp":"e323f6497e","model/3-12-0.webp":"5b494462e9","model/3-13-0.webp":"4ef13bf2f6","model/3-13-1.webp":"e016825c77","model/3-14-0.webp":"f1cebaaf72","model/3-17-0.webp":"7191c5176d","model/3-17-1.webp":"e0a7706ea5","model/3-18-0.webp":"44e88b9c72","model/3-19-0.webp":"ada4fb8908","model/3-2-0.webp":"06ee41cb28","model/3-20-0.webp":"c4dc9d279c","model/3-24-0.webp":"8b4c95908f","model/3-25-0.webp":"bbd8726880","model/3-26-0.webp":"20cbc1a247","model/3-27-0.webp":"a0f3d62de6","model/3-29-0.webp":"9b555c2c0a","model/3-3-0.webp":"5bd9778f01","model/3-30-0.webp":"ebc5cec973","model/3-31-0.webp":"39487b7c71","model/3-31-1.webp":"7eb593d445","model/3-31-2.webp":"cf767a0123","model/3-32-0.webp":"7e84c6bfae","model/3-34-0.webp":"224adc0dad","model/3-35-0.webp":"8c42d6e803","model/3-36-0.webp":"948ec6c61b","model/3-37-0.webp":"e8ea96e3f4","model/3-37-1.webp":"3065379023","model/3-37-2.webp":"3a866649ab","model/3-38-0.webp":"e3d8622545","model/3-4-0.webp":"3104f7fe66","model/3-4-1.webp":"0664168bc4","model/3-40-0.webp":"878c084263","model/3-40-1.webp":"a005074e41","model/3-41-0.webp":"732d9ee988","model/3-44-0.webp":"0ec174a1a0","model/3-46-0.webp":"db982f44d1","model/3-47-0.webp":"851840a36a","model/3-48-0.webp":"e711b63909","model/3-49-0.webp":"cb09ad928a","model/3-5-0.webp":"c06ffaa6ee","model/3-50-0.webp":"c911a11f04","model/3-52-0.webp":"56f35a3315","model/3-52-1.webp":"bb61278f24","model/3-53-0.webp":"6614111ca0","model/3-55-0.webp":"7cb58d383a","model/3-56-0.webp":"fd53129b00","model/3-57-0.webp":"2e37920b8f","model/3-59-0.webp":"a99c0706b4","model/3-6-0.webp":"de246ad013","model/3-60-0.webp":"25f1f9f856","model/3-60-1.webp":"5162b324d1","model/3-61-0.webp":"43d15829d3","model/3-64-0.webp":"4ca15a0616","model/3-66-0.webp":"553c5f244f","model/3-67-0.webp":"be2c969427","model/3-67-1.webp":"12b0fab3d1","model/3-68-0.webp":"8cccc3b857","model/3-69-0.webp":"ee03aa51db","model/3-7-0.webp":"702af025cd","model/3-70-0.webp":"4291e62d8d","model/3-71-0.webp":"03cf55d91f","model/3-73-0.webp":"c58bf1c0e7","model/3-76-0.webp":"28da527514","model/3-77-0.webp":"f703ff57d7","model/3-80-0.webp":"55ee7a408a","model/3-81-0.webp":"e979bcf156","model/3-82-0.webp":"1a8d4c88c3","model/3-84-0.webp":"d643a4d1df","model/3-86-0.webp":"858501dfc6","model/3-88-0.webp":"a6221a5b6a","model/3-90-0.webp":"4e1f39eb85","model/america.dat":"b94c4d592d","model/applause.dat":"da3ba56974","model/b0.dat":"493035ffcb","model/b1.dat":"41131114ea","model/b10.dat":"99cfbe586d","model/b11.dat":"19edc7e167","model/b12.dat":"5ad78414f9","model/b13.dat":"3a39427809","model/b14.dat":"a80fde8513","model/b17.dat":"55cd9671df","model/b18.dat":"7525c3da6c","model/b19.dat":"0af8efb758","model/b2.dat":"ad53c1cdcb","model/b20.dat":"8a87598808","model/b24.dat":"e0cb4b7639","model/b25.dat":"1da6623c9a","model/b26.dat":"bfcf465937","model/b27.dat":"860750032a","model/b29.dat":"9e187e8707","model/b3.dat":"b580c920d6","model/b30.dat":"9f9bdf7058","model/b31.dat":"a13f7153b0","model/b32.dat":"0086e03c2e","model/b34.dat":"6a249c03b6","model/b35.dat":"72bffae0d4","model/b36.dat":"fa887f4a4f","model/b37.dat":"e1ad640140","model/b38.dat":"2fb2aadfa4","model/b4.dat":"e8d6c34d32","model/b40.dat":"a776ae8bf7","model/b41.dat":"fbc5e560bf","model/b44.dat":"22d109f93b","model/b46.dat":"61f3438e62","model/b47.dat":"80b0cb8145","model/b48.dat":"b470f7023f","model/b49.dat":"467757f4d6","model/b5.dat":"2ae1948e6d","model/b50.dat":"72f6eaa6ba","model/b52.dat":"956a3f4f9c","model/b53.dat":"64e40256a1","model/b55.dat":"0da8a66562","model/b56.dat":"682c275abc","model/b57.dat":"1883ef61d9","model/b59.dat":"44301eef3a","model/b6.dat":"8e58a31c42","model/b60.dat":"3c063b7c81","model/b61.dat":"645736fc9e","model/b64.dat":"c137e49755","model/b66.dat":"44ea42ebcc","model/b67.dat":"043f2cef62","model/b68.dat":"e4a22f0a3e","model/b69.dat":"fda53b2bef","model/b7.dat":"f02ae85ea8","model/b70.dat":"43009ba103","model/b71.dat":"adb4a4bd46","model/b73.dat":"dc3dfbb562","model/b76.dat":"041473dfbc","model/b77.dat":"0f3496da7a","model/b80.dat":"a593927352","model/b81.dat":"45719b9ace","model/b82.dat":"24773539d0","model/b84.dat":"593d62e493","model/b86.dat":"ee4e63737a","model/b88.dat":"fad18abe01","model/b90.dat":"b278960d71","model/bases.json":"16541756b6","model/basins.json":"65846e2dca","model/beam.dat":"097489d5c9","model/bounce.dat":"237cff6ae0","model/branch.webp":"7a1aed095a","model/brocade.webp":"c1c7f0cb69","model/bush.webp":"a4944f2da4","model/cloud.dat":"e41b0c01a7","model/commons-front.dat":"6b13c588ff","model/concrete_pavement_02.webp":"eff91dcbbd","model/cour-close.dat":"3574585e9a","model/cour-credits.txt":"9f7e36ae5c","model/cour-marble.dat":"15e5ef86cb","model/cour-walk.dat":"b024f3c3f0","model/cross-beams.dat":"02736a1d98","model/crown.webp":"d6db33af5b","model/curtain.webp":"a0dfbfd067","model/day.bin":"10345585ee","model/detail.json":"f5ca9cd095","model/east-plaza.dat":"4202f6a4f1","model/encore.dat":"e98d1a3938","model/escalier.json":"1d64a8a999","model/facades.dat":"3beb1c3b1f","model/fan-points.dat":"5da8c43897","model/fire-arcs.dat":"aa917690b5","model/fire-lights.dat":"b4681a2655","model/fixed-glints.dat":"bfd727a112","model/fixtures.json":"8aa1272c30","model/flight-dark.dat":"59e42e6058","model/flight-sun.dat":"3edcdc17ee","model/flight.dat":"a833966fe2","model/gate-air.dat":"1bd43bea6a","model/gate-projection.dat":"ffbbb7cde7","model/gate-return.dat":"99394cee22","model/gate-vapor.dat":"3d4ef72e4f","model/grass_ground.webp":"25c7bb85d7","model/greenwall.dat":"122c349f20","model/grove.json":"844e95bde7","model/guide.json":"15aa88b711","model/south-stage-sign.webp":"b4c1185ecb","model/hanging.dat":"b1d44786c1","model/haze-jets.dat":"5903b43972","model/herb.webp":"873f048a15","model/hinoki_planks.webp":"22d3f80d89","model/iris.json":"c3f16c9911","model/irises.dat":"c3a8ee685c","model/island.webp":"d9963167a9","model/jasmine.json":"eb3742b37b","model/jet-crest.dat":"6fe29ebc6b","model/jet-light.dat":"7b2e7e99d2","model/jet-spray.dat":"0ca3a6e26f","model/joy.dat":"172dde41e7","model/korea.dat":"2c14d439d0","model/lagoon-shafts.dat":"1b3711e07b","model/lamp-clock.dat":"0735710b00","model/lamplight.dat":"b6714d5239","model/led-core.dat":"6d3e693260","model/letters.json":"60009af2a3","model/low.dat":"dbf528870f","model/2-sky-2.webp":"146da3be76","model/2-sky-3.webp":"9468fe7ae6","model/m-2-sky-2.webp":"1122dc8c43","model/m-2-sky-3.webp":"fb0abcf2f3","model/2-sky-1.webp":"d104b81f4b","model/m-2-sky-1.webp":"9a2587d5be","model/2-sky-0.webp":"d40b0e0e75","model/m-2-sky-0.webp":"afe83c0711","model/m-2-0-0.webp":"9cc0ee44ae","model/m-2-1-0.webp":"a21a9a18f1","model/m-2-2-0.webp":"4dd507a72e","model/m-2-3-0.webp":"d05d358fd5","model/m-3-0-0.webp":"5592383f08","model/m-3-1-0.webp":"5d91fa2c0b","model/m-3-10-0.webp":"da8b090e13","model/m-3-11-0.webp":"00c8df31a5","model/m-3-13-0.webp":"75a63e0933","model/m-3-13-1.webp":"5361765d22","model/m-3-14-0.webp":"1a25204b71","model/m-3-17-0.webp":"bfa24a51b3","model/m-3-17-1.webp":"30384f0405","model/m-3-18-0.webp":"6cdad0f5cc","model/m-3-19-0.webp":"0dfe0f3896","model/m-3-20-0.webp":"01fd1a8466","model/m-3-25-0.webp":"6ca7dc82b5","model/m-3-3-0.webp":"d1215ac463","model/m-3-31-0.webp":"2752f05c2f","model/m-3-31-1.webp":"b7f1c93f2b","model/m-3-31-2.webp":"e48ea11849","model/m-3-32-0.webp":"9fdf304594","model/m-3-34-0.webp":"de540f22d4","model/m-3-35-0.webp":"1d44a359a7","model/m-3-36-0.webp":"5e950c99b6","model/m-3-37-0.webp":"b6c55521a5","model/m-3-37-1.webp":"7c635baa1f","model/m-3-37-2.webp":"4cdd284b0a","model/m-3-38-0.webp":"02d11f40c8","model/m-3-4-0.webp":"6597af24dc","model/m-3-4-1.webp":"e7d836f8cd","model/m-3-40-0.webp":"1ab144bef4","model/m-3-40-1.webp":"9fd57568ed","model/m-3-41-0.webp":"0257513f99","model/m-3-44-0.webp":"814d2abe2d","model/m-3-46-0.webp":"8073c2cb63","model/m-3-47-0.webp":"1ac2068196","model/m-3-48-0.webp":"1b4482c79a","model/m-3-49-0.webp":"caf41874ca","model/m-3-5-0.webp":"1825ae8aad","model/m-3-50-0.webp":"e376cd89a6","model/m-3-52-0.webp":"3cb2685f03","model/m-3-52-1.webp":"394a4406c9","model/m-3-53-0.webp":"7ced7fa09e","model/m-3-56-0.webp":"d0052d4d50","model/m-3-57-0.webp":"6a5af23cb2","model/m-3-59-0.webp":"5a3ee59dce","model/m-3-6-0.webp":"5b8f98200d","model/m-3-60-0.webp":"2d56fd6e3a","model/m-3-60-1.webp":"3a89cd4beb","model/m-3-61-0.webp":"e08d2492db","model/m-3-64-0.webp":"7b28ca0d7d","model/m-3-66-0.webp":"2cf83eaa23","model/m-3-67-0.webp":"bd71e32990","model/m-3-67-1.webp":"ff9d8cf5bf","model/m-3-68-0.webp":"a32d45cd12","model/m-3-69-0.webp":"290580d9cd","model/m-3-7-0.webp":"90134f8d0f","model/m-3-70-0.webp":"140db01446","model/m-3-71-0.webp":"9f1282e43e","model/m-3-73-0.webp":"512b3f691d","model/m-3-76-0.webp":"af1d445cd6","model/m-3-77-0.webp":"8c4548230b","model/m-3-81-0.webp":"1fcd3aba9f","model/m-3-82-0.webp":"a3ef9da111","model/m-3-84-0.webp":"142d011590","model/m-3-88-0.webp":"f38a5506fc","model/mercury.dat":"8949883979","model/mist-glints.dat":"2d432a0176","model/moon.webp":"a6dd3434ec","model/nav-blocks.dat":"6df3b0c5cf","model/nav.dat":"698d31d1c1","model/night-pulse.dat":"2b74f8b7e8","model/night-rays.dat":"fb53a5a54f","model/night.bin":"2c335751d9","model/noon.dat":"eb74856b16","model/ntt.dat":"3d496edc58","model/optics.bin":"5fa9ffdc37","model/orbs.json":"3c6d9a9bee","model/osaka.dat":"1977714a32","model/paths.dat":"e994b876c1","model/petals.dat":"81940fb5fd","model/places.json":"bab2e6b83a","model/prism.dat":"b62bb702ea","model/pulse-water.dat":"2f6fc46620","model/radiosity.dat":"fec70154a3","model/rapid-beams.dat":"1478334706","model/rays.dat":"2ce8da422c","model/rear-rays.dat":"d95d4bc879","model/red-tide.dat":"20c16eb44a","model/ring.webp":"f77aa4aa01","model/rootbed.dat":"a93d77fd5f","model/score.json":"18e1bafff3","model/screen-light.dat":"040640f187","model/section-runs.dat":"245886b607","model/seedbed.dat":"3091f8efc5","model/shafts.dat":"a139816f60","model/shore.dat":"7e297ab99e","model/future-paving.dat":"d9d7f81a21","model/signature-course.dat":"6d14f57da1","model/signs.webp":"10d9e26879","model/sills.json":"7a4a9c0fe2","model/silver.dat":"30f3d0fffe","model/siteground.dat":"22f3235ae8","model/sky-flux.dat":"a4bfad94e0","model/sky1.webp":"8510a6e9c1","model/sky2.webp":"3f921e362a","model/sky3.webp":"711657b821","model/skyLight.dat":"2c0f7a4a9d","model/skymeadow.dat":"177dfce958","model/stageflight.dat":"5a15f07b59","model/stars.webp":"704bfa77d5","model/steed.dat":"857da7ce87","model/steering.dat":"d0ab3808dd","model/stoneNormal.webp":"3d6c4f8d1b","model/street.json":"7620a3147d","model/sweep-runs.dat":"16bc077017","model/swiss.dat":"b842ad4f89","model/terrace.json":"7225cd7eb8","model/tide.dat":"537255564a","model/tides.json":"41032a4830","model/timber.dat":"68ead418f9","model/traces.dat":"1e27200a02","model/tree.webp":"02ae083435","model/uplift.dat":"2a47dcea41","model/vapor.dat":"e770b357ec","model/venue-soils.dat":"b51ea0ae4e","model/venue-map.svg":"4748dc405e","model/venue-sculptures.dat":"9cb31bfed8","model/walk-map.svg":"a77a4b3834","model/water-drawing.dat":"c97b3d2697","model/water-sweep.dat":"d117520258","model/wave-points.dat":"4350592afa","model/wear.webp":"5c6fdd8f1d","model/welcome.dat":"b24da01ebc","model/west-court.dat":"485472a7df","model/west.dat":"f19536b97a","model/wing-arcs.dat":"eec051c7a6","model/wing-projection.dat":"845fca30dd","model/woodNormal.webp":"9c07b62e13","model/woods.dat":"2022350d96","model/woods.json":"bd3611a43e","views/c0.webp":"34bba4d603","views/c1.webp":"ca5f03c66b","views/c2.webp":"069bff8e90","views/c3.webp":"875e0ffa70","views/c4.webp":"b3b67fd4b5","views/c5.webp":"7222e408c6","views/c6.webp":"bcc5763a66","views/c7.webp":"09b5a21592","views/c8.webp":"772454a0dc","views/day-0.webp":"7e0859af8a","views/day-105.webp":"b3117d6c16","views/day-147.webp":"7e386020f6","views/day-203.webp":"fc9519d2d1","views/day-264.webp":"b04fa7755e","views/day-37.webp":"cdc864f08a","views/drone-0.webp":"10ae19ec75","views/drone-108.webp":"4cc005e915","views/drone-148.webp":"70130685a1","views/drone-179.webp":"e4e4211252","views/drone-217.webp":"2a3b286505","views/drone-274.webp":"cf44def7f6","views/drone-333.webp":"24edce4a10","views/drone-370.webp":"21ddbb11a4","views/drone-40.webp":"6ed85ad1b1","views/drone-429.webp":"1aa237690b","views/drone-465.webp":"4bad68334c","views/drone-501.webp":"2faf3be310","views/drone-542.webp":"c6f563dec3","views/drone-583.webp":"06a1e8bb91","views/drone-594.webp":"93ddb2681a","views/drone-611.75.webp":"eceb449019","views/drone-632.08.webp":"ce7488a5e8","views/drone-654.25.webp":"3dc3aa5983","views/drone-690.webp":"5c15147458","views/drone-700.5.webp":"d609898d9f","views/fire-0.webp":"2ca3fd7714","views/fire-104.webp":"80dc674e20","views/fire-119.webp":"8d62656b5b","views/fire-133.webp":"6cc069197e","views/fire-163.webp":"9133c155e7","views/fire-175.webp":"a2439cc709","views/fire-192.webp":"ecb3e7cad0","views/fire-206.webp":"f9483161fe","views/fire-23.webp":"90b8d6dc46","views/fire-233.webp":"874e6cfadc","views/fire-240.webp":"c5713db7f9","views/fire-264.webp":"586fe6d3b9","views/fire-285.webp":"f747fb4a84","views/fire-297.webp":"d672171c7d","views/fire-3.webp":"fa2e5188fb","views/fire-310.webp":"8bb4027b7f","views/fire-37.webp":"68d5e1ff94","views/fire-59.webp":"d1e76d322f","views/night-0.webp":"0f5640880b","views/night-1115.webp":"9eab86ec52","views/night-1136.webp":"b56c91a06d","views/night-1192.webp":"8df3c3c5a4","views/night-1307.webp":"8a9ab9fd0a","views/night-1352.webp":"5d458895cd","views/night-137.webp":"7f208f3338","views/night-228.webp":"801a2413ba","views/night-448.webp":"c4d2066650","views/night-523.webp":"88632c5e58","views/night-58.webp":"cceaca271b","views/night-580.webp":"e706d1b32e","views/night-590.1.webp":"cce122f037","views/night-598.1.webp":"c6f48522b1","views/night-667.41.webp":"b6ca505545","views/night-685.6.webp":"3959a91ec7","views/night-701.9.webp":"c72c887254","views/night-718.webp":"9592780085","views/night-734.03.webp":"f1dbf50179","views/night-749.08.webp":"b62e33559e","views/night-775.webp":"76666be265","views/night-956.webp":"0b38bdd6b3"};function asset(path3){return hashes[path3]?path3+"?v="+hashes[path3]:path3}var timberShader=`
float woodSeed(vec2 cell) {
  vec3 p=fract(vec3(cell.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float filteredRings(float t,float pixel){
  float fade=1.-smoothstep(.166,.72,pixel);
  float late=smoothstep(.39,.92,cos(6.2831853*t));
  return mix(.264,late,fade);
}
vec3 glulam(vec2 source,vec2 ring,vec3 p,inout vec3 n,float dist){
  bool cutEnd=source.x>13.9;
  bool post=source.x>7.9;
  float east=step(-.515,ring.x/322.)*step(ring.x/322.,.256);
  vec3 tone=post?mix(vec3(1.532,1.519,1.562),vec3(1.581,1.604,1.665),east):vec3(1.334,1.231,1.181);
  vec2 metres=source/vec2(.203,.269);
  float variation=post?ring.x*.096+ring.y*.047:p.y*.17+ring.x*.014+ring.y*.075;
  float fluted=metres.y*(post?33.3333:31.25);
  float lamella=floor(fluted);
  float r0=woodSeed(vec2(lamella,post?31.:5.));
  float r1=woodSeed(vec2(lamella+1.,post?31.:5.));
  float px=clamp(fwidth(fluted),.003,2.);
  float board=fract(fluted);
  float margin=min(board,1.-board);
  float seam=(1.-smoothstep(.002,.022+px,margin))*min(1.,.039/px);
  // 原画は13段の床板。板間の溝を避け、節を含む中央部だけを抽出する。
  float strip=source.y*13.;
  float t=fract(strip);
  float fold=t;
  vec2 coord=vec2(source.x*.821+.24*sin(variation), (floor(strip)+.077+.846*fold)/13.);
  vec2 ddx=dFdx(source)*vec2(.821,.846);
  vec2 ddy=dFdy(source)*vec2(.821,.846);
  vec3 stock=textureGrad(wood,coord,ddx,ddy).rgb;
  vec2 along=vec2(source.x*1.115+.51,source.y*.89+.179);
  vec3 grainTint=texture2D(wood,along).rgb;
  stock=max(stock,stock*.65+grainTint*.31);
  float distanceFade=1.-smoothstep(9.,30.,dist);
  vec3 base=stock*tone;
  if(dist<32.){
    // 木口の波紋、板目、接着層。画面の1画素より細い夏目は面積平均に移る。
    vec2 face=metres+vec2(0.,(r0-.5)*.019);
    float wave=sin(metres.x*3.33+variation);
    float path=metres.y+.00073*wave+.00321*sin(metres.x*1.091+variation*.37);
    path+=.00019*cos(metres.x*12.67+variation);
    float rings=path*238.+.78*sin(path*114.)+.166*wave+.193*(r0-.5);
    if(cutEnd){
      vec2 origin=vec2(.263,-.129+lamella*.032);
      vec2 delta=vec2(mod(face.x,1./.203),metres.y)-origin;
      rings=length(delta)*213.+.46*sin(14.*delta.y+variation);
      base=mix(base,vec3(.595,.427,.269)*(.93+.15*r0),.45);
    }
    float late=filteredRings(rings,fwidth(rings));
    float grainDetail=1.+(.268-late)*.128;
    float band=mix(.958,1.041,mix(r0,r1,smoothstep(.93,1.,board)));
    float shade=mix(1.,band,1.-smoothstep(.35,1.12,px));
    base*=mix(1.,grainDetail*shade*(1.-.289*seam),distanceFade);
    vec3 woodN=textureGrad(woodNormal,coord,ddx,ddy).xyz*2.-1.;
    vec3 dir=post?vec3(.0,1.,.0):normalize(vec3(p.x,.0,p.z)+vec3(.0001));
    vec3 tangent=cross(n,dir);
    vec3 bump=tangent*(woodN.y*.53+seam*.125*sign(board-.5))+cross(tangent,n)*woodN.x*.42;
    n=normalize(n+bump*distanceFade);
  }
  float warm=.988+.028*cos(variation*2.15);
  return base*warm;
}
`;function timberVertices(view,n2,min,range){const pos=new Float32Array(n2*3),uv=new Float32Array(n2*2);const[mx,my,mz,mu,mv]=min,[rx,ry,rz,ru,rv]=range;const dy=2*n2,dz=4*n2,du=6*n2,dv=8*n2;let x=0,y2=0,z=0,u2=0,v2=0;for(let a=0,b=0;a<dy;a+=2,b+=3){x=x+view.getUint16(a,true)&65535;y2=y2+view.getUint16(a+dy,true)&65535;z=z+view.getUint16(a+dz,true)&65535;u2=u2+view.getUint16(a+du,true)&65535;v2=v2+view.getUint16(a+dv,true)&65535;pos[b]=mx+rx*x/65534;pos[b+1]=my+ry*y2/65534;pos[b+2]=mz+rz*z/65534;uv[a]=mu+ru*u2/65534;uv[a+1]=mv+rv*v2/65534}return{pos,uv}}function timberIndices(bytes2,view,n2,count,total,columns2,group){const indices=n2>65535?new Uint32Array(count):new Uint16Array(count);let index=0,j=count,a=0,b=0,c6=0;for(let i=0;i<count;i++){let code=bytes2[i];if(code===255){if(columns2){const delta=bytes2[j]|bytes2[j+total]<<8|bytes2[j+2*total]<<16|bytes2[j+3*total]<<24;j++;code=(group===200?a:c6)+(delta>>>1^-(delta&1))|0;a=b;b=c6;c6=code}else{code=view.getUint32(j,true);j+=4}}index+=code>>>1^-(code&1);indices[i]=index}return indices}async function decodeTimber(stream,columns2,signal2){const size=18613634,outputSize=34749718;const bytes2=new Uint8Array(597228+4*299991),view=new DataView(bytes2.buffer);const reader=stream.getReader(),text2=new TextDecoder,parts2=[];let chunk,at3=0,consumed=0,output=0;const invalid=()=>new TypeError("木組みの展開寸法が一致しません");async function read(length,offset=0){if(offset+length>bytes2.length||consumed+length>size)throw invalid();consumed+=length;while(length){if(!chunk||at3===chunk.length){const{value,done}=await reader.read();if(signal2.aborted)throw new DOMException("展開を中断しました","AbortError");if(done)throw invalid();chunk=value;at3=0}const take=Math.min(length,chunk.length-at3);bytes2.set(at3===0&&take===chunk.length?chunk:chunk.subarray(at3,at3+take),offset);at3+=take;offset+=take;length-=take}}try{while(consumed<size){await read(56);const group=view.getUint32(0,true),n2=view.getUint32(4,true);const count=view.getUint32(8,true),len=view.getUint32(12,true);output+=20*n2+(n2>65535?4:2)*count;if(parts2.length>=39||!n2||!count||len>5||output>outputSize)throw invalid();const min=[],range=[];for(let i=0;i<5;i++){min.push(view.getFloat32(16+i*4,true));range.push(view.getFloat32(36+i*4,true))}await read(len);const label=text2.decode(bytes2.subarray(0,len));await read(10*n2);const{pos,uv}=timberVertices(view,n2,min,range);await read(count);let total=0;for(let i=0;i<count;i++)total+=bytes2[i]===255;await read(4*total,count);const indices=timberIndices(bytes2,view,n2,count,total,columns2,group);parts2.push({group,label,pos,uv,indices})}if(parts2.length!==39||output!==outputSize||at3!==chunk.length)throw invalid();while(true){const{value,done}=await reader.read();if(signal2.aborted)throw new DOMException("展開を中断しました","AbortError");if(done)return parts2;if(value.length)throw invalid()}}catch(error){await reader.cancel().catch(()=>{});throw error}finally{try{bytes2.buffer.transfer?.(0)}catch{}}}var transient=new Set([408,500,502,503,504]);function modelTexture(file,mobile){const reduced="model/m-"+file;return mobile&&asset(reduced)!==reduced?reduced:"model/"+file}var early=["timber.dat","low.dat","facades.dat","hanging.dat","2-0-0.webp","2-1-0.webp","2-2-0.webp","2-3-0.webp","ring.webp","signs.webp","osaka.dat","ntt.dat","steed.dat","b81.dat","3-81-0.webp","mercury.dat","score.json","letters.json","east-plaza.dat","grove.json","bases.json","seedbed.dat","rootbed.dat","venue-soils.dat","greenwall.dat","america.dat","swiss.dat","commons-front.dat","sills.json","jasmine.json","orbs.json","detail.json","venue-sculptures.dat","brocade.webp","welcome.dat","joy.dat","korea.dat","tides.json","b31.dat","3-31-1.webp","terrace.json","escalier.json","iris.json","silver.dat","fixtures.json","radiosity.dat","basins.json"];var repeats=new Map;var fetching=new Map;var large=new Set(["model/paths.dat","model/fire-lights.dat","model/tide.dat"]);var timeout;function expire(){clearTimeout(timeout);repeats.clear()}var session=new AbortController;var modelSignal=session.signal;function stopModels(){endModels();expire();fetching.clear();session.abort()}var queue;function beginModels(mobile=false,earlyStart=false){if(modelSignal.aborted||queue)return;const unclaimed=new Map;const pending=new Set(early.map(f=>modelTexture(f,mobile))),ready=new Map;let running=0,demanded=false;const pump=(consume2=false)=>{if(consume2)demanded=true;while(pending.size&&running<(demanded?6:earlyStart?4:2)&&ready.size<(demanded?16:earlyStart?6:2)){const path3=pending.values().next().value;pending.delete(path3);running++;const controller=new AbortController,cancel=()=>controller.abort();unclaimed.set(path3,cancel);modelSignal.addEventListener("abort",cancel,{once:true});const request=download(path3,"prepared",null,controller.signal).finally(()=>{modelSignal.removeEventListener("abort",cancel);unclaimed.delete(path3);running--;pump()});request.catch(()=>{});ready.set(path3,request)}};queue={pending,ready,pump,unclaimed};pump()}function endModels(){if(typeof document!=="undefined")document.getElementById("tourLinks")?.finish?.();if(!queue)return;queue.pending.clear();for(const cancel of queue.unclaimed.values())cancel();delete queue.letters;queue.ready.clear();queue=null}async function readModel(path3,type="json",signal2=modelSignal,target){if(signal2.aborted||modelSignal.aborted)throw new DOMException("取得を中断しました","AbortError");if(signal2!==modelSignal&&AbortSignal.any)signal2=AbortSignal.any([signal2,modelSignal]);if(queue&&path3==="model/letters.json"&&type==="json"&&signal2===modelSignal){const current=queue;if(!current.letters){const request=consume(path3,type,signal2).then(value=>{if(signal2.aborted)throw new DOMException("取得を中断しました","AbortError");return value});current.letters=request;request.catch(()=>{if(current.letters===request)delete current.letters})}return current.letters}return consume(path3,type,signal2,target)}async function consume(path3,type,signal2,target){const job=queue?.ready.get(path3);if(!job){queue?.pending.delete(path3);if(type==="gzip"&&signal2===modelSignal&&large.has(path3)){const url=asset(path3);if(!repeats.has(url)){const request=fetching.get(url)??download(path3,"prepared",null,signal2);fetching.set(url,request);try{return await download(path3,type,await request,signal2,target)}finally{if(fetching.get(url)===request)fetching.delete(url)}}}return download(path3,type,null,signal2,target)}const cancel=queue.unclaimed.get(path3);queue.unclaimed.delete(path3);queue.ready.delete(path3);queue.pump(true);if(cancel)signal2.addEventListener("abort",cancel,{once:true});let saved;try{saved=await job}finally{if(cancel)signal2.removeEventListener("abort",cancel)}if(signal2.aborted||modelSignal.aborted)throw new DOMException("取得を中断しました","AbortError");return type==="blob"?saved.blob:download(path3,type,saved,signal2,target)}async function fillModel(stream,length,signal2,target){const reader=stream.getReader();let offset=0;try{const bytes2=target??new Uint8Array(length);if(bytes2.byteLength!==length)throw Error("展開先の寸法を確認してください");while(true){const{value,done}=await reader.read();if(signal2.aborted||modelSignal.aborted)throw new DOMException("展開を中断しました","AbortError");if(done)break;if(offset+value.byteLength>length)throw Error("起動データが指定寸法を超えました");bytes2.set(value,offset);offset+=value.byteLength}if(offset!==length)throw Error("起動データの寸法を確認してください");return bytes2}catch(e){await reader.cancel().catch(()=>{});throw e}}async function download(path3,type="json",saved,signal2=modelSignal,target){const url=asset(path3);const timber2=type==="timber"&&url==="model/timber.dat?v=68ead418f9";if(type==="timber")type="gzip";const reusable=type==="gzip"&&large.has(path3);if(reusable&&!saved&&repeats.has(url))saved={blob:repeats.get(url),attempt:0};let count503=0;for(let attempt=saved?.attempt??0;;attempt++){if(signal2.aborted||modelSignal.aborted)throw new DOMException("取得を中断しました","AbortError");const retry=attempt<2;let r;try{const earlyResponse=!attempt&&!saved&&typeof document!=="undefined"?document.getElementById("tourLinks")?.take?.(url):null;if(earlyResponse)r=await earlyResponse;if(signal2.aborted)throw new DOMException("取得を中断しました","AbortError");r=r??(attempt===saved?.attempt?new Response(saved.blob):await fetch(url,{signal:signal2,cache:attempt?"reload":url!==path3?"force-cache":"default"}));if(r.ok){if(type==="prepared")return{blob:await r.blob(),attempt};if(type==="gzip"){const blob=reusable?attempt===saved?.attempt?saved.blob:await r.blob():null;const stream=blob&&attempt!==saved?.attempt?blob.stream():r.body;const output=target?.();let length=output?.byteLength;if(blob&&blob.size>=18){const size=new DataView(await blob.slice(-4).arrayBuffer()).getUint32(0,true);if(size&&size<=32*1024*1024)length=size}const unpack2=stream.pipeThrough(new DecompressionStream("gzip"),{signal:signal2});if(timber2&&!attempt){const parts2=await decodeTimber(unpack2,false,signal2);if(signal2.aborted||modelSignal.aborted)throw new DOMException("展開を中断しました","AbortError");return parts2}const data=length!=null?await fillModel(unpack2,length,signal2,output):new Uint8Array(await new Response(unpack2).arrayBuffer());if(signal2.aborted||modelSignal.aborted)throw new DOMException("展開を中断しました","AbortError");if(blob&&blob.size<=10*1024*1024){repeats.set(url,blob);clearTimeout(timeout);timeout=setTimeout(expire,18e4);timeout.unref?.()}return data.buffer}if(type==="arrayBuffer")return await r.arrayBuffer();if(type==="blob")return await r.blob();return await r.json()}}catch(error){if(signal2.aborted||modelSignal.aborted||error.name==="AbortError")throw error;if(reusable&&repeats.get(url)===saved?.blob)repeats.delete(url);if(!retry||!(error instanceof TypeError))throw error}if(r&&!r.ok){await r.body?.cancel().catch(()=>{});if(type==="blob"&&r.status===503&&++count503===3)throw Object.assign(Error(path3+" 503"),{repeated503:true});if(!retry||!transient.has(r.status))throw Error(path3+" "+r.status)}await new Promise(done=>{const end3=()=>{signal2.removeEventListener("abort",end3);clearTimeout(id2);done()};const id2=setTimeout(end3,attempt===0?320:1050);signal2.addEventListener("abort",end3,{once:true});if(signal2.aborted)end3()})}}import*as T2 from"./lib/three.module.min.js";import*as T from"./lib/three.module.min.js";var slope=295/1011;var datum=12+652*slope;var front=x=>[x,datum+x*slope];var c=1/Math.hypot(1,.292);var s=.292*c;var at=(u2,l,h)=>[-61+c*u2-s*l,184.188+s*u2+c*l,h];function start(u2){const[x,z]=at(u2,0,0);return at(u2,(datum+slope*x-z)/(c+slope*s),0)}var paving=12237756;var lip=13947855;var turf=9218121;var wall=10000534;var asphalt=4803406;var white=14803158;var kerb=11184549;var promenade={from:-177.8,to:186.4,wet:-1.026,width:2.4};function garden(u2,rail,top,toe,end3,ring=false){const low2=-.83,foot=end3-.47;const edge2=l=>61*c-184.188*s-Math.sqrt(306.83**2-(61*s+184.188*c+l)**2);const pt=(l,h)=>at(ring?edge2(l):u2,l,h);const row=[start(u2),pt(rail-.105,0),pt(rail,.018),pt(top,.018),pt((top+toe)/2,low2*.46),pt(toe,low2),pt(foot,low2),pt(end3-.42,low2+.058),pt(end3,low2+.058)];return{row,colors:[paving,lip,turf,turf,turf,turf,wall,lip]}}function side(u2,rail){const{wet,width:width2}=promenade;const point3=(v2,h,x=u2)=>at(x,(x<0?12.553+.00586*x:12.375+.00384*x)-v2,h);const row=[start(u2),point3(rail+.105,0),point3(rail,.018),point3(7.09,.018),point3(4.64,wet*.46),point3(width2-8e-4,wet-24e-5),point3(0,wet),point3(-.06,wet+.072),point3(-.48,wet+.072)];if(u2===promenade.to){row[0]=start(186.98);row[1]=point3(rail+.105,0,186.938);row[2]=point3(7.08442,.07,186.93476);row[3]=point3(7.09025,.018,186.43482);row[4]=point3(4.64,wet*.46,186.416)}return{row,walk:true,colors:[paving,lip,turf,turf,turf,paving,wall,lip]}}var west=[garden(-230.62,8.02,8.36,11.48,12.44,true),garden(-218.5,8.02,8.36,11.48,12.44),garden(-185.4,8.12,8.5,11.6,12.54),garden(-179.4,4.15,5.12,10.93,12.51),side(promenade.from,7.35),side(-150.48,7.41),side(-150,7.41)];var east=[side(160.45,7.37),side(160.93,7.37),side(176,7.37),side(promenade.to,7.33)];var quayWalks=[west.slice(-3),east];var innerOffset=x=>-5.62+.62*(x-220)/99;var inner=x=>[x,front(x)[1]+innerOffset(x),0];var railStart=220.8;var railEnd=260.4;function southRailBlocked(x,z){if(x<railStart-.25||x>railEnd+.25)return false;const d=z-datum-slope*x-innerOffset(x),k2=slope+.62/99;const t=Math.max(railStart-x,Math.min(railEnd-x,d*k2/(1+k2*k2)));return t*t+(d-k2*t)**2<.25**2}function road(x,mark1,mark2,paint,ring=false){const k2=(x-220)/99;const yellow=6+.78*k2,outer=10.09+.68*k2,inside2=innerOffset(x);const pt=(d,h=0)=>{const b=datum+d;const a=ring?(Math.sqrt(337.16**2*(1+slope*slope)-b*b)-slope*b)/(1+slope*slope):x;return[a,datum+a*slope+d,x===319?0:h]};const end3=ring?13.2:x===319?312-front(x)[1]:x<220?15.48:x<290?15.96:16.17;const row=[pt(inside2),pt(inside2+.3),pt(mark1-.08),pt(mark1+.08),pt(0),pt(mark2-.08),pt(mark2+.08),pt(yellow-.08),pt(yellow+.08),pt(outer-.49),pt(outer-.32,.095),pt(outer-.025,.095),pt(outer+2.03,.115),pt(outer+2.15,.045),pt(end3,.025)];return{row,colors:[kerb,asphalt,paint&1?white:asphalt,asphalt,asphalt,paint&2?white:asphalt,asphalt,15314772,asphalt,kerb,9474189,7832905,9671818,11184544]}}var roadRows=[road(211,-1,2.35,0,true),road(217,-1,2.43,2),road(241,-1,2.48,2),road(247,-1,1.46,0),road(264,-1.22,1.2,3),road(279,-1.1,1.26,0),road(295,-2.16,1.22,3),road(306.7,-2.11,1.35,0),road(309,-1,2.95,2),road(318.6,-1,3.01,2),road(319,-1,3.01,0)];var xy=([x,z])=>[x,z];var waterSide=rows4=>[...rows4[0].row,...rows4.slice(1).map(r=>r.row.at(-1))];var border=rows4=>[...waterSide(rows4),...rows4.at(-1).row.slice(0,-1).reverse()];var westWall=border(west);var eastWall=border(east);var driveWall=waterSide(roadRows).slice(4);var southCut=[...west.map(t=>t.row[0]),...east.map(t=>t.row[0]),...roadRows[0].row.slice(1,5).reverse(),...roadRows.map(t=>t.row[0]),...roadRows.at(-1).row.slice(1)].map(([x,z])=>[Math.fround(x),Math.fround(z)]);var southRim=[westWall,eastWall,driveWall].map(line=>line.map(xy));function southQuay(scene,light){const pos=[],colors=[],index=[];function quad2(a2,b2,d2,e,color){const i=pos.length/3;for(const[x,z,h]of e?[a2,b2,d2,e]:[a2,b2,d2]){pos.push(x,h,z);colors.push(color>>16,color>>8&255,color&255)}index.push(i,i+1,i+2);if(e)index.push(i+2,i+1,i+3)}for(const rows4 of[west,east,roadRows]){for(let j=1;j<rows4.length;j++){const{row:a2,colors:tones}=rows4[j-1],b2=rows4[j].row;const walk3=rows4[j-1].walk&&rows4[j].walk;for(let i=0;i<tones.length;i++){if(walk3&&(i===0||i===5))continue;quad2(a2[i],a2[i+1],b2[i],b2[i+1],rows4===west&&tones[i]===turf?7374394:tones[i])}}}const[a,b,d]=east.at(-1).row;const rim2=([x,z])=>[x,z,.07];quad2(a,b,rim2(a),rim2(b),lip);quad2(b,d,rim2(b),null,lip);const bottom=([x,z])=>[x,z,-2.44];for(const points of[westWall,eastWall,driveWall]){for(let j=1;j<points.length;j++){const a2=points[j-1],b2=points[j];quad2(a2,bottom(a2),b2,bottom(b2),wall)}}const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Uint8BufferAttribute(colors,3,true));g.setIndex(index);buildVenueNormals(g);const m=new T.Mesh(g,light.material(5,null,[1,1,1],true));m.name="ウォータープラザ両端の芝とレイガーデン南の車道";scene.add(m)}function southRails(add){const steel=3684922;function line(points,pitch2,height,bars){const vec=([x,z,h])=>new T.Vector3(x,h,z);for(let j=1;j<points.length;j++){const a2=vec(points[j-1]),b2=vec(points[j]);const count=Math.max(1,Math.round(a2.distanceTo(b2)/pitch2));for(let i=j===1?0:1;i<=count;i++){if(i===count&&j<points.length-1&&(a2.distanceTo(b2)<.7||b2.distanceTo(vec(points[j+1]))<.7))continue;const p=a2.clone().lerp(b2,i/count);add(p.x,p.y+height/2,p.z,.048,height,.048,steel)}for(const h of bars)add.bar(a2.clone().setY(a2.y+h),b2.clone().setY(b2.y+h),h===height?.046:.023,steel)}}const outer=roadRows.slice(0,-1).map(({row})=>row[11]);const[a,b]=outer;outer[0]=a.map((v2,i)=>v2+(b[i]-v2)*(206.6-a[0])/(b[0]-a[0]));line(outer,2.45,1.08,[.16,.48,.78,1.08]);line([inner(railStart),inner(railEnd)],2.45,1.08,[.16,.48,.78,1.08])}var photoExtent=[[-965,-338],[-503,-1032],[678,-1032],[1356,-905],[1364,-903.25],[1396,-897.24],[1404,-896],[1490,-878.96],[1510,-862.57],[1510,-9],[976,645],[850,794],[784,739],[-413,640],[-587,324]];var northTip=[-376.57,-1232.26];var northToe=[-371.16,-1231.28];var eastTip=[1928.45,-521.98];var coast=[...photoExtent.slice(0,2),northTip,northToe,...photoExtent.slice(2,9),eastTip,...photoExtent.slice(9)];var westPool=[[-778,-134.4],[-757,-138.55],[-703.4,-134.51],[-687.22,-132.75],[-668,-129.34],[-648.8,-126.46],[-633.8,-129.21],[-623.9,-126.64],[-610.8,-115.2],[-597.1,-100.39],[-565,-98.44],[-547,-95.3],[-482.4,-92.4],[-478,-90.43],[-505.6,-41.42],[-640.7,162],[-646.5,163.81],[-651.65,159.24],[-787.1,-88.2],[-788,-103.67],[-785.33,-117.63],[-782.1,-129.1]];function overWestPool(x,z){if(x<-789||x>-477||z<-140||z>165)return false;let inside2=false;for(let i=0,j=westPool.length-1;i<westPool.length;j=i++){const[a,b]=westPool[j],[c6,d]=westPool[i];if(b>z!==d>z&&x<a+(z-b)*(c6-a)/(d-b))inside2=!inside2;const u2=c6-a,v2=d-b,t=Math.min(1,Math.max(0,((x-a)*u2+(z-b)*v2)/(u2*u2+v2*v2)));if((x-a-u2*t)**2+(z-b-v2*t)**2<.25**2)return true}return inside2}function westBank(scene,light){const pos=[],idx=[],n2=westPool.length;for(let i=0;i<n2;i++){const[x,z]=westPool[i],[a,b]=westPool[(i+n2-1)%n2],[c6,d]=westPool[(i+1)%n2];const l=Math.hypot(x-a,z-b),r=Math.hypot(c6-x,d-z);const dx=(x-a)/l+(c6-x)/r,dz=(z-b)/l+(d-z)/r;const f=Math.min(3.3,.61*l,.61*r)/Math.hypot(dx,dz);pos.push(x,0,z,x-dz*f,-2.1,z+dx*f);const j=2*i,k2=2*((i+1)%n2);idx.push(j,j+1,k2,k2,j+1,k2+1)}const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(pos,3));g.setIndex(idx);buildVenueNormals(g);const m=new T2.Mesh(g,light.material(5,null,[.455,.427,.352]));m.name="西の外周路と水面の間の土手";scene.add(m)}var westQuay=[[-536.6,57.6],[-462,80.8],[-328,119.8],[-323,120.3],front(-315)];var opposite=[[301,313],[301,322],[332,328],[129,646],[-359,607],[-385,564],[-407,572],[-422,554],[-629,187]];var[westLawn,eastLawn,road2]=southRim;var inlet=[...westQuay,...westLawn,...eastLawn,...road2,...opposite];var baseCut=[...westQuay,...southCut,...opposite];function edging(lines2){const pos=[],index=[];function quad2(a,b,c6,d){index.push(a,b,c6,a,c6,d)}for(const{points,width:width2,top,bottom=0,closed=false}of lines2){const n2=points.length,first=pos.length/3;const normals=points.map(([x,z],i)=>{const[u2,v2]=points[(i+1)%n2],r=1/Math.hypot(u2-x,v2-z);return[(z-v2)*r,(u2-x)*r]});for(let i=0;i<n2;i++){const[x,z,h=top]=points[i];const[a,b]=normals[!closed&&!i?0:(i+n2-1)%n2];const[c6,d]=normals[!closed&&i===n2-1?i-1:i];const k2=width2*.5/(1+a*c6+b*d),dx=k2*(a+c6),dz=k2*(b+d);pos.push(x+dx,h,z+dz,x-dx,h,z-dz,x-dx,bottom,z-dz,x+dx,bottom,z+dz);const u2=first+4*i,v2=i===n2-1?first:u2+4;if(!closed&&i===n2-1){quad2(first,first+1,first+2,first+3);quad2(u2+3,u2+2,u2+1,u2);break}for(let j=0;j<4;j++)quad2(u2+j,v2+j,v2+(j+1)%4,u2+(j+1)%4)}}const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(pos,3));g.setIndex(index);buildVenueNormals(g);return g}function strip([x,z],[u2,v2],from2,to,a,b,c6,d){const len=Math.hypot(u2-x,v2-z),dx=(u2-x)/len,dz=(v2-z)/len;const at3=(s6,q)=>[x+s6*dx+q*dz,z+s6*dz-q*dx];return[at3(from2,a),at3(to,c6),at3(to,d),at3(from2,b)]}var south=[[-413,640],[784,739]];var west2=[[-965,-338],[-413,640]];var crown=[strip(...south,55,1160,17.25,33,18.5,36),strip(...west2,630,740,18.25,34.25,19.75,34),strip(...west2,800,1050,18,34,16.5,33.25)];var path=line=>line.map(([x,z])=>new T2.Vector2(x,-z));function arenaBank(shape2,scene,light){const length=Math.hypot(378,662),cs=378/length,sn=662/length;const at3=(s6,w)=>[-965+cs*s6+sn*w,-338+sn*s6-cs*w];const top=s6=>70.74+.493*Math.min(s6,154);const northLength=Math.hypot(462,694),du=462/northLength,dv=694/northLength;const bank3=(u2,v2)=>[-965+du*u2+dv*v2,-338-dv*u2+du*v2];const lip4=u2=>u2<=80?49.05:u2<=90?49.05+.045*(u2-80):u2<=100?49.5+.14*(u2-90):u2<=180?50.9+.00375*(u2-100):u2<=232?51.2+.014*(u2-180):u2<=552?51.928:u2<=616?51.928-.28*(u2-552):34.008;const edge2=[at3(4,.68),bank3(5,.68),bank3(828,.68),...[828,616,552,232,180,100,90,80,64].map(u2=>bank3(u2,lip4(u2))),at3(14,top(14)),at3(154,top(154)),at3(256,top(256)),at3(256,.68)];shape2.holes.push(new T2.Path(path(edge2)));const pos=[],col=[],ix=[];function vertex2(s6,w,h,k2,gain=1){const[x,z]=at3(s6,w);pos.push(x,h,z);col.push(Math.round((k2>>16)*gain),Math.round((k2>>8&255)*gain),Math.round((k2&255)*gain))}const clip=t=>Math.min(1,Math.max(t,0));const ends=s6=>clip((s6-4)/9)*clip((256-s6)/12);function ground2(s6,w){const h=w>45?-.584*clip((top(s6)-w)/10.6):w>=34?-.882+.298*(w-34)/11:w>20?-.766-.116*(w-20)/14:-.766;const edge3=clip((w-.68)/.94);if(s6>=14)return h*ends(s6)*edge3;const t=clip((s6-4)/10),[x,z]=at3(s6,w);const u2=(x+965)*du-(z+338)*dv,v2=(x+965)*dv+(z+338)*du;const shoulder=clip(Math.hypot(Math.max(0,63.12-u2),Math.max(0,47.29-v2))/9.2);return(t*h-(1-t)*.74*shoulder)*edge3}function grain(x,z){const seed2=Math.imul(Math.round(x*31),73856093)^Math.imul(Math.round(z*37),19349663)|0;const h=Math.imul(seed2^seed2>>>16,73244475);return(h^h>>>16)/2147483648*.071+Math.sin(.15*x+Math.cos(.27*z)+Math.sin(.11*x-.19*z))*.033+Math.cos(.11*z+Math.sin(.21*x+.122*z))*.039}const first=[.68,1.62,2.13,3.5,5.6,7.1,9,12.3,14,17,19.65,20.2,22,24.5,27,29,31,34,36,39,42,44,45.2,46.7,47.82,50.72,51.75,53,55];const n2=first.length+32;for(let i=0;i<=126;i++){const s6=4+i*2;for(let j=0;j<n2;j++){const w=first[j]??55+(top(s6)-55)*(j-first.length+1)/32;const turn2=49.22+Math.max(0,35-s6)**2*.053;const road5=s6>=18&&s6<248&&Math.abs(w-turn2)<(s6<35?2.26:1.78);const patch=s6>37&&s6<96&&w>58+Math.abs(s6-55)*.24&&w<74+Math.max(0,s6-74)*.91;const yard=s6+w*.46>181&&s6+w*.29<214&&w<123&&w>47;const rough=s6>182&&s6<249&&w>41&&w<94;const red=s6>206&&s6<237&&w>55&&w<87;const k2=w<19.8?w<5.8?9013382:w<7.2||w>16?11183770:12499369:w<28?w<24?9737094:6778452:w<40?4608313:road5?10131334:red?8542281:patch||yard?11380368:rough?8486768:s6>185&&w>103?11576441:w>top(s6)-9?6911811:6582334;const gain=1+grain(s6,w)*(w<20?.31:1);vertex2(s6,w,ground2(s6,w),k2,gain);if(i&&j){const a=(i-1)*n2+j-1;ix.push(a,a+n2,a+1,a+1,a+n2,a+n2+1)}}}const base=pos.length/3,join=[bank3(5,.68)];const shared=j=>j<=n2?j-1:(j-n2+1)*n2-1;for(let j=0;j<n2;j++)join.push(pos.slice(j*3,j*3+3).filter((_,k2)=>k2!==1));for(let i=1;i<=5;i++)join.push(at3(4+2*i,top(4+2*i)));join.push(bank3(64,lip4(64)));const m=join.length;for(let i=0;i<=177;i++){for(let j=0;j<m;j++){const[x,z]=join[j],u0=du*(x+965)-dv*(z+338),v0=dv*(x+965)+du*(z+338);const u2=i<26?u0+(80-u0)*i/26:i<=102?80+2*(i-26):Math.min(828,232+8*(i-102));const v2=.68+(v0-.68)*(lip4(u2)-.68)/(lip4(80)-.68);const[a,b]=i?bank3(u2,v2):[x,z];const band=(u2>53&&u2<109||u2>151&&u2<226)&&v2>=21&&v2<=32.8;const k2=v2<5.8?9013382:v2<9?12433577:u2>382&&v2<18.9?8028233:v2<18.6?12433577:v2<20.5?10921113:u2>=232&&v2>24&&v2<33?7237736:band&&u2%4.9<1.55?8407616:band?5066819:v2<35?5331007:v2<lip4(u2)-5?5332279:6648900;const gain=1+grain(a,b)*(v2<21?.43:.84);const seam=j>0&&j<m-1,idx=seam?shared(j)*3:0;const f=seam?clip((u2-u0)/6):1;const y2=-.74*clip((v2-.68)/1.6)*clip((lip4(u2)-v2)/9.2)*clip((828-u2)/24);pos.push(a,f*y2+(1-f)*pos[idx+1],b);for(let c6=0;c6<3;c6++)col.push(Math.round((k2>>16-c6*8&255)*gain*f+col[idx+c6]*(1-f)));if(i&&j){const p=base+(i-1)*m+j-1;const q=i===1&&j>1?shared(j-1):p,r=i===1&&j<m-1?shared(j):p+1;ix.push(q,r,p+m,r,p+m+1,p+m)}}}const face2=(a,b,c6,d,k2)=>{const i=pos.length/3;for(const p of[a,b,c6,d])vertex2(...p,k2);ix.push(i,i+1,i+2,i,i+2,i+3)};for(let s6=14;s6<=242;s6+=4){const u2=s6+4;face2([s6,1.62,-.77],[s6,1.62,-.057],[u2,1.62,-.057],[u2,1.62,-.77],8882050)}for(let j=0;j<53;j++){const s6=16.4+j*4.38,t=s6+.32;const a=q=>[q,1.62,-.757],b=q=>[q,1.62,-.113],c6=q=>[q,1.99,-.113],d=q=>[q,3.18,-.757];face2(a(s6),b(s6),c6(s6),d(s6),7632240);face2(d(t),c6(t),b(t),a(t),7829876);face2(b(s6),b(t),c6(t),c6(s6),12302767);face2(c6(s6),c6(t),d(t),d(s6),11184542)}const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(pos,3));g.setAttribute("color",new T2.Uint8BufferAttribute(col,3,true));g.setIndex(ix);buildVenueNormals(g);const mesh=new T2.Mesh(g,light.material(5,null,[1,1,1],true));mesh.name="アリーナ西側の斜面、管理路と護岸";scene.add(mesh)}function islandEnds(scene,light,paint){const pos=[],rgb2=[],indices=[];const tint=new Map;function emit(poly,col){if(poly.length<3)return;if(paint)return paint(poly,col);let k2=tint.get(col);if(!k2){k2=[(col>>16)/255,(col>>8&255)/255,(col&255)/255];tint.set(col,k2)}const i=pos.length/3;for(const[x,z]of poly){pos.push(x,0,z);rgb2.push(...k2)}for(let j=1;j+1<poly.length;j++){const[a,b]=poly[0],[x,z]=poly[j],[u2,v2]=poly[j+1],t=(x-a)*(v2-b)-(z-b)*(u2-a);if(Math.abs(t)>1e-7)indices.push(i,i+j+(t>0?1:0),i+j+(t>0?0:1))}}function split(poly,dist){const lo=[],hi=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],p=dist(...a),q=dist(...b);if(p<=0)lo.push(a);if(p>=0)hi.push(a);if(p*q<0){const t=p/(p-q),c6=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];lo.push(c6);hi.push(c6)}}return[lo,hi]}function bands(poly,d,rows4){let rest=poly;for(const[end4,style]of rows4){if(rest.length<3)break;const[next,remain]=split(rest,(x,z)=>d(x,z)-end4);if(next.length>=3){if(typeof style==="number")emit(next,style);else style(next)}rest=remain}}const nx=(x,z)=>x+.189*(z+1231),nz=(x,z)=>z+1231.28-(x+371.16)*.18936;const fieldCuts=[[-420,9473409],[-411,6711145],[-334,11578270],[-313,9013875],[-309,6515052],[-220,9867908],[-212,7369075],[-72,9999495],[-66,7829364],[10,9801600],[102,7503963],[112,7894903],[323,9800825],[600,10590083],[900,9603192]];const field3=poly=>bands(poly,nx,fieldCuts);bands([photoExtent[1],northTip,northToe,photoExtent[2]],nz,[[5,10525842],[10,8291196],[22,9670527],[28,9080184],[34,6908776],[36,9671303],[49,7897184],[63,9473145],[280,field3]].map(([t,f])=>[t,f===field3?f:poly=>bands(poly,nx,fieldCuts.map(([u2])=>[u2,f]))]));if(!paint){const bank3=edging([{points:[[-369.94,-1231.1],[-352.96,-1319.14],[236.94,-1207.04]],width:2.54,bottom:-2.44,top:.68}]);const breakwater=new T2.Mesh(bank3,light.material(5,null,[.58,.57,.54]));breakwater.name="夢洲北岸の離岸部と細い防波堤";scene.add(breakwater)}const length=Math.hypot(1078.45,1315.98),sn=1078.45/length,cs=1315.98/length;const along=(x,z)=>length+(x-eastTip[0])*sn-(z-eastTip[1])*cs;const apron=(x,z)=>-(x-eastTip[0])*cs-(z-eastTip[1])*sn;const cut=(fill,curb2)=>[[1129,fill],[1130,curb2],[1164,6777194],[1165,curb2],[1337,fill],[1338,curb2],[1377,7040106],[1378,curb2],[1493,fill],[1494,curb2],[1511,6842985],[1512,curb2],[1652,fill],[1653,curb2],[1686,7105641],[1800,8684670]];const pipe=(fill,curb2)=>poly=>bands(poly,along,cut(fill,curb2));const yard=pipe(7764085,10000266);bands([photoExtent[8],eastTip,photoExtent[9]],apron,[[5.2,9013637],[7.2,6579810],[35.7,9605513],[37.5,6513503],[43,8881792],[44,10000013],[64.4,yard],[73,6514022],[74,11181443],[94.7,yard],[103,6580071],[104,10392706],[125.4,yard],[134,6842728],[134.9,10066321],[155.6,yard],[164.4,6514022],[165.3,10392706],[186.3,yard],[195,6382180],[195.8,11182216],[216.5,yard],[225,6645866],[226,10392706],[247.1,yard],[256,6711146],[256.8,10523521],[277.8,yard],[282,7435381],[319,9078914],[328,7829103],[367,yard],[397,9013376],[446,pipe(7829878,10395019)],[468,7829367],[491,6383210],[497,8552827],[520,6910816],[580,9079167]].map(([t,f])=>[t,typeof f==="function"?f:poly=>bands(poly,along,cut().map(([u2])=>[u2,f]))]));if(paint)return;const g=new T2.BufferGeometry;g.setAttribute("position",new T2.Float32BufferAttribute(pos,3));g.setAttribute("color",new T2.Float32BufferAttribute(rgb2,3));g.setIndex(indices);buildVenueNormals(g);const end3=new T2.Mesh(g,light.material(5,null,[1,1,1],true));end3.name="夢洲北端の管理地と東埠頭の断面";scene.add(end3)}function shoreline(scene,light){const shape2=new T2.Shape(path(photoExtent));islandEnds(scene,light);arenaBank(shape2,scene,light);for(const line of[baseCut,westPool,...crown])shape2.holes.push(new T2.Path(path(line)));const slab=new T2.Mesh(new T2.ShapeGeometry(crown.map(line=>new T2.Shape(path(line)))),light.material(5,null,[.793,.786,.743]));slab.geometry.deleteAttribute("uv");slab.rotateX(-Math.PI/2);slab.name="南・南西護岸の天端";scene.add(slab);westBank(scene,light);southQuay(scene,light);const rim2=[[road2.at(-1),...opposite,...westQuay,westLawn[0]],[westLawn.at(-1),eastLawn[0]],[eastLawn.at(-1),road2[0]]];const wall2=light.material(5,null,[.47,.47,.46]);for(const lines2 of[[coast],rim2]){const g=edging(lines2.map((points,i)=>({points,width:.28,top:i===1?-.03:.06,bottom:-2.44,closed:points===coast})));const edge2=new T2.Mesh(g,wall2);edge2.name=lines2===rim2?"内水面の護岸":"夢洲外周の護岸";scene.add(edge2)}return shape2}var bays=[[-188.4,247.6],[-184.2,242.1],[-179.4,238.26],[48,238.26],[52.35,233.35],[52.35,198.55],[47.66,192.68],[-145,192.68],[-151.8,195],[-158.1,201.5],[-160,205],[-160.5,211],[-161.7,213.4],[-164.4,214.9],[-167,215.35],[-170.3,214.45],[-172.5,211.8],[-174.1,203.6],[-177.5,196.4],[-177.8,193.6],[-176.2,190.4],[-168.4,184.2],[-162.2,173.6],[-157.3,170.96],[21.35,170.96],[27.8,165.4],[27.8,131.8],[24.3,125.6]];var drop=[bays.at(-1),[-156.8,125.6],[-160,126.6],[-163.1,129.4],[-195.7,186.4],[-199.4,189.5],[-203,190.8],[-207.8606,190.9632]];var road3=[...bays,...drop.slice(1),[-213.6612,191.96],[-213.6707,209.16],[-217.4707,209.1579],[-217.4633,195.8579],[-217.7158,200.2177],[-219.7057,208.6317],[-219.8598,225.0313],[-219.8051,240.4298],[-219.2677,246.3767],[-218.1315,255.62],[-208.96,255.62],[-207.2,251.31],[-203.8,247.6]];var walk=[...bays,[24.3,114.6],[54.6,114.6],[54.6,125.6],[74,125.6],[74,200.4],[66.6,200.4],[66.6,250.31],[-179.67,250.31],[-179.67,247.6]];var stand=[...drop,[-208.9302,186.8714],[-208.9419,176.7031],[-209.0296,175.9501],[-208.8321,175.3834],[-208.1844,175.0166],[-206.5644,174.8029],[-204.1542,174.3962],[-202.5563,173.9394],[-201.1977,173.1959],[-200.1988,172.3964],[-199.567,171.5943],[-197.8017,168.7102],[-186.0144,148.1493],[-174.8703,128.8334],[-171.4648,122.9821],[-170.9179,121.6274],[-164.003,121.63],[-122.751,121.63],[-122.751,114.6],[-120.5,114.6],[-120.5,121.63],[24.3,121.63]];var connection=[[[66.6,250.31],[-179.67,250.31],[-179.67,247.6],[-203.8,247.6],[-207.2,251.31],[-208.96,255.62],[-208.96,440.45],[-197.63,440.45],[-197.63,430.32],[-202.52,430.32],[-202.52,260.1],[-200.02,256.76],[-196.72,254.54],[66.6,254.54]]];var fence=[[78.5,165.67],[92.52,165.56],[97.63,165.16],[101.49,164.02],[105.37,162.12],[108.36,159.94],[111.12,157.24],[113.48,154.01],[115.41,150.37],[116.51,146.21],[116.94,142.48],[116.94,132.48],[116.94,120.48],[116.07,115.19],[115.12,109.68],[114.34,105.1],[113.51,100.31],[111.88,90.52],[110.95,84.9],[110.59,81.11],[110.53,74.26],[110.61,63.82],[110.8,56.78]];var guidingLines={a:-29.52,bc:-84.12,d:-136,aEnd:753.85,bcEnd:747.9,dEnd:729,platform(u2,v2){return u2>=-32.07&&u2<=-25.55&&v2>=435.1&&v2<=this.aEnd+.02||u2>=-88.15&&u2<=-77.23&&v2>=455.7&&v2<=this.bcEnd+.02}};function taxiNorth(x,z){if(z>=-804||z<-900||x<-215||x>-49)return false;const a=x+589.42,b=z+286.1;const u2=-.83236*a-.55424*b,v2=.55424*a-.83236*b;return guidingLines.platform(u2,v2)||u2>=-146.05&&u2<=-132.9&&v2>=701&&v2<=750.003}function eastLotWalk229(t,q){if(q<276.31||q>387.96||t<-120.18||t>-28.38)return false;if(t>=-52.44&&t<=-36.31&&q<=278.53||t>=-38.81&&t<=-36.31&&q<=357.37)return true;if(q<279.22)return false;if(t<=-114.88&&q<=364.99)return true;if(q>363.5&&t<=-104.62&&Math.abs(q-365.14-(t+120.06)*12.55/14.73)<1.41)return true;if(t>=-105.99&&q>=376.42&&q<=378.16)return true;if(t>=-62.02&&t<=-61.03&&q>=378.1&&q<=387.82)return true;if(q<288.7||q>362.04)return false;if(q>=289.39&&q<=291.43&&t>=-93.51&&t<=-56.03)return true;const x=t<-84?-93.51:t<-65?-74.84:-56.03,d=t-x;if(q>=291.78)return Math.abs(d)<=1.51;return x===-93.51&&t>=-95.4&&t<=-91&&q<289.64||(d/(x===-93.51?6.55:6.69))**2+((q-291.78)/2.82)**2<=1}function eastApron(x,z){if(x<=790||x>881.5||z<-426||z>-253)return false;const a=x-556.63,b=z+147.41,t=-.77591*a-.63085*b,q=.63085*a-.77591*b;if(eastLotWalk229(t,q))return true;if(x>826.1||z<-337)return false;return t>=-114.3&&t<-52.2&&q>=266.35&&q<=279.3||t>=-93.9&&t<-52.2&&q>279.3&&q<282.85||t>=-95.4&&t<=-91&&q>279.3&&q<289.6||t>=-120.18&&t<-114.3&&q>=239&&q<=279.3||t>=-118.8&&t<-101&&Math.abs(t+q-121.87)<3.3&&q>=223&&q<=240}var columns=[-140,-136.88,-133.56,-126.42,-122.1,-117.15,-108,-97,-85,-73,-64.28,-61.18,-56,-49,-43.86,-41,-33.9,-30.1,-28,-15.7,-12.6];var rows=[199,204.64,207.87,211.1,213.8,215.09,220.1,225.6,229.47,232.16,239.4,248,264,271.44,282.94,292.84,298.1,312.8,359.6,380.8,391.6,394.5];var heights=rows.map(q=>columns.map(x=>{if(x>=-28&&q<=239.4)return 0;if(x===-30.1&&q<=239.4){const edge2=-33.9,s6=Math.min(1,Math.max(0,(q-213.8)/18.36));const a=Math.max(0,.00897584*edge2+.00675038*q-.229983),b=.00850138*edge2+.00673936*q+.577153;return q<=199?0:(a+(b-a)*s6)*2.1/5.9}if(q>292.84){if(x<=-136.88||x>=-12.6||q>=394.5)return 0;const old=x>=-122.1?.00850138*x+.00673936*292.84+.577153:Math.max(0,.00897584*x+.00675038*292.84-.229983);const west4=x<-122.1;const h=west4?Math.max(0,.224-(q-312.8)*.0025+(x+126.42)*.018):(q<=312.8?1.69:q<=359.6?1.62:q<=380.8?1.69:1.6)+.0038*(x+122.1);return q<312.8?old+(h-old)*(q-292.84)/(312.8-292.84):h}const road5=Math.max(0,.00897584*x+.00675038*q+6.870017-7.1);const apron=.00850138*x+.00673936*q+7.677153-7.1;const ramp=q<=213.8?0:Math.min(1,(q-213.8)/18.36);const terrace=q>=215.09&&x<=-64.28?1:0;const share=x>=-122.1?Math.max(ramp,terrace):0;const core=road5+(apron-road5)*share;return x<=columns[0]||x>=columns.at(-1)||q<=rows[0]||q>=rows.at(-1)?0:core}));function apronHeight(x,q){if(x<=columns[0]||x>=columns.at(-1)||q<=rows[0]||q>=rows.at(-1))return 0;const i=columns.findLastIndex(n2=>n2<=x),j=rows.findLastIndex(n2=>n2<=q);const u2=(x-columns[i])/(columns[i+1]-columns[i]),v2=(q-rows[j])/(rows[j+1]-rows[j]);const a=heights[j][i],b=heights[j][i+1],c6=heights[j+1][i],d=heights[j+1][i+1];return u2+v2<=1?a+(b-a)*u2+(c6-a)*v2:d+(b-d)*(1-v2)+(c6-d)*(1-u2)}var angle=Math.atan2(.63085,.77591);var cos=Math.cos(angle);var sin=Math.sin(angle);function stationRise(t,q){if(t<-18.4001||t>=1||q<=167.25||q>=174.7)return 0;return .5145*Math.min(1,(1-t)/19.4,(q-167.25)/.28,(174.7-q)/.28)}function approachHeight(x,z){if(x<660||x>920||z<-480||z>-209)return 0;const a=x-556.63,b=z+147.41;if(x<703)return x<683&&z>=-285&&z<=-264?stationRise(-cos*a-sin*b,sin*a-cos*b):0;return apronHeight(-cos*a-sin*b,sin*a-cos*b)}var cos15=.9659258263;var sin15=.2588190451;var hex=.8660254038;var cx=.032;var cz=-.0116;var seat=.858;var edge=.24;var seatAngle=-15.23*Math.PI/180;var cSeat=Math.cos(seatAngle);var sSeat=Math.sin(seatAngle);function iceBlock(x,z){const dx=x+254.086,dz=z-56.14;const a=dx*.99577531-dz*.09182335,b=dz*.99577531+dx*.09182335;const up=a*cos15-b*sin15,across=Math.abs(b*cos15+a*sin15);if(up>2.61&&up<4.98&&across<.355+.205*Math.max(0,up-2.93))return false;const u2=Math.abs(a),v2=Math.abs(b);const wall2=Math.max(u2,v2,u2*hex+v2*.5,v2*hex+u2*.5);if(wall2>4.625)return;if(wall2>2.982-edge)return true;const p=Math.abs((a-cx)*cSeat+(b-cz)*sSeat),q=Math.abs((b-cz)*cSeat-(a-cx)*sSeat);return Math.max(p,p*.5+q*hex)<seat+edge}function coolSeats({face:face2,quad:quad2}){const h=.453;const woods=[11700846,12884858,11832431,11632479,13082494,11239781,12094570,13806990,12424306];for(let k2=0;k2<6;k2++){const a=seatAngle+k2*Math.PI/3,c6=Math.cos(a),s6=Math.sin(a);const point3=(depth3,width2,height)=>[cx+c6*depth3-s6*width2,height,cz+s6*depth3+c6*width2];const side3=(r,i,y2)=>point3(r,r*i/Math.sqrt(3),y2);for(let j=0;j<8;j++){const d=seat*j/8,D2=seat*(j+1)/8,tone=woods[(k2*7+j*5+Math.floor(j/3))%woods.length];if(!j)face2(point3(0,0,h),side3(D2,1,h),side3(D2,-1,h),tone);else quad2(side3(d,-1,h),side3(d,1,h),side3(D2,1,h),side3(D2,-1,h),tone)}const span=seat/Math.sqrt(3);for(let j=0;j<13;j++){const l=span*(j/6.5-1),r=span*((j+1)/6.5-1);quad2(point3(seat,l,.008),point3(seat,l,h-.018),point3(seat,r,h-.018),point3(seat,r,.008),woods[(k2*4+j*7)%woods.length])}quad2(side3(seat,-1,h-.018),side3(seat,-1,h),side3(seat,1,h),side3(seat,1,h-.018),13347208)}for(let k2=0;k2<12;k2++){const a=k2*Math.PI/6,c6=Math.cos(a),s6=Math.sin(a);const P=(u2,y2,r)=>[c6*r-s6*u2,y2,s6*r+c6*u2];const half=r=>r*Math.tan(Math.PI/12);const floor=.011;const l=half(3.436);face2([0,floor,0],P(l,floor,3.436),P(-l,floor,3.436),13353134);if(k2===0||k2===11)continue;quad2(P(l,floor,3.436),P(half(4.21),floor,4.21),P(-half(4.21),floor,4.21),P(-l,floor,3.436),12562073);const H2=.426;const at3=(i,y2,r)=>P(i*(half(r)-.06),y2,r);const sections=[2.994,3.12,3.25,3.385];for(let j=0;j<3;j++){const r=sections[j],d=sections[j+1];quad2(at3(-1,H2,r),at3(1,H2,r),at3(1,H2,d),at3(-1,H2,d),[13079396,12421985,12223836][j])}quad2(at3(-1,H2,2.994),at3(-1,H2-.042,2.994),at3(1,H2-.042,2.994),at3(1,H2,2.994),11236946);quad2(at3(-1,H2-.042,3.385),at3(1,H2-.042,3.385),at3(1,H2-.042,2.994),at3(-1,H2-.042,2.994),9855812);for(const i of[-1,1]){const u2=i*(l-.066),X2=i*.775,d=.036;const tip=v2=>P(X2+v2,H2-.028,2.998),toe=v2=>P(X2+v2,.047,2.998);const high=v2=>P(u2+v2,1.61,3.34),low2=v2=>P(u2+v2,.047,3.34);quad2(tip(-d),tip(d),high(d),high(-d),13278328);quad2(toe(-d),toe(d),tip(d),tip(-d),10843220);for(const w of[-d,d])quad2(toe(w),tip(w),high(w),low2(w),12025172)}if(k2===3||k2===9){const x=k2===3?.418:-.433,y2=1.028;const Q=(u2,v2,d)=>P(x+u2,y2+v2,d);quad2(Q(-.128,-.087,3.373),Q(.128,-.087,3.373),Q(.128,.087,3.373),Q(-.128,.087,3.373),15920608);const rim2=j=>Q(.112*Math.cos(Math.PI*j/10),.069*Math.sin(Math.PI*j/10),3.367);for(let j=0;j<20;j++)face2(Q(0,0,3.367),rim2(j),rim2(j+1),2198458)}}for(const sign of[-1,1]){let slab=function(a2,b2,low2,high,d2,D2,color){const x=Math.min(a2,b2),z=Math.max(a2,b2);quad2(P(x,low2,d2),P(z,low2,d2),P(z,high,d2),P(x,high,d2),color);quad2(P(x,low2,D2),P(x,high,D2),P(z,high,D2),P(z,low2,D2),color);for(const u2 of[x,z])quad2(P(u2,low2,d2),P(u2,high,d2),P(u2,high,D2),P(u2,low2,D2),color);for(const h3 of[low2,high])quad2(P(x,h3,d2),P(x,h3,D2),P(z,h3,D2),P(z,h3,d2),color)};const theta=sign<0?-Math.PI/6:0,c6=Math.cos(theta),s6=Math.sin(theta);const P=(u2,y2,r)=>[c6*r-s6*u2,y2,s6*r+c6*u2];const span=.84;slab(-sign*.179,sign*span,.047,2.83,3.465,3.48,11043429);slab(-sign*.195,sign*.847,.01,.135,3.353,3.484,7885880);if(sign<0)slab(-.923,-.813,.02,3.18,3.243,3.39,11238744);for(let j=0;j<9;j++){const u2=sign*(j-.9)*.111;slab(u2-.018,u2+.018,.124,2.94,3.38,3.46,12158043)}if(sign<0){slab(-.789,-.208,1.126,1.537,3.352,3.378,15920356);quad2(P(-.748,1.45,3.349),P(-.249,1.45,3.349),P(-.249,1.47,3.349),P(-.748,1.47,3.349),8613729);quad2(P(-.751,1.201,3.349),P(-.466,1.201,3.349),P(-.466,1.328,3.349),P(-.751,1.328,3.349),14010804)}const U2=sign*.145,V3=sign*.178;slab(U2-.076,U2+.076,.012,2.58,3.042,3.385,11962469);slab(-sign*.881,U2,2.562,2.73,3.14,3.442,10316358);const d=(u2,y2,v2)=>[u2*cos15+sign*v2*sin15,y2,-u2*sin15+sign*v2*cos15];const a=d(2.939,.008,.594),b=d(4.466,.008,.91),q=d(4.467,2.556,.908),h2=d(3.62,2.557,.753);quad2(a,b,q,h2,11635308);quad2(a,h2,d(3.669,2.556,.839),d(2.971,.008,.692),12687993)}for(const sign of[-1,1]){const a=sign<0?-Math.PI/6:0,c6=Math.cos(a),s6=Math.sin(a);const P=(u2,r,y2)=>[c6*r-s6*u2,y2,s6*r+c6*u2];const v2=r=>-sign*r*Math.tan(Math.PI/12);quad2(P(v2(3.436),3.436,.011),P(sign*3.436*Math.tan(Math.PI/12),3.436,.011),P(sign*4.39*Math.tan(Math.PI/12),4.39,.004),P(v2(4.39),4.39,.004),13353134)}}import*as T3 from"./lib/three.module.min.js";var dimensions={beamVolume:2048,skyVolume:832,bounce:456,cloud:252};var limit=2048;function volumeLimit(value){limit=value}function volumeTexture(data,w,h,d){return Math.max(w,h,d)>limit?new T3.DataArrayTexture(data,w,h,d):new T3.Data3DTexture(data,w,h,d)}var interpolate=`
vec4 readVolumeLayer(highp sampler2DArray volume,vec3 at){
  float last=float(textureSize(volume,0).z)-1.;
  float z=clamp(at.z*(last+1.)-.5,0.,last);
  float k=floor(z);
  return mix(textureLod(volume,vec3(at.xy,k),0.),
             textureLod(volume,vec3(at.xy,min(k+1.,last)),0.),z-k);
}
`;function layered(source2){if(limit>=2048||!source2.includes("sampler3D"))return source2;let used=false;const changed=source2.replace(/uniform highp sampler3D ([\w,]+);/g,(all,names2)=>{if(!names2.split(",").some(n2=>dimensions[n2]>limit))return all;used=true;return names2.split(",").map(n2=>"uniform highp "+(dimensions[n2]>limit?"sampler2DArray ":"sampler3D ")+n2+";").join("\n")});if(!used)return source2;return interpolate+changed.replace(/texture\((beamVolume|skyVolume|bounce),/g,(all,n2)=>dimensions[n2]>limit?"readVolumeLayer("+n2+",":all).replace("textureLod(cloud,coord,0.)",limit<252?"readVolumeLayer(cloud,coord)":"textureLod(cloud,coord,0.)")}function adaptVolumes(scene){if(limit>=456)return;const seen=new Set;scene.traverse(obj=>{const mat=obj.material;if(!mat?.isShaderMaterial||seen.has(mat))return;seen.add(mat);mat.fragmentShader=layered(mat.fragmentShader)})}function heightBlocks(buffer){let p=5242880;function read(size){const count=new DataView(buffer).getUint32(p,true);const index=new Uint16Array(buffer,p+4,65536);p+=4+index.byteLength;if(!count||count>65535)throw Error("地形の区画数");const data=new Uint8Array(buffer,p,size*count);p+=data.byteLength;for(let i=0;i<65536;i++)if(index[i]>=count)throw Error("地形の参照範囲");return{data,index}}const wall2=read(32),roof=read(256);if(p!==buffer.byteLength)throw Error("地形の長さ");const block=i=>i>>>16<<8|i>>>4&255;const cell3=i=>i>>>8&240|i&15;return{blocked:i=>Boolean(wall2.data[wall2.index[block(i)]*32+(cell3(i)>>3)]&128>>(i&7)),height:i=>roof.data[roof.index[block(i)]*256+cell3(i)]}}var waterLevel=.45;var c2=Math.cos(51.65*Math.PI/180);var s2=-Math.sin(51.65*Math.PI/180);var left=-2.056;var right=.026;var start2=-3.56;var end=1.91;var rise=u2=>.006+(waterLevel-.006)*Math.max(0,Math.min(1,(u2-start2)/(end-start2)));function spot(u2,v2,h=0){return[81.6+c2*u2-s2*v2,rise(u2)+h,-104.3+s2*u2+c2*v2]}var flat=(x,z)=>[x,waterLevel,z];var low=(x,z)=>[x,-.004,z];var nearLeft=spot(start2,left);var nearRight=spot(start2,right);var farLeft=spot(end,left);var farRight=spot(end,right);var walk2=9537673;var loam=9336660;var field=[];function face(a,b,d,rgb2=walk2){const[x,y2,z]=a,e=b[0]-x,f=b[2]-z,g=d[0]-x,h=d[2]-z,k2=e*h-g*f;if(Math.abs(k2)<1e-6)throw Error("森東の斜路の座標");field.push([k2<0?[a,b,d]:[a,d,b],rgb2,x,y2,z,h/k2,-g/k2,-f/k2,e/k2,b[1]-y2,d[1]-y2])}function quad(a,b,d,e,rgb2){face(a,b,d,rgb2);face(a,d,e,rgb2)}quad(nearLeft,nearRight,farRight,farLeft);var fore=[farLeft,farRight,flat(83.62,-105.018),flat(84.76,-104.4),flat(91.04,-103.91),flat(91.35,-105.76),flat(91.24,-108.907),flat(88.47,-109.57),flat(83.36,-109.8),flat(81.32,-108.66)];var rim=[low(79.73,-107.4),low(81.07,-101.94),low(84.01,-100.66),low(85.12,-99.86),low(92.96,-101.6),low(93.16,-105.46),low(93.31,-110.66),low(89.31,-112.8),low(82.63,-113.4),low(79.86,-110.81)];var center=flat(85.38,-107.3);for(let j=0;j<fore.length;j++){const k2=(j+1)%fore.length;face(center,fore[j],fore[k2]);if(j)quad(fore[j],fore[k2],rim[k2],rim[j],j<5||j===9?loam:walk2)}face(nearLeft,farLeft,rim[0],loam);face(nearRight,farRight,rim[1],loam);function forestSlope(x,z){let best=0;for(let i=0;i<field.length;i++){const r=field[i],a=x-r[2],b=z-r[4],p=a*r[5]+b*r[6],q=a*r[7]+b*r[8];if(p>=-1e-6&&q>=-1e-6&&p+q<=1.000001)best=Math.max(best,r[3]+p*r[9]+q*r[10])}return best}function registerRails(register){for(const v2 of[left,right]){const[x,,z]=spot(-.37,v2);register(x,z,3.54,[c2,s2,3.216,.032])}}function railPlanting(t,rows4,ground2,low2=false){if(t.x<72||t.x>80||t.z<-112||t.z>-96)return rows4;const next=[];for(let i=0;i<rows4.length;i+=9){const x=rows4[i]-81.6,z=rows4[i+2]+104.3,u2=c2*x+s2*z,v2=c2*z-s2*x;if(u2>-3.78&&u2<2.86&&v2>left-.11&&v2<right+.11)continue;if(u2>-3.82&&u2<2.46&&v2>left-1.2&&v2<right+1.2){const width2=Math.min(rows4[i+3],Math.max(.024,Math.max(left-v2,v2-right)-.043));next.push(rows4[i],ground2(x+81.6,z-104.3)-.009,rows4[i+2],width2,Math.min(rows4[i+4],2.2*width2),rows4[i+5],rows4[i+6],rows4[i+7],rows4[i+8])}else for(let j=0;j<9;j++)next.push(rows4[i+j])}if(low2)return new Float32Array(next);let k2=25719;function random2(){k2=Math.imul(k2,1664525)+1013904223|0;return(k2>>>0)/4294967296}const heights3=[[.62,.58,.58,.53,.59,.42,.34,.32,.34,.33,.27,.26],[.57,.54,.43,.47,.46,.44,.48,.42,.33,.31]];for(let side3=0;side3<2;side3++)for(let i=0;i<heights3[side3].length;i++){for(let j=0;j<6;j++){const u2=-3.56+(i+(j%3+random2()*.84)/3)*.48;const gap=.21+.21*(j>=3)+random2()*.12;const[x,,z]=spot(u2,side3?right+gap:left-gap);const width2=Math.min(gap-.034,.18+random2()*.19),height=heights3[side3][i]*(.69+.38*random2());const angle2=random2()*Math.PI*2,tone=.7+random2()*.25,hue=.96+random2()*.22;if(x<t.x||x>=t.x+8||z<t.z||z>=t.z+8)continue;const y2=ground2(x,z);next.push(x,y2-.009,z,width2,height+Math.min(.14,Math.max(0,rise(u2)-y2)),angle2,tone,hue,0)}}return new Float32Array(next)}function eastLanding(T19,scene,light,soil2,metal,form){const finish2=light.material(5,null,[1,1,1],true);const anchor="float lambert=sat(dot(n,sun));";finish2.fragmentShader=finish2.fragmentShader.replace(anchor,`
    vec3 quartz=texture2D(grain,P.xz*.79).rgb;
    vec3 sand=texture2D(grain,P.zx*3.12).rgb;
    float grainWeight=1.-smoothstep(.004,.026,max(fwidth(P.x),fwidth(P.z)));
    vec2 grainPos=floor(P.xz*169.);
    float fleck=fract(52.982*fract(dot(grainPos,vec2(.06711,.00584))));
    base*=.58+.42*quartz.g+.37*sand.r+.36*(fleck-.5)*grainWeight;
    n=normalize(n+vec3(sand.g-.5,0.,quartz.r-.5)*.18);
    gloss=.035;
 `+anchor);const deck=form(),bank3=form(),rail=form();for(const[triangle,rgb2]of field)(rgb2===loam?bank3:deck).face(triangle,rgb2);const silver=9737877,cap=9211526;function tube2(a,b,r,color,n2=8){const d=new T19.Vector3().fromArray(b).sub(new T19.Vector3().fromArray(a)).normalize();const e=new T19.Vector3().crossVectors(d,Math.abs(d.y)>.98?new T19.Vector3(1,0,0):new T19.Vector3(0,1,0)).normalize();const h=new T19.Vector3().crossVectors(d,e);const ring=P=>Array.from({length:n2},(_,j)=>{const angle2=Math.PI*2*j/n2;return new T19.Vector3().fromArray(P).addScaledVector(e,r*Math.cos(angle2)).addScaledVector(h,r*Math.sin(angle2)).toArray()});const p=ring(a),q=ring(b);for(let i=0;i<n2;i++){const k2=(i+1)%n2;rail.face([p[i],p[k2],q[k2],q[i]],color)}rail.face(p.slice().reverse(),cap);rail.face(q,cap)}for(const v2 of[left,right]){const m=(u2,h)=>spot(u2,v2,h);tube2(m(-3.565,.814),m(end,.814),.025,silver,12);tube2(m(end,.814),m(2.784,.814),.025,silver,12);for(const u2 of[-3.18,-2.39,-1.59,-.79,.007,.81,1.602,2.4]){tube2(m(u2,-.015),m(u2,.808),.0175,silver);tube2(m(u2,-.004),m(u2,.014),.047,cap,10);tube2(m(u2,.014),m(u2,.052),.023,11119782)}}const line=[[82.02,-107.21],[82.47,-107.14],[83.32,-107.17],[84.03,-107],[84.85,-106.81],[86.42,-106.681],[88.17,-106.54],[89.93,-106.388],[90.54,-106.55]];for(const w of[-.113,-.037,.037,.113]){for(let j=1;j<line.length;j++){const a=line[j-1],b=line[j];rail.bar([a[0],waterLevel+.004,a[1]+w],[b[0],waterLevel+.004,b[1]+w],.027,.008,7827296)}}const group=new T19.Group;group.name="静けさの森東・給水器前と手すり";for(const[shape2,mat]of[[deck,finish2],[bank3,soil2],[rail,metal]])group.add(new T19.Mesh(shape2.finish(),mat));scene.add(group);return p=>{group.visible=Math.abs(p.x-85)<130&&Math.abs(p.z+105)<130&&p.y<126}}var west3=[[70.02,-64.39],[69.38,-63.36],[68.79,-62.12],[68.15,-61.21],[67.79,-60.72],[66.91,-60.09],[66.39,-59.86],[65.73,-59.97],[65.17,-59.89],[64.5,-59.57],[63.79,-58.92],[63.34,-58.21],[63.04,-57.33],[62.99,-56.61],[63.08,-55.82],[63.32,-54.92],[63.64,-54.12],[64.07,-53.4],[64.57,-52.87],[65.2,-52.39],[66.04,-52.03],[66.66,-51.83],[67.085,-51.56]];var south2=[[67.085,-51.56],[67.29,-50.96],[67.45,-50.42],[67.74,-49.88],[68.06,-49.45],[68.63,-49.02],[69.32,-48.71],[70.06,-48.58],[70.8,-48.68],[71.47,-48.94],[72.06,-49.32],[72.51,-49.85],[72.84,-50.43],[73.02,-51.04],[73.08,-51.63],[73.03,-52.22],[72.85,-52.83],[72.56,-53.38],[72.24,-53.82],[69.83,-51.97],[67.89,-54.19],[70.76,-57.09],[70.94,-57.55],[71.04,-58.42],[71.04,-59.42],[70.98,-60.41],[70.92,-61.45],[70.68,-62.58],[70.47,-63.26],[70.02,-64.39]];function kioskSoil(data,stride){const loop=west3.concat(south2.slice(1));for(let iz=-643;iz<=-486;iz++){const z=iz*.1,xs=[];for(let i=1;i<loop.length;i++){const[a,b]=loop[i-1],[c6,d]=loop[i];if(b>z!==d>z)xs.push(a+(z-b)*(c6-a)/(d-b))}xs.sort((a,b)=>a-b);for(let j=0;j<xs.length;j+=2){const end3=Math.round(xs[j+1]*10);for(let ix=Math.round(xs[j]*10);ix<=end3;ix++){const k2=((iz+1660)*stride+ix+660)*4;if(!(data[k2]|data[k2+1]|data[k2+2]|data[k2+3]))data[k2]=255}}}}var paving2="個室前の舗装";function kioskWalk(kit,tile,letters){const{slab,pipe}=kit;const border2=[[66.39,-69.81],[69.17,-73.26],[70.21,-74.84],[73.05,-74.07],[74.87,-72.41],[75.81,-71.17],[78.22,-69.76],[80.68,-67.73],[80.36,-65.05],[76.16,-63.45],[73.37,-57.14],[77.65,-55.59],[76.52,-50.81],[79.45,-49.85],[78.84,-47.53],[75.08,-48.21],[73.92,-47.64],[73.19,-46.38],[72.92,-44.69],[71.57,-45.22],[70.13,-47.03],[68.82,-47.91],[67.12,-49.34],[66.52,-50.11]];slab([[62.98,-59.82],[63.3,-62.03],[65.3,-64.14],border2[0],...west3,[66.28,-51.28],[63.85,-52.9],[62.3,-57.15]],-.009,.008,4210504,paving2);slab([...south2,...border2],-.009,.008,4210504,paving2);function strokes(pts){const pair=(x,z,dx,dz)=>{const L=1/Math.hypot(dx,dz);return[-.452,-.098,.098,.452].map(w=>[x-w*dz*L,.016,z+w*dx*L])};for(let i=1,a;i<pts.length;i++){const[x,z]=pts[i-1],[u2,v2]=pts[i],before=pts[Math.max(0,i-2)],after=pts[Math.min(pts.length-1,i+1)];const m=(u2-before[0])*.5,n2=(v2-before[1])*.5,p=(after[0]-x)*.5,q=(after[1]-z)*.5;if(!a)a=pair(x,z,m,n2);for(let j=1;j<=4;j++){const t=j*.25,r=1-t,k2=t*t*(3-2*t),f=t*r*r,g=-t*t*r;const w=6*t*r,s6=r*(1-3*t),l=t*(3*t-2);const b=pair(x+(u2-x)*k2+m*f+p*g,z+(v2-z)*k2+n2*f+q*g,(u2-x)*w+m*s6+p*l,(v2-z)*w+n2*s6+q*l);for(const side3 of[0,2])tile([a[side3],a[side3+1],b[side3+1],b[side3]]);a=b}}}strokes([[75.71,-65.82],[75.12,-65.62],[74.41,-65.33],[73.78,-64.98]]);strokes([[71.69,-57.25],[71.82,-56.64],[72.23,-55.79],[72.95,-54.66],[73.65,-53.56],[74.055,-52.58],[74.143,-51.65],[74.03,-50.42],[73.83,-49.82],[73.43,-49.15]]);slab([[72.63,-49.24],[73.01,-49.29],[73.06,-49.54],[73.86,-49.01],[73.76,-48.81],[73.91,-48.63],[72.56,-48.105]],.012,.016,6675137,paving2);letters(tile,[[73.19,-64.38,-129,.117],[72.79,-63.89,-143,.49],[72.44,-63.29,-153,.48],[72.15,-62.64,-159,.56],[71.918,-61.96,-166,.52],[71.75,-61.18,-170,.636],[71.61,-60.46,-176,.57],[71.56,-59.77,-178,.515],[71.53,-59.29,-179,.11],[71.53,-58.72,178,.548],[71.585,-57.916,173,.54],[77.53,-67.946,-157,.484],[77.205,-67.292,-147,.577],[76.795,-66.737,-135,.546],[76.25,-66.257,-126,.53]],.966,.091);for(const[x,z,r]of[[68.28,-60.11,.349],[69.62,-61.86,.335],[71.73,-52.47,.351]]){const disc=(a,b,w,c6)=>pipe([x,a,z],[x,b,z],w,c6,paving2,22);disc(-.008,.015,r,11775388);disc(.015,.02,r-.049,4277059);disc(.02,.026,r-.068,6578525);for(const j of[-1,1])kit.box(x+j*.18,.027,z,.024,.004,.083,0,3421238,paving2)}}var margins="OgBiAmYCOgBqAmsCOwBiAmwCPAA3Ak0CPABVAlsCPABjAm0CPQAyAlsCPQBjAm8CPgAxAlkCPgBlAnACPwAvAj0CPwA+AlkCPwBmAnECQAAwAjwCQABAAlkCQABmAm0CQABuAnICQQAxAlkCQQBmAnMCQgA0AlkCQgBmAnQCQwA0AlkCQwBlAnQCRAA4AkUCRABNAlkCRABjAnQCRQA6AkUCRQBSAlwCRQBjAnQCRgA6AkQCRgBUAl8CRgBiAnMCRwA6AkMCRwBUAnMCSAA7AkECSABUAnMCSQA8Aj8CSQBVAnMCSgBWAnICSwA+Aj8CSwBTAnICTAA+Aj8CTABAAkUCTABGAkcCTABRAnICTQAxAjQCTQA+AkgCTQBRAnICTgAxAjYCTgA9AkgCTgBQAnECTwAxAjoCTwA8AkkCTwBRAnECUAAdAh4CUAAxAkkCUABRAnECUQAcAh8CUQAwAkkCUQBRAnECUgAVAiACUgAwAkkCUgBQAnECUwAOAiICUwAmAikCUwAvAkoCUwBQAnACVAALAg8CVAAQAksCVABNAnACVQALAnACVgAMAnACVwAMAm8CWAANAiQCWAAlAm4CWQAOAm0CWgAOAmwCWwAPAmsCXAAPAmoCXQAQAmkCXgAQAmgCXwARAi8CXwAyAmcCYAARAi4CYAAyAmYCYQASAi4CYQAyAmYCYgASAi4CYgAyAmUCYwATAmQCZAATAmMCZQAUAmICZgAVAmECZwAVAmACaAAWAl8CaQAbAl4CagAlAl0CawAvAlICbAA5AkYCEACBA4MDEQCBA4cDEgCBA4sDEwCBA44DFACBA5EDFQBxA3UDFQCBA5MDFgBxA3UDFgCBA5cDFwBxA3YDFwCCA5wDGABxA3UDGACCA54DGQByA3UDGQCBA58DGgByA3UDGgCBA6ADGwByA3UDGwB/A6EDHABzA3YDHAB+A6IDHQByA3YDHQB8A6MDHgByA3gDHgB6A6QDHwByA6UDIABxA6YDIQBuA6YDIgBtA6cDIwASAxkDIwBsA6cDJAAQAxkDJABsA6gDJQAPAxkDJQBrA6gDJgAOAxkDJgBrA6kDJwAMAxkDJwBrA6kDKAALAxcDKABrA6oDKQAKAxEDKQASAxcDKQBrA6sDKgAIAxUDKgBrA6sDKwAHAxQDKwBrA6wDLAAGAxQDLABRA6wDLQAEAxQDLQBNA60DLgADAxMDLgBLA60DLwACAxMDLwBKA64DMAACAxMDMABJA64DMQABAxUDMQAWAxcDMQAYAxsDMQAcAx0DMQBIA00DMQBOA68DMgAAAx0DMgBIA7ADMwAAAx8DMwAhAyUDMwBFA1QDMwBVA7ADNAD/Ah8DNAAgAygDNABEA00DNABOA1kDNABaA7EDNQD/AicDNQA5AzoDNQBDA0sDNQBMA7EDNgD+AicDNgA3AzoDNgBDA7ADNwD+AicDNwA2AzoDNwBCA3IDNwBzA7ADOAD9AiYDOAA1AzwDOABBA3MDOAB0A7ADOQD9AiUDOQA2Az4DOQA/A3IDOQBzA7ADOgD8AiUDOgA2AzgDOgA6A7ADOwD8AiUDOwA2AzgDOwA6A68DPAD7AiUDPAA1A68DPQD7AiUDPQA1A68DPgD6AiUDPgA0A68DPwD6AiYDPwAzA04DPwBPA64DQAD5AiUDQAAyA60DQQD5AicDQQAvA6wDQgD4AikDQgAqAysDQgAsA5kDQgCdA6sDQwD2ApADQwCfA6cDRAD1Ao0DRQDzAn8DRgDyAnwDRwDxAkkDRwBKA3YDSADvAvECSADyAkoDSABMA3MDSQDuAkkDSQBMA3EDSgDtAkkDSgBLA3ADSwDrAm4DTADqAmsDTQDoAmkDTgDnAmYDTwDkAmQDUADeAmEDUQDZAl8DUgDTAl0DUwDNAuYCUwDnAloDVADLAlYDVQDKAvgCVQD5AlQDVgDJAvcCVgD4AvsCVgD8AlIDVwDIAlADWADHAk0DWQDFAtwCWQDdAksDWgDEAkgDWwDDAtcCWwDYAkUDXADCAkIDXQDBAtMCXQDUAtgCXQDZAj8DXgDAAtoCXgDbAjwDXwC/AjkDYAC+AjcDYQC9AtICYQDTAjQDYgC9AtICYgDTAjEDYwC9Ai4DZAC+AiwDZQC+AioDZgC+AigDZwC+AicDaAC+AiUDaQDAAiMDagDCAiIDawDDAiADbADFAh4DbQDHAh0DbgDJAhsDbwDNAhkDcADUAhgDcQDcAhYDcgDjAhQDcwDqAhMDdADwAhEDdQD2Ag8DdgD8Ag4DdwACAwwDeAAIAwoDLAD5AwAELQD0AwIELgDyAwQELwDxAwQEMADwAwcEMQDwAwgEMgDvAwgEMwDuAwkENADtAwoENQDsAwsENgDrAwwENwDqAw0EOADpAw8EOQDpAxIEOgDpAxYEOwDqAxsEPADqAxwEPQDqAx4EPgDqAx8EPwDrAyAEQADrAyEEQQDsAx8EQgDzAx8EQwD8Ax4ERAAFBBkERQAOBBUETACmBKkETQCiBKkETgChBKkETwCgBKoEUACfBKoEUQCeBKsEUgCcBKsEUwCdBKsEVACaBKsEVQCZBKsEVgCYBKsEVwCXBKsEWACXBK0EWQCVBK0EWgCUBK0EWwCTBK4EXACSBK4EXQCRBK4EXgCQBK4EXwCPBK4EYACOBK4EYQCNBK4EYgCMBK4EYwCKBK4EZACJBK4EZQCIBK4EZgCHBK4EZwCGBK4EaACFBK4EaQCFBK4EagCFBK4EawCGBK4EbACGBK4EbQCGBK4EbgCHBK4EbwCHBK4EcACIBK4EcQCIBK4EcgCJBK4EcwCJBK4EdACJBK0EdQCKBK0EdgCKBK0EdwCLBK0EeACLBKoEeACrBK0EeQCMBK0EegCMBK0EewCMBKwEfACNBKwEfQCNBKwEfgCOBKwEfwCOBK0EgACPBK0EgQCPBK0EggCPBK0EgwCQBK0EhACQBKwEhQCRBKwEhgCRBKwEhwCSBKwEiACSBKwEiQCSBKoEigCTBKoEiwCTBKoEjACUBKwEjQCUBKkEjgCUBKgEjwCVBKgEkACVBKgEkQCVBKkEkgCWBKsEkwCWBKsElACWBKgElACpBKoElQCXBKoElgCXBKgElgCpBKoElwCXBKgElwCpBKoEmACXBKoEmQCXBKkEmgCXBKkEmwCYBKkEnACYBKkEnQCYBKkEngCYBKgEnwCZBKgEoACZBKgEoQCZBKgEogCZBKcEowCZBKYEpACZBKUEpQCaBKQEpgCaBKQEpwCbBKMEqACcBKIEqQCcBKEEqgCdBKAEqwCdBJ8ErACeBJ8EbQD4BPoEbgDlBPoEbwDlBPoEcADlBPoEcQDlBPkEcgDlBPkEcwDlBPkEdADlBPkEdQDkBPkEdgDkBPkEdwDkBPkEeADkBPkEeQDkBPgEegDkBPgEewDkBPgEfADkBPgEfQDkBPgEfgDjBPgEfwDjBPgEgADjBPgEgQDjBPcEggDjBPcEgwDjBPcEhADjBPcEhQDjBPcEhgDjBPcEhwDjBPcEiADiBPYEiQDjBPYEigDjBPYEiwDjBPYEjADjBPYEjQDjBPYEjgDiBPYEjwDiBPYEkADiBPUEkQDiBPUEkgDiBPUEkwDiBPUElADiBPUElQDiBPUElgDjBPUElwDiBPUEmADiBPQEmQDiBPQEmgDhBPMEmwDgBPQEnADgBPQEnQDgBPQEngDgBPQEnwDfBOgEnwDrBPQEoADdBOgEoADpBPQEoQDbBOgEoQDpBPQEogDaBOgEogDpBPQEowDYBPQEpADWBPQEpQDUBPQEpgDTBPQEpwDRBPQEqADPBPQEqQDOBPQEqgDNBPQEqwDNBPQErADNBPQErQDMBPQErgDMBPQErwDMBPQEsADLBNoEsADbBPQEsQDLBNkEsQDaBPQEsgDLBPQEswDKBPQEtADKBPQEtQDKBPMEtgDJBPMEtwDJBPMEuADJBPAEuADxBPIEuQDIBPIEugDIBPIEuwDIBPMEvADHBPMEvQDHBPMEvgDHBPQEvwDGBPQEwADGBPQEwQDGBPQEwgDFBPQEwwDFBPsExADFBP0ExQDEBAIFxgDEBAkFxwDEBBYFyADDBCMFyQDDBCsFygDDBDgFywDCBD4FzADCBEsFzQDCBEoFzgDBBCEFzgAiBUgFzwDBBEcF0ADBBEYF0QDABEUF0gDABEQF0wDABN0E0wDfBEMF1AC/BEEF1QC/BEAF1gC/BD8F1wC+BD0F2AC+BDwF2QC/BDoF2gDABDgF2wDCBDYF3ADDBDUF3QDFBDMF3gDGBDEF3wDIBC8F4ADJBC4F4QDLBCwF4gDMBCoF4wDOBCgF5ADPBCcF5QDRBNYE5QDYBCUF5gDTBCMF5wDUBCEF6ADWBCAF6QDXBB4F6gDZBBwF6wDaBBoF7ADcBBcF7AAYBRkF7QDhBBcF7gDnBBUF7wDtBBMF8ADzBBIF8QD5BBAFCQHjBOYECgHhBOcECwHeBOkEDAHcBOsEDQHZBOsEDgHXBOsEDwHWBOsEDwHsBPEEEAHVBPIEEQHUBPQEEgHTBOYEEgHoBPYEEwHSBOYEEwHoBPcEFAHRBOQEFAHqBPgEFQHQBOYEFQHoBPgEFgHQBNoEFgHbBOYEFgHoBOwEFgHtBPgEFwHPBPgEGAHOBPgEGQHNBPgEGgHMBPgEGwHLBPgEHAHKBPgEHQHJBPgEHgHIBPgEHwHHBPgEIAHGBPcEIQHGBPcEIgHGBPcEIwHGBPYEJAHHBPYEJQHHBPYEJgHHBNkEJgHaBPYEJwHHBPUEKAHHBNkEKAHbBPQEKQHHBNkEKQHaBPQEKgHIBPQEKwHIBPMELAHIBPMELQHIBPMELgHIBPIELwHIBNQELwHVBPIEMAHIBPEEMQHJBPEEMgHJBOUEMgHmBPEEMwHJBN8EMwHgBPEENAHJBN8ENAHgBPEENQHJBOMENQHkBPEENgHJBOYENgHoBPEENwHKBPAEOAHKBOYEOAHpBPAEOQHKBOkEOQHqBPAEOgHKBOkEOgHqBPEEOwHKBNAEOwHRBN4EOwHfBOkEOwHqBPEEPAHKBPEEPQHKBPEEPgHLBPEEPwHLBPEEQAHLBPEEQQHLBPIEQgHLBNIEQgHTBPIEQwHLBPIERAHLBPIERQHMBPIERgHMBPIERwHMBPMESAHMBPMESQHMBPMESgHMBPMESwHNBPMETAHNBPMETQHNBPQETgHNBPQETwHNBPQEUAHNBPQEUQHNBPQEUgHNBNoEUgHcBPQEUwHNBPQEVAHMBPUEVQHMBPUEVgHMBPUEVwHMBPUEWAHMBPUEWQHMBPUEWgHMBPYEWwHLBPcEXAHLBPgEXQHLBPgEXgHLBOwEXgHtBPkEXwHLBPoEYAHLBPsEYQHKBPsEYgHKBPsEYwHKBPsEZAHKBPsEZQHKBPsEZgHKBNoEZgHbBPsEZwHKBNkEZwHaBPsEaAHJBPsEaQHJBPsEagHJBPsEawHKBPsEbAHKBPsEbQHLBOMEbQHkBPsEbgHLBN8EbgHhBPsEbwHMBN4EbwHfBPsEcAHMBN4EcAHfBOAEcAHiBO0EcAHuBPsEcQHNBN0EcQHeBOIEcQHjBPsEcgHNBOgEcgHpBOwEcgHtBPsEcwHOBNsEcwHdBOAEcwHiBOQEcwHmBOcEcwHoBOwEcwHuBPsEdAHOBNIEdAHTBNkEdAHaBN4EdAHmBO4EdAHvBPsEdQHPBN8EdQHgBOEEdQHnBPsEdgHPBOAEdgHmBPsEdwHQBOIEdwHjBOQEdwHmBPsEeAHQBPsEeQHRBN8EeQHhBOcEeQHoBPsEegHRBOYEegHpBPsEewHSBOQEewHlBOYEewHnBPsEfAHSBPsEfQHSBPsEfgHTBPsEfwHTBPYEfwH3BPsEgAHUBPsEgQHUBPsEggHVBPsEgwHVBPsEhAHWBPsEhQHWBO0EhQHuBPsEhgHXBN0EhgHeBPsEhwHXBPAEhwHxBPsEiAHYBPsEiQHYBPsEigHZBPsEiwHZBPAEiwHyBPsEjAHaBPAEjAHyBPsEjQHaBO4EjQHvBPIEjQH2BPsEjgHbBPEEjgH1BPsEjwHcBO0EjwHuBPAEjwHyBPUEjwH2BPsEkAHdBO4EkAHxBPIEkAHzBPUEkAH2BPsEkQHdBO0EkQHwBPgEkgHeBPEEkgH1BPkEkwHfBPsElAHfBPYElAH3BPsElQHgBOUElQHmBO8ElQHxBPsElgHhBOkElgHqBPgElgH5BPsElwHiBPsEmAHiBPYEmAH3BPsEmQHjBPYEmQH4BPsEmgHkBPUEmgH2BPsEmwHkBPQEmwH1BPcEmwH4BPsEnAHlBPYEnAH4BPsEnQHmBPYEnQH4BPkEnQH6BPsEngHnBPcEnwHnBPcEnwH6BPsEoAHoBPsEoQHpBO4EoQHwBPsEogHuBPsEowHzBPsEpAH4BPkEpAH6BPsELgPQBdIFLwPNBdEFMAPKBdAFMQPIBdAFMgPGBdAFMwPDBc8FNAPDBc8FNAPaBdsFNQO8Bc8FNQPTBdYFNQPaBdwFNgO5BdwFNwO3Bd0FOAO1Bd4FOQO0Bd8FOgOzBeAFOwOxBeEFPAOwBeEFPQOvBeIFPgOtBeMFPwOsBeMFQAOrBeQFQQOpBeUFQgOoBeYFQwOnBecFRAOlBecFRQOkBecFRgOiBegFRwOgBegFSAOdBekFSQObBeoFSgOZBeoFSwOWBeoFTAOUBesFTQOSBesFTgOQBewFTwOPBewFUAOPBewFUQOQBewFUgOQBewFUwOQBewFVAOQBewFVQOQBewFVgOQBewFVwOQBewFWAOQBesFWQOQBesFWgOQBesFWwORBesFXAORBesFXQORBesFXgORBesFXwORBesFYAORBesFYQORBeoFYgORBegFYwORBecFZAORBeMFZQOSBeMFZgOSBeIFZwOTBeAFaAOVBd8FaQOXBd0FagOZBbIFagO2BdsFawObBa8FawO/BdkFbAOdBa0FbAPHBdAFbQOfBasFbgOhBakFbwOjBacF";var cover="QQH5APwAQgH5AP4AQgEAAQIBQwH7AAYBQwEHAQoBRAH+AAABRAECAQMBRAEFAQwBRQH9AAEBRQEGAQwBRgHiAOQARgH9AP4ARgEAAQEBRgEKAQ4BRgEoASoBRwHjAOwARwH9AAMBRwETARcBRwEoASsBSAHbAN4ASAHiAOwASAHyAPUASAH7AAQBSAETARcBSAEoASsBSQHbAN8ASQHkAO4ASQHwAAUBSQESARgBSQEfASsBSgHbAN4ASgHjAAcBSgETARYBSgEXATQBSwHcAOAASwHjAAoBSwESAToBTAHaAN4ATAHfAAwBTAEQAToBTAE7ATwBTQHWANsATQHcAD0BTgHUAD0BTwHRAD0BUAHOADwBUQHNAM4AUQHPADwBUgHNADgBUgE5ATwBUwHMADsBVAHAAMUAVAHKADsBVQG+ADsBVgG9AMEAVgHCADoBVwG6ADkBWAG1ADgBWQGzADcBWgGxADYBWwGvADUBXAGuADQBXQGsADMBXgGrADIBXwGpADEBYAGnAAMBYAEEATABYQGmAAIBYQEDAS8BYgGkAC4BYwGiAC0BZAGhACwBZQGgACsBZgGfACoBZwGeACgBaAGcACYBaQGaACQBagGZACMBawGXACEBbAGWAB8BbQGVAB0BbgGUABsBbwGTABkBcAGSABcBcQGRABUBcgGPABQBcwGMABIBdAGKABABdQGJAA4BdgGHAAwBdwGEAAoBeAGCAAgBeQGBAAcBegGBAAUBewGBAAQBfAGAAAIBfQGAAAEBfgGAAP8AfwF/AP4AgAF/APwAgQF+APsAggF+APkAgwF9APgAhAF9APYAhQF8APUAhgF8APMAhwF8APIAiAF7APAAiQF6AO8AigF6AO0AiwF6AOwAjAF5AOsAjQF5AOsAjgF4AOoAjwF4AOkAkAF3AOgAkQF2AOgAkgF2AOcAkwF2AOYAlAF2AOUAlQF1AOUAlgF1AOQAlwF0AOMAmAF0AOIAmQFzAOIAmgFyAOEAmwFyAOAAnAFxAN8AnQFxANwAngFxANYAnwFwANAAoAFvAMoAoQFuAMUAogFuAMQAowFuAMIApAFtAMEApQFtAL8ApgFtAL0ApwFsALwAqAFsALoAqQFsALkAqgFsALcAqwFqALcArAFpALYArQFnALUArgFmALUArwFlALQAsAFkALQAsQFjALMAsgFiALIAswFhALIAtAFhAGQAtAFlAGcAtAFoALEAtQFgALEAtgFfALAAtwFeAGYAtwFnAK8AuAFcAK8AuQFaAK4AugFYAGMAugFkAK4AuwFWAF4AuwFfAK0AvAFTAKwAvQFRAKwAvgFQAKsAvwFPAKsAwAFNAFUAwAFWAKoAwQFLAFMAwQFVAKgAwgFFAE8AwgFSAKcAwwE7AEEAwwFDAKUAxAE2ADkAxAE8AD8AxAFDAKQAxQExADkAxQE8AD8AxQFAAKIAxgEtADkAxgE8AD0AxgE+AKAAxwEqADsAxwE8AJ8AyAEnAJ0AyQEkAJwAygEgAJoAywEdAJkAzAEaAJcAzQEZAJUAzgEZAJQAzwEZAJMA0AEZAJIA0QEYAJIA0gEYAJEA0wEYAJAA1AEYAJAA1QEYAI8A1gEYAI4A1wEXAI0A2AEXAI0A2QEXAIwA2gEXAIsA2wEXADYA2wE3AIsA3AEXADUA3AE3AIoA3QEWADQA3QE5AIkA3gEWACcA3gEoADQA3gE3AIgA3wEWACcA3wEtAC4A3wEwAIgA4AEWACgA4AE2AIcA4QEWACkA4QEzADUA4QE2AIcA4gEWACkA4gExAIYA4wEVACoA4wExAIUA5AEVACsA5AEwAIUA5QEVACsA5QExAIQA5gEVAC0A5gEuAIMA5wEVAIIA6AEVAIIA6QEUAIEA6gEUAIAA6wEUAIAA7AEUAH4A7QEUAH4A7gEUAHwA7wEUAHwA8AETAHwA8QETAHsA8gETAHoA8wETAHoA9AETAHgA9QETAHgA9gEUAHgA9wEUAHgA+AEUAHgA+QEUAHcA+gEUAHcA+wEUAHcA/AEUAHYA/QEVAHUA/gEVAHQA/wEVAHMAAAIVAHIAAQIVAHEAAgIVAGoAAwIVAGMABAIWAF0ABQIWAFgABgIWAFUABwIWAFIACAIWAE4ACQIWAEsACgIWAEcACwIXAEQADAIXAEAADQIXAD4ADgIXADwADwIXADoAEAIXADgAEQIYADcAEgIYADUAEwIYADMAFAIYADEAFQIYADAAFgIYAC4AFwIYACwAGAIZACoAGQIZACgAGgIaACcAGwIbACUAHAIdACMAHQIeACEAgwDQAdMBhADOAdYBhQDLAdkBhgDJAdwBhwDHAeABiADFAeMBiQDDAeYBigDCAeUBigDmAecBigDoAekBiwDBAegBiwDpAesBjAC/AewBjQC8Ae0BjgC6Ae0BjwC4Ae0BkAC1Ae0BkQCzAe4BkgCtAe4BkwCrAe4BlACoAe8BlQCmAe8BlgClAe4BlwCjAe0BmACgAewBmQCfAesBmgCeAesBmwCdAeoBnACcAekBnQCbAegBngCaAecBnwCZAeYBoACYAeUBoQCXAeQBogCWAeMBowCVAeMBpACUAeIBpQCTAeEBpgCSAeABpwCQAeABqACPAd8BqQCOAd4BqgCNAd0BqwCMAd0BrACLAdwBrQCLAdsBrgCKAdsBrwCJAdoBsACIAdkBsQCIAdgBsgCGAdcBswCGAdcBtACFAdYBtQCEAdYBtgCCAdUBtwCBAdQBuACAAdMBuQB/AdMBugB+AdIBuwB9AdEBvAB8AdEBvQB7AdABvgB6AdABvwB5AdABwAB4Ac8BwQB3Ac8BwgB3Ac4BwwB3Ac4BxAB2Ac0BxQB2Ac0BxgB2AcwBxwB1AcsByAB0AcoByQBzAcgBygByAcgBywBxAcgBzABxAccBzQBwAcYBzgBvAcYBzwBuAcYB0ABtAcUB0QBsAcUB0gBrAcQB0wBrAcQB1ABqAcQB1QBqAcQB1gBpAcQB1wBpAcMB2ABpAcMB2QBpAcMB2gBoAcMB2wBoAcMB3ABnAcMB3QBnAcIB3gBnAcIB3wBnAcIB4ABoAcEB4QBoAb8B4gBoAb4B4wBnAb0B5ABnAb0B5QBnAb0B5gBnAb0B5wBnAbwB6ABnAbsB6QBnAboB6gBnAboB6wBnAboB7ABnAWkB7ABqAbkB7QBnAboB7gBnAbgB7wBnAbgB8ABnAbcB8QBnAbcB8gBnAbYB8wBnAbUB9ABnAbQB9QBnAbMB9gBnAbIB9wBnAbEB+ABoAbAB+QBoAa8B+gBoAa4B+wBoAa0B/ABoAawB/QBpAawB/gBpAaoB/wBpAXEB/wByAaoBAAFpAagBAQFqAaYBAgFqAaYBAwFqAaUBBAFqAaQBBQFqAaMBBgFrAaMBBwFrAaMBCAFrAZ4BCAGfAaIBCQFrAaIBCgFsAaIBCwFsAaEBDAFsAaABDQFsAaABDgFsAZ4BDwFtAZ4BEAFtAZ0BEQFtAZ0BEgFtAZwBEwFuAZwBFAFuAZwBFQFuAZwBFgFuAZsBFwFvAZoBGAFvAZoBGQFvAZoBGgFvAZkBGwFvAZkBHAFwAZgBHQFwAZgBHgFwAZcBHwFwAZcBIAFxAZYBIQFxAZUBIgFxAZQBIwFxAZEBJAFxAY0BJQF2AYoBJgF7AYYBJwF/AYIB6QPLA+MD6gPIA+UD6wPFA+YD7APDA+cD7QPAA+gD7gO9A+oD7wO6A+sD8AO3A+wD8QO2A+0D8gO1A+8D8wO0A/AD9AOzA/ED9QOyA/ID9gOxA/QD9wOwA/UD+AOuA/YD+QOtA/cD+gOsA/cD+wOrA/gD/AOqA/kD/QOpA/kD/gOpA/oD/wOpA/sDAASqA/sDAQSqA/wDAgSqA/wDAwSqA/sDBASqA/sDBQSrA/sDBgSrA/sDBwSuA/sDCASwA/sDCQSyA/oDCgS1A/oDCwS3A/oDDAS5A/oDDQS7A/oDDgS+A/oDDwS/A/kDEATAA/kDEQTBA/kDEgTCA/kDEwTDA/kDFATEA/kDFQTFA/kDFgTGA/kDFwTHA/kDGATIA/kDGQTJA/kDGgTKA/kDGwTKA/kDHATLA/kDHQTMA/kDHgTNA/kDHwTOA/kDIATPA/kDIQTQA/kDIgTRA/kDIwTSA/cDJATUA/UDJQTVA/IDJgTWA/ADJwTXA+0DKATYA+sDKQTaA+kDKgTbA+YDKwTcA+QDLATdA+EDEgQaBBwEEwQZBB4EFAQZBB8EFQQYBCAEFgQYBCIEFwQXBCMEGAQXBCQEGQQXBCUEGgQXBCcEGwQYBCgEHAQYBCkEHQQYBCsEHgQYBCwEHwQYBC0EIAQYBC8EIQQYBDAEIgQYBDIEIwQYBDMEJAQYBDQEJQQZBDYEJgQZBDkEJwQZBDsEKAQZBD4EKQQZBEAEKgQcBEMEKwQeBEUELAQfBEcELQQhBEkELgQiBEoELwQkBEoEMAQlBEsEMQQmBEwEMgQoBEwEMwQpBE0ENAQqBE4ENQQrBE4ENgQsBE8ENwQtBFAEOAQuBFAEOQQuBFEEOgQwBFIEOwQyBFIEPAQyBFMEPQQyBFQEPgQzBFQEPwQ0BFUEQAQ1BFYEQQQ1BFYEQgQ1BFcEQwQ1BFgERAQ1BFgERQQ2BFgERgQ2BFkERwQ3BFkESAQ3BFoESQQ3BDgESQQ5BFoESgQ4BFoESwQ4BFsETAQ4BFsETQQ5BFsETgQ5BFwETwQ5BFwEUAQ6BFwEUQQ6BF0EUgQ6BF0EUwQ6BF4EVAQ6BF4EVQQ6BF8EVgQ6BF8EVwQ6BGAEWAQ6BGAEWQQ8BGEEWgQ8BGEEWwQ8BGIEXAQ8BGIEXQQ7BGMEXgQ7BGQEXwQ7BGQEYAQ7BGQEYQQ8BGQEYgQ8BGUEYwQ8BGUEZAQ8BGUEZQQ8BGUEZgQ7BGUEZwQ7BGUEaAQ7BGUEaQQ7BGUEagQ6BGUEawQ6BGUEbAQ5BGUEbQQ5BGUEbgQ4BGUEbwQ4BGUEcAQ4BGUEcQQ3BGUEcgQ3BGUEcwQ3BGUEdAQ2BGUEdQQ2BGYEdgQ1BGYEdwQ1BGYEeAQ0BGYEeQQzBGYEegQzBGYEewQyBGYEfAQyBGUEfQQxBGQEfgQxBGQEfwQwBGMEgAQwBGMEgQQvBGIEggQuBGEEgwQsBGEEhAQqBGAEhQQoBF8EhgQnBF8EhwQlBFMEhwRWBF4EiAQkBFEEiARYBFwEiQQjBFEEiQRYBFsEigQhBFIEigRXBFoEiwQfBFIEiwRXBFkEjAQeBFcEjQQcBFAEjQRRBFYEjgQZBFEEjgRSBFUEjwQXBFEEjwRSBFQEkAQUBE8EkARQBFIEkQQSBFEEkgQOBA8EkgQQBFAEkwQNBE8ElAQGBAoElAQLBE0ElQQDBEwElgQBBEsElwQABEoEmAQABEYEmQQBBEQEmgQCBEMEmwQCBEIEnAQDBEAEnQQEBD4EngQEBDsEnwQFBDgEoAQGBDYEoQQGBDMEogQQBCoEHASKA4wDHASOA5ADHASYA5kDHQSIA6ADHgSGA6IDHwSEA6QDIASCA6UDIQSBA6cDIgR/A6gDIwR9A6kDJAR7A6sDJQR6A6wDJgR5A60DJwR4A68DKAR3A7ADKQR2A7EDKgR1A7MDKwR0A7QDLARzA7QDLQRyA7UDLgRxA7YDLwRwA7YDMARwA7cDMQRwA7gDMgRwA7kDMwRxA7oDNARxA7sDNQRxA7wDNgRxA70DNwRyA78DOARyA8ADOQRyA8EDOgRyA8IDOwRyA8MDPARyA8QDPQRyA8UDPgRzA8YDPwRzA8cDQARzA8gDQQRzA8kDQgRzA8sDQwR0A8wDRAR0A80DRQR0A84DRgR0A84DRwR0A84DSAR0A84DSQR1A84DSgR1A84DSwR1A80DTAR1A80DTQR1A80DTgR1A80DTwR2A80DUAR2A80DUQR2A80DUgR2A80DUwR2A80DVAR3A80DVQR3A8wDVgR3A8wDVwR3A8wDWAR3A8wDWQR4A8wDWgR5A8wDWwR5A8wDXAR6A8wDXQR7A8wDXgR8A8wDXwR9A8wDYAR+A8wDYQR/A80DYgR/A80DYwSAA80DZASBA80DZQSCA80DZgSDA80DZwSEA84DaASFA84DaQSFA84DagSGA84DawSHA88DbASIA88DbQSJA88DbgSKA9ADbwSKA9ADcASLA9ADcQSMA9EDcgSNA9EDcwSOA9EDdASPA9EDdQSPA9IDdgSQA9IDdwSRA9IDeASSA9MDeQSTA9QDegSTA9UDewSUA9UDfASVA9YDfQSWA9cDfgSXA9cDfwSYA9cDgASYA9gDgQSZA9kDggSaA9oDgwSbA9sDhAScA9wDhQScA94DhgSdA98DhwSeA98DiASfA+ADiQSgA+EDigSgA+IDiwShA+QDjASiA+YDjQSjA+kDjgSkA+sDjwSlA+0DkASlA/ADkQSmA/IDkgSnA/UDkwSoA/cDlASpA/oDlQSpA/oDlgSrA/oDlwSuA/sDmASwA/sDmQSzA/sDmgS1A/wDmwS3A/wDnAS6A/wDnQS8A/0DngS/A/0DnwTBA/0DoATDA/4DoQTGA/4DogTIA/4DowTLA/8DpAThA/8DpQT6A/8D";var slopes=[[84,7,69,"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"],[35,92,30,"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4OGhoODg0AAAAAAAAAAAAAAAAAAAAAAAAAAAANDhwcJCQcHBcMAAAAAAAAAAAAAAAAAAAAAAANDg4bHCUmJiYkHA4AAAAAAAAAAAAAAAAAAAAADg4bHBwoJyYmJiUcDgAAAAAAAAAAAAAAAAAAAA4OHBwpKioxLScmJRwOAAAAAAAAAAAAAAAAAAAADhwcKioyNDQzLScmJBsOAAAAAAAAAAAAAAAAAAAOHCoqNDU2NTQwJyUkHA4AAAAAAAAAAAAAAAAAAA4cJzA0NTY4NjEnIx8cDgAAAAAAAAAAAAAAAAAADhwlJzA0NTY4NC0jGBgOAAAAAAAAAAAAAAAAAAAOHCUmJy40NTU2MSYYGBUMAAAAAAAAAAAAAAAAAA4cJSYmJzE1NTUzLiYeGA4AAAAAAAAAAAAAAAAADhwmJycnLjM1NTQxJyUeFgwAAAAAAAAAAAAAAAAOHCYsLi4xMzU1NTQuJyQaDgAAAAAAAAAAAAAAAA4bIycxMzQ1NTU1NTMtJxwOAAAAAAAAAAAAAAAAAA4YJScyNTU1NTU0My8nJBsNAAAAAAAAAAAAAAAADhgiJy4zNTU1NDIwLicmHA4AAAAAAAAAAAAAAAAOHCQnLjEzNDQzMCcnJyYkHA4AAAAAAAAAAAAAAA4cJy0wMC4uLjAuJycmJiYiGAwAAAAAAAAAAAAADBokKzAvJycnJycnJiYmJiQcDgAAAAAAAAAAAAAADhojJyonJB8fJSYmJiYmJiIYDQAAAAAAAAAAAAAADRgeHx8fHhgYIyUkJSYmJBwOAAAAAAAAAAAAAAAACRUYFRUYGBgdIiMYJCYkIBYJAAAAAAAAAAAAAAAACRMUBwcTFxcYGB4fIiIeGA4AAAAAAAAAAAAAAAAAAA4VEA8QFRcXFxgYGBgXEAgAAAAAAAAAAAAAAAAACxQVDwkJEhQWFxcXFxURCQAAAAAAAAAAAAAAAAAACRMTCQgJDQkVFxcXFRAJAAAAAAAAAAAAAAAAAAAACQ4QCQkICQ8UFxcWEQkAAAAAAAAAAAAAAAAAAAAAAAAJDg4JCQ8QFRUSCQAAAAAAAAAAAAAAAAAAAAAAAAAADg8JCQ8JEAkKAAAAAAAAAAAAAAAAAAAAAAAAAAAIDg8JCRASDQAAAAAAAAAAAAAAAAAAAAAAAAAAAAUICQ8SEBASCQAAAAAAAAAAAAAAAAAAAAAAAAAAAAYICRAVFhURCQAAAAAAAAAAAAAAAAAAAAAAAAAAAAUICRAWFhMJBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHCRMWFA8JAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHDRMTDwkGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFCQ0JCAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"],[252,237,16,"AAAAAAAACw0MBwcHAAAAAAAAAAAMDhQVFRMTEQwAAAAAAA0OFRcXFxcXFxYVDgAAAA4XGBgYFxcXFxcXFxcOAAsOGhwfGBgXFxcXGBgYHA4AAA4OHB8YFxcXFxggIhwOAAAAAA4bHBgXFxcYIiUcDgAAAAAADhcXFxcXGCAjHA4AAAAAAAAOFhcXFxgYHhsOAAAAAAAAAA4WFxcXFxgYDgAAAAAAAAAADhYXFxcXFQ0AAAAAAAAAAAAOFhcXFA4JAAAAAAAAAAAAAA4UDgwAAAAAAAAAAAAAAAAACQAAAAA="],[266,261,19,"AAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAFCAAAAAAAAAAAAAAAAAAAAAAAAAcNDAAAAAAAAAAAAAAAAAAAAAAADRMOCwAAAAAAAAAAAAAAAAAAAAcTFg4AAAAAAAAAAAAAAAAAAAAADhYVDQAAAAAAAAAAAAAAAAAAAAcSFhMJAAAAAAAAAAAAAAAAAAAADRYYDgAAAAAAAAAAAAAAAAAAAAcUHBoNAAAAAAAAAAAAAAAAAAAADhocDgAAAAAAAAAAAAAAAAAAAAcUHRoNAAAAAAAAAAAAAAAAAAAFBxUcDgAAAAAAAAAAAAAAAAAAAAcVHA4AAAAAAAAAAAAAAAAAAAAHFSAcDgAAAAAAAAAAAAAAAAAABxUhHA4AAAAAAAAAAAAAAAAAAAcVIyYaDAAAAAAAAAAAAAAAAAANGSUnHA4AAAAAAAAAAAAAAAAADRUgJRwOAAAAAAAAAAAAAAAABQkHFR8bDgAAAAAAAAAAAAAAAAAAAA0YGQ4AAAAAAAAAAAAAAAAABAAADhgOAAAAAAAAAAAAAAAAAAUHBw4VDQAAAAAAAAAAAAAAAAQACAkACgAAAAAAAAAAAAAAAAcHBwAAAAAAAAAAAAAAAAAHDQ4TEgsAAAAAAAAAAAAAAAcHFBkbHBYLAAAAAAAAAAAAAA0UFR0cHA4NAAAAAAAAAAAACw4XHBwaDg4AAAAAAAAAAAQICwwNDg4ODQAAAAAAAAAAAAA="],[265,222,26,"AAAAAAAMDg4ODAAAAAAAAAAAAAAAAAAAAAAAAAANDhobGhkXDgAAAAAAAAAAAAAAAAAAAAAADhgcIyMfGBwYDgwAAAAAAAAAAAAAAAAAAA4WGB8kJiIYGBgXFQ4AAAAAAAAAAAAAAAAKFBcXGCMmJB8YGBgXFQ0AAAAAAAAAAAAAAAAOFxgeJCYmIx8gHhgXEwwAAAAAAAAAAAAAAA4XGB8lJiYmJSUjHhgXEgkAAAAAAAAAAAAADhgfIyYmJiYmJiUiGBgXEgkAAAAAAAAAAAAOGyMmJicnJyYmJiUiHhgWEQcAAAAAAAAAAA4bJCYnLS4tJycmJiUjHhgRCwcAAAAAAAAADBojJywyMzMvJyYmJiUhFQcAAAAAAAAAAAAADhwlJy8zMy8nJiYmJiMZDAAAAAAAAAAAAAAOHB8jJy0tJycmJSUlIhUHAAAAAAAAAAAAAAwUGBghJicmJSIfHyQkGw4AAAAAAAAAAAAAAAkPEBgfIyMfGBgYIiUgFQcAAAAAAAAAAAAAAAcJEBYdHxgYGBgfJCMaDQAAAAAAAAAAAAAAAAYJCRYdHyEgGBgkJBwOAAAAAAAAAAAAAAAAAAYJCRUcISQjIyUlIRUHAAAAAAAAAAAAAAAAAAYJCRAYIiUmJyYlHA4AAAAAAAAAAAAAAAAAAAcICRQeJCcpJyclGgwAAAAAAAAAAAAAAAAABQgJCRcfJyMjKigcDgAAAAAAAAAAAAAAAAAABggJFiAgFRUiKRwOAAAAAAAAAAAAAAAAAAAABgkQHBUHBxUjJhsNAAAAAAAAAAAAAAAAAAAACBAcHxUVIywpHA4AAAAAAAAAAAAAAAAAAAAADhwmIyMtMCcfGA4AAAAAAAAAAAAAAAAAAAAMGiYqKjEuJyQfFQcAAAAAAAAAAAAAAAAAAAAOGxwcKSonJiQfFQwAAAAAAAAAAAAAAAAAAAANDg4bHCQlJiUfFQcAAAAAAAAAAAAAAAAAAAAAAA0OGxwjJCIaDQAAAAAAAAAAAAAAAAAAAAAAAAANDhobGxcNAAAAAAAAAAAAAAAAAAAAAAAAAAAADA4ODQk="]];var gardenEast="ZgRoBGoEZwRnBGwEaARmBG8EaQRmBHEEagRlBHQEawRlBHcEbARlBHkEbQRlBHsEbgRlBHwEbwRlBH0EcARlBH4EcQRlBH4EcgRlBG0EcgRuBIAEcwRlBIEEdARlBIMEdQRmBIYEdgRmBIsEdwRmBI0EeARmBI4EeQRmBI4EegRmBJAEewRmBJEEfARlBH8EfASABJIEfQRkBGUEfQRmBJIEfgRkBGUEfgRnBH4EfgR/BI0EfgSOBJIEfwRjBIwEfwSPBJIEgARjBIsEgASPBJMEgQRiBIwEgQSPBJMEggRhBHsEggR8BIwEggSPBJMEgwRhBG8EgwRwBJMEhARgBJIEhQRfBGkEhQRqBHkEhQR6BI8EhQSQBJMEhgRfBGgEhgRpBHkEhgR6BJIEhwReBGYEhwRqBJIEiARcBGUEiARpBGoEiARrBGwEiARuBJIEiQRbBGYEiQRqBJEEigRaBGYEigRrBG0EigRuBJEEiwRZBGcEiwRtBJEEjARYBGcEjARtBJEEjQRWBGkEjQRsBJEEjgRVBGkEjgRrBJEEjwRUBGgEjwRpBHgEjwR5BJEEkARUBGQEkARlBJIEkQRRBFUEkQRXBGQEkQRlBI8EkQSQBJMEkgRRBFMEkgRUBJMEkwRPBFEEkwRUBFoEkwRbBGYEkwRnBI4EkwSQBJQElARNBFAElARUBFkElARbBI4ElASRBJUElQRMBFAElQRTBGAElQRhBGMElQRkBHoElQR7BI0ElQSRBJUElgRLBEwElgRNBF4ElgRfBGMElgRkBI4ElgSQBJUElwRKBF0ElwRfBGUElwRmBI4ElwSSBJUEmARGBFoEmARcBF0EmAReBGQEmARmBHkEmAR6BJEEmASSBJMEmASUBJUEmQREBE0EmQROBFoEmQRbBF4EmQRfBGQEmQRmBGgEmQRpBGoEmQRrBI8EmQSSBJUEmgRDBEUEmgRGBFkEmgRbBF4EmgRgBGIEmgRjBGQEmgRmBJEEmgSUBJUEmwRCBEMEmwREBFAEmwRRBFgEmwRbBFwEmwRdBGEEmwRiBGUEmwRoBJUEnARCBEMEnARFBFgEnAReBGQEnARpBIAEnASDBJUEnQRABEEEnQRCBFIEnQRVBFgEnQRbBF0EnQRfBGMEnQRpBIAEnQSFBJUEngQ+BEEEngRCBFIEngRTBFcEngRaBFsEngRcBGMEngRrBIEEngSFBJQEnwQ9BFgEnwRaBGQEnwRpBIEEnwSFBJQEoAQ9BFMEoARVBFgEoARZBF4EoARgBGUEoARpBJQEoQQ8BFMEoQRVBFYEoQRXBFgEoQRZBF4EoQRfBGcEoQRpBJMEogQ7BEgEogRJBEsEogRMBFMEogRUBFYEogRXBFoEogRbBF0EogReBGgEogRrBJQEowQ6BDwEowQ9BEkEowRKBFMEowRUBFYEowRXBFkEowRcBGYEowRqBJQEpAQ6BDsEpAQ+BEkEpARKBFMEpARXBFkEpARaBF0EpAReBGgEpARpBJMEpQQ5BDsEpQQ+BEMEpQREBFIEpQRVBFYEpQRXBFgEpQRaBF4EpQRfBJIEpgQ5BDwEpgQ+BE0EpgRRBFMEpgRVBFYEpgRdBF8EpgRhBJAEpwQ6BDwEpwQ+BEQEpwRFBEcEpwRIBFAEpwRRBFYEpwReBIYEpwSHBI0EqAQ7BDwEqAQ9BEQEqARFBEYEqARJBFAEqARRBFUEqARcBIcEqASJBIsEqASMBI0EqQQ8BEYEqQRIBEsEqQRPBFAEqQRSBFYEqQRbBF0EqQReBGAEqQRhBIEEqQSCBIgEqQSKBIsEqgQ+BEsEqgRSBFYEqgRXBFgEqgRaBIAEqgSFBIYEqwQ/BEQEqwRFBEsEqwRRBFYEqwRXBFgEqwRaBH8ErARABEkErARKBEwErARSBFcErARcBH4ErQRBBEUErQRHBEgErQRJBE0ErQRSBFcErQRdBGYErQRnBHwErgRCBEYErgRRBFYErgReBHwErwRDBEQErwRRBFQErwRVBFYErwRgBHwEsARRBFUEsARhBHsEsQRRBFgEsQRiBGcEsQRpBHsEsgRQBFcEsgRjBGcEsgRpBHwEswRQBFgEswRkBGgEswRpBHoEswR7BH0EtARQBFYEtARXBFgEtARlBH0EtQRTBFYEtQRXBFgEtQRZBF4EtQRlBH0EtgRYBF4EtgRlBHwEtwRbBF8EtwRmBHwEuARcBF8EuARmBHwEuQRdBF8EuQRnBGsEuQRtBHwEugReBF8EugRnBGwEugRtBHwEuwRnBHsEvARnBHoEvQRmBHgEvgRkBHcEvwRjBHUEwARjBHMEwQRjBHIEwgRlBGgEwgRpBHAEwwRqBG8E";var southIsles="qASAAYQBqQR9AYcBqgR+AYoBqwRGAU0BqwR/AYwBrARFAU8BrAR/AY8BrQREAVABrQSAAZIBrgREAVEBrgSAAZUBrwRDAVIBrwSBAZkBsARDAVMBsASBAYYBsASMAZYBsASXAZ0BsQRCAVQBsQSDAYUBsQSNAaEBsgRCAVQBsgSOAaQBswRBAVUBswSPAagBtARBAVYBtASQAawBtQRAAVYBtQSRAa4BtgRAAVcBtgSTAbABtwQ/AVYBtwSUAbIBuAQ/AVYBuASVAbQBuQQ+AUQBuQRFAVYBuQSVAbQBuQS1AbYBugQ+AVYBugSWAa8BugSwAbgBuwQ9AVcBuwSWAaYBuwSqAboBvAQ9AVcBvASWAaUBvASrAa4BvASvAbsBvQQ8AVYBvQRXAVkBvQSXAaUBvQSrAa4BvQSvAb0BvgQ8AVoBvgSZAaQBvgSrAb4BvwQ7AVoBvwSbAaQBvwSrAcABwAQ7AVoBwARbAVwBwAScAaQBwASrAcEBwQQ6AVkBwQRaAV0BwQSdAaQBwQSrAcMBwgQ6AVkBwgRbAV4BwgSdAaUBwgSrAcUBwwQ5AVoBwwRdAV4BwwSeAaYBwwSrAb0BwwS+AcYBxAQ5AVsBxASdAaMBxASkAcgBxQQ4AVoBxQRbAVwBxQRdAV8BxQSeAaUBxQSmAaoBxQSsAckBxgQ4AVgBxgRZAV0BxgSgAawBxgStAcsBxwQ3AV0BxwSkAc0ByAQ3AVsByARdAV4ByASrAa8ByASyAcwByQQ3AWEByQS0AcwBygQ3AV8BygRgAWEBygS+AcwBywQ2AWIBzAQ2AWIBzQQ2AWQBzgQ2AVcBzgRYAWUBzwQ1AVkBzwRaAWUB0AQ1AWYB0QQ1AWgB0gQ1AWgB0wQ1AWgB1AQ1AWcB1QQ1AWgB1gQ1AWkB1wQ1AWoB2AQ1AWoB2QQ1AW4B2QRvAXAB2gQ1AXEB2wQ1AXMB3AQ1AXUB3QQ1AXcB3gQ1AXcB3gR4AXkB3wQ1AXsB4AQ1AWkB4ARqAX0B4QQ1AX8B4gQ1AYMB4wQ1AX0B4wR+AYcB5AQ0AX4B5AR/AYkB5QQ0AYsB5gQ0AY0B5gSOAZEB5wQzAZIB5wSTAZUB6AQzAZIB6ASUAZgB6QQzAZwB6gQyAZ8B6wQyAaEB7AQyAZsB7AScAaUB7QQxAZwB7QSeAagB7QSqAasB7gQxAZ8B7gSgAboB7wQxAaIB7wSjAcAB8AQwAUAB8ARBAaUB8ASnAcQB8QQwAcgB8gQwAcsB8wQwAc0B9AQwAVEB9ARTAdAB9QQwAVEB9QRTAdIB9gQvAVIB9gRUAdMB9wQvATQB9wQ1AVIB9wRTAVUB9wRWAbgB9wS5AdQB+AQvATMB+AQ1AVAB+ARRAVUB+ARWAbcB+AS4AbkB+AS6AdYB+QQvATMB+QQ1AToB+QQ8AVMB+QRVAXAB+QRxAbgB+QS6AdcB+gQvATQB+gQ1AVMB+gRUAbkB+gS7AdgB+wQvAbkB+wS6AcEB+wTCAdgB/AQvAb0B/AS+AdkB/QQuAdoB/gQuATIB/gQ0AcAB/gTBAdoB/wQuAdsBAAUuAdABAAXRAdsBAQUvATEBAQU0ATYBAQU3AdwBAgUvATEBAgU3AWoBAgVtAdwBAwUwATIBAwUzATQBAwU1ATYBAwU3AWoBAwVuAZEBAwWSAdwBBAUxAWwBBAVuAd0BBQUxATkBBQU6AW4BBQVvAYwBBQWNAc0BBQXOAd0BBgUyATUBBgU3AW4BBgVvAcwBBgXNAd0BBwUzATYBBwU3Ad0BCAUzATYBCAU4Ad0BCQU0ATUBCQU4Ad4BCgU1ATgBCgU5AU0BCgVOAd4BCwU1ATgBCwU5AToBCwU7AYwBCwWNAd4BDAU2ATgBDAU6Ad4BDQU3ATgBDQU6Ad4BDgU8AT0BDgU+AdEBDgXUAd4BDwU/AcsBDwXNAdEBDwXSAd4BEAU9AcwBEAXPAdEBEAXTAd4BEQU8AbMBEQW0AdABEQXTAd4BEgU9AbMBEgW0AbkBEgW6Ac8BEgXTAd4BEwU+AbMBEwW0Ab8BEwXBAc8BEwXQAd4BFAU/AUoBFAVNAbMBFAW0AcABFAXBAcgBFAXJAdEBFAXSAd4BFQVHAUoBFQVMAcMBFQXEAc4BFQXRAd4BFgVOAbwBFgW9AcgBFgXJAc8BFgXQAd4BFwVUAcwBFwXNAd4BGAVVAdEBGAXSAd4BGQVWAVcBGQVaAWoBGQVrAYMBGQWEAa8BGQWwAc0BGQXOAdABGQXRAd4BGgVYAVoBGgVdAWsBGgVsAcwBGgXNAc8BGgXRAd0BGwVZAVwBGwVeAXMBGwV0AccBGwXIAcwBGwXNAd0BHAVbAV4BHAVfAXQBHAV1Ad0BHQVcAXQBHQV1AboBHQW7AcIBHQXDAcsBHQXMAc0BHQXOAd0BHgVdAWEBHgViAXUBHgV2Ac0BHgXPAdwBHwVfAXUBHwV3AdwBIAVgAWMBIAVkAXUBIAV3AdsBIQVhAWQBIQVlAXYBIQV3AakBIQWqAdoBIgVjAXQBIgV1AXYBIgV3AdkBIwVkAZ0BIwWfAaMBIwWkAasBIwWsAdgBJAVlAasBJAWsAdcBJQVnAdcBJgVoAckBJgXKAdYBJwVpAbgBJwW5AdUBKAVwAZEBKAWTAb4BKAXMAdQB";var forkTip="owSAAYUBpAR/AYYBpQR+AYoBpgR9AY0BpwR8AY4BqAR8AYABqASEAZEBqQSHAZMBqgSKAZUBqwR+AX8BqwSMAZYBrASPAZgBrQSSAZsBrgSVAZ0BrwSZAZ8BsASLAYwBsASdAaEBsASlAa4BsQSCAYMBsQSFAY0BsQShAbEBsgSDAY4BsgSkAbMBswSEAY8BswSoAaoBswSrAbYBtASFAZABtASsAbgBtQSGAZEBtQSuAboBtgSHAZABtgSwAbwBtwSIAZMBtwSyAb4BuASKAZUBuAS0Ab8BuQSLAZUBuQS2AcEBugSMAZYBugS4AcMBuwSNAZYBuwSpAaoBuwS6AcQBvASPAZYBvASlAaYBvAS7AcUBvQSQAZcBvQSlAaYBvQS9AccBvgSSAZQBvgSVAZkBvgSkAaUBvgSqAasBvgS+AcgBvwSUAZsBvwSqAasBvwTAAckBwASWAZwBwASqAasBwATBAcsBwQSXAZ0BwQSqAasBwQTDAcwBwgSaAZ0BwgSpAasBwgTFAcwBwwSpAasBwwTGAc0BxATIAc4BxQTJAc4BxgTLAc4BxwTNAc4ByATMAc0B";var trailBanks="CADLAdYBCQDJAdkBCgDGAdoBCwDEAdQBCwDWAdwBDADBAdMBDADVAd0BDQC/AdMBDQDUAd4BDgC8AcABDgDBAd0BDgDeAd8BDwC6AeABEAC6AbsBEAC9AeIBEQC9AeMBEgC7Ab0BEgC+AeMBEwC8AcABEwDBAeQBFAC7AeYBFQC6AeUBFQDmAecBFgC6AegBFwC6AegBGAC6AegBGQC6AegBGgC6AeABGgDhAekBGwC6AekBHAC6AdcBHADYAdsBHADcAeYBHADnAegBHADpAeoBHQC6AdgBHQDZAdoBHQDfAeUBHQDnAeoBHQDrAewBHgC6AdYBHgDiAeYBHgDnAewBHwC7AdMBHwDnAekBHwDqAewBIAC8AdUBIADqAe4BIQC8AdEBIQDTAdQBIQDrAe4BIgC9AdABIgDRAdIBIgDrAe0BIwC+AdIBIwDrAewBJAC+AdEBJADXAdkBJQC/AdEBJQDXAdoBJgDAAdEBJgDYAd0BJwDAAdEBJwDTAdUBJwDYAd4BKADBAdUBKADZAeABKQDBAdQBKQDVAdYBKQDYAdwBKQDdAeABKgDCAdsBKgDcAeEBKwDDAc8BKwDQAdsBKwDcAd0BKwDeAeABLADEAc8BLADQAd0BLADeAd8BLQDGAc8BLQDRAd4BLgDHAc8BLgDQAdQBLgDVAd8BLwDIAdUBLwDWAd4BMADKAdMBMADWAd8BMQDLAdYBMQDXAeABMgDMAdYBMgDXAeIBMwDOAeMBNADPAdEBNADSAeMBNQDQAeABNQDhAeQBNgDRAeMBNgDkAeUBNwDTAeIBNwDjAegBOADUAesBOQDVAe8BOgDWAe8BOwDYAe4BPADZAe4BPQDaAe4BPgDdAeQBPgDlAe0BPwDhAeUBPwDmAe0BQADlAe0BQQDoAewBIQMeBR8FIgMdBSAFIwMbBSAFJAMaBR8FJAMgBSEFJQMZBSEFJgMXBSIFJwMWBSMFKAMVBSMFKQMTBSMFKgMSBRgFKgMZBR8FKgMgBSEFKwMRBR8FLAMPBR0FLQMOBRMFLQMUBRsFLgMNBREFLgMSBRoFLwMMBQ4FLwMRBRgFMAMKBQ4FMAMQBRcFMQMJBQ0FMQMPBRYFMgMIBQwFMgMNBRUFMwMHBQ8FMwMRBRQFNAMFBRIFNAMTBRQFNQMEBQYFNQMHBQ4FNQMQBRMFNgMDBQYFNgMHBQ8FNgMQBRIFNwMCBQ0FNwMOBQ8FNwMRBRIFOAMABQ0FOAMPBREFOQP/BBIFOgP+BBIFOwP9BBIFPAP7BAMFPAMGBRIFPQP8BAMFPQMIBRIFPgP7BAQFPgMHBRIFPwP4BPsEPwP8BAIFPwMIBRIFQAP2BPsEQAP/BAMFQAMGBRAFQAMRBRMFQQP1BPsEQQP8BA4FQQMPBREFQQMSBRMFQgP0BPYEQgP3BBMFQwPzBBQFRAP1BAkFRAMKBRQFRQPwBPIERQP2BAkFRQMOBRQFRgPvBPMERgP2BPoERgP7BAkFRgMOBRQFRwPvBPAERwPyBPQERwP2BPcERwP4BAgFRwMRBRUFSAPwBAgFSAMQBRUFSQPsBO0ESQPvBPYESQP3BAcFSQMSBRUFSgPqBAQFSgMFBQcFSgMSBRQFSwPpBPMESwP0BAcFTAPnBAAFTAMBBQUFTQPmBP8ETQMDBQUFTgPlBAEFTgMCBQMFTwPkBAEFTwMCBQMFUAPiBAMFUQPhBOMEUQPkBAQFUgPgBPQEUgP1BAIFUgMDBQUFUwPfBPEEUwPyBAEFVAPdBOwEVAPuBPwEVQPcBOsEVQPtBPoEVgPcBOsEVgPsBPcEVwPcBPQEWAPYBNoEWAPcBPEEWQPXBNkEWQPcBO4EWgPWBNoEWgPcBOsEWwPVBNkEWwPcBOkEXAPTBNoEXAPbBOYEXQPSBOUEXgPRBOMEXwPQBOEEYAPOBN8EYQPNBN4EYgPMBNwEYwPLBNoEZAPNBNgEZQPPBNYEZgPSBNUEngMrBS4FnwMqBS4FoAMqBS8FoQMpBTAFogMiBS8FowMgBTAFpAMhBTAFpQMgBTAFpgMZBRsFpgMfBSoFpgMrBTAFpwMVBRwFpwMeBSsFpwMsBTAFqAMWBTAFqQMHBQwFqQMUBSkFqQMqBTAFqgMDBQQFqgMFBQsFqgMMBQ0FqgMOBRMFqgMUBSoFqgMrBS4FqwMCBSQFqwMlBS8FrAP/BAgFrAMJBRsFrAMcBSYFrAMnBS8FrQP6BBYFrQMeBSUFrQMnBTAFrgP4BAYFrgMIBRIFrgMfBSgFrgMsBS0FrwP1BAMFrwMEBQUFrwMGBREFrwMfBScFsAPzBAcFsAMJBRAFsAMhBScFsQPxBPIEsQP0BAgFsQMJBRUFsQMhBSUFsgPvBAQFsgMFBQgFsgMJBQ0FsgMOBRUFswPuBAYFswMKBQwFswMQBRYFtAPtBAYFtAMJBRYFtQPvBAgFtQMLBQ0FtQMOBRYFtgPxBAUFtgMHBQ0FtgMPBREFtgMSBRYFtwPwBAQFtwMFBQsFtwMQBRcFuAPxBAsFuAMNBREFuAMSBRgFuQPyBBAFuQMRBRgFugP0BPcEugP5BBgFuwP2BPgEuwP6BAMFuwMKBRIFuwMWBRgFvAP3BPgEvAP9BP8EvAMBBQIFZAQMAw4DZQQHAw4DZgQCAwwDZgQNAw4DZwQAAw4DaAT+Ag4DaQT8Ag4DagT6Ag4DawT4Ag0DbAT0Ag0DbQTwAg0DbgTuAg0DbwTrAg0DcATqAg0DcQTpAg0DcgTnAg0DcwTmAvUCcwT2Ag0DdATlAvUCdAT2Ag0DdQTkAg0DdgTjAg0DdwTiAg0DeAThAg0DeQTgAg0DegTgAucCegTpAg0DewTgAg0DfATfAgIDfAQFAwYDfAQHAw0DfQTeAuICfQTkAugCfQTpAgEDfQQEAw0DfgTdAuECfgTjAgIDfgQEAw0DfwTdAg0DgATcAg0DgQTcAgEDgQQEAw0DggTbAgADggQCAwQDggQFAw0DgwTaAv4CgwT/AgADgwQCAw0DhATaAuoChATrAv4ChAQDAwwDhQTZAv0ChQQCAwQDhQQGAwwDhgTZAvwChgT9Av8ChgQDAwQDhgQGAwwDhwTYAvsChwT8Av0ChwT+Av8ChwQBAwQDhwQFAwsDiATYAvkCiAT6Av0CiAT+AgADiAQCAwsDiQTXAgoDigTXAgoDiwTWAv8CiwQAAwoDjATVAgADjAQCAwkDjQTUAgADjQQDAwkDjgTTAukCjgTqAusCjgTsAvoCjgT7AgEDjgQFAwgDjwTTAukCjwTrAu0CjwTuAgADjwQCAwQDkATSAtYCkATXAgEDkAQCAwYDkQTRAtYCkQTXAtkCkQTaAusCkQTsAgcDkgTQAtYCkgTXAu4CkgTxAgcDkwTPAuwCkwTxAgYDlATPAu0ClATxAgYDlQTNAtkClQTbAu0ClQTxAvkClQT6AgYDlgTMAtoClgTbAtwClgTdAuwClgTvAvAClgTxAvIClgTzAgUDlwTKAtsClwTcAuoClwTsAvIClwTzAgUDmATKAtoCmATcAusCmATsAu8CmATwAvECmATzAvkCmAT6AgQDmQTJAtkCmQTaAugCmQTqAusCmQTsAu4CmQTvAvECmQTyAvoCmQT7AgQDmgTIAugCmgTtAvACmgTxAgQDmwTHAtsCmwTcAugCmwTsAgMDnATGAtsCnATcAuYCnATpAv4CnAT/AgMDnAQBBAMEnQTFAvcCnQT4AvwCnQT/AgIDnQT+AwAEnQQCBAQEngTEAvcCngT4AgIDngT+A/8DngQBBAQEnwTDAgEDnwT9AwEEnwQCBAQEoATCAvYCoAT3AgEDoAT+AwYEoQTBAs4CoQTPAvYCoQT3AgEDoQT+AwYEogTAAs0CogTPAgADogT+AwwEogQNBBAEowS/As0CowTPAvYCowT3AgADowQABAoEowQLBAwEowQNBBYEowQYBBoEpAS+Av8CpAQBBAwEpAQOBBYEpAQXBBoEpQS9AtMCpQTUAv8CpQTtA/QDpQT1A/oDpQQBBAsEpQQNBBYEpQQXBBoEpgS9At4CpgTfAv8CpgTsAwsEpgQNBBoEpwS8AtMCpwTUAv4CpwTrA/ADpwTxA/IDpwTzA/QDpwT2AwoEpwQLBA0EpwQOBBYEpwQYBBoEqAS7AtICqATTAv4CqATqA/UDqAT2A/cDqAT4A/kDqAT7AwEEqAQDBBYEqAQYBBoEqQS6AtACqQTRAvACqQTxAv4CqQTpAxUEqQQZBBoEqgS6Au4CqgTvAvECqgTyAv0CqgTnA/kDqgT6AwwEqgQOBBUEqwS5Au0CqwTuAu8CqwTwAvYCqwT3Av0CqwTpA/sDqwT8AwEEqwQDBAoEqwQNBBEEqwQSBBQErAS4Ar0CrAS+AuYCrAToAvcCrAT4AvwCrATnA+sDrATsA/kDrAT9AwEErAQCBAUErAQGBAsErAQNBBAErAQRBBMErQS3Ar4CrQS/AtsCrQTcAuUCrQTmAvQCrQT1AvcCrQT4AvsCrQTnA/ADrQTxA/kDrQT+AwEErQQCBAkErQQKBAsErQQMBBMErgS2ArgCrgS5ArsCrgS8Ar0CrgS/AucCrgToAukCrgTqAuwCrgTuAvwCrgToA+wDrgTwA/gDrgQABAoErgQLBBIErwS2AuoCrwTwAvUCrwT2AvsCrwTyA/gDrwQBBBIEsAS1At0CsATfAuECsATiAucCsATxAvMCsAT1AvYCsAT3AvsCsAT1A/YDsAQBBAgEsAQJBBIEsQS0AtwCsQTeAuACsQThAucCsQTwAvMCsQT1AvsCsQQBBBIEsgSzAtwCsgTfAucCsgTvAvQCsgT1AvgCsgT5AvoCsgQBBAQEsgQGBBEEswSzAtwCswTfAuQCswTlAuYCswTuAvYCswT3AvoCswQABBEEtASyAtwCtATdAuMCtATlAuYCtATuAvUCtAT2AvoCtAT+AwYEtAQHBA8EtQSxAtwCtQTdAt4CtQTfAuICtQTuAvgCtQT8Aw0EtgSwAtwCtgTfAuICtgTsAvgCtgT+AwoEtwSwAtwCtwThAuYCtwTsAu4CtwTwAvkCtwQHBAgEuASwAt4CuATgAucCuATpAu4CuATwAvgCuQSwAuYCuQTpAu4CuQTxAvgCugSvAuUCugTnAu4CugTvAvcCuwSvAsMCuwTEAuYCuwTnAvYCvASvAvcCvQSvAr8CvQTAAvYCvgSvArsCvgS8AtwCvgTdAvYCvwSvAsYCvwTIAvYCwASwAsYCwATHAvUCwQSwAvICwQTzAvUCwQSRA5MDwgSwAu8CwgTwAvMCwgT0AvUCwgSQA5IDwwSvAugCwwTpAuoCwwTrAvACwwTyAvQCwwSOA5QDxASvAuECxATkAuUCxATmAuoCxATrAvACxATxAvQCxASNA5UDxQSvAuACxQTmAvQCxQSOA5QDxgSvAt8CxgTmAuoCxgTrAu8CxgTwAvECxgTyAvMCxgSJA4oDxgSPA5MDxwSuAt4CxwTmAuoCxwTsAu8CxwTwAvECxwTyAvMCxwSJA4wDxwSQA5QDyAStAtICyATTAt0CyATnAugCyATrAu0CyATuAvACyASJA4wDyQSsAq0CyQSuArMCyQS0AtMCyQTUAt0CyQTjAuYCyQTnAugCyQTrAuwCyQSJA4wDygSsAtECygTTAt0CygTiAuYCygTrAu0CygTuAu8CygTwAvICygSJA4wDywSrAtECywTSAt0CywTfAuQCywTuAu8CywTwAvECywSJA4sDzASrAtECzATSAt0CzATeAuECzATsAvECzASJA40DzQSqAt0CzQTeAuICzQTsAvECzQSJA4wDzgSqAt0CzgTfAuECzgTrAvACzwSqAtACzwTRAt4CzwTfAuECzwTpAu8C0ASoAskC0ATKAs8C0ATQAtwC0ATdAt8C0ATpAu8C0QSoAuEC0QTrAu4C0gSnAssC0gTMAuIC0gTqAu4C0wSmAs0C0wTOAuAC0wThAuIC0wTqAu0C1ASkAt8C1ATgAuQC1ATqAu0C1QSjAuMC1QToAuwC1gSjAtMC1gTUAtoC1gTcAuMC1gTnAusC1wSiAtEC1wTVAtkC1wTcAuQC1wTmAusC2AShAtEC2ATVAtoC2ATbAuEC2ATiAuoC2QSgAtEC2QTWAtkC2QTdAuoC2gSgAtAC2gTXAtoC2gTgAukC2wSgAtAC2wTWAtkC2wTeAt8C2wThAugC3ASgAs4C3ATVAtgC3ATZAtwC3ATeAt8C3AThAugC3QSgAs0C3QTVAt0C3QTeAucC3gSgAswC3gTTAtcC3gTYAucC3wSgAs0C3wTTAuYC4ASgAscC4ATIAs0C4ATSAuUC4QSgAswC4QTQAuMC4gSgAswC4gTNAs4C4gTPAtEC4gTSAt0C4gTeAuEC4wSgArYC4wS4ArkC4wS7AsUC4wTGAt0C4wTeAuAC5ASgArUC5AS5AtwC5QSgArUC5QS4AtwC5gSgArIC5gSzArcC5gS4AroC5gS7AsQC5gTFAtoC5wSgArIC5wSzAs0C5wTOAtkC6ASgArYC6AS3As4C6ATPAtcC6QSgArMC6QS0Ar4C6QTAAsEC6QTDAsYC6QTIAskC6QTKAtUC6gShArwC6gTMAtQC6wSiArQC6wS2ArkC6wTMAtIC7ASjArUC7AS3ArgC7QSkArQC7QS1ArYC7gSlArQC7gS1ArYC7wSnArYC8ASoArcC8QSpArAC";function fringeLevels(y2,rgba,nx,width2){if(nx!==381||width2!==1521||y2.length!==126111||rgba.length!==1521*1321*4)return;kioskSoil(rgba,width2);const data=atob(cover)+atob(margins)+atob(gardenEast)+atob(southIsles)+atob(forkTip)+atob(trailBanks),word=i=>data.charCodeAt(i)|data.charCodeAt(i+1)<<8;for(let i=0;i<data.length;i+=6){const row=word(i)*width2,end3=row+word(i+4);for(let j=row+word(i+2);j<end3;j++){const k2=j*4;if(!(rgba[k2]|rgba[k2+1]|rgba[k2+2]|rgba[k2+3]))rgba[k2]=255}}for(const[j,i,w,src]of slopes){const a=atob(src);for(let k2=0;k2<a.length;k2++){const h=a.charCodeAt(k2);if(!h)continue;const idx=i+k2%w+nx*(j+Math.floor(k2/w));if(!y2[idx])y2[idx]=h}}}function fringeMaterial(tile){const tag="leafCover=survey.r;";if(!tile.fragmentShader.includes(tag))throw Error("森の地表区分を確認してください");tile.fragmentShader=tile.fragmentShader.replace(tag,tag+`
      float woodlandEdge=P.x+1.1*P.z;
      if(survey.b==0.&&((woodlandEdge< -176.1&&P.z> -155.&&P.z< -109.&&P.x> -65.)||
          (woodlandEdge> -49.4&&P.z> -70.&&P.z< -45.&&P.x<48.&&P.x>20.)||
          (P.x>-14.40&&P.z>-165.50&&P.x<41.20&&P.z<-153.25)||
          (P.x>49.10&&P.z>-159.82&&P.x<70.01&&P.z<-141.61)||
          (P.x>56.05&&P.z>-139.89&&P.x<61.53&&P.z<-123.81)||
          (P.x>76.00&&P.z>-84.92&&P.x<85.80&&P.z<-77.55)||
          (P.x> -36.5&&P.x< -17.5&&P.z> -47.25&&P.z< -33.99)||
          (P.x> -28.8&&P.x< -25.3&&P.z> -47.8&&P.z<=-47.25)||
          (P.x>1.&&P.x<12.42&&P.z> -53.92&&P.z< -39.14&&P.x+P.z> -48.8)||
          (P.x> -22.16&&P.x< -15.81&&P.z> -165.63&&P.z< -159.06)||
          (P.x>56.38&&P.x<66.19&&P.z> -86.31&&P.z< -78.64&&.8*P.x+P.z> -34.21)||
          (P.x>58.81&&P.x<67.12&&P.z> -74.&&P.z< -69.4)||
          (P.x>24.1&&P.x<26.65&&P.z> -45.21&&P.z< -42.84)||
          (P.x>41.5&&P.x<51.9&&P.z> -53.9&&P.z< -43.8)||
         (P.x>62.74&&P.x<73.31&&P.z> -64.61&&P.z< -48.34)))survey.b=survey.r;`)}var clumpStems=[[71.364,-109.293,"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",747,.335,6.083,34]];clumpStems.push([74.2,-109.36,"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",740,.62,2.917,34]);function clumpTrees(trees){const q=trees[740];if(q?.[0]===74.2&&q[1]===-109.3){q[1]=clumpStems[1][1];q[2]=clumpStems[1][5];q[5]=.119;q.parkFork=true}const src=[[747,70.8,-108.9],[748,72.6,-108.9],[758,71.7,-108.1]];if(!src.every(([id2,x,z])=>trees[id2]?.[0]===x&&trees[id2][1]===z))return;const t=trees[747],r=clumpStems[0];t[0]=r[0];t[1]=r[1];t[2]=r[5];t[5]=.147;t.parkFork=true;trees[748].hallFork=trees[758].hallFork=true}function clumpLevels(y2,rgba,x02,z02,nx,step,width2,scale){if(step!==.4||scale!==10)return;const col=Math.round((70.8-x02)/step),row=Math.round((-110-z02)/step);const table=atob("ABIPEBAAAAASGCAkJigsLAkfHxkcGhofPT0zMjE2OicHIyMiJiIjMkBAPj08REQfAxkjKzMsLDo+Pz5APj5AIQIOHys0Ly8+PT0+PT8/QCABChohLjAuJiUjIyQlJCUiAAYRGyQwLyoAAAAAAAAAAA==");for(let n2=0;n2<table.length;n2++){const h=table.charCodeAt(n2);if(h)y2[col+n2%16+nx*(row+Math.floor(n2/16))]=h}const line=[1091,1092,1094,1094,1095,1096,1094,1089,1093,1093,1093,1095,1095,1093,1094,1094,1090,1090];const skirt=atob("CgI+CwJbDAJGDQI4CgOhCwPcDAOdDQOWDgMVCQRJCgSdCwTtDAS6DQRxDgQzCAUTCQWMCgXtCwXtDAW7DQW3DgVkAQYnAgYXCQZwCgbtCwbbDAaNDQauDgZ/AAcjAQe2AgecAwc+CQcfCgeFCwd6DAeJDQeSDgdLAAgwAQjtAgjtAwiFBAgqCwglDAhEDQhLAAkSAQljAgntAwntBAlyAQpGAgrtAwrjBApdAQtgAgvtAwvVBAtPAAwtAQzrAgztAwyLAA0pAQ3dAg3tAw2DBA2RBQ1oAQ4kAg5DAw7bBA7tBQ7TBg5AAg8fAw/tBA/tBQ/sBg9jAhAcAxDsBBDtBRDpBhB7IRBJIhAwAxFdBBHtBRHYBhFuIBE1IRGjIhGuIxFDAxIYBBJ0BRJgHxJFIBK1IRLtIhLtIxJ0HxNEIBPEIRPtIhPaIxNjGRQjGhRuGxR6HBRBHxRNIBTdIRTtIhTtIxSBGRV7GhXtGxXtHBWkHRUfHxUZIBV1IRXnIhXCIxVVGRaWGhbtGxbtHBagHRYYIBYWIRZYIhZDGBcWGReRGhfnGxfZHBdJGBhRGRjZGhjtGxjtHBhYGBlSGRnbGhntGxntHBlNGBoWGRp9GhqoGxp2HBoW");for(let i=0;i<skirt.length;i+=3){const x=702+skirt.charCodeAt(i),z=-1104+skirt.charCodeAt(i+1);const n2=4*(x-x02*10+width2*(z-z02*10)),f=skirt.charCodeAt(i+2);if(rgba[n2+1]||rgba[n2+3])continue;rgba[n2]=Math.max(rgba[n2],Math.round(f*.846));rgba[n2+2]=Math.max(rgba[n2+2],f)}for(let j=-1104;j<=-1072;j++)for(let i=710;i<=770;i++){const n2=4*(i-x02*10+width2*(j-z02*10));if(rgba[n2+1]||rgba[n2+3])continue;const a=(i-706)/2,b=(j+1108)/2;let d=2;for(let u2=Math.round(a)-1;u2<=Math.round(a)+1;u2++)for(let v2=Math.round(b)-1;v2<=Math.round(b)+1;v2++)if(layer(u2,v2)>1)d=Math.min(d,Math.hypot(u2-a,v2-b));const stock3=1.55-2.3*Math.hypot(i/10-71.364,j/10+109.293);const k2=i-733>>1;let lip4=0;if(k2>=0&&k2<line.length-1){const edge2=i%2?line[k2]:.5*(line[k2]+line[k2+1]);lip4=Math.max(0,Math.min(.85,(i-733)*.26,(766-i)*.26,(j+edge2+2.38)*.316,(-1072-j)*.22))}const f=Math.min(1,Math.max(0,1.83-d,stock3,lip4));rgba[n2]=Math.max(rgba[n2],Math.round(212*f));rgba[n2+2]=Math.max(rgba[n2+2],Math.round(237*f))}}var plants=atob("AAAAAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAAAAAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAAAAAABAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEAAAAAAAABAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQAAAAAAAAEBAQEBAQEBAQEBAQEAAAEBAQEBAQEBAQEBAQAAAAAAAQEBAAAAAQEBAQEBAQAAAAABAQEBAQEBAQABAQAAAAAAAQEBeAAAAQEBAQEBAAAAAAABAQBLAAEBAAAAAQAAAAAAAHh1eAABAAABAQEBSgAAAAABAUxMTAABAAAAAAAAAAAAeHJseAAAAAAAAQEBAEpNTABOTE9OTUsAAAABAAAAAAAAAHZ4eHhGeHgAAQEAAE5NUFJPTlRWUE0AAFMAAAAAAAAAAAB4b2tpeHgAAQEBAExPT1RRUVJVU1EAAAAAAAAAAAAAAAAAAHZIR0kAAQEBAE9OUE9RAFMAUlJPAAAAAQAAAAAAeHgAAABGSwAAAAEBAFBTU1NSUVNWAFZSAQAAAAAAAAAAeHh4AAABAAAAAQAAAFVZXFdWVwAAUlhZUABRAAAAAAAAAAAAAAAAAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");var layer=(i,j)=>i>=0&&i<33&&j>=0&&j<19?plants.charCodeAt(i+j*33):0;function clumpBed(cells,key){const bounds=[[1378,574,1,-1],[1353,946,1,676],[1218,1177,1,576],[348,1587,1,-1],[1254,377,2,-1],[1459,572,2,-1],[1327,626,2,-1],[1278,1148,2,576],[1449,1148,2,576],[1346,1243,2,576],[322,1444,2,276],[394,1637,2,276],[417,1559,2,276],[1775,1517,2,-1],[1967,1582,1,-1],[2761,2189,1,-1],[2869,2142,2,-1]];for(const i of[8,9]){const t=cells.get(key(i,-14));if(!t?.interior||t.shadowOnly||t.local||t.guide||t.school)continue;const orig={...t};t.monaco=(make,ground2,low2)=>{const rows4=make(orig,ground2),out=[];for(let n2=0;n2<rows4.length;n2+=9){const x=rows4[n2],z=rows4[n2+2];if(layer(Math.round((x-70.6)*5),Math.round((z+110.8)*5)))continue;let h=rows4[n2+4];if(x>70.3&&x<72.88&&z>-110.63&&z<-108.8&&rows4[n2+8]){const a=(x-70)*1e3,b=(z+111)*1e3;for(const[u2,v2,kind,top]of bounds){if(kind!==rows4[n2+8]||Math.abs(a-u2)>.62||Math.abs(b-v2)>.62)continue;h=top<0?-1:Math.min(h,Math.max(.04,top*.001-rows4[n2+1]));break}if(h<0)continue}for(let j=0;j<9;j++)out.push(rows4[n2+j]);out[out.length-5]=h}if(!low2)for(let n2=0;n2<plants.length;n2++){const h=plants.charCodeAt(n2),a=n2%33;if(h<2||i!==(a<7?8:9))continue;const u2=70.6+a/5,v2=-110.8+Math.floor(n2/33)/5;const t2=Math.abs(8.17*u2+12.14*v2)%6.2831853;const x=u2+.037*Math.sin(t2),z=v2+.037*Math.cos(t2),y2=ground2(x,z);const span=Math.min(.256+.044*Math.sin(1.4*t2),Math.hypot(x-71.364,z+109.293)-.197,Math.hypot(x-74.2,z+109.36)-.168);if(span<.075)continue;out.push(x,y2-.009,z,span,Math.max(.11,.01*h-y2)+.009,t2,1+.098*Math.cos(t2),.98+.087*Math.sin(t2),0)}return new Float32Array(out)}}}var lower=atob("PwB+APwB+P/w/+P/3/+//3////7//H/4//D/4H8A");var canopy=atob("AAAAALgfAOD/AQD/PwD8/wPg/x8A//8A+P8HwP8/gP//Af7/H/D//8D//wf//3/8///n//8//v//4f//D///f/D//8P//x/////4///H//8//P/8wf/jB/AHAIAfAAAAAAA=");function clumpBlocked(x,z){if(x<70.5||x>77||z<-110.94||z>-107.1)return false;if(x>=73.05&&x<75.75&&z>=-110.94&&z<-108.04){const n2=Math.floor((x-73.05)*10)+27*Math.floor((z+110.94)*10);if(canopy.charCodeAt(n2>>3)&1<<(n2&7))return true}if(x>=71.75&&x<73.45&&z>=-109.75&&z<-108.35){const i=Math.floor((x-71.75)*10)+17*Math.floor((z+109.75)*10);if(lower.charCodeAt(i>>3)&1<<(i&7))return true}if((x-71.364)**2+(z+109.293)**2<.566**2)return true;const a=(x-70.6)*5,b=(z+110.8)*5;for(let i=Math.round(a)-1;i<=Math.round(a)+1;i++)for(let j=Math.round(b)-1;j<=Math.round(b)+1;j++){if(layer(i,j)>1&&(i-a)**2+(j-b)**2<2.24)return true}return false}function clumpSeed(cells,key){const raw=atob("CNsBAAjcAQAI3QEACN4BAAgBAgEIAgIBCAMCAQgEAgAIBQIACAYCAAgHAgAIKAICCCkCCQgqAg4IKwIJCCwCAggtAgAILgIACC8CAAhPAgEIUAIOCFECOAhSAlkIUwI4CFQCDghVAgEIVgIACFcCAAh3AgMIeAIjCHkCjgh6AuMIewKOCHwCIwh9AgMIfgIACH8CAAifAgMIoAIjCKECjgiiAuMIowKOCKQCIwilAgMIpgIBCKcCAQjHAgEIyAIOCMkCOAjKAlkIywI4CMwCDgjNAgQIzgILCM8CCwjwAgII8QIJCPICDgjzAgkI9AIECPUCHQj2AkwI9wJMCBkDAQgaAwEIGwMBCBwDCwgdA0wIHgPICB8DyAhDAwEIRAMLCEUDTAhGA8gIRwPICGwDBAhtAx0IbgNMCG8DTAiUAwEIlQMECJYDCwiXAwsIvgMBCL8DAQkJAgEJCgIFCQsCCAkMAgUJDQIBCTACAQkxAggJMgIrCTMCSgk0AisJNQIICTYCAQlYAgIJWQIZCVoCgAlbAt4JXAKACV0CGQleAgIJgAICCYECGQmCAoAJgwLeCYQCgAmFAhkJhgICCagCBAmpAggJqgIrCasCSgmsAisJrQIICa4CAQnQAh0J0QIECdICBQnTAggJ1AIFCdUCAQn4AkwJ+QILCfoCAQkgA0wJIQMLCSIDAQlIAx0JSQMECXADBAlxAwEJmwEBCcEBAgnCAQgJwwEMCcQBCAnFAQIJ6AEBCekBDAnqATUJ6wFWCewBNQntAQwJ7gEBCRACAwkRAiAJEgKLCRMC4gkUAosJFQIgCRYCAwk4AgMJOQIgCToCiwk7AuIJPAKLCT0CIAk+AgMJYAIBCWECDAliAjUJYwJWCWQCNQllAgwJZgIBCYkCAgmKAggJiwIMCYwCCAmNAgIJswIB");for(let i=0;i<raw.length;i+=4){const t=cells.get(key(raw.charCodeAt(i),-14));if(!t?.interior||t.shadowOnly)continue;t.vergePlacement??=t.contact.slice();t.vergePlacement[raw.charCodeAt(i+1)+256*raw.charCodeAt(i+2)]=raw.charCodeAt(i+3)}}var lip2=[[70.8,-106.98],[71,-106.62],[71.4,-106.38],[71.8,-106.21],[72,-106.01],[72.6,-105.7],[73,-105.38],[73.4,-105.29],[74,-105.16],[74.6,-105.15],[75,-105.1],[75.8,-104.91],[76.2,-104.76],[77,-104.55],[77.4,-104.32],[77.8,-104.04],[78,-103.64],[78.2,-103.7],[78.4,-104.1],[78.6,-104.27]];function depth(x,z){if(x<70.8||x>=78.6)return-1;let i=1;while(lip2[i][0]<x)i++;const[a,b]=lip2[i-1],[c6,d]=lip2[i];return Math.min(b+(d-b)*(x-a)/(c6-a)-z,-.79*(x-77.8)-.61*(z+102.84)-.13,x-70.8,78.78-.52*Math.min(2,Math.max(0,-z-105.1))-x,z+108.4)}var grass=atob("bGxsZ2VaJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbGxsa2tlUgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbGxsbGxhS1UBAF9REwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGxsbGJaQ19aMhcAEB5MVVFAMkxPAAAAAAAAAAAAAAAAAAAAAAAAAABsSFVXRUxSVD0BGkVgXV1bVlZITjkQWgAAAAAAAAAAAAAAAAAAAAAAAAApMzpUYVpSTFJVV2NkX15SSlBJQSgRDwAAAAAAAAAAAAAAAAAAAAAAHTxeZmZeWlhZXmFfXFhXVVBMWDEQDxUXFQAAAAAAAAAAAAAAAAAAAABDYGVkY2hqbmpubGloZWZiYVUYGxw6P2VOAAAAAAAAAAAAAAAAAAAAVWRlZ2tpbHB2dXNzc3BwXllWU1xba2cqAQAAADEAAAAAAAAAAAAAADRTXmVaXVdiXmZobGlrYWFdXWldX10BAQEAAFhYAAAAAAAAAAAAAAAAAAAAAQEBKFpcYWVkYWBicnBuYFtVUwEASABmAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASVVdbZ2tqZV1bV1UBbGVhAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaWF9bVltdXFgBAU1LAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVJUWVlSUEtDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABOUlJTT0M6AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUdSTTsBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABLRAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBPgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");function cell(i,j){return i>=0&&i<39&&j>=0&&j<19?grass.charCodeAt(i+j*39):0}function rampLevels(y2,rgba,x02,z02,nx,step,width2,scale){if(step!==.4||scale!==10)return;const col=Math.round((70.8-x02)/step),row=Math.round((-108.4-z02)/step);const table=atob("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECAwQFBQUGBQUFBQUFBQYBAAAAAAMOFR0lJygoKSsrKignKR0DAAAAAAMQGig1Oj0+QUNCPjs6OyoEAAAAAAEIFCAxOTxAQUJBPTs6OjUPAAAAAAAABA4hLDI1ODw6Nzg2NDAdAQAAAAAAAAEJFhsfIyotLCwvLykiCgAAAAAAAAAAAQIDBAkPExgeIyAdFAEAAAAAAAAAAAAAAAAAAQQJDRIUFggAAAAAAAAAAAAAAAAAAAAAAAIIDwYAAAAAAAAAAAAAAAAAAAAAAAAABAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");for(let n2=0;n2<table.length;n2++){const h=table.charCodeAt(n2);if(h)y2[col+n2%21+nx*(row+Math.floor(n2/21))]=h}for(let j=-1083;j<=-1036;j++)for(let i=709;i<=786;i++){const x=i/10,z=j/10,d=depth(x,z);if(d<=0)continue;const n2=4*(i-x02*10+width2*(j-z02*10));if(rgba[n2+1]||rgba[n2+3])continue;let s6=0,w=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const v4=cell(Math.round((i-710)/2)+a,Math.round((j+1072)/2)+b);if(!v4)continue;const f=(2-Math.abs(a))*(2-Math.abs(b));s6+=f*Math.min(1,(v4-1)/39);w+=f}const fade=Math.min(1,d*7.6,(z+108.4)*1.1),v2=w?s6/w:x<77.2?.72:0;rgba[n2]=Math.max(rgba[n2],Math.round(fade*(93+144*v2)));rgba[n2+2]=Math.max(rgba[n2+2],Math.round(fade*250))}}function rampBlocked(x,z){if(x<70.74||x>78.89||z<-107.53||z>-103.49)return false;const i=Math.round((x-71)*5),j=Math.round((z+107.2)*5);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){if(cell(a,b)<16)continue;if((x-71-a*.2)**2+(z+107.2-b*.2)**2<.295**2)return true}return false}function rampBed(cells,key){const byTile=new Map;for(let n2=0;n2<grass.length;n2++){const h=grass.charCodeAt(n2);if(!h)continue;const u2=355+n2%39,v2=-536+Math.floor(n2/39),t=cells.get(key(Math.floor(u2/40),Math.floor(v2/40)));if(!t?.interior||t.local||t.guide||t.school||t.shadowOnly)continue;if(!byTile.has(t))byTile.set(t,[]);if(h>1)byTile.get(t).push(u2/5,v2/5,(h-1)*.01)}for(const[t,add]of byTile){const orig={...t};t.monaco=(make,ground2,low2)=>{const rows4=make(orig,ground2),out=[];for(let k2=0;k2<rows4.length;k2+=9){const i=Math.round((rows4[k2]-71)*5),j=Math.round((rows4[k2+2]+107.2)*5);if(cell(i,j))continue;for(let a=0;a<9;a++)out.push(rows4[k2+a])}if(!low2)for(let k2=0;k2<add.length;k2+=3){const u2=add[k2],v2=add[k2+1],h=add[k2+2];const phase=Math.sin(u2*4.983+v2*6.54)*Math.sin(u2*5.132-v2*3.39);const arc=Math.abs(9.32*u2+16.12*v2+3.43*phase);for(let c6=0;c6<(h>.57?2:1);c6++){const t2=(arc+2.39996*c6)%6.2831853;const d=c6?.066:.044*phase,x=u2+d*Math.cos(t2),a=v2+d*Math.sin(t2);const inset2=Math.max(0,.247+.034*phase-depth(x,a));const z=a-inset2;const w=Math.min(.198+.205*h+inset2*.58,.247+depth(x,z)*.43,-.79*(x-77.8)-.61*(z+102.84)-.062);if(w<.08)continue;const y2=ground2(x,z);const stem=Math.max(.107,h+ground2(u2,v2)-y2);out.push(x,y2-.009,z,w,stem*(1.028+.12*Math.sin(t2)+.107*phase)+.009,t2,.91+.138*phase,1.046+.051*Math.sin(t2),0)}}return new Float32Array(out)}}}var N=40;var tau=Math.PI*2;function mergeSoils(raw,cells,key){const view=new DataView(raw);if(view.getUint32(0)!==1397705009||(raw.byteLength-8)%3204||(raw.byteLength-8)/3204!==view.getUint32(4,true))throw Error("植え床の補完データが不正です");for(let p=8;p<raw.byteLength;p+=3204){const a=view.getInt16(p,true),b=view.getInt16(p+2,true),id2=key(a,b);const soil2=new Uint8Array(raw,p+4,1600),grass2=new Uint8Array(raw,p+1604,1600);let t=cells.get(id2);if(!t){t={x:a*8,z:b*8,data:new Uint8Array(6400),contact:new Uint8Array(1600)};cells.set(id2,t)}const d=t.data;for(let i=0;i<1600;i++){const v2=soil2[i];if(!v2)continue;if(v2===255){(t.repave??=[]).push(i);continue}if(!d[4*i]){d[4*i]=grass2[i]?168:4;d[4*i+1]=0;d[4*i+3]=20}d[4*i+2]=v2-1}t.grass=grass2}}function repaveBeds(cells){for(const t of cells.values())if(t.repave){const inner2=t.interior??=new Uint8Array(N*N);for(const i of t.repave)inner2[i]=2;t.repave=null}}var lush=(t,k2)=>t.grass?.[k2]&&t.interior?.[k2]!==2?Math.max(t.data[4*k2],240):t.data[4*k2];function covered(cells,key,t,i,j){let a=t.x/8,b=t.z/8;if(i<0){i+=N;a--}else if(i>=N){i-=N;a++}if(j<0){j+=N;b--}else if(j>=N){j-=N;b++}const q=a===t.x/8&&b===t.z/8?t:cells.get(key(a,b));return!!q&&!q.shadowOnly&&q.data[4*(i+j*N)]>0&&q.interior?.[i+j*N]!==2}function bedGrass(t,rows4,cells,key,ground2,blocked){const grass2=t.grass;if(!grass2)return rows4;let s6=Math.imul(t.x,73856093)^Math.imul(t.z,83492791)^51407;const rand=()=>(s6=Math.imul(1664525,s6)+1013904223>>>0)/4294967296;const out=[];for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){const u2=rand(),v2=rand(),q=rand(),w=rand(),e=rand(),f=rand();const a=Math.min(N-1,i+Math.floor(2*u2)),b=Math.min(N-1,j+Math.floor(2*v2)),k2=a+b*N,g=grass2[k2];if(!g||!t.data[4*k2]||t.interior?.[k2]===2||t.contact[k2]>176)continue;const kind=g>>5,top=(g&31)*.05;if(top<.05)continue;let clear=3;for(let r=1;r<3&&clear===3;r++)for(let h=0;h<8;h++){const dx=Math.round(r*Math.cos(h*tau/8)),dz=Math.round(r*Math.sin(h*tau/8));if(!covered(cells,key,t,a+dx,b+dz)){clear=r;break}}if(clear===1){let near2=0;for(let h=0;h<9;h++)if(h!==4&&covered(cells,key,t,a+h%3-1,b+Math.floor(h/3)-1))near2++;if(near2<6)continue}const x=t.x+a*.2+(q-.5)*.19,z=t.z+b*.2+(w-.5)*.19;if(g===42&&t.x*5+a===352&&t.z*5+b===-262&&1.85*(x-69.83)+2.41*(z+51.97)<0)continue;if(blocked(x,z))continue;const y2=ground2(x,z)-.009;if(kind===2){out.push(x,y2,z,Math.min(.12+.2*clear*.5,.21)*(.86+.28*e),top*(.62+.5*f)+.009,tau*u2,.93+.22*e,.88+.2*v2,0)}else if(kind===1){const r=Math.min(.21+.2*clear*.5,.25+.3*top)*(.86+.3*e);out.push(x,y2,z,r,top*(.78+.34*f)+.009,tau*u2,.71+.27*e,.9+.2*v2,1)}else{const r=Math.min(.1+.2*clear*.62,.17+.42*top,.34)*(.84+.32*e);const h=Math.min(top*(.74+.42*f),.05+2.15*r);out.push(x,y2,z,r,h+.009,tau*u2,.83+.31*e,.91+.27*v2,0)}}if(!out.length)return rows4;const keep=[];const special=t.local||t.guide||t.monaco||t.school||t.bankLimit;for(let k2=0;k2<rows4.length;k2+=9){const a=Math.round((rows4[k2]-t.x)*5),b=Math.round((rows4[k2+2]-t.z)*5);const g=a>=0&&b>=0&&a<N&&b<N?grass2[a+b*N]:0;if(!special&&g&&rows4[k2+4]<(g&31)*.026)continue;for(let n2=0;n2<9;n2++)keep.push(rows4[k2+n2])}const all=new Float32Array(keep.length+out.length);all.set(keep);all.set(out,keep.length);return all}function wellGrass(cells,key,ground2,treeWells){const edge2=.97*Math.cos(Math.PI/32);for(const[n2,[x,z,,radius]]of treeWells.entries()){if(radius!=null)continue;for(let k2=0;k2<40;k2++){const g=(n2*37+k2*61)%101/101,e=(n2*53+k2*29)%89/89;const r=.86*Math.sqrt((k2+.5)/40),a=k2*2.399963+n2*.7;const u2=x+r*Math.cos(a),v2=z+r*Math.sin(a);const t=cells.get(key(Math.floor(u2/8),Math.floor(v2/8)));if(!t)continue;t.shadowOnly=false;const w=Math.min(.19+.1*g,edge2-r);(t.bank??=[]).push(u2,ground2(u2,v2)+.01,v2,w,(.24+.22*e)*(r>.7?.8:1),(a+g*3)%tau,.78+.3*g,.93+.24*e,0)}}}import*as T4 from"./lib/three.module.min.js";var id=(i,j)=>i+512*j;function shores(raw,plan,landscape){const view=new DataView(raw);if(view.getUint32(0)!==1397248562)throw Error("水際標本の形式が違います");const cells=new Map,roots=[];const blocks=view.getUint32(4,true),count=view.getUint32(8,true);const trunk=[view.getFloat32(12,true),view.getFloat32(16,true)];let off=20;for(let k2=0;k2<blocks;k2++){const x=view.getUint16(off,true),z=view.getUint16(off+2,true);const n2=view.getUint8(off+4),group=view.getUint8(off+5);if(n2!==4&&n2!==8||cells.has(id(x,z))||x>=380||z>=330)throw Error("水際の重複または範囲外");cells.set(id(x,z),{n:n2,group,start:off+6});off+=6+5*(n2+1)**2}for(let k2=0;k2<count;k2++,off+=9){const x=view.getInt16(off,true)*.01,z=view.getInt16(off+2,true)*.01;roots.push([x,z,view.getUint8(off+4)*.01,view.getUint8(off+5)*.01,view.getUint8(off+6)*Math.PI/128,view.getUint8(off+7)*.005,view.getUint8(off+8)*.005])}const pools=new Set,before=plan.pools.map(p=>p[1].slice());while(off+10<=raw.byteLength){const pool=view.getUint8(off),index=view.getUint8(off+1);plan.pools[pool][1][index]=[view.getFloat32(off+2,true),view.getFloat32(off+6,true)];pools.add(pool);off+=10}function crossings(poly,z,out){out.length=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if(a[1]>z!==b[1]>z)out.push(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))}out.sort((a,b)=>a-b)}const changed=new Map,hit=[],old=[];for(const j of pools){const poly=plan.pools[j][1];const v2=poly.map(p=>p[1]);for(let t=Math.floor(Math.min(...v2)*10);t<=Math.ceil(Math.max(...v2)*10);t++){const z=t*.1;crossings(poly,z,hit);if(!hit.length)continue;let cursor=0,ready=false;for(let n2=0;n2<hit.length;n2+=2)for(let s6=Math.ceil(hit[n2]*10);s6<hit[n2+1]*10;s6++){const k2=4*(s6+660+1521*(1660+t))+3;if(landscape[k2]&7)continue;if(!ready){crossings(before[j],z,old);ready=true}while(cursor<old.length&&old[cursor]<=s6*.1)cursor++;if((old.length-cursor)%2===0){landscape[k2]|=j+1;landscape[k2-3]=0;changed.set(s6+t*4096,[s6,t])}}}}if(changed.has(432-921*4096)){const ix=plan.lights.findIndex(([x,z])=>x===43.173&&z===-92.121);if(ix!==-1){plan.lights.splice(ix,1);const lamps2=plan.lights.map(([a,b,c6,d])=>[Math.round((a+.32*c6)*10),Math.round((b+.32*d)*10)]);const close=lamps2.filter(([x,z])=>x>352-75&&x<505+75&&z>-999-75&&z<-846+75);for(let j=-999;j<=-846;j++)for(let i=352;i<=505;i++){let d=Infinity;for(const[x,z]of close)d=Math.min(d,(i-x)**2+(j-z)**2);const k2=4*(i+660+(1660+j)*1521)+3;landscape[k2]=landscape[k2]&7|8*Math.round(31/(1+d*.0109))}}}if(off!==raw.byteLength)throw Error("水際標本の長さが違います");function sample(x,z,channel=0){const u2=(x+66)*2.5,v2=(z+166)*2.5;const i=Math.floor(u2),j=Math.floor(v2),cell3=cells.get(id(i,j));if(!cell3||i<0||i>=380||j<0||j>=330)return 0;const{n:n2,start:start4}=cell3,w=(u2-i)*n2,t=(v2-j)*n2;const a=Math.floor(w),b=Math.floor(t),s6=w-a,r=t-b;const p=start4+5*(a+(n2+1)*b),step=5*(n2+1);function value(k2){return channel?view.getUint8(k2+channel)/255:view.getInt16(k2,true)*.001}if(s6+r<=1)return value(p)*(1-s6-r)+value(p+5)*s6+value(p+step)*r;return value(p+5+step)*(s6+r-1)+value(p+step)*(1-s6)+value(p+5)*(1-r)}function grid2(i,j,sx,sz,step){let extra=0,total=0;for(let v2=0;v2<sz;v2++)for(let u2=0;u2<sx;u2++){const cell3=cells.get(id(i+u2,j+v2));if(cell3)extra+=(cell3.n+1)**2;total+=cell3?cell3.n**2:1}const vertices=(sx+1)*(sz+1)+extra;const geo=extra?new T4.BufferGeometry:new T4.PlaneGeometry(sx*step,sz*step,sx,sz);geo.userData.fine=extra>0;if(extra){geo.setAttribute("position",new T4.BufferAttribute(new Float32Array(vertices*3),3));geo.setAttribute("uv",new T4.BufferAttribute(new Float32Array(vertices*2),2));const Index=vertices>65535?Uint32Array:Uint16Array;geo.setIndex(new T4.BufferAttribute(new Index(total*6),1))}geo.setAttribute("bankInk",new T4.BufferAttribute(new Uint8Array(vertices*3),3,true));return geo}function detail(geo,i,j,sx,sz){if(!geo.userData.fine)return;const fine=geo.attributes.position,pos=fine.array,uv=geo.attributes.uv.array;const ink=geo.attributes.bankInk.array,indices=geo.index.array;let cursor=(sx+1)*(sz+1),index=0;function quad2(k2,row){indices[index++]=k2;indices[index++]=k2+row;indices[index++]=k2+1;indices[index++]=k2+row;indices[index++]=k2+row+1;indices[index++]=k2+1}for(let v2=0;v2<sz;v2++)for(let u2=0;u2<sx;u2++){const cell3=cells.get(id(i+u2,j+v2)),k2=u2+(sx+1)*v2;if(!cell3){quad2(k2,sx+1);continue}const{n:n2,start:start4}=cell3;const A=fine.getY(k2),B=fine.getY(k2+1),C3=fine.getY(k2+sx+1),D2=fine.getY(k2+sx+2);for(let b=0;b<=n2;b++)for(let a=0;a<=n2;a++,cursor++){const s6=a/n2,t=b/n2,p=start4+5*(a+(n2+1)*b);const x=(i+u2+s6)*.4,z=(j+v2+t)*.4;pos[3*cursor]=x-66;pos[3*cursor+1]=(s6+t<=1?A+(B-A)*s6+(C3-A)*t:D2+(B-D2)*(1-t)+(C3-D2)*(1-s6))+view.getInt16(p,true)*.001;pos[3*cursor+2]=z-166;uv[2*cursor]=(x*10+.5)/1521;uv[2*cursor+1]=(z*10+.5)/1321;for(let c6=0;c6<3;c6++)ink[3*cursor+c6]=view.getUint8(p+2+c6);if(a<n2&&b<n2)quad2(cursor,n2+1)}}if(cursor*3!==pos.length||index!==indices.length)throw Error("岸の面数が不一致です");buildVenueNormals(geo)}function adjust(trees){const row=trees.find(([x,z])=>x===11.592&&z===-28.711);if(!row||row.length<6)return;for(let i=0;i<2;i++){row[i+3]+=row[i]-trunk[i];row[i]=trunk[i]}}function undergrowth(field3,ground2,specimens){const existing=new Map;for(const[u2,v2]of changed.values()){for(let i=Math.floor((u2-6)/80);i<=Math.floor((u2+6)/80);i++)for(let j=Math.floor((v2-6)/80);j<=Math.floor((v2+6)/80);j++){const tile=field3.cells.get(i+4096*j);if(tile)tile.bankLimit=limit3}}function limit3(rows4){let cursor=0;for(let i=0;i<rows4.length;i+=9){const x=rows4[i]*10,z=rows4[i+2]*10;let d=rows4[i+3]*10;for(let j=Math.floor(z-d-1);j<=Math.ceil(z+d+1);j++)for(let k2=Math.floor(x-d-1);k2<=Math.ceil(x+d+1);k2++){if(!changed.has(k2+j*4096))continue;d=Math.min(d,Math.hypot(x-k2,z-j)-.76)}if(d<.26)continue;if(d<rows4[i+3]*10){rows4[i+3]=.1*d;rows4[i+4]=Math.min(rows4[i+4],.34*d)}for(let k2=0;k2<9;k2++)rows4[cursor++]=rows4[i+k2]}rows4.length=cursor;return rows4}function sparse(x,z){for(let j=Math.floor((z-.19)/8);j<=Math.floor((z+.19)/8);j++)for(let i=Math.floor((x-.19)/8);i<=Math.floor((x+.19)/8);i++){const k2=i+j*4096,t=field3.cells.get(k2);if(!t||t.shadowOnly)continue;if(!existing.has(k2))existing.set(k2,specimens(t,ground2));const rows4=existing.get(k2);for(let n2=0;n2<rows4.length;n2+=9)if((rows4[n2]-x)**2+(rows4[n2+2]-z)**2<.19**2)return false}return true}for(const[x,z,w,h,angle2,tone,hue]of roots){if(!sparse(x,z))continue;const i=Math.floor(x/8),j=Math.floor(z/8),k2=i+4096*j;let t=field3.cells.get(k2);if(!t){t={x:i*8,z:j*8,data:new Uint8Array(6400),contact:new Uint8Array(1600)};field3.cells.set(k2,t)}if(t.shadowOnly)t.shadowOnly=false;t.interior??=new Uint8Array(1600);t.bank??=[];t.bank.push(x,ground2(x,z)-.009,z,w,h+.009,angle2,tone,hue,0)}}function measured(x,z){if(Math.abs(Math.hypot(x-10.61,z+103.85)-9.46)<.65)return true;if(sample(x,z,4)>.48)return true;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){if(a*a+b*b<=10&&sample(x+a*.4,z+b*.4,2)>.24)return true}return false}return{sample,grid:grid2,detail,adjust,undergrowth,measured}}function finishShore(mat){const anchor="float lambert=sat(dot(n,sun));";if(!mat.fragmentShader.includes(anchor))throw Error("地表照明の挿入位置が不一致です");const edge2="      vec3 lining=mix(terrazzo,loam,smoothstep(.03,.71,leafCover));";const head="  vec3 base=tint*col;";if(!mat.fragmentShader.includes(edge2)||!mat.fragmentShader.includes(head))throw Error("森の外縁の挿入位置が不一致です");mat.fragmentShader=mat.fragmentShader.replace(head,head+" float westWalk=0.,westEnd=10.,westOuter=10.;").replace(edge2,`
      if(P.x<10.&&P.z< -86.&&P.x> -28.&&P.z> -139.){
        // 横筋の暗部中心は10cm集計で北9本、西11本。路面を横切る線を両端の見切りとする。
        westEnd=max(.98756*(P.x-4.26875-.159233*(P.z+134.1)),.90276*(P.z+92.64503+.476462*(P.x+19.5)));
        float arc=length(P.xz-vec2(2.81538,-106.64112))-27.38370;
        if(P.x> -4.&&P.z< -126.)arc=-P.z-134.122-.203*P.x+.0094*P.x*P.x;
        if(westEnd<4.6&&arc<2.45&&arc> -3.6){
          float side=max(arc,-arc-2.06);
          float aa=max(.0005,.5*fwidth(side));
          westOuter=arc;
          westWalk=1.-smoothstep(-aa,aa,side);
          // 見切りより先の細道と内岸で、外縁の距離を既存の林床と園路の区分値へ連続に戻す。
          float endJoin=smoothstep(1.26,4.6,westEnd);
          float lipJoin=smoothstep(.84,1.48,side);
          float bed=smoothstep(-1.95,-.84,arc);
          float dry=max(smoothstep(-3.3,-1.62,westEnd),bed);
          float join=max(max(endJoin,lipJoin),1.-dry);
          if(join<1.){
            float contour=mix(side,leafCover-.37,join);
            float landAA=mix(aa,.34,join);
            leafCover=clamp(.37+.34*contour/landAA,0.,1.);
            float strip=mix(-side,footpath-.5,join);
            footpath=clamp(.5+.5*strip/mix(aa,.5,join),0.,1.);
          }
        }
      }
`+edge2);mat.vertexShader="attribute vec3 bankInk; varying vec3 shoreData;\n"+mat.vertexShader.replace("void main(){","void main(){shoreData=bankInk;");mat.fragmentShader="varying vec3 shoreData;\n"+mat.fragmentShader.replace(anchor,`
    bool onWest=P.x<5.&&P.z< -91.&&(P.z< -116.||P.x< -15.);
    if(max(shoreData.r,shoreData.b)>.003||(westWalk>0.&&westEnd<.35)){
      vec2 uv=P.xz+vec2(.39,.53)*P.y;
      vec3 grit=texture2D(grain,uv*1.729).rgb;
      vec3 fleck=texture2D(grain,uv*5.442).rgb;
      float wetline=abs(P.y-(length(P.xz-vec2(10.61,-103.85))<13.?1.057:P.z< -75.?.796:.012));
      float damp=1.-smoothstep(.003,.083,wetline);
      float contrast=.56+.4*grit.g+.29*fleck.r;
      float facet=.91+.09*smoothstep(.02,.76,n.y);
      float groove=1.-smoothstep(.04,.41,shoreData.g);
      contrast*=1.-.18*groove*shoreData.r;
      contrast*=mix(1.,facet,shoreData.r);
      vec3 stoneFace=mix(vec3(.148,.136,.118),vec3(.725,.68,.632),shoreData.g)*contrast;
      vec3 wash=mix(vec3(.44,.42,.40),vec3(.725,.685,.646),shoreData.g)*contrast;
      float washArea=shoreData.b;
      // 385-1・4。西水盤のうち、岸の実測で浅い水から園路まで続く粒状面だけ。
      if(onWest&&shoreData.r<.04&&(westWalk>0.||shoreData.b>.003)){
        float span=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float chips=noise2(P.xz*58.4)*(1.-smoothstep(.014,.056,span));
        chips+=.66*noise2(P.xz*117.2)*(1.-smoothstep(.006,.026,span));
        float tone=mix(.69,shoreData.g,smoothstep(.02,.72,shoreData.b));
        wash=vec3(1.024,1.,1.091)*(.446+.215*tone)*contrast*(1.+.585*chips);
        if(westOuter<2.){
          float aa=max(.0005,.5*fwidth(westEnd));
          float pavingLimit=1.-smoothstep(-aa,aa,westEnd);
          washArea=max(westWalk,shoreData.b*(1.-smoothstep(-.6,-.25,westOuter)))*pavingLimit;
          float joint=clamp((min(westEnd+aa,.026)-max(westEnd-aa,-.026))/(aa*2.),0.,1.);
          wash*=1.-.34*joint;
          base*=1.-westWalk*.34*joint;
        }
        // 385-4の手前を斜めに横切る濃い筋。植込みにも水面にも延長しない。
        float s=P.x+18.572;
        float d=P.z+122.202+.091*min(s,0.)-1.2553*clamp(s,0.,.116)-.5570*max(s-.116,0.);
        float band=.022+.005*grit.g;
        float aa=max(.0005,.5*fwidth(d)),aaX=max(.0005,.5*fwidth(s));
        float dark=max(0.,min(d+aa,band)-max(d-aa,-band))/(2.*aa);
        dark*=smoothstep(-.274-aaX,-.274+aaX,s)*(1.-smoothstep(1.484-aaX,1.484+aaX,s));
        wash*=1.-.29*dark;
      }
      base=mix(base,wash*(1.-.27*damp),washArea);
      base=mix(base,stoneFace*(1.-.23*damp),shoreData.r);
      occ*=1.-shoreData.r*(.068+.134*damp);
      gloss=mix(gloss,.094+.146*damp,max(shoreData.b,shoreData.r));
      n=normalize(n+vec3(grit.r-.45,0.,grit.b-.45)*(.21*shoreData.r+.09*shoreData.b));
    }
  `+anchor)}function bankCover(g,field3,cover2){const pos=g.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i)*5,z=pos.getZ(i)*5;const u2=Math.floor(x),v2=Math.floor(z);let a=0,b=0,c6=0,d=0;for(let s6=0;s6<=1;s6++)for(let t=0;t<=1;t++){const U2=u2+s6,V3=v2+t;const cell3=field3.cells.get(Math.floor(U2/40)+4096*Math.floor(V3/40));if(!cell3)continue;const k2=U2-cell3.x*5+40*(V3-cell3.z*5);const w=(1-Math.abs(U2-x))*(1-Math.abs(V3-z));c6+=cell3.contact[k2]*w;if(!cell3.data[4*k2]||cell3.interior?.[k2]===2)continue;a+=lush(cell3,k2)*w;if(!cell3.grass?.[k2])b+=Math.min(255,cell3.data[4*k2+1]*2)*w;d+=w}cover2[4*i]=Math.round(a);cover2[4*i+1]=Math.round(b);cover2[4*i+2]=Math.round(c6);cover2[4*i+3]=Math.round(255*d)}}import*as T5 from"./lib/three.module.min.js";var U=[-8,-3.5,-2.7,-2,-1,0,.5,1.2,1.35,1.5,2,2.6,3,3.5,4,4.81,5.5,6.5,7.5,8.5];var D=[87.7,89,90.25,91.5,93,93.5,93.75,94.05,95,97,99,100.249,101.53,102,103,104,105,106,107,108,110,112];var H=[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,65,71,69,68,73,69,63,64,63,58,53,49,48,46,34,30,18,10,0],[0,177,186,182,216,208,195,171,158,156,148,124,110,90,81,52,46,30,19,0],[0,205,199,212,216,228,213,201,183,180,170,163,152,128,92,57,49,36,21,0],[0,266,253,256,259,268,254,233,224,224,224,198,176,124,85,52,50,36,23,0],[0,287,284,288,315,286,273,260,260,257,247,219,187,138,107,57,48,34,18,0],[0,290,295,301,311,293,284,293,336,327,298,259,235,181,141,69,52,36,17,0],[0,296,301,306,315,297,288,297,360,351,320,271,231,191,143,66,53,37,18,0],[0,309,311,314,320,302,293,300,358,346,306,256,217,174,133,62,47,29,16,0],[0,352,350,348,347,330,321,323,361,350,312,263,231,183,134,60,43,29,20,0],[0,392,386,380,370,354,346,344,364,353,317,267,229,188,138,64,51,29,20,0],[0,401,392,383,369,354,346,341,343,334,305,260,223,176,130,54,40,30,16,0],[0,429,417,404,385,370,363,354,354,344,311,261,226,177,129,57,39,35,23,0],[0,425,411,399,384,369,357,346,337,329,303,258,222,179,131,63,45,36,21,0],[0,404,389,377,359,343,330,319,311,303,277,235,206,165,124,68,46,34,21,0],[0,375,360,343,322,305,297,282,271,264,240,205,181,146,115,58,46,29,18,0],[0,351,335,319,292,273,266,248,242,236,216,187,164,136,104,54,41,31,20,0],[0,327,309,289,263,239,227,208,204,200,186,162,143,122,99,56,41,30,19,0],[0,244,228,213,194,173,165,148,143,140,131,115,100,81,67,42,27,17,16,0],[0,172,158,148,132,116,110,100,97,95,86,72,62,52,43,30,20,14,9,0],[0,83,78,72,63,55,50,45,44,43,42,35,31,27,23,17,13,9,7,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]];var c3=.83082827;var s3=.55652887;var n=c3*c3+s3*s3;var N2=U.length;var world=(u2,d)=>[-579.94689-c3*u2-s3*d,-680.955632-s3*u2+c3*d];function galleryHeight(x,z){if(x<-650||x>-621||z<-614||z>-582)return;const a=x+579.94689,b=z+680.955632;const u2=(-a*c3-b*s3)/n,d=(-a*s3+b*c3)/n;if(u2<=U[0]||u2>=U[N2-1]||d<=D[0]||d>=D[D.length-1])return;let i=0,j=0;while(u2>U[i+1])i++;while(d>D[j+1])j++;const p=(u2-U[i])/(U[i+1]-U[i]),q=(d-D[j])/(D[j+1]-D[j]);const r=H[j],t=H[j+1];return .001*(p+q<=1?r[i]*(1-p-q)+r[i+1]*p+t[i]*q:t[i+1]*(p+q-1)+t[i]*(1-p)+r[i+1]*(1-q))}function galleryGround(scene,light,shape2){const xyz=[],index=[];for(let j=0;j<D.length;j++)for(let i=0;i<N2;i++){const[x,z]=world(U[i],D[j]),k2=i+j*N2;xyz.push(x,H[j][i]*.001,z);if(i+1<N2&&j+1<D.length)index.push(k2,k2+1,k2+N2,k2+N2+1,k2+N2,k2+1)}const outer=[0,N2-1,N2*D.length-1,N2*(D.length-1)];shape2.holes.push(new T5.Path(outer.map(k2=>new T5.Vector2(xyz[k2*3],-xyz[k2*3+2]))));const geometry2=new T5.BufferGeometry;geometry2.setAttribute("position",new T5.Float32BufferAttribute(xyz,3));geometry2.setIndex(index);buildVenueNormals(geometry2);const mesh=new T5.Mesh(geometry2,light.material(1));mesh.name="風の広場・案内板の前と右の開口";scene.add(mesh)}import*as T6 from"./lib/three.module.min.js";var bank="DhAQEBAPDw4ODg4ODhAQEBAPDw4ODg4ODRAQEBAQEBAPDw4ODRAQEA8PDg4ODg4NDRAQEA8ODg4NDQ0NDRAQEA8PDg4NDQ0NDRAQEBAPDw4NDQ0NDRAQEBAPDg4NDQ0NDRAQEBAPDg4NDQ0NDRAQEBAPDg4NDQ0NDRAQEA8PDg4NDQ0NDBAQEA8PDg4NDQ0MDBAQEA8ODg4MDAwMDBAQDw4ODQwMDAwMDBAQDw8ODQ0NDQwMDBAQEA8PDg0NDAwMDBAQEA8PDg0MDAwMCxAQEA8ODg0MDAwLCxAQEA8ODg0MDAsLCxAQDw8ODg0MDAsLCxAQDw8ODg0MDAsLCxAQEA8ODg0MCwsLChAQEA8ODg0MCwsKChAQEA8PDg0MCwsKChAQEA8PDg0MCwsKChAQEA8ODg0MCwoKChAQEA8ODQ0MCwoKChAQEA8ODQ0LCwoKCRAQEA8ODQwLCwoJCRAQEA8ODQwLCgoJCRAQEA8ODQwLCgoJCRAQEA8ODQwLCgoJCRAQEA8ODQwLCwsJCRAQEA8ODQ0MCwsJCBAQEA8ODQ0MCwsICBAQEA8ODQ0MCwsICBAQEA8ODQwLCwoICBAQEA8ODQwLCwoICBAQEA8ODQwLCwoICBAQEA8ODQwLCwoICBAQEA8ODQwLCgoICBAQEA8ODQwLCgoICBAQEA8ODQwLCgoIBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgoHBxAQDw8ODQwLCgkHBxAQDw8ODQwLCgkHBxAQDw8ODQwLCgkHBxAQDw8ODQwLCgkHBhAQDw8ODQwLCgkGBhAQDw8ODQwLCgkGBhAQDw8ODQwLCgkGBhAQDw8ODQwKCgkGBhAQEA8ODQsKCgkGBhAQEA8ODQsKCgkG";var stock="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";var tau2=2*Math.PI;var C=Math.cos;var S=Math.sin;var zones=[[364.94,376.8],[379.24,422.04]];var localZ=(x,z)=>z+.00467*(x-380);var globalZ=(x,v2)=>v2-.00467*(x-380);var stems=[[368.97,28.63,2.7,.04,-.06],[373.28,28.95,2.7,-.02,0],[409.26,29.14,2.1,-.08,.09],[420.69,28.58,2.1,0,-.04],[408.47,29.19,1.95,-.05,-.05],[394.22,29.07,1.95,.02,-.01],[395.03,29.09,2.1,.03,.18],[382.21,28.89,1.5,.1,-.03],[418.14,28.98,1.5,-.04,.07],[415.86,28.75,1.5,.09,-.14],[396.64,28.78,1.35,-.2,.17]];var az=[28.78,29.27,29.55,29.81,30.04,30.26,30.49,30.73,30.92,31.1,31.3];var limit2=(x,a,b)=>Math.max(a,Math.min(b,x));var mix=(a,b,t)=>a+(b-a)*t;function source(s6){const raw=atob(s6);const get=i=>raw.charCodeAt(i);get.size=raw.length;return get}function field2(base){const T19=source(bank);function row(i,k2){return T19((i<379?i-365:i-366)*12+k2)}function heightAt(x,v2){const a=x<378?365:379,b=x<378?377:422;const t=limit2(x,a,b),u2=Math.min(Math.floor(t),b-1);function sample(k2){const interp=i=>.6*row(i,k2)+.2*(row(Math.max(i-1,a),k2)+row(Math.min(i+1,b),k2));return mix(interp(u2),interp(u2+1),t-u2)}let j=1;while(j<az.length-1&&v2>az[j])j++;const f=limit2((v2-az[j-1])/(az[j]-az[j-1]),0,1);const floor=sample(0);const smooth2=k2=>k2===11?floor:k2<=2?sample(k2):.5*sample(k2)+.25*(sample(k2-1)+sample(k2===10?0:k2+1));const layer2=mix(smooth2(j),smooth2(j+1),f);const fraction=limit2((v2-29.34)/(31.3-29.34),0,1);const line=mix(16,floor,fraction);const descent=mix(layer2,line,.52*limit2((v2-29.3)/1.52,0,1));return base(x)+.15*Math.max(0,descent-floor)+.006+.014*limit2((31.3-v2)/.31,0,1)}return heightAt}function womenSouthBed(x,z){if(x<364.94||x>422.04||x>376.8&&x<379.24||clearance(x,z)<0)return false;const v2=localZ(x,z);return v2>=27.82&&v2<31.15}function seed(first){let i=first;return()=>((i=Math.imul(i,1664525)+1013904223|0)>>>0)/4294967296}function section(){const pos=[],colors=[],idx=[];function v2(x,y2,z,c6,s6=1){pos.push(x,y2,z);for(let j=16;j>=0;j-=8)colors.push(limit2(Math.round((c6>>j&255)*s6),0,255));return pos.length/3-1}function quad2(a,b,c6,d){idx.push(a,b,c6,a,c6,d)}function geo(){const g=new T6.BufferGeometry;g.setAttribute("position",new T6.Float32BufferAttribute(pos,3));g.setAttribute("color",new T6.Uint8BufferAttribute(colors,3,true));g.setIndex(idx);return g}return{v:v2,quad:quad2,geo,idx}}function finishAt(x,z){const turn2=limit2((x-364.96-.79*limit2((z-30.14)/.86,0,1))/.88,0,1);const green=limit2((z-29.31+.048*S(2.8*x))/.51,0,1)*Math.max(1-turn2,limit2((x-380.41)/1.72,0,1));const gravel2=limit2((z-30.01+.127*S(x*1.76))/.48,0,1)*turn2*limit2((381.66-x)/.98,0,1);return[green,gravel2]}var southOfPool=(x,z)=>z-30.318+.047/17.921*(x-367.088);var eastOfBed=(x,z)=>x-366.333;var eastOfTurn=(x,z)=>(x-366.333-.758/1.016*(z-29.3))*.801;function clearance(x,z){if(x>378)return x-379.24;return Math.min(376.8-x,Math.max(southOfPool(x,z),Math.min(eastOfBed(x,z),eastOfTurn(x,z))))}function cutBeds(g,base){const p=g.attributes.position.array,col=g.attributes.color.array,idx=g.index.array;const P=Array.from(p),C3=Array.from(col),J2=[];function height(fn,i){return fn(P[i*3],P[3*i+2])}function trim(row,fn,s6=1){const result=[];for(let i=0;i<row.length;i++){const a=row[i],b=row[(i+1)%row.length],x=height(fn,a)*s6,y2=height(fn,b)*s6;if(x>=0)result.push(a);if(x*y2>=0)continue;const t=x/(x-y2),j=P.length/3;for(let k2=0;k2<3;k2++){P.push(mix(P[3*a+k2],P[3*b+k2],t));C3.push(Math.round(mix(C3[3*a+k2],C3[3*b+k2],t)))}result.push(j)}return result}function emit(row){for(let j=2;j<row.length;j++)J2.push(row[0],row[j-1],row[j]);for(let i=0;i<row.length;i++){const a=row[i],b=row[(i+1)%row.length];if(P[3*a+1]<=base(P[3*a])||P[3*b+1]<=base(P[3*b])||Math.abs(height(clearance,a))>2e-5||Math.abs(height(clearance,b))>2e-5)continue;if(Math.hypot(P[3*a]-P[3*b],P[3*a+2]-P[3*b+2])<1e-4)continue;const q=P.length/3;for(const j of[a,b]){P.push(P[j*3],base(P[j*3])-.014,P[j*3+2]);C3.push(53,43,31)}J2.push(a,b,q,q,b,q+1)}}for(let i=0;i<idx.length;i+=3){const a=idx[i],b=idx[i+1],c6=idx[i+2];if(Math.min(p[a*3],p[b*3],p[c6*3])>=367.11){J2.push(a,b,c6);continue}const face2=[a,b,c6];emit(trim(face2,southOfPool));emit(trim(trim(trim(face2,southOfPool,-1),eastOfBed),eastOfTurn))}const ids=new Int32Array(P.length/3),out=[],rgb2=[];const map=j=>{if(!ids[j]){for(let k2=0;k2<3;k2++){out.push(P[3*j+k2]);rgb2.push(C3[3*j+k2])}ids[j]=out.length/3}return ids[j]-1};const indices=J2.map(map);g.setAttribute("position",new T6.Float32BufferAttribute(out,3));g.setAttribute("color",new T6.Uint8BufferAttribute(rgb2,3,true));g.setIndex(indices);g.computeBoundingSphere();return g}var poolX=[350.5,351,352,353,354,355,356,357,358,359,360,361,362,363,364,364.94];var turfLevel=[2,19,42,60,49,27,19,38,36,78,52,33,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,15,15,15,15,15,15,49,49,49,49,49,44,83,83,82,83,104,0,117,117,182,89,11,0,150,150,150,21,0,0,182,182,176,33,32,32,214,214,177,65,64,63,246,246,234,96,95,57,278,278,277,130,127,67,301,301,299,156,150,83];var poolZ=(x,j)=>j?globalZ(x,az[j+4]):30.31803-.047/17.921*(x-367.088);var turf2;function poolPoint(i,j,base){const x=poolX[i],z=poolZ(x,j);if(i===15){turf2??=field2(()=>0);return base(x)+turf2(x,localZ(x,z))}return base(x)+.006+(j===6?0:.001*turfLevel[i*6+j])}function womenPoolLevel(x,z,base){if(x<350.5||x>=364.94||z<poolZ(x,0)||z>poolZ(x,6))return;const i=limit2(Math.floor(x)-350,0,14),a=poolX[i],b=poolX[i+1],u2=(x-a)/(b-a);let j=1;while(j<6&&z>poolZ(x,j))j++;const t=poolZ(a,j-1),s6=poolZ(b,j-1),p=poolZ(a,j),q=poolZ(b,j);const dz=z-mix(t,s6,u2);const y2=poolPoint(i,j-1,base),Y=poolPoint(i+1,j,base);return dz<=(q-s6)*u2?mix(y2,poolPoint(i+1,j-1,base),u2)+(Y-poolPoint(i+1,j-1,base))*dz/(q-s6):mix(poolPoint(i,j,base),Y,u2)+(y2-poolPoint(i,j,base))*(mix(p,q,u2)-z)/(p-t)}function waterEdge(v2,quad2,base){let prior;for(let i=0;i<poolX.length;i++){const x=poolX[i],edge2=[];for(let j=0;j<=6;j++){const z=poolZ(x,j),h=poolPoint(i,j,base);edge2.push(v2(x,h,z,j===0?3683102:3755555,.98+.069*S(i*31+j*2.2)));if(i&&j)quad2(prior[j-1],edge2[j-1],edge2[j],prior[j])}edge2.push(v2(x,base(x)-.051,poolZ(x,6),4206625),v2(x,base(x)-.051,poolZ(x,0),4206625));if(i){quad2(prior[6],edge2[6],edge2[7],prior[7]);quad2(prior[8],edge2[8],edge2[0],prior[0])}prior=edge2}}function womenBedOverlap(cells,key){const green=atob("SQ0PSg0SShoaSw4SSxcXSxkaTA4TTBYbTQ4bTg0bTwwcUAwcUQwcUgsdUwsdVAseVQseVgseVwsfWAsfWQsgWgsgWwsgXAsgXQwgXg4gXw4gYB4f");for(const u2 of[42,43]){const t=cells.get(key(u2,3));if(!t?.interior||t.monaco||t.local||t.guide||t.school||t.shadowOnly)continue;const original=t.data.slice(),lawn=new Uint8Array(1600);for(let k2=0;k2<green.length;k2+=3){const v2=60+green.charCodeAt(k2)-t.z*5;const first=1690+green.charCodeAt(k2+1)-t.x*5,last=1690+green.charCodeAt(k2+2)-t.x*5;for(let i=Math.max(0,first);i<=Math.min(39,last);i++){const j=i+40*v2;if(t.interior[j]===2)continue;lawn[j]=1;t.data[4*j]=255;t.data[4*j+1]=0}}t.monaco=(sample,ground2,low2)=>{const rows4=sample({...t,data:original,monaco:null},ground2);for(let i=0;i<rows4.length;i+=9){const x=rows4[i],z=rows4[i+2],u3=Math.round((x-t.x)*5),v2=Math.round((z-t.z)*5);if(u3<0||u3>=40||v2<0||v2>=40||!lawn[u3+40*v2])continue;rows4[i+3]=Math.min(rows4[i+3],.075);rows4[i+4]=Math.min(rows4[i+4],.039);rows4[i+8]=low2?2:0}return rows4}}for(let u2=43;u2<=52;u2++){const t=cells.get(key(u2,3));if(!t||t.shadowOnly)continue;if(u2===45||u2===48){for(let i=0;i<1600;i++){if(!t.data[4*i+2])continue;const x=t.x+i%40/5,z=t.z+Math.floor(i/40)/5;if(x>=365.4&&x<=366.8&&z>=30.4&&z<=30.8||x>=384.8&&x<=385.2&&z>=30&&z<=30.2)t.data[4*i+2]=0}}const existing=t.bankLimit;t.bankLimit=rows4=>{if(existing)rows4=existing(rows4);let n2=0;for(let j=0;j<rows4.length;j+=9){const x=rows4[j],z=rows4[j+2];if(x>=349.167&&x<=367.088&&z<=30.316-.047/17.921*(x-367.088)&&z>=21.337+(x-358.118)*8.979/8.97&&z>=21.337-(x-358.118)*9.026/8.951)continue;if(womenSouthBed(x,z)||x>=364.94&&x<=422.04&&(x<=376.8||x>=379.24)&&localZ(x,z)>=31.15&&localZ(x,z)<31.3)continue;if(n2!==j)for(let k2=0;k2<9;k2++)rows4[n2+k2]=rows4[j+k2];n2+=9}return n2===rows4.length?rows4:rows4.slice(0,n2)}}}function slope2(y2,base){const{v:v2,quad:quad2,geo}=section(),rand=seed(54252);const parts2=[[27.82,-1,27.82,.026,11309943],[27.82,.026,27.89,.026,13943464],[27.89,.026,27.89,0,8874315],[27.89,0,28.15,0,9732712],[28.15,0,28.78,0,6048049],[28.78,0,29.27,0,4273961]];for(const[start4,end3]of zones){const segments=Math.ceil(((start4<377?377.03:end3)-start4)/.22);for(const[kind,[z1,d1,z2,d2,c6]]of[...parts2,...az.slice(1,-1).map((z,i)=>[z,0,az[i+2],0,0])].entries()){let l2,r2;for(let i=0;i<=segments;i++){let point3=function(z,d){const[grass2,gravel2]=finishAt(x,z);const q=c6||69-9*grass2+42*gravel2<<16|52+29*grass2+47*gravel2<<8|32+2*grass2+55*gravel2;const tint=(.92+.155*rand())*(kind>=3&&kind<7?.75+.08*S(x*3)+.05*C(x*9):1);return v2(x,d<0?base(x)-.05:y2(x,z)+d,globalZ(x,z),q,tint)};const x=mix(start4,end3,i/segments);const a=point3(z1,d1),b=point3(z2,d2);if(i)quad2(l2,a,b,r2);if((!i||i===segments)&&z2>z1){const c7=v2(x,base(x)-.05,globalZ(x,z2),4404004),d=v2(x,base(x)-.05,globalZ(x,z1),4404004);quad2(a,b,c7,d)}l2=a;r2=b}}const side3=start4<377?-1:1,wall2=side3<0?end3:start4;let prev;for(const z of[27.82,28.15,...az]){const x=wall2-side3*.004,t=x+side3*.107,k2=globalZ(x,z),h=y2(wall2,z)+.074;const p=[v2(x,base(x)-.052,k2,6641994),v2(x,h,k2,11972257),v2(t,h,globalZ(t,z),13025457),v2(t,h-.17,globalZ(t,z),9734004)];if(prev)for(let j=0;j<3;j++)quad2(prev[j],p[j],p[j+1],prev[j+1]);if(z===27.82||z===31.3)quad2(...p);prev=p}let l,r;for(let i=0;i<=segments;i++){const x=mix(start4,end3,i/segments),z=globalZ(x,31.3);const a=v2(x,y2(x,31.3),z,7493687),b=v2(x,base(x)-.05,z,4665634);if(i)quad2(l,a,b,r);l=a;r=b}}waterEdge(v2,quad2,base);return cutBeds(geo(),base)}function sprig(near2){const{v:v2,quad:quad2,geo}=section(),rand=seed(716);function branch(a,b,r,s6){let i;for(const[p,w]of[[a,r],[b,s6]])for(let j=0;j<3;j++){const n2=v2(p[0]+C(j*tau2/3)*w,p[1],p[2]+S(j*tau2/3)*w,6308646,.64+.2*j);if(p===a&&!j)i=n2}for(let j=0;j<3;j++)quad2(i+j,i+(j+1)%3,i+(j+1)%3+3,i+j+3)}function leaf2(p,angle2,wide3,height,tone,shade2){const u2=C(angle2),w=S(angle2);const a=v2(...p,tone,.54*shade2);const e=p[0]+wide3*u2*.48,k2=p[2]+wide3*w*.48;const y2=p[1]+height*.61+wide3*.063;const b=v2(e-w*wide3*.208,y2,k2+u2*wide3*.208,tone,shade2);const c6=v2(p[0]+wide3*u2,p[1]+height,p[2]+wide3*w,tone,shade2*1.2);const d=v2(e+w*wide3*.201,y2-wide3*.074,k2-u2*wide3*.201,tone,shade2*.89);quad2(a,b,c6,d)}const root=[0,-.014,0],stem=[.03,.47,-.019],point3=[-.053,.925,.021];branch(root,stem,.019,.012);branch(stem,point3,.012,.004);for(let j=0;j<11;j++){const a=j*2.39996+rand()*.43,f=.11+.87*j/11;const s6=f<.47?root:stem,t=f<.47?stem:point3;const p=s6.map((val,i)=>mix(val,t[i],(f-s6[1])/(t[1]-s6[1])));const length=(.57-.29*f)*(.64+.48*rand()),e=[p[0]+length*C(a),f+.113+rand()*.09,p[2]+length*S(a)];const tone=[4875560,5466156,4743206,7107632][j%4];const visible=near2||j%2===0;if(visible)branch(p,e,.008,.002);for(let k2=0;k2<11;k2++){const q=p.map((val,i)=>mix(val,e[i],.13+.86*(k2/10)));const angle2=a+(k2%2?1:-1)*(.18+rand()*1.52);const w=.155+.147*rand(),h=-.046+.14*rand(),shade2=(.63+.43*f)*(.74+.44*rand());if(visible&&(near2?k2%4!==1:k2%3===0))leaf2(q,angle2,near2?w*1.13:w*1.5,h,tone,shade2)}}return geo()}function meadow(){const{v:v2,idx,geo}=section(),rand=seed(850);for(let i=0;i<12;i++){const a=tau2*rand(),u2=C(a),d=S(a),x=.64*rand()*u2,z=.64*rand()*d;const h=.5+.58*rand(),c6=[6454834,5202726,8095039][i%3];const p=v2(x,-.22,z,c6,.57),q=v2(x-.056*d+.04*u2,.19,z+.056*u2+.04*d,c6,.85);idx.push(p,q,v2(x+.2*u2,h,z+.2*d,c6,1.21))}return geo()}function chips(){const{v:v2,idx,geo}=section(),rand=seed(602);for(let i=0;i<10;i++){const x=rand()-.5,z=rand()-.5,h=.48+rand()*.21,a=tau2*rand(),l=.08+rand()*.093;const hue=[11377025,12102298,10850679,13087895][i%4],tint=.74+rand()*.38;const p=v2(x+l*.48*C(a),h,z+l*.48*S(a),hue,tint);for(let j=1;j<3;j++)v2(x+l*.54*C(a+j*tau2/3),h*(j===1?.9:.83),z+l*.46*S(a+j*tau2/3),hue,tint*(j===1?.92:.96));const f=.19*rand();for(let j=0;j<3;j++)v2(x+l*1.23*C(a+f+j*tau2/3),-.52,z+l*1.1*S(a+f+j*tau2/3),9206109,.74+.31*rand());idx.push(p,p+2,p+1);for(let j=0;j<3;j++){const q=p+j,r=p+(j+1)%3;idx.push(q,r,r+3,q,r+3,q+3)}}return geo()}function sunlight(scene,light){const mat=light.material(5,null,[1,1,1],true);const meshes=[];function add(m,name,level2=0){m.name="ウーマンズ・"+name;m.userData.lod=level2;meshes.push(m);scene.add(m);return m}function instances(name,shape2,rows4,far=null,level2=0){if(!rows4.length)return;const obj=new T6.Object3D,ink=new T6.Color;const m=add(new T6.InstancedMesh(shape2,mat,rows4.length),name,level2);for(let i=0;i<rows4.length;i++){const[x,y2,z,w,h,a,r,g,b,t=w,tilt=0]=rows4[i];obj.position.set(x,y2,z);obj.rotation.set(tilt,a,0,"XYZ");obj.scale.set(w,h,t);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);m.setColorAt(i,ink.setRGB(r,g,b))}m.computeBoundingSphere();if(far){m.userData.near=shape2;m.userData.far=far}return m}function update(p){const d=Math.hypot(Math.max(Math.abs(p.x-393.5)-28.6,0),p.z-29.55,p.y-1);for(const m of meshes){const vc=m.userData.lod||134;const box=m.userData.run;const local2=box?Math.hypot(Math.max(0,p.x-box[1],box[0]-p.x),p.z-29.55,p.y-1):d;m.visible=local2<vc;if(m.userData.far)m.geometry=local2<(m.geometry===m.userData.near?16:14)?m.userData.near:m.userData.far}}return{mat,add,instances,update}}function womenGarden(scene,light,{base=()=>0}={}){let update;function start4(){const y2=field2(base);const{mat,add,instances,update:update2}=sunlight(scene,light);const bankMat=light.material(5,null,[1,1,1],true);if(bankMat.fragmentShader)bankMat.fragmentShader=bankMat.fragmentShader.replace("vec3 base=tint*col;",`vec3 base=tint*col;
    vec2 bedPoint=P.xz+P.yy*vec2(.19,-.45);
    vec3 fibers=texture2D(grass,bedPoint*.448).rgb;
    vec3 soilNoise=texture2D(grain,bedPoint*1.35).rgb;
    float greenBed=smoothstep(.005,.047,base.g-base.r);
    float shadeF=clamp((fibers.g-.36)*4.8,-.45,.32);
    vec3 slant=vec3(.78,.87,.95)+vec3(.32,.42,.21)*shadeF;
    float roughStone=smoothstep(.20,.343,base.b)*(1.-smoothstep(.43,.51,base.b))*(1.-greenBed)*smoothstep(.70,.96,abs(n.y))*(1.-smoothstep(4.,13.,dist));
    if(roughStone>.001){
      vec2 uvStone=bedPoint*.163+.012*soilNoise.rb;
      vec3 lumps=texture2D(grain,uvStone).rgb;
      vec3 bits=texture2D(grain,mat2(.19,-.31,.31,.19)*bedPoint).rgb;
      float dry=clamp((lumps.r-.49)*2.45+(bits.r-.48)*1.08,-.39,.38);
      base*=1.+dry*roughStone;
    }
    base*=mix(vec3(.97,.99,.98),slant,greenBed);
    base*=clamp(.88+shadeF*.48+.37*(soilNoise.g-.5),.49,1.31);
  `);add(new T6.Mesh(slope2(y2,base),bankMat),"南面の植樹帯");const code=source(stock),bushes=[],grass2=[],stone2=[],rand=seed(539358);for(const[x,v2,h,u2,t]of stems){const z=globalZ(x,v2),w=.336+.141*h;bushes.push([x,y2(x,v2)-.014,z,w,h,Math.atan2(t,-u2),.86,.98,.92,w*.83])}for(let i=0;i<code.size;i+=5){const x=364+(code(i)*256+code(i+1))*.01,v2=27.95+code(i+2)/80;const h=code(i+3)/80,green=(code(i+4)-127)/128;const w=Math.min(limit2(.182+h*.37,.24,.68),Math.max(.08,Math.abs(x-378.12)-1.2),Math.max(.055,v2-27.78));if(Math.abs(x-378.12)<1.22)continue;if(bushes.some((q,j)=>Math.hypot(x-q[0],globalZ(x,v2)-q[2])<(j<stems.length?.345:Math.min(.51,.315+h*.102))))continue;bushes.push([x,y2(x,v2)-.014,globalZ(x,v2),w,h,tau2*rand(),.9+.23*rand()-.17*green,.96+.26*rand()+.43*green,.93+.26*rand()])}for(const[start5,end3]of[[364.94,377.03],[379.24,422.04]]){for(let x=start5+.15;x<=end3-.1;x+=.24){stone2.push([x,y2(x,28)-.003,globalZ(x,28.02),.24,.015+.01*rand(),0,.94,1,1.12,.185]);if(x<382){for(let k2=0;k2<5;k2++){const z=30.19+k2*.231+.036*rand();const incline=Math.atan((y2(x,z-.09)-y2(x,z+.09))/.18);if(finishAt(x,z)[1]>.27)stone2.push([x,y2(x,z)-.0062,globalZ(x,z),.215,.021+rand()*.016,0,.86,.86,.92,.19,incline])}continue}for(let i=0;i<7;i++){const u2=x+(rand()-.5)*.19,v2=29.67+.21*i+.13*rand();const incline=Math.atan((y2(u2,v2-.105)-y2(u2,v2+.105))/.21);grass2.push([u2,y2(u2,v2)-.004,globalZ(u2,v2),.153,.019+rand()*.029,rand()*tau2,.94,1,.91,.135,incline])}}}const dense=sprig(true),spare=sprig(false);for(const[a,b]of[[364,382],[382,402],[402,423]]){const within2=[];for(const q of bushes){if(q[0]<a||q[0]>=b)continue;const room=clearance(q[0],q[2]);if(room<.064)continue;if(q[0]<377&&room<q[3]*.76){const f=Math.min(1,room/.76/q[3]);q[3]*=f;if(q[9]!==void 0)q[9]*=f}within2.push(q)}const m=instances("南面の低木",dense,within2,spare);if(m)m.userData.run=[a,b]}instances("南面の芝",meadow(),grass2,null,29);instances("見切りの砂利",chips(),stone2.filter(q=>clearance(q[0],q[2])>.139),null,20);return update2}return p=>{if(!update&&p.x>280&&p.x<508&&Math.abs(p.z-30)<100&&p.y<88)update=start4();if(update)update(p)}}import*as T7 from"./lib/three.module.min.js";var beds=[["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PwBAAEEAQgBDADgARAA4ADcARAA4AEMARQBGADcAOQBHAEUAQwA3AEYASABFAEcASQBKAEgARgBCAEkARwBIAEoASwBCAEcAQABMAEsASgBBAEAATQA7AEwASgBOAEEATQBMADsAOgBBAE4ATwBQADoAPAA/AE8ATgA6AFAAUQA/AE4AUgBTAFEAUAA/AFIAPQBRAFMAVABVAD4APQBWAFQAUwA+AFUAVwBUAFYAWABWAFcAVQBVAFgAVgBZAFoAWwBcAF0AXgBfAGAAYQBiAGMAZABlAFsAWgBZAFsAZgBbAGUAZwBoAFkAZgBpAGcAZQBZAGgAagBnAGkAawBsAGoAaABkAGsAaQBqAGwAbQBkAGkAYgBuAG0AbABjAGIAbwBdAG4AbABfAGMAbwBuAF0AXABjAF8AYQBwAFwAXgBgAF8AcQBcAHAAcgBzAGAAcQB0AHIAcABgAHMAdQByAHQAdgB3AHUAcwB4AHYAdAB1AHcAeQB2AHgAegB4AHkAdwB3AHoAeAB7AHwAfQB+AH8AgACBAIIAgwCBAIQAgACFAIYAhwCIAIkAigCLAIwAjQCOAIMAggCPAIEAgwCDAI4AkACEAIEAjwCRAJAAjgCAAIQAfgCQAJEAkgB/AH4AkwCNAJIAkQCUAJMAfgCNAJEAiwCUAH4AlQCWAIwAiwB9AJQAlQCIAIwAlgCUAH0AfACMAIgAigB8AHsAlwCYAIkAiACZAJcAewCaAIkAmACXAJkAmwCJAJoAhwCFAJsAmQCHAJoAhQCGAIUAmQCcAJkAewCEAI8AnQB9AJ4AnwCGAKAAhwCKAKEAogCNAKIAowCSAKQApQCDAJ0AjwCdAIMAkACEAJ0ApgB7AJ8AnAChAIoApwCdAJAApQCoAIQApgClAJAAkgCEAKgAfgCkAJIAowCVAH4AqACjAJIAjQCVAKgAqQCiAI0AjACeAJUAqQCiAIwAigCVAJ4AfQCJAKcAigCfAHsAfQCHAKcAiQCZAJwAhgCnAIcAoACqAIYAnACgAIYAqgCrAJwAnwCmAJ0ArACpAK0ArgCqAK8AoAChALAAsQCjALEAsgCkALMAtAClAKwAnQCmAKwAtQCeAK4AqwCwAKEAtgCsAKUAtAC3AKYAtQC0AKUApACmALcAqACzAKQAsgCpAKgAtwCyAKQAowCtAKkAtwCxAKMAogCpAK4AngCxAKIAoQCfAJ4AqwCnALYAoQCcAKsAqgCgALYApwC4AKoAqwC2AKAArwCvAKoAuAC5AKsArgCtALcAtQC1AKwAugCuALsAuQC4ALwArwCwAL0AvgCyAL8AwACzAMEAwgC0ALoArADDAK4ArQC1ALoAxACvALwAvQC6ALQAwgDDALUAxADCALQAswC1AMMArQDBALMAwACuAMMAuwDAALMAsgCrALkAuACxAL8AsgDFALgAuQCwAL8AsQC8ALgAxQC/ALAAvgC9ALYArwC9ALAAtgC9ALwAxgC7AMcAyADFAMkAxgDGALwAxQDIALkAuwDKAMMAxAC6AMIAwQDEAL0AxgDJAMUAyAC6AMEAwADEAMYAygC5AMgAxQC6AMAAvwDHALsAygC+ALoAvwDDAMoAuwC6AL4AxAC9AMQAvgDJAMgAxwDHAMoAxgDGAMkAxwALAAAAywDLAMwACwAAAAEAzQDNAMsAAAABAAMAzgDOAM0AAQADAAUAzwDPAM4AAwAFAAYA0ADQAM8ABQAGABAA0QDRANAABgAQABQA0gDSANEAEAAUABgA0wDTANIAFAAYABoA1ADUANMAGAAaACAA1QDVANQAGgAgACIA1gDWANUAIAAiACQA1wDXANYAIgAkAAgA2ADYANcAJAAIAAkA2QDZANgACAAJACEA2gDaANkACQAhAB0A2wDbANoAIQAdABcA3ADcANsAHQAXABMA3QDdANwAFwATABEA3gDeAN0AEwARAA0A3wDfAN4AEQANAAsAzADMAN8ADQA=",[[-16.729,-16.293],[-30.81,-16.313],[-32.739,-16.87],[-26.465,-10.574],[-26.438,-10.601],[-25.712,-11.768],[-25.299,-12.416],[-24.847,-12.693],[-24.247,-12.76],[-22.427,-12.791],[-20.628,-12.582],[-19.699,-12.388],[-18.391,-11.891],[-17.804,-11.438],[-17.405,-11.138],[-16.854,-11.304],[-16.152,-11.79],[-15.141,-11.845],[-14.155,-11.12],[-13.648,-10.598],[-13.63,-16.278]]],["YQCDAOf/9/9xCNcCHAA1AdUAHACJAQYBHACxIosiHABpCO8CHACTI5MjHABsDasEHACiIJgfHAB5DZUEHACJIKAfHADJFIQKHACBICAWHAC4FJcKHACaIBkWHACEGK0OHABvHnUSHABzGMAOHABdHocSHAChARQBEAByIkEiEABnCPUCEABpDbIEEACCIKIfEAB6ICIWEACzFJwKEABvGMYOEABXHowSEABnCPUCEAKhARQBEAJCAnIBGALAIEYgGAJZCCMDGAJyIkEiEAJRDdwEGAKCIKIfEAJpDbIEEAJSILIfGAKzFJwKEAJKIDAWGAKSFL8KGAJ6ICIWEAJvGMYOEAJXHowSEAJPGOsOGAI0Hq4SGAILA+gBMARZCCMDGARCAnIBGARHCFwDMARSILIfGATAIEYgGAQzDREFMAQWIEUfMARRDdwEGARKIDAWGASSFL8KGAQOIEAWMARoFOoKMAQ0Hq4SGARPGOsOGAQIHtkSMAQoGBkPMATWDLoFTQZoFOoKLAYzDREFKQaIBV4DXwZHCFwDMAYLA+gBLgYOCBIEXAYWIEUfMAZXH3UdUwYOIEAWLAblE3QLVAZRH3UWTwYoGBkPKwYIHtkSLwasF6sPUAZ7HWETXAY9DM0GjwbLCfQFhwbiFpoQiAaXHD4UkQYbHssWhAYOE1UMhgYeHoEajQYnGzoVhgZoG2QVhAaMG6EVhAZvHnUSBACaIBkWBACEGK0OBADJFIQKBAB5DZUEBABxCNcCBAA1AdUABACTI5MjBACiIJgfBAAAAAEAAgADAAIAAQAAAAIABAADAAEABQAGAAAABAAHAAMABQAAAAYACAADAAcACQAKAAgABgALAAkABwAKAAYADAALAAcADQAOAAoADAAPAAsADQAOAAwAEAALAA8AEQARAA4AEAAOABEADwAEAAIAEgATABIAAgAEABIAFAATAAIAAwAVAAQAFAAJABMAAwAEABUABgATAAkAFgAMAAYAFQAXABYACQAMABUAGAAXAAkACwAQAAwAGAARABcACwAQABgAGQAXABEAGgAaABAAGQAQABoAEQAbABwAHQAeAB0AHAAbAB0AHwAeABwAIAAhABsAHwAiAB4AIAAbACEAIwAeACIAJAAlACMAIQAmACQAIgAlACEAJwAmACIAKAApACUAJwAqACYAKAApACcAKwAmACoALAAsACkAKwApACwAKgAtAC4ALwAuAC0AMAAxAC0ALwAvADIAMQAzAC4AMAAtADEANAAuADMANQA2ADQAMQA3ADUAMwA0ADYAOAA3ADMAOQA6ADgANgA7ADcAOQA4ADoAPAA7ADkAPQA7ADwAOgA8ADsAPQA+AD8AQABBAEIAQwBCAEEARABFAEEAQwA+AEIARABBAEUARgBCAD4AQABHAEYARQA/AD4ASABGAEcASQA/AEgASgBLAEkARwBKAEgATABJAEsATQBNAEoATABKAE0ASwBOAEgAPgA+AEQATwBMAFAAUQBPAEQAQQBSAEkATQA+AE8ATgBGAE8AQQBTAEgATgBPAEYAVABIAFMATABJAFQARgBQAEwAUwBUAEkAUgBNAEwAUQBRAFIATQBVAFEAUABRAFUAVgBPAFMATgBVAFQAVwBXAFEAVgBTAE8AUABRAFcAUgBUAFAATwBUAFIAVwBQAFQAVQBXAFYAVQANAA8AWABYAFkADQAPAA4AWgBaAFgADwAOAAoAWwBbAFoADgAKAAgAXABcAFsACgAIAAAAXQBdAFwACAAAAAEAXgBeAF0AAAABAAUAXwBfAF4AAQAFAAcAYABgAF8ABQAHAA0AWQBZAGAABwA=",[[-16.654,-3.343],[-17.209,-4.275],[-18.724,-5.243],[-19.679,-6.308],[-21.551,-7.827],[-22.839,-8.273],[-24.691,-8.787],[-15.893,.107],[-16.646,-.912]]],["dACZAOr/9P+3CXMJHACuBjkHHACtCYsJHACzA2cBHACjAhoDHADBAhoDHACvA7YEHADCA38BHADCA6UEHADkBVcBHADgBXABHAC+BiYHHAAuCpgCHAAjCq8CHAAvDKcJHAAmDaIEHAA3DMAJHAA3DZAEHAAtDhUIHABlDlkGHAAWDggIHAB/DlMGHADJAhoDEADFA4YBEADHA6AEEADfBXcBEADCBiAHEAC5CWwJEAAgCrUCEAAhDacEEAAsDJ8JEABdDlsGEAAQDgQIEADHDAYFGAIhDacEEAIgCrUCEAIOBAQCGALfBXcBEALFA4YBEALJAhoDEAJhAxgDGALHA6AEEAIoBEoEGALCBiAHEALPBfgBGAISB70GGALqCfAIGALrCSsDGAK5CWwJEAICDBsJGALWDXoGGAIsDJ8JEAJdDlsGEAIQDgQIEAKaDcAHGAIOBAQCGARhAxgDGASoAxgDMAQoBEoEGAQACrUIMAQSB70GGATqCfAIGAQvBD8CMARWBCIEMATPBfgBGATHBTQCMAQ4B44GMATrCSsDGATRCWIDMATuC94IMASdDDIFMAQCDBsJGATHDAYFGASaDcAHGASWDYgGMARjDaAHMATWDXoGGASvCxoITQYACrUILAbuC94ILAbMDLYGVQZjDaAHKwaWDYgGLgYYDL4FXAbRCWIDLAaBCREEWwabBPoCTgbHBTQCLAYvBD8CLAaKBBYDTgaoAxgDKQZWBCIEKwbmBKMDTgY4B44GMQavB/oFWQauBfMCUgZICvwHUQadDDIFMAa0DDsHUAa9Cs8GlgZqCAIFqQZIC9oGlgZbC8oGlwY/C6MGmgb/CC0FqwavA7YEBACjAhoDBACuBjkHBACtCYsJBAA3DMAJBAAtDhUIBAB/DlMGBAA3DZAEBAAuCpgCBADkBVcBBACzA2cBBAAAAAEAAgADAAQABQAGAAUABAADAAUABwAFAAYACAAJAAMABwABAAgABgAJAAcACgAIAAEACwAMAAkACgABAAAACwAMAAoADQAOAAAAAgAPAAwADQAOAAIAEAAMAA8AEQASAA4AEAATABEADwAOABIAFAARABMAFQATABQAEgASABUAEwAHAAUAFgAIABYABQAHABYAFwAWAAgAGAAKAAcAFwALABgACAAKABcAGQAYAAsAGgANAAoAGQAbABoACwANABkAHAAbAAsAAAAdAA0AHAAeABsAAAANAB0ADwAeAAAADgAfAA8AHQAUAB4ADgAPAB8AEwAeABQAIAAUABMAHwAfACAAFAAhACIAIwAkACUAJgAmACcAKAApACgAJwAqACkAKwAmACgAJAAoACkAKgAlACQALAAtACoAKwAlACwAIwAuAC0AKwAjACwALwAuACsAMAAjAC8AIQAxAC4AMAAyACIAIQAxADAAMwAiADIANAA1ADEAMwA1ADQAMgAxADUANgA1ADIANgA3ADgAOQA6ADkAOAA7ADwAPQA3ADkAPgA5ADoAPwBAADcAPgA8AD8AOgBAAD4AQQA/ADwAQgBDAEAAQQBCADwAOwBDAEEARABFADsAPQBGAEMARABFAD0ARwBDAEYASABJAEUARwBKAEgARgBFAEkASwBIAEoATABKAEsASQBJAEwASgBNAE4ATwBQAFEAUgBTAFQAVQBWAFcAWABZAFoAWwBcAFkAWwBaAFkAWABdAFwAWwBYAFkAVgBcAF0AXgBXAFYAXwBeAF0AYABXAF8AVABOAGAAXQBUAF8AVQBOAE0AYABUAFMAYQBRAE0ATwBQAGEAUwBNAFEAYgBhAFAAUgBRAFAAYgBjAGQAXgBlAGAATQBmAGIAUABnAFMAVQBcAF8AVgBWAFkAXABfAF4AZABgAGMAXgBfAGQAVQBeAF8AXABgAGUAYwBVAGQAaABmAGUATQBnAFUAaABiAGYATQBmAFMAZwBTAGYAUABnAGUAZgBjAGcAaABoAGQAYwBlAGcAYwAEAAYAaQBpAGoABAAGAAEAawBrAGkABgABAAIAbABsAGsAAQACABAAbQBtAGwAAgAQABIAbgBuAG0AEAASABUAbwBvAG4AEgAVABEAcABwAG8AFQARAAwAcQBxAHAAEQAMAAkAcgByAHEADAAJAAMAcwBzAHIACQADAAQAagBqAHMAAwA=",[[-21.325,-11.206],[-21.057,-10.794],[-20.29,-10.151],[-19.523,-9.557],[-18.873,-9.504],[-18.371,-9.931],[-18.289,-10.381],[-18.617,-10.832],[-19.394,-11.336],[-20.492,-11.657],[-21.053,-11.641]]]];var stock2=[[[-14.6,-12.232,.89,5.4,3],[-28.891,-14.003,.95,4.5,0],[-19.59,-14.157,.9,3.6,0],[-22.393,-13.671,.86,3.45,3],[-16.49,-14.242,.91,1.35,0],[-24.291,-13.981,.92,5.25,0],[-25.89,-14.288,.89,2.85,0],[-17.889,-14.349,.8,2.4,0]],[[-18.646,-2.952,.9,4.05,0],[-22.525,-7.172,.8,3.75,0],[-20.394,-4.604,.94,4.5,3],[-20.93,-6.164,.89,4.8,0]],[[-19.416,-11.016,.68,2.55,0],[-18.51,-10.162,.84,2.7,0]]];var parts={west:[0,1,2]};var axis=.004955;var c4=Math.cos(axis);var s4=Math.sin(axis);var local=(x,z)=>[c4*(x-382.98)-s4*(z-30.13),s4*(x-382.98)+c4*(z-30.13)];var names=["下庭北","下庭斜辺","下庭中島"];function within(q,x,z){let inside2=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const[a,b]=q[i],[u2,d]=q[j];if(b>z!==d>z&&x<(u2-a)*(z-b)/(d-b)+a)inside2=!inside2}return inside2}function womenCourtBed(x,z,key){const list=parts[key];if(!Array.isArray(list))return false;const[u2,d]=local(x,z);if(d<-17.5||d>.32||u2<-33.1||u2>-13.4)return false;for(const i of list)if(within(beds[i][1],u2,d))return true;return false}var V=(x,y2,z)=>new T7.Vector3(x,y2,z);var tau3=Math.PI*2;function random(k2){return()=>((k2=Math.imul(k2,1664525)+1013904223|0)>>>0)/4294967296}function meshData(){const p=[],ix=[],colors=[];function v2(a,color,t=1){p.push(a.x,a.y,a.z);for(let n2=16;n2>=0;n2-=8)colors.push(Math.min(255,Math.max(0,Math.round((color>>n2&255)*t))));return p.length/3-1}function quad2(a,b,c6,d){ix.push(a,b,c6,a,c6,d)}function take(){const g=new T7.BufferGeometry;g.setAttribute("position",new T7.Float32BufferAttribute(p,3));g.setAttribute("color",new T7.Uint8BufferAttribute(colors,3,true));g.setIndex(ix);g.computeBoundingSphere();return g}return{v:v2,ix,quad:quad2,take,p}}function soil(i,datum2,target){const bytes2=atob(beds[i][0]);let cursor=0;function word(){return bytes2.charCodeAt(cursor++)+(bytes2.charCodeAt(cursor++)<<8)}const nv=word(),nt=word(),dx=word()<<16>>16,dz=word()<<16>>16;const verts=[],flags=[],planes=[],acc=[];const start4=target.p.length/3,rng=random(61783+i);for(let j=0;j<nv;j++){const x=dx+word()*.001,z=dz+word()*.001,w=word();const flag=w>>9,dy=((w&511)-10)*.001;const p=V(x,datum2+dy,z);const damp=Math.sin(.91*x+.65*z)*.3+Math.cos(x*2-z*1.9)*.35;const col=flag===0?5852734:flag===1?i===2?4406568:8943717:flag===2?5522226:i===2?4341030:4405285;target.v(p,col,.83+.095*rng()+.113*damp);verts.push(p);flags.push(flag)}let area=0;for(let t=0;t<nt;t++){const a=word(),b=word(),k2=word();target.ix.push(start4+a,start4+b,start4+k2);const A=verts[a],B=verts[b],D2=verts[k2],du=B.x-A.x,dv=B.z-A.z,eu=D2.x-A.x,ev=D2.z-A.z;const det=du*ev-dv*eu;if(Math.abs(det)<1e-8)continue;const face2={A,B,D:D2,det,du,dv,eu,ev,flag:flags[a],area:Math.abs(det)*.5};planes.push(face2);area+=face2.area;acc.push(area)}function at3(x,z){for(const f of planes){const dx2=x-f.A.x,dz2=z-f.A.z;const j=(dx2*f.ev-dz2*f.eu)/f.det,k2=(dz2*f.du-dx2*f.dv)/f.det;if(j>=-1e-6&&k2>=-1e-6&&j+k2<=1.000001)return f.A.y+j*(f.B.y-f.A.y)+k2*(f.D.y-f.A.y)}}function pick(rnd){const factor=rnd()*area;let lo=0,hi=acc.length-1;while(lo<hi){const mid=lo+hi>>1;if(acc[mid]<factor)lo=mid+1;else hi=mid}const m=planes[lo],a=Math.sqrt(rnd()),b=rnd();return[m.A.clone().multiplyScalar(1-a).addScaledVector(m.B,a*(1-b)).addScaledVector(m.D,a*b),m.flag]}return{at:at3,pick,area}}var spin=(a,w,h)=>V(Math.cos(a)*w,h,Math.sin(a)*w);function rod(data,A,B,ra,rb,color,edges=4){const vec=B.clone().sub(A).normalize();const x=V(0,0,1).cross(vec);if(x.lengthSq()<1e-5)x.set(1,0,0);x.normalize();const z=vec.clone().cross(x);const n2=data.p.length/3;for(const[p,r]of[[A,ra],[B,rb]])for(let j=0;j<edges;j++){const u2=Math.cos(tau3*j/edges),v2=Math.sin(tau3*j/edges);data.v(p.clone().addScaledVector(x,r*u2).addScaledVector(z,r*v2),color,.85+.2*u2-.12*v2)}for(let j=0;j<edges;j++){const a=n2+j,b=n2+(j+1)%edges;data.quad(a,b,b+edges,a+edges)}}function leaf(g,p,a,length,y2,wide3,tone,shade2){const e=spin(a,length,y2),center2=p.clone().addScaledVector(e,.48);const across=spin(a+1.571,wide3*length,.07*length);const b=center2.clone().add(across),d=center2.clone().sub(across);const m=g.v(p,tone,.51*shade2);const tip=g.v(p.clone().add(e),tone,shade2*1.07);const i=g.v(b,tone,shade2*.96),j=g.v(d,tone,shade2*.81);const ridge=g.v(center2.add(V(0,length*.115,0)),tone,shade2*1.14);g.ix.push(m,i,ridge,ridge,i,tip,m,ridge,j,ridge,tip,j)}function spray(detail){const g=meshData(),r=random(64001);const O=V(0,0,0),T19=V(.11,.91,-.06);rod(g,O,T19,.016,.004,6902070,3);for(let j=0;j<8;j++){const a=tau3*.382*j+r()*.35,f=.11+.095*j;const p=O.clone().lerp(T19,f),q=p.clone().add(spin(a,(.52-f*.16)*(.64+r()*.46),.21+.102*r()));const use=detail?j!==3&&j!==6:j===1||j===4||j===7;if(use)rod(g,p,q,.0075,.002,6901813,3);for(let k2=0;k2<10;k2++){const h=.12+.87*k2/9,loc=p.clone().lerp(q,h),az2=a+(k2%2===0?-1:1)*(.44+r()*1.18);const l=.167+.173*r(),y2=.04+r()*.135-.11*h,col=[6321710,4941615,7571251,5335595][(j+k2)%4];const wide3=.15+r()*.09,lum=(.52+.41*f)*(.85+r()*.37);if(!use||!detail&&k2%3||detail&&![0,3,4,7,8,9].includes(k2))continue;if(detail&&k2===9)leaf(g,loc,az2,l,y2,wide3,col,lum);else{const mid=loc.clone().add(spin(az2,l*(detail?.61:.78),y2*.45)),span=spin(az2+1.571,l*(detail?.236:.464),.013);g.quad(g.v(loc,col,lum*.64),g.v(mid.clone().add(span),col,lum),g.v(loc.clone().add(spin(az2,l*(detail?1.08:1.47),y2)),col,lum*1.11),g.v(mid.sub(span),col,lum*.88))}}}return g.take()}function pebbles(){const g=meshData(),r=random(6618);for(let j=0;j<9;j++){const p=V((r()-.5)*.95,0,(r()-.5)*.9);const len=.07+r()*.119,theta=r()*tau3;const top=g.v(p.clone().add(V(0,.106*r()+.061,0)),[9008215,11508348,11839630,8811357][j%4],r()*.4+.74);for(let l=0;l<4;l++)g.v(p.clone().add(spin(theta+tau3*l/4,len*(l%2?.73:1),-.087)),7891029,.69+.23*r());for(let l=0;l<4;l++)g.ix.push(top,top+1+l,top+1+(l+1)%4)}return g.take()}function toward(ring,pt,target,pad){let out=target.clone();for(let k2=0;k2<10;k2++){if(out.y>2.23||within(ring,out.x,out.z)&&(!pad||within(ring,out.x+pad,out.z)&&within(ring,out.x-pad,out.z)&&within(ring,out.x,out.z+pad)&&within(ring,out.x,out.z-pad)))return out;out.lerp(pt,.22)}return out}function margin(ring,p){let m=4;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];const dx=a[0]-b[0],dz=a[1]-b[1],x=p.x-b[0],z=p.z-b[1];const k2=Math.max(0,Math.min(1,(dx*x+dz*z)/(dx*dx+dz*dz||1)));m=Math.min(m,(x-dx*k2)**2+(z-dz*k2)**2)}return Math.sqrt(m)}function tree(i,j,pt,width2,H2,type,timber2,tips){const r=random((i+1)*8953+177*j);const gold=type===2,willow=type===0,thin=type===1;const tint=gold?[1.69,1.27,.72]:willow?[1.04,1.24,.88]:thin?[1.19,1.16,.93]:[.83,1.03,.87];const bark=gold?9206369:willow?6774092:6773061;const a=r()*tau3,R=Math.min(width2,.095+H2*.49);const ring=beds[i][1];const joints=[pt.clone().add(V(0,-.027,0))];for(let k2=1;k2<=5;k2++){const n2=k2/5;const b=toward(ring,pt,pt.clone().add(spin(a+.61*Math.sin(n2*5),R*n2*(.08+r()*.18),H2*n2*.943)),.06);rod(timber2,joints[k2-1],b,(.0078*H2+.0031)*(1.21-.19*k2),(.0078*H2+.0031)*(1-.184*k2),bark,H2>1.25?5:4);joints.push(b)}function plume(p,d,L,shade2){const q=new T7.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());q.multiply(new T7.Quaternion().setFromAxisAngle(V(0,1,0),r()*tau3));const wide3=type===3?1.09:gold?.86:1;if(p.y<2.13)L=Math.min(L,.63*margin(ring,p)+.012);const scale=V(L*wide3,L,L*wide3*(.68+.22*r()));tips.push([p,q,scale,tint.map(t=>t*shade2)])}const count=H2>2.8?15:H2>1.25?10:7;const start4=H2>2.8?gold?.43:.26:.08;for(let k2=0;k2<count;k2++){const f=start4+(.9-start4)*(k2+r()*.44)/count,e=5*f,m=Math.floor(e);const point3=joints[m].clone().lerp(joints[m+1],e-m);const t=a+k2*2.39996+r()*.44;const size=(.62+.32*r())*(.96-.29*f)*R,up=Math.min(H2*(1-f)*.54,.56*size);const mid=toward(ring,pt,point3.clone().add(spin(t,.49*size,.29*up)),.11);const tip=toward(ring,pt,point3.clone().add(spin(t+r()*.43-.21,.82*size,up)),.11);rod(timber2,point3,mid,.0041*H2+.001,.0024*H2+.001,bark,4);rod(timber2,mid,tip,.0024*H2+.001,.004,bark,3);const L=Math.min(.68,(.36+r()*.38)*R,H2*(1.045-f)*.72);plume(tip,tip.clone().sub(mid).add(V(0,.12*R,0)),L,.8+f*.32);if(H2>.84){const a1=t+(k2%2===0?1:-1)*1.01;plume(mid,spin(a1,.53,.23+r()*.39),L*.93,.78+f*.29);if(k2%3===1)plume(mid,spin(t*2,.47,.57),L*.83,.83+f*.17)}}plume(joints[5],V(.2,1,.16),Math.min(.21*H2,.42*R),1.15)}function tuft(){const m=meshData(),r=random(511);for(let k2=0;k2<9;k2++){const a=tau3*r(),L=.31+.34*r(),Y=.23+.6*r();leaf(m,V(0,-.066,0),a,L,Y,.091+r()*.12,[6123567,7961405,5136427][k2%3],.68+.45*r())}return m.take()}function womenCourt(scene,light,key,datum2){const list=parts[key];if(!Array.isArray(list)||!Number.isFinite(datum2))throw Error("E09 植栽床の区画と接地高が必要です");const group=new T7.Group;group.name="ウーマンズ・"+key;group.position.set(382.98,datum2,30.13);group.rotation.y=axis;const mat=light.material(5,null,[1,1,1],true);const soilMat=light.material(5,null,[1,1,1],true);if(soilMat.fragmentShader)soilMat.fragmentShader=soilMat.fragmentShader.replace("vec3 base=tint*col;",`vec3 base=tint*col;
  vec2 grainUV=P.xz*vec2(.238,.19);
  float mulch=texture2D(grain,grainUV).r-.5;
  float turf=texture2D(grass,grainUV*.54).g-.39;
  base*=clamp(.91+mulch*1.93+turf*1.87,.43,1.34);
  if(base.b<.206 && abs(n.y)>.64)base.rg*=vec2(1.02-.36*turf,1.0+.68*turf);
 `);const high=spray(true),low2=spray(false),grit=pebbles(),blade=tuft();const spinUp=t=>new T7.Quaternion().setFromAxisAngle(V(0,1,0),t);const pieces=[];for(const i of list){let inst=function(geo,rows4,name){const o=new T7.InstancedMesh(geo,mat,rows4.length);const mx=new T7.Matrix4,col=new T7.Color;for(const[j,[p,q,r,t]]of rows4.entries()){o.setMatrixAt(j,mx.compose(p,q,r));o.setColorAt(j,col.setRGB(...t))}o.computeBoundingSphere();return add(o,name)};const bed=meshData(),bark=meshData(),tips=[],stones=[],stems2=[];const{at:at3,pick,area}=soil(i,0,bed);const pts=stock2[i],rnd=random(51709+i*1507);const marks=[];const rock=i===2?[[-20.545,-10.642,.306,.169,.248,.61],[-19.867,-10.199,.337,.218,.134,.53]]:[];for(const[x,z,l,w,h,a]of rock){const start4=bark.p.length/3,base=at3(x,z),r=random(703+start4);const radii=Array.from({length:8},()=>.86+.22*r());for(const[dy,f]of[[-.092,.98],[h*.5,1],[h,.72]]){for(let j=0;j<8;j++){const t=tau3*j/8+.19*(r()-.5),dx=Math.cos(t)*l*f*radii[j],dz=Math.sin(t)*w*f*radii[j];bark.v(V(x+dx*Math.cos(a)-dz*Math.sin(a),base+dy*(.89+.2*r()+.17*Math.sin(t*2+a)),z+dz*Math.cos(a)+dx*Math.sin(a)),9015185,.72+r()*.35)}}for(let k2=0;k2<16;k2++){const m=start4+k2,n2=m+(k2%8===7?-7:1);bark.ix.push(m,m+8,n2,n2,m+8,n2+8)}for(let k2=1;k2<7;k2++)bark.ix.push(start4+16,start4+17+k2,start4+16+k2)}for(const[j,[x,z,width2,h,kind]]of pts.entries()){const y2=at3(x,z);if(!Number.isFinite(y2))throw Error("E09 植栽床外の株 "+i+"-"+j);const p=V(x,y2,z);marks.push([x,y2,z,width2,h,kind]);tree(i,j,p,width2,h,kind,bark,tips)}for(let j=0;j<Math.round(area*37);j++){const[p,f]=pick(rnd);if(rock.some(([x,z,l])=>Math.hypot(p.x-x,p.z-z)<l+.035))continue;if(f===1&&i!==2){const size=.087+rnd()*.103;stones.push([p.clone().add(V(0,-.002,0)),spinUp(tau3*rnd()),V(size,size*.84,size),[.99,1,1.04]])}else if(f>1&&j%4===0){const open=Math.sin(p.x*4.51+p.z*1.19)+Math.cos(p.x*2.75-p.z*4.45);if(open<(i===2?-1.35:i===1?-.51:-.14)||marks.some(q=>Math.hypot(q[0]-p.x,q[2]-p.z)<.079))continue;const y2=.046+rnd()*(i===2?.207:.157),w=.1+rnd()*.229;if(margin(beds[i][1],p)<.14)continue;if(i!==1&&rnd()<(i===2?.26:.3)){const span=Math.min(margin(beds[i][1],p)*.7,.22+rnd()*.175),level2=(i===2?.33:.26)*(.6+rnd());for(let k2=0;k2<(i===2?2:1);k2++){const u2=tau3*rnd(),dir=spin(u2,.57+.31*rnd(),.33+.54*rnd());const q=new T7.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());tips.push([p.clone().add(V(0,-.014,0)),q,V(span,Math.min(level2*1.37,span*1.18),span*.87),[.84+.55*rnd(),1.09+.22*rnd(),.76+.32*rnd()]])}}stems2.push([p,spinUp(tau3*rnd()),V(w,y2,w),[.72+.27*rnd(),.79+.36*rnd(),.68+.19*rnd()]])}}const add=(m,name)=>{group.add(m);m.name="ウーマンズ・"+names[i]+"・"+name;return m};const turf3=add(new T7.Mesh(bed.take(),soilMat),"土と縁");const trunk=add(new T7.Mesh(bark.take(),mat),"幹と枝");turf3.userData.roots=marks;const frond=inst(low2,tips,"細枝と葉");frond.boundingSphere.radius+=1;const stonesObj=inst(grit,stones,"小石");const grass2=inst(blade,stems2,"下草");const edge2=beds[i][1],us=edge2.map(p=>p[0]),ds=edge2.map(p=>p[1]);pieces.push({turf:turf3,trunk,frond,stonesObj,grass:grass2,u0:Math.min(...us),u1:Math.max(...us),d0:Math.min(...ds),d1:Math.max(...ds)})}scene.add(group);function update(p){const[u2,d]=local(p.x,p.z);group.visible=true;for(const t of pieces){const dist=Math.hypot(Math.max(0,t.u0-u2,u2-t.u1),Math.max(0,t.d0-d,d-t.d1),Math.max(0,datum2-p.y,p.y-datum2-4));const view=dist<103;t.turf.visible=true;t.trunk.visible=t.frond.visible=view;t.stonesObj.visible=dist<10;t.grass.visible=dist<27;t.frond.geometry=dist<(t.frond.geometry===high?8:6.3)?high:low2}}group.visible=true;return update}import*as T15 from"./lib/three.module.min.js";import*as T10 from"./lib/three.module.min.js";function ceramicFixtures(kit,xy2,point3){const{pipe}=kit,shadow=2631462;function pottery(rings,col=15592940){const points=rings.flat(),faces=[],count=rings[0].length;for(let j=0;j<rings.length-1;j++)for(let k2=0;k2<count;k2++){const a=j*count+k2,b=j*count+(k2+1)%count;faces.push(a,a+count,b,b,a+count,b+count)}kit.surface(points,faces,col)}function urinals(a,b,count,offset=.058){const[x,z]=xy2(a),[X2,Z2]=xy2(b),L=Math.hypot(X2-x,Z2-z);const u2=(X2-x)/L,v2=(Z2-z)/L;const at3=(d,y2,r)=>point3(x+d*u2-(r+offset)*v2,y2,z+d*v2+(r+offset)*u2);for(let j=0;j<count;j++){const center2=L*(j+.5)/count;const rings=[];for(const[y2,w,h,r0]of[[.1,.083,.186,.003],[.181,.143,.374,.001],[.324,.189,.42,0],[.351,.181,.405,.029],[.325,.16,.38,.045],[.21,.091,.277,.096],[.201,.021,.22,.178]]){const loop=[];for(let i=0;i<16;i++){const t=i*Math.PI/8;loop.push(at3(center2+Math.cos(t)*w,y2,(h+r0)*.5+(h-r0)*.5*Math.sin(t)))}rings.push(loop)}pottery(rings);const back=[];for(const[y2,w,r]of[[.248,.113,.174],[.37,.186,.208],[.63,.19,.148],[.964,.19,.166],[1.018,.181,.16],[1.02,.003,.01]]){const loop=[];for(let i=0;i<18;i++){const d=i*Math.PI/9,f=Math.sin(d),l=Math.cos(d);loop.push(at3(center2+w*Math.sign(l)*Math.pow(Math.abs(l),.26),y2,r*(.5+.5*Math.sign(f)*Math.pow(Math.abs(f),.39))-(f>0?.047*Math.pow(f,3):0)))}back.push(loop)}pottery(back);pipe(at3(center2,.945,.117),at3(center2,.945,.126),.016,shadow);const p=at3(center2-.173,0,.205),q=at3(center2+.173,0,.205);kit.collide([p[0],p[2]],[q[0],q[2]],.41)}}return{pottery,urinals}}var X=-226.365;var Z=83.47;var c5=.795;var s5=-.607;var k=c5*c5+s5*s5;var at2=(u2,v2)=>[X+c5*u2-s5*v2,Z+s5*u2+c5*v2];var point=(u2,y2,v2)=>[X+c5*u2-s5*v2,y2,Z+s5*u2+c5*v2];var from=(x,z)=>[((x-X)*c5+(z-Z)*s5)/k,((z-Z)*c5-(x-X)*s5)/k];var vertex=(p,i)=>from(p.getX(i),p.getZ(i));var rockMask={replaces(x,y2,z){if(y2>2.241||z<80||z>90||x<-230||x>-220)return false;const[u2,v2]=from(x,z);return u2>=-3.02&&u2<=3.02&&v2>=-.31&&v2<=1.93},vertical(p,i,j,k2){const a=[i,j,k2].map(n2=>[...vertex(p,n2),p.getY(n2)]);if(a.every(([u2,v2,h])=>u2>=-2.804&&u2<=-1.171&&v2>-.275&&v2<1.922&&h>.16))return true;return a.every(([,v2,h])=>v2>1.88&&v2<1.92&&h<.21)}};function oldCounter(scene){const faces=[];for(const mesh of scene.children){if(mesh.userData.group!==205)continue;const geometry2=mesh.geometry,index=geometry2.index;const p=geometry2.attributes.position,mask=new Uint8Array(p.count);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=p.getY(i);if(x<-225||x>-221||z<85||z>90||h>1.422||h<-.21)continue;const[u2,v2]=from(x,z);if(u2>-.812&&u2<1.475&&v2>5&&v2<5.899)mask[i]=1}for(let i=0;i<index.count;i+=3){const a=index.getX(i);if(!mask[a]||!mask[index.getX(i+1)]||!mask[index.getX(i+2)])continue;faces.push([index,i,a])}}if(faces.length!==20)return false;for(const[index,i,a]of faces){index.setX(i+1,a);index.setX(i+2,a)}for(const index of new Set(faces.map(f=>f[0])))index.needsUpdate=true;return true}function rockDetails(kit,scene){const{strip:strip2,slab,pipe,collide}=kit;const{pottery,urinals}=ceramicFixtures(kit,([x,z])=>at2(x,z),(x,y2,z)=>[x,y2,z]);const white2=16118763,black=3946553,silver=10197913;const wall2=(x,z,u2,v2,a,b,d,col,stop=true)=>strip2(at2(x,z),at2(u2,v2),a,b,d,col,"普通",stop);const panel=(x,z,u2,v2,y2,h,col)=>slab([[x,z],[u2,z],[u2,v2],[x,v2]].map(([a,b])=>at2(a,b)),y2,h,col);wall2(-2.971,1.865,-2.043,1.865,0,.187,.062,black);wall2(-1.201,1.865,2.969,1.865,0,.187,.062,black);wall2(-2.891,-1.795,-2.891,1.797,0,2.221,.13,white2);wall2(-2.921,-1.797,-1.085,-1.797,0,2.221,.132,white2);wall2(-1.134,-1.82,-1.134,1.849,0,2.221,.126,white2);wall2(-2.897,1.811,-2.068,1.811,0,2.221,.145,white2);wall2(-2.069,1.715,-2.069,1.889,0,2.205,.071,black);wall2(-1.182,1.713,-1.182,1.889,0,2.205,.051,black);wall2(-1.165,.921,-1.902,.921,0,2.209,.076,white2);wall2(-1.229,-1.747,-1.229,.886,0,1.115,.084,white2);wall2(-1.245,-1.746,-1.245,.883,1.113,1.153,.127,black,false);panel(-2.913,-1.812,-1.098,1.878,2.204,2.23,13223873);panel(-2.927,-1.817,-1.131,1.898,0,.009,13617080);urinals([-1.271,-1.665],[-1.271,.858],3,0);for(const v2 of[.108,.764]){const pt=(a,y2)=>point(a,y2,v2);const tube2=(u2,v4)=>pipe(u2,v4,.016,2631719,"鋼板");tube2(pt(-1.273,.656),pt(-1.79,.656));tube2(pt(-1.79,.656),pt(-1.79,1.072));tube2(pt(-1.79,1.072),pt(-1.273,1.072));collide(at2(-1.261,v2),at2(-1.797,v2),.034)}const removed=oldCounter(scene);function washing(x,z,dx,dz,width2,count,back){const pos=(a,y2,b)=>point(x+a*dx-b*dz,y2,z+a*dz+b*dx);const flat2=(a,b)=>at2(x+a*dx-b*dz,z+a*dz+b*dx);const box=(a,b,y2,h,w,t,c6,stop=false)=>strip2(flat2(a,t),flat2(b,t),y2,h,w,c6,"普通",stop);const l=width2/2,step=width2/count;box(-l,l,0,.667,.581,0,3683896,true);if(back)box(-l,l,0,1.402,.214,.398,3354156,true);for(const sign of[-1,1])box(-l,l,.655,.827,.019,sign*.288,4078394);for(const side3 of[-l,l])box(side3-.009,side3+.009,.656,.827,.582,0,4078394);for(let j=0;j<count;j++){const d=-l+(j+.5)*step;const ring=(r,y2,rectangle=false)=>Array.from({length:32},(_,n2)=>{const a=n2*Math.PI/16,C3=Math.cos(a),S2=Math.sin(a);const scale=rectangle?1/Math.max(Math.abs(C3),Math.abs(S2)):r;return pos(d+scale*C3*(rectangle?step*.5:1),y2,scale*S2*(rectangle?.297:1))});pottery([ring(0,.827,true),ring(.18,.827),ring(.179,.85),ring(.158,.85),ring(.15,.831),ring(.119,.743),ring(.018,.709)],4670273);pipe(pos(d,.703,0),pos(d,.711,0),.021,1447188);const bar=(a,b)=>pipe(a,b,.014,silver,"鋼板");bar(pos(d,.827,.205),pos(d,.964,.205));bar(pos(d,.964,.205),pos(d,.964,.053))}}if(removed)washing(.336,5.334,1,0,2.218,3,true);stoneWash();function stoneWash(){const u2=3.13,v0=-4.05,v1=-1.92,top=.8;strip2(at2(u2,v0),at2(u2,v1),0,top-.042,.51,3881789,"普通",true);strip2(at2(u2,v0),at2(u2,v1),top-.042,top-.024,.535,2697515,"普通");strip2(at2(u2,v0),at2(u2,v1),top-.024,top-.018,.51,1118482,"普通");strip2(at2(u2,v0),at2(u2,v1),top-.018,top,.55,3158066,"普通");strip2(at2(u2+.256,-2.529),at2(u2+.256,-2.523),.02,top-.044,.004,1776412,"普通");for(const v2 of[-2.935,-3.605]){const steel=3815477;const ring=(r,y2)=>Array.from({length:32},(_,n2)=>point(u2-.04+r*Math.cos(n2*Math.PI/16),y2,v2+r*Math.sin(n2*Math.PI/16)));pottery([ring(.118,top),ring(.128,top+.01),ring(.139,top+.04),ring(.133,top+.041),ring(.116,top+.014),ring(.02,top+.008)],2302757);pipe(point(u2-.04,top+.006,v2),point(u2-.04,top+.01,v2),.02,1118481);pipe(point(u2+.12,top,v2),point(u2+.12,1.07,v2),.0185,steel,"普通",16);pipe(point(u2+.12,top,v2),point(u2+.12,top+.008,v2),.027,steel,"普通",16);pipe(point(u2+.12,1.05,v2),point(u2-.03,1.036,v2),.0115,steel,"普通",12);pipe(point(u2+.13,1.072,v2),point(u2+.02,1.082,v2),.006,steel,"普通",8)}}return(x,z)=>{if(x<-230||x>-221||z<82||z>89)return false;const[u2,v2]=from(x,z);return u2>-2.874&&u2<-1.196&&v2>-1.794&&v2<1.796||u2>-2.024&&u2<-1.212&&v2>=1.795&&v2<2.41}}import*as T8 from"./lib/three.module.min.js";var turn=64;var rise2=38;var side2=27;var rocks={A:[-226.058,77.626,-226.05,77.705,.27,2.356,"9gLjAtUCzALGAsICwQLCAsYCzgLaAucC6wLFApYCawJFAiUCCQLyAeEB1QHOAcwBzgHUAeAB8QEIAh8CLwI8AkwCYAJ6ApgCuALNAp0CagJAAh8CBQLwAd8B0gHIAcIBvwG/AcMByQHSAd4B7QEAAhoCOwJoAqMC8AJEAzADEQMXA/8C7wLlAuAC2QLVAtYC2gLfAukC9wL8AtMCoAJxAkkCKAILAvQB4gHWAc8BzAHOAdUB4AHxAQgCHwIwAj4CTgJjAn4CoALFAuACvwKbAoACbQJfAk0CNgIbAgMC8QHlAd4B3AHeAeUB8AH/ARQCMQJWAogCywIlA4kDZgM6Az8DKQMcAxYDFAMLAwUDBwMLAwYDBQMMAwwD4gKqAncCTgIqAg0C9QHjAdcB0AHNAc8B1QHgAfEBBwIfAjECQAJQAmUCggKnAtEC8gLmAtkC0gLRAs4CtwKWAmwCSgIwAh4CEgILAgkCDQIWAiQCOQJVAnsCrQLvAkkDqwOKA18DYANRA0sDTgNSA00DTwNaA1oDQAMsAyADFgPtArQCfgJSAi0CDwL2AeQB2AHQAc0BzwHVAeAB8AEGAh4CMgJBAlICaAKGAq0C2QL9AgUDDAMYAx8DCwPkAr4ClQJuAlECPAIuAiYCIwIlAi0COgJOAmoCjwLAAgEDWAO3A5sDeANvA2QDYQNmA24DcAN7A48DiQNkA0QDLQMbA/ICvAKGAlkCMgISAvgB5gHZAdEBzgHPAdUB4AHwAQYCHgIzAkQCVAJrAokCsQLdAgEDEQMjAzYDOQMUA+gCwQKaAnMCVgJBAjMCKwIoAioCMgJAAlQCcAKVAscCCQNhA78DowOEA3EDYwNeA2EDaANuA30DkwORA24DTAM0AyAD+gLJApcCZgI8AhkC/gHrAd0B1QHRAdEB1wHhAfABBQIeAjUCRgJYAnACjwK2AuECBAMSAyMDOAM+AxUD5gK7ApUCcQJXAkQCOAIyAjACMgI6AkcCXAJ4Ap4CzwIRA2kDxwOpA4gDawNaA1EDUQNVA2MDeQOTA5MDdANTAzsDJwMKA+oCxQKNAlgCMAIRAvsB6wHgAdoB2QHdAeUB8gEGAh4CNgJJAl4CeAKaAsIC6wINAyADKgM3Az8DGQPqAr4CnAJ/AmkCWwJTAlECUQJRAlcCYwJ1Ao8CswLiAiADcwPOA60DhwNoA1UDSwNKA1ADYAN5A5MDmwN/A1wDRAMzAyMDHAMPA88CjAJZAjQCGAIDAvUB7AHoAegB7gH4AQgCHgI3AkwCYwKAAqYCzwLzAhUDKwM2AzsDOgMZA/ACyAKpAo8CfQJyAm4CbwJxAnACdQKAApMCrQLOAvkCMgN+A84DqwOEA2MDUQNIA0YDTQNdA28DhAOaA4YDZANNAz4DOAM6AzED5wKgAmgCQQIiAgwC/AHyAe0B7QHxAfsBCgIfAjcCTQJkAoECpwLRAvICDgMiAy8DMwMoAw8D8wLSArUCnwKQAogChgKLApMCmwKpAr4C3AL8AhQDMQNZA44DygOmA38DWQNEAzkDNQM5A0YDVgNoA4ADeANeA00DRgNDA0MDMQPaApUCYQI7Ah4CCAL5AfAB6wHrAfAB+gEJAh4CNgJKAl8CeQKcAsUC6QIAAwMDBwMIA/4C9ALpAtUCvQKqAp8CmwKdAqYCtgLNAugCAAMiAzsDSQNZA3MDmQPGA6EDdwNSAzwDLwMqAywDNwNFA1ADWgNWA0sDSgNNA0wDRgMtA9ICjwJdAjcCGwIGAvcB7gHpAeoB7wH5AQgCHQI0AkcCWQJvAo0CtgLgAvgC6wLbAtMC0gLTAtQCzQK9AqwCoQKdAp8CqAK4AswC1gLfAvACCgMeAzgDXQOOA8MDnQNyA0sDNgMpAyUDKAMzA0ADQwNAAz8DRANRA1UDVANJAykDzwKMAlsCNQIZAgQC9QHsAecB6AHtAfcBBgIbAjICRAJVAmkChgKsAtcC8wLlAtACwgK8ArwCwgLFArwCrQKiAp4CngKbAp4CpQKlAqkCtQLHAuICBwM3A3cDugOVA2oDQgMuAyEDHQMhAywDOAM7AzkDPgNMA1wDXANbA0sDJQPLAokCVwIyAhYCAQLyAekB5QHlAeoB9AEEAhkCMAJDAlMCZwKCAqcC0gLtAuICzAK9ArUCtAK6AsMCvQKuAqMCnwKeApcCiwKGAoYCjAKZAq4CygLxAiUDaAOuA4sDYQM4AyQDGAMUAxcDIgMvAzUDOgNIA18DagNlA2IDUAMhA8cChgJVAjACFAL/AfAB5wHjAeMB6QHzAQICGAIwAkQCVAJmAoECpALNAucC3gLIArkCsAKvArQCwAK7Aq0CoQKdApsCkgKFAn8CfwKFApICpQLCAugCGwNeA6IDfwNWAy0DGQMOAwoDDgMZAycDMAM7A08DbANzA2oDZgNWAyADxwKFAlQCLwITAv8B8AHnAeMB5AHpAfMBAwIYAjECRQJUAmYCfwKhAsgC4gLaAsQCtAKqAqcCrAK1ArICpgKbApUCjQKAAnQCbwJwAnYChAKYArUC2wIPA1IDlANyA0oDJAMQAwUDAQMEAw8DHgMqAzcDTANnA24DYwNbA0QDDQO4AnoCSwIoAg0C+gHsAeQB4QHiAegB8wEDAhoCMQJEAlICYgJ5ApkCwALZAtUCwAKvAqQCoAKjAqsCqQKgApUCjQJ/Am8CZAJgAmICaQJ4Ao0CqgLSAgYDSwOLA2kDQgMeAwoD/gL5AvwCBgMWAyUDMQNFA18DZwNfA1ADJwPsAqICaQI9Ah0CBALyAeYB3wHdAd8B5gHyAQQCGgIwAkECTAJZAm0CiAKsAscCygK7AqkCnwKcAp8CpwKlApwCkQKKAnwCawJhAl0CXwJmAnUCigKoAs8CBANJA4cDZQM9AxgDAwP2AvEC8wL8Ag0DHwMrAzwDVANjA2IDVQMfA98CnAJkAjoCGgICAvAB5AHeAdwB3gHmAfIBBAIYAiwCPAJFAk8CXwJ1ApQCsAK6Aq4CnwKWApQCmAKhAqECmAKOAocCeQJoAl4CWgJcAmQCcgKIAqUCzQICA0YDgwNfAzYDEAP7Au4C6ALqAvMCAwMWAyQDMwNKA2EDZwNcAyED3QKZAmICOAIYAgEC7wHkAd0B3AHfAeYB8gEDAhUCJgI1Aj4CRwJUAmcCggKdAqoCnwKQAocChgKKApQCmQKUAooCfQJtAl4CVAJRAlQCXAJrAoECnwLIAv0CQQN9A1kDLwMIA/IC5QLeAt8C5wL2AgoDGwMsA0YDYwNrA2IDJwPjAp4CZgI8AhsCAwLyAeYB3wHdAd8B5wHzAQECEAIfAi0CNwJAAkwCXQJ2Ao4CmgKQAoICegJ5An4CiQKTApMCiAJ2AmICVAJMAkkCTQJWAmUCfAKbAsQC+wI+A3cDUwMoAwED6gLbAtMC0wLZAucC/AIRAyUDQwNkA20DZwMzA/UCrwJ0AkcCJAIKAvcB6wHjAeAB4QHoAfIB/gEJAhcCJgIxAjoCRgJVAmwCggKNAoUCeAJyAnECdwKDApECkwKIAnUCYAJSAkoCSAJLAlUCZQJ7ApsCxQL8Aj4DcwNNAyID9gLeAs8CxwLGAswC2ALtAgYDIQNBA2YDcANrAzwDAwO8An4CTwIrAhAC/AHuAeUB4gHjAegB8AH5AQMCEAIfAisCNQJAAlACZQJ8AocCfwJzAm0CbgJ0AoECkAKTAokCdQJhAlMCSwJJAkwCVgJlAnwCnALGAv0CPQNrA0QDFwPkAs0CvgK3ArYCuwLIAtwC+AIZA0EDbAN2A28DOQP9AroCfQJNAikCDgL6Ae0B5AHgAeEB5QHrAfEB+gEIAhgCJgIxAjwCTAJiAnoChgJ+AnECawJrAnICfgKOApEChwJ1AmECUgJLAkgCTAJVAmUCfAKbAsUC/AI3A1kDMAMEA88CuQKrAqQCowKpArYCygLnAgsDNwNoA3cDcwM5A/sCvAJ/Ak0CKAILAvYB6AHeAdkB2QHdAeEB5gHwAf8BEQIiAi0COAJIAl8CdwKDAnoCbgJnAmcCbQJ5AooCjAKCAnECXwJRAkkCRwJKAlQCYwJ6ApkCwwL5Ai0DQAMWA+0CuwKmApgCkQKRApcCowK3AtMC+AIkA1EDbAN2A0MDBAPCAoICTQIkAgYC7wHeAdMBzQHLAc0B0gHZAeYB9wEMAh8CKwI2AkUCWwJzAn8CdgJpAmICYgJnAnMChQKGAnsCbgJhAlQCTAJJAkwCVAJjAnkClwLAAvQCIgMrAwID2QKpApQChwKAAn8ChQKRAqQCvwLkAg8DOANcA3sDVgMQA8MCfwJJAh8C/wHnAdYBygHCAcABwQHHAdAB3wHyAQkCHQIpAjQCQwJYAnACewJwAmMCWwJaAl4CaQJ7AnoCcQJpAmQCWwJQAkwCTQJVAmMCdwKUAroC6wIXAxgD7gLGAo8CfAJvAmkCaQJvAnsCjgKqAs4C+gIjA1EDgANnAxoDwgJ7AkYCHAL7AeMB0gHGAb4BuwG9AcIBzQHcAfABCAIcAioCNQJDAlcCbQJ3AmkCWAJNAkgCSQJQAl0CYAJaAlQCUQJKAkECPQI/AkgCWQJvAooCqwLUAv0C+wLQAqsCaQJZAk8CSwJNAlQCYgJ2ApICuALlAhQDSwOCA2cDHAPDAnsCRgIcAvwB5AHSAcYBvwG8Ab0BwwHOAd0B8gEJAh8CLQI3AkQCVwJrAnMCYgJMAjsCMgItAi4CNQI5AjMCKgIjAhwCGgIcAiUCNgJPAmECcAKHAqYCxwLEAqACgAJHAj4COwI8AkACSAJWAmoChwKsAtoCDgNNA4cDaAMeA8oCgwJMAiICAgLpAdgBywHEAcEBwwHIAdMB4wH4AQ8CJQIzAj0CSQJaAmsCcQJhAkwCPQI0AjECMgIwAicCGQINAgYCBAIHAhACIAI1AlMCUAJRAlwCbQKDAoACagJVAiwCLgIyAjgCPwJHAlMCZgKBAqUC0QIIA1EDlAN5AyoD0gKLAlQCKgIJAvEB3wHTAcwByQHKAdAB2wHrAQECGgIwAjsCQgJMAlwCbgJzAmACRgIzAicCIAIcAhUCCQL8AfMB7gHvAfUBAQIUAioCNQInAiECJAIsAjkCPQI2Ai8CHAInAjQCQAJKAlICXQJvAogCqwLVAg4DVQOaA40DPQPdApYCYQI3AhcC/wHuAeIB2wHYAdoB4AHsAfwBFAIzAkoCSgJKAk8CXAJuAnUCWgI7AiQCFAIJAvgB6wHiAdcBzwHLAc4BzAHJAc0B1gHYAdQB1wHhAe8B/wELAhECFgIHAhkCLgJBAlACXQJqAnsCkwKzAtkCCwNCA24DgQM+A+YCpQJ0Ak8CMwIfAgsC/QH1AfEB8gH4AQQCFQItAk0CYQJUAkUCPAI6Aj8CQwIsAhoCEAINAgkC9AHlAdwB1AHPAdAB2AHSAb0BrgGnAaMBowGpAbIBvwHPAeAB7gH6AdUB5gH4AQgCFgIkAjUCSQJgAnkCkgKsAsoC4ALgAroCkAJwAlkCSgJAAjYCIgIPAgEC+gH4AfoBAgIPAiICPQJIAjcCGwIHAvoB8QHuAeEB1wHUAdcB1wHGAboBtAGlAZcBjwGNAYQBdQFrAWgBaAFsAXMBfgGKAZoBrQG8AcgBigGVAZ4BpwGvAbcBwgHNAdwB6gH6AQcCFgIgAiUCGwIKAvoB9AH9ARACFwL8AcwBpwGOAYABewGEAZsBvAHfAe0B4QG/Ab0BtwGlAasBnwF+AWcBeQF2AWEBVAFWAU4BPwEtASsBIgELAQEBDgEYASIBLwE9AUsBXAFsAXcBgAExATUBNgE3ATkBOwE+AUEBSQFNAVIBVAFYAWYBggGPAY4BiQGJAZABlwGWAYYBawFPAToBLAEoAS0BPAFQAWcBcQFpAVMBUwFQAUIBTQFIATABGAETAQcB9wDtAOwA7gDxAO8A6gDkAN8A3gDiAOUA6gDxAPsABwEUASABJgErAdsA3ADZANcA2QDaANkA2wDeAN8A3wDiAOcA9QAJARUBGAEXARgBGgEaARUBDgECAfQA5wDdANoA3ADjAOoA7ADrAOgA4wDeANkA0QDUANQA0ADMAMUAuwC1AK8AqwCuALQAtgC1ALMAsACuAK0ArQCvALMAuQDBAMkA0ADUANcAiACJAIgAiACJAIkAigCLAIsAjACMAI4AkQCWAJ0AogCkAKUApQClAKMAoQCeAJoAlACOAIoAiACJAIsAjQCMAIkAiQCIAIYAggB+AHwAfAB/AIEAfgB6AHYAdABzAHMAdQB2AHYAdQB0AHIAcQBxAHIAcwB2AHoAfgCBAIQAhgAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzADMAMwAzAA=="],B:[-224.17,79.905,-224.223,79.891,.315,2.179,"rwK4AsQC0wLrAhADPQNIA1cDbQN9A3QDUAMnAwUD4gK3AowCZgJIAi8CHAIOAgQCAAIBAgcCFQIqAkMCPAI3AjoCQwJOAlsCawJ+AocCewJlAlUCRgI8AjgCNgI1AjYCNwI5Aj0CRQJPAlwCbQKAApYCpgKrAqkCpgKkAqUCqQKzAr8C0QLpAggDLwNPA2YDbgN6A4YDgwNdAy4DBgPiArgCjwJtAlECOwIrAiACGQIYAhsCJAIyAkMCUwJTAlACUwJdAm4ChQKUApoClwKEAmwCXgJUAlACUQJVAloCXAJXAlECUAJSAlcCYQJvAoAClAKlAqsCqgKmAqQCpQKqArYCxgLcAvgCHANHA2cDewN8A4EDiwOKA2EDLwMGA+ECuAKTAnMCWgJIAjoCMgIvAjACNwJCAlECYgJvAnACbgJyAoACmQK9AskCugKpApACegJsAmgCaAJtAncCgQKEAnsCbwJnAmQCZAJpAnMCgQKUAqQCqwKqAqcCpQKmAqwCtwLHAt4C+wIgA0oDagN/A4EDhQOOA4oDWgMoAwID3wK5ApYCeQJkAlQCSgJFAkQCSQJSAmACcQKEApACkgKQApYCpgLDAusC8wLTArUCngKKAnwCewJ9AoQCjgKYApoCjwKBAnYCbwJtAm8CdgKCApMCowKrAqsCpwKlAqYCrAK2AsYC3QL6Ah8DSQNtA4QDhQOIA5ADgQNXAy0D/wLdArkCmQJ/Am0CYAJZAlYCWQJgAmwCfQKRAqYCtAK2ArMCtwLCAtYC8wL6AtwCvQKnApkCjQKLAowCkgKaAp8CmwKPAoECdAJtAmoCbAJ0AoACkAKhAqsCqwKnAqUCpgKrArcCyALfAv4CIwNMA3EDhgOGA4sDkQN+A2EDPgMEA9oCuAKbAoQCdAJqAmYCZgJrAnUChAKYAq8CxgLXAt0C2ALVAtoC4gLwAvUC3QK/AqsCnwKWApYCmgKfAqICoAKWAogCeAJsAmYCYwJnAm4CewKMAp8CqgKrAqgCpQKmAqwCvALPAuoCDAM1A1kDdAOCA4QDjAOOA3cDWwM5AwED1wK3ApwCiAJ6AnMCcQJzAnsChwKZAq8CyALjAvkCCgMHA/kC8wL0AvsC+ALdAr8CqQKdApYCnAKnAq4CqwKhApICgAJwAmUCXwJeAmECagJ3AokCnAKpAqsCpwKlAqcCrwLCAtcC9QIcA0YDZgN4A38DggOMA4sDcwNPAygD9gLRArUCnAKKAn8CeQJ5An0ChwKVAqgCwALdAv0CHQM8AzwDIQMPAwkDDQMEA98CvgKnApoClAKbAqcCsQKxAqQCkgKDAnkCbwJnAmQCZQJrAncChwKaAqgCqgKnAqUCqQKyAsEC2AL2Ah4DSgNrA3wDfwN/A4UDggNkAzUDCQPoAs0CsgKcAosCgQJ9An4ChAKOAp4CsgLMAusCEAM2A1cDUAMvAxgDDAMLAwID3wK8AqMClAKPAo8ClQKhAqkCowKcApoCnAKWAogCfgJ5AnoCfwKKApkCpgKpAqYCpAKoArICvQLSAu8CFgNAA2QDdgN3A3YDeQNyA1ADHgP5At8CyQKwApsCiwKCAn8CgAKHApICogK3AtEC7wISAzQDSgNBAyQDCQP5AvMC6wLTArgCnwKQAokCiAKMApcCpQKlAqICpgKsAqkCmwKMAoMCgAKBAokClQKhAqYCowKiAqUCrgK7AtIC8AIXA0EDYgNwA20DagNnA1cDNAMNA/AC3ALGAq4CmQKKAoICfgKAAocCkgKiArcC0ALtAgwDJwMyAywDHgMLA/EC3ALOAsACsAKcAowChAKFAosClwKkAqYCoAKcApwClwKLAn4CdgJzAnYCfQKKApgCoAKfAp8CowKsArcCzgLtAhYDPwNeA2gDZANhA1sDRAMmAwwD9ALeAsUCrAKXAogCgAJ9An4ChQKQAp8CswLLAucCBAMcAyMDIQMeAw4D8gLVAsACswKnApcCiAJ/An0CfgKEAo4ClQKXApgClQKLAn0CcgJrAmgCawJzAoACjwKZApsCmgKeAqcCrALAAt0CAwMuA1EDXwNdA1oDVAM/AyUDDQP2At4CwwKqApUChgJ9AnoCewKBAosCmgKtAsQC3gL6AhADFwMYAxcDDQP1AtYCvgKuAqICkwKFAnoCcwJvAm4CcwJ8AogClwKgApsCigJ5Am4CaAJoAm4CeQKIApMClQKUApYCngKhArQCzgLxAh0DRQNXA1YDUwNNAzkDIAMKA/UC3QLCAqcCkgKDAnoCdgJ3AnwChgKUAqYCuwLVAvACBQMMAw4DEQMKA/YC2AK/Aq4CoQKSAoICdQJrAmQCYQJkAmwCewKPAqMCqAKbAoYCdwJuAmoCbQJ1AoECjAKPAo0CjgKUApgCqwLGAusCGAM+A00DUANPA0gDMwMbAwcD8wLcAsACpQKPAn8CdgJxAnICdgJ/AowCngKzAswC5gL6AgIDBgMLAwcD9QLaAsECsAKjApICfwJwAmMCWwJYAlsCZAJzAogCowKwAqYCkAJ9AnECagJqAm8CeQKEAoYChAKFAosCjwKkAsAC5wIVAzgDQwNFA0cDQQMsAxUDAwPxAtoCvgKiAowCfAJyAm0CbAJxAnkChQKWAqoCwgLcAvEC+QL/AgUDBAP1AtwCxAKzAqMCkQJ9AmwCXgJVAlMCVgJfAm4ChAKgArMCrQKWAoACcAJnAmQCZwJvAngCewJ5AnsCggKDApgCtQLcAgwDLgM2AzIDMAMqAxsDCwP9Au0C2AK7Ap8CiAJ4Am0CaAJnAmsCcgJ+Ao4CogK6AtMC6ALyAvkCAQMBA/QC3QLGArMCowKPAnsCaAJaAlECTgJRAlkCZwJ9ApoCrwKtApcCfgJsAmACWwJcAmICagJtAmwCbgJ1AnMCiAKmAs0C/QIgAysDJAMgAxkDEAMFA/kC6wLWArkCnAKFAnQCaQJkAmICZQJsAngChwKaArICywLgAuoC8wL8Av4C8gLcAsUCsQKgAowCdwJjAlUCSwJHAkkCUAJeAnICjgKlAqYCkQJ2AmICVQJOAk0CUgJZAlwCXAJeAmUCYQJ3ApUCvQLtAhIDHwMiAyMDHgMRAwQD+ALrAtYCuAKaAoICcQJmAl8CXQJgAmcCcQKAApMCqwLEAtkC4wLsAvYC+QLvAtkCwAKsApsCiAJyAl4CTQJCAj0CPgJEAlECZAJ/ApkCnQKGAmoCVAJGAj0COwI/AkYCSQJJAkwCUwJLAmACfQKlAtYCAQMYAyEDJQMfAxIDAwP3AuoC1gK3ApkCgAJuAmICWwJZAlsCYQJrAnoCjQKkAr0C0wLdAucC8gL2Au4C2QK/AqoClwKEAmwCVwJEAjcCMAIwAjUCQAJSAmsChAKJAnICVAI+AjACJwIlAigCLwIzAjQCNgI+AjACQgJdAoACrgLaAvkCCwMVAxYDEAMCA/UC6ALTArUClgJ9AmsCXwJXAlUCVgJcAmYCdAKHAp4CtwLMAtgC4wLuAvMC7ALaAsICrQKZAoECaAJRAjsCLAIjAiECJAItAj0CVAJmAmYCTgIzAh8CEgILAgkCDQIVAhoCHAIeAiQCEwIiAjgCVQJ7AqUCywLqAgADDAMRAwQD8wLlAtECsgKTAnoCaAJbAlQCUAJRAlcCYAJuAoAClwKwAsYC0gLeAuoC8ALrAtsCxAKwApoCgAJkAksCMwIiAhgCFAIVAh0CKwI+AkoCQwIpAg8C/gHyAewB7AHxAfkB/wEBAgMCCQL1AQICFQItAkwCdQKhAscC5gL6AgcDAQPxAuQC0AKvApACdwJkAlgCUAJMAkwCUQJaAmgCegKQAqkCvwLMAtgC5ALsAukC2gLDAq4CmAJ+AmICRgIsAhkCDQIHAgcCDQIYAigCLwIiAgcC7wHfAdQBzwHPAdQB3AHjAeUB5wHsAdcB4wHzAQgCJAJKAngCoALDAtwC7gLyAu0C5ALPAq0CjAJzAmECUwJLAkcCRwJLAlQCYQJzAokCoQK3AsMCzwLcAuYC5gLaAsMCrAKVAnsCXgJBAiUCEAICAvoB+AH8AQUCEQITAgEC5gHPAb8BtQGxAbEBtgG/AcYByQHLAc8BugHFAdQB6AECAiUCUAJ4Ap8CvgLWAuUC5wLfAsoCqAKIAm8CXAJPAkYCQQJAAkQCTAJZAmoCgAKYAq0CuALDAs8C2wLgAtgCxwKwApUCeQJZAjwCHAIEAvQB6gHmAegB7wH5AfYB4gHHAbEBogGYAZMBkwGYAaABqQGsAa8BswGeAakBtwHKAeMBAwItAlMCfgKoAssC3gLhAtgCwgKiAoMCagJXAkkCQAI6AjkCPAJDAk8CYAJ2Ao0CogKsArYCwALNAtcC1QLJArMClwJ4AlYCNwISAvYB4wHXAdEB0QHWAd0B2gHFAaoBlQGGAXwBdwF3AXsBgwGLAZABkwGXAYQBjwGdAa8ByAHnAQ4CMQJdApACvgLVAtkCzwK6ApwCfgJmAlMCRAI6AjMCMQIzAjkCRQJVAmoCgQKVAp8CqAKyAr8CzALOAsUCsQKVAnUCVAI0AgkC6QHTAcUBvAG5AboBvwG7AacBjQF4AWoBYQFdAVwBYAFoAXABdgF5AX0BbgF5AYcBmgGyAdEB9AESAjsCcQKnAsYCzgLHArQCmAJ8AmQCUQJBAjYCLgIrAisCMAI6AkkCXAJyAoYCkQKbAqYCtALCAsYCvwKsApACcQJSAjICBALjAcsBvAGyAa4BpwGhAZkBhQFuAV0BUQFKAUYBRgFKAVEBWQFfAWIBZwFbAWYBdQGJAaIBvwHhAf0BIwJWAo4CswLEAsMCswKYAn0CZQJRAkECNAIrAiYCJAInAi8CPAJNAmICdwKDAo8CngKwAsECxwLBAq4CkAJxAlECMgIHAugB0gHDAbsBtAGiAYsBegFoAVcBSwFDAT0BOgE6ATsBQAFGAUsBTgFTAUgBVAFkAXgBkgGyAdcB7AEOAkACeAKiArkCvwKvApMCdgJeAkoCOQIrAiECGQIWAhcCHQInAjgCUQJuAnMCfQKOAqQCugLEAsECrgKQAnECUgIyAgkC6AHPAbwBrwGkAY8BdAFfAVABRQE9ATcBMgEvAS4BLgExATQBOAE7AUABNQFBAVIBZwGBAaABwQHYAfoBLAJlApACqgKvAp4CgQJmAk8CPAIrAhwCDwIGAgEC/wEDAgsCGgIvAkoCUwJgAnMCiwKlArYCuAKqAo4CcQJUAjcCEwL3AdoBuwGiAY4BdwFgAU8BQgE5ATIBLQEpASUBIwEiASIBIwElASgBLQEhAS4BPwFVAXABkQG6AdoB+QEmAlcCewKNAowCegJhAksCOAImAhYCBwL4Ae0B5QHhAeIB6AHzAQQCHAIoAjgCTQJnAocCoQKvAqwClQJ3AloCQQInAhMC9QHOAasBjQFxAVoBSQE9ATQBLQEnASIBHgEaARcBFAESARIBFAEZAQwBFwEoAT0BWgF+AaoBzgHvARICNwJPAlUCTgJAAjECIgITAgYC+AHnAdcByQG/AboBuAG7AcMB0AHjAfABAQIXAjECVAJ5ApUCoQKSAnYCVwI9AiECCgLrAccBpgGHAWcBTgE9ATABJgEfARoBFwETAQ8BCgEFAQAB/wAAAQQB8wD9AAwBIQE8AV0BegGTAaoBwgHbAe8B+AH5AfcB8wHuAeUB3gHTAcEBrAGaAY4BhgGDAYQBigGTAaABrQG6AcYB0wHsAQsCJAIuAiICDwL5AeUB0AHAAasBkwF8AWUBTAE3ASgBGwEQAQoBBwEFAQIB/gD5APMA7ADpAOkA7ADYAOAA7AD+ABUBLwFBAUwBVwFmAXkBjAGZAZ8BowGqAasBqAGnAaIBkAF2AWIBVAFMAUgBSAFLAVIBXAFlAW4BdAF3AXwBiwGaAaIBoAGZAZEBhgFxAWABVQFJAT0BMQEkARcBDAEAAfQA7gDtAOwA6QDmAOIA3ADVANEA0ADSALsAwQDJANUA5gD3AAEBBgENARkBKAE0ATsBPwFFAVABVAFUAVYBVAFGATABHgESAQsBCAEHAQkBDQETARoBIQElASQBHQEaARsBIAEoATABMgEsARcBBgEBAf4A+QD2APIA7QDmAN0A0gDNAMwAzADKAMgAxQDAALoAtwC2ALcAnACfAKQAqgCyALoAvwDCAMgA0gDcAN0A2wDbAOEA6QDsAO0A7gDsAOQA2QDQAMoAxgDDAMMAwwDFAMkAzADQANMA0gDMAMUAvwC+AMkA1ADZANUAxwC+ALwAuwC6ALoAuwC5ALYAsACqAKYApQClAKUApACiAJ8AnACaAJoAmgB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AH0AfQB9AA=="],C:[-233.065,76.588,-233.08,76.593,-.1,2.68,"7QH1AfoB/gEGAhECBgL8AfYB9gH7AQUCEwImAj8CXwKCAowCdgJlAlsCVgJXAl0CawKAApYCWQIlAv8B5AHQAcEBuQG0AbQBtwG/Ac0B3wH1ARICPwKEAtkCfgI+AhYC/gH1AfcB8AHpAfUBCQIvAnECuQJ1AjYCFAIAAvMB7AHtAf0BAgIEAggCEQIFAvsB9gH2AfwBCAIZAi0CRwJmAokCkgJ7AmkCXgJYAlkCXwJtAoEClgJaAicCAgLmAdABvwG2AbEBsAGzAbwBygHdAfYBFgJCAoYC1wJ+Aj8CGAL/AfUB9QHvAeoB9gEKAjACcgK5AnQCNQISAvwB7QHnAfEBBQIJAgcCCAIPAgIC+AH0AfYB/AEJAhsCMQJLAmoCjAKUAn0CawJfAlkCWgJhAm8CggKYAloCKQIFAukB0wHCAbcBrwGtAbABuQHHAdwB9gEZAkkCiwLUAn4CPAIYAgEC9AHxAewB6wH3AQsCMQJzArgCcwI0AhEC/AHuAekB+gESAhUCDgIHAgwC/gH0AfAB8wH7AQkCGwI1AlECcQKRApgCfgJqAl8CWgJbAmICcAKDApoCWwIqAgcC6wHVAcUBuQGxAa4BrwG2AcQB2QH1ARkCSgKJAtACgwJFAiUCDQL/AfcB9AH4AQECDAIxAnMCtwJyAjECDQL4AfAB7gEKAhoCGgIQAgcCCAL4Ae0B6wHuAfcBBgIZAjMCTwJuAo0CkwJ5AmYCXAJZAlwCZAJyAoQCnAJcAiwCCQLuAdgBxwG7AbMBrwGxAbgBxQHYAfMBFgJGAoECzAKHAlACLAIQAv4B8AHrAe4B+gENAjICcwK2AnECLAIHAv0B/gEAAhgCHQIcAg4CAgIBAvAB5QHlAekB8gEBAhQCLQJJAmcChQKKAnMCYgJZAlcCWwJlAnQChgKeAl8CLwIMAvEB2wHKAb0BtAGxAbIBuQHHAdoB9AEVAkECfALIAowCWgI2AhgC/wHtAeoB8AH9AQ8CMgJzArYCcAIvAhYCEwIXAhYCHgIaAhgCCQL8AfkB6AHeAd8B5AHuAfwBDgIlAj8CXQJ8AoICbAJeAlgCVwJcAmUCdQKJAqACYwIyAg4C8wHeAc0BvwG2AbIBswG7AcgB3AH2ARcCRAJ8AsQCkAJhAj4CIQIMAgcCEAIbAisCNQIxAnICtQJzAkECNQIzAjACJwIcAhgCEQICAvUB8gHjAdkB3AHiAewB+QEKAh4CNgJTAnMCfQJqAl8CWgJaAl4CZwJ3AosCowJmAjUCEQL1AeABzwHCAbgBswG1AbwBygHdAfcBGQJGAoACwQKUAmcCRAIrAh4CLQJFAk8CVgJeAmMCeAK0Ao4CZQJSAkUCMwIlAhsCFAIGAvoB7QHrAd8B1wHbAeMB7QH5AQgCGQIvAkwCbgJ9AnACaQJjAmICZgJtAnwCjwKmAmcCNgISAvcB4QHQAcEBtgGzAbQBuwHIAdsB9QEXAkQCfQK9ApYCbgJPAjcCLQI7AkwCVAJcAmUCdQKMArMCkgJzAlwCRwIzAiQCGwITAgUC8gHkAeQB3gHaAeAB6QH0Af4BCgIYAi4CSwJvAoMCeQJ0Am8CbwJxAncCgwKUAqoCaQI3AhMC+AHjAdMBxQG6AbYBtwG9AcgB2gHzARUCQgJ7ArkClQJvAlICPgI1AjYCQAJKAlICWQJmAn4CswKGAm4CWAJGAjMCJAIXAhACAwLsAdkB2gHdAeMB8QH9AQUCCwISAhwCLwJNAnMCigKBAnwCeQJ6An4ChAKPApwCrgJsAjgCFAL6AeUB1QHJAcEBvwHBAcYB0AHfAfYBFQJAAnkCtQKUAnACVAJEAjoCMQIvAjcCQQJHAlICdwKyAnoCXQJHAjYCKgIfAg0CCwIDAuoBzQHHAdUB7gEEAggCCwIQAhcCIgI0AlECeAKRAocCfwJ8AnwCggKLApoCpQKxAm4COgIVAvwB6AHYAc0ByAHJAcwB0gHcAesBAQIeAkUCeQKxApICcgJaAkwCRgI8AjMCLwIyAjgCTQJ9ArMCegJMAjMCIwIXAhACBgIIAgMC7AHKAcAB2wEEAhkCFgIUAhACGAIkAjcCVAJ7ApYCigKDAogCiAKOApkCpQKsArQCcQI8AhcC+wHmAdgBzwHPAdEB1QHcAeUB9QELAigCTgJ8AqwCmgKCAm4CXQJZAlMCTAJFAj8CQgJaAosCtQKGAk4CLQIaAg0CBgIFAgYCBAL2AdgBzAH1ASMCGgIVAhMCDgIWAiUCPgJbAoECnwKRAoIChwKIAo4CmgKqArMCtgJyAjwCFgL6AeYB2AHSAdIB1QHYAdwB5QH4ARQCMwJVAn0CpQKgAo4CfAJtAmwCaQJoAmkCYwJiAnMCmQK5AogCUwIwAhwCDgIHAv8BAgIEAgUC+QHwARsCJQIbAhYCFQIOAhQCIgI+AlkCfwKfApACfwKEAoUCjAKZAqoCtgK3AncCPgIVAvkB5gHbAdcB2AHaAdwB3wHnAfsBEAIsAlACewKeAp8CjwJ/AnECaQJnAmkCcQJ3AnQCfgKbAsACgwJSAjACFAICAv8B/gH/Af8BAwIMAhkCLQImAhsCFQIUAgwCEgIfAjsCVwJ8Ap0CjwJ7AoECgQKIApUCpgKxArYCdgJAAhYC/QHuAeMB3AHaAdgB2QHbAeIB+AEOAisCTwJ3ApgCogKXAoUCdwJvAmwCbgJ1AoACegKDAqkCygKWAlwCNgIbAggC/wECAgECAAIDAgsCGAIrAigCHAITAhECCgIOAhsCNgJSAnYClwKNAnkCfgJ/AoUCkgKiAqsCswJwAjsCEgL8AfEB5wHcAdQB0QHTAdQB2wHyAQcCJAJEAmgCkQKhApwCkAKIAoACfQJ/AoYCkQKNApMCtQLWArICeAJLAikCEQIFAgYCAwIBAgMCCgIWAikCKgIcAg0CBAIEAgoCFwIxAk4CcQKRAokCdgJvAnACdgKCApcCogKuAmkCNgIMAvgB7QHhAdUBzgHLAcwBzQHRAecBAQIaAjECWQKMApsClgKNAocChQKIAo8ClgKhAqUCqgLEAuICyAKPAlwCMwIYAgoCCAIEAgECAwIKAhUCJwInAhQCBgL/AQECCAIUAiYCQAJiAoICfQJwAmkCaAJtAnYCiAKZAqgCZAItAgcC7wHhAdUBzAHHAcQBxAHCAcQB0gHmAfoBFwJJAoYCkwKPAokCgwKCAoUCjQKaAq0CvQLGAtMC7wLMApECXAI2Ah8CDwIKAgQCAQIDAggCDAILAgMC8gHsAe0B9AEBAhICKwJIAmgChwKFAnACZAJdAl0CZAJzAowCoAJaAiEC/AHjAdIBwwG5AbIBrwGqAacBrQG5AckB3gH+ATgCgAKNAokChQJ+AnUCdgJ/ApMCqALAAtIC3QL7AswCkQJbAjsCJQITAgsCAwL/AfsB9QH1AfIB6gHVAdEB1gHgAfEBBgIjAkECXwJ9An4CaQJbAlACSwJPAl4CegKWAlACFALwAdgBxAGxAaIBlgGNAYgBhwGMAZgBqgHCAeYBJgJ7AosCjAKJAoMCfwJ5AoEClgKrAsIC1wLjAgYDzQKWAmECQQIqAhcCCQL3AfEB7wHtAe4B7QHnAckBvAG+AcYB1QHsAQ8CMwJQAm0CcQJeAk4CQgI6AjwCSgJqAokCRgIKAuQBywG1AZ4BiQF4AW8BagFtAXcBiAGaAbMB1wEYAnUCgwKKAo0CjAKJAoICiwKeArMCygLkAvoCDgPSApkCZwJHAi4CGQILAvUB7wHtAewB7gHzAfMBzwG1AakBrAG4AcwB8AEcAkICXQJjAlMCRQI5Ai0CLAI6AlsCegI7Av8B2QG/AaUBigFyAWQBXAFbAWABbAF9AY8BqQHTAQ8CbwJ5AoIChwKHAosCiwKbAqoCuwLRAuwCCQMSA9oCnQJuAkoCLwIaAgsC9gHuAe0B8AH9AQICAwLUAa8BngGZAaABrwHNAfsBLQJOAlQCRgI6AjECIwIgAiwCTQJrAi4C8wHMAbABlAF3AWMBVgFRAVIBWAFiAXIBhgGiAc0BCQJpAmsCcwJ9AoIChgKOApsCrALBAtcC8gIRAxQD3wKeAm0CSAItAhkCBwL0AewB7AHxAQMCDQIQAtoBqwGYAY8BjQGXAakBzAEJAj4CRQI9AjQCKwIeAhgCIwJBAlsCIALlAb4BnwGBAWUBVwFNAUsBTQFRAVsBawF/AZsBxgECAmMCYAJrAngCfAKAAogClAKkAroC1AL2AhIDEgPiAp8CbAJGAioCFQICAvEB5wHmAewBAAIOAg4C1wGiAZQBigGFAYUBjgGYAcsBLAI2Ai4CJgIfAhkCFQIfAjkCTAIRAtUBqwGLAW0BVwFPAUgBSAFHAUoBUwFiAXgBlAG6AfoBXgJkAm8CdwJ3AnoCggKNApwCsALKAugCBAMDA90CngJrAkQCJwIRApoBjQGFAYUBiwGdAakBqgGlAZoBkAF8AXcBdwF7AYoBsgEMAicCHwIXAhACDgIPAhkCMQI8Av4BvwGRAXQBXwFUAUwBSAFGAUMBQwFLAVwBdAGRAbEB8gFaAnICcwJxAnECdAJ8AoYClAKjApICkQKoAtECaAIUAuMByAGzAaUBCAECAQAB/wACAQwBEwEQAQkBCQEoAUUBdAF0AXgBgQGUAbwB/AEJAgMC+QH5Af4BCwIkAi0C5wGfAXIBYAFfAVcBUwFOAUkBQwFCAUoBYAGGAbAB5QEWAlUCYwJqAmACQwIgAgUC7gHcAc0BwgHQAQoCawLYAXoBSgE4ASsBGwHXANMA0gDTANYA2wDjAO0A/AAOAScBSQF3AaYBqgGzAcMB3AHiAdoB2AHaAeEB7gEBAhsCIgL3AcoBowGHAXIBZAFaAVQBUwFVAVsBZQF0AYkBpQHMAQMCTgI0AgsC4wHDAaoBlQGEAXUBagFhAWwBmgHrAXMBJQEAAfEA5QDdAMgAxQDEAMUAxwDMANIA2wDnAPcACwEmAUoBfAGsAbUBwwHbAeEB2QHWAdkB4AHtAQACGAIbAvMBygGkAYgBcwFlAVsBVQFTAVUBWwFlAXQBiAGkAdEBGwJIAv4BxQGgAYgBdQFlAVgBTAFDATwBQgFeAZEBPgEHAesA3gDVAM0AuwC5ALgAuAC6AL4AxADMANYA4wD0AAoBJgFMAYABugHIAd0B4gHaAdcB2gHhAe0BAQIZAhsC9AHLAacBiwF2AWcBXQFYAVYBWAFeAWgBdgGLAacB0gHrAeQBrwGGAWsBWQFKAT0BMwEqASMBHQEhATYBWgEaAfAA2QDOAMYAwACwAK0ArACtAK8AsgC3AL0AxgDRAN8A8QAHASUBTAGCAcYB4gHmAd4B3AHeAeUB8gEFAh4CHwL4AdABrQGQAXwBbQFjAV0BWwFdAWMBbQF8AZEBrQGsAZkBkAFsAVEBPgEwASUBHAETAQwBBwECAQQBEQEoAfoA2gDJAMAAuQCzAKUAowCiAKMApACnAKsAsQC4AMEAzADbAOwAAwEgAUUBeAG3Ad4B6AHmAegB7wH8AQ8CKQIpAgIC2gG4AZwBhgF3AW0BZwFlAWcBbQF4AYcBkwGAAWUBUwFJATQBIwEYAQ4BBQH+APcA8gDtAOoA6gDvAPgA2wDHALoAswCtAKgAmwCaAJkAmgCbAJ0AoQClAKsAsgC7AMcA1ADlAPoAFAE0AVQBYgFyAYIBkgGiAbIBwgHRAfgBCgLuAc4BsQGbAYsBgQF6AXkBewGBAX4BaAFPAToBKAEYAQsBAwH7APUA7wDpAOMA3gDaANcA1ADSAM8AygC+ALUArQCnAKIAngCUAJMAkgCSAJMAlQCYAJwAoACmAK0AtQC/AMsA2gDrAP4ABQEMARQBHAEkASsBMwE5AUABRQFmAZ8B6wHcAcQBsQGXAX8BaAFTAT8BLgEeARABAwH4AO4A5QDgANsA1gDSAM8AzADJAMYAwwDBAMAAvQC4AK8AqACiAJ0AmQCWAJEAkACPAI8AkACSAJQAlgCaAJ4AowCpALAAtwDAAMYAygDOANEA1QDZANwA3wDjAOYA6ADrAOwA+gAOASMBMwEpAR8BFQELAQIB+QDwAOgA4ADZANMAzQDIAMUAwgC/ALwAugC4ALYAtQC0ALMAsgCwAKoApACfAJsAlwCUAJIAmACXAJcAlwCYAJgAmgCbAJ4AoAChAKIApAClAKYAqACpAKsArACtAK8AsACxALMAtAC1ALUAtgC2ALcAtwC8AMAAxADIAMsAzQDMAMkAxQDCAL8AvAC5ALcAtQC0ALIArwCsAKgApAChAKAAoACfAJ4AngCdAJwAnACbAJoAmQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAJ0AnQCdAA=="],D:[-230.44,77.149,-230.456,77.208,-.076,2.224,"gwFxAWQBYAFlATgBGAEGAfsA9ADwAO4A7gDwAPMA+AD9AAQBCwETAR0BKAE1AUUBVgFqAYIBngHBAe8BKQJsAogCewJfAmUCcQKBArUC2ALkAtQCyALAAroCtQKwAqwCqAKlAqQCpAKmAqgCowJ4AkoCJAIEAuoB0gG8AagBlQGqAZwBkQGKAYUBbQFYAUsBQwE+ATkBMQEpASQBIQEgASEBIwEnAS0BNQE/AUoBWQFqAX4BlgGyAdUBAgI5AnUClAKIAmoCcQJ9Ao0CwwLmAu8C5ALbAtQCzQLHAsECvAK4ArQCswKzArYCuAKyAowCYgI+Ah8CBgLwAdwBygG5AdMBygHDAb4BugGtAZ8BlQGQAY4BhgF2AWYBWQFPAUkBRQFEAUQBSAFNAVUBYAFtAX4BkgGqAccB6gEWAksChQKkApkCfAKDApACoQLYAv0CCAP7AvEC6ALhAtoC0wLNAsgCxALCAsMCyALPAtICqQJ/AloCPAIjAg4C/AHsAd8B/QH4AfYB9gH3AfkB+gH4AfMB6QHXAb0BogGNAX0BcQFpAWMBYQFiAWUBbAF1AYIBkgGlAb0B2gH+ASoCXwKXArcCrgKTApwCqgK+AvcCIAMyAxsDCQP9AvUC7ALkAt0C1wLTAtIC1ALdAvACAgPUAqUCfQJcAkICLQIcAg8CBQIkAiMCJgItAjgCTAJhAmoCYwJKAiYC/gHZAbwBpgGVAYkBgAF7AXkBewGAAYgBlAGjAbcBzwHsARACPAJxAqkCywLFAq4CugLMAuQCHwNSA3EDRwMnAxQDCQP+AvUC7QLmAuIC4gLmAvUCFAM3AwMDzwKhAn0CYQJLAjwCMAIoAkYCSgJSAl8CcgKUArsC0ALGAp0CaAI0AgcC4wHIAbMBowGYAZEBjQGNAZEBmAGjAbIBxQHdAfoBHgJLAoACuwLgAt4CywLaAvECDgNOA44DvgOCA1ADMAMeAw8DBAP7AvQC8ALxAvcCCwMzA2EDJgPtAr8CmwJ9AmcCWAJOAkgCYwJoAnICgAKSArIC0gLkAt0CvwKQAloCKAIAAuIBygG4AaoBoQGcAZsBnQGkAa4BvQHQAecBBQIpAlYCjQLKAvMC8wLjAvYCEQM0A3kDxwMFBMcDhANTAzYDIAMRAwcD/wL8Av0CBAMaA0YDegM5AwED1gK0ApcCgAJxAmcCYwJ7AoECjAKZAqgCvgLTAuAC3gLLAqUCcAI9AhQC8wHaAccBuAGtAacBpQGnAawBtgHEAdcB7wEMAjECXwKWAtUC/wIBA/QCCgMnA08DmgPyAzgE+QOtA3IDTAMwAx0DEAMJAwUDBgMMAyIDTwOGA0cDEQPrAssCrgKXAocCfgJ6Ao4ClAKfAqwCuALGAtMC3ALdAtACrwJ7AkkCHwL/AeUB0QHBAbYBrwGsAa0BsgG8AckB3AH0ARECNgJjApwC2gIEAwcD/QIUAzMDXQOrAwgEUwQMBL0DfwNXAzkDJQMYAxADDQMNAxMDJwNSA4wDUQMhA/8C4QLEAqwCmwKRAo0CnQKjAq0CuQLDAs0C1QLcAtwC0AKwAn4CTgIlAgUC7AHXAccBuwG0AbABsQG2Ab8BzAHfAfYBEwI4AmUCngLdAgYDCQMAAxcDNwNiA7ADDwRcBBEEwQODA1sDPgMqAx0DFgMTAxMDGAMqA1ADiANWAy4DEQP3AtkCvwKtAqICnAKqAq8CuALDAswC0wLXAtwC2wLPAq4CfgJPAigCCQLvAdsBygG/AbcBswGzAbgBwQHOAeAB9wEUAjgCZQKdAtwCBAMHA/8CFwM3A2EDrwMNBFwEDwTBA4UDXQNBAy0DIQMaAxcDGAMcAysDSQN1A1IDOAMjAw0D7wLTAr8CsQKqArUCuALAAsoC0gLXAtkC3ALaAs0CrAJ9AlACKQIKAvEB3AHMAcABuAG0AbQBuQHBAc4B4AH3ARQCOAJlApwC2QL/AgID/AIUAzQDXgOpAwcEVgQKBL8DhQNfA0MDLwMjAxwDGQMaAx4DKgM/A1oDSQM/AzMDIgMIA+oC0gLBArgCvwLAAscC0ALWAtkC2gLbAtkCywKqAnwCTwIpAgoC8QHdAc0BwQG5AbUBtQG5AcIBzwHgAfcBFAI3AmQCmwLYAvsC/wL6AhEDMANaA6MD/gNNBAIEugOCA10DQgMvAyMDHAMZAxoDHwMoAzUDQgNAA0EDQAM1Ax8DAgPmAtECxQLIAscCywLTAtkC2gLaAtoC1wLJAqkCewJOAigCCgLxAd0BzQHBAbkBtQG1AbkBwgHPAeAB9wEUAjcCZAKbAtgC/AIAA/kCEAMvA1cDngP2A0QE+QOzA30DWQM+AywDIQMbAxkDGgMfAycDMAM3AzoDQQNHA0MDMgMWA/cC3wLQAs4CywLPAtYC2gLbAtkC2QLVAscCpwJ5Ak0CKAIJAvEB3QHNAcEBuQG1AbUBuQHCAc8B4QH3ARQCOAJlApwC2gIAAwMD+wIRAy4DVQOaA+8DOwTyA60DdwNUAzoDKAMdAxgDFgMYAx4DJgMuAzMDOANBA0sDTAM/AyMDAwPpAtgC0QLNAtAC1gLaAtoC2ALXAtMCxQKlAncCSwInAgkC8QHdAc0BwQG5AbUBtQG5AcIBzwHhAfgBFQI5AmYCngLeAgQDBgP9AhIDLwNUA5gD6gM0BO0DqgN0A1ADNgMkAxkDFAMTAxUDGwMjAywDMQM3A0EDTgNRA0UDKgMIA+0C2wLQAswCzwLVAtkC2ALVAtQC0ALCAqICdgJKAiYCCALwAdwBzQHBAbkBtQG1AbkBwgHPAeEB+QEWAjoCaAKhAuECCAMKAwADFAMvA1QDlgPnAy8E6AOmA3EDTAMyAx8DFAMPAw4DEAMWAx8DKAMtAzMDPgNLA1ADRAMpAwgD7QLbAswCyQLNAtMC1wLWAtMC0gLOAsECoQJ1AkkCJQIHAu8B3AHMAcEBuQG1AbUBuQHCAc8B4gH5ARcCPAJqAqQC5QIMAw0DAgMWAzEDVAOVA+MDKgTjA6EDbANHAywDGQMOAwkDCAMKAxADGQMiAycDLQM3A0MDRwM7AyEDAQPoAtYCxwLFAskC0ALUAtMC0ALPAswCwAKhAnUCSQIkAgcC7wHbAcwBwAG4AbQBtQG5AcIBzwHiAfoBGAI9AmsCpgLoAhADEQMFAxgDMgNVA5QD4QMnBN8DnQNnA0IDJgMTAwcDAQMAAwIDCAMRAxoDHwMlAy0DOAM7AzADFwP5AuAC0ALBAsACxALMAtACzwLMAssCyQK+AqECdgJJAiQCBwLvAdsBywHAAbgBtAG0AbgBwQHPAeIB+gEYAj0CbQKoAusCEwMUAwcDGgMzA1UDkwPfAyQE3AOZA2IDPAMfAwsD/wL5AvcC+AL+AgYDDwMVAxoDIgMsAy4DIwMMA+8C2ALJAroCugK/AscCzALLAsgCxwLGAr4CowJ3AkoCJQIHAu4B2gHLAb8BtwGzAbMBuAHBAc4B4QH5ARgCPgJtAqkC7QIVAxUDCAMaAzQDVQOSA9wDIATYA5UDXQM1AxgDAwP2Au8C7ALtAvIC+gIDAwkDDgMWAx8DIQMXAwAD5QLQAsICsgKyArgCwQLGAsUCwwLDAsUCvwKlAnkCTAIlAgYC7gHaAcoBvgG2AbIBsgG3AcABzQHgAfgBFwI9Am0CqALuAhcDFwMIAxoDMwNUA5AD2QMcBNUDkQNXAy4DDwP5AusC4wLfAuAC5ALsAvYC/QICAwkDEQMTAwkD8wLaAsUCuAKnAqgCrwK4Ar4CvwK+AsECxALBAqgCfAJNAiUCBgLtAdkByQG9AbUBsQGxAbUBvgHMAd4B9wEVAjsCawKnAuwCFwMWAwcDGAMwA1ADiwPSAxME0AONA1EDJQMFA+0C3gLVAtEC0ALUAt0C6gL3AvUC+AL/Av8C9QLhAskCtwKsApoCnAKkAq4CtgK4ArkCvgLDAsICqwJ9Ak0CJQIFAuwB2AHHAbsBswGvAa8BswG8AckB3AH0ARICOAJnAqMC6gIUAxMDAgMSAygDRwN/A8ED/gPHA4kDSwMcA/kC4ALPAsUCwAK/AsICzQLhAvkC6gLnAusC6gLfAssCtgKmAp0CiQKNApYCogKrArACswK6AsICwwKsAn4CTQIkAgQC6gHWAcUBuQGwAawBrAGwAbkBxgHYAfABDgI0AmICnQLhAggDBwP4AgcDGwM3A2oDpAPbA7cDhANHAxQD7QLSAr8CswKtAqsCrgK7AtYC/ALdAtEC0QLPAsQCsAKeApECigJ0AnoChgKUAp8CpgKsArUCwALEAq8CgAJNAiMCAwLpAdMBwwG2Aa0BqQGpAa0BtQHCAdUB7QEKAi8CXgKYAtoC/QL8Au0C+wIOAycDVgOJA7kDpgN+A0QDDQPiAsMCrgKgApkClgKXAqUCxQLzAscCrgKnAqUCmwKMAn4CdQJyAl0CZgJ0AoQCkgKcAqQCrwK+AsUCsQKDAk8CJAIDAugB0wHCAbUBrAGoAacBqwG0AcEB0wHrAQkCLQJbApQC1gL4AvcC6AL1AgYDHgNLA3wDqwOaA3MDNwP/AtQCtAKdAo8ChgKBAoACjQKuAt4CqAKHAnoCdQJuAmYCXgJaAlkCSwJVAmMCdAKEApACmwKqArwCxgK1AogCVQIqAgkC7wHZAcgBuwGyAa0BrAGwAbkBxgHZAfEBDgIzAmAClwLVAvcC9gLoAvUCBgMfA0wDgAOzA4oDVQMZA+cCwQKlApECggJ4AnACbQJ2ApQCwwKMAmUCUgJKAkUCQgJCAkMCRQI9AkYCVAJlAncChAKSAqQCugLGArgCjgJeAjYCFwL9AecB1QHIAb4BuQG5Ab0BxgHTAeYB/wEdAkECbAKeAtcC9wL4AuoC+AIKAyQDUwOOA8IDewM3A/4C1gK3AqACjQJ9AnACZgJeAmMCfwKtAnUCTwI7AjICKwIqAi0CMQI2AisCNQJDAlcCbwJ3AoQCmAKwArwCrgKHAlsCNgIYAv4B6QHXAcoBwAG7AbsBvwHIAdUB6QEBAh8CRAJuAqAC2AL6AvsC7AL6Ag0DJgNWA5MDyQNqAxoD4gLAAqUCkAJ9Am0CXwJTAkoCTwJsAqECYgI6AikCIQIaAhgCGgIeAiQCFwIgAi0CPwJTAl8CbwKHAp8CqQKZAnUCTwItAhEC+AHjAdIBxQG8AbcBtwG7AcQB0QHkAf0BGwI/AmoCngLbAhEDMgNFA04DRAM3AzwDYAOQA0ED+gLIAqgCjwJ6AmcCVgJIAjwCMgIzAkYCawI7Ah0CEQIMAgcCBQIGAgoCEAICAgoCFQIiAjMCPwJRAmkCfgKGAnkCXQI9AiACBgLvAdwBzAG/AbcBsgGyAbYBvgHMAd4B9gETAjYCXwKRAs8CAwMeAykDKwMeAxQDGgM2A1UDGgPeArACkQJ4AmMCUAI/AjACIwIYAhUCHgI0AhMC/gH2AfMB8QHxAfQB+AH8AeoB8AH3AQECDQIZAikCPgJPAlQCSwI1AhwCAwLtAdkByAG6Aa8BpwGjAaMBpwGvAbsBzAHiAf0BHAJAAmsCnQLHAt4C5gLnAuAC3wLnAvQCAAPZAq0ChgJrAlMCPwItAh0CDwIDAvgB8gHzAfsB6AHdAdgB1wHYAdoB3wHiAeYBzgHRAdUB2gHhAewB+gELAhkCHQIVAgMC7wHcAcoBuQGrAZ8BlgGQAYwBjAGQAZYBoQGwAcMB2gH1ARMCNQJXAnICgwKNApQClwKbApwClQKMAnsCYgJKAjUCIQIQAgEC8wHnAdwB0wHLAcQBvwG8AboBuQG5AbsBvwHEAcgBywGuAa8BrgGvAbMBugHDAc4B2AHbAdYBygG7Aa4BoAGUAYkBgAF5AXQBcQFxAXQBeQGCAY4BnQGwAcYB3wH5AQ8CHgInAi0CMwI4AjoCNgIsAiECFgIMAgAC8wHmAdgBzQHCAbkBsAGoAaIBnQGZAZcBlgGWAZcBmgGeAaMBpwGrAYUBhAGBAYABgQGFAYgBjAGPAZEBkAGMAYQBfAFzAWsBZAFeAVkBVQFUAVQBVgFZAV8BaAFzAYABkAGlAbkBxwHNAc8BzQHLAckBxwHEAb0BtgGzAbMBsQGrAaMBmwGTAYwBhQF/AXoBdQFyAW8BbgFtAW4BbwFxAXQBeAF9AYIBUQFQAU0BTAFMAU0BTgFNAU0BTgFPAU8BTAFJAUUBQAE9AToBNwE1ATUBNQE2ATgBOwE/AUUBTAFVAWIBbwF2AXYBdQFxAWwBZgFhAV0BXAFcAV4BYQFhAV8BXAFZAVUBUQFOAUsBSAFGAUQBQwFCAUIBQgFDAUQBRQFHAUsBUAEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVARUBFQEVAQ=="],E:[-231.94,83,-231.955,83.04,-.1,2.3,"MgM6A0EDKQMGA/kCpAJJAg0C6AHNAbsBrwGqAasBswG6AcgB2wH1ARYCQAJ2Ar8CHwOiA9wDxAOLA2ADQQMsAyADHAMhAy0DQgNvA7ID5wN9AzcDEwMDA+8CwQKdAoICbQJeAlUCUQJRAlYCYAJvAooCsQLWAtkC0gLTAuECAAM7A0ADRAMlAwMD9wKkAkoCDwLqAc8BvQGyAawBrQG0Ab0BywHfAfkBGgJEAnoCwgIhA6cD2APBA4sDYQNCAywDIAMcAyADLANBA24DsgPnA30DNgMSAwID7QK/ApwCgAJrAl0CUwJPAk8CVAJeAm4CiQKwAtMC0wLNAs8C3wICAz0DQQNFAyED/gLzAqICSwIRAuwB0gHAAbUBsAGwAbcBwAHOAeIB/AEdAkcCfgLFAiQDrQPUA78DjQNiA0MDLQMgAxsDHwMrA0EDbgOyA+gDfQM2AxIDAQPtAr0CmQJ+AmkCWwJRAk0CTQJTAl4CbwKKAq8C0ALOAsgCywLcAgIDMwM8A0ADIAP8Au8CoAJLAhMC7wHVAcMBuAGzAbMBugHDAdIB5QH/ASACSgKBAsgCJwO0A9IDvwOQA2QDRAMtAyADGwMfAysDQQNuA7MD6QN8AzUDEQMAA+sCuQKWAnsCZgJYAk8CSwJMAlMCYgJ4Ao4CsQLNAsgCwwLGAtYC+QIfAy0DNAMdA/oC7QKgAk0CFQLyAdgBxwG8AbcBtwG+AccB1QHpAQICIwJNAoMCywIqA74D0wPBA5MDagNGAy4DIAMbAx8DLANCA3ADtgPpA3sDNAMQA/4C5wK0ApACdgJiAlQCTAJJAksCVQJqAosCmAK1AskCwwK+AsECzwLtAggDIQMvAyYDAgPuAqICUAIYAvUB3AHKAb8BugG7AcIBywHZAewBBQIlAk8ChQLNAi4D0APfA9IDpwN8A0oDLwMgAxoDHwMtA0QDcgO5A+kDegMzAw8D/ALhAq4CiwJwAl0CUAJJAkcCSgJXAnUCowKlArsCxAK9ArkCuwLHAt8C8gIVAygDLwMMA/ECpgJUAhwC+QHfAc4BwwG/AcABxwHQAd4B8QEJAigCUQKHAs4CMAPbA+AD1gOuA4MDTAMvAx8DGgMeAy0DRwN4A8AD6QN7AzMDDQP7AtwCqgKGAmwCWQJNAkYCRQJJAlkCfQK1Aq8CvwK/ArcCswK2Ar8C0gLjAgkDHgMwAw8D8wKqAlgCIAL9AeQB0gHIAcQBxQHNAdYB5AH2AQ4CLAJUAogCzwIzA+AD4APbA7MDhgNNAy4DHgMYAx0DLgNRA4sD0QPrA4IDNwMMA/kC2AKmAoECaAJWAkoCRAJDAkcCWAJ/ArwCsgLAAroCsQKuArACuALIAtkCAAMWAy4DDwPzAqwCWwIkAgEC6AHYAc4BygHMAdQB3gHsAf4BFQIyAlcCiQLNAjAD1wPaA90DtQOHA0wDLQMcAxYDGwMsA1EDjQPVA+0DggM1AwoD9wLWAqQCfwJmAlQCSAJCAkECRgJXAn4CuwKxArwCtAKrAqgCqgKyAsEC1QL7AhEDKAMJA+4CqgJdAigCBgLuAd4B1QHRAdUB3wHoAfcBCwIiAj0CXwKNAs0CLgPCA8gDzgOtA4IDSAMsAxoDFAMYAygDSgOFA9AD7gN/AzIDBwP1AtYCpAJ/AmQCUgJHAkACPwJDAlUCewK4Aq4CtgKuAqYCowKlAq0CvALZAvsCDwMcA/0C5AKkAlwCKwILAvUB5gHeAdwB4QHtAfcBEAIvAkkCYAJ3ApoC0gIsA60DtAO6A54DeQNDAyoDGAMRAxQDIgNBA3gDxQPvA3sDLQMDA/IC1wKlAn8CYwJRAkUCPgI9AkECUgJ5ArYCqwKxAqgCnwKdAqACqQK7AukCAgMRAwkD6gLYApwCWwItAhAC/AHwAesB7AHyAf8BEQIrAkcCYQJ7Ao8CqwLcAioDngOnA7ADmAN1Az4DJwMXAw8DEQMeAzoDbgO9A/ADdwMoAwAD8ALXAqUCfwJiAk8CQwI9AjsCPwJQAnYCswKqAq4CoQKYApYCmwKnAr8C/gIOAxcD9gLZAswCkwJVAioCEAL/AfUB8gH2AQECFAImAjwCUgJqAoECmAK2AuMCKgOQA50DqwOZA3QDOQMiAxUDDQMPAxsDNwNrA7sD8QN3AyYD/gLuAtYCpQJ+AmECTQJBAjsCOQI9Ak4CdAKwAqgCqwKZApECkAKXAqgCyAINAxoDGQPoAswCwgKLAk8CJwIPAgAC+QH5AQACDwInAjkCSQJcAm4CgwKbArcC3AIfA38DlAOnA5cDcQM0Ax0DEgMLAw0DGgM3A28DwAPzA3kDJwP9AuwC1QKkAn4CYAJLAj8COQI3AjsCTAJxAqwCpwKnApECiwKMApUCqQLSAhEDHQMMA9wCwAK4AoQCSgIjAg0C/wH5AfsBBAIaAjICPwJPAmICcgKGApoCrwLJAg4DbQOMA6IDkwNtAy8DGAMNAwkDCwMYAzYDcQPBA/ADfAMpA/wC6wLVAqQCfQJgAksCPQI3AjUCOQJKAm4CqAKlAqACiwKFAocCkQKnAtQCCwMYAwAD0QK1Aq4CfQJHAiICDQIAAvoB+wEDAhoCLwI+Ak0CXwJvAoACkAKbArICAANaA4IDmwONA2kDLQMUAwkDBgMIAxMDLQNkA6oD4AN5AyoD/ALqAtgCqAJ/AmECSwI7AjUCMwI3AkcCbAKlAqICmgKEAn8CgQKLAqIC0AIDAxED9wLIAqwCpQJ3AkUCIgINAv8B+QH5Af4BDgIiAjQCRwJYAmcCdwKGAoICoQL2AjkDaQOTA4sDaAMxAxIDBQMBAwQDDAMeA0kDfAO/A2wDKQP9AukC3wKvAoUCZQJNAj0CMwIxAjQCRAJpAqICoAKUAn4CeQJ7AoYCnALJAvcCBQPuAsACpAKdAnECQgIgAgsC/QH1AfMB9gEAAhQCJAI6AlQCZAJ1AokCfwKdAvICMgNaA40DiwNpAzoDFAMDA/wC/gIGAxUDNANeA5YDbAMtAwID6gLeArkCjQJqAlACPgIzAi8CMgJCAmYCoAKcAo4CeQJzAnUCfwKWAsAC5QL1AuwCvAKfApQCaQI9AhsCBwL4AfAB7QHvAfUBCAIZAi4CSQJmAncCjwKPAqIC8gIuA0cDegOHA2cDRQMeAwAD9wL4AgADDwMoA04DfANuAzEDBAPqAtwCvwKSAm0CUgI/AjMCLQIvAj8CYwKcApgCiAJzAm0CbgJ3AowCsgLKAuAC6QK7ApgChQJbAjICFAIAAvIB6gHoAeoB8QH/ARMCKAJBAmQCewKQApACpAL0Ai0DJQNLA3QDYQNDAxwD+wLyAvIC/AINAyoDVAODA3cDOQMGA+gC2QK8ApACbAJRAj4CMgIsAi0CPAJgApgClAKCAm8CZwJnAm4CfgKaAqoCyQLVArEChwJsAkkCIwIIAvcB6wHkAeIB5AHrAfcBCAIgAjsCXAKFApcCiAKfAvgCLQMcAzgDYgNYAzwDEwP0AuwC7gL6AhEDPANwA6cDhQM/AwQD4wLUArMCiQJmAk0COwIwAioCKwI6Al0ClAKPAn0CawJjAmECZQJxAoUCjgK1AsMCngJuAkwCLwIPAvoB6wHhAdwB2wHdAeQB7wEBAhkCNAJVAoACpAKsArgCAAMwAxYDMQNaA08DNAMHA+wC5gLrAvoCFwNUA5ID0gOLAzUD+ALZAs0CqAJ/AmACSAI4Ai0CKQIpAjgCWgKQAooCeQJnAl4CWwJdAmUCdQJ9AqcCtwKKAlUCLQITAvsB6gHeAdcB0gHSAdUB3AHlAfkBEgIuAk4CeAKpAswC2wINAy8DDwMtA1QDRwMrA/wC5QLhAucC+QIaA2UDrQPuA4gDJQPrAs8CxQKeAngCWgJFAjUCLAInAigCNgJYAo4ChQJ1AmICWAJUAlUCWwJoAnECngKvAnwCQAIVAv0B6gHcAdEBygHHAccBywHRAdsB7gEHAiUCRwJwAqcC2AL4Ah0DKwMcAzoDUANAAyUD9QLfAtwC4wL1AhkDaQOzA/IDfwMUA94CxQK8ApkCcwJXAkICNAIqAiYCJgIzAlUCjAKBAnICXAJSAk0CTQJTAl8CZwKSAqQCbwIyAgMC7AHZAcsBwQG6AbYBtQG3Ab0BxwHSAeQBDAI/AmgCngLXAgEDKwM2AyEDPgNLAzoDHwPwAtoC1gLeAu8CEgNkA68D6ANnA/ICvwK7ArYClgJyAlUCQQIyAikCJAIkAjECUgKKAnsCbQJWAkwCRgJGAksCVgJdAoACkwJhAioC9gHfAc0BvwG1Aa4BqgGpAasBsAG4AcQB1gH7ATMCYAKVAtQCCgM3A0gDMQNCA0UDNAMYA+wC1ALRAtgC6gINA10DqQPbA0cD0AKlArQCsQKUAnACUwI+AjACJwIiAiICLgJPAocCdAJnAk8CRAI+Aj4CQgJMAlECcAKGAlsCKgLyAdcBxAG2AawBpQGgAZ8BoAGkAa0BuAHJAeUBGAJZAo0CywIGAzcDUQNAA0UDPgMqAw0D5gLQAs0C1ALoAh4DUgOWA9EDOQPTAqYCsAKsApECbQJQAjsCLQIkAiACIAIsAkwCggJuAmACSAI9AjcCNQI4AkECRQJdAngCXwI1AvsB3AHFAbUBqAGeAZkBlwGWAZsBpQGvAb8B2QEFAkcChQK/AvUCNgNXA0cDQwM2AyED/ALdAtACzgLVAugCGwNEA3kDwgNRA9wCqgKqAqMCigJmAkoCNwIpAiECHQIdAikCSAJ9AmcCVwI/AjQCLgIsAi4CNwI7AksCXAJbAkYCDwLsAdABvAGsAaEBmgGXAZYBmgGiAawBuwHQAe8BHgJhAqMC4gI2A14DSgM7AykDGQMGA/QC6wLvAvsCCQMeAz0DawOqA2gD+QK0ApMCfgJiAkMCOAIyAiYCHwIbAhsCJgJFAngCYgJRAjoCLwIkAiECIwIsAjYCKQIWAisCSwIlAgQC3wHEAbIBpQGdAZoBmQGcAaIBrQG7AcwB5AEGAjkCeAK2AhgDKwMNAxsDFAMGAwUDAgP8AvkC/gIDA/EC+gJBA5QDVAP1ArgCmQKEAmgCQgIxAiwCIgIcAhoCGgIlAkMCdQJeAkwCNgIsAiECHgIhAigC9gHaAc4B9wFBAioCDgLuAcsBswGmAaABoAGjAakBsQG8AcYB0AHgAfwBLAJnApsCFgMuAxEDIwMnAwwDAgMFAwED+gL2AvICzwKvAsgC9ALDApICfQJ6AnsCbQJJAjECJgIbAhgCFwIYAiACNAJZAkkCPwIzAi0CIgIhAh8CDAKsAaEBmwGuAR4CMQITAvIB0gG5AasBqQGtAbYBwwHaAfUBBgIMAvkB/wEzAoMCswK+AtwCGwMjAyQDCQPzAvEC+gLyAtcCtgKAAlMCVAJpAkMCKAIfAh0CGgIRAgkCCwISAhYCGAIYAhgCHAIkAjkCMgIwAi4CHQL7AeEBzAG5AW8BagFnAXEBtwEpAhQC7gHOAbkBsQG6Ac4B4gHuAfkBBAIVAigCJwIRAjYCcgJ1AjoCOAJZAqwC2gLHAqkClgKQAnwCVwI4AhYC+wHzAfMB4QHVAdABygHCAboBswG3Ab8BwwHKAdEB1wHaAd0B6gHfAcYBwAG4AaIBkgGEAXgBQAE7ATgBOgFeAaUB5gHoAc8BuQGtAbwB3wH3AQICEgIeAjACNQL/AcgBwAHOAdEBxwHHAc8B5wEeAjgCJQIYAgoC9gHeAcUBtQGpAZ8BlwGSAYwBhAF8AXcBcgFzAXkBfAF+AYIBhAGFAYMBggF/AXEBaAFtAWsBYgFZAU8BRwEUARABDgENARQBMAFJAWwBmwGjAZMBnAG1AbsBsgG6AccBpwFzAWMBZAFkAWYBaQFsAXABdAF6AYgBnwGwAbMBnAGHAX4BdgFwAWoBXwFVAU0BRQE/AToBPQFFAUkBRwFFAUUBRwFGAUQBQQE7ATMBMAEwATABLgEpASMBHgEYAe4A6wDpAOgA4ADcAOAA6QD5AAsBIwE0ATUBMAErASoBKwEnASUBJQElASYBJwEoASoBLAEvATIBNgE5AT4BPAE1ATwBRQFAATkBMQEpARwBEgENAQkBDAEYASABIAEdARoBGgEZARMBCAEAAf4AAQEDAQIB/wD8APkA9gDzAPAA0ADOAM0AzADKAMMAsQClAKIAowCoALEAugDBAMkA0QDZAOAA5gDqAO0A7wDuAOwA6QDkAN0A1gDNAMgAyQDLAM4A2gDpAO4A8QD1APcA+QD7APsA+QD2APMA7wDsAOgA5ADgANwA2ADVANYA2ADaANsA2gDYANcA1QDUANMA0QCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzALMAswCzAA=="],F:[-233.863,83.518,-233.863,83.518,-.32,.407,"JwEyAT0BRwFQAVcBXQFhAWQBZQFmAWUBZQFlAWYBZwFqAW4BdAF6AYEBigGTAZ0BpgGwAboBwwHLAdMB2QHeAeIB5AHkAeMB3wHZAdEBxwG7Aa0BnQGNAXsBaQFWAUQBMwEjARUBCAH9APUA7wDrAOoA7ADvAPUA/QAGARABGwEoATMBPgFIAVEBWAFeAWIBZAFkAWMBYgFfAVwBWwFcAV4BYgFoAW8BdwGAAYoBlAGeAakBswG9AcYBzgHVAdsB3wHiAeIB4QHeAdgB0QHHAbsBrQGeAY0BewFpAVcBRQE0ASQBFQEIAf0A9QDvAOwA6wDsAPAA9gD9AAYBEQEcASgBNAE/AUkBUgFZAV4BYgFkAWMBYgFeAVkBVAFQAU8BUgFXAV0BZAFtAXYBgQGLAZYBoQGsAbcBwAHJAdEB1wHcAd8B4AHgAd0B2AHQAccBuwGtAZ4BjgF8AWoBWAFGATQBJAEVAQkB/gD1AO8A7ADrAOwA8AD2AP4ABwESAR0BKQE1AUABSgFTAVoBXwFjAWQBYwFgAVwBVQFNAUcBRAFGAUoBUQFZAWMBbQF4AYMBjwGaAaYBsQG7AcQBzQHUAdkB3QHfAd4B3AHXAdABxwG7Aa4BnwGOAX0BawFYAUYBNQElARYBCQH+APYA8ADsAOsA7QDwAPYA/gAIARIBHgEqATYBQQFLAVQBWwFgAWMBZAFjAWABWwFUAUsBQgE8AToBPgFGAU8BWQFkAW8BewGHAZQBoAGrAbYBwAHJAdEB1wHbAd0B3QHbAdcB0AHHAbwBrgGfAY8BfgFrAVkBRwE2ASYBFwEKAf8A9gDwAO0A7ADtAPEA9wD/AAgBEwEeASsBNwFCAUwBVQFdAWIBZQFmAWQBYQFbAVQBSwFBATgBMgEzAToBRQFQAVwBaAF0AYEBjQGaAaYBsgG8AcYBzgHUAdkB3AHcAdsB1wHQAccBvAGvAaABkAF/AW0BWgFIATcBJwEYAQsBAAH3APEA7QDsAO4A8QD3AP8ACQEUAR8BLAE4AUMBTgFXAV4BYwFmAWcBZgFiAV0BVgFNAUQBOQEwAS4BMgE7AUcBVAFgAW0BewGIAZUBogGuAbkBwwHLAdIB2AHbAdwB2wHXAdEByAG+AbEBogGSAYABbgFcAUoBOAEoARkBDAEBAfgA8gDuAO0A7gDyAPgAAAEKARQBIAEtATkBRQFPAVkBYAFlAWkBaQFoAWUBXwFYAVABSAE+ATUBLwEuATQBPwFMAVoBaAF1AYMBkQGeAaoBtgHBAcoB0QHXAdoB3AHbAdgB0gHKAb8BsgGkAZQBggFwAV4BTAE6ASkBGgENAQIB+QDzAO8A7gDvAPMA+QABAQoBFQEhAS4BOwFGAVEBWwFiAWgBawFsAWsBaAFjAVwBVQFMAUQBPAE1ATEBMgE5AUUBVAFiAXEBfwGNAZsBqAG0Ab8ByAHQAdcB2wHdAdwB2QHUAcwBwQG1AaYBlgGFAXMBYAFOATwBKwEcAQ8BAwH6APQA8ADvAPAA9AD6AAIBCwEWASIBMAE8AUgBUwFdAWUBawFuAXABbwFsAWcBYQFZAVIBSgFDAT0BOAE1ATgBQQFPAV4BbQF8AYsBmQGmAbMBvgHIAdAB1wHbAd4B3gHbAdYBzgHEAbgBqgGZAYgBdgFjAVEBPwEuAR8BEQEFAfwA9QDxAPAA8QD1APsAAwEMARgBIwEyAT4BSgFWAV8BaAFuAXIBcwFzAXABbAFmAV8BWAFQAUoBRAFAAT0BPQFCAU0BWwFrAXsBigGYAaYBswG+AcgB0QHYAd0B4AHgAd4B2QHSAcgBvAGuAZ4BjAF6AWcBVAFCATEBIQETAQgB/gD3APMA8QDzAPYA/AAEAQ4BGQElATMBQAFNAVgBYgFrAXEBdgF4AXgBdQFxAWwBZQFeAVcBUQFMAUgBRgFFAUgBTgFaAWoBewGKAZkBpgGzAb8BygHTAdoB3wHiAeMB4QHdAdYBzQHBAbMBowGRAX8BbAFZAUYBNQElARcBCgEBAfoA9QDzAPQA+AD9AAUBDwEaAScBNgFDAU8BWwFmAW4BdQF6AX0BfQF7AXgBcgFsAWQBXQFXAVMBUAFPAU8BUQFVAV4BbAF8AYwBmwGoAbUBwQHMAdUB3QHiAeYB5wHmAeIB3AHSAccBuQGpAZcBhQFxAV4BSwE5ASkBGgEOAQQB/AD3APUA9gD6AP8ABwERARwBKQE4AUUBUgFeAWkBcgF6AX8BggGDAYIBfwF6AXMBawFjAV0BWQFYAVgBWQFbAV8BZwFyAYEBkAGeAasBuAHEAc8B2AHgAeYB6gHsAewB6AHiAdkBzgHAAbABngGLAXgBZAFRAT8BLgEfARIBBwH/APoA+AD5APwAAQEJARMBHgErATsBSAFVAWIBbQF3AX8BhQGJAYoBigGHAYIBfAFzAWoBYgFfAV8BYQFjAWcBawFxAXsBhwGVAaIBrwG8AccB0gHcAeQB6wHwAfIB8gHvAeoB4gHWAckBuQGnAZQBgAFrAVgBRQEzASQBFgELAQMB/gD7APsA/gAEAQwBFgEhAS4BPgFMAVkBZgFyAXwBhAGLAZABkgGSAZABjAGFAX0BcwFrAWcBaAFqAW4BcgF2AXwBhAGPAZsBqAG0AcABywHWAeAB6QHwAfYB+QH6AfgB8wHrAeAB0wHDAbEBnQGJAXQBXwFMAToBKgEcARABBwECAf8A/wACAQcBDwEYASQBMQFCAVABXQFrAXcBgQGLAZIBlwGaAZsBmgGXAZEBiQGAAXgBcwFyAXQBeQF9AYEBhwGOAZcBogGtAbkBxAHQAdsB5QHuAfYB/QEBAgMCAgL+AfcB7AHfAc4BvAGoAZMBfQFoAVQBQQEwASEBFgEMAQYBAwEDAQUBCgESARwBJwE0AUYBVAFiAXABfAGHAZEBmQGfAaMBpQGlAaIBngGXAY8BhwGBAX4BfwGCAYYBigGQAZYBnwGoAbMBvgHJAdQB3wHqAfQB/QEEAgoCDQINAgoCBAL6AewB3AHJAbQBngGHAXEBXAFJATcBKAEbARIBCwEIAQcBCQEOARYBIAErATgBSwFZAWcBdQGCAY4BmAGgAacBrAGvAbABrgGrAaUBnQGUAY0BiQGIAYkBjAGRAZcBnQGlAa4BuAHCAc0B2AHkAe8B+gEEAg0CFAIZAhoCGQITAgoC/AHrAdcBwQGqAZIBewFlAVEBPwEvASIBGAERAQ0BDAEOARMBGgEkATABPQFQAV8BbQF8AYkBlQGfAagBrwG1AbgBugG6AbgBtAGsAaABlQGRAY8BjwGSAZYBnAGjAaoBsgG8AcYB0AHcAegB9AH/AQsCFgIfAiUCKQIpAiQCGwINAvwB5wHPAbcBngGGAW8BWgFHATYBKQEeARcBEwESARMBGAEfASkBNQFCAVYBZQF0AYMBkAGdAacBsAG3Ab0BwQHDAcQBxQHGAb0BqwGaAZcBlQGVAZcBmwGhAacBrgG2Ab8ByAHTAd8B6wH4AQUCEgIfAioCMwI5AjoCNwIvAiACDgL3Ad4BxAGqAZABeAFjAU8BPgEwASYBHgEZARgBGQEeASUBLwE7AUgBXQFsAXwBiwGYAaUBsAG4Ab8BxAHIAcoBywHNAdABxwGxAZ8BnAGbAZsBnAGgAaUBqwGxAbgBwQHKAdQB4AHtAfsBCQIYAicCNQJBAkoCTgJMAkQCNQIgAggC7QHRAbUBmwGCAWwBWAFHATgBLQElASABHwEgASUBLAE2AUEBTwFlAXUBhAGTAaEBrgG5AcEBxwHLAc0BzgHNAcsBzAHEAbYBqgGiAaABoAGhAaQBqAGtAbMBuQHBAcoB1AHgAe4B/AENAh4CLwJAAk8CWwJiAmMCWwJLAjMCGAL7Ad0BwAGlAYsBdQFgAU8BQAE1AS0BKAEmASgBLAEzAT0BSQFWAW4BfgGOAZ0BrAG4AcMBywHQAdIB0gHQAcsBxAG/Ab0BvAGyAaQBoQGjAaUBpwGrAa8BswG5AcAByQHTAd8B7AH8AQ4CIgI2AksCXgJtAnkCfgJ3AmMCRgImAgcC6AHKAa4BlAF9AWkBVwFJAT0BNQEwAS8BMAE0ATsBRQFRAV8BdwGIAZgBqQG3AcQBzgHVAdkB2QHXAdEByQG9Aa8BpgGnAaMBoQGjAaYBqAGqAawBrwGzAbgBvgHFAc8B2wHpAfoBDgIkAjsCVAJrAoACkQKcApYCfAJWAjECDwLwAdIBtgGcAYUBcQFgAVEBRgE+ATkBNwE5AT0BRAFOAVoBaAGCAZMBpAG1AcQB0QHbAeEB4wHiAdwB0gHGAbcBpgGWAZUBnQGkAacBqAGpAasBrAGuAbEBtQG6AcEBygHVAeMB9QEKAiMCPgJbAngCkwKqArUCqgKJAloCMwISAvQB2AG9AaQBjQF5AWgBWgFPAUcBQgFBAUIBRgFNAVcBYwFyAYwBngGxAcMB0wHgAeoB7wHvAeoB4AHQAb8BsAGjAZcBlwGgAacBqgGrAasBqwGrAawBrgGwAbQBugHCAcwB2gHsAQMCHgI9AmAChQKpAsICxAKwAoYCUgIsAhAC9QHbAcIBqgGUAYEBcAFjAVgBUQFMAUoBTAFQAVcBYQFtAXwBmAGrAb4B0QHiAfAB+gH+AfwB9AHnAdQBvgGoAaABmAGXAZ0BpQGrAa0BrAGpAagBqAGpAasBrQGxAbcBwQHOAeAB9wEUAjcCYQKSAsQC2ALLAq4CgwJPAicCCwLyAdwBxgGwAZsBiAF4AWsBYQFaAVYBVAFWAVoBYQFrAXcBhgGjAbcBzAHgAfIBAgINAhECCwIBAvUB4wHLAa4BrQGkAZ8BnwGkAasBrgGqAaYBpAGkAaQBpAGlAacBqwGzAcAB0QHoAQYCLAJcApkC1wLiAscCpgJ/AlACJAIAAucB1wHJAbYBoQGPAX8BcwFqAWMBYAFfAWABZAFrAXUBggGRAa8BxAHZAe8BBAIXAiUCKQIfAg8C+wHlAcwBsAGyAagBogGhAaIBqAGqAaUBoQGfAZ4BnQGdAZwBnQGgAacBswHEAdoB9wEcAk0CkQLTAtwCuwKWAnECRgIbAvsB3gHRAdEBwAGpAZUBhQF6AXIBbAFpAWkBawFvAXYBfwGMAZwBugHQAeYB/QEVAi8CRQJGAjACEwL0AdUBuwGiAaIBmAGVAZMBkgGYAZwBmgGZAZgBmAGXAZUBlAGUAZcBngGpAbgBzQHoAQoCNQJzArcCyAKnAnoCVgIvAgkC8wHUAckB0QHGAbIBnQGKAYABeQF1AXMBcwF1AXkBfwGJAZYBpgHDAdoB8QEIAiYCSAJbAlACMAIJAuIBvAGiAZABigGCAYABfwF+AYQBigGOAZEBkgGSAZEBjwGNAY0BjwGWAaABrgHBAdkB9QEWAksCjAKmAokCWAI4AhAC6gHcAcABugHCAb4BswGhAY4BhQF/AXwBewF8AX4BggGIAZEBngGuAcYB3QH0AQ8CMgJSAlcCQQIaAvIBywGpAZYBiwGDAXsBdwF0AXUBegGAAYYBigGMAYwBiwGJAYcBhwGKAZABmQGlAbQByAHeAfUBIwJeAngCYgI1AhUC7wHIAb4BqAGnAa8BrwGpAZ0BjwGIAYQBgwGDAYQBhwGKAZABmAGiAbEBxgHZAfIBEQIxAkMCOwIeAvkB1gG3AZ8BkgGIAX8BeAF0AXEBcgF1AXsBgQGFAYcBhwGHAYUBgwGCAYUBigGRAZoBpwG3AcgB3gEJAjcCRwI1AhQC9gHXAbMBpwGcAZsBngGeAZsBlAGOAYkBiAGIAYoBjAGOAZABlQGbAaUBswHKAdYB6QEBAhECFgIMAvMB2AHBAawBmgGOAYQBfAF2AXIBcAFwAXMBeAF9AYEBgwGDAYMBgQF/AX8BgAGEAYoBkgGeAawBugHRAfIBDwIRAgIC8wHiAcgBqQGgAZoBlQGVAZMBkAGNAYoBiAGJAYwBjwGSAZQBlAGWAZoBpgG5AcEByAHNAdMB0gHRAc0BwQG0AasBnwGVAYwBggF7AXYBdAFyAXMBdQF4AXwBfgGAAYABgAF/AX0BfQF+AYEBhwGQAZsBpQGtAbsBywHVAdIBxgG9AboBqwGUAZABjwGNAYwBigGHAYYBhQGGAYgBjQGSAZUBlQGTAZIBlAGfAbIBpAGnAaQBnAGSAZMBlAGPAYwBjwGNAYoBhgGAAXsBeAF3AXYBdwF4AXkBewF8AX0BfQF9AXwBfAF8AXwBfgGCAYoBkQGVAZgBnQGiAaQBowGbAZcBoAGZAYgBggGEAYQBggGAAX8BfwF/AYEBgwGIAY0BjwGOAYoBiAGIAYwBmAF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AXkBeQF5AQ=="],G:[-230.458,85.359,-229.97,85.458,-.49,.349,"vwCwAKQAnACZAJsAogCuAL4A0QDmAPsAEAEjATQBUgHXAdgB3gHpAd4B2AHWAdkBzQHFAcIBrQGeAZMBjQGLAYwBkQF7AWsBXwFXAVMBUgFUAVoBYwFwAYMBmwGTAY4BjgGRAZgBpAG0AcsBTAE/ATkBMQElARcBBwH1AOMA0AC/ALAApACcAJkAmwCiAK4AvgDRAOYA+wAQASMBNAF2AdoB3QHjAe4B4wHcAdsB2wHPAccBxAG0AaQBmQGTAZEBkgGWAYIBcQFlAV0BWQFYAVoBYAFpAXcBigGdAZYBkQGRAZQBmwGnAbgBygFvAT8BOQExASUBFwEHAfUA4wDQAL8AsACkAJwAmQCbAKIArgC+ANEA5gD7ABABIwFCAZkB3QHiAekB8gHnAeEB3wHcAdEByQHGAboBqgGgAZkBlwGYAZsBiQF4AWsBYwFfAV4BYAFmAW8BfQGQAZ8BmQGUAZQBlwGeAaoBuwHKAZIBPwE5ATEBJQEXAQcB9QDjANAAvwCwAKQAnACZAJsAogCuAL4A0QDmAPsAEAEjAV0BvAHgAegB7gH3AesB5QHjAd0B0wHMAcgBwQGxAaYBnwGdAZ4BngGPAX4BcgFpAWUBZAFmAWwBdgGEAZcBoQGcAZcBlwGaAaEBrQG+AckBpgFZATkBMQElARcBBwH1AOMA0AC/ALAApACgAKIApQCqALIAvgDRAOYA/AAQATkBeQHMAeMB7QHzAfgB8AHpAegB3gHWAc4BywHHAbcBrAGlAaMBpAGeAZYBhQF4AW8BawFqAWwBcgF8AYoBngGiAZ8BmgGaAZ0BpQGxAcIByAGrAXQBOQExASUBFwEHAfUA4wDQAL8AsACsAKwArgCyALcAvwDJANcA6QABASIBUAGVAdEB5QHvAfUB+AH0Ae4B7AHgAdcB0AHNAcgBvgGyAawBqQGkAZ8BmgGLAX4BdQFxAXABcgF4AYIBkQGhAaQBogGdAZ0BoAGoAbQBxQHIAbABhgFNATABJQEXAQcB9QDjANAAvwC6ALgAuAC6AL4AxADMANcA5QD5ABMBNgFoAbEB1QHlAe8B9gH4AfcB8gHuAeEB2AHSAc8ByAHAAbkBsgGrAaUBnwGbAZEBhAF7AXcBdQF4AX4BiAGXAaIBpgGlAaABoAGjAasBtwHIAccBtAGMAWQBMwElARcBBwH1AOMA0ADKAMYAxADEAMYAygDQANkA5QD0AAkBJAFKAX8BwQHWAeUB7wH2AfgB+AH0Ae8B4gHaAdQB0QHJAcEBuQGyAawBpgGgAZwBmAGKAYEBfQF7AX4BhAGPAZwBogGoAagBowGjAaYBrgG6AcwBxgG5AZEBbwFHASUBFwEHAfUA4wDQANYA0gDQANAA0gDWAN0A5gDyAAMBGQE2AV4BlgHCAdYB5QHwAfYB+QH4AfUB8AHjAdsB1gHSAcoBwgG6AbMBrQGnAaEBnQGZAZEBiAGDAYEBhAGKAZUBnQGjAakBqwGnAaYBqQGxAb0BywHFAb0BlQF1AVsBNAEXAQcB9QDlANwA4gDeANwA3ADeAOIA6QDzAAABEgEpAUgBcgGqAcMB1gHmAfAB9wH5AfgB9QHwAeQB3AHYAdMBywHDAbwBtQGuAagBowGeAZoBlwGOAYkBhwGKAZABmgGeAaQBqgGuAaoBqQGsAbQBwQHKAcUBwgGZAXoBYAFGAScBEQH/APIA6QDuAOoA5wDmAOEA5QDvAAABDgEhATkBWQGGAasBwwHXAeYB8QH3AfoB+QH2AfEB5gHdAdkB1AHMAcUBvQG2AbABqgGlAaABnAGZAZQBjgGNAZABlgGbAZ8BpQGrAa8BrQGsAa8BtwHEAcoBxAHDAZ0BfgFkAVABNwEfAQ0B/wD1APoA9gDxAOYA4gDmAPEAAgEaAS8BSQFrAZABrAHEAdgB5wHyAfgB+wH6AfcB8gHnAd4B2wHWAc4BxwG/AbgBsgGsAacBogGeAZsBmAGUAZMBlgGZAZwBoQGmAawBsQGwAa8BswG6AccByQHDAcIBoQGCAWkBVQFGAS4BGwEMAQIBBwECAfEA5wDjAOcA8gAEARsBNwFVAXQBkgGtAcUB2QHoAfMB+QH8AfsB+QH0AegB4AHcAdgB0AHJAcIBuwG1Aa8BqgGlAaEBnQGbAZoBmQGaAZsBngGiAacBrQGzAbMBsgG2Ab4BygHIAcMBwQGmAYYBbgFZAUoBPQEpARoBDgETAQIB8gDoAOUA6QD0AAYBHQE5AVcBdgGUAa8BxwHbAeoB9AH7Af4B/QH6AfYB6QHhAd0B2wHTAcwBxQG+AbgBsgGtAagBpAGhAZ4BnAGcAZwBngGgAaQBqQGvAbUBtgG1AbkBwQHOAcgBwgHAAaoBigFyAV4BTgFDATYBJwEbARYBAgHzAOkA5gDrAPcACQEgATwBWgF5AZcBsgHJAd0B7AH3Af0BAAL/Af0B+AHrAeIB3gHeAdcB0AHJAcIBvAG2AbEBrAGoAaUBogGgAZ8BnwGhAaMBpwGrAbEBtwG5AbgBvAHEAdEBxwHBAcABrgGOAXUBYgFTAUcBPwE0AScBFgEDAfQA6wDpAO4A+gAMASQBQAFeAXwBmgG1Ac0B4AHvAfkBAAICAgICAAL6AewB4wHfAeAB2wHUAc0BxwHBAbsBtgGxAa0BqQGmAaQBowGjAaQBpgGpAa4BswG5AbwBuwG/AccB0QHGAcABvwGyAZIBeQFnAVcBSwFDAT8BLQEWAQMB9QDtAOwA8QD+ABABKQFEAWMBgQGeAbkB0QHkAfMB/QEDAgYCBgIDAvsB7QHkAeEB4gHgAdkB0wHNAccBwQG8AbcBsgGuAasBqQGnAacBqAGqAa0BsQG2AbsBvwG+AcIBygHQAcUBwAG+AbYBlQF9AWoBWwFQAUgBQwEsARYBBAH3APAA7wD1AAMBFgEvAUsBaQGHAaQBvwHWAekB9wEBAggCCgIKAggC/AHuAeYB4gHjAeYB3wHZAdMBzQHHAcIBvQG4AbQBsQGuAawBrAGsAa0BsAG0AbkBvAHCAcEBxQHNAc8BxQG/Ab4BugGZAYABbQFgAVQBTAFDASsBFgEFAfkA8wD0APsACQEdATYBUgFwAY8BqwHGAd0B7wH9AQcCDQIQAg8CDQL+AfAB5wHjAeQB6gHmAeAB2gHUAc4ByQHEAb8BugG3AbQBsgGxAbEBsgG0AbgBvAG+AcUBxAHIAdABzgHEAb4BvQG+AZ0BhAFxAWMBWAFQAUEBKgEXAQcB/QD4APoAAwESASYBPwFcAXoBmAG1Ac8B5QH3AQUCDgIUAhYCFQITAv8B8QHoAeQB5QHrAe0B5wHiAdwB1gHRAcsBxgHCAb0BugG4AbYBtgG2AbgBuwG+AcABxgHHAcsB0wHOAcMBvQG8Ab8BoQGHAXQBZgFcAVQBQAEqARkBCwECAf8AAgEMARwBMQFLAWgBhgGkAcAB2QHvAQECDgIXAhsCHQIcAhQCAALyAekB5QHmAewB9AHvAeoB5AHeAdkB0wHOAckBxAHBAb4BvAG7AbwBvQHAAcABwgHIAcoBzgHXAc0BwgG9AbsBvgGlAYsBeAFpAWABVwFAASsBHQEQAQkBCAENARgBKQFAAVoBdwGUAbIBzgHnAfgBBQIYAiECJQImAiQCFQIBAvMB6gHnAegB7QH3AfgB8wHtAecB4QHbAdYB0QHMAccBxAHCAcEBwQHCAcQBwgHEAcoBzQHRAdkBzAHCAbwBuwG+AagBjwF7AW0BYwFXAUEBLQEjARgBEwEUARsBKAE6AVEBbAGJAaYBwwHfAfMB+wEIAhsCLQIwAjACLQIXAgMC9AHsAegB6QHuAfkBAQL7AfYB8AHqAeQB3gHYAdMBzgHLAcgBxwHGAccBxgHDAcYBzAHRAdQB2wHLAcEBuwG6Ab0BrAGSAX4BcAFmAVgBRAExASwBIwEhASQBLQE7AU8BZwGBAZ4BvAHYAesB9gH+AQsCHgI5AjwCOgI0AhgCBAL2Ae0B6QHqAfAB+gEGAgQC/gH4AfIB7AHjAd4B2gHVAdEBzgHNAcwBzQHIAcUBxwHOAdQB1wHaAcsBwAG7AbkBvAGwAZYBggFzAWkBXAFJATgBOAEyATIBOAFDAVMBaAGAAZsBuAHUAeMB8AH5AQECDgIhAjwCSQJGAjUCGQIFAvcB7gHqAesB8QH8AQkCDAIHAgEC+gHyAecB4gHgAdsB1wHUAdIB0gHQAckBxwHJAdAB1wHaAdkBygHAAboBuQG7AbQBmQGFAXcBbAFjAVIBQwFJAUYBSAFQAV4BcAGGAZ8BugHVAeEB6AH0AfwBBAIRAiUCPwJYAlICNgIbAgYC+AHvAesB7AHyAf0BCwIUAg4CCAIBAvYB7AHmAeYB4QHdAdoB2AHXAdIBywHJAcsB0gHaAd4B2QHJAb8BuQG4AbsBuAGdAYkBegFvAWkBXgFRAV4BXgFjAW4BfgGSAaoBwwHdAeMB5gHtAfkB/wEHAhQCKAJDAmYCXQI4AhwCCAL5AfEB7QHuAfMB/gENAhoCFQIOAgcC+wHwAesB6gHmAeIB3wHdAd0B1AHNAcsBzQHUAd0B4QHYAcgBvgG4AbcBugG8AaABjAF9AXMBbAFpAWQBcAF2AX8BjQGgAboBzAHfAeoB6AHqAfIB/gECAgoCFwIrAkYCagJeAjkCHQIJAvsB8gHuAe8B9QH/AQ8CHwIZAhMCCwL/AfUB7wHvAeoB5gHkAeIB4gHWAc8BzQHPAdUB4AHkAdcByAG9AbgBtgG5Ab8BpAGPAYABdgFvAWwBbQGDAYkBkwGjAbgB1QHuAQUCAAL9AQACCAIPAhICGgIpAj4CWwJ3Ak8CLAIRAv4B8AHnAeQB5QHqAfQBBAITAhwCFgIAAvEB5wHiAeIB5gHoAegB5wHbAdAByQHHAckBzwHbAeMB3wHPAcQBvgG9AcAByAG7AaQBlAGIAYEBfgF/AZoBoQGtAb4B1wH3ARsCJAIbAhkCHAIkAiMCJwIwAj8CVgJ1Am4CQgIgAgcC9AHnAd8B3AHdAeIB7AH7AQkCGQIIAvQB5gHcAdgB1wHbAeEB5AHoAdcBzAHFAcMBxQHMAdcB5QHpAdkBzgHIAcYBygHRAdgBvwGsAZ8BlwGUAZUBuAHCAdAB5AEAAiYCWgJKAkACPQJAAkECPwJCAkwCXQJ2ApgCYQI4AhgCAALuAeEB2QHWAdcB3AHlAfMBAQIRAv0B6gHdAdQBzwHPAdIB2gHeAeUB1QHKAcQBwgHEAcoB1QHkAfMB5wHbAdUB1AHXAd8B7AHiAc0BvgG1AbEBsgHkAfEBAgIaAj0CVgJrAngCdQJyAnICaAJmAmoCdQKAAo8CggJUAjACEgL7AekB3QHWAdIB0wHYAeEB7wH8AQ0C9QHjAdYBzQHJAcgBzAHTAdsB4gHWAcsBxQHDAcUBywHWAeUB+gH7Ae8B6QHnAeoB8wEBAhYC/QHrAeAB3AHdAScCOwJVAlkCYwJ0AoYClAKoAsUCrAKaApACiwKNApYCjAJvAkYCJQIMAvgB6QHdAdYB0wHUAdgB4QHvAfoB9wHuAd4B0gHKAcYBxQHJAdAB2wHiAdwB0QHLAckBywHRAdsB6wEAAhsCDgIFAgICBAIKAhYCIgIcAhQCEQITAhoCTQJhAnMCiAKVAqgCtwLFAssCvwKyAqsCqQKsArQCmQKEAmICPQIfAgcC9QHoAd8B2gHYAdoB3wHoAfUB6wHkAeEB3AHTAcwByAHIAcsB0gHdAeoB6gHgAdkB1wHZAd8B6gH0Af0BCQIXAiUCIQIjAioCNwI6AjMCMgI1AjcCPwKXAqACrwLGAuUCDgP3AucC1wLHArwCtQKyAqMClwKPAooCYAI+AiMCDgL+AfEB6QHkAeAB3gHfAeIB4QHcAdgB1gHWAdgB1gHTAdQB2AHfAeoB+AELAv4B9AHtAegB5wHpAe0B9AH/AQ0CGwIsAkACWQJ4AmwCZQJkAmgCcQKBArICtgLXAvoCHQMkAy8DDwPzAtgCwAKqApgChwJ6AmwCVwJEAjMCIAIPAgIC9wHvAekB5QHjAeQB4wHcAdgB1QHVAdYB2gHfAeYB7wH7AfgB9wH3AfkB/QH+AfgB9QH0AfUB+QH/AQcCEwIhAjMCRAJYAnACjQKKAosCkAKXAqMCsAKHAqECxwK/ArcCrwKnAqACmAKRAosCewJsAl4CUQJGAjwCMwIrAiUCHwIbAhgCFgIVAg0CBgIAAvwB+QH1AfMB8gHxAfIB8wH1AfgB/AEBAgcCCgIMAhACFAIaAiECKQIyAjoCQAJIAlICXgJsAnsCiAKbArcC1gL0Au0C5wI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4AjgCOAI4Ag=="]};var folds={B:[[6,29,41],"9QiSNuRUBAmWNqpUHwmeNktUPgmoNttTXgmxNmdTfwm7NvNSnwnFNn5SvwnPNgpS3wnYNpZRAAriNiFRIArsNq1QQAr1NjlQYQr/NsRPgQoJN1BPoQoSN9xOwgocN2dO4gomN/NNAgsvN39NIws5NwpNQwtDN5ZMYwtNNyJMhAtWN61LpAtgNzlLxAtqN8RK5QtzN1FKBAx9N+BJHwyFN31JNAyLNzNJQAyPNwhJRAyQN/hIRAyQN/hIRAyQN/hIRAyQN/hIRAyQN/hIRAyQN/hIRAyQN/hIRAyQN/hIRAyQN/hI"],D:[[4,31,40,54],"dgf/O/dOSmZwB/874k5WZmUH/zu+TntmWQf/O5BOyGZMB/87YE42Zz8H/zs6TqxnMgf/OyVOE2glB/87Hk5faBgH/zsaToJoDAf/Ow5OYGj/Bv87+03xZ/IG/zviTVxn5Qb/O8lN5WbYBv87sU2sZssG/zueTaFmvgb/O41NpWaxBv87fk2rZqQG/zttTbJmlwb/O1xNuGaKBv87TU2/Zn0G/ztETcdmcAb/OzxN32ZjBv87KE0fZ1cG/zvrTJBnSgb/O3tMAmg9Bv87D0wpaDIG/zv1S+hnKgb/Oy5MbGclBv87ckz5ZiMG/zuRTLpmIwb/O5FMumYjBv87kUy6ZiMG/zuRTLpmIwb/O5FMumYjBv87kUy6ZiMG/zuRTLpmIwb/O5FMumYjBv87kUy6Zg=="],E:[[5,15,24,39,55,0],"ighAH1AumUuhZ5D/kggtH0gumkujZ7v/owgNHzsun0uvZ9X/tAjoHiwuqUvaZ7j/tAjBHhwuuUszaGz/nQibHgsuz0unaAT/eAh0Hvst5ksLaZ/+VQhNHust+EtDaV3+OwgmHtst+0tTaUH+MQgDHsst8EtKaU3+Owj7Hbst3Us3aZ3+UAhBHqotzUspaU7/Ygj0Hpotx0slaTQAbQjIH4otxUspafQAfQgaIHotsUsraWEBkQiKH2otZEslaZABmwhrHlotzkoXaaEBkwhjHUotG0oHaY8BkwjIHDktokn/aCcBzgiAHCktoUkAaUYAaQlVHBktD0oFaSH/QgouHAktpUoAaS7+BQsHHPksFEvqaKz9fQvgG+ksOEu/aH79uAu6G9gsJkuLaG39zwuUG8ksAUtdaGD9qwtzG7ss1UpEaFX9GwtbG7EsmUpCaE39KApMG6ssT0pIaEj9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9WglHG6ksFkpMaEb9"],C:[[26,44,57],"rjEiVHhwtDEqVGxwvTE4VFlwyDFIVENw0zFZVCtw3jFqVBBw5zF5VPFv7zGGVMdv9DGQVJJv+DGZVFJv/DGjVApvATK0VLJuCDLOVERuDjLyVMNtDjIbVTptBTJDVbhs8TFnVUls1jGIVfJruDGnVbJrnjHDVYZriDHdVWFreDHzVTZrajEIVvxqXjEdVrNqUTEyVmFqRDFIVg9qOTFeVsVpMDFlVo5pKjFTVm9pKDE5VmNpKDE5VmNpKDE5VmNpKDE5VmNpKDE5VmNpKDE5VmNpKDE5VmNpKDE5VmNpKDE5VmNp"]};var bank2={x:-235.9,z:73.6,step:.1,w:152,d:148,data:"gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDu7u/v7+/v7+/v7+/u7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v7+/v8PDx8fLy8vLy8vLy8fDv7+/ugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7u7v7+/w8PHy8vLz8/T19vb29vb29vb18/Ly8e/v7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7u7+/v8PHy8vPz9PX29/f3+Pn6+vv7+/v6+fj39vXz8vHv7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7u7v7/Dx8vP09fb29/f4+fr7/Pz8/f7+//////79/Pv6+Pf18/Hv7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7+/v8PHy8/X29/f4+vv7/P39/v8AAAEBAQICAgICAQD//v37+vj28/Hv7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7+/w8fL09fb3+Pr7/Pz9//8AAQECAwMEBAQFBQUFBQUEAwMBAP79+vj28/DugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7u/w8fP09vf4+vv8/f8AAQECAwQFBQYGBwcICAgICAgIBwcGBQQDAf/9+vj18e+AgICAgICAgICAgICAgICAgICAgICAgICA7u7v7+/v7+/v7+7ugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7u7v8fP09vf5+vz9/wABAgQEBQYHCAgJCQoKCwsLCwsLCwoKCQgHBgUDAf/8+fby74CAgICAgICAgICAgO7u7+/v7+/u7oCAgO/v8fHy8vLy8vLx8O/vgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/v8PL09ff5+/z+/wECAwUGBwgJCgoLDAwNDQ4ODg4ODg4NDQ0MCwoIBwUDAf769vLvgICAgICAgICAgO/v7/Dx8vLy8fDv7+/w8PLz9fb29vb29vXz8vDvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8PHz9ff4+vz+AAEDBAYHCAkKCwwNDg8PEBARERESEREREBAQDw4NDAoIBwQC//v38u+AgICAgICAgIDv8PHy9PX29vb19PPy8vP09ff4+vr7+/r5+Pb08vDw74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8PDy9Pb4+vv9/wEDBQYICQoLDQ4PEBESEhMUFBQUFRUVFBQTExISEQ8ODAoIBQMA/Pfz8ICAgICAgICA7/Dy9Pb3+Pn6+vn49/f39/j5+vv9/////v37+ff18/Lw8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPDw8vT2+Pr9/wEDBQYICQsMDQ8QERITFBUWFxcYGBgYGBgXFxYWFRQTEQ8NCwkGAwD89/PwgICAgICAgO/w8vT2+Pr8/f7+/fz7+/v7/P3+/wECAwMCAP77+fj29PLw7++AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDw8PL09/n7/QACBAYICgsNDhAREhMUFhcYGRkaGxsbGxwbGxoaGRgXFhUTEQ8MCQYDAPv38++AgICAgIDv8PL09vn7/f8BAgIBAAAAAAABAgIDBQYHBwUDAf79+/n39fPx8O+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7/Dy9Pf5/P4AAgUHCQsNDhARExQVFxgZGhscHR4eHx8fHx4eHR0cGxoYFhQSDw0KBgP/+/fy74CAgICA7/Dy9Pf5+/0AAgQFBgUEBAQFBgcHCAgJCgsKCAYEAgD+/Pn39vTy8O/ugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/w8vT3+fz+AQMFCAoMDhARExUWFxkaGxwdHh8gISEhISEhISEgHx4dHBoYFRMQDQkFAv769vLvgICAgO7v8vT2+fv9AAIFBwgJCQgJCgoLDQ0NDQ0ODg0LCQgGBAH//fv59/Ty8e/vgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7/H09/n8/gEEBggLDQ8RExUWGBkbHB0eICAhIiIjIyMjIyMjIyIhIB8dGxgWEw8MCAUB/Pn18e+AgIDu7/Hz9vj7/QACBQcJCwwNDQ0PEBESEhISEhISEQ8NDAoIBQIA/vv59/X08vDv7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPDw8/b4+/4BBAYJDA4QEhQWGBkbHB4fICEiIyMkJCUlJSUlJSUkJCMiIB4cGRYSDwsHAwD7+PTx7oCA7u/x8/b4+/0AAgUHCQsNDxAREhQVFhYXFhYWFhUUExEQDgwJBgQB/vz6+Pb08vHv74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8PL19/r9AQQHCQwPERMVFxkbHR4fISIjJCUlJSYnJycnJycnJiYlJCMhHxwZFREOCgYC/vv38/DugIDu8PP1+Pr9AAIFBwkMDhASExQWFxgYGBgYGBgYGBcWFRQSEA0KCAUCAP37+ff18/Hw74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/x9Pf5/QADBwoMDxIUFhgaHB4gISIjJCUmJycoKCkpKSkpKSgoJyYlIyEfHBgUEA0JBQH9+fby8ICA7u/y9ff6/P8CBQcJDA4QEhQWFxgZGRkaGhkZGRkZGRgYFxUTEQ4MCQYDAf78+vj29PLw74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDu8PP2+fz/AgYJDQ8SFRcaHB4fISMkJSYnKCkpKSoqKysrKysqKikoJyYkIh8bFxMQDAgEAPz49PHvgIDv8fP2+fz/AgQHCQwOEBIUFhgZGRoaGhsbGhoaGhoaGRkYGBYUEg8NCgcEAv/9+/j29PLw74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/x9Pf7/gEFCQwQExUYGh0fISMkJicoKCkqKywrLCwtLS0tLCwrKikoJiQhHhoWEg8LBwP/+/fz8O+A7/Dy9fj7/gEEBgkLDhASFBYYGRoaGxsbHBwcGxsbGxsaGhkZGBcVExEOCwgGAwD9+/n39PLw8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8PL2+fwABAgMDxIWGRseICIkJicpKiorKywtLi4uLi8vLy4uLSwrKigmIyEdGRURDgoGAv769vPwgO7v8fT3+v0AAwYJCw0QEhQWGBkaGxscHBwdHRwcHBwcGxsbGhoZGBgWFBEPDAkGAwD9+/n39PPx8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/w8/f7/gIHCw8SFRkcHyEkJicpKiwtLS0uLzAwMDAwMDEwMDAvLSwqKCUjIBwZFBANCQUB/fn18u+A7vDz9vn8/wIGCAsNEBIUFhgZGhscHB0dHR4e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BwsQFBcZGxweHyEiIyQkJSYnKCkqKywtLS0tLCsqKSgnJiUkIiEgIB8eHRwbGhkYFxUSDwwJBQL++/j18vCAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8fX5/QEFCAwPEhMUgICAgICAgICAPz8/Pz8/Pz89Ojg1MjAtKyglIyAdGxgUEAwIBAD89/Tx7oCA8vX5/gIHDBAUGBobHR4gISIjJCQlJicoKSorLC0uLi4uLSwrKikoJiUkIiEgHx8eHRwbGhkYFxQRDgsHBAD9+fbz8e+AgICAgICAgICAgICAgICAgICAgICAgICAgO7w9Pj8AAMHCg0QEhOAgICAgICAgICAgICAPz8/Pjw5NzQyLywqJyQiHx0aFxMPCwcD//v38+/ugIDy9fn+AgcLEBQYGhsdHyAhIyMkJCUmJygpKissLS4vLy8uLS0sKikoJiUkIiEgHx4eHRwbGhkYFhMQDQkGAv/7+PXy8ICAgICAgICAgICAgICAgICAgICAgICAgICA7vDz9/v+AgUICw0PEYCAgICAgICAgICAgICAgICAOjg2MzAuLCkmIyAeHBkWEg4KBgL++vby74CAgPH0+f0CBgsQFBcaGx0fICIjIyQkJSYnKCkqKywtLi8wMDAvLi0sKikoJiUkIiEgHx4dHBsbGhkXFRIPCwgEAP369vPx74CAgICAgICAgICAgICAgICAgICAgICAgICA8PL2+f0AAwYJCwyAgICAgICAgICAgICAgICAgICAgIAxLy4rJyQiHx0bGBURDQkFAf359fHvgICA8fT4/QEGCw8TFxkbHB4gISMjJCQlJicoKSorLC0vMDEyMTEwLi0sKikoJiUjIiEgHx4dHBsaGRgXFBENCgYC//v49fLwgICAgICAgICAgICAgICAgICAgICAgICAgIDv8fT4+/4BBAcJCoCAgICAgICAgICAgICAgICAgICAgICAgIAlIiAdGxkXFBAMCAQA/Pj08O6AgIDw8/j8AQUKDhIVGBobHR8hIiMkJCUlJicoKissLi8xMjMzMjEwLy0sKiknJiQjISAfHx4dHBsaGRgVEg8LCAQA/fn28/DvgICAgICAgICAgICAgICAgICAgICAgICAgO/w8/b5/P8CBAYJgICAgICAgICAgICAgICAgICAgICAgICAgIAfHhwaGBUSDwsHA/779/Pv7oCAgPDz9/wABAkMEBMWGBocHiAhIiMkJCUmJygpKywuLzEzNDQ0MzEwLy0rKignJSQiISAfHh0cGxoZGBcUEQ0KBgL++/j08e+AgICAgICAgICAgICAgICAgICAgICAgICAgPDx9Pf6/QACA4CAgICAgICAgICAgICAgICAgICAgICAgICAgB8eHBoXExANCgYC/fn28vCAgICA7/L3+/8DBwoOERQWGRocHiAhIiMkJCUmKCkrLC4wMjM1NTU0MzEwLiwrKSgmJSMiISAfHh0cGxoZGBYTDwsIBAD9+fbz8O6AgICAgICAgICAgICAgICAgICAgICAgICA7/Dy9fj7/QABgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4cGRYSDwwIBQH8+PTx74CAgIDv8vb6/QEFCAwOERQWGBocHh8hIiMkJSYnKSosLjAyNDU1NTU0MjEvLiwqKScmJCMhIB8eHRwbGhkYFxQRDQkGAv779/Tx7oCAgICAgICAgICAgICAgICAgICAgICAgICA7/Hz9vj7/gCAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHhsYFREOCgcD//v38/DvgICAgO/x9fj8/wMGCQwOERQWGBocHh8hIiMkJSYoKiwuMDM0NTU1NTUzMjAvLSsqKCclIyIhIB8eHRwbGhkYFhIPCwcEAPz49fLvgICAgICAgICAgICAgICAgICAgICAgICAgIDu7/L09veAgICAgICAgICAgICAgICAgICAgICAgICAgICAIB8dGxcUEA0JBgL++vfz8ICAgICA7vD09/r9AQQGCQsOERMWGBocHh8gISMkJScpLC4xMzU1NTU1NTQzMS8uLCspJyYkIyEgHx4dHBsaGRgXFBAMCQUB/fr28u/ugICAgICAgICAgICAgICAgICAgICAgICAgIDv8PLz84CAgICAgICAgICAgICAgICAgICAgICAgICAgIAgHx0aFhMPDAgFAf359fLvgICAgIDu7/L1+Pz+AQMGCAsNDxEUFxocHR8gISMkJigrLjEzNTU1NTU1NTMyMC4tKyooJiUjIiEgHx4dHBsaGRcVEQ4KBgP/+/f08e+AgICAgICAgICAgICAgICAgICAgICAgICAgIDv8PDwgICAgICAgICAgICAgICAgICAgICAgICAgICAgCAfHBkVEg4LBwQA/Pj08e+AgICAgIDv8fT3+fz+AAIEBwkKCw4SFxocHR4gISMlJyotMDI0NTU1NTU1NDIxLy4sKiknJiQjISAfHh0cGxoZGBYTDwsIBAD8+fXy74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4bGBQRDQoGA//79/Pw7oCAgICAgO7v8vT3+fr8/gACAwQFBwwSFxkbHR4gISMlKCstMDI0NTU1NTU0MzIwLi0rKigmJSMiISAfHRwbGhoYFxQQDQkFAv769vPw7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCAfHRoXExAMCQUB/fr28u+AgICAgICAgO/w8vT29/n7/P3+/wABBQwRFRgbHB4fISMmKCstMDI0NTU1NTU0MjEvLiwqKScmJCIhIB8eHRwbGhkXFRIOCgcD//v49PHvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIB8dGRYSDwsIBAD8+PXx74CAgICAgICA7u/w8fP09vf4+fr6+/wABQoOFBgbHB4fISMmKCstMDI0NTU1NTQzMjAvLSwqKSclIyEgHx4dHBsaGRgWEw8LCAQA/Pn18u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHhwYFREOCgcD//v49PHugICAgICAgICAgO/v8PHy8/T09vb3+PwABAoRFhgaHB4fISMmKCstMDI0NTU1NTQzMTAvLSwqKCYjIiAfHh0cGxoZGBYTEAwJBQL++vby74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx8eGxcUEA0JBgL++vfz8O6AgICAgICAgICAgIDv7/Dw8PHy8vP1+f0DCRATFhgaHB4fISMmKCstMDI0NTU1NTQzMTAuLSsoJiQiISAfHh0cGxoYFxQRDQoGA//79/Pw7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHx0aFxMQDAgFAf359vLwgICAgICAgICAgICAgICAgIDu7+/v8fP3/QMKDhETFhgaHB0eICMmKCstMDM0NTU1NTQzMTAtKyknJCIhIB8eHRwbGhkXFREOCwcEAPz49PHvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB8fHBkWEg8LCAQA/Pj08e+AgICAgICAgICAgICAgICAgICAgICA9Pf+BQkMDhEUFhgZGhsdISMmKCsuMTM1NTU1NTQzMC4sKiclIyEgHx4dHBsaGRgVEg8LCAUB/fn28vCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4cGBURDgoHA//79/Pw7oCAgICAgICAgICAgICAgICAgICAgICAgAIGCAoMDxETFBUWGBsfISQmKSsvMjQ1NTU1NTQyLy0rKCYjISAfHh0cGxoZGBYTEAwJBgL++vfz8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB8eHRsXFBANCQYC/vr28vCAgICAgICAgICAgICAgICAgICAgICAgICAgIAHCAoNDg8QERMWGh0gIiQmKSwwMjQ0NDU1NDMxLiwpJiQiIB8eHRwbGhkYFhQQDQoGA//79/Pw7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4dGhYTDwwIBQH9+fXy74CAgICAgICAgICAgICAgICAgICAgICAgICAgIAHCAoLCwwOERUZHB4gIiQnKi0wMTIyMzMzMzEvLCknJCIgHx4dHBsaGRgXFBEOCgcEAPz49PHvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHhwZFRIOCwcEAPz49PHvgICAgICAgICAgICAgICAgICAgICAgICAgICAgAYHBwgICQwRFRkcHR8gIiUoKy0vMDAxMTExMC4sKickIiAfHh0cGxoZGBcVEQ4LCAQB/fn18u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB8eGxgUEQ0KBgP/+/fz8O6AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAJDBAVGBscHh8hIyYoKiwtLi8vMC8vLiwqJyQiIB8eHRwbGxoZFxUSDwwIBQL++vby74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAgHx0aFxMQDAkFAv769vLvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAgLEBQXGRscHh8hJCYoKiwtLS4uLi4tLConJCIgHx4dHRwbGhkYFRMPDAkGAv/79/LwgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCAfHRkWEg8LCAQB/Pj18u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICACAsPEhUYGhsdHiAiJCcpKissLS0tLCwrKSckIiAfHh4dHBsaGRgWExANCgYDAPz38/DugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4cGRURDgoHAwD79/Tx7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAICg4QExYZGhwdHyEjJScpKissLCwsKyopJyQiIB8fHh0cGxoZGBYUEA0KBwQA/Pj08e6AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHhsYFBENCQYC//v28u/ugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAcJDA8SFBcZGxweICIkJygqKisrKysrKigmJCIgHx8eHRwbGhkYFxQRDgsIBAH9+fXy74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx8dGhcTEAwJBQH9+vby74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICABwgKDRASFRgaGx0fIiQnKCkqKysrKyopKCYjISAfHh4dHBsaGRgXFBEOCwgFAf769vLvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHxwZFhIPCwgEAPz49fHvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICABwkLDhATFxkbHR8iJCcoKSoqKysrKiknJSMhIB8eHh0cGxoZGBcVEg8LCAUC//v38u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB8eHBgVEQ4KBwP/+/f08O6AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAGBwkMDxIWGRsdHyIlJykpKiorKysqKSclIyEgHx4dHRwbGhkYFxUSDwwJBgP/+/fy74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHx0bFxQQDQkGAv769vPv7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAGCAoNgBgaHB4gIiUnKSkqKissLCsqJyUiISAfHh0dHBsaGRgXFRIPDAkGAwD89/Pv7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB8eHRoWEw8MCAUB/fn18u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAHCYCAgBsdHiAiJScoKSoqKywtLSonJCIhIB8eHR0cGxoZGRcVEg8MCQYDAPz49PDugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4cGRUSDgsHBAD8+PTx74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgAaAgICAgB4fICMlJicoKSosLS4tKyckIiEgHx4dHRwbGhkZFxUTEA0KBwQB/fn18e+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHhsYFBENCgYC/vv38/DugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHh8hIyQlJygpKissLS0rJyQiISAfHh0dHBsaGRkYFhMQDQoHBAH9+vby74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIB8dGhcTEAwJBQH9+fby8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAICEiIyQmJygpKiwtLConJCIgIB8eHR0cGxoZGRgWExANCggFAv769vLvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAgHx0aFhIPCwgEAPz49PHvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIiIjJCUmJygqKywsKickIiAgHx4dHRwbGhkZGBYTEA4LCAUC//v28u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB8fHBkVEg4KBwP/+/fz8O6AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIiIjJCUmJykqKysqJyQhICAfHh0cHBsaGRkYFhMQDgsIBQL/+/fy74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4bGBQRDQkGAv769vLvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAiIiIjJCUmKCkqKiknJCEgHx8eHRwcGxoZGRgWExEOCwgFAv/79/LvgICAgICAgIDv7/Dw8fHy8/T1gICAgICAgICAgICAgICAgICAgICAgICAgICAgCAfHRoXExAMCAQA/Pn18u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAiIiIjJCYnKCkqKSckISAgHx4dHBwbGhkZGBYTEQ4LCAYDAPz38/CAgICAgIDv8PDx8vP09PX29/iAgICAgICAgICAgICAgICAgICAgICAgICAgICAIB8cGRYSDwsHA//7+PTx7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAiIiMjJSYnKCkoJiQiICAfHh0cHBsaGRkYFhQRDgsJBgMA/Pfz8ICAgICA8PDy8/T29/j5+fr8/YCAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHhwYFREOCgYC/fr28/DugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAiIiMkJSYnKCgmJCIgIB8eHR0cGxoZGRgWFBEOCwkGAwD89/PwgICAgPDx8/T2+Pn7/P3+/wABgICAgICAgICAgICAgICAgICAgICAgICAgICAHx8dGxcUEAwIBAD8+PXy8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCIiIiMkJSYnJyYkIiAgHx4dHRwbGhkZGBYTEQ4LCQYDAPz38/CAgIDw8fP19/n7/f8AAgMEBAWAgICAgICAgICAgICAgICAgICAgICAgICAgIAfHx0aFhMPCwcD/vv38/DvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCIiIiMkJSYnJSMiICAfHh0dHBsaGRkXFhMQDgsIBgMA/Pfz8ICA7/Dz9ff6/P4AAwUHCQkJCYCAgICAgICAgICAgICAgICAgICAgICAgICAgB8eHBkVEg4KBgH9+fby8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCIiIyMlJiYlIyEgIB8eHRwcGxoZGBcVExANCwgGAwD89/PwgO7v8vT3+vz/AQQHCg0ODw4NgICAgICAgICAgICAgICAgICAgICAgICAgICAHx4bGBQRDQgEAPz49PHvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCIiIyQlJSQjISAfHx4dHBwbGhkYFxUTEA0LCAYDAPz38/CA7vHz9vn8/wEECAsOERQVFBSAgICAgICAgICAgICAgICAgICAgICAgICAgCAfHRoXEw8LBwL++vfz8O+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgCIiIyQkJCIhIB8eHh0cGxoaGRgXFRIQDQsIBQMA/Pfz8IDv8fX4+/4BBAcLDhIVGBsdHoCAgICAgICAgICAgICAgICAgICAgICAgICAIB8dGhYSDgoFAf359fLvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIiIiIyQjIiAfHx4dHRwbGhkZGBYUEhANCggFAwD89/Pw7u/y9vr9AAQHCg4RFBgcHyMnLDAyNICAgICAgICAgICAgICAgICAgICAgIAfHxwZFREMCAP/+/j08e+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIiIiIyMhIB8eHR0cGxsaGRgXFhQRDw0KCAUC//v38/Du8PP3+/8CBgkNEBQXGx4iJiktMTQ3PD4/P4CAgICAgICAgICAgICAgICAgB8eGxcTDwoGAf369vPw7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIiIiIiEgHx4dHBwbGhoZGBcVExEODAoHBQL/+/fy7+/x9fj8AAQICw8SFhkdICQnKy4xNTg8Pj8/Pz8/gICAgICAgICAgICAgIAgHx0aFhINCAT/+/j18vCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAIiIhISAeHRwcGxoaGRgYFhQSEA0LCQcEAv/79vLv7/L2+v0BBQkNEBQYGx8iJSgrLjE0ODs9Pz8/Pz8/Pz8/gICAgICAgICAgCAeGxgVEAsGAf369/Px74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAiISEgHx4dHBsaGhkZGBcVExEPDQoIBgQB/vr28u/v8vb6/gMGCg4SFRkdICMmKSwuMTQ3Ojw+Pz8/Pz8/Pz6AgICAgICAgICAHhoXFhMOCQT//Pj18vCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAhISAfHh0cGxoZGRgXFhQSEA4MCQcFAwD9+fby7+/y9vv/AwcLDxMWGh4hJCcqLC8yNDc5Oz0+Pz8/Pz8+PDczMICAgICAgICAEhMTEAwHAv369/Tx74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAgHx4dHBsaGRkYFxYUExEPDQsIBgQC//v49fHv7/L2+/8DBwsPExcbHyIlJyotLzI0Njg6PD0+Pz8/Pz47NzIvgICAgICAgAcMDxEOCQQA+/j18vCAgICAgICA7u7v7+/v7+/v7+/ugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAeHh0cGxoZGBcVFBIRDw0LCQcFAwD9+vfz8O7v8vb7/wMHCw8TFxsfIiUoKi0vMTM1Nzg6Oz0+Pz8/Pjs2Mi+AgICAgIAABAgMDgsHAv769vPw74CAgICA7u/v8fHy8vLy8vLy8e+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB4dHRwbGhgXFRQSEQ8NDAoIBgQB//z49fLv7u/y9vr+AgcLDxMYHCAjJSgqLC4wMjQ1Nzg6Oz0+Pj8+OjYxLoCAgICAgP4BBQkLCQQA/Pn18u+AgICAgO/w8fL09fb29vf39vb0gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgB0cGxoZGBYUEhAPDQwKCAYEAgD9+vf08e+A7/H1+f0CBgoPExcbHyIlJykrLS8wMjQ1Nzg6Ozw9PTw5NTAtgICAgICA+/4CBwkGAv769/Tx7oCAgIDv8PL09ff4+fr7+/v7+YCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgBsaGhkXFRMRDw0LCggHBQMA/fv49fLw7oDu8fT4/AEFCQ4SFhseISQmKCkrLS8wMjM1Njg6Ozs6OTczLyyAgICAgID5/AAEBgQA/Pn18vDugICA7/Dy9Pb4+vv9/v7+/v6AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgBoZGBcVEg8NCwkIBwUDAf/7+Pbz8e+AgO7w8/f8AAQIDREVGR0gIiQmKCosLS8wMjM1Nzk6OTg2NDItKICAgICAgPj5/QEEAf769/Tx8ICAgO7w8vT3+fv9/v8AAAAAAICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAGRcWFRQRDwwKCAYFAwH//fr39PHv7oCAgPDz9/r+AwcMEBQXGx4hIyUmKCosLS8wMjQ2Nzg4NjMwLSggFhEOCgYB+/n8/wH//Pn18vGAgICA7/H09vn7/f8AAQEBAQCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAEhERERANCwgGBAMB//36+PXy8O+AgICA7/L2+f0CBgoOEhUYHB8hIyUnKCosLS8xMzU2NzY0MCsnIhwXFBENCQT//Pz+//369/Tx8ICAgPDw8/X4+/4AAQICAgEBgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIAJCQkLDAsJBwUCAP/9+vj28/HvgICAgIDv8fT4/AAFCAwPExYZHR8hIyUnKSosLjAyMzU1NTIuKSQhHhsYFhIOCQQA/f38+/j18vCAgIDu8PL19/r9AAIDAwICgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA/AABAwUGBgUEAgD+/Pr49vPx7+6AgICAgO7w8/f7/wMGCg0RFBgbHSAhIyUnKSstLjEyNDQzMS0pJSMhHx0aFhINCAQA/fr49vTx8ICAgO/x9Pf6/QACAwMDA4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPb5+/3/AAAAAP/+/fv59/Xz8e/vgICAgICAgO/y9vr9AQUJDBATFhkbHiAiJCYoKistLzEyMjIwLSonJiQiIB0ZFRALBgH9+fb08vCAgIDv8PL1+fz/AgQEBAOAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA9fb4+fv7+/v7+/r5+Pb08vHv74CAgICAgICA7/L1+PwABAcLDhEUFxkcHiAiJCYoKiwuMDExMC8sKiclIyEeGxgUDwoFAPz49PHw74CAgPDx9Pf6/gIFBgWAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDz9PX29vf29vb39vb19PLw7+6AgICAgICAgIDv8fT3+/8DBgkMDxIVGBodHyEjJScpKy0uLy8vLSspJiQhHhsYFBEMCAP/+/fz8YCAgIDw8fP2+fwABQkLgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8/Py8vLy8vLy8vHx8PCAgICAgICAgICAgO7v8vb6/QEFCAsOEBMWGBsdICIkJigqLC0uLi0sKiclIh4bFxQRDQkFAP359vPwgICA7/Hz9vj7/wQJDxMZgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/v7+/v7+/v7++AgICAgICAgICAgICAgO/y9fn8AAMGCQwPERQXGRweISMlJykrLCwsLCooJiMgHBgVEQ0KBgL++/f08e+AgIDw8vX4+/4CBw0UGRyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7vH09/v+AQUHCg0QEhUXGh0fIiQmKCkqKysqKSckIh4bFxMPCwcDAPz59vPw74CA8PHz9vr9AQULERgdISWAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDu8PP2+fwAAwYICw4QExYZGx4hIyUnKCkpKSgnJSMgHRkVEQ0JBQH9+vf08e+AgO/w8vX4+/8EChAWHSIlKCuAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8fT3+/4BBAcJDA8RFBcaHSAiJCUnKCgoJyUkIR4bFxMOCgYC/vv49vLw74CA7/H09/r9AgcOFRshJSgrLjCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/w8/b5/P8CBQgKDRASFRkcHyEjJCUmJiYlJCIfHBgUEAwIAwD8+fb08e+AgPDx8/b5/AAFDBMaICQnKy4wMoCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPDx9Pf6/QADBggLDhEUFxodHyEjJCUlJSQiIB0ZFRENCQUB/fr39PLw7oDv8fP1+Pv+AwkQFx4jJiotMDM1OICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7/Dy9vj7/gEEBgkMDxIVFxodHyEjIyMjIiAdGhYSDgoGAv77+PXy8O+AgPDy9fj6/QEHDhUcISUoLC8yNTg7PoCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7/H09vn8/wIFBwoNDxIUFxodHyEiIiEgHRoXEw8MCAMA/Pn29PHvgIDx8fT3+v0ABQsSGSAkJyotMTQ3Oz5BQ4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8PL09/r9/wIFBwoMDxIUFxocHh8fHh0aFxMQDAkFAf369/Ty8O6A8PHz9vn8/wMJDxYdIiYpLC8yNjk8QENFR4CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8PL1+Pr9/wIFBwkMDxEUFhkaGxsaGRYTEAwJBQL/+/j18vDvgO/x8/b4+/4CBw0UGiAkJyotMTQ3Oj5BRUdIgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8fP2+Pr9/wEEBgkLDhASFRYXFxYUEg8MCQUC//z59/Tx74Dv8PL1+Pr9AQULERgeIyYpLC4xNTg7P0JFSElJgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v8fP2+Pr8/gEDBQgKDA8REhMTEhAOCwgFAv/9+vj18vDugO/x9Pf5/QAECQ8VGyEkJyotLzI1ODs/QkVISUlJgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v8fP19/n7/QACBAYICw0ODw8ODAoHBAH//Pr49fPx74Dw8fP2+fz/AgcMEhgeIiUoKy0wMzY5PD9CRUhJSUlJgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v8fL09vj6/P4AAgUHCQoLCwkIBgMA/vz6+PXz8fCA7/Dz9fj7/gEGChAVGh8jJikrLjE0Njk7PkFER0lJSUmAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v8PL09vf5+/3/AQMFBgcGBQQC//37+ff18/HxgO7w8vT3+v0ABQkOExgdISQnKiwvMjQ3OTw+QURGSElJSUmAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8PHy9Pb4+vv9/wACAgIBAP78+vj29PPx8ICA7/H09/n8/wMIDRIWGx8iJSgrLTAyNTg6PT9CREdJSUlJSUmAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDu7/Dx8/X3+Pr7/P3+/v38+vn39fPy8PCAgO7v8vX4+/4CBgoPFBkeISQnKSwuMTM2ODs+QENFR0lJSUlJSEiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7/Dx8vT19vf4+Pn5+Pj39fTy8e/vgICA7/H09/r9AQUJDRIWGx8jJSgqLS8yNDc5PD9BQ0VHSUlJSUhHRoCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/v8fHy8/P09PT08/Py8fDv7oCAgIDv8vX4/AAECAwQFBkdISQnKSsuMDI1Nzo8P0FDREZISUlIR0VEQoCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7u7+/w8PHx8fHw8PDv7oCAgICAgO/y9vr+AgYKDhMXGx8iJSgqLC4xMzY4Ojw+QEFDRUdHR0ZFQ0E/PYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8PP3+/8DCAwQFBgdICMmKCstLzI0Njg6Oz0+P0FDREVEREJBPz07OYCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDw8/f8AAUJDREWGh4hJCcpKy4wMjQ1Nzg6Ozw9P0BCQkJBQD49Ozk3NYCAgICAgICAgICA8vCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPDz+PwBBQoOEhcbHyIlJykrLS8xMzQ2Nzg5Ojs9Pj8/Pz49PDo5NzU0gICAgICAgICAgPbz8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8PP4/AEFCg4SFxsfIyUnKSstLjAxMjQ1Njc3OTo7PDw8Ozs5ODY1MzEvgICAgIAFAwD8+PPwgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDw8/f8AAQJDRIWGx8iJSYoKistLi8xMjMzNDU3ODk5OTk5ODc1NDIxLy0rgICACgcEAPz48/CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPDz9/v/AwgMERUaHiEkJScoKissLi8wMDEyMzQ1Njc3NjY1NDMyMC4tKykmgIALCQUB/Pjz8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8PL2+f0CBgsPFBgcICIkJScoKSssLC0uLzAxMjMzNDQzMzIxMC8uLCopJiIbFQ4KBgH8+PPwgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8fT4/AAECQ0SFhodICIkJSYnKCkqKywtLi8vMDExMTEwMC8uLCsqKCYkIBsVDgoGAfz48/CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/w8/f7/gMHCw8TFxodHyEjJCUmJygpKiorLC0tLi4uLi0tLCsqKScmJCIfGhUPCwYB/Pjz8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPDy9vn9AQUJDRATFhkcHiAiIyQlJicnKCkqKisrKysrKiopKCcmJSMhHxwYFA8KBQD8+PPwgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7/H1+Pv/AgYJDA8SFRcaHB4gISIjJCUmJicnKCgoKCgoJyYmJCMiIB4bGBQRDQkE//v38/CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDv8PP2+fz/AwYICw4QExUXGRsdHyAhIiMkJCUlJSUlJSUkJCMiIB8dGhcUEA4LBwL++vbz8ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDw8vT3+v3/AgQHCQwOEBIUFhgZGxweHyAhISIiIiIiISEgHx4cGxkWExAOCwgEAPz49fLwgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/w8vX4+vz+AAIEBggKDA4QEhMVFxgaGxwdHR0dHh4dHBsbGhkXFRMQDQsIBQL++/fz8O+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/x8/X3+fv8/gABAwUHCQoMDQ8REhQVFhcXGBgYGBgXFhYWFRMRDw0LCAUC//z59vLwgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7u/w8vT29/n6+/3+AAIDBQYHCQsMDg8QERESEhMTExISEhEQDw0MCggFAv/8+vf08u+AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA7u/v8fP09fb3+fr8/f7/AQIDBQYICQoLCwwNDQ4NDQ0NDQwLCQgGBAL//fr39fPw74CAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v8PHy8/T19/j5+vv8/f4AAQIDBAUGBgcICQgICAgICAcFBAIA/vz6+PXz8fCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDu7+/v8fLz8/X29/j5+vv8/f7/AAABAgMEAwMDAwMDAgEA/v37+ff18/HvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v7/Dw8fLz9PX29/j5+vv7/P39/v////////7+/fz7+fj29PLx7+6AgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/v8PDw8vLz9PT29vf3+Pn6+vr6+vr6+vn4+Pf29fPy8O/ugICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO/v8PDw8fLy8/P09fX29fX29vb29fTz8/Ly8PDvgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7v7+/w8PHx8vLx8fHy8vLx8fDw8O/vgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgO7u7+/v7+/u7oCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIA="};var slope3={top:3.182,thick:.211,sx:-.0188,sz:.0041};var canopy2=[[-231.549,76.719],[-231.481,76.429],[-231.357,76.132],[-231.177,75.838],[-230.931,75.58],[-230.63,75.358],[-230.287,75.193],[-229.915,75.092],[-229.535,75.065],[-229.17,75.098],[-228.83,75.191],[-228.535,75.31],[-228.274,75.478],[-224.187,78.282],[-223.974,78.477],[-223.778,78.711],[-223.621,79.003],[-223.502,79.321],[-223.459,79.663],[-223.469,80.018],[-223.558,80.366],[-223.692,80.689],[-223.879,80.979],[-224.086,81.221],[-224.326,81.414],[-224.56,81.571],[-229.481,84.489],[-229.825,84.61],[-230.205,84.671],[-230.584,84.642],[-230.954,84.549],[-231.282,84.387],[-231.58,84.166],[-231.819,83.892],[-232.023,83.575],[-232.163,83.228],[-232.243,82.852],[-232.257,82.478],[-232.217,82.132]];var shell={label:"3-73-0",count:8934,mark:142981493,faces:"////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////v///////////////////////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAA/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////7f////////////////////////////////////////////wA=="};var bytes=s6=>Uint8Array.from(atob(s6),c6=>c6.charCodeAt(0));var clamp=(v2,a=0,b=1)=>Math.max(a,Math.min(b,v2));var mix2=(a,b,t)=>a+(b-a)*t;var smooth=(a,b,v2)=>{const t=clamp((v2-a)/(b-a));return t*t*(3-2*t)};function clearShell(m){if(m.userData.label!==shell.label||m.userData.rockCleared)return;const index=m.geometry.index,ix=index.array;if(ix.length!==shell.count)return;let mark2=0;for(let i=0;i<ix.length;i++)mark2=mark2*31+ix[i]>>>0;if(mark2!==shell.mark)return;const cut=bytes(shell.faces);for(let f=0;f<ix.length/3;f++)if(cut[f>>3]&128>>(f&7))ix[f*3+1]=ix[f*3+2]=ix[f*3];index.needsUpdate=true;m.userData.rockCleared=true}function clearCanopy(scene){const hits=[];for(const m of scene.children){if(m.userData.group!==101||!m.geometry?.index)continue;const p=m.geometry.attributes.position,ix=m.geometry.index.array;const inside2=new Uint8Array(p.count);for(let i=0;i<p.count;i++){const x=p.getX(i),y2=p.getY(i),z=p.getZ(i);if(x>-233.2&&x<-222.7&&y2>3.4&&y2<4.2&&z>74.3&&z<85.4)inside2[i]=1}for(let i=0;i<ix.length;i+=3){if(ix[i]===ix[i+1]||!inside2[ix[i]]||!inside2[ix[i+1]]||!inside2[ix[i+2]])continue;hits.push([m.geometry.index,i])}}if(hits.length!==176)return false;for(const[index,i]of hits)index.array[i+1]=index.array[i+2]=index.array[i];for(const index of new Set(hits.map(h=>h[0])))index.needsUpdate=true;return true}var cell2=(x,y2,z)=>{let h=Math.imul(x,374761393)+Math.imul(y2,668265263)+Math.imul(z,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);h^=h>>>16;return(h&65535)/32767.5-1};function noise(x,y2,z){const a=Math.floor(x),b=Math.floor(y2),c6=Math.floor(z);const f=t=>t*t*(3-2*t),u2=f(x-a),v2=f(y2-b),w=f(z-c6);const row=(j,k2)=>mix2(cell2(a,b+j,c6+k2),cell2(a+1,b+j,c6+k2),u2);return mix2(mix2(row(0,0),row(1,0),v2),mix2(row(0,1),row(1,1),v2),w)}var fbm=(x,y2,z,n2=3)=>{let s6=0,a=.55;for(let i=0;i<n2;i++){s6+=a*noise(x,y2,z);x=x*2.03+7.1;y2=y2*2.03+3.7;z=z*2.03+1.9;a*=.5}return s6};var ground=new Int8Array(bytes(bank2.data).buffer);var level=(i,j)=>{if(i<0||j<0||i>=bank2.w||j>=bank2.d)return null;const v2=ground[j*bank2.w+i];return v2===-128?null:v2/100};function bankHeight(x,z){const u2=(x-bank2.x)/bank2.step,v2=(z-bank2.z)/bank2.step,i=Math.floor(u2),j=Math.floor(v2);const q=[level(i,j),level(i+1,j),level(i,j+1),level(i+1,j+1)];if(q.some(h=>h===null))return null;return mix2(mix2(q[0],q[1],u2-i),mix2(q[2],q[3],u2-i),v2-j)}var TAU=Math.PI*2;var surfaces={};function shape(name){if(surfaces[name])return surfaces[name];const[x02,z02,x1,z1,y0,y1,data]=rocks[name],a=new Uint16Array(bytes(data).buffer),[cols2,turns]=folds[name]||[[]];const angles=cols2.length?new Int16Array(bytes(turns).buffer):null,sharp=new Uint8Array(turn),gap=cols2.length?cols2.map((c6,q)=>(cols2[(q+1)%cols2.length]-c6+turn)%turn||turn):[];for(const c6 of cols2)sharp[c6]=1;const wrap2=i=>(i%turn+turn)%turn,at3=(j,i)=>a[j*turn+wrap2(i)]/1e3;const aim=(j,u2)=>{if(!angles)return u2/turn*TAU;const w=(u2%turn+turn)%turn;let q=0;for(let k2=0;k2<cols2.length;k2++)if((w-cols2[k2]+turn)%turn<gap[k2]){q=k2;break}const n2=cols2.length,p=(q+1)%n2,A=angles[j*n2+q]/5e3;let B=angles[j*n2+p]/5e3;while(B<=A)B+=TAU;return A+(B-A)*((w-cols2[q]+turn)%turn)/gap[q]};const curve=(p,q,r,s6,t)=>mix2(q+(r-q)*t,.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s6)*t*t+(3*q-p-3*r+s6)*t*t*t),.72);return surfaces[name]=(u2,v2)=>{const i=Math.floor(u2),t=u2-i,j=Math.min(rise2-2,Math.floor(v2)),f=v2-j,l=sharp[wrap2(i)],m=sharp[wrap2(i+1)];const line=k3=>{const e=clamp(k3,0,rise2-1),q=at3(e,i),r2=at3(e,i+1);return curve(l?2*q-r2:at3(e,i-1),q,r2,m?2*r2-q:at3(e,i+2),t)};const r=curve(line(j-1),line(j),line(j+1),line(j+2),f);let c0=aim(j,u2),c1=aim(j+1,u2);c1-=Math.round((c1-c0)/TAU)*TAU;const th=mix2(c0,c1,f),k2=Math.min(1,v2/side2),w=Math.max(0,(v2-side2)/(rise2-1-side2)),up=w>=1?Math.PI/2:Math.atan(Math.tan(w*Math.PI/2*.999)*.42),c6=Math.cos(up)*r;return[mix2(x02,x1,k2)+Math.cos(th)*c6,mix2(y0,y1,k2)+Math.sin(up)*r,mix2(z02,z1,k2)+Math.sin(th)*c6]}}var girth={};function stoneBlock(x,z,margin2=.2){for(const[name,[x02,z02,x1,z1]]of Object.entries(rocks)){const cx2=(x02+x1)/2,cz2=(z02+z1)/2,d=Math.hypot(x-cx2,z-cz2);if(d>1.6)continue;const bin=(px,pz)=>(Math.atan2(pz,px)/TAU*turn%turn+turn)%turn|0;if(!girth[name]){const g=girth[name]=new Float32Array(turn),face2=shape(name);for(let v2=0;v2<rise2-1;v2+=.5)for(let u2=0;u2<turn;u2+=.5){const q=face2(u2,v2);if(q[1]<.25||q[1]>1.8)continue;const b2=bin(q[0]-cx2,q[2]-cz2),r=Math.hypot(q[0]-cx2,q[2]-cz2);for(const k2 of[b2,(b2+1)%turn])g[k2]=Math.max(g[k2],r)}}const b=bin(x-cx2,z-cz2);if(d<Math.max(girth[name][b],girth[name][(b+1)%turn])+margin2)return true}return false}var lane=[[-229.9,81.2],[-230.5,82.75],[-230.52,83.65],[-231.15,85],[-231.45,87.2]];function rockLane(x,z){if(x<-232.2||x>-229||z<80.8||z>87.7)return false;for(let i=0;i+1<lane.length;i++){const[a,b]=lane[i],u2=lane[i+1][0]-a,v2=lane[i+1][1]-b,t=clamp(((x-a)*u2+(z-b)*v2)/(u2*u2+v2*v2));if(Math.hypot(x-a-u2*t,z-b-v2*t)<.34)return!stoneBlock(x,z)}return false}var looks={A:{base:10391680,dark:8221031,pale:12103329,rough:.008,streak:.18,band:.03,fleck:.36,bump:1,calm:.5,cracks:[[-225.284,1.751,77.701,.0028],[-225.243,1.622,77.612,.0032],[-225.219,1.535,77.558,.0026]],marks:[[-225.49,1.32,78.27,.15,.62,9861720,.55,.006],[-225.26,1.32,77.74,.14,.28,9795155,.5,.006],[-225.37,2.14,77.72,.3,.18,9928802,.45,.007],[-225.17,1.27,77.42,.25,.42,11579566,.66,.009],[-225.3,2.22,77.47,.19,.11,11447464,.5,.009],[-225.39,1.65,78.06,.12,.11,11184292,.5,.008],[-225.23,.76,77.83,.29,.23,5720642,.7,.007],[-225.95,.92,77.08,.13,.28,6972513,.55,.009],[-225.22,1.82,77.52,.17,.1,6971223,.5,.008],[-225.26,.77,77.94,.05,.035,12035728,.6,.005],[-226.19,1.58,77.05,.55,.75,9538178,.4,.009],[-225.62,2.55,77.75,.9,.1,12038824,.45,.012]]},B:{base:10917247,dark:8286565,pale:12432549,rough:.007,streak:.14,band:.03,fleck:.36,bump:.95,calm:.45,marks:[[-223.64,1.76,80.03,.36,.36,11184292,.7,.024],[-223.44,.89,80.01,.3,.46,7104870,.62,.009],[-223.91,1.1,79.35,.36,.75,10127213,.5,.005],[-223.72,1.38,79.52,.21,.055,13153950,.62,.014],[-223.81,1.89,79.67,.06,.03,9397328,.6,.006],[-223.58,1.54,79.91,.06,.045,11897464,.6,.012],[-224.57,1.75,79.47,.28,.62,10197921,.7,.024]],rows:[{knot:6,way:1,at:[1.467,1.338,1.223,1.099,.923],w:.11,h:.075,d:.036,soft:1}]},C:{base:13025460,dark:11183515,pale:14605008,rough:.008,streak:.05,band:.01,fleck:.74,bump:.62,marks:[[-233.32,2.21,76.23,.2,.17,10843481,.72,.006],[-233.41,1.95,76.39,.17,.13,11041372,.66,.006],[-233.49,1.74,76.41,.2,.12,11569247,.58,.006],[-233.55,1.86,76.7,.24,.13,11832938,.54,.006],[-233.52,1.37,76.44,.24,.24,12164730,.42,.006],[-233.62,1.08,76.86,.13,.3,11833450,.46,.006],[-233.4,.42,76.16,.13,.09,11041356,.6,.006],[-233.5,2.9,76.62,.09,.08,10121298,.6,.008],[-233.38,2.55,76.44,.05,.09,9137746,.55,.006],[-233.06,2.22,75.95,.075,.075,8677708,.85,.005],[-232.83,2.25,75.95,.035,.03,10256472,.8,.005],[-232.71,2.3,75.96,.035,.03,10256472,.7,.005],[-232.92,1.76,75.96,.045,.045,10848866,.7,.005],[-233.1,1.75,75.94,.05,.035,10256472,.75,.005],[-232.57,.67,76.18,.09,.16,10520160,.6,.006]],cracks:[[-232.57,1.454,76.126,.0016],[-232.836,1.42,76.009,.0022],[-233.054,1.29,75.967,.0014],[0,0,0,0],[-233.335,.7,75.93,.0024],[-233.393,.748,76.129,.0016]],rows:[{knot:44,way:1,at:[2.453,2.326,2.178,2.024,1.885,1.731,1.579,1.456,1.266,1.118,.953,.797,.669,.541,.386,.295],w:.092,h:.036,d:.03,rust:1}]},D:{base:11248791,dark:7564390,pale:13288891,rough:.008,streak:.45,band:.14,fleck:.38,bump:.8,calm:.7,marks:[[-230.62,.75,76.36,.1,.34,4867652,.95,.007],[-230.59,1.15,76.39,.13,.22,7169116,.7,.007],[-230.43,.93,76.38,.05,.65,9599582,.55,.006],[-230.14,1.25,76.44,.36,.65,9275266,.6,.01],[-230.77,2.24,76.53,.45,.24,11907494,.55,.012],[-231.2,1.57,76.7,.24,.95,10328726,.6,.012],[-231.11,1.89,76.54,.1,.1,10255704,.5,.008]]},E:{base:9273718,dark:6643032,pale:11050901,rough:.01,streak:.2,band:.06,fleck:.46,bump:.8,cracks:[[-232.682,2.086,83.075,.006],[-232.676,2.042,82.973,.009],[-232.678,1.967,82.928,.012],[-232.68,1.894,82.861,.011],[-232.685,1.835,82.743,.012],[-232.7,1.757,82.653,.008],[-232.692,1.671,82.619,.006],[-232.67,1.541,82.606,.01],[-232.64,1.535,82.464,.009]],marks:[[-231.95,1.43,83.42,.7,1.3,11508862,.8,.011],[-231.3,1.23,83.1,.2,1.3,9074784,.7,.024],[-232.73,2.04,83.22,.24,.26,5918544,.8,.007],[-232.7,1.82,82.54,.2,.4,9406852,.6,.009],[-232.74,1.88,83.35,.1,.75,10327180,.7,.011],[-232.7,1.03,82.78,.17,.12,10125148,.55,.007],[-232.79,1.16,83.34,.17,.1,9402973,.5,.007],[-232.35,2.58,83.2,.8,.1,11182744,.55,.015],[-232.71,1,82.84,.14,.1,9398853,.52,.007],[-232.79,1.08,83.4,.15,.11,9398853,.52,.007]],rows:[{knot:24,way:-1,at:[2.472,2.184,1.978,1.423,1.242],w:.17,h:.15,d:.05,soft:1}],holes:[{at:[-232.708,.984,82.838],w:.175,h:.095,d:.085,lean:.26},{at:[-232.789,1.083,83.394],w:.185,h:.1,d:.09,lean:.17}]},F:{base:11050899,dark:8617075,pale:12301739,rough:.004,streak:0,band:0,fleck:.45,bump:.7,marks:[[-234.37,.47,83.4,.09,.07,9666398,.45,.004],[-234.34,.33,83.58,.08,.06,9270864,.45,.004],[-233.85,.42,83.7,.28,.25,10521203,.35,.004]]},G:{base:11182740,dark:8221024,pale:12894389,rough:.009,streak:0,band:0,fleck:.45,bump:1,marks:[[-229.67,.68,85.98,.42,.17,10194293,.5,.022],[-229.96,.53,86.09,.4,.16,9602154,.5,.022]]}};var rgb=v2=>[(v2>>16&255)/255,(v2>>8&255)/255,(v2&255)/255];var whole=work=>{let s6;do s6=work.next();while(!s6.done);return s6.value};function*stone(name,columns2,lines2,fine){const at3=shape(name),look=looks[name],cap=rise2-1.001;const find=p2=>{let best=[0,0,1e9];const test=(u2,v2)=>{const q=at3(u2,v2),d=(q[0]-p2[0])**2+(q[1]-p2[1])**2+(q[2]-p2[2])**2;if(d<best[2])best=[u2,v2,d]};for(let v2=0;v2<rise2-1;v2++)for(let u2=0;u2<turn;u2++)test(u2,v2);for(let s6=.5;s6>.02;s6*=.5){const[u2,v2]=best;for(let b=-1;b<=1;b++)for(let c6=-1;c6<=1;c6++)test(u2+b*s6,clamp(v2+c6*s6,0,cap))}return best};const across=(u2,v2)=>{const a=at3(u2-.5,v2),b=at3(u2+.5,v2);return Math.hypot(a[0]-b[0],a[2]-b[2])};const along=(u2,v2)=>{const a=at3(u2,Math.max(0,v2-.5)),b=at3(u2,Math.min(cap,v2+.5));return Math.abs(a[1]-b[1])};const cuts=[],knots=(folds[name]||[[]])[0];if(fine){for(const row of look.rows||[]){const off=k2=>Math.abs((k2-row.knot+turn*1.5)%turn-turn/2),r={...row,knot:knots.reduce((a,b)=>off(b)<off(a)?b:a,knots[0]??row.knot)};const level2=y2=>{let a=0,b=side2+4;for(let n2=0;n2<24;n2++){const m=(a+b)/2;if(at3(r.knot,m)[1]<y2)a=m;else b=m}return(a+b)/2};r.at.forEach((y2,i)=>{const v2=level2(y2),hu=r.w/2/across(r.knot+r.way*1.2,v2);cuts.push({row:r,u:r.knot+r.way*hu,v:v2,hu,hv:r.h/2/Math.max(.02,along(r.knot,v2))*(1+.25*noise(i*3.7,2,5)),d:r.d*(1+.3*noise(i*2.3,8,1)),seed:y2*37})})}for(const h of look.holes||[]){const[u2,v2]=find(h.at);cuts.push({u:u2,v:v2,hu:h.w/2/across(u2,v2),hv:h.h/2/Math.max(.02,along(u2,v2)),d:h.d,hole:true,lean:(h.lean||0)*across(u2,v2)/Math.max(.02,along(u2,v2))})}}const us=[],vs=Array.from({length:lines2+1},(_,i)=>i*cap/lines2);for(let i=0;i<columns2;i++){const u2=i*turn/columns2;if(!knots.some(k2=>Math.abs((u2-k2+turn*1.5)%turn-turn/2)<turn/columns2*.5&&u2!==k2))us.push(u2)}for(const k2 of knots)if(!us.includes(k2))us.push(k2);const add=(l,v2,e)=>{for(const q of[v2-e,v2,v2+e])l.push(q)};for(const c6 of cuts){if(c6.row&&c6.row.soft)for(const s6 of[-1,-.5,0,.5,1])vs.push(clamp(c6.v+s6*c6.hv,0,cap));else for(const s6 of[-c6.hv,c6.hv])add(vs,clamp(c6.v+s6,0,cap),.06);if(c6.hole)for(const s6 of[-c6.hu,c6.hu])add(us,((c6.u+s6)%turn+turn)%turn,.06)}for(const r of new Set(cuts.map(c6=>c6.row).filter(Boolean))){const h=cuts.filter(c6=>c6.row===r).reduce((s6,c6)=>s6+c6.hu/r.at.length,0);for(const s6 of[.25,.5,1,1.5,2])us.push(((r.knot+r.way*h*s6)%turn+turn)%turn)}for(const l of[us,vs]){l.sort((a,b)=>a-b);for(let i=l.length-1;i>0;i--)if(l[i]-l[i-1]<.004)l.splice(i,1)}const nu=us.length,nv=vs.length,p=new Float32Array(nu*nv*3),col=new Float32Array(nu*nv*3);const base=rgb(look.base),dark=rgb(look.dark),pale=rgb(look.pale),[x02,z02,x1,z1]=rocks[name],ox=(x02+x1)/2,oz=(z02+z1)/2;for(let j=0;j<nv;j++){if(fine&&j%4===3)yield;for(let i=0;i<nu;i++){const u2=us[i];let v2=vs[j];for(const h of cuts)if(h.lean){let du=u2-h.u;du-=Math.round(du/turn)*turn;const w=(1-smooth(1.2,3.2,Math.abs(du)/h.hu))*(1-smooth(1.3,4,Math.abs(v2-h.v)/h.hv));v2=clamp(v2-h.lean*du*w,0,cap)}const row=vs[j],q=at3(u2,v2),k2=(j*nu+i)*3;const a=at3(u2-.3,v2),b=at3(u2+.3,v2),c6=at3(u2,Math.max(0,v2-.3)),d=at3(u2,Math.min(cap,v2+.3));const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-c6[0],d[1]-c6[1],d[2]-c6[2]];let n2=[f[1]*e[2]-f[2]*e[1],f[2]*e[0]-f[0]*e[2],f[0]*e[1]-f[1]*e[0]],l=Math.hypot(...n2);if(l<1e-6||v2>rise2-2)n2=[0,1,0];else n2=n2.map(t2=>t2/l);if(n2[0]*(q[0]-ox)+n2[2]*(q[2]-oz)+n2[1]*.4<-.05)n2=n2.map(t2=>-t2);let rough=look.rough;const spread=fbm(q[0]*1.7,q[1]*1.7,q[2]*1.7,4),fleck=fbm(q[0]*6.3+9,q[1]*6.3,q[2]*6.3,3);const run=noise(q[0]*7.3,q[1]*.8,q[2]*7.3)*look.streak+noise(q[0]*1.6,q[1]*27,q[2]*1.6)*look.band*2;const calm=look.calm??1,tone=clamp(.5+(spread*.62+fleck*.24)*calm-run*.5,0,1);const t=[0,1,2].map(m=>tone<.42?mix2(dark[m],base[m],tone/.42):mix2(base[m],pale[m],(tone-.42)/.58*.62));for(const[x,y2,z,rx,ry,hex2,power,r]of look.marks){const s6=Math.hypot((q[0]-x)/rx,(q[1]-y2)/ry,(q[2]-z)/rx)+.42*fleck+.24*spread;const w=power*(1-smooth(.62,1.08,s6));if(w<=0)continue;if(!fine){const m=rgb(hex2);for(let h=0;h<3;h++)t[h]=mix2(t[h],m[h]*(1+.22*fleck),w)}rough=mix2(rough,r,w/power)}let push=0;if(fine){push=rough*(1.5*fbm(q[0]*4.1,q[1]*(rough>.018?9.5:4.1),q[2]*4.1,4)+.55*noise(q[0]*23,q[1]*23,q[2]*23));for(const h of cuts){let du=u2-h.u;du-=Math.round(du/turn)*turn;const a2=Math.abs(du)/h.hu,b2=Math.abs(row-h.v)/h.hv;if(a2>1.0001||b2>1.0001)continue;let depth3=h.d,edge2=1,shade2=.34;if(h.hole)depth3*=1-.12*b2*b2;else{const deep=((u2-h.row.knot+turn*1.5)%turn-turn/2)*h.row.way/(2*h.hu);edge2=h.row.soft?1-smooth(.3,1,Math.max(0,deep)+b2*b2*.85):(1-.55*smooth(.35,1,deep))*(1-smooth(.8,1.0001,b2))*(1-smooth(.92,1.0001,deep));shade2=h.row.soft?.8:.52}push-=depth3*edge2;const dim=mix2(1,shade2,edge2);for(let m=0;m<3;m++)t[m]*=dim*(h.row&&h.row.rust?mix2(1,[1.12,.96,.72][m],edge2):1)}}const soil2=bankHeight(q[0]+n2[0]*.06,q[2]+n2[2]*.06)??0,foot=1-.26*(1-smooth(0,.11,q[1]-soil2));for(let m=0;m<3;m++){p[k2+m]=q[m]+n2[m]*push;col[k2+m]=clamp(t[m]*foot)}}}const top=[0,0,0],last=(nv-1)*nu;for(let i=0;i<nu;i++)for(let m=0;m<3;m++)top[m]+=p[(last+i)*3+m]/nu;for(let i=0;i<nu;i++)for(let m=0;m<3;m++)p[(last+i)*3+m]=top[m];const faces=[];for(let j=0;j+1<nv;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c6=a+nu,d=b+nu;faces.push(a,c6,b,b,c6,d)}return{p,col,faces}}function geometry(parts2){let n2=0,f=0;for(const g of parts2){n2+=g.p.length;f+=g.faces.length}const p=new Float32Array(n2),c6=new Float32Array(n2),ix=new Uint32Array(f);let a=0,b=0;for(const g of parts2){p.set(g.p,a);c6.set(g.col,a);for(let i=0;i<g.faces.length;i++)ix[b+i]=g.faces[i]+a/3;a+=g.p.length;b+=g.faces.length}const geo=new T8.BufferGeometry;geo.setAttribute("position",new T8.BufferAttribute(p,3));geo.setAttribute("color",new T8.BufferAttribute(c6,3));geo.setAttribute("uv",new T8.BufferAttribute(new Float32Array(n2/3*2),2));geo.setIndex(new T8.BufferAttribute(ix,1));buildVenueNormals(geo);return geo}function gravel(step,fine){const p=[],col=[],faces=[],id2=new Map;const vertex2=(i,j)=>{const key=i+","+j;if(id2.has(key))return id2.get(key);const x=bank2.x+i*bank2.step,z=bank2.z+j*bank2.step;let y2=bankHeight(Math.min(x,bank2.x+(bank2.w-1.001)*bank2.step),Math.min(z,bank2.z+(bank2.d-1.001)*bank2.step));if(y2===null)y2=level(Math.round(i),Math.round(j));if(y2===null){id2.set(key,-1);return-1}if(fine&&y2>.01)y2+=.011*noise(x*5.1,3,z*5.1);const s6=.96+.07*fbm(x*.9,1,z*.9);p.push(x,y2,z);col.push(.735*s6,.757*s6,.842*s6);id2.set(key,p.length/3-1);return p.length/3-1};for(let j=0;j+step<bank2.d;j+=step)for(let i=0;i+step<bank2.w;i+=step){const q=[vertex2(i,j),vertex2(i+step,j),vertex2(i,j+step),vertex2(i+step,j+step)];if(q.some(v2=>v2<0))continue;if(Math.max(...q.map(v2=>p[v2*3+1]))<-.03)continue;faces.push(q[0],q[2],q[1],q[1],q[2],q[3])}return{p:Float32Array.from(p),col:Float32Array.from(col),faces}}function chips2(){const p=[],col=[],faces=[];let seed2=17;const rnd=()=>{seed2=Math.imul(seed2^seed2>>>15,2246822519)+13|0;seed2=Math.imul(seed2^seed2>>>13,3266489917);return((seed2^seed2>>>16)>>>0)/4294967296};const put=(x,y2,z,r)=>{const b=p.length/3,t=rnd()*6.283,s6=.8+.32*rnd(),c6=Math.cos(t),q=Math.sin(t),w=[.75+.5*rnd(),.55+.35*rnd(),.75+.5*rnd()];for(const[a,e,f]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const u2=(a+.35*(rnd()-.5))*r*w[0],v2=(e+.35*(rnd()-.5))*r*w[1],h=(f+.35*(rnd()-.5))*r*w[2];p.push(x+u2*c6-h*q,y2+v2,z+u2*q+h*c6);col.push(.745*s6,.763*s6,.845*s6)}for(const[i,j,k2]of[[0,2,4],[4,2,1],[1,2,5],[5,2,0],[4,3,0],[1,3,4],[5,3,1],[0,3,5]])faces.push(b+i,b+k2,b+j)};const width2=bank2.w*bank2.step,depth3=bank2.d*bank2.step;for(let i=0;i<46e3&&p.length<3*6*2900;i++){const x=bank2.x+rnd()*width2,z=bank2.z+rnd()*depth3,y2=bankHeight(x,z);if(y2===null||y2<-.02||y2>.075)continue;if(rnd()>1-y2*9)continue;put(x,Math.max(y2,0)+.003,z,.009+.009*rnd())}return{p:Float32Array.from(p),col:Float32Array.from(col),faces}}function concrete(){const p=[],col=[],faces=[];for(const loop of[[[-229.16,73.73],[-227.65,73.8],[-226.05,74.14],[-225.76,74.86],[-224.5,78.6],[-225.15,80.16],[-229.88,83.78],[-230.54,85.5],[-231.02,87.28],[-231.96,86.88],[-231.62,82.73],[-230.21,77.54],[-230,75]],[[-234.25,77.05],[-232.98,76.79],[-234.38,81.98],[-235.15,82.1],[-235.4,81.05],[-235.42,80.26],[-235.38,79.48],[-234.98,78.3]],[[-227.58,86.78],[-222.85,83.17],[-222.03,84.26],[-226.8,88.01]]]){const b=p.length/3,flat2=loop.map(([x,z])=>new T8.Vector2(x,-z)),turned=T8.ShapeUtils.isClockWise(flat2)?[...loop].reverse():loop;for(const[x,z]of turned){p.push(x,.012,z);col.push(.7,.695,.69)}for(const f of T8.ShapeUtils.triangulateShape(turned.map(([x,z])=>new T8.Vector2(x,-z)),[]))faces.push(b+f[0],b+f[1],b+f[2])}return{p:Float32Array.from(p),col:Float32Array.from(col),faces}}var roofTop=(x,z)=>slope3.top+slope3.sx*(x+227.9)+slope3.sz*(z-79.9);var soffit=(x,z)=>roofTop(x,z)-slope3.thick;function loopPoints(){const o=[],n2=canopy2.length;for(let i=0;i<n2;i++){let a=canopy2[(i+n2-1)%n2],b=canopy2[i],c6=canopy2[(i+1)%n2],d=canopy2[(i+2)%n2];o.push(b);const l=Math.hypot(c6[0]-b[0],c6[1]-b[1]);if(l>.7)continue;const near2=(p,q)=>{const k2=Math.hypot(p[0]-q[0],p[1]-q[1]);return k2>.7?[0,1].map(m=>q[m]+(p[m]-q[m])*l/k2):p};a=near2(a,b);d=near2(d,c6);for(const t of[1/3,2/3])o.push([0,1].map(m=>.5*(2*b[m]+(c6[m]-a[m])*t+(2*a[m]-5*b[m]+4*c6[m]-d[m])*t*t+(3*b[m]-a[m]-3*c6[m]+d[m])*t*t*t)))}return o}function inset(loop,d){const n2=loop.length;let area=0;for(let i=0;i<n2;i++){const a=loop[i],b=loop[(i+1)%n2];area+=a[0]*b[1]-a[1]*b[0]}const s6=Math.sign(area);return loop.map((p,i)=>{const a=loop[(i+n2-1)%n2],b=loop[(i+1)%n2],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return[p[0]-z/l*d*s6,p[1]+x/l*d*s6]})}function timber(){const p=[],col=[],faces=[];const push=(x,y2,z,c6)=>{p.push(x,y2,z);col.push(c6,c6,c6*1.04);return p.length/3-1};function rings(list,shadeOf=()=>1){for(let k2=0;k2+1<list.length;k2++){const a=list[k2],b=list[k2+1],n2=a.length,s6=shadeOf(k2),base=p.length/3;for(const l of[a,b])for(const q of l)push(...q,s6);for(let i=0;i<n2;i++){const j=(i+1)%n2;faces.push(base+i,base+j,base+n2+i,base+j,base+n2+j,base+n2+i)}}}function lid(loop,y2,up,c6){const b=p.length/3;for(const q of loop)push(q[0],y2,q[1],c6);for(const f of T8.ShapeUtils.triangulateShape(loop.map(q=>new T8.Vector2(q[0],q[1])),[]))faces.push(...up?[b+f[0],b+f[2],b+f[1]]:[b+f[0],b+f[1],b+f[2]])}const outer=loopPoints(),h=slope3.thick;const at3=(d,t)=>inset(outer,d).map(([x,z])=>[x,soffit(x,z)+t*h,z]);const layers=[[.01,0],[0,.03],[0,.37],[.018,.38],[.018,.45],[.003,.46],[.003,.63],[.018,.64],[.018,.71],[.004,.72],[.004,.975],[.012,1]];rings(layers.map(([d,t])=>at3(d,t)),k2=>k2===3||k2===7?.34:k2<3?1.18:1);for(const[lo,hi]of[[.38,.455],[.64,.715]]){const a=inset(outer,.018),b=inset(outer,.005);let run=0;for(let i=0;i<outer.length;i++){const j=(i+1)%outer.length,l=Math.hypot(outer[j][0]-outer[i][0],outer[j][1]-outer[i][1]);for(let s6=.09-run;s6<l-.03;s6+=.18){const p0=clamp(s6/l),p1=clamp((s6+.085)/l),q=[[a,p0],[b,p0],[b,p1],[a,p1]].map(([o,t])=>[mix2(o[i][0],o[j][0],t),mix2(o[i][1],o[j][1],t)]);const n2=p.length/3;for(const t of[lo,hi])for(const[x,z]of q)push(x,soffit(x,z)+t*h,z,.8);faces.push(n2,n2+1,n2+5,n2,n2+5,n2+4,n2+1,n2+2,n2+6,n2+1,n2+6,n2+5,n2+2,n2+3,n2+7,n2+2,n2+7,n2+6)}run=(run+l)%.18}}const face2=(loop,height,up,c6)=>{const b=p.length/3;for(const[x,z]of loop)push(x,height(x,z),z,c6);for(const f of T8.ShapeUtils.triangulateShape(loop.map(q=>new T8.Vector2(q[0],q[1])),[]))faces.push(...up?[b+f[0],b+f[2],b+f[1]]:[b+f[0],b+f[1],b+f[2]])};face2(inset(outer,.01),soffit,false,.8);face2(inset(outer,.012),roofTop,true,1.12);for(const[x,z,ux,uz,l,low2]of[[-230.09,75.51,-.2526,.9676,7.85,2.8],[-223.89,79.69,-.795,.607,8,2.755]]){const t=[[0,1],[l,1],[l,-1],[0,-1]].map(([d,s6])=>[x+ux*d-uz*s6*.071,z+uz*d+ux*s6*.071]);rings([t.map(([x2,z2])=>[x2,low2,z2]),t.map(([x2,z2])=>[x2,soffit(x2,z2)+.012,z2])],()=>.85);lid(t,low2,false,.72);lid([...t].reverse(),low2,false,.72)}for(const[x,z,top,low2,wide3,deep,face3]of[[-226.07,77.79,soffit(-226.07,77.79)+.02,2.52,.515,.55,-.95],[-224.35,80.05,2.75,2.33,.375,.35,-.65],[-230.52,77.14,2.8,2.41,.375,.35,-1.315],[-232.03,82.93,2.8,2.43,.375,.35,-1.315]]){const n2=[Math.cos(face3),Math.sin(face3)],m=[-n2[1],n2[0]],count=Math.round((top-low2)/.052)*2,h2=(top-low2)/count;const size=y2=>mix2(.7,1,Math.pow((y2-low2)/(top-low2),.8)),at4=(a,b,y2)=>[x+n2[0]*a+m[0]*b,y2,z+n2[1]*a+m[1]*b];const quad2=(q,c6)=>{const b=p.length/3;for(const v2 of q)push(...v2,c6);faces.push(b,b+1,b+2,b,b+2,b+3)};for(let i=0;i<count;i++){const lo=low2+i*h2,hi=lo+h2,k3=size(lo),g=size(hi),back=i%2?.007:0;for(const s6 of[1,-1]){const A=y2=>s6*((y2===lo?k3:g)*deep/2-back),B=y2=>(y2===lo?k3:g)*wide3/2*s6;quad2([at4(A(lo),-B(lo),lo),at4(A(hi),-B(hi),hi),at4(A(hi),B(hi),hi),at4(A(lo),B(lo),lo)],back?.62:1.12);quad2([at4(A(lo),B(lo),lo),at4(A(hi),B(hi),hi),at4(-A(hi),B(hi),hi),at4(-A(lo),B(lo),lo)],.92)}}const k2=[[1,-1],[1,1],[-1,1],[-1,-1]];lid(k2.map(([a,b])=>{const q=at4(a*deep*.35,b*wide3*.35,low2);return[q[0],q[2]]}),low2,false,.6);lid(k2.map(([a,b])=>{const q=at4(a*deep/2,b*wide3/2,top);return[q[0],q[2]]}),top,true,.6)}return{p:Float32Array.from(p),col:Float32Array.from(col),faces}}var end2="gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);";var mark="base*=.89+tile*.237;";var floods=[[-222.51,0,80.56,1],[-222.17,0,80.24,.8],[-225.24,0,76.36,.85],[-231.14,0,75.51,.95],[-233.77,0,75.17,.8],[-233.12,0,83.35,.9]].map(([x,y2,z,k2])=>[x,Math.max(0,bankHeight(x,z)??0)+.09,z,k2]);var lamps=[[-228.98,74.13,.66],[-225.66,75.21,.68],[-232.06,75.56,.81],[-227.52,77.54,.68],[-222.74,80.4,.82],[-222.16,82.8,.74],[-233.97,79.5,.77],[-224.39,77.53,.8],[-233.61,82.91,.88],[-228,87.15,.85],[-230.8,87.13,.68]];var lights=[...floods.map(([x,y2,z,k2])=>[x,y2,z,-k2]),...lamps.map(([x,z,y2])=>[x,y2-.09,z,.42])];var helpers=`
  const vec4 rkLight[${lights.length}]=vec4[${lights.length}](${lights.map(l=>`vec4(${l.map(v2=>v2.toFixed(3)).join()})`).join()});
  vec3 rockGlow(vec3 at,vec3 n){
    float sum=0.;
    for(int i=0;i<${lights.length};i++){
      vec3 d=rkLight[i].xyz-at;float q=dot(d,d);if(q>42.)continue;
      float l=inversesqrt(q),k=rkLight[i].w;
      if(k<0.)k*=-1.5*smoothstep(-.12,.55,-d.y*l);
      sum+=k*max(0.,dot(n,d)*l+.14)/(1.14*(.09+q));
    }
    return sum*vec3(1.04,.79,.455);
  }
  float rkHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  // 立体の格子点をつなぐ雑音。値は -.5〜.5
  float rkNoise(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
    return mix(mix(mix(rkHash(i),rkHash(i+e.yxx),f.x),mix(rkHash(i+e.xyx),rkHash(i+e.yyx),f.x),f.y),
      mix(mix(rkHash(i+e.xxy),rkHash(i+e.yxy),f.x),mix(rkHash(i+e.xyy),rkHash(i+e.yyy),f.x),f.y),f.z)-.5;
  }
  // 画素より細かい粒はちらつくので、画面で1.5画素ほどに見える粗さの粒へ段階的に替える。
  float rkGrain(vec3 p,float f){float l=log2(f),e=floor(l),k=exp2(e);return mix(rkNoise(p*k+11.),rkNoise(p*k*2.+11.),l-e);}
`;var stains=`
  uniform vec4 spotAt[16];uniform vec4 spotInk[16];uniform float spotPower[16];uniform vec4 crackAt[12];uniform vec3 skin;
`;function finish(mat,body,flood=1,extra=""){const f=mat.fragmentShader;if(!f.includes(mark)||!f.includes(end2))return mat;mat.fragmentShader=f.replace("void main(){",extra+helpers+"\nvoid main(){").replace(mark,body).replace(end2,`if(power>.0001&&dist<120.)result+=base*rockGlow(P,n)*power*${flood.toFixed(2)};
  ${end2}`);return mat}var granite=`
  {
    vec3 smoothN=normalize(toolNormal);smoothN*=dot(smoothN,n)<0.?-1.:1.;
    // 割れ角では面の向き、肌では滑らかな向きを使う
    n=normalize(mix(n,smoothN,smoothstep(.70,.94,dot(smoothN,n))));
    vec3 dx=dFdx(P),dy=dFdy(P),q=P-vec3(-228.,0.,80.);
    float pix=max(1e-5,sqrt(length(dx)*length(dy)));
    vec3 tone=col;
    float big=.6*rkNoise(q*1.7+2.)+.4*rkNoise(q*4.1+9.),mid=rkNoise(q*11.+4.),fine=rkNoise(q*27.+1.),pit=0.;
    float v1=1.-smoothstep(.25,.8,pix*11.),v2=1.-smoothstep(.25,.8,pix*27.),v3=1.-smoothstep(.25,.8,pix*66.);
    if(v3>0.)pit=rkNoise(q*66.+5.);
    float hole=min(1.,dot(col,vec3(.333))*2.7);
    for(int i=0;i<16;i++){
      vec4 a=spotAt[i];if(a.w<=0.)break;
      vec3 d=(P-a.xyz)/vec3(a.w,spotInk[i].w,a.w);float s=dot(d,d);if(s>2.9)continue;
      s=sqrt(s)+.45*big+(.44*mid+.38*fine+.16*pit)*(1.-.72*smoothstep(.10,.28,a.w));
      tone=mix(tone,spotInk[i].rgb*(1.+.5*mid)*hole,spotPower[i]*(1.-smoothstep(mix(.60,.35,smoothstep(.10,.28,a.w)),1.02,s)));
    }
    float gap=0.;
    if(crackAt[0].w>0.&&dist<26.){
      vec3 w=P+.05*vec3(mid,fine,mid)+.012*vec3(pit,-pit,fine);float line=9.;
      for(int i=0;i<11;i++){
        vec4 a=crackAt[i],b=crackAt[i+1];if(a.w<=0.||b.w<=0.)continue;
        vec3 e=b.xyz-a.xyz;float t=clamp(dot(w-a.xyz,e)/dot(e,e),0.,1.),r=mix(a.w,b.w,t);
        vec3 o=w-a.xyz-e*t;o-=.92*smoothN*dot(o,smoothN);
        line=min(line,length(o)/max(r,pix*.7)+max(0.,pix*.7/r-1.)*.5);
      }
      gap=1.-smoothstep(.45,1.35,line);
    }
    float speck=clamp(.95/pix,12.,210.),mica=rkGrain(q,speck),felt=rkGrain(q.zxy+3.,speck*.42),strong=mix(.30,1.,smoothstep(24.,105.,speck));
    // 凹凸の高さから面の傾きを作る
    float h=(mid*.030*v1+fine*.0155*mix(.25,1.,skin.z)*v2+pit*mix(.0092,.0068,skin.z)*v3)*skin.y-gap*.010;
    vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
    if(dist<40.)n=normalize(abs(det)*n-(det<0.?-1.:1.)*(dFdx(h)*r1+dFdy(h)*r2)*(1.-smoothstep(22.,40.,dist)));
    float hollow=clamp((.42*skin.z*mid*v1+.80*skin.z*fine*v2+mix(.80,.85,skin.z)*pit*v3)*skin.y,-.5,.5);
    base=tone*(1.+.24*skin.z*big)*(1.+.50*hollow);
    base*=1.-skin.x*strong*.74*smoothstep(.135,.27,-mica);
    base*=1.+skin.x*strong*.24*smoothstep(.02,.26,mica)+.24*strong*felt;
    base*=1.-.66*gap;
    base=max(base*vec3(1.08,1.,1.055),vec3(.012));
    gloss=.022;
  }`;var pebble=`
  {
    vec3 smoothN=normalize(toolNormal);smoothN*=dot(smoothN,n)<0.?-1.:1.;n=smoothN;
    vec3 q=P-vec3(-228.,0.,80.);
    float wx=length(dFdx(P)),wy=length(dFdy(P)),pix=max(1e-5,mix(min(wx,wy),max(wx,wy),.42)),near=1.-smoothstep(.20,.58,pix*52.);
    vec2 s=q.xz+n.xz*q.y*1.2;
    float grain1=rkGrain(vec3(s.x,q.y,s.y),clamp(.72/pix,6.,75.)),grain2=rkNoise(vec3(s.x,q.y,s.y)*7.);
    vec3 tone=col*.93*(1.+.16*rkNoise(q*1.3)+.20*grain2);
    vec3 far=tone*(1.+.80*grain1)*(1.-.42*smoothstep(.07,.30,-grain1));
    base=far;
    vec3 rough=vec3(grain1,0.,grain2)*.55;
    if(near>0.){
      vec2 g=s*52.,id=floor(g),f=g-id,best=id,away=vec2(0.);float a=9.,b=9.,la=0.,lb=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 o=vec2(float(i),float(j)),c=id+o;vec3 r=hash32(c+3.7);
        vec2 w=o+.5+.44*(2.*r.xy-1.)-f;float t=r.z*6.2832,u=.72+.62*fract(r.x*7.31),low=fract(r.y*9.17);
        vec2 e=vec2(cos(t)*w.x+sin(t)*w.y,(cos(t)*w.y-sin(t)*w.x)*1.42);
        // 丸と角の中間の形。low が大きい粒ほど下にある
        vec2 k=abs(e);float d=mix(length(e),max(k.x+k.y*.35,k.y+k.x*.35),.65)*u+.42*low;
        if(d<a){b=a;lb=la;a=d;la=low;best=c;away=w;}else if(d<b){b=d;lb=low;}
      }
      vec3 r=hash32(best+3.7),z=hash32(best+81.3);
      vec2 turn=vec2(cos(z.y*6.2832),sin(z.y*6.2832));
      float under=smoothstep(-.30,.40,la-lb),rim=1.-smoothstep(.0,mix(.22,.72,under),b-a);
      // 一粒を二つの割れ面に分ける
      float facet=smoothstep(-.06,.06,dot(away,turn)+.14*(z.z-.5));
      vec2 tilt=(r.xy-.5)*1.25+(facet-.5)*1.2*turn;
      vec3 stone=tone*(.68+.54*z.z)*mix(vec3(1.),vec3(1.05,1.01,.94),step(.86,r.x))*(1.+.35*grain1);
      stone*=(1.12-.40*la)*(1.+.26*(facet-.5)*(turn.x*.6+turn.y*.8))*(1.-rim*mix(.06,.66,under));
      base=mix(far,stone*1.10,near);
      rough=mix(rough,vec3(tilt.x-away.x*.55,0.,tilt.y-away.y*.55)*.50,near);
    }
    n=normalize(n+rough);
    gloss=.018;
  }`;var charred=`
  {
    vec2 along=vec2(-.374,-.928),cross2=vec2(-.928,.374);
    vec2 g=abs(n.y)>.6?vec2(dot(P.xz,along),dot(P.xz,cross2)):vec2(dot(P.xz,abs(n.x)>abs(n.z)?vec2(0.,1.):vec2(1.,0.)),P.y);
    float pix=length(fwidth(g));
    float broad=texture2D(grain,vec2(g.x*.11,g.y*1.7)).r;
    float line=noise2(vec2(g.x*2.3,g.y*88.))*(1.-smoothstep(.4,1.2,pix*88.));
    float fibre=noise2(vec2(g.x*9.,g.y*310.))*(1.-smoothstep(.4,1.2,pix*310.));
    // 下面は幅約18cmの板。板ごとに焼け方が違う
    float strip=g.y/.18,plank=hash22(vec2(floor(strip),floor(g.x/2.4+.37*floor(strip)))).x;
    float joint=1.-smoothstep(.004,.004+max(pix,.002)/.18*1.3,abs(fract(strip)-.5)<.5?min(fract(strip),1.-fract(strip)):1.);
    bool under=abs(n.y)>.6;
    base=vec3(.150,.156,.172)*col*(.62+.72*broad+.74*line+.62*fibre);
    if(under)base*=(.85+.30*plank)*(1.-.25*joint*(1.-smoothstep(.01,.04,pix)));
    base+=vec3(.040,.044,.052)*smoothstep(.20,.42,line);
    if(dist<16.)n=normalize(mix(n,surfaceNormal(woodNormal,g*vec2(.31,1.9),n,view,1.),.42*(1.-smoothstep(5.,16.,dist))));
    gloss=.105;
  }`;var paving3=`
  {
    vec3 q=P-vec3(-228.,0.,80.);
    float pix=max(1e-5,sqrt(length(dFdx(P))*length(dFdy(P))));
    float broad=rkNoise(q*.9)*.6+rkNoise(q*3.1+4.)*.4,sand=rkGrain(q,clamp(.6/pix,8.,210.));
    base=col*(1.+.20*broad+.30*sand);
    base*=1.-.18*smoothstep(.22,.36,rkNoise(q*46.))*(1.-smoothstep(5.,12.,dist));
    gloss=.03;
  }`;function rockGarden(scene,light){const removed=clearCanopy(scene),group=new T8.Group;group.name="残念石と屋根";const make=(body,extra)=>finish(light.material(5,null,[1,1,1],true),body,1,extra),bed=make(pebble),wood=finish(light.material(5,null,[1,1,1],true),charred,2.6);const skinOf=name=>{const m=make(granite,stains),look=looks[name],fill=(n2,f)=>Array.from({length:n2},(_,i)=>f(i)),v2=a=>new T8.Vector4(...a);const marks=look?.marks||[],cracks=look?.cracks||[];m.uniforms.spotAt={value:fill(16,i=>v2(marks[i]?.slice(0,4)||[0,0,0,0]))};m.uniforms.spotInk={value:fill(16,i=>v2(marks[i]?[...rgb(marks[i][5]),marks[i][4]]:[0,0,0,1]))};m.uniforms.spotPower={value:fill(16,i=>marks[i]?.[6]||0)};m.uniforms.crackAt={value:fill(12,i=>v2(cracks[i]||[0,0,0,0]))};m.uniforms.skin={value:new T8.Vector3(look?.fleck??.6,look?.bump??.8,look?.calm??1)};return m};const mesh=(parts2,mat,name)=>{const m=new T8.Mesh(geometry(parts2),mat);m.name=name;m.castShadow=m.receiveShadow=true;group.add(m);return m};const names2=Object.keys(rocks);const far=[mesh(names2.map(n2=>whole(stone(n2,32,20,false))),skinOf(),"石・遠景"),mesh([gravel(4,false)],bed,"砕石・遠景")];if(removed)mesh([timber()],wood,"屋根と受け材");scene.add(group);const queue2=[...names2.map(n2=>function*(){const small=n2==="F"||n2==="G",g=yield*stone(n2,small?96:128,small?52:90,true);yield;return mesh([g],skinOf(n2),"石"+n2)}),function*(){return mesh([gravel(1,true)],bed,"砕石")},function*(){return mesh([chips2()],bed,"砕石の粒")},function*(){return mesh([concrete()],make(paving3),"園路のコンクリート")}];let work=null,refreshed=false;const near2=[];return{group,removed,names:names2,update(p){const d=Math.hypot(p.x+228,p.z-80,p.y);const staying=refreshed&&group.visible;group.visible=d<430;if(!group.visible)return;if(d<46&&(work||queue2.length)){const from2=performance.now();do{work??=queue2.shift()();const s6=work.next();if(s6.done){s6.value.visible=false;near2.push(s6.value);work=null;break}}while(performance.now()-from2<10)}const ready=!work&&!queue2.length&&d<52;if(near2[0]&&near2[0].visible===ready)return;if(!near2.length&&staying&&far[0].visible&&far[1].visible)return;for(const m of near2)m.visible=ready;for(const m of far)m.visible=!ready;light.refresh?.();refreshed=true},complete(){while(work||queue2.length){work??=queue2.shift()();const m=whole(work);m.visible=true;near2.push(m);work=null}for(const m of far)m.visible=false;return near2}}}var heading=[[[[1099,71,1099,79,1128,79,1128,71]],[[1277,46,1277,102,1286,102,1286,46]],[[1139,46,1139,102,1148,102,1148,46]],[[1626,45,1615,50,1611,57,1611,65,1617,73,1643,81,1646,88,1640,94,1629,95,1622,92,1618,84,1609,85,1613,95,1618,100,1627,103,1638,103,1648,99,1652,95,1655,88,1654,79,1644,71,1622,65,1619,59,1624,54,1636,53,1644,61,1653,60,1647,49,1637,45]],[[1570,45,1561,49,1554,56,1550,68,1550,81,1554,92,1559,98,1571,103,1582,103,1592,99,1600,87,1591,86,1585,93,1573,95,1562,88,1559,77,1601,76,1600,64,1596,55,1587,47],[1559,67,1561,61,1572,53,1586,56,1591,63,1590,68]],[[1493,46,1493,102,1502,102,1502,64,1506,57,1514,53,1523,54,1528,59,1529,102,1538,102,1538,62,1535,52,1527,46,1514,45,1502,53,1501,46]],[[1450,45,1440,49,1434,55,1430,65,1430,83,1434,93,1440,99,1450,103,1460,103,1470,99,1477,92,1481,81,1481,67,1477,56,1469,48,1461,45],[1452,53,1459,53,1465,56,1472,67,1471,84,1465,92,1459,95,1447,93,1439,82,1438,72,1440,63,1447,55]],[[1176,45,1165,50,1161,57,1161,65,1167,73,1193,81,1196,88,1190,94,1179,95,1172,92,1168,84,1159,85,1163,95,1168,100,1177,103,1188,103,1198,99,1202,95,1205,88,1204,79,1194,71,1172,65,1169,59,1174,54,1186,53,1194,61,1203,60,1197,49,1187,45]],[[1043,46,1043,102,1052,102,1052,64,1056,57,1064,53,1073,54,1078,59,1079,102,1088,102,1088,62,1085,52,1077,46,1064,45,1052,53,1051,46]],[[1e3,45,991,49,984,56,980,68,980,81,984,92,989,98,1001,103,1012,103,1022,99,1030,87,1021,86,1015,93,1003,95,992,88,989,77,1031,76,1030,64,1026,55,1017,47],[989,67,991,61,1002,53,1016,56,1021,63,1020,68]],[[923,46,923,102,932,102,932,64,936,57,944,53,953,54,958,59,959,102,968,102,968,62,965,52,957,46,944,45,932,53,931,46]],[[863,46,863,102,872,102,872,64,876,57,884,53,893,54,898,59,899,102,908,102,908,62,905,52,897,46,884,45,872,53,871,46]],[[809,49,804,54,802,61,810,62,817,54,829,53,837,57,839,66,807,74,800,83,802,96,813,103,828,102,839,95,841,102,850,102,848,96,847,56,844,50,833,45,820,45],[839,76,837,87,828,94,817,95,809,89,810,83,816,79]],[[634,45,624,49,618,55,614,65,614,83,618,93,624,99,634,103,644,103,654,99,661,92,665,81,665,67,661,56,653,48,645,45],[636,53,643,53,649,56,656,67,655,84,649,92,643,95,631,93,623,82,622,72,624,63,631,55]],[[527,46,527,102,536,102,536,64,540,57,548,53,557,54,562,59,563,102,572,102,572,62,569,52,561,46,548,45,536,53,535,46]],[[484,45,475,49,468,56,464,68,464,81,468,92,473,98,485,103,496,103,506,99,514,87,505,86,499,93,487,95,476,88,473,77,515,76,514,64,510,55,501,47],[473,67,475,61,486,53,500,56,505,63,504,68]],[[400,47,388,45,380,52,379,46,371,46,371,102,380,102,380,64,382,58,388,53,398,55]],[[317,49,312,54,310,61,318,62,325,54,337,53,345,57,347,66,315,74,308,83,310,96,321,103,336,102,347,95,349,102,358,102,356,96,355,56,352,50,341,45,328,45],[347,76,345,87,336,94,325,95,317,89,318,83,324,79]],[[154,45,145,49,138,56,134,68,134,81,138,92,143,98,155,103,166,103,176,99,184,87,175,86,169,93,157,95,146,88,143,77,185,76,184,64,180,55,171,47],[143,67,145,61,156,53,170,56,175,63,174,68]],[[1412,27,1405,32,1405,45,1398,46,1398,54,1405,55,1405,96,1410,102,1422,103,1424,102,1423,95,1417,95,1413,90,1413,55,1423,54,1423,46,1413,45]],[[1277,25,1277,34,1286,34,1286,25]],[[1217,25,1217,102,1226,102,1226,64,1233,55,1238,53,1247,54,1252,59,1253,102,1262,102,1262,62,1259,52,1248,45,1235,46,1227,52,1226,25]],[[1139,25,1139,34,1148,34,1148,25]],[[737,25,737,33,778,33,779,35,732,93,732,102,792,102,792,94,743,93,791,34,791,25]],[[451,25,443,25,442,53,434,46,423,45,412,50,406,59,404,66,405,86,409,94,420,102,431,103,439,99,442,95,443,102,451,102],[425,53,434,54,439,58,443,66,444,76,442,86,436,93,431,95,421,93,413,82,414,63,420,55]],[[77,25,77,102,86,102,86,64,93,55,98,53,107,54,112,59,113,102,122,102,122,62,119,52,108,45,95,46,87,52,86,25]],[[6,25,6,33,32,34,32,102,41,102,41,34,67,33,67,25]],[[1348,25,1337,31,1333,37,1332,50,1334,54,1343,62,1377,73,1380,77,1380,85,1370,94,1356,95,1349,93,1340,85,1338,76,1329,76,1329,81,1333,91,1346,101,1354,103,1372,102,1379,99,1388,89,1389,75,1387,70,1375,61,1346,53,1341,47,1341,41,1347,34,1353,32,1364,32,1372,35,1376,39,1378,46,1387,46,1386,39,1373,26,1365,24]],[[700,24,685,26,680,32,679,45,671,46,671,54,679,55,679,102,688,102,688,55,699,54,699,46,689,46,688,37,693,32,702,32,703,25]],[[252,25,237,33,229,45,226,55,228,80,233,89,247,100,258,103,271,103,282,100,296,91,296,63,264,63,264,71,287,72,287,86,281,91,269,95,259,95,248,91,237,77,235,67,236,54,240,44,248,36,259,32,269,32,279,36,286,48,295,46,289,33,278,26,270,24]]],[[[137,46,137,102,146,102,146,46]],[[490,47,475,45,469,48,464,54,463,46,455,46,455,123,464,123,465,96,472,102,483,103,492,99,501,87,503,78,502,64,497,53],[476,53,486,55,491,60,494,68,493,84,486,93,481,95,472,94,465,87,463,81,464,64,470,56]],[[401,49,396,54,394,61,402,62,409,54,421,53,429,57,431,66,399,74,392,83,394,96,405,103,420,102,431,95,433,102,442,102,440,96,439,56,436,50,425,45,412,45],[431,76,429,87,420,94,409,95,401,89,402,83,408,79]],[[202,45,193,49,186,56,182,68,182,81,186,92,191,98,203,103,214,103,224,99,232,87,223,86,217,93,205,95,194,88,191,77,233,76,232,64,228,55,219,47],[191,67,193,61,204,53,218,56,223,63,222,68]],[[94,45,84,49,78,55,74,65,74,83,78,93,84,99,94,103,104,103,114,99,121,92,125,81,125,67,121,56,113,48,105,45],[96,53,103,53,109,56,116,67,115,84,109,92,103,95,91,93,83,82,82,72,84,63,91,55]],[[254,27,247,32,247,45,240,46,240,54,247,55,247,96,252,102,264,103,266,102,265,95,259,95,255,90,255,55,265,54,265,46,255,45]],[[306,25,306,102,315,102,316,38,338,102,347,102,367,41,370,39,370,102,379,102,379,25,365,26,343,90,321,25]],[[161,25,161,102,169,102,169,25]],[[137,25,137,34,146,34,146,25]],[[6,25,6,33,32,34,32,102,41,102,41,34,67,33,67,25]]]];import*as T9 from"./lib/three.module.min.js";var C2=new T9.Color;var toColor=v2=>C2.setHex(v2).convertLinearToSRGB();var cube;var tubes=new Map;function tube(n2){let shape2=tubes.get(n2);if(shape2)return shape2;const unit=new T9.CylinderGeometry(1,1,1,n2);const coords=new Float64Array(unit.attributes.position.array);for(const start4 of[0,n2+1,3*n2+2,5*n2+3]){for(let j=0;j<=n2;j++){const a=j/n2*(Math.PI*2),i=3*(start4+j);coords[i]=Math.sin(a);coords[i+2]=Math.cos(a)}}shape2={coords,uv:unit.attributes.uv.array,indices:unit.index.array};tubes.set(n2,shape2);return shape2}function workbench(scene,light,name,X2,Z2,radius,ground2){const g=new T9.Group;g.name=name;g.position.set(X2,0,Z2);const sets=new Map,spans=[];const local2=(x,z)=>[x-X2,z-Z2];function getLayer(kind){let layer2=sets.get(kind);if(!layer2){layer2={p:[],col:[],uv:[],faces:[]};sets.set(kind,layer2)}return layer2}function mesh(geo,kind,color){const layer2=getLayer(kind);const offset=layer2.p.length/3;const p=geo.getAttribute("position"),uv=geo.getAttribute("uv");const col=toColor(color);for(let j=0;j<p.count;j++){const x=p.getX(j),y2=p.getY(j),z=p.getZ(j);layer2.p.push(x-X2,y2,z-Z2);layer2.col.push(col.r,col.g,col.b);layer2.uv.push(geo.isExtrudeGeometry||geo.type==="ExtrudeGeometry"?0:uv?.getX(j)||0,uv?.getY(j)||0)}if(geo.index)for(const v4 of geo.index.array)layer2.faces.push(v4+offset);else for(let j=0;j<p.count;j++)layer2.faces.push(j+offset);geo.dispose()}function collide(a,b,depth3){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<1e-6)return;spans.push([a[0],a[1],dx/len,dz/len,len,depth3/2])}function block(x,z){if(Math.abs(x-X2)>radius||Math.abs(z-Z2)>radius)return false;for(const[ax,az2,u3,v4,w,r]of spans){const a=x-ax,b=z-az2;const along=a*u3+b*v4;const normal=Math.max(0,Math.abs(b*u3-a*v4)-r);const delta=Math.max(-along,0,along-w);if(normal*normal+delta*delta<.027225)return true}return false}const matrix=new T9.Matrix4,q=new T9.Quaternion,up=new T9.Vector3(0,1,0);const u2=new T9.Vector3,v2=new T9.Vector3,mid=new T9.Vector3;function solid(shape2,w,h,d,x,y2,z,color,kind){const layer2=getLayer(kind),p=layer2.p,uv=layer2.uv,colors=layer2.col,faces=layer2.faces;const off=p.length/3,c6=toColor(color),m=matrix.elements,f=Math.fround;const a=shape2.coords,b=shape2.uv,ix=shape2.indices;for(let i=0,j=0;i<a.length;i+=3,j+=2){const A=f(a[i]*w),B=f(a[i+1]*h),D2=f(a[i+2]*d);const rx=f(m[0]*A+m[4]*B+m[8]*D2+0);const ry=f(m[1]*A+m[5]*B+m[9]*D2+0);const rz=f(m[2]*A+m[6]*B+m[10]*D2+0);p.push(f(rx+x)-X2,f(ry+y2),f(rz+z)-Z2);colors.push(c6.r,c6.g,c6.b);uv.push(b[j]||0,b[j+1]||0)}for(let i=0;i<ix.length;i++)faces.push(ix[i]+off)}function box(x,y2,z,w,h,d,angle2,color,kind="普通"){if(!(Math.min(w,h,d)>0))throw Error(name+" 寸法");if(!cube){const unit=new T9.BoxGeometry;cube={coords:unit.attributes.position.array,uv:unit.attributes.uv.array,indices:unit.index.array}}matrix.makeRotationY(-angle2);solid(cube,w,h,d,x,y2,z,color,kind)}function strip2(a,b,y1,y2,w,color,kind="普通",stop=false){const[x,z]=a,[u3,v4]=b;const angle2=Math.atan2(v4-z,u3-x);if(y1===null)y1=Math.min(ground2(x,z),ground2(u3,v4),ground2((x+u3)*.5,(z+v4)*.5),0);box((x+u3)/2,(y1+y2)/2,(z+v4)/2,Math.hypot(x-u3,z-v4),y2-y1,w,angle2,color,kind);if(stop)collide(a,b,w)}function pipe(a,b,r,color,kind="普通",n2=10){u2.fromArray(a);v2.fromArray(b);const h=u2.distanceTo(v2);mid.copy(u2).lerp(v2,.5);matrix.makeRotationFromQuaternion(q.setFromUnitVectors(up,v2.sub(u2).normalize()));if(r>0&&Number.isInteger(n2)&&n2>=3&&n2<=128){solid(tube(n2),r,h,r,mid.x,mid.y,mid.z,color,kind)}else{mesh(new T9.CylinderGeometry(r,r,h,n2).applyMatrix4(matrix).translate(mid.x,mid.y,mid.z),kind,color)}}function surface2(points,faces,color,kind="普通"){const geom=new T9.BufferGeometry;geom.setAttribute("position",new T9.Float32BufferAttribute(points.flat(),3));geom.setIndex(faces);mesh(geom,kind,color)}function slab(loop,low2,high,color,kind="普通"){const arr=loop.map(([x,z])=>new T9.Vector2(x,-z));const geo=new T9.ExtrudeGeometry(new T9.Shape(arr),{depth:high-low2,bevelEnabled:false});geo.rotateX(-Math.PI/2).translate(0,low2,0);mesh(geo,kind,color)}function end3(){for(const[kind,layer2]of sets){const geom=new T9.BufferGeometry;geom.setAttribute("position",new T9.Float32BufferAttribute(layer2.p,3));geom.setAttribute("color",new T9.Float32BufferAttribute(layer2.col,3));geom.setAttribute("uv",new T9.Float32BufferAttribute(layer2.uv,2));geom.setIndex(layer2.faces);buildVenueNormals(geom);const metal=kind==="鋼板";const mat=light.material(metal?9:5,null,[1,1,1],true);if(metal)mat.fragmentShader=mat.fragmentShader.replace("gloss=.168;",`
        vec3 steelView=reflect(-view,n);
        vec3 skyTone=atmosphere(steelView);
        float steelHorizon=smoothstep(-.23,.19,steelView.y);
        float brush=texture2D(grain,vec2(P.x*.25+P.z*.31,P.y*1.81)).r;
        base=mix(base*.845,vec3(.444,.421,.37)+.39*skyTone,.17+.55*steelHorizon);
        base*=.956+.112*brush;
        gloss=.371;`);if(kind==="石")mat.fragmentShader=mat.fragmentShader.replace("base*=.89+tile*.237;",`
        float sp=texture2D(grain,vec2(P.x+P.z*.37,P.y+P.z*.21)*1.15).r;
        base*=.47+.73*sp+.41*sampleGrit.r;
        gloss=.045;`);const obj=new T9.Mesh(geom,mat);obj.name=kind;g.add(obj)}g.userData.walls=spans;scene.add(g);return{block,update(p){g.visible=Math.hypot(p.x-X2,p.z-Z2,p.y)<radius+178},group:g}}return{mesh,strip:strip2,box,pipe,slab,collide,surface:surface2,end:end3}}function build(scene,light,ground2){const kit=workbench(scene,light,"トイレ2・残念石の庭",-228,80,11,ground2);const{box,pipe,collide}=kit;const at3=(x,z,c6,s6,u2,v2)=>[x+c6*u2-s6*v2,z+s6*u2+c6*v2];function board(x,z,theta,display){const c6=Math.cos(theta),s6=Math.sin(theta),total=1.35;const pt=(u2,v2)=>at3(x,z,c6,s6,u2,v2);const draw=(u2,v2,y2,w,h,d,a,col)=>{const[X2,Z2]=pt(u2,v2);box(X2,y2,Z2,w,h,d,theta+a,col)};const y0=Math.min(0,ground2(x,z));draw(0,0,(total+y0)*.5,.315,total-y0,.064,0,7960181);collide(pt(-.157,0),pt(.157,0),.064);if(!display)return;draw(0,.033,1.05,.306,.578,.002,0,9144712);const scale=.268/1616;for(const[row,letters]of heading.entries())for(const contours of letters){const loops=contours.map(points=>{const loop=[];for(let j=0;j<points.length;j+=2)loop.push(new T10.Vector2(points[j]*scale-.143,1.339-row*.024-points[j+1]*scale));return loop});const faces=T10.ShapeUtils.triangulateShape(loops[0],loops.slice(1)).flat();const vertices=loops.flat().map(({x:x2,y:y2})=>{const[a,b]=pt(x2,.0352);return[a,y2,b]});kit.surface(vertices,faces,14803423)}function dot(u2,y2,r,col){const[a,b]=pt(u2,.0344),[j,k2]=pt(u2,.0356);pipe([a,y2,b],[j,y2,k2],r,col,"普通",48)}dot(0,1.046,.133,12174533);function plan(x2,y2,d,e,w,h,color,a=0){const X2=x2+d*Math.cos(a)-e*Math.sin(a),Y=y2+d*Math.sin(a)+e*Math.cos(a);const p=(i,j)=>{const[u2,v2]=pt(X2+i*Math.cos(a)-j*Math.sin(a),.0368+(color===8485239?0:6e-4));return[u2,Y+i*Math.sin(a)+j*Math.cos(a),v2]};kit.surface([p(-w/2,-h/2),p(w/2,-h/2),p(w/2,h/2),p(-w/2,h/2)],[0,1,2,0,2,3],color)}for(const[u2,y2,w,h,a,n2]of[[-.052,1.069,.068,.107,-.692,4],[.066,1.052,.05,.089,.054,2]]){plan(u2,y2,0,0,w,h,8485239,a);for(let j=1;j<n2;j++)plan(u2,y2,0,(j/n2-.5)*h,w,.002,12565179,a);if(n2===4)plan(u2,y2,0,0,.004,h,12565179,a)}}board(-228.35,74.51,Math.PI+.217,true);board(-231.45,86.34,.548,false);for(const[x,z,top]of lamps){pipe([x,Math.min(0,ground2(x,z)),z],[x,top-.205,z],.047,9077368,"鋼板",20);pipe([x,top-.205,z],[x,top-.196,z],.041,3091755,"鋼板",20);pipe([x,top-.196,z],[x,top,z],.048,15328990,"小径灯",24);collide([x-.016,z],[x+.016,z],.093)}for(const[x,y2,z,nx,nz]of[[-224,1.104,81.672,.795,-.607],[-224,.831,81.672,.795,-.607],[-233.914,2.17,82.108,-.261,.9654],[-227.919,2.31,86.347,-.795,.607],[-230.531,2.19,78.714,.9654,.261]]){const pt=(a,r,d)=>{const u2=Math.cos(a)*r;return[x+nx*d+nz*u2,y2+Math.sin(a)*r,z+nz*d-nx*u2]},mid=d=>pt(0,0,d);pipe(mid(-.03),mid(.02),.117,9409946,"鋼板",32);pipe(mid(.018),mid(.15),.086,1513756,"普通",24);pipe(mid(.156),mid(.17),.119,11844287,"鋼板",36);const n2=18,loop=[];for(const d of[.018,.158])for(let i=0;i<=n2;i++)loop.push(pt(-.21+i/n2*(Math.PI+.42),.108,d));const faces=[];for(let i=0;i<n2;i++){const a=i,b=i+1,c6=a+n2+1,e=b+n2+1;faces.push(a,b,c6,b,e,c6,a,c6,b,b,c6,e)}kit.surface(loop,faces,10791857,"鋼板");for(const a of[-.75,-Math.PI/2,-2.39])pipe(pt(a,.1,.018),pt(a,.1,.158),.0045,9409946,"鋼板",8)}const front2=(v2,offset)=>at3(-232.295,79.76,.9654,.261,-1.275-offset,v2);const garden2=(u2,offset)=>at3(-226.365,83.47,.795,-.607,u2,1.772+offset);const point3=([x,z],y2)=>[x,y2,z];function mount(f,u2,h,len,r){pipe(point3(f(u2,0),h),point3(f(u2,len),h),r,11842221,"鋼板",8)}for(const v2 of[-.158,.733]){const lock=v2<0?v2-.027:v2+.027;kit.strip(front2(v2-.0105,.066),front2(v2+.0105,.066),.866,1.459,.016,7234907);for(const h of[.954,1.371])mount(front2,v2,h,.062,.0055);mount(front2,lock,.827,.018,.014)}for(const v2 of[-1.08,1.715])kit.strip(front2(v2-.042,.196),front2(v2+.042,.196),2.028,2.143,.064,11184289,"鋼板");for(const u2 of[2.031,1.03,.03]){const wall2=(t,d)=>at3(-226.365,83.47,.795,-.607,t,-1.772-d);kit.strip(wall2(u2-.039,.006),wall2(u2+.039,.006),.862,1.115,.012,7633022);const[x,z]=wall2(u2,0),[c6,e]=wall2(u2,.012);pipe([x,.791,z],[c6,.791,e],.016,11843514,"鋼板",16)}for(const u2 of[-.939,.052,1.042,2.032]){kit.strip(garden2(u2-.022,.018),garden2(u2+.022,.018),.928,1.177,.038,7565678,"鋼板");mount(garden2,u2,.856,.022,.026)}const disc=(x,z,r,h,side3,face2,inner2)=>{const y2=bankHeight(x,z)??0;pipe([x,y2-.03,z],[x,y2+h,z],r,side3,"普通",28);pipe([x,y2+h,z],[x,y2+h+.003,z],r*inner2,face2,"普通",28)};disc(-222.51,80.56,.086,.06,12170667,14210248,.9);disc(-222.17,80.24,.086,.06,12170667,14210248,.9);disc(-222.862,82.557,.14,.036,6054502,8620429,.86);disc(-223.07,82.393,.12,.036,6054502,8620429,.86);disc(-223.179,82.207,.08,.034,8225413,10132636,.86);{const cx2=-225.85,cz2=74.48,p=(u2,v2)=>[cx2+.918*u2+.397*v2,cz2+.397*u2-.918*v2],bar=(a,b,y2,w,c6,k2="鋼板")=>kit.strip(p(...a),p(...b),.004,y2,w,c6,k2);bar([-.3,0],[.3,0],.013,.7,2500908,"普通");for(const v2 of[-.352,.352])bar([-.315,v2],[.315,v2],.026,.03,12896201);for(const u2 of[-.302,.302])bar([u2,-.365],[u2,.365],.026,.03,12896201);for(let k2=1;k2<6;k2++)bar([-.302+k2*.1007,-.34],[-.302+k2*.1007,.34],.024,.007,12040892);for(let k2=1;k2<28;k2++)bar([-.292,-.34+k2*.0243],[.292,-.34+k2*.0243],.021,.0075,9277845)}pipe([-227.49,.004,73.66],[-227.49,.015,73.66],.112,13948631,"普通",36);pipe([-234.83,.004,79.8],[-234.83,.0145,79.8],.44,13223872,"普通",56);pipe([-234.83,.004,79.8],[-234.83,.0175,79.8],.33,5593180,"普通",56);for(const[a,l]of[[.4,.2],[2,.17],[3.7,.21],[5.1,.16]])pipe([-234.83+l*Math.cos(a),.0175,79.8+l*Math.sin(a)],[-234.83+l*Math.cos(a),.0185,79.8+l*Math.sin(a)],.021,3026995,"普通",14);for(let k2=0;k2<3;k2++){const q0=[-228.215,73.715],e=[-.0235,-.3133],a=[q0[0]+e[0]*k2,q0[1]+e[1]*k2],b=[q0[0]+e[0]*(k2+.985),q0[1]+e[1]*(k2+.985)],n2=[-.997,.075];kit.strip(a,b,.002,.0135,.3,13081150);for(const d of[-.1125,-.0375,.0375,.1125]){const q=t=>[a[0]+(b[0]-a[0])*t+n2[0]*d,a[1]+(b[1]-a[1])*t+n2[1]*d];kit.strip(q(.04),q(.96),.012,.0185,.02,14265420)}}for(let i=0;i<10;i++)for(let j=0;j<5;j++){const x=-227.905-.0605*i,z=73.775+.0615*j;pipe([x,.01,z],[x,.0185,z],.0125,13223615,"鋼板",10)}for(const[x,y2,z,nx,nz]of[[-231.416,2.247,81.987,.9654,.261],[-227.464,2.328,86.7,.607,.795]]){const o2=[x+nx*.105,y2,z+nz*.105],rings=[];for(let j=0;j<=10;j++){const e=(j/10-.5)*Math.PI,r=Math.max(4e-4,.055*Math.cos(e));rings.push(Array.from({length:18},(_,k2)=>[o2[0]+r*Math.cos(k2*Math.PI/9),o2[1]+.055*Math.sin(e),o2[2]+r*Math.sin(k2*Math.PI/9)]))}const faces=[];for(let j=0;j<10;j++)for(let k2=0;k2<18;k2++){const a=j*18+k2,b=j*18+(k2+1)%18;faces.push(a,a+18,b,b,a+18,b+18)}kit.surface(rings.flat(),faces,10132896);pipe([x-nx*.01,y2,z-nz*.01],[o2[0],y2,o2[2]],.018,7172469,"鋼板",12)}function sign(o2,nx,nz,draw,ink=15330284){const at4=(u2,v2)=>[o2[0]+nz*u2,o2[1]+v2,o2[2]-nx*u2];const shape2=loop=>{const f=T10.ShapeUtils.triangulateShape(loop.map(q=>new T10.Vector2(...q)),[]).flat();kit.surface(loop.map(q=>at4(...q)),f,ink)};const round=(u2,v2,r,n2=16)=>shape2(Array.from({length:n2},(_,i)=>[u2+r*Math.cos(i*2*Math.PI/n2),v2+r*Math.sin(i*2*Math.PI/n2)]));const bar=(a,b,w)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n2=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];shape2([[a[0]-n2[0],a[1]-n2[1]],[b[0]-n2[0],b[1]-n2[1]],[b[0]+n2[0],b[1]+n2[1]],[a[0]+n2[0],a[1]+n2[1]]])};const arc=(u2,v2,r,w,a,b,n2=20)=>{for(let i=0;i<n2;i++){const t=a+(b-a)*i/n2,q=a+(b-a)*(i+1.02)/n2;bar([u2+r*Math.cos(t),v2+r*Math.sin(t)],[u2+r*Math.cos(q),v2+r*Math.sin(q)],w)}};const person=(u2,v2,h,skirt)=>{const s6=h/.15;round(u2,v2+.066*s6,.0115*s6);if(skirt)shape2([[-.01,.05],[-.033,-.012],[-.013,-.012],[-.013,-.075],[.013,-.075],[.013,-.012],[.033,-.012],[.01,.05]].map(([a,b])=>[u2+a*s6,v2+b*s6]));else shape2([[-.022,.05],[-.022,-.008],[-.0135,-.008],[-.0135,-.075],[.0135,-.075],[.0135,-.008],[.022,-.008],[.022,.05]].map(([a,b])=>[u2+a*s6,v2+b*s6]))};const chair=(u2,v2,h)=>{const s6=h/.15;round(u2-.012*s6,v2+.064*s6,.0105*s6);bar([u2-.012*s6,v2+.048*s6],[u2-.012*s6,v2-.004*s6],.012*s6);bar([u2-.014*s6,v2+.024*s6],[u2+.018*s6,v2+.024*s6],.007*s6);bar([u2-.014*s6,v2-.004*s6],[u2+.022*s6,v2-.004*s6],.01*s6);bar([u2+.02*s6,v2-.002*s6],[u2+.036*s6,v2-.046*s6],.01*s6);bar([u2+.032*s6,v2-.044*s6],[u2+.047*s6,v2-.038*s6],.008*s6);arc(u2-.01*s6,v2-.03*s6,.034*s6,.0075*s6,Math.PI*.62,Math.PI*1.93)};const move=(u2,v2,f)=>f({bar:(a,b,w)=>bar([a[0]+u2,a[1]+v2],[b[0]+u2,b[1]+v2],w)});const strokes={T:"0,1.4 1,1.4;.5,1.4 .5,0",E:"0,0 0,1.4 .9,1.4;0,.72 .8,.72;0,0 .9,0",P:"0,0 0,1.4 .7,1.4 .95,1.2 .95,.9 .7,.68 0,.68",S:".95,1.2 .7,1.4 .25,1.4 0,1.15 .15,.8 .8,.62 .95,.3 .7,0 .2,0 0,.22",a:".1,.9 .5,1 .8,.85 .8,0;.8,.55 .3,.55 .05,.3 .25,0 .6,.05 .8,.25",k:"0,0 0,1.45;.75,1 0,.42;.25,.6 .8,0",r:"0,0 0,1;0,.65 .3,.95 .6,1",s:".75,.85 .4,1 .08,.8 .2,.58 .62,.45 .75,.2 .4,0 .02,.15",t:".3,1.35 .3,.2 .5,0 .75,.05;0,1 .7,1",n:"0,0 0,1;0,.7 .4,1 .75,.8 .75,0",d:".8,0 .8,1.45;.8,.7 .4,1 .08,.75 .08,.25 .4,0 .8,.3"};const text2=(word,u2,v2,unit,pitch2,w)=>{let x=u2;for(const l of word){if(l!==" ")for(const line of strokes[l].split(";")){const p=line.split(" ").map(q=>q.split(",").map(Number));for(let i=0;i+1<p.length;i++)bar([x+p[i][0]*unit*.8,v2+p[i][1]*unit],[x+p[i+1][0]*unit*.8,v2+p[i+1][1]*unit],w)}x+=pitch2*(l===" "?.45:l==="T"||l==="k"?1.05:l==="r"||l==="t"?.86:1.06)}};draw({person,chair,bar,arc,move,text:text2})}const south3=(u2,h,d=.004)=>{const[x,z]=garden2(u2,d);return[x,h,z]};const wash=k2=>{k2.bar([-.008,.018],[.009,-.014],.016);k2.bar([.011,.01],[.016,-.018],.006)};for(const u2 of[-.72,.286,1.293,2.324])sign(south3(u2,1.65),.607,.795,k2=>{k2.person(-.027,0,.1,false);k2.person(.027,0,.1,true);k2.move(0,-.123,wash);k2.bar([-.08,-.208],[.08,-.208],.009);k2.bar([-.024,-.224],[.024,-.224],.003)});sign(south3(-2.289,1.744,.134),.607,.795,k2=>{k2.person(-.022,0,.1,false);k2.bar([.012,.042],[.012,-.046],.004);k2.arc(.026,-.032,.012,.006,0,Math.PI*2,12);k2.bar([.026,.036],[.026,-.018],.01);k2.bar([-.088,-.109],[.088,-.109],.01)});for(const u2 of[2.395,1.393,.395]){const[x,z]=at3(-226.365,83.47,.795,-.607,u2,-1.776);sign([x,1.537,z],-.607,-.795,k2=>{k2.person(0,0,.105,true);k2.move(0,-.132,wash);k2.bar([-.032,-.225],[.032,-.225],.007)})}for(const v2 of[1.128,-.504]){const[x,z]=front2(v2,.004);sign([x,1.606,z],-.9654,-.261,k2=>{k2.chair(0,0,.104);k2.person(-.058,-.123,.052,true);k2.person(.004,-.123,.052,false);k2.person(.026,-.123,.052,true);k2.chair(.09,-.123,.054);k2.bar([-.062,-.202],[.104,-.202],.013);k2.bar([-.062,-.215],[.104,-.215],.003);k2.bar([.002,-.224],[.044,-.224],.004);k2.bar([-.034,-.238],[.076,-.238],.005)})}{const wall2=(u2,d)=>at3(-232.295,79.76,.9654,.261,u2,-2.69-d),line=(a2,b2,y0,y1,d,c7,k2="普通")=>kit.strip(wall2(a2,d/2),wall2(b2,d/2),y0,y1,d,c7,k2),gap=1316635;line(-.838,-.828,.668,2.29,.003,gap);line(.187,.197,.668,2.29,.003,gap);line(-.838,.197,.662,.672,.003,gap);line(-.862,.212,2.286,2.3,.005,gap);line(-.866,.216,2.3,2.318,.022,7765124);line(.041,.0445,.674,2.284,.002,2896184);for(const y2 of[.822,2.163]){const[x2,z2]=wall2(-.834,.008);pipe([x2,y2-.062,z2],[x2,y2+.062,z2],.0085,12172737,"鋼板",12)}line(.118,.14,1.25,1.319,.006,12830409,"鋼板");const[a,b]=wall2(.131,0),[c6,e]=wall2(.131,.014);pipe([a,.829,b],[c6,.829,e],.017,12172737,"鋼板",20);const[x,z]=wall2(-.722,.0035);sign([x,2.24,z],.261,-.9654,k2=>k2.text("EPS",0,0,.023,.029,.0042))}{const wall2=(v2,d)=>at3(-232.295,79.76,.9654,.261,1.43+d,v2),line=(a2,b2,y0,y1,d,c7)=>kit.strip(wall2(a2,d/2),wall2(b2,d/2),y0,y1,d,c7);line(-1.59,-1.58,.3,2.292,.003,1316635);line(-2.075,-2.065,.3,2.292,.003,1316635);line(-2.075,-1.58,2.292,2.31,.018,6120299);for(const y2 of[.6,1.25,1.96]){const[x,z]=wall2(-2.062,.008);pipe([x,y2-.06,z],[x,y2+.06,z],.0085,12172737,"鋼板",12)}const[a,b]=wall2(-1.632,0),[c6,e]=wall2(-1.632,.014);pipe([a,.555,b],[c6,.555,e],.017,12172737,"鋼板",20)}{const[x,z]=at3(-232.295,79.76,.9654,.261,-1.44-.0035,2.046);sign([x,.362,z],-.9654,-.261,k2=>k2.text("Takara standard",0,0,.0265,.0262,.0052),11449272)}for(const[f,c6]of[[(d,t)=>at3(-226.365,83.47,.795,-.607,2.978-d,.015+t),0],[(d,t)=>at3(-226.365,83.47,.795,-.607,-2.978+d,.025+t),1],[(d,t)=>at3(-232.295,79.76,.9654,.261,-1.182+t,2.69-d),2]]){kit.strip(f(.002,0),f(.4,0),2.682,2.688,.104,5988456);for(const t of[-.052,.052])kit.strip(f(.002,t),f(.4,t),2.684,2.766,.004,4869975)}const open=rockDetails(kit,scene);const rock=rockGarden(scene,light);const o=kit.end();const lamp=o.group.getObjectByName("小径灯").material;const end3="gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);";lamp.fragmentShader=lamp.fragmentShader.replace(end3,`
    float footDiffuser=power*(1.-smoothstep(52.,78.,dist));
    result+=vec3(1.18,.81,.49)*footDiffuser;
    ${end3}`);return{...o,rock,block:(x,z)=>o.block(x,z)||stoneBlock(x,z),passage:(x,z)=>open(x,z)||rockLane(x,z),update(p){o.update(p);rock.update(p)}}}var zannen={build,...rockMask,cut:clearShell,groups:[73],finish:`
    {
      vec2 a=P.xz-vec2(-232.295,79.76);
      vec2 b=P.xz-vec2(-226.365,83.47);
      vec2 ax=vec2(dot(a,vec2(.9654,.261)),dot(a,vec2(-.261,.9654)));
      vec2 bx=vec2(dot(b,vec2(.795,-.607)),dot(b,vec2(.607,.795)));
      bool room=(abs(ax.x)<1.375&&abs(ax.y)<2.625)||(abs(bx.x)<2.908&&abs(bx.y)<1.829);
      // 奥まった戸の外側の面と、その脇は外壁と同じ板
      bool door=length(a)<length(b)?ax.x<-1.20&&(dot(n.xz,vec2(.9654,.261))<-.5||ax.x<-1.282):abs(bx.y)>1.70&&bx.x>-1.21&&(dot(n.xz,vec2(.607,.795))*bx.y>0.||abs(bx.y)>1.78);
      bool first=length(a)<length(b);
      vec2 local=first?ax:bx;
      vec2 facing=first?vec2(dot(n.xz,vec2(.9654,.261)),dot(n.xz,vec2(-.261,.9654))):vec2(dot(n.xz,vec2(.795,-.607)),dot(n.xz,vec2(.607,.795)));
      float luminance=dot(base,vec3(.254,.627,.119));
      if(P.y>2.688){
        if(!first&&abs(bx.x)>2.57&&abs(bx.y-(bx.x>0.?.015:.025))<.050)discard;
        if(first&&ax.y>2.29&&abs(ax.x+1.182)<.050)discard;
      }
      if(room&&!door&&P.y<2.60){
        base=vec3(.381,.357,.35)*(.536+1.037*luminance+.185*sampleGrit.r);
      }else if(abs(n.y)<.5){
        bool side=abs(facing.x)>abs(facing.y);
        float along=side?local.y:local.x,aa=max(fwidth(along),.0006),seam=9.;
        if(!first&&side)seam=abs(fract((along-.030)/.827)-.5)*.827;
        else if(first&&side&&facing.x>0.)seam=min(abs(along-2.355),abs(fract((along-1.98)/.860+.5)-.5)*.860);
        else if(first&&side)seam=P.y>2.235||along>1.7?min(min(abs(along+.988),abs(along+.031)),min(min(abs(along-.649),abs(along-1.614)),abs(along-2.461))):9.;
        else if(first&&facing.y<0.)seam=min(P.y>2.30||P.y<.665?min(abs(along-.21),abs(along+.855)):9.,min(abs(along-.398),abs(along+1.010)));
        else if(first)seam=abs(along+.660);
        float lit=smoothstep(.0,.30,lightAt(P,n)),day=(1.-night)*(1.-after);
        vec3 plate=vec3(.395,.408,.430)*(.97+.05*sampleGrit.r),mirror=reflect(-view,n);
        // 屋根の外形（楕円で近似）。壁の前が屋根の下かどうかと、映り込む先が屋根の陰かどうかを見る
        mat2 span=mat2(-.5286,.8489,-.8489,-.5286);
        vec2 own=(P.xz+n.xz*.30-vec2(-228.475,79.889))*span/vec2(4.562,4.119);
        float shelter=1.-smoothstep(-.10,.16,length(own)-1.);
        // 日陰では空と砕石の照り返しを受けて青く明るむ。屋根の下は暗い
        base=plate*mix(vec3(1.),mix(mix(vec3(1.55,1.44,1.54),vec3(.86,.84,.90),shelter),vec3(.93,.96,1.06),lit),day);
        if(dist<120.){
          // ほうろうのつや。視線の先の砕石・空・屋根裏を、離れるほどぼかして映す
          float down=1.-smoothstep(-.05,.05,mirror.y),reach=min(mix((2.95-P.y)/max(mirror.y,.03),(P.y-.20)/max(-mirror.y,.03),down),24.);
          vec2 land=P.xz+mirror.xz*reach+down*sun.xz/max(sun.y,.2)*2.8*(1.-after);
          land=(land-vec2(-228.475,79.889))*span/vec2(4.562,4.119);
          float soft=.05+.035*reach,hid=1.-smoothstep(-soft,soft,length(land)-1.);
          vec3 seen=mix(mix(vec3(.74,.80,.90),vec3(.05,.055,.065),hid),mix(vec3(.80,.81,.84),vec3(.20,.22,.26),hid),down);
          float face=clamp(dot(view,n),0.,1.),shine=sqrt(.05+.95*pow(1.-face,5.));
          base+=day*(shine-.20)*1.25*seen*(1.-.6*lit);
        }
        float wallPowerS72=duration();
        if(wallPowerS72>.001&&dist<90.){
          vec3 glow=vec3(0.);
          const vec3 lampAt[${lamps.length}]=vec3[${lamps.length}](${lamps.map(([x,z,t])=>`vec3(${x.toFixed(2)},${(t-.1).toFixed(2)},${z.toFixed(2)})`).join()});
          for(int i=0;i<${lamps.length};i++){
            vec3 d=lampAt[i]-P;float t=dot(d,mirror),q=dot(d,d);
            if(dot(d,n)<.02||q>90.)continue;
            glow+=vec3(1.,.83,.50)*.62/(.5+q);
            // 乳白の筒の映り込み。遠いほどぼける
            if(t>0.){vec3 o=d-mirror*t;o.y*=.62;glow+=vec3(1.,.86,.56)*2.3*exp(-dot(o,o)/(.0045+.0040*t*t))/(1.+.12*t*t);}
          }
          base=mix(base,plate*mix(vec3(2.0,2.15,2.35),vec3(1.45,1.85,2.60),smoothstep(.5,2.4,P.y)),wallPowerS72)+wallPowerS72*glow;
        }
        if(!door||P.y>2.235)base*=1.-.40*(1.-smoothstep(.0018,.0018+aa*1.3,seam))*(1.-smoothstep(.004,.03,aa));
        base*=1.-.30*(1.-smoothstep(.0012,.0012+aa*1.3,abs(P.y-2.735)))*(1.-smoothstep(.004,.03,aa));
        gloss=.34;
      }else base=vec3(.375,.388,.410)*(.92+.15*sampleGrit.r);
    }
`};function eastWalkFields(fields){if(fields.length!==24576)throw Error("地表の区画数が異なります");const out=new Uint8Array(49152);out.set(fields,24576);const data=atob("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VQABAFRVVVUFAASqAAIAQAAIVRUAFQCqqlZQAAZVQFVVVRWgAAmqAgABAFBVAAEAVFVVVYEABKoAAgBAAAhVFQAVAKqqVlEABlVAAARVgAAJqgoAAQBQVQABAFRVVVWgAASqAAIAQAAIVRUAFQCoqlIAB1VAAARVAQAKqipQVQABAFRVVRWoAASqAAIAQAAIVRUAFQCoqkoAB1VBAAVVqAAKqkAVAAEAVVVVFagABKoAAwAACFUVABUAoKpqAAdVQQAFVaEACqpCBQABAFVVVQWoqoKqqgADAAAIVRUAFQCgqmoAB1VBAAVVhQAKqkIBAAEAVVVVAaqqgqqqAAMAAAhVFQAVAICqKgAHVUEABVUVoAAJqkIBQFVVVYEABaoAAgBAAAhVFQAVAICqqlRVVRVVVVVBAAZVgAAJqkIBQFVVVYEABaoAAgBAAAhVFQAWAKqqUlVVVFFVVUEABlUBoAAIqkIBUFVVVYEABaoAAgBQAAhVFQAWAKqqQgAGVUEABlUFgAAIqgIAAQBUVVVVgQAFqgACAFQACFUVABYAqKpCVVURVFVVQQAGVRWAAAiqAlEABFWBAAWqAAEAQAAJVRUAFgCgqgpVVRVRVVVBAAdVAAEAAAiqAAEAAAVVgQAFqgABAFAFAAhVFQAWAICqKlVVVUVVVUEAB1UFAAiqQAAFVYEABaoAAQBUAAEAAAhVFQAWAICqKlVVVVRVVUEAB1UVgAAHqkAABVWFAAWqAAEAFUAACFUVABcAqioABlVBAAhVAAEAAAeqUAAFVYUABapQFUAACFUVABcAqCoABlVBAAhVAagABqpUAAVVhQAEqipUFUAACFUVABcAqCpQAAVVQQAIVQWgAAaqVAAFVQUABKoKVVVQAAhVFQAXAKCqQAAFVUEACFUVgAAFqioABlUFqKqqqkIVUFVQAAdVFQAXAICqKlQABFVBAAlVAAEAAAWqSgAGVQWgqqqqUBUAAQAUQAAHVRUAFwCAqqpUAARVQQAJVQWoAASqQAAGVQWAqqoqVBUAAgAQAAdVFQAYAKqqUgAEVUEACVUVoKqqqgpQAAZVFQABAKqqClUVAAQAUAAFVRUAGACqqkoABFVBAApVgKqqqgJUAAdVAaiqUlUFAAQAQAAFVRUAGACqqmoABFVBAApVAQABAKqqQAAIVQUAAQAKVVUFAAUAUAAEVRUAGACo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");let pos=0;for(let i=0;i<data.length;){const v2=data.charCodeAt(i++);if(v2)out[pos++]=v2;else{const count=data.charCodeAt(i++);out.fill(data.charCodeAt(i++),pos,pos+count);pos+=count}}if(pos!==24192)throw Error("森東の舗装の記録を確認してください");return out}var woodsPaving=`
vec3 woodsCell(ivec2 q){
  int k=q.y*6+q.x/48;
  vec4 codes=texelFetch(lightList,ivec2(k&1023,textureSize(lightList,0).y-4+(k>>10)),0);
  int v=(int(codes[(q.x/12)&3])>>((q.x%12)*2))&3;
  return vec3(v==1?1.:0.,v==2?1.:0.,v==3?1.:0.);
}
vec3 woodsFinish(vec3 p){
  // 端の未記録帯を含めて4点とも記録内。分岐の向こうと北西は実写の確認端で既存材へ戻す。
  if(p.x<62.1||p.x>90.68||p.z< -109.4||p.z> -81.38||abs(p.y)>.037)return vec3(0.);
  vec2 uv=(p.xz-vec2(62.,-112.))*10.;
  ivec2 q=ivec2(floor(uv));
  vec2 w=fract(uv);
  vec3 a=mix(woodsCell(q),woodsCell(q+ivec2(1,0)),w.x);
  vec3 b=mix(woodsCell(q+ivec2(0,1)),woodsCell(q+ivec2(1,1)),w.x);
  vec3 surface=smoothstep(vec3(.14),vec3(.86),mix(a,b,w.y));
  surface.r*=smoothstep(-109.2,-107.73,p.z)*(1.-smoothstep(-82.97,-81.58,p.z));
  return surface;
}
// 348-3・4の暖灰と薄茶。目地と段ずれは東へ続くコモンズ前と連続、遠方は色の差を平均。
vec3 woodsUnit(vec3 unit,vec2 tile,float px,float joint,float weight){
  vec3 stone=hash32(tile+21.7);
  float contrast=1.-smoothstep(.011,.051,px);
  // 公式348-3・4の路面の濃淡を計測。既存材の粒や目地はここで重ねて暗くしない。
  float value=(stone.x+stone.y-1.)*.147;
  vec3 tint=mix(vec3(1.126,1.152,1.148),vec3(1.233,1.170,1.041),stone.z);
  vec3 correction=mix(vec3(1.1795,1.161,1.0945),tint*(1.+value),contrast);
  return unit*mix(vec3(1.),correction,weight);
}
// 347-3,4は見切り際の明るい小石。348-1と348-0は案内台と箱前で短く終わる。
vec3 woodsPebbles(vec2 p,float px,float soil){
  vec3 tint=vec3(.526,.503,.534);
  if(px<.026){
    vec4 stone=cobble(p);
    float shade=.76+.35*smoothstep(.0,.0026,stone.x)+.41*(stone.y-.5);
    vec3 pale=mix(vec3(1.076,.962,.912),vec3(.938,1.,1.105),stone.z);
    tint*=mix(vec3(1.),pale*shade,1.-smoothstep(.003,.026,px));
  }
  if(p.y> -86.&&p.x<82.5){
    float rim=smoothstep(.045,.39,soil)*(1.-smoothstep(.51,.88,soil));
    tint=mix(tint,vec3(.123,.126,.138),rim);
  }
  return tint;
}
`;var wide=1024;var grid={u0:-146,d0:-4,nu:218,nd:414};var gridRows=Math.ceil(grid.nu*grid.nd/wide);var markRows=1;var lines=32;var covers=44;var lineAt=gridRows*wide;var coverAt=lineAt+2*lines;var rows2=gridRows+markRows;function futurePavingRows(bytes2){if(bytes2.length!==rows2*wide*12)throw Error("未来区画の舗装の表のサイズが違います");if(bytes2[bytes2.length-12]!==lines||bytes2[bytes2.length-9]!==covers)throw Error("未来区画の線と蓋の件数が違います");const at3=(u2,d)=>12*((d-grid.d0)*grid.nu+u2-grid.u0);const pack=m=>Math.max(0,Math.min(255,Math.round(128+25*m)));function bed(rows4){const first=rows4[0][0],last=rows4.at(-1)[0];for(let i=1;i<rows4.length;i++){const[a,l,r]=rows4[i-1],[b,L,R]=rows4[i];for(let d=a;d<b;d++){const f=(d-a)/(b-a),lo=l+(L-l)*f,hi=r+(R-r)*f;for(let u2=9;u2<=19;u2++){bytes2[at3(u2,d)+2]=pack(Math.min(u2-lo,hi-u2,d-first,last-d))}}}}bed([[10,14.1,14.1],[11,13.5,14.6],[12,12.9,15],[15,10.6,15.9],[19,10.5,16.6],[23,11,16.9],[26,12,17.2],[29,14,16.9],[32,13.5,17.1],[34,12.6,17.2],[38,10.4,16.2],[39,10.3,16],[42,11.6,16.8],[45,11.1,16.7]]);bed([[96,14.7,14.7],[97,14,15.4],[99,12.1,16.6],[101,12.3,17.1],[105,12.6,17],[108,12.5,15.8],[109,13.4,14.7],[110,14,14]]);function trim(d0,stop,sections){for(const[k2,[start4,edge2]]of sections.entries()){const side3=start4<=stop?1:-1;for(let u2=Math.min(start4,stop);u2<=Math.max(start4,stop);u2++){const i=at3(u2,d0+k2)+2;bytes2[i]=Math.min(bytes2[i],pack(side3*(edge2-u2)))}}}trim(75,19,[[18,17],[17,17.2],[17,17.3],[17,17.39],[17,17.15],[17,16.72],[17,16.4],[17,16.54],[17,16.07],[17,15.32]]);trim(224,-63,[...Array(21).fill([-72,-70.5]),[-72,-71],[-72,-71.5]]);trim(292,-82,[[-84,-83.36],[-84,-83.48],[-84,-83.64],[-85,-83.84],[-85,-84.04],[-85,-84.24],[-85,-84.44],[-85,-84.64],[-85,-84.84],[-86,-84.98],[-86,-85.12],[-86,-85.28],[-86,-85.48],[-86,-85.68]]);trim(304,-103,[[-105,-106.75],[-107,-107.32],[-107,-107.95],[-107,-108.04],[-108,-108.13],[-108,-108.65],[-108,-109],[-109,-109.7],[-110,-111.25],[-111,-111.3],[-114,-114.65]]);trim(264,41,[[47,46.3],[47,46.6],[47,46.9],[47,47.02],[47,47.18],[46,46.94],[46,47.05],[46,47.22],[47,47.58],[47,47.95]]);for(let d=255;d<=295;d++)for(let u2=6;u2<=44;u2++){const x=-579.94689-.83082827*u2-.55652887*d,z=-680.955632-.55652887*u2+.83082827*d;if(x<-764.5||x>-743||z<-479||z>-452)continue;const i=at3(u2,d),side3=7.5-Math.abs(x+753.63-.02274*(z+476));const end3=-454.7-z-.02274*(x+753.15),gate=Math.min(side3,z+476.4,end3);bytes2[i+5]=pack(gate);if(z>-459)bytes2[i+4]=Math.max(bytes2[i+4],pack(Math.min(side3,-end3)));if(z>-472&&z<-453)bytes2[i+3]=pack(Math.min(-side3,Math.hypot(x+752.03,z+401.86)-52.6));else bytes2[i+3]=Math.min(bytes2[i+3],pack(-side3));bytes2[i+6]=Math.min(bytes2[i+6],pack(-gate));bytes2[i+8]=Math.min(bytes2[i+8],pack(-gate))}for(let d=288;d<=316;d++)for(let u2=23;u2<=40;u2++){const x=-579.94689-.83082827*u2-.55652887*d,z=-680.955632-.55652887*u2+.83082827*d;if(x<-788.25||x>-760.2)continue;const i=at3(u2,d)+3,r=Math.hypot(x+752.03,z+401.86);if(r>51.8&&r<54)bytes2[i]=Math.min(bytes2[i],pack(r-52.94))}for(let d=174;d<=180;d++)for(let u2=31;u2<=52;u2++){const i=at3(u2,d)+2;bytes2[i]=Math.min(bytes2[i],pack(Math.min(178.52-d,(u2-33.5-.35*(d-178))*.944)))}return bytes2}var futureFlags="  float futureZone=0.,futureSky=1.;\n";var futureAmbient=`
  ambientLight=mix(ambientLight,futureSky,futureZone);
`;var futureBounce=`
  // 照り返しの表は x=-684、z=-456 で終わる。手前40mで範囲外の一定値へなだらかにつなぐ。
  float futureRange=mix(1.,smoothstep(0.,40.,min(P.x+684.,P.z+456.)),futureZone);
  bounceLight=mix(vec4(.056),bounceLight,futureRange);
`;var futureNight=`
    reflected=mix(base*vec3(.093,.075,.048)*occ*vec3(.815,.832,.865),reflected,futureRange);
`;var futureGround=`
const vec3 futurePale=vec3(.588,.612,.668);
ivec4 futureTexel(int k){
  int top=textureSize(lightList,0).y-${4+rows2};
  // 24ビット整数は正確に入っている。0.5を足すと2^23以上で偶数への丸めが桁上がりするため足さない。
  return ivec4(texelFetch(lightList,ivec2(k&1023,top+(k>>10)),0));
}
void futureCell(ivec2 c,float w,inout vec4 low,inout vec4 mid,inout vec4 high){
  ivec4 t=futureTexel(c.y*${grid.nu}+c.x);
  low+=w*vec4(t&255);
  mid+=w*vec4((t>>8)&255);
  high+=w*vec4(t>>16);
}
// 長方形の敷石の目地。size は辺長、half は目地の半幅、w は投影幅。段ごとに半枚ずらす。
float futureJoint(vec2 p,vec2 size,float halfGap,vec2 w,out vec2 id){
  vec2 r=p/size;
  r.x+=.5*mod(floor(r.y),2.);
  id=floor(r);
  vec2 g=(.5-abs(fract(r)-.5))*size;
  vec2 s=(1.-smoothstep(max(vec2(0.),halfGap-w),halfGap+w,g))*min(vec2(1.),halfGap/w);
  return max(s.x,s.y);
}
// 幅 2*halfWidth の線が投影幅 2*w の中に占める割合。
float futureBand(float offset,float halfWidth,float w){
  return max(0.,min(offset+w,halfWidth)-max(offset-w,-halfWidth))/(2.*w);
}
`;var futurePaving=`
    // フューチャーライフゾーンの床。246〜341。輪郭は表、敷石と粒は式で描く。
    {
    vec2 futureX=dFdx(P.xz),futureY=dFdy(P.xz);
    if(!mapped&&!measuredWest&&P.y<.26&&P.y> -.08&&P.x> -874.&&P.x< -580.&&P.z> -734.&&P.z< -262.){
      vec2 loc=P.xz+vec2(579.94689,680.955632);
      const vec2 axisU=vec2(-.83082827,-.55652887),axisD=vec2(-.55652887,.83082827);
      vec2 q=vec2(dot(loc,axisU),dot(loc,axisD));
      vec2 cell=q-vec2(${grid.u0}.,${grid.d0}.);
      float before=clamp(max(futureSmooth,max(chowa,kaze)),0.,1.);
      // 246-2・254-4、06OC95673A/B。既設の側溝終端からコーンの先まで黒い搬入面。
      // u=3.18で歩道に接し、奥は既存の車路に戻す。格納庫の床、見学側の排水板には掛けない。
      if(q.y>14.6&&q.y<21.9&&q.x<3.4&&q.x> -6.9&&abs(P.y)<.012){
        float aa=clamp(.67*max(dp.x,dp.y),.0011,.19);
        float lane=min(3.18-q.x,min(q.y-14.6,21.7-q.y));
        float cover=smoothstep(-aa,aa,lane)*smoothstep(-6.9,-5.7,q.x);
        float grit=noise2(loc*174.3)+.414*noise2(loc*61.4);
        float dust=.897+.124*sampleGrit.r+.056*sampleGrit.b;
        base=mix(base,vec3(.263,.251,.347)*(dust+.64*grit*(1.-smoothstep(.005,.024,aa))),cover);
        n=normalize(mix(n,vec3(0.,1.,0.),cover*.929));
        vitrified=mix(vitrified,.128,cover);
        before=max(before,cover);
        futureSmooth=max(futureSmooth,cover);
      }
      // 289-0〜4・290-3、06OC95860E。L07南は距離表より先まで洗い出しが続く。
      // 西門座標で設備柵と塀の内側、車道手前の白線まで。出入口の小割は残す。
      float camp=-6.,campBed=-6.;
      if(P.x< -710.&&P.z> -300.&&abs(P.y)<.012){
        vec2 m=gateUV(P.xz,false)*vec2(1.,-1.);
        float edge=73.6+max(0.,.55*(m.x+109.));
        camp=min(min(m.x+134.6,-104.6-m.x),min(m.y-edge,93.35-m.y));
        // ベンチ横。点群で砂利と草が連続する範囲だけを除く。
        vec2 v=m-vec2(-117.7,76.95);
        campBed=min(2.25-length(vec2(.44*v.x,v.y+.12*v.x)),v.y+1.91+.27*v.x);
      }
      bool inGrid=min(cell.x,cell.y)>0.&&cell.x<${grid.nu-1}.&&cell.y<${grid.nd-1}.;
      if(inGrid||camp>0.){
        vec4 low=vec4(0.),mid=vec4(0.),high=vec4(0.);
        if(inGrid){
          ivec2 c=ivec2(cell);
          vec2 f=cell-vec2(c);
          futureCell(c,(1.-f.x)*(1.-f.y),low,mid,high);
          futureCell(c+ivec2(1,0),f.x*(1.-f.y),low,mid,high);
          futureCell(c+ivec2(0,1),(1.-f.x)*f.y,low,mid,high);
          futureCell(c+ivec2(1,1),f.x*f.y,low,mid,high);
        }
        float open=mid.z/255.;
        low=(low-128.)*.04;mid=(mid-128.)*.04;high=(high-128.)*.04;
        // 投影幅。区画の軸ごとに分け、斜めから見た目地だけが先に消えないようにする。
        vec2 w=.54*vec2(abs(dot(futureX,axisU))+abs(dot(futureY,axisU)),abs(dot(futureX,axisD))+abs(dot(futureY,axisD)));
        w=clamp(w,vec2(.0004),vec2(.6));
        float px=clamp(.62*max(dp.x,dp.y),.0009,.6);
        // 場外側には路面色も反射光も足さない。海側の柵は距離表の量子化より手前で止める。
        float edgeDistance=min(low.x,69.9-q.x);
        high.x=max(high.x,campBed);
        // 306-3・307-4。卓に沿う通路は格子補間後に丸くつなぐ。
        if(q.x> -5.&&q.x<7.&&q.y>205.&&q.y<217.){
          vec2 v=q-vec2(.25,209.5);
          float t=clamp(.4*v.x+.8*v.y,0.,3.5);
          float edge=length(v-vec2(.5,1.)*t)-1.3;
          float h=max(0.,1.8-abs(high.x-edge));
          high.x=min(high.x,edge)-h*h/7.2;
        }
        float inside1=smoothstep(0.,2.*px,edgeDistance),plot=smoothstep(-px,px,high.x);
        // 測量済み区画は残す。ただし実在する植込みの上まで舗装していた所は植込みを優先する。
        float own=max(inside1*max(1.-before,plot),smoothstep(0.,2.*px,camp));
        // 都市館とL04の周りの測量済み区画は、目地・溝・砂利の描き込みを残し、灰色の敷材の明るさだけを隣とそろえる。
        float tuned=inside1*before*(1.-plot)*smoothstep(-8.6,-7.,q.x)*smoothstep(3.4,4.6,q.y)*(1.-smoothstep(181.,196.,q.y));
        tuned*=smoothstep(.02,.09,base.b-base.r)*(1.-smoothstep(.62,.86,base.g));
        base=mix(base,base*(futurePale/walkFine),tuned);
        // 294-0・295-4。西ゲートから続く既存の小割も、この区画に入る所では濃淡が穏やかで青みが弱い。割付と目地は残す。
        float southern=chowa*(1.-kaze)*(1.-plot)*inside1*step(-362.2,P.z)*(1.-smoothstep(-342.,-306.,P.z));
        vec3 calm=walkBlock*vec3(1.115,1.05,.93);
        base=mix(base,calm+(base*vec3(1.03,1.,.94)-calm)*.5,southern);
        // 天空光と照り返しの立体データはこの区画の途中で終わる。範囲外の端の値を使わず、建物と日除けから求めた値を渡す。
        futureZone=smoothstep(0.,.5,edgeDistance)*(1.-smoothstep(-342.,-306.,P.z));
        futureSky=open;
        // 中央の人工芝（arena-verge.js）も同じ模様を読む。芝の上に亀裂状の筋を残さない。
        if(length(P.xz-vec2(-752.03,-401.86))<48.6)sampleGrit=vec3(.4656,.548,.715)*(1.+.13*noise2(q*.83)+.10*noise2(q*2.9));
        if(own>.003){
          float fine=1.-smoothstep(.005,.028,px);
          float grit=noise2(q*153.)+.37*noise2(q*54.7);
          // 共通の汚れ模様はひび割れの筋を含むため使わない。会期の床に無い筋を出さず、濃淡だけを置く。
          float stain=noise2(q*1.7)+.6*noise2(q*4.3);
          float dust=.995+.046*stain+.10*noise2(q*17.)*(1.-smoothstep(.02,.10,px));
          // 細粒の洗い出し。くら寿司の前後、海側の通り、店舗の前まで同じ明るい灰色。
          // 281-3・311-3・315。小割より明るい。航空写真の両者の比 1.7 に合わせる。
          vec3 face=futurePale*(dust+.263*grit*fine+.055*noise2(q*.37));
          float polish=.128,pebble=.24;
          float brick=smoothstep(-px,px,mid.x);
          if(brick>0.){
            // 西ゲート前から続く 74.6×299.7mm。原点と段を既存の割と共有する。
            vec2 m=gateUV(P.xz,false)*vec2(1.,-1.)+vec2(5.,-20.5);
            const vec2 across=vec2(.83236,.55424),along=vec2(-.55424,.83236);
            vec2 wm=clamp(.54*vec2(abs(dot(futureX,across))+abs(dot(futureY,across)),abs(dot(futureX,along))+abs(dot(futureY,along))),vec2(.0003),vec2(.33));
            const vec2 size=vec2(.0746,.2997);
            vec2 row=m/size;
            row.y+=.5*mod(floor(row.x),2.);
            vec2 gap=abs(fract(row+.5)-.5)*size;
            vec2 seam=(1.-smoothstep(max(vec2(0.),.0013-wm),.0023+wm,gap))*min(vec2(1.),.0021/wm);
            float wear=textureGrad(grain,m*.93,futureX*.93,futureY*.93).r;
            float near=1.-smoothstep(.012,.063,wm.x);
            float join=smoothstep(-396.,-363.,P.z);
            float tone=.19*(woodSeed(floor(row))-.5)*near;
            // 西ゲート側の既存区画との境（z=-362）では淡い石の割合と肌理を既存の式へ寄せる。
            vec3 stoneTint=vec3(1.062,1.0,.885)*(1.+vec3(.030,-.010,.012)*(woodSeed(floor(row)+vec2(61.,3.))-.5)*near);
            vec3 block=walkBlock*stoneTint*(1.+tone)*mix(.995+.055*stain+.13*noise2(m*61.)*fine,.79+.14*sampleGrit.r+.30*wear,join)*(1.-.46*max(seam.x,seam.y));
            // 遠くでも石の群れの濃淡が残る（298-1・312-1）。
            block*=1.+.10*noise2(m*vec2(1.9,.52))+.07*noise2(m*vec2(.61,.23));
            // 298-1・306-1・308-0。洗い出しへ向かう数mで淡い石の割合が増える。境は石の単位で崩す。
            float ratio=mix(.09+.70*(1.-smoothstep(.2,4.2,mid.x+1.3*noise2(q*.31))),1.,join);
            float pale=mix(step(woodSeed(floor(row)+vec2(17.,7.)),ratio),ratio,smoothstep(.014,.056,wm.x));
            block*=1.+vec3(.138,.127,.112)*pale;
            face=mix(face,block,brick);
            polish=mix(polish,.13,brick);
            pebble*=1.-brick;
          }
          // アリーナの園路。10×20cmの馬踏み。横断路と両端は薄紅、縦の通路と外周は灰色。
          float court=smoothstep(-px,px,mid.y);
          if(court>0.){
            bool north=P.z< -448.9&&P.x> -763.&&P.x< -745.1;
            vec2 id;
            vec2 ww=north?clamp(.54*(abs(futureX)+abs(futureY)),vec2(.0004),vec2(.6)):w;
            float joint=futureJoint(north?P.xz:q,vec2(.2,.1),.0042,ww,id);
            float near=1.-smoothstep(.016,.075,ww.y);
            vec2 stage=P.xz-vec2(-797.72516712,-368.59151510);
            float beam=2.54-abs(dot(stage,vec2(.55595099,-.83121507))-53.08);
            float ends=max(min(-799.4-P.x,P.z+428.),min(P.x+716.,P.z+393.));
            float rose=smoothstep(-px,px,max(beam,ends));
            vec3 paver=mix(vec3(.585,.581,.596),vec3(.655,.594,.552),rose);
            paver*=(1.+.115*(woodSeed(id+vec2(3.,29.))-.5)*near)*(.993+.05*stain+.17*grit*fine)*(1.-.44*joint);
            face=mix(face,paver,court);
            polish=mix(polish,.09,court);
            pebble*=1.-court;
          }
          // 331-3。門の通路は濃い灰色で、目地が通路の長手に通る。
          float passage=smoothstep(-px,px,high.y);
          if(passage>0.){
            bool north=P.z< -445.;
            vec2 side=north?vec2(.99974142,-.02273975):vec2(.3353,.9421);
            vec2 alongGate=north?vec2(-side.y,side.x):vec2(side.y,-side.x);
            vec2 span=vec2(dot(P.xz,alongGate),dot(P.xz,side));
            float ws=clamp(.54*(abs(dot(futureX,side))+abs(dot(futureY,side))),.0004,.6);
            vec2 id;
            float joint=futureJoint(span,vec2(.298,.0985),.0036,vec2(max(ws,px),ws),id);
            float near=1.-smoothstep(.016,.075,ws);
            vec3 slab=vec3(.512,.513,.527)*(1.+.10*(woodSeed(id+vec2(41.,5.))-.5)*near)*(.993+.05*stain+.15*grit*fine)*(1.-.5*joint);
            face=mix(face,slab,passage);
            polish=mix(polish,.09,passage);
            pebble*=1.-passage;
          }
          // 線状排水・破線・壁際の側溝・蓋。格子が指す1件だけを読む。
          ivec4 near4=inGrid?futureTexel(int(floor(cell.y+.5))*${grid.nu}+int(floor(cell.x+.5))):ivec4(0);
          int lineId=near4.w&255,coverId=(near4.w>>8)&255;
          if(lineId>0){
            vec4 ends=vec4(futureTexel(${lineAt-2}+2*lineId))/20000.-200.;
            ivec4 kind=futureTexel(${lineAt-1}+2*lineId);
            vec2 way=ends.zw-ends.xy;
            float reach=length(way);
            way/=reach;
            vec2 rel=q-ends.xy,cross2=vec2(-way.y,way.x);
            vec2 wayXZ=way.x*axisU+way.y*axisD,crossXZ=cross2.x*axisU+cross2.y*axisD;
            float wl=max(.0006,.5*(abs(dot(futureX,wayXZ))+abs(dot(futureY,wayXZ))));
            float wc=max(.0006,.5*(abs(dot(futureX,crossXZ))+abs(dot(futureY,crossXZ))));
            float along=dot(rel,way),halfWidth=float(kind.x)*.00005;
            float cut=futureBand(dot(rel,cross2),halfWidth,wc);
            cut*=smoothstep(-wl-.004,wl+.004,along)*(1.-smoothstep(reach-wl-.004,reach+wl+.004,along));
            if(kind.y==1)cut*=1.-smoothstep(-wl-.002,wl+.002,abs(mod(along+float(kind.w)*.0001+1.,2.)-1.)-.5);
            vec3 ink=vec3(.135,.138,.152);
            if(kind.y==2){
              // 細い開口が並ぶ溝。近くでは2cmごとの桟、遠くでは平均。
              float slit=smoothstep(.0042,.0066,abs(fract(along/.021)-.5)*.021);
              ink=mix(vec3(.150,.153,.166),vec3(.44,.45,.475),mix(slit,.42,smoothstep(.0012,.0052,wl)));
            }
            if(kind.y==3){
              float bar=smoothstep(.0055,.0085,abs(fract(along/.03)-.5)*.03);
              float rim2=step(halfWidth-.018,abs(dot(rel,cross2)));
              ink=mix(vec3(.46,.475,.505),vec3(.205,.21,.225),max(0.,mix(bar,.5,smoothstep(.004,.016,wl))-rim2));
            }
            face=mix(face,ink,cut);
            pebble*=1.-cut;
          }
          if(coverId>0){
            ivec4 plate=futureTexel(${coverAt-1}+coverId);
            vec2 rel=q-(vec2(plate.xy)/20000.-200.);
            int type=plate.z/100000;
            float size=float(plate.z-type*100000)*.0001;
            bool round2=type!=2&&type!=4;
            float away=round2?length(rel):max(abs(rel.x),abs(rel.y));
            float inside2=1.-smoothstep(size-px,size+px,away);
            if(inside2>0.){
              float lip=1.-smoothstep(.006,.012+px,abs(away-size+.012));
              if(type==1){
                // 白い枠の丸い人孔。内側は周囲と同じ敷材を詰めた蓋。
                float ring=smoothstep(size-.095-px,size-.095+px,away);
                face=mix(face,vec3(.735,.745,.765)*(dust+.12*grit*fine),inside2*ring);
                face*=1.-.45*(1.-smoothstep(.003,.006+px,abs(away-size+.095)))*min(1.,.005/px)*inside2;
              }else{
                vec3 metal=type==0?vec3(.292,.302,.328):type==2?vec3(.468,.482,.512):type==3?vec3(.20,.205,.218):vec3(.335,.345,.365);
                if(type==0||type==2){
                  vec2 knob=abs(fract(rel/.046)-.5);
                  metal*=1.+.20*(smoothstep(.23,.31,max(knob.x,knob.y))-.5)*(1.-smoothstep(.006,.02,px));
                }
                if(type==4)metal*=1.-.50*mix(smoothstep(.0055,.0085,abs(fract(rel.x/.03)-.5)*.03),.5,smoothstep(.004,.016,px));
                metal*=(dust+.10*grit*fine)*(1.-.42*lip*min(1.,.012/px));
                face=mix(face,metal,inside2);
              }
              pebble*=1.-inside2;
            }
          }
          // 柵の内側の淡い帯と、足場の下の茶色。
          float pale=smoothstep(-px,px,high.z),tan1=smoothstep(-px,px,high.w);
          face=mix(face,vec3(.602,.607,.612)*(dust+.29*grit*fine),pale);
          face=mix(face,vec3(.545,.437,.352)*(dust+.12*noise2(q*7.3)+.52*grit*fine),tan1);
          // 土手の人工芝は中央の芝と同じ材。柵の外は刈った芝の縁と低木の地面。
          float turf=smoothstep(-px,px,low.y),verge=smoothstep(-px,px,low.z+.03*noise2(q*9.7)*(1.-smoothstep(.03,.2,px)));
          float planted=plot;
          float green=max(turf,max(verge,planted));
          if(green>0.){
            float strand=textureGrad(grass,q*.63,futureX*.63,futureY*.63).g-.379;
            float blade=textureGrad(grass,q.yx*.41,futureX*.41,futureY*.41).g-.379;
            vec3 lawn=vec3(.355,.432,.142)*(1.+.86*strand+.07*stain);
            vec3 rough=vec3(.302,.352,.158)*(1.+1.18*blade+.23*noise2(q*2.1)+.21*noise2(q*.53));
            // 生垣の根元に土が見える側。柵へ近いほど陰る。
            float root=smoothstep(.55,1.5,low.z);
            vec3 soil=vec3(.262,.239,.206)*(1.+.42*grit*fine+.30*noise2(q*3.7));
            rough=mix(rough,soil,.52*root*smoothstep(-.18,.34,noise2(q*1.7)));
            face=mix(face,rough,verge);
            face=mix(face,lawn,turf);
            // 植込み。外周の約35cmは砂利の見切り、内側は草と腐葉土。
            float inner=smoothstep(.31,.43,high.x+.06*noise2(q*6.1));
            vec3 bark=vec3(.468,.402,.386)*(1.+.24*noise2(q*31.)*(1.-smoothstep(.01,.06,px))+.44*grit*fine);
            vec3 thicket=mix(soil,vec3(.254,.312,.134)*(1.+1.24*blade+.26*noise2(q*1.9)),smoothstep(-.32,.10,noise2(q*1.3)+.42*(blade+.05)));
            face=mix(face,mix(bark,thicket,inner),planted);
            polish*=1.-green;
            pebble*=1.-green;
          }
          base=mix(base,face,own);
          n=normalize(mix(n,vec3(0.,1.,0.),own*.94));
          vitrified=mix(vitrified,polish,own);
          futureSmooth=max(futureSmooth,own);
          if(pebble>.02&&P.y<.08)washAggregate(base,n,P.xz,pebble*own,max(dp.x,dp.y),rain);
        }
      }
    }
    }
`;import*as T11 from"./lib/three.module.min.js";function classifyShell(mesh,near2){const{group}=mesh.userData;if(group!==81&&group!==76)return;const[x,y2,z,r,limit3]=group===81?[-275.33687,8.27499,33.21515,5.60049,near2?.006:.591]:near2?[-288.131,7.705,-5.126,9.304,.146]:[-288.059,7.826,-5.242,9.094,.213];const geo=mesh.geometry;const pos=geo.getAttribute("position"),index=geo.getIndex().array;const mask=new Uint8Array(pos.count);for(let i=0;i<pos.count;i++){const d=Math.hypot(pos.getX(i)-x,pos.getY(i)-y2,pos.getZ(i)-z);mask[i]=Math.abs(d-r)<limit3?1:0}let count=0;for(let i=0;i<index.length;i+=3){const a=index[i],b=index[i+1],c6=index[i+2];if(!mask[c6])continue;if(!mask[b]){index[i]=c6;index[i+1]=a;index[i+2]=b}else if(!mask[a]){index[i]=b;index[i+1]=c6;index[i+2]=a}else count++}if(!count)return;mesh.userData.shellFaces=count;geo.setAttribute("onShell",new T11.BufferAttribute(mask,1));mesh.material.uniforms.shellMode.value=1}var shellJoints=`
 if(emitter>1.5){
   vec3 d=normalize(P-vec3(-275.33687,8.27499,33.21515));
   float a=atan(d.x,d.z)*2.546479+.193;
   float v=asin(clamp(d.y,-1.,1.))*2.546479-.49;
   float j=floor(v),q=fract(v);
   float ax=a+.5*j;
   float s0=abs(fract(ax-.5*q+.5)-.5);
   float s1=abs(fract(ax+.5*q+.5)-.5);
   float px=max(.001,fwidth(a)+fwidth(v));
   float l=min(min(s0,s1)*max(.4,1.-d.y*d.y),min(q,1.-q));
   float cut=(1.-smoothstep(.002,.005+.41*px,l))*min(1.,.021/px);
   vec2 uv=vec2(a*.375,v*.36);
   vec2 mottling=texture2D(grain,uv).rg;
   result*=1.+.256*(mottling.g-.53)+.163*(mottling.r-.49)-.249*cut;
 }`;import*as T12 from"./lib/three.module.min.js";var u=.83236;var v=.55424;var norm=u*u+v*v;var x0=-589.42;var z0=-286.1;var width=[-15,-12.5,-10,-7.5,-5,0,6,10,15,20,25,30,35,40,42.5,45,47.5,50,52.5,55];var depth2=[20.45,22,24,27.25,30,32,34,37,40,42,43.75];var rise3=[0,.022,.051,.097,.137,.161,.137,.089,.047,.021,0];var nw=width.length;var y=(i,j)=>rise3[j]*Math.min(1,(width[i]+15)/10,(55-width[i])/15);var point2=(t,d)=>[x0+(u*t-v*d)/norm,z0+(v*t+u*d)/norm];function westHeight(x,z){if(x<-630||x>-554||z<-278||z>-218)return 0;const a=x-x0,b=z-z0,t=a*u+b*v,d=b*u-a*v;if(t<=-15||t>=55||d<=20.45||d>=43.75)return 0;let i=0,j=0;while(t>width[i+1])i++;while(d>depth2[j+1])j++;const s6=(t-width[i])/(width[i+1]-width[i]),r=(d-depth2[j])/(depth2[j+1]-depth2[j]);return s6+r<=1?y(i,j)*(1-s6-r)+y(i+1,j)*s6+y(i,j+1)*r:y(i+1,j+1)*(s6+r-1)+y(i,j+1)*(1-s6)+y(i+1,j)*(1-r)}function fitWestSign(sign){const p=sign.geometry.attributes.position;for(let i=0;i<p.count;i++){const[x,z]=point2(-p.getX(i)-sign.position.x,-p.getZ(i)-sign.position.z);p.setY(i,westHeight(x,z))}p.needsUpdate=true;buildVenueNormals(sign.geometry)}var westFinish=`
    vec2 m=gateUV(P.xz,false)*vec2(1.,-1.);
    float sx=m.x+5.;
    float d=m.y;
    float cell=clamp(sx*10.,0.,599.999);
    int k=int(cell);
    float shift=mix(texelFetch(tex,ivec2(k,0),0).r,texelFetch(tex,ivec2(k+1,0),0).r,fract(cell));
    float colX=sx/.0746-(shift*255.-127.)/64.;
    int lane=clamp(int(floor(colX)),0,815);
    float code=floor(texelFetch(tex,ivec2(lane,1),0).r*255.+.5);
    float row=(d-20.5)/.2997-(code-128.)/252.;
    int rr=clamp(int(floor(row))+3,2,74);
    float level=floor(texelFetch(tex,ivec2(lane,rr),0).r*255.+.5);
    vec2 loc=vec2(colX,row);
    vec2 aa=max(vec2(.00008),fwidth(m)*.57);
    vec2 gap=(fract(loc+.5)-.5)*vec2(.0746,.2997);
    vec2 seam=(1.-smoothstep(max(vec2(0.),.0013-aa),.0023+aa,abs(gap)))*min(vec2(1.),.0021/aa);
    seam.y*=step(.5,code);
    float detail=1.-smoothstep(.012,.063,aa.x);
    float tone=(level-3.5)*.068*step(.5,level)*detail;
    float grit=texture2D(grain,m*.93).r;
    vec3 mixStone=walkBlock*(1.+tone)*(.79+.14*sampleGrit.r+.30*grit);
    float w=1.-smoothstep(37.7,38.4,d);
    w*=smoothstep(.0,.3,sx)*(1.-smoothstep(59.7,60.,sx))*smoothstep(20.49,20.53,d);
    // 上屋下や他区画に地表法線を伝えない。目地の斜面だけを近接で表現。
    vec2 bevel=sign(gap)*seam*(1.-seam)*.51*w*detail;
    n=normalize(n-vec3(.83236*bevel.x-.55424*bevel.y,0.,.55424*bevel.x+.83236*bevel.y));
    base=mix(base,mixStone*(1.-.46*max(seam.x,seam.y)),w);
`;function westCourt(scene,light,shape2,raw){const p=[],index=[];for(let j=0;j<depth2.length;j++)for(let i=0;i<nw;i++){const[x,z]=point2(width[i],depth2[j]);p.push(x,y(i,j),z);const a=j*nw+i;if(i+1<nw&&j+1<depth2.length)index.push(a,a+nw,a+1,a+nw,a+nw+1,a+1)}const corners=[[-15,20.45],[55,20.45],[55,43.75],[-15,43.75]];shape2.holes.push(new T12.Path(corners.map(([t,d])=>{const[x,z]=point2(t,d);return new T12.Vector2(x,-z)})));const geo=new T12.BufferGeometry;geo.setAttribute("position",new T12.Float32BufferAttribute(p,3));geo.setIndex(index);buildVenueNormals(geo);if(raw.byteLength!==816*75)throw Error("西門の列別測量データが不正です");const data=new T12.DataTexture(new Uint8Array(raw),816,75,T12.RedFormat);data.needsUpdate=true;const mat=light.material(1,data);mat.uniforms.mapped.value=false;mat.uniforms.measuredWest.value=true;const mesh=new T12.Mesh(geo,mat);mesh.name="西門内側・舗装と排水勾配";scene.add(mesh)}var clamp2=x=>Math.min(1,Math.max(0,x));function signal(h,s6,p){const channel=i=>{const w=Math.abs((h+360+i*120)%360/60-3);return 1.47*Math.pow(1-clamp2(s6)*(1-clamp2(w-1)),1.48)};return[channel(0),channel(2),channel(1),p]}var daytime=[[[0,21,.91,.58],[4.63,29,.97,.77],[6.6,9,.71,.58],[9.24,347,.71,.4],[11.36,267,.46,.24],[13.67,260,.17,.103],[15.1,253,.09,.089],[19,324,.83,.47],[21,339,.986,.68],[26,346,.936,.6],[27.2,342,.898,.4],[30.8,209,.96,.41],[35.1,215,.928,.55],[37.2,284,.67,.063],[39,314,.98,.4],[43,334,.93,.49],[44,337,.93,.44]],[[0,352,.916,.427],[5,341,.97,.44],[8.7,295,.79,.37],[11.07,341,.68,.43],[14.1,243,.51,.14],[17.4,230,.71,.2],[21.9,330,.87,.42],[26.24,306,.78,.5],[30,216,.78,.43],[34.72,215,.72,.68],[39.3,219,.55,.11],[44,340,.84,.4]],[[0,350,.96,.44],[4.82,352,.97,.398],[8.8,324,.81,.6],[11,291,.71,.44],[12.57,251,.11,.1],[14.57,233,.08,.098],[18.6,340,.66,.39],[24,335,.83,.54],[28.18,201,.85,.47],[36.4,202,.81,.6],[37.4,238,.62,.136],[42.2,257,.12,.084],[44,306,.7,.45]]].map(track=>track.map(([t,h,s6,b])=>[t,signal(h,s6,b)]));var iris=`
uniform vec4 hornSignal[6];
vec3 irisColor(float number){return hornSignal[clamp(int(number+.5),1,6)-1].rgb;}
float irisPhase(float number){return hornSignal[clamp(int(number+.5),1,6)-1].a;}
`;var reflectedIris=iris+`
vec3 irisFall(vec3 p,vec3 n,vec3 v,vec3 center,vec3 axis,float k,float brilliance){
  vec3 delta=p-center;
  float rr=dot(delta,delta)+1.;
  vec3 outgoing=delta*inversesqrt(rr);
  float beam=smoothstep(.39,.991,dot(outgoing,axis));
  float lobe=pow(sat(dot(n,normalize(v-outgoing))),mix(26.,75.,rain));
  vec3 tint=irisColor(k);
  vec3 c=mix(tint,vec3(.95,1.,1.),.226)*irisPhase(k);
  return c*(brilliance/rr)*beam*max(.02,-outgoing.y)*(.17+lobe*(.6+3.19*rain));
}
vec3 forecourt(vec3 p,vec3 n,vec3 v,vec3 base){
  vec3 indirect=irisFall(p,n,v,vec3(-19.086,9.31,149.351),vec3(-.749,-.577,.325),1.,53.);
  indirect+=irisFall(p,n,v,vec3(-17.329,2.272,157.84),vec3(-.93,.0,-.367),5.,12.);
  indirect+=irisFall(p,n,v,vec3(-25.474,4.25,146.164),vec3(-.367,.0,.93),6.,16.);
  indirect+=irisFall(p,n,v,vec3(-28.552,6.289,142.874),vec3(-.367,.0,.93),3.,15.);
  vec2 x=p.xz-vec2(-18.43,149.22);
  float warm=1./(1.+dot(x,x)*.016);
  return indirect*(.51+base*2.)+base*(vec3(.391,.304,.226)*warm+vec3(.14,.153,.189));
}
`;import{DataTexture as DataTexture2,RGBAFormat,FloatType,Vector3 as Vector35}from"./lib/three.module.min.js";var cols=320;var rows3=240;var start3=cols*rows3;var pitch=6;var wide2=1024;function areaRig(mobile,course,tones,future){const all=[],stats={};const lightList={value:null};const uniforms={lightList,barCount:{value:0}};let dirty=true;function line(a,b,c6,range=5,soft=.28,down=0,axis3=null,day=0){const va=new Vector35().fromArray(a),vb=new Vector35().fromArray(b);const center2=va.clone().lerp(vb,.5),delta=vb.clone().sub(va);const forward=axis3?new Vector35().fromArray(axis3).normalize():null;all.push({center:center2,delta,va,range,soft,c:c6,down,forward,day,radius:.5*delta.length()+range});dirty=true}function update(){if(!dirty)return;dirty=false;let links=0,max=0;const cells=new Map;for(const[i,{va,delta,range}]of all.entries()){const lenSq=delta.x**2+delta.z**2;const x02=va.x+960,z02=va.z+960,x1=x02+delta.x,z1=z02+delta.z;const lo=(a,b)=>Math.max(0,Math.floor((Math.min(a,b)-range)/pitch));const hi=(a,b,n2)=>Math.min(n2-1,Math.floor((Math.max(a,b)+range)/pitch));for(let z=lo(z02,z1);z<=hi(z02,z1,rows3);z++){for(let x=lo(x02,x1);x<=hi(x02,x1,cols);x++){const dx=(x+.5)*pitch-x02,dz=(z+.5)*pitch-z02;const f=lenSq?Math.max(0,Math.min(1,(dx*delta.x+dz*delta.z)/lenSq)):0;if(Math.hypot(dx-f*delta.x,dz-f*delta.z)>range+pitch*.70711)continue;const k2=x+z*cols;if(!cells.has(k2))cells.set(k2,[]);max=Math.max(max,cells.get(k2).push(i));links++}}}const base=start3+Math.ceil(links/4);const pavingRows=tones?tones.length/(wide2*12):0;if(tones&&pavingRows!==1&&pavingRows!==2&&pavingRows!==4)throw Error("敷材の位置の記録に誤りがあります");const futureRows=future?future.length/(wide2*12):0;if(!Number.isInteger(futureRows))throw Error("未来区画の舗装の記録に誤りがあります");if(course&&(course.length>start3*3||course.length%3))throw Error("舗装データの長さが違います");const h=Math.ceil((base+4*all.length)/wide2)+futureRows+pavingRows;const previous=lightList.value,image=previous?.image;const reuse=image?.width===wide2&&image.height===h&&image.data instanceof Float32Array&&image.data.length===wide2*h*4&&!previous.onUpdate&&previous.source.dataReady!==false;const data=reuse?image.data.fill(0):new Float32Array(wide2*h*4);if(future){for(let i=0,j=(h-pavingRows-futureRows)*wide2*4;i<future.length;i+=3,j++)data[j]=future[i]+256*future[i+1]+65536*future[i+2]}if(tones){for(let i=0,j=(h-pavingRows)*wide2*4;i<tones.length;i+=3,j++)data[j]=tones[i]+256*tones[i+1]+65536*tones[i+2]}if(course){for(let i=0,j=3;i<course.length;i+=3,j+=4)data[j]=course[i]+256*course[i+1]+65536*course[i+2]}let offset=start3*4;for(const[cell3,indices]of cells){data[cell3*4]=offset;data[cell3*4+1]=indices.length;data[cell3*4+2]=indices.some(i=>all[i].day>0)?1:0;for(const j of indices)data[offset++]=base+4*j}for(const[i,{va,delta,range,c:c6,soft,down,forward,day}]of all.entries()){const n2=(base+4*i)*4;data.set([va.x,va.y,va.z,1/(range*range),delta.x,delta.y,delta.z,soft*soft,c6[0],c6[1],c6[2],down,forward?.x||0,forward?.y||0,forward?.z||0,(forward?2:0)+Math.max(0,Math.min(1,day))],n2)}if(reuse)previous.needsUpdate=true;else{const tex=new DataTexture2(data,wide2,h,RGBAFormat,FloatType);tex.needsUpdate=true;previous?.dispose();lightList.value=tex}uniforms.barCount.value=all.length;Object.assign(stats,{count:all.length,max,links,bytes:data.byteLength})}return{uniforms,line,update,all,stats}}var localLight=`
uniform int barCount;
uniform highp sampler2D lightList;
vec4 barFetch(int i){return texelFetch(lightList,ivec2(i&1023,i>>10),0);}
vec3 nearFixtures(vec3 p,vec3 n,vec3 v,vec3 albedo,float smoothness,float dimmer){
  ivec2 cell=ivec2(floor((p.xz+960.)/6.));
  if(any(lessThan(cell,ivec2(0)))||cell.x>=320||cell.y>=240)return vec3(0.);
  ivec3 entry=ivec3(barFetch(cell.x+320*cell.y).xyz);
  if(entry.y<1||(entry.z==0&&dimmer<.0001))return vec3(0.);
  vec3 sum=vec3(0.);
  vec3 r=reflect(-v,n);
  // 直近の点で拡散光、反射方向に最も近い位置で、面粗度に応じた反射光を計算。
  for(int i=0;i<entry.y;i++){
    int at=entry.x+i;
    int k=int(barFetch(at>>2)[at&3]);
    vec4 start=barFetch(k),span=barFetch(k+1);
    vec3 d=start.xyz-p,line=span.xyz;
    float ll=max(.00001,dot(line,line));
    float along=-dot(d,line)/ll;
    vec3 l=d+line*sat(along);
    float r2=dot(l,l)+span.w;
    float cutoff=1.-r2*start.w;
    if(cutoff<=0.)continue;
    vec4 flux=barFetch(k+2),axis=barFetch(k+3);
    float fall=inversesqrt(max(.0001,r2));
    float beam=mix(1.,smoothstep(-.37,.64,l.y*fall),flux.w);
    beam*=mix(mod(axis.w,2.),1.,dimmer);
    if(axis.w>=2.)beam*=smoothstep(-.065,.22,-dot(axis.xyz,l)*fall);
    if(beam<.00001)continue;
    vec3 finish=d+line;
    float fraction=2./(sqrt(dot(d,d)+span.w)+sqrt(dot(finish,finish)+span.w));
    float integrated=fraction*fall;
    float ndl=dot(n,l)*fall;
    float diffuse=clamp(.081+.919*ndl,.023,1.);
    vec3 perp=line-r*dot(r,line);
    vec3 specRay=d+line*sat(-dot(perp,d)/max(.00001,dot(perp,perp)));
    vec3 lightDir=normalize(specRay+vec3(.00001));
    vec3 h=normalize(v+lightDir+vec3(.00001));
    float nv=sat(dot(n,v)),nl=sat(dot(n,lightDir));
    float graze=pow(1.-sat(dot(v,h)),5.);
    float rough=mix(.446,.117,smoothness);
    float alpha2=min(.64,rough*rough+.113*span.w*fall*fall);
    float nh=sat(dot(n,h));
    float den=nh*nh*(alpha2-1.)+1.;
    float spec=(.036+.81*graze)*alpha2/(12.56637*den*den+.00001);
    spec*=nl/(max(.07,nv*nl)+.49*rough*(nv+nl)+.026);
    vec3 f=albedo*diffuse+min(1.78,spec*(.39+.86*smoothness));
    sum+=f*flux.rgb*(integrated*beam*cutoff*cutoff);
  }
  return min(sum,albedo*1.86+vec3(.334));
}
`;var reflectiveInterface=`
float fresnelDielectric(float cosIncident, float etaIncident, float etaTransmitted) {
    float ci = clamp(abs(cosIncident),0.0,1.0);
    float ei = max(etaIncident,0.000001), et = max(etaTransmitted,0.000001);
    if (abs(ei-et)<0.0000001) return 0.0;
    float sinT2 = (ei*ei)/(et*et)*max(0.0,1.0-ci*ci);
    if (sinT2>=1.0) return 1.0;
    float ct = sqrt(max(0.0,1.0-sinT2));
    float rs = (ei*ci-et*ct)/max(ei*ci+et*ct,0.000001);
    float rp = (et*ci-ei*ct)/max(et*ci+ei*ct,0.000001);
    return clamp(0.5*(rs*rs+rp*rp),0.0,1.0);
}
vec3 beerTransmittance(vec3 extinction, float pathLength) {
    return exp(-max(extinction,vec3(0.0))*max(pathLength,0.0));
}
float causticLace(vec2 p, float time, float footprint) {
    vec2 q=p+0.22*vec2(sin(1.7*p.y+time),cos(1.3*p.x-0.7*time));
    float f=sin(2.9*q.x+q.y)+0.80*sin(2.6*q.y-1.2*q.x);
    float width=clamp(2.0*footprint,0.015,0.30);
    float line=1.0-smoothstep(0.055,0.055+width,abs(f));
    return mix(line,0.085,smoothstep(0.08,0.32,footprint));
}
`;var residualDrops=`
vec3 capillary(float r,float a){
    float k=58.,g=9.81/.12,b=.000073/(.12*.12*.12);
    float w=sqrt(k*(g+b*k*k)), v=(g+3.*b*k*k)/(2.*w);
    float t=a*.235;
    float chirp=(3.*b*k-v*v)/w*100.*t;
    float R=sqrt(r*r+.0004), dr=r/R;
    float d=R-v*t, inv=1./(1.+chirp*chirp);
    float env=exp(-50.*d*d*inv)*sqrt(sqrt(inv));
    float ph=k*R-w*t-.5*atan(chirp)+50.*d*d*chirp*inv;
    float A=.00348*env*exp(-.24*t)*smoothstep(0.,.24,a)
           *(1.-smoothstep(2.58,3.3,a))*inversesqrt(sqrt(.0676+R*R));
    float f=k+100.*d*chirp*inv, l=-100.*d*inv-.5*R/(.0676+R*R);
    float c=cos(ph),s=sin(ph);
    float dl=-100.*inv+.5*(R*R-.0676)/((.0676+R*R)*(.0676+R*R));
    float dy=l*c-f*s, ddy=(l*l-f*f+dl)*c-(2.*l*f+100.*chirp*inv)*s;
    return A*vec3(c,dr*dy,dr*dr*ddy+.0004*dy/(R*R*R));
}
vec2 dripGradient(vec2 p,float elapsed,float footprint,float damp){
 float visible=1.-smoothstep(.003,.018,footprint);
 if(visible*damp<.004)return vec2(.0);
 vec2 pitch=vec2(.73,.81);
 vec2 cell=floor(p/pitch);
 vec2 seed=fract((cell*vec2(5.687,.871)+cell.yx*vec2(.1533,7.156))*.847);
 float age=mod(elapsed*4.25532+dot(seed,vec2(63.,213.3)),14.);
 if(age>=3.3)return vec2(0.);
 vec2 local=p-(cell+vec2(.382)+seed*.236)*pitch;
 float dist=length(local);
 if(dist>.264)return vec2(.0);
 vec3 wave=capillary(dist/.12,age);
 return wave.y*local/max(dist,.0001)*(.34*visible*damp)*(1.-smoothstep(.181,.264,dist));
}
`;var microSurface=`
vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
}
vec3 hash32(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yxz + 33.33);
    return fract((p3.xxy + p3.yzz) * p3.zyx);
}
float urbanValue(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = woodSeed(i);
    float b = woodSeed(i + vec2(1.0, 0.0));
    float c = woodSeed(i + vec2(0.0, 1.0));
    float d = woodSeed(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float noise2(vec2 p){return urbanValue(p)-.5;}
vec4 cobble(vec2 p){
    vec2 uv=mat2(.96,.28,-.28,.96)*p*30.;
    uv+=.24*vec2(noise2(uv*1.36),noise2(uv*1.36+17.));
    vec2 base=floor(uv),f=uv-base;
    float a=9.,b=9.;
    vec2 id=base,delta=vec2(0.);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        vec2 o=vec2(x,y);
        vec2 q=f-o-.07-.86*hash22(base+o);
        float r=dot(q,q);
        if(r<a){b=a;a=r;id=base+o;delta=q;}
        else b=min(b,r);
    }
    vec3 seed=hash32(id+37.);
    vec2 axis=vec2(cos(seed.z*3.14159265),sin(seed.z*3.14159265));
    float k=dot(delta,axis);
    float rim=.425+.32*seed.y-sqrt(a+.72*k*k);
    float gap=.5*(sqrt(b)-sqrt(a))-.024;
    float blend=max(.19-abs(rim-gap),0.);
    float edge=min(rim,gap)-blend*blend/.76;
    float h=smoothstep(0.,.135,edge)*(.0028+.0020*seed.z-.004*a+.002*k);
    return vec4(h,seed.xy,edge);
}
vec4 gravel(vec2 p){
    vec4 a=cobble(p);
    if(a.w<0.){
        vec4 b=cobble(p*2.48+vec2(2.54,3.71));
        float keep=1.-smoothstep(-.039,0.,a.w);
        b.x*=.51*keep;
        b.w=min(b.w,-2.3*a.w);
        if(b.x>a.x)return b;
    }
    return a;
}
void washAggregate(inout vec3 base,inout vec3 n,vec2 point,float cover,float pixel,float damp){
 float near=1.-smoothstep(.0021,.0105,pixel);
 if(near*cover<.003)return;
 vec2 s=point*2.68;
 vec4 g=gravel(s);
 float grain=smoothstep(.004,.069,g.w);
 float detail=1.-smoothstep(.001,.006,pixel);
 float fine=noise2(point*361.);
 float pores=smoothstep(.245,.453,noise2(point*614.)+.16*fine);
 vec3 granule=mix(vec3(.293,.264,.246),vec3(.81,.755,.644),g.y);
 granule=mix(granule,vec3(.201,.22,.235),1.-smoothstep(.17,.295,g.z));
 granule=mix(granule,vec3(.711,.713,.72),smoothstep(.79,.97,g.z));
 float occlusion=.76+.24*smoothstep(.0,.0038,g.x);
 vec3 finish=mix(base*(1.-pores*.44*detail),granule,grain*.65);
 finish*=occlusion*(1.+.52*fine*detail);
 float wt=near*cover;
 base=mix(base,finish,wt);
 vec2 fall=vec2(dFdx(g.x),dFdy(g.x))*.60;
 vec2 dx=dFdx(point),dy=dFdy(point);
 float J=dx.x*dy.y-dy.x*dx.y;
 vec2 grad=vec2(fall.x*dy.y-fall.y*dx.y,dx.x*fall.y-dy.x*fall.x)*sign(J)/max(1.e-9,abs(J));
 grad=clamp(grad,-.38,.38)*wt*(.48+.41*detail)*(1.-.51*damp);
 n=normalize(n-vec3(grad.x,0.,grad.y));
}
// glsl-studies / metals/lib/01_radial_turned_brushed_aluminum.glsl
float fan(vec3 v,vec3 light,vec3 t,vec3 b,vec3 n,float width,float spread){
    vec3 h=v+light;
    float d=max(.15,dot(h,n));
    float a=dot(t,h)/(width*d), c=dot(b,h)/(spread*d);
    float q=a*a+c*c;
    return (.81*exp(-q)+.19/((1.+.32*q)*(1.+.32*q)))*smoothstep(.0,.42,dot(light,n));
}
vec3 brushedRail(vec3 n,vec3 v,vec3 p,vec3 base,float light){
 vec3 t=normalize(abs(n.y)>.994?vec3(.623,0.,.782):cross(n,vec3(0.,1.,0.)));
 vec3 b=cross(n,t);
 float groove=dot(p,b)*589.;
 float grain=noise2(vec2(groove,dot(p,t)*7.))*(1.-smoothstep(.16,1.,fwidth(groove)));
 float az=fan(v,sun,t,b,n,.068,.318)*light;
 vec3 lamp=normalize(vec3(.021,1.,.142));
 float overhead=fan(v,lamp,t,b,n,.091,.39);
 float lightStrip=exp(-abs(dot(reflect(-v,n),normalize(vec3(.142,1.,.541))))*8.);
 float edge=pow(1.-clamp(dot(v,n),0.,1.),4.);
 vec3 steel=atmosphere(reflect(-v,n))*(.072+.175*edge)*(1.-night*.61);
 steel+=vec3(.97,.92,.842)*(.245*az+.146*overhead+.085*lightStrip);
 steel+=night*vec3(.97,.747,.467)*(.246*overhead+.083*lightStrip);
 return steel*clamp(base*.79,.18,1.)*(.94+.35*grain);
}
`;var approachPaving=`
 vec2 plazaPos=vec2(-uv.x,uv.y);
 float lateral=plazaPos.x, depth=plazaPos.y;
 float edgeAA=clamp(fwidth(depth)+fwidth(lateral),.02,.45);
 if(depth>14. && depth<182. && lateral> -148. && lateral<115.){
   float strip=east?14.51:16.;
   float pad=min(depth-strip,(east?166.5:100.)-depth);
   // 付属棟の間口と広場の外周。駅舎とその奥の通路を塗りつぶさない。
   // 西はW54の戸前まで。横列の芯は奥行19.35m、縦列は壁の約2m手前。
   float left=east?(depth<52.?-59.5:-114.):(depth<19.?-73.:-140.3);
   float right=east?(depth<52.?59.5:depth<85.5?104.:77.7):74.;
   pad=min(pad,min(lateral-left,right-lateral));
   if(east)pad=min(pad,31.-length(max(vec2(-83.-lateral,depth-135.5),vec2(0.))));
   if(east)pad=max(pad,min(min(depth-158.35+edgeAA,166.5-depth),min(lateral-76.8,78.5+edgeAA-lateral)));
   float roadMask=east?min(min(depth-167.2,180.65-depth),min(lateral+98.,-35.-lateral))
                      :min(min(depth-100.,126.-depth),min(lateral+(depth<121.64?140.3:137.),74.-lateral));
   if(!east)roadMask=max(roadMask,min(min(depth-125.,133.-depth),min(lateral+122.75,24.25-lateral)));
   float grit=texture2D(grain,p.xz*.83).g;
   vec3 asphalt=walkFine*(1.+.241*(micro-.46555)+.16*(grit-.54802));
   vec3 darkWay=vec3(.233,.233,.244)*(.731+.346*micro+.225*grit);
   vec3 pavement=mix(original,stone,t);
   pavement=mix(pavement,asphalt,smoothstep(-edgeAA,edgeAA,pad));
   // 実測区間の先は元の地表へ連続的に戻す。歩道と乗降部の境は残す。
   float cover=smoothstep(-edgeAA,edgeAA,roadMask);
   if(!east&&depth>125.)cover*=1.-smoothstep(130.9,133.,depth);
   if(east)cover*=smoothstep(-98.,-96.,lateral)*(1.-smoothstep(-38.,-35.,lateral));
   // 広場と車路の範囲を下地法線の制御にも共有する。
   roadEntry=max(cover,smoothstep(-edgeAA,edgeAA,pad));
   pavement=mix(pavement,darkWay,cover);
   if(!east){
     float island=min(min(depth-96.1,103.87-depth),min(lateral+97.,13.45-lateral));
     pavement=mix(pavement,asphalt*1.12,smoothstep(-edgeAA,edgeAA,island));
   }
   // 8月の通行映像 26:35～38。横断蓋の広場側にも暗い骨材面が続く。
   // 51357381の画像では奥行164～166.5mで周囲より暗く、進むと滑らかな面になる。
   if(east&&depth>161.&&depth<168.&&lateral> -71.&&lateral< -61.){
     float bed=smoothstep(162.,165.7,depth)*(1.-smoothstep(166.94,167.26,depth));
     bed*=1.-smoothstep(4.12,4.61,abs(lateral+66.));
     float chips=texture2D(grain,p.xz*1.77).g;
     vec3 porous=mix(asphalt,darkWay,.55)*(.868+.296*chips);
     pavement=mix(pavement,porous,bed);
   }
   if(east && depth>166.7 && depth<175.){
     float tunnel=min(min(depth-166.7,175.-depth),4.35-abs(lateral+66.));
     pavement*=1.-.64*smoothstep(.0,1.35,tunnel);
   }
   // 夢洲駅の軒下と基礎際。航空写真の濃色帯の内側でのみ変更する。
   if(east&&lateral>74.&&depth>76.){
     vec2 ds=p.xz-vec2(562.40716,-298.88409);
     float acrossStation=dot(ds,vec2(-.77301404,-.63438891));
     float alongStation=dot(ds,vec2(.63438891,-.77301404));
     float apronStation=min(min(acrossStation+13.5,14.-acrossStation),min(alongStation+41.1,37.3-alongStation));
     pavement=mix(pavement,darkWay,smoothstep(-edgeAA,edgeAA,apronStation));
   }
   return pavement;
 }
`;var approachWear=`
 vec2 entryUV=vec2(-dot(apronDelta,along),dot(apronDelta,vec2(along.y,-along.x)));
 float entryDist=p.x>0.?min(min(entryUV.y-52.,166.5-entryUV.y),min(entryUV.x+114.,(entryUV.y<85.5?104.:77.7)-entryUV.x)):
                        min(min(entryUV.y-19.,126.-entryUV.y),min(entryUV.x+(entryUV.y<121.64?140.3:137.),74.-entryUV.x));
 if(p.x<0.)entryDist=max(entryDist,min(min(entryUV.y-125.,133.-entryUV.y),min(entryUV.x+122.75,24.25-entryUV.x)));
 if(p.x>0.)entryDist=max(entryDist,min(min(entryUV.y-166.5,180.65-entryUV.y),min(entryUV.x+98.,-35.-entryUV.x)));
 if(p.x>0.)entryDist=max(entryDist,min(min(entryUV.y-158.,166.5-entryUV.y),min(entryUV.x-77.,78.85-entryUV.x)));
 if(p.x>526.&&p.x<600.&&p.z< -252.&&p.z> -341.){
   vec2 ds=p.xz-vec2(562.40716,-298.88409);
   float sx=dot(ds,vec2(-.77301404,-.63438891)),sz=dot(ds,vec2(.63438891,-.77301404));
   entryDist=max(entryDist,min(min(sx+13.5,14.-sx),min(sz+41.1,37.3-sz)));
 }
 if(!boards)apron=max(apron,smoothstep(-.35,.35,entryDist));
`;function goldWidth(z){const t=Math.max(0,(z-15.01)/12.24);return .3*Math.round(8.1*Math.sqrt(Math.max(0,1-t*t))/.3)}var kuroSurface=`
#ifdef FACADES
vec3 tidePosition(vec3 p){
  vec2 q=p.xz+vec2(42.77061,237.97895);
  return vec3(dot(q,vec2(-.9848864,.1732015)),p.y,dot(q,vec2(-.1732015,-.9848864)));
}
float tideStep(float y,float z){
  float run=z>=27.01?.151*(49.-z)+.391:3.756+.302*(27.-max(15.,z));
  return y-run;
}
float tideSun(float x,float z){
  float t=max(0.,(z-15.01)/12.24);
  float r=.30*floor(27.*sqrt(max(0.,1.-t*t))+.5);
  return (1.-step(26.,z))*(1.-step(r,abs(x)));
}
float bevelTide(vec2 uv,vec2 tile){
  vec2 z=abs(fract(uv/tile+.5)-.5)*tile;
  vec2 aa=fwidth(uv)+.00035;
  vec2 gap=(1.-smoothstep(vec2(.0004),.0023+aa,z))*(.0024/(aa+.0024));
  return max(gap.x,gap.y);
}
// 切文字の厚さ 80 mm。後ろの銀色の横桟と縦柱には文字の釉薬を回さない。
bool tideSign(vec3 k){
  if(k.x<0.)return k.x< -8.94&&k.x> -14.72&&k.z>44.794&&k.z<44.88&&k.y>1.895&&k.y<4.78;
  return k.x>6.93&&k.x<11.43&&k.z>44.734&&k.z<44.82&&k.y>2.39&&k.y<3.52;
}
bool tideBed(vec3 k){
  return k.z>43.256&&k.z<47.27&&(k.x< -7.59||k.x>5.18)&&k.y<.91;
}
bool tideFrame(vec3 k){
  return k.z>43.77&&k.z<44.88&&k.y>.889&&k.y<4.78&&
      ((k.x< -8.94&&k.x> -14.72)||(k.x>6.93&&k.x<11.43));
}
vec3 tideBlue(float z){
  if(z<19.)return vec3(.075,.372,.429);
  if(z<25.)return vec3(.093,.453,.51);
  if(z<31.)return vec3(.172,.559,.598);
  if(z<37.)return vec3(.344,.682,.679);
  if(z<43.)return vec3(.536,.763,.732);
  return vec3(.712,.848,.79);
}
// 階段右下の開口は正面軸に対し斜めに折れる。奥の引込みを含め実測した面だけ。
vec2 tideRecess(vec3 k){
  vec2 q=k.xz-vec2(9.793,18.373);
  return vec2(dot(q,vec2(.8502,-.52619)),dot(q,vec2(.52619,.8502)));
}
vec3 ceramics(vec3 p,vec3 n,vec3 paint,vec3 fleck){
  vec3 k=tidePosition(p);
  float z=k.z,x=k.x,y=k.y;
  float face=dot(n.xz,vec2(-.1732015,-.9848864));
  float rel=tideStep(y,z);
  if(x>5.2&&z>15.9&&z<20.4&&y<5.22){
    vec2 r=tideRecess(k);
    if(abs(r.y)<.007&&r.x>0.&&r.x<4.06&&y>.01&&y<5.156)
      return vec3(.239,.235,.211)*(.62+.7*paint);
    if(r.x> -3.78&&r.x<.01&&r.y<.01&&r.y> -2.38&&y<3.48)
      return vec3(.167,.143,.108)*(.892+.23*fleck.g);
  }
  if(tideBed(k)){
    if(n.y>.82)return vec3(.363,.336,.243)*(.69+.49*fleck.g);
    return vec3(.548,.565,.52)*(.96-.23*bevelTide(vec2(x,y),vec2(.30,.30)));
  }
  if(tideSign(k)){
    // 正面の青緑の粒状の仕上げ。遠景でのちらつきを抑える。
    vec2 cell=floor(k.xy*79.);
    float grain=fract(sin(dot(mod(cell,127.),vec2(3.271,5.43)))*1863.79);
    float rough=(grain-.5)*(1.-smoothstep(.004,.023,length(fwidth(k.xy))));
    return mix(vec3(.108,.223,.264),vec3(.127,.469,.513),sat(face))*
           (.814+.35*fleck.g+.47*rough)+max(0.,rough-.26)*.47;
  }
  if(tideFrame(k))return vec3(.55,.59,.58)*(.922+.121*fleck.g);
  if(z>14.99&&z<49.37&&rel<.28&&rel>-.43&&y>-.01&&(face>.68||n.y>.75)){
    bool floorFace=n.y>.75;
    vec2 q=vec2(x,floorFace?z-.011:y-(z<23.1?.046:.096));
    vec2 pitch=vec2(.30,floorFace?.30:.15);
    float edge=bevelTide(q,pitch);
    float id=fract(sin(dot(floor(q/pitch),vec2(.2491,.7727)))*196.76);
    vec3 sea=tideBlue(z);
    sea=mix(sea,vec3(.75,.86,.81),floorFace?.22:.0);
    if(!floorFace)sea*=vec3(.68,.83,.87);
    vec3 tile=mix(sea,vec3(.929,.687,.144),tideSun(x,z));
    tile*=(.955+.084*id)*(.928+.145*fleck.g);
    return mix(tile,vec3(.768,.783,.708),edge*.75);
  }
  if(y>=7.368&&z> -4.3&&z<15.09){
    if(y<7.435&&n.y>.61)return vec3(.888,.64,.248)*(.89+.24*fleck.b);
    if(n.y<-.3||(abs(face)<.26&&y>7.98)){
      vec2 q=vec2(x*.069+z*.199,39.*y+z*3.41);
      float grain=.102*sin(q.y+fleck.g*1.79+.81*sin(q.x*35.6));
      float lay=fract((y-.016)*16.);
      return vec3(.742,.469,.259)*(.82+grain+.195*fleck.b-.193*step(.88,lay));
    }
    if(face>.71&&z> -4.22){
      float seam=bevelTide(vec2(x,y),vec2(.3048,.17));
      return mix(vec3(.039,.19,.235)*(.812+.34*fleck),vec3(.55,.606,.632),.56*seam);
    }
  }
  return paint;
}

vec3 tideLight(vec3 p,vec3 n,vec3 raw,vec3 view){
  vec3 k=tidePosition(p);
  float z=k.z,x=k.x,y=k.y;
  float f=dot(n.xz,vec2(-.1732015,-.9848864));
  vec3 gold=vec3(1.19,.489,.087),marine=vec3(.052,.713,1.085);
  vec3 c=raw*vec3(.092,.129,.183);
  if(x>5.2&&z>15.9&&z<20.4&&y<5.22){
    vec2 r=tideRecess(k);
    if(abs(r.y)<.007&&r.x>0.&&r.x<4.06&&y>.01&&y<5.156){
      float reflectance=pow(1.-sat(abs(dot(n,view))),3.);
      float wash=.36+.58*peak((y-4.05)*.67)+.237*peak((r.x-2.93)*.88);
      return c+vec3(1.11,.579,.148)*wash*(.55+raw)*(1.-.72*reflectance);
    }
    if(r.x> -3.78&&r.x<.01&&r.y<.01&&r.y> -2.38&&y<3.48)
      return c+vec3(.382,.089,.015)*peak((r.y+2.37)*.93)*(.52+.38*sat(f));
  }
  if(tideBed(k))return c+raw*vec3(.761,.583,.292)*(.13+.73*peak((z-45.55)*2.1));
  if(tideSign(k)||tideFrame(k)){
    float u=x<0.?(x+14.69)/5.714:(x-6.95)/4.46;
    float nearLamp=peak(spacing(u-.125,.25)*12.);
    float beam=.58+.42*nearLamp;
    float fade=1.-.40*smoothstep(2.26,4.77,y);
    if(tideSign(k)){
      float grain=raw.g/.38;
      vec3 glaze=vec3(.385,.73,.727)*(.583+.481*grain);
      c+=glaze*beam*fade*(.43+.94*sat(f));
      c+=vec3(.206,.162,.095)*peak((y-1.96)*2.27)*beam;
      return c;
    }
    return c+raw*vec3(1.35,1.151,.861)*beam*fade*(.24+.71*sat(f));
  }
  if(z>14.99&&z<49.39&&y<7.433){
    float rel=tideStep(y,z);
    float sunTile=tideSun(x,z)*smoothstep(-.49,-.259,rel)*(1.-smoothstep(.24,.41,rel));
    float edge=peak(spacing(z-1.011,2.)*6.);
    float stair=smoothstep(-.46,-.27,rel)*(1.-smoothstep(.29,.51,rel));
    vec3 water=(raw+.07)*marine*(.082+.241*edge+.042*abs(f));
    vec3 reflection=gold*(.197+.31*edge+.172*sat(f))*(.6+.47*raw);
    c+=mix(water,reflection,sunTile)*stair;
    c+=gold*.116*peak((z-15.6)*.65);
  }
  if(y>6.88&&z<15.241&&z> -4.4){
    float openWidth=7.86*sqrt(sat(1.-pow(sat((y-7.4)/5.41),2.)));
    float inside=peak(max(0.,abs(x)-openWidth)*.433);
    float soft=peak((z-3.02)*.128);
    c+=raw*marine*(.06+.065*sat(f));
    c+=vec3(1.14,.193,.041)*(raw*.88+.184)*inside*soft*(.28+sat(-n.y)+.83*abs(dot(n.xz,vec2(.9848864,-.1732015))));
    if(y>7.37&&y<7.437)c+=vec3(1.06,.248,.063)*(.21+soft)*(.262+.54*inside)*(.66+.67*raw);
    c+=gold*.177*peak((y-7.36)*3.34)*peak(z*.052);
  }
  return c;
}
#endif
`;var buildingInput=`
#ifdef FACADES
 attribute float venue;
 #ifdef LUMINOUS_SHELL
 attribute float onShell;
 uniform int shellMode;
 flat out float emitter;
 #endif
 uniform highp sampler2D optics;
 flat out vec4 lampsA,lampsB,house,axis;
 flat out float building;
#endif
`;var receiveLight=`
#ifdef FACADES
  int row=int(venue+.5);
  lampsA=texelFetch(optics,ivec2(0,row),0);
  lampsB=texelFetch(optics,ivec2(1,row),0);
  house=texelFetch(optics,ivec2(2,row),0);
  axis=texelFetch(optics,ivec2(3,row),0);
  building=venue;
  #ifdef LUMINOUS_SHELL
  emitter=shellMode==0?0.:onShell*float(shellMode);
  #endif
#endif
`;var lighting=`
const float tau=6.283185307;
const vec3 amber=vec3(1.,.704,.389);
const vec3 ivory=vec3(1.,.907,.743);
const vec3 incandescent=vec3(1.,.802,.548);
float duration(){return max(night,smoothstep(.023,.79,after));}
float band(float p,float line,float w){
 float aa=min(.23,fwidth(p))+.012;
 return 1.-smoothstep(w,w+aa,abs(p-line));
}
float luma(vec3 c){return dot(c,vec3(.227,.687,.086));}
float spacing(float x,float d){return abs(fract(x/d+.5)-.5)*d;}
float peak(float x){return 1./(1.+x*x);}
float glow(float x){return exp(-abs(x));}
float smoothSource(float x,float w){return glow(x*x/(w*w));}
float filament(float p,float freq,float sharp){return pow(sat(.5+.5*cos(p*freq)),sharp);}
vec3 rgbLight(vec3 diffuse,vec3 additive){
 // 自発光と反射光を線形化してからエネルギーを加算。ハイライトは合成パスまでクリップしない。
 return sqrt(max(vec3(0.),diffuse*diffuse+additive*additive));
}
vec3 fillLight(vec3 p,vec3 n,vec3 base){
 vec3 at=vec3((p.xz+n.xz*.874+vec2(684.,456.))/vec2(1368.,864.),clamp((p.y+n.y*.57-.47)/3.55+.5,.5,7.5)/24.+2./3.);
 if(min(at.x,at.y)<0.||max(at.x,at.y)>1.)return base*vec3(.093,.075,.048);
 vec4 energy=texture(bounce,at)*vec4(.693,.693,.693,1.74);
 float oriented=mix(.33,1.,sat(n.y*.8+.2));
 return base*(energy.rgb*(.715-.115*n.y)+incandescent*energy.a*oriented);
}
// 会期中の同一敷材に共通の拡散色。日射、上屋、降雨、夜の照明は材質の後に評価。
// 細粒と小割は共通の基色を使い、割付・粒・凹凸で区別する。
const vec3 walkFine=vec3(.417,.457,.591);
const vec3 walkBlock=walkFine;
const vec3 ringFine=vec3(.663,.598,.558);
vec2 gateUV(vec2 point,bool east){
 vec2 delta=point-(east?vec2(556.63,-147.41):vec2(-589.42,-286.1));
 vec2 across=east?vec2(.7759,.6308):vec2(.83236,.55424);
 return vec2(dot(delta,across),dot(delta,vec2(across.y,-across.x)));
}
float gatePavement(vec3 p,bool east){
 vec2 uv=gateUV(p.xz,east);
 return (1.-smoothstep(73.,99.,abs(uv.x)))*smoothstep(-42.,-13.,uv.y)*(1.-smoothstep(88.,115.,uv.y));
}
vec3 wavePaving(vec3 p,vec3 original,bool east,out float roadEntry){
 roadEntry=0.;
 vec2 uv=gateUV(p.xz,east);
 float t=gatePavement(p,east);
 vec2 coord=uv/vec2(.102,.405);
 // 06OC96802A・03A、東の内側。正射補正した長目地の法線は門軸から -22.5度。
 // サイン中央とその両脇の測定域。仕上げ色・短目地のずれ量は未同定。
 vec2 inner=uv*vec2(1.,-1.);
 float insideEast=east?smoothstep(24.,26.,inner.y)*(1.-smoothstep(35.,37.,inner.y))
                    *smoothstep(-19.,-16.,inner.x)*(1.-smoothstep(11.,14.,inner.x)):0.;
 vec2 eastRows=vec2(dot(inner,vec2(.92388,-.382683)),dot(inner,vec2(.382683,.92388)))/vec2(.0753,.300);
 vec2 eastWidth=max(vec2(.002),fwidth(eastRows));
 eastRows.y+=.5*mod(floor(eastRows.x),2.);
 coord.y+=.5*mod(floor(coord.x),2.);
 vec2 a=max(vec2(.002),fwidth(coord));
 vec2 seam=abs(fract(coord+.5)-.5);
 vec2 joint=(1.-smoothstep(vec2(.003),a*.84+vec2(.016,.005),seam))*min(vec2(1.),vec2(.033,.01)/a);
 float wave=sin((uv.x+.57*uv.y)*.61+sin(uv.y*.5)*2.)*.47+.51;
 vec2 q=floor(coord);
 float grainValue=woodSeed(q),stock=woodSeed(q+14.2);
 float pale=smoothstep(.871,.956,grainValue)*smoothstep(.07,.78,wave);
 float color=mix(.894+.289*stock+.447*pale,1.058,smoothstep(.39,1.05,a.x));
 vec3 pavers=walkBlock*(color/1.058);
 pavers*=1.-.46*max(joint.x,joint.y);
 float micro=texture2D(grain,p.xz*1.08).r;
 vec3 fine=walkFine*(1.+.163*(micro-.46555));
 float local=smoothstep(-.035,.035,uv.y+(east?14.51:16.))*(1.-smoothstep(16.21,16.31,uv.y));
 // 西門内側。上屋端から排水帯まで連続する細粒面。
 if(!east&&abs(uv.x)<73.&&uv.y< -15.9)local=1.-smoothstep(20.39,20.47,-uv.y-.0014*uv.x);
 float end=1.-smoothstep((east?60.:73.),(east?62.:75.),abs(uv.x));
 vec3 stone=mix(pavers,fine,local*end);
 if(insideEast>0.){
   vec2 e=abs(fract(eastRows+.5)-.5);
   vec2 g=(1.-smoothstep(vec2(0.),eastWidth*.69+vec2(.022,.006),e))*min(vec2(1.),vec2(.037,.011)/eastWidth);
   float tintTile=mix(.894+.289*woodSeed(floor(eastRows)+14.2),1.058,smoothstep(.39,1.05,eastWidth.x));
   vec3 rowStone=walkBlock*(tintTile/1.058)*(1.+.33*(micro-.46555))*(1.-.42*max(g.x,g.y));
   stone=mix(stone,rowStone,insideEast);
   t=max(t,insideEast);
 }
 ${approachPaving}
 return mix(original,stone,t);
}
vec3 gateBoards(vec3 p,vec3 n,float d){
 bool east=p.x>0.;
 if(n.y>.41)return east?vec3(.856,.869,.867):vec3(.445,.468,.47);
 if(abs(n.y)<.154)return vec3(.557,.428,.314);
 vec2 uv=gateUV(p.xz,east);
 float span=east?119.11:146.;
 float row=east?266.:300.;
 vec2 board=(uv+vec2(span*.5,east?14.51:16.))*vec2((east?60.:73.)/span,row/(east?29.02:32.));
 vec2 cell=floor(board),at=fract(board);
 float seed=woodSeed(cell),b=woodSeed(cell+12.);
 vec2 tile=vec2(uv.x*.21+seed,(floor(b*13.)+.059+.88*at.y)/13.);
 vec2 dx=dFdx(board)*vec2(.411,.0677),dy=dFdy(board)*vec2(.411,.0677);
 vec3 timber=textureGrad(wood,tile,dx,dy).rgb;
 float knotSeed=woodSeed(cell+2.7);
 vec2 axis=(at-vec2(.15+.7*knotSeed,.31+.338*b))*vec2(13.2,1.);
 float knot=length(axis);
 float band=uv.y*211.+.63*sin(uv.x*5.+4.*b)+.47*sin(uv.y*63.);
 band+=2.81*exp(-knot*knot*5.)*sign(axis.y);
 float detail=1.-smoothstep(.16,.88,fwidth(board.y));
 float late=filteredRings(band,fwidth(band));
 float burl=(1.-smoothstep(.068,.161,knot))*step(.716,knotSeed);
 vec2 joints=min(at,1.-at);
 vec2 f=max(fwidth(board),vec2(.0001));
 vec2 slot=(1.-smoothstep(vec2(.0),vec2(.003,.021)+f*.866,joints))*min(vec2(1.),vec2(.006,.037)/f);
 vec3 value=mix(vec3(.764,.614,.434),timber*vec3(1.46,1.53,1.58),.713);
 value*=1.+detail*((seed-.5)*.162-.716*burl+(.282-late)*.178);
 value*=1.-.568*max(slot.x,slot.y);
 return value;
}
// ゲートの横桟の下向き光。光源列からの距離で床の明るさを求める。
vec3 gateGround(vec3 p,vec3 n,vec3 base,vec3 view,bool east){
 vec2 uv=gateUV(p.xz,east);
 float limit=east?59.56:73.03;
 float dist=length(max(vec2(0.),abs(uv)-vec2(limit,11.)));
 vec2 dy=vec2(uv.y)-(east?vec2(-8.58,8.55):vec2(-7.42,8.58));
 dy/=east?vec2(3.5-.0098*(clamp(-uv.x,-58.1,57.86)+2.06)):vec2(2.55,2.58);
 float pools=peak(min(abs(dy.x),abs(dy.y)));
 float q=peak(dist*.143);
 float sheen=sat(dot(reflect(-view,n),normalize(vec3(-n.x,.18,-n.z))));
 return incandescent*((.4+.68*pools)*q*base+vec3(.087,.062,.038)*peak(dist*.21)+.048*q*sheen);
}
// 6列の天井灯、両端の投光器、上部の手すり灯。柱上と足元に同じピッチの明暗を作る。
vec3 timberLight(vec3 p,vec3 n,vec3 view,vec3 base,float r,int object){
 float theta=atan(p.z,p.x)/tau;
 float dist=distance(cameraPosition,p);
 float tangential=spacing((theta*400.-.5),1.)*5.061;
 float side=spacing(r-309.45,5.185);
 float overhead=peak(length(vec2(side,tangential))*.452);
 float rim=abs(r-322.48);
 float span=peak(spacing(theta*350.,1.)*2.96);
 float trim=peak((rim-14.53)*.806);
 float fill=peak((rim-14.)*.211);
 float low=1.-smoothstep(10.9,12.4,p.y);
 if(object==1){
  float edge=1.-smoothstep(14.,25.5,rim);
  float path=.269+.326*overhead+.103*fill+.213*span*trim;
  return (base*vec3(1.,.833,.62)*path+vec3(.052,.036,.027))*edge;
 }
 vec3 reflection=reflect(-view,n);
 float upward=sat(reflection.y);
 vec3 material=base;
 float vertical=1.-abs(n.y);
 float h=p.y;
 float loft=peak((h-10.2)*.392);
 float pillar=(.211+.283*overhead+.342*loft+.097*fill);
 float rimwash=trim*(.212+.84*span)*(.27+.75*loft);
 float sheen=pow(sat(upward),9.)*(.029+.131*overhead);
 vec3 fromCeiling=(material*(pillar+rimwash)+sheen)*vec3(1.,.784,.487);
 float soffit=sat(-n.y)*(.348+.83*overhead);
 fromCeiling+=material*incandescent*soffit;
 fromCeiling+=ivory*overhead*overhead*peak((h-11.8)*2.71)*.139;
 fromCeiling+=vec3(.134,.087,.052)*peak((h-1.34)*.824)*vertical;
 float slope=spacing(theta*800.,1.)*2.54;
 float lip=peak((r-307.9)*1.23)+peak((r-337.)*1.23);
 float rail=peak(slope*1.28);
 float underRoof=1.-smoothstep(2.5,6.4,r-308.);
 float run=peak((r-309.36)*.86)+peak((r-335.69)*.86);
 float along=peak((slope-.04)*.892);
 vec3 seasonal=mix(incandescent,mix(vec3(.219,.902,1.),vec3(1.,.324,.693),.5+.5*cos(50.26*theta+time*.34)),dream*.88);
 vec3 deck=material*seasonal*(lip*(.39+.648*rail)+run*(.217+.42*along)+underRoof*.096);
 deck+=incandescent*material*(.44+.91*span)*trim*(1.-sat(n.y));
 deck+=incandescent*.106*lip*rail*peak((r-308.5)*.7);
 if(object==5)deck*=.175;
 else if(n.y<.6)deck*=.327;
 float waterline=smoothstep(207.,221.,p.z-.292*p.x);
 vec3 softWhite=vec3(1.,.797,.668);
 float wash=.44+.56*peak((h-3.17)*.238);
 float pier=peak(spacing(theta*400.,1.)*3.51);
 fromCeiling+=softWhite*waterline*vertical*(.059+.311*material)*wash*(.719+.428*span);
 fromCeiling+=softWhite*waterline*(.159+.127*span)*peak((h-5.15)*.49)*pier;
 deck+=softWhite*(.16+.41*rail)*peak((h-12.36)*3.)*waterline;
 vec3 lit=mix(deck,fromCeiling,low);
 float bandTop=peak((r-315.)*.64)*(.041+.137*dream);
 lit+=material*seasonal*bandTop;
 // 演出中、水面に面した内周側の上部に細い紫の光だけが残る
 float hush=waterline*spectacle*low;
 lit*=1.-hush*(.812+flying*.127);
 lit+=eventColor*spectacle*(.025+.104*span)*low*(1.-flying);
 if(waterline>.001&&spectacle>.5&&flying<.5&&fire<.5){
   float j=theta*400.-.5-118.;
   float extent=1.-smoothstep(17.,22.,abs(j));
   float station=clamp(3.5+(j-2.5)*.225,0.,6.999);
   vec3 light=mix(quay[int(station)],quay[int(station)+1],fract(station));
   // 舞台側から柱列へ入る光。内周を向く面と貫の下面、柱間の影を分ける。
   float depth=1.-smoothstep(310.,331.,r);
   float facing=sat(dot(-p.xz/r,n.xz));
   float wood=(.42+.48*loft+.43*overhead+.36*pier)*(.72+.29*vertical);
   float grazing=.31+.77*facing+.245*abs(n.y);
   float up=.63+.37*peak((h-5.)*.24);
   float contrast=smoothstep(.15,.38,max(max(light.r,light.g),light.b));
   float cool=smoothstep(.033,.241,light.b-light.r);
   float dyed=contrast*mix(.62,1.,cool);
   vec3 washColor=light*mix(vec3(1.),vec3(.69,1.34,1.15),cool);
   float incoming=wood*up*grazing*depth;
   lit=mix(lit,(.17-.12*dyed)*lit+washColor*(.44*wood+incoming*(.81+.74*dyed)),
     extent*waterline*(1.-smoothstep(11.46,12.18,h)));
   lit*=1.-extent*waterline*.43;
   if(time>=40.&&time<54.4){
     // 柱の根元から横架材へ、各位置で色が立ち上がる。区画間の光を補間して横に送る。
     float x=clamp(j+21.,0.,42.999);
     int a=int(x),b=a+1;
     float pulse=mix(quayCrest[a/4][a%4],quayCrest[b/4][b%4],fract(x));
     float wall=extent*waterline*(1.-smoothstep(11.46,12.18,h));
     vec3 accent=vec3(.123,.595,.87)*(.29+.65*pier+.18*overhead)*pulse;
     lit+=wall*(.26*wood+.71*incoming)*(accent+.32*washColor);
   }
 }
 if(flying>.5&&waterline>.001){
   // 客席から見た方向で、リング内周の見える範囲だけ点灯強度を参照。
   vec2 d=p.xz-vec2(-44.,104.);
   float x=576.-902.*dot(d,vec2(.95959,.28161))/max(1.,.946*dot(d,vec2(-.28161,.95959))+.325*(h-7.4));
   float j=clamp((x-94.)*.069565-.5,0.,62.999);
   float lamp=mix(innerWash[int(j)],innerWash[int(j)+1],fract(j));
   lamp*=smoothstep(82.,107.,x)*(1.-smoothstep(1001.,1024.,x));
   lit+=vec3(.668,.099,1.)*hush*lamp*peak((h-10.74)*1.237)*(.78+1.16*span);
   lit+=incandescent*waterline*low*(.24+.185*span)*(1.-lamp)*(.66+.34*material);
 }
 return lit*vec3(.806,.851,.903);
}
#ifdef FACADES
flat in vec4 lampsA,lampsB,house,axis;
flat in float building;
#ifdef LUMINOUS_SHELL
flat in float emitter;
#endif
`+kuroSurface+`
vec3 facadeLight(vec3 p,vec3 n,vec3 view,vec3 base,vec3 grit){
 int id=int(building+.5);
 float ht=max(2.,house.z);
 float y=max(0.,p.y);
 float h=sat(y/ht);
 vec2 xy=p.xz-house.xy;
 float wide=max(2.,house.w);
 vec2 along=axis.xy;
 vec2 front=vec2(-along.y,along.x);
 float u=dot(along,xy),v=dot(front,xy);
 float q=u/wide+.5;
 float angle=atan(xy.y,xy.x);
 float vertical=1.-abs(n.y);
 float wall=.066+.934*sqrt(max(.0,vertical));
 float floor=peak((y-1.8)*.38);
 float ceiling=peak((h-.881)*7.);
 float fascia=smoothstep(.29,.57,h)*(1.-smoothstep(.96,1.,h));
 float opening=filament(u,1.52,4.);
 float bar=spacing(abs(dot(along,n.xz))>.83?v:u,4.64);
 float north=sat(dot(front,n.xz));
 float rise=peak(bar/(.237+.154*y));
 float low=peak((y-.561)*.548);
 float lit=(.208+.91*rise)*(.45+.77*floor);
 float warm=lampsA.w;
 vec3 primary=lampsA.rgb;
 vec3 tint2=lampsB.rgb;
 int form=int(lampsB.w+.2);
 float reflectance=luma(base);
 float pale=smoothstep(.32,.86,reflectance);
 float dark=1.-smoothstep(.102,.315,reflectance);
 float chroma=max(max(base.r,base.g),base.b)-min(min(base.r,base.g),base.b);
 vec3 raw=mix(base,vec3(reflectance),.25);
 vec3 shade=vec3(.087,.112,.193);
 // 面を一様に白くせず、元の写真の明度、窓の色、庇の下かどうかに応じて照度を変える。
 vec3 paper=(.145+.808*raw)*(.82+.18*pale);
 vec3 c=primary*raw*(.052+.227*floor);
 float banding=band(y,3.63,.065)+band(h,.96,.009);
 float pane=peak((y-1.84)*.76);
 vec3 bottom=incandescent*(.12+.4*base)*(.2+.68*opening)*pane;
 if(form==0||form==1){
   c+=primary*paper*lit;
   c+=tint2*(.17+.31*base)*low*rise;
 }else if(form==2){
   float layer=.13+.68*pale+.11*filament(u,1.67,2.)+.08*filament(y,.916,2.);
   c+=mix(primary,tint2,ceiling*.57)*paper*(layer+.127)+bottom*.79;
 }else if(form==3){
   c+=primary*paper*(.072+.61*lit*floor)+bottom;
 }else if(form==4){
   float grain=filament(u,6.7,6.)*.132+.87;
   c+=primary*paper*grain*(.39+.276*lit+.29*floor+.27*pale);
   c+=tint2*(.065+.138*ceiling)*rise+bottom*.32;
 }else if(form==5||form==11||form==12){
   float pulse=.5+.5*sin(.38*time+q*2.6+h*1.44);
   vec3 colour=mix(primary,tint2,form==12?smoothstep(.175,.82,1.-h):pulse);
   float w=form==11?.045+.975*pale*pale+.19*grit.r:.25+.526*pale+.12*lit;
   c+=colour*(.163+raw)*w+bottom*.412;
   if(form==11)c+=colour*pow(pale,4.)*.25*opening;
 }else if(form==6){
   c+=primary*paper*(.152+.626*ceiling+.38*floor)+tint2*.293*banding;
 }else if(form==7){
   c+=mix(primary,tint2,.5+.5*sin(.5*time+q*5.1))*paper*(.37+.3*opening+.22*fascia);
 }else if(form==8){
   float row=peak((h-.61)*3.6);
   c+=primary*raw*(.352+.54*row+.458*rise*floor);
   c+=primary*pale*pale*(.166+.22*row)+bottom;
   c+=tint2*raw*band(h,.466,.009)*.227;
 }else if(form==9){
   c+=tint2*paper*(.641*floor+.103)+primary*paper*(h*.972)+bottom*.73;
 }else if(form==10){
   c+=primary*paper*(.581+.348*lit+.135*ceiling);
 }else if(form==13){
   c+=mix(primary,tint2,h)*paper*(.411+.598*lit+.139*opening)+bottom;
 }else{
   float layer=filament(y,1.283,21.);
   c+=incandescent*paper*(.463+.267*lit+.266*ceiling)+bottom*.45;
   c+=primary*paper*(.46*layer)+primary*layer*.151;
 }
 c*=wall;
 // 共同棟の国ごとに異なる間口
 if(id==24||id==19||id==46||id==54||id==67){
   vec3 shade=ivory;
   if(id==24){
     float s=dot(p.xz-vec2(-236.,-111.),vec2(.96,.278));
     shade=s<10.5?vec3(.719,.807,1.):s<22.5?incandescent:s<34.5?ivory:s<46.5?amber:s<58.5?vec3(1.,.565,.479):vec3(1.,.396,.217);
   }
   if(id==46){
     float s=dot(p.xz-vec2(94.,-66.),vec2(.98,-.2));
     shade=s<19.?vec3(1.,.62,.29):s<36.?vec3(1.,.852,.781):s<55.?vec3(.637,.811,1.):ivory;
   }
   if(id==67)shade=p.x>49.&&p.x<64.?vec3(.61,.81,1.):ivory;
   if(id==54)shade=p.x<273.?vec3(.461,.68,1.):p.x<281.?amber:ivory;
   if(id==19)shade=p.x> -181.?amber:ivory;
   c=mix(c,shade*paper*(.717+.586*fascia+.53*rise*floor)*wall,.738);
   c+=incandescent*raw*peak((y-3.61)*1.618)*(.283+.51*rise)*wall;
 }
 if(id==5||id==22||id==23||id==35||id==38||id==45){
   c+=raw*(.073+smoothstep(.07,.35,chroma)*.421)*fascia*wall;
   c+=ivory*pow(pale,5.)*.662*fascia*wall;
 }
 // 入口正面と上部庇。東西の門は外側から見た文字を別部材として取り付ける。
 if(id==117||id==131){
   bool east=id==117;
   vec2 b=gateUV(p.xz,east);
   float per=spacing(b.x,east?5.83:6.45);
   float rect=peak(per*.56);
   float down=sat(-n.y);
   float roof=smoothstep(4.8,6.65,y);
   float battens=spacing(b.x,.147);
   float slat=mix(.37+.42*smoothstep(.006,.027,battens),.751,smoothstep(.041,.15,fwidth(b.x)));
   c=incandescent*(.193+.664*base)*(.11+(.639+.353*rect)*down*slat+.034*floor);
   c+=incandescent*(.211+.17*rect)*roof*vertical*base;
   c+=ivory*min(.221,peak((y-(east?8.1:7.55))*12.)*.371)*vertical;
   if(y<6.)c+=incandescent*base*(.271+.38*ceiling)*wall;
   if(n.y>.75)c*=.21;
   if(y>(east?8.68:7.64))c*=.14;
 }
 // 国別の発光面。スクリーン、天井灯、木組みを一律の発光体にしない。
 if(id==52){
   float x=u+.5;
   float curtains=smoothstep(12.,25.,v)*vertical;
   vec3 tricolor=mix(vec3(.057,.141,1.),vec3(.99,.949,.914),smoothstep(-7.81,-3.12,x));
   tricolor=mix(tricolor,vec3(1.,.108,.139),smoothstep(3.52,7.72,x));
   float fringe=(.616+.44*pale)*(.72+.28*filament(u,5.64,3.));
   vec3 cloth=tricolor*fringe*(.53+.55*rise+.147*sin(h*4.));
   float stairs=smoothstep(.038,.13,base.r-base.b)*.88;
   c=mix(c*vec3(1.,.689,.384),mix(cloth,amber*raw*1.143,stairs),curtains);
   c+=ivory*pow(pale,4.)*.43*curtains+incandescent*peak((h-.93)*27.)*.29*curtains;
 }else if(id==51){
   c=paper*incandescent*(.063+.279*lit)*wall;
 }else if(id==4){
   float gauze=peak((y-11.49)*.394);
   c=base*vec3(.94,.898,.817)*(.076+.194*h+.468*gauze)*(.74+.26*vertical);
   c+=base*incandescent*(.433*peak((y-1.23)*.748)+.09*opening*floor);
 }else if(id==72){
   float led=step(1.96,y)*smoothstep(.06,.31,chroma+.19*dark)*wall;
   vec3 video=mix(lampsA.rgb,lampsB.rgb,.083+.411*smoothstep(.19,1.,sin(.13*u+.31*y-time*.86)));
   float pixels=.74+.26*filament(y,69.,1.);
   vec3 panel=mix(video,base*1.127,smoothstep(.18,.35,chroma))*(.83+.31*reflectance)*pixels;
   c=mix(incandescent*paper*(.08+.482*lit)*wall,panel,led);
 }else if(id==32){
   c=raw*incandescent*wall*(.19+.531*floor+.112*ceiling);
   #ifdef LUMINOUS_SHELL
   if(emitter>.5){
     vec3 radial=normalize(p-vec3(-288.131,7.705,-5.126));
     // S11。実写 FWaerFvVFNw 13.86・27.90秒。上の反射と下の赤を分ける。
     // 縦の光の周期は投影上の目安。遠方と輪郭では周期関数の平均に寄せる。
     float cap=smoothstep(.0,.61,radial.y);
     float a=atan(radial.z,radial.x+1e-7)*165.;
     float b=asin(clamp(radial.y,-1.,1.))*187.;
     vec2 lattice=.5+.5*cos(vec2(a,b));
     float glint=lattice.y*lattice.y*(.18+.82*lattice.x);
     float pitch=length(cameraPosition-p)/max(.19,abs(dot(radial,view)));
     float blur=smoothstep(42.,104.,pitch);
     glint=mix(glint,.22125,blur);
     vec3 red=mix(vec3(.356,.028,.008),vec3(.098,.004,.007),smoothstep(-.15,.59,radial.y));
     vec3 white=vec3(2.25,1.97,1.95)*(.22+1.65*base.r);
     c=red*(.31+1.52*base.r)+mix(vec3(.136,.01,.006),white,cap)*glint;
     c+=ivory*smoothstep(.73,.96,pale)*.726;
   }
   #endif
 }else if(id==34){
   // オランダ館。球はガラスの奥、波打つ横ルーバーと上部見切りはそれぞれ別の受光面。
   vec3 origin=vec3(-275.337,8.275,33.215);
   vec3 delta=p-origin;
   float offset=dot(delta.xz,vec2(.99712,-.07594));
   float depth=dot(delta.xz,vec2(.07594,.99712));
   vec3 pearl=vec3(.638,.599,1.167);
   float roof=smoothstep(.28,.86,abs(n.y))*smoothstep(8.66,9.07,y);
   float distanceToShell=max(.0,length(delta)-5.6);
   vec3 bounce=pearl*exp(-.43*distanceToShell)*(.044+.171*abs(dot(n,normalize(delta))));
   float lantern=exp(-.52*max(.0,abs(offset)-4.9));
   float inside=smoothstep(.62,2.87,depth);
   float rimLight=peak((y-1.15)*.24);
   vec3 lamp=vec3(1.,.783,.412)*(.223+.475*rimLight+.162*pale);
   c=(mix(lamp,pearl*.382,lantern)*(.21+.92*base)*(.52+.48*wall)*(.46+.54*inside)+bounce);
   c*=1.-.899*roof;
   #ifdef LUMINOUS_SHELL
   if(emitter>.5){
     float rim=1.-abs(dot(normalize(delta),view));
     float fold=.906+.086*reflectance+.044*grit.r;
     c=mix(pearl,vec3(.756,.698,1.09),rim*.47)*fold;
   }
   #endif
 }else if(id==39){
   float cedar=pow(sat(.22+(base.r-base.b)*2.1),.82);
   float stave=filament(u+.138*v,9.2,2.);
   c=raw*incandescent*(.243+.297*lit+.42*pale+.23*cedar)*wall;
   c+=vec3(1.,.542,.177)*(.077+.174*stave)*cedar*wall;
   c+=ivory*pale*pale*wall*.41;
 }else if(id==61){
   float f=.5+.5*u/(.5*wide);
   vec3 flag=mix(vec3(1.,.85,.105),vec3(.093,.278,.941),smoothstep(.37,.59,f));
   flag=mix(flag,vec3(1.,.134,.19),smoothstep(.65,.83,f));
   c+=paper*(.43+.31*lit)*flag*wall;
 }else if(id==31||id==33){
   vec3 flag=mix(vec3(.1,.864,.422),ivory,smoothstep(-6.,-.62,u));
   flag=mix(flag,vec3(.993,.164,.124),smoothstep(1.8,6.,u));
   c=paper*ivory*(.179+.771*lit+.21*ceiling)*wall;
   c+=flag*wall*peak(v*.07)*(.226+.157*lit)*fascia;
 }else if(id==12){
   c=tideLight(p,n,raw,view);
 }else if(id==102){
   float sunshade=filament(angle*33.,1.,3.);
   c=raw*amber*(.241+.675*rise+.387*floor+.318*sunshade)*wall;
   c+=raw*ivory*pow(pale,2.)*.305*wall;
   c+=incandescent*floor*rise*.199*wall;
 }else if(id==103){
   float a=atan(p.z-164.,p.x-383.);
   float projection=sin(a*11.+y*.31+sin(y*.61+time*.25)*1.43);
   vec3 dye=mix(vec3(.777,.204,.393),vec3(.142,.281,.735),.5+.5*projection);
   dye=mix(dye,vec3(1.,.615,.263),filament(a+sin(y*.41+time*.18)*.184,17.,5.));
   c=paper*dye*(.416+.457*pale+.293*filament(y+a*9.,1.63,2.));
   c=mix(c,raw*incandescent*1.14,smoothstep(.77,.94,h));
   c+=incandescent*peak((h-.872)*37.)*.644;
   c*=.153+.847*max(wall,sat(-n.y));
 }else if(id==98){
   vec3 blossom=mix(vec3(.324,.64,1.),vec3(1.,.113,.375),.5+.5*sin(.074*u+time*.3));
   c=paper*blossom*(.33+.67*pale+.394*filament(v+u*.554,2.25,4.))*(.4+.6*wall);
   c+=incandescent*paper*peak((y-2.)*.84)*.58;
 }else if(id==95||id==78){
   float edge=.49+.33*filament(y,1.78,7.)+.19*lit;
   vec3 canopyLight=mix(amber,lampsB.rgb,smoothstep(.16,.84,h));
   c=(.17+raw)*canopyLight*edge*(.44+.56*max(wall,sat(-n.y)));
   c+=ivory*paper*(.763*floor+.19*rise)*wall;
 }else if(id==79){
   c=vec3(.0);
 }else if(id==75){
   float rim=filament(y+.023*u,1.53,11.);
   c=ivory*paper*(.524+.532*pale)*wall+raw*amber*rim*.544;
 }else if(id==66||id==44||id==50||id==11){
   c+=amber*paper*(.512*rise+.21*lit)*wall;
   c+=incandescent*paper*(.097+.576*smoothstep(.4,.8,sat(-n.y)));
 }
 c=max(vec3(0.),c)*warm;
 if(id==63){
   float rim=peak((v-5.)*.23)*(.43+.24*peak((u+4.)*.2));
   c=base*mix(vec3(.213,.194,.182),vec3(.413,.288,.188),rim);
   c+=primary*.089*paper*floor;
 }
 if(id==11||id==13||id==15){
   vec3 k=tidePosition(p);
   if(k.z> -3.1&&k.z<52.&&abs(k.x)<27.8){
     float side=smoothstep(41.,52.,k.z)+1.-smoothstep(-3.1,4.,k.z);
     vec3 caustic=vec3(.572,.089,.021)*paper*peak((k.z-13.)*.092)*(.43+.29*rise);
     caustic+=vec3(.669,.377,.142)*paper*.25*peak((p.y-1.)*.391);
     c=mix(.154*c+caustic,c,sat(side));
   }
 }
 if(id==39)c*=vec3(.862,.804,.679);
 float e=max(c.r,max(c.g,c.b));
 c*=mix(.922,.625,smoothstep(.29,1.36,e));
 if(id==23||id==61||id==62||id==59||id==101)c*=.812;
 if(id==76||id==80||id==81)c*=.793;
 if(id==10||id==7||id==34)c*=.875;
 if(id==52)c*=.955;
 if(id==66)c*=vec3(1.,.91,.863);
 return c;
}
#endif
`;function displayFilter(){return`
#ifdef FACADES
bool frontLED(vec3 p,vec2 n){
  vec2 d=p.xz-vec2(216.17262,-30.34924);
  vec2 a=vec2(-.9853223,.1707044);
  vec2 e=p.xz-vec2(208.711,-53.722);
  vec2 b=vec2(-.9020579,.431615);
  vec2 delta=vec2(dot(d,vec2(-a.y,a.x)),dot(e,vec2(b.y,-b.x)));
  vec2 u=vec2(dot(d,a),dot(e,b));
  return (abs(delta.x)<.024&&u.x>.001&&u.x<27.32&&abs(dot(n,a))<.048)
    || (abs(delta.y)<.024&&u.y>.001&&u.y<27.32&&abs(dot(n,b))<.048);
}
#endif
`}var waterLight=`
float pulse(float x){return exp(-abs(x)*1.21);}
float rnd2(vec2 q){
 vec3 t=fract(q.xyx*vec3(.1031,.11369,.13787));t+=dot(t,t.yzx+23.172);
 return fract((t.x+t.y)*t.z);
}
float turbulence(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(rnd2(i),rnd2(i+vec2(1.,0.)),f.x),mix(rnd2(i+vec2(0.,1.)),rnd2(i+1.),f.x),f.y);
}
vec3 waterReading(float angle){
 float air=time*.236+sin(time*.54)*.28;
 float water=time*.142+sin(time*.173)*.52;
 float a=pow(.5+.5*cos(angle*2.+air),5.);
 float b=pow(.5+.5*cos(angle*3.-water),7.);
 vec3 temp=mix(vec3(.51,.686,1.),vec3(1.,.665,.407),.50+.48*sin(angle*3.+water*.633));
 return temp*(.324+.31*(a+b))+.61*vec3(a+b+.345*a*b);
}
vec3 poolLight(float phase){
 vec3 dawn=vec3(1.,.591,.387),lilac=vec3(.524,.472,1.),ice=vec3(.187,.808,1.);
 float t=sin(phase+.14*time)*.5+.5;
 return mix(mix(dawn,lilac,smoothstep(.0,.54,t)),ice,smoothstep(.53,1.,t));
}
float fresnelWater(vec3 v,vec3 n){return .0204+.9796*pow(1.-sat(dot(v,n)),5.);}
`;var feed=`
float travelFromRim(float height){
 float fall=max(0.,11.87-height);
 return .818*fall+.718*(1.-exp(-.742*fall));
}
float waterSupply(float release,float angle){
 vec2 dir=vec2(cos(angle),sin(angle));
 float spreading=turbulence(3.4*dir+4.79);
 float t=mod(release-.38*spreading,480.);
 float low=.085+.397*smoothstep(.17,.74,spreading);
 float quiet=.984-.37*turbulence(5.337*dir+1.76);
 float amount=mix(low,.99,smoothstep(.0,1.161,t));
 amount=mix(amount,.0,smoothstep(120.,121.56,t));
 amount=mix(amount,quiet,smoothstep(240.,241.055,t));
 return mix(amount,low,smoothstep(360.,361.27,t));
}
`;var wallLight=waterLight+`
#ifdef FACADES
`+feed+`
// 外壁の四つの直線と四隅。近景を受信する前も同じ131本の柄、給水、流下の向きを保つ。
float lifeStrip(float az,vec2 xz){
 if(az< -2.70494||az>=2.68445)return 116.+clamp(dot(xz-vec2(3.455,59.239),vec2(.0257,-1.0061)),.0,15.);
 if(az< -2.27781)return (az+2.70494)*18.729;
 if(az< -.61167)return 8.+clamp(dot(xz-vec2(8.643,39.164),vec2(1.0017,-.097)),.0,33.);
 if(az< -.40099)return 41.+(az+.61167)*33.225;
 if(az<.73073)return 48.+clamp(dot(xz-vec2(44.993,40.56),vec2(-.2848,.9564)),.0,28.);
 if(az<1.04273)return 76.+(az-.73073)*25.641;
 if(az<2.26946)return 84.+clamp(dot(xz-vec2(30.599,71.071),vec2(-.9788,-.2339)),.0,24.);
 return 108.+(az-2.26946)*19.278;
}
vec3 wetWall(vec3 color,vec3 n,vec3 view,vec3 base,float power,float r){
 vec2 xy=P.xz-house.xy;
 vec2 a=axis.xy;
 vec2 uv=vec2(dot(a,xy),dot(vec2(-a.y,a.x),xy));
 float h=max(.0,P.y);
 float angle=atan(uv.y,uv.x);
 float u=angle*20.554;
 float gradient=smoothstep(.0,.103,h)*(1.-smoothstep(11.3,12.14,h));
 float outdoor=smoothstep(11.3,12.42,length(uv));
 float gate=1.-smoothstep(5.28,6.38,abs(uv.x-3.7)+max(h-2.,0.)*.88);
 gate*=smoothstep(16.8,18.63,uv.y)*(1.-smoothstep(4.82,7.2,h));
 float entry=(1.-smoothstep(.0,.2,abs(uv.y-19.1)-1.9))*(1.-smoothstep(5.6,6.21,abs(uv.x-3.4)));
 float sign=1.-smoothstep(1.3,2.,h);
 float dark=max(.02,dot(base,vec3(.247,.576,.177)));
 if(h<.087)return color*.72;
 if(outdoor<.05)return color*.78;
 float az=atan(P.z-51.502,P.x-19.184);
 float band=lifeStrip(az,P.xz);
 float departure=time-travelFromRim(h-.096);
 float supply=waterSupply(departure,az);
 float lane=floor(band),x=fract(band)-.5;
 float seed=rnd2(vec2(lane,-7.310));
 float breadth=lane==111.?.311:lane==110.?.112:.093+.157*seed;
 float drape=1.-pow(abs(2.*x),1.24);
 float crestTime=departure+drape*breadth;
 float crestPhase=crestTime*(3.04+1.685*seed)+.51*turbulence(vec2(lane+120.5,crestTime*1.909))+.181*turbulence(vec2(5.*band,crestTime*4.871));
 float width=max(fwidth(band),.0001);
 float defined=1.-smoothstep(.25,.74,fwidth(crestPhase));
 float breaks=turbulence(vec2(1.36*band,crestTime*.96));
 float live=supply*defined*smoothstep(.014,.33,drape)*(.112+.882*smoothstep(.28,.807,.7*breaks+.3*seed));
 float riffle=.5+.5*cos(6.2831853*crestPhase);
 float splash=pow(riffle,4.612)*(.39+.876*turbulence(vec2(6.*band,crestTime*7.6)));

 float yTrace=4.65*crestTime;
 float rivulet=turbulence(vec2(u*1.6,yTrace*.295));
 float sheet=turbulence(vec2(u*14.+.22*sin(yTrace*.96+u*7.),yTrace*.93));
 float spray=turbulence(vec2(u*35.+rivulet,yTrace*13.396));
 float fineLine=1.-smoothstep(.0,.37,abs(fract(u*16.+.076*sin(yTrace))-.5));
 float fleck=pow(sat(.13+.33*sheet+.62*spray),8.);
 float needle=pow(sat(sheet*1.05),4.)*fineLine;
 vec2 woven=vec2(u*25.,h*27.);
 vec2 seam=abs(fract(woven)-.5);
 float antiAlias=1.-smoothstep(.23,.78,max(fwidth(woven.x),fwidth(woven.y)));
 float mesh=1.-antiAlias*smoothstep(.25,.48,max(seam.x,seam.y))*.24;
 float unit=(.5-abs(x))*1.54;
 float rib=smoothstep(.004,.026+min(.08,.0012*r),unit);
 float variation=.093+.136*sheet+.099*rivulet;
 vec3 slope=n+vec3(-a.x,0.,-a.y)*(needle-.153)*.13;
 slope.y+=(rivulet-.57)*.059+spray*.017;
 slope=normalize(slope);
 vec3 ray=reflect(-view,slope);
 vec3 skyLight=mix(vec3(.173,.196,.214),atmosphere(ray),.73*smoothstep(.0,.412,ray.y));
 float skyTerm=.112+.603*fresnelWater(view,slope);
 vec3 fabric=base*vec3(.203,.241,.292)*(.51+.3*sheet);
 vec3 shine=vec3(1.,.891,.67)*pow(sat(dot(sun,ray)),111.)*(.154+needle*5.);
 vec3 daylight=skyLight*(skyTerm+variation*dark)+fabric+shine;
 daylight+=vec3(.799,.912,1.)*(needle*.41+.69*fleck)*(.32+.68*dark)*(1.-smoothstep(5.,56.,r));
 vec3 reading=waterReading(angle);
 float focus=exp(-unit/(.047+.131*h));
 float foot=exp(-h*.71);
 vec3 bulbs=reading*(.087+.47*focus+.179*rivulet)*(.31+.839*exp(-.25*h))*(1.-smoothstep(3.38,5.,h));
 bulbs+=vec3(.975,.659,.363)*dark*(.05+.321*exp(-abs(h-4.2)*.41));
 bulbs+=reading*(.104+.62*focus)*foot;
 bulbs+=vec3(.124,.221,.386)*(needle*.37+fleck*1.21+skyTerm*.26);
 vec3 flow=mix(daylight,bulbs,power);
 float sill=1.-smoothstep(.002,.022+width*.71,unit);
 flow*=mesh*(.53+.47*rib)*(.819+.181*supply);
 flow+=mix(vec3(.84,.886,.97),vec3(.087,.142,.221),power)*(.127*live*splash+.031*supply*sill);
 flow*=1.-live*.13*sin(6.2831853*crestPhase);
 vec3 filmSky=mix(vec3(.063,.076,.107),vec3(.34,.381,.469),pow(sat(dot(normalize(n.xz+vec2(.000001)),normalize(sun.xz+vec2(.000001)))),4.));
 flow+=filmSky*(.22+.671*smoothstep(4.5,11.72,h))*(1.-power)*(.25+.75*supply);
 vec3 still=mix(vec3(.019,.024,.032)+.142*filmSky,reading*(.013+.249*foot),power)*mesh*(.63+.37*rib);
 flow=mix(still,flow,smoothstep(.0,.51,supply));
 vec3 wetGlass=mix(color,flow,gradient*outdoor*.961);
 vec3 warm=vec3(1.,.462,.17)*power*pow(dark,1.51)*2.12;
 vec3 port=mix(color*1.04,vec3(.042,.044,.048),.417)+warm;
 wetGlass=mix(wetGlass,port,max(gate,sign*entry));
 if(h>11.72)wetGlass*=.63;
 return wetGlass;
}
#endif
`;var stains2=`
float fadeEdge(float a,float b,float x){return 1.-smoothstep(a,b,x);}
float asphaltZone(vec2 p){
  float east=dot(p-vec2(566.,-156.),vec2(.632,-.775));
  float west=dot(p-vec2(-581.,-297.),vec2(.553,-.833));
  float gates=max(step(430.,p.x)*smoothstep(-16.,-6.,east),step(p.x,-446.)*smoothstep(-19.,-8.,west));
  return max(gates,smoothstep(505.,561.,length(p)));
}
vec3 weathered(vec3 c,vec3 n,vec3 p,float range,vec3 surface){
  float h=max(.0,p.y);
  float vertical=1.-abs(n.y);
  float edge=exp(-h*2.8);
  vec2 side=vec2(p.x*n.z-p.z*n.x,h);
  vec3 streak=texture2D(grain,side*vec2(.197,.023)).rgb;
  float line=texture2D(grain,side*vec2(.88,.051)).g;
  float grime=smoothstep(.19,.83,streak.g*line+.13)*(.39+.61*surface.r);
  float runoff=grime*(.38+.62*pow(.5+.5*cos(4.12*h),3.));
  float dirt=.32*edge*vertical*(.36+streak.r)+runoff*vertical*.14;
  c*=1.-dirt*(.68+rain*.94)*(1.-smoothstep(50.,160.,range));
  float moss=pow(smoothstep(.39,.73,streak.g),2.)*edge;
  c=mix(c,c*vec3(.44,.632,.343),moss*(.44+.46*vertical));
  return c;
}
// 乾いた石の磨耗した頂面にも、低い角度からだけ光が返る。水のない目地と土は反射を抑える。
// 鏡像の解像度に応じて粗さの半径を決め、縦長の反射の明るさは線形光量のまま積算する。
vec3 satin(vec3 c,vec3 p,vec3 n,vec3 view,float road,float roughPatch,float polish,float range){
  if(range>97.||n.y<.72||abs(p.y-wetLevel)>.51||polish<.003)return c;
  vec4 q=wetProjection*vec4(p.x,wetLevel,p.z,1.);
  if(q.w<.002)return c;
  vec2 at=q.xy*.5/q.w+.5;
  vec2 edge=min(at,1.-at);
  float weight=smoothstep(0.,.085,min(edge.x,edge.y));
  weight*=1.-smoothstep(63.,97.,range);
  weight*=1.-smoothstep(.075,.51,abs(p.y-wetLevel));
  if(weight<.001)return c;
  float ndv=sat(dot(view,n));
  float fres=.039+.659*pow(1.-ndv,4.15);
  float rough=mix(.48,.23,polish);
  vec2 slope=n.xz;
  at+=vec2(dot(slope,vec2(.49,.21)),dot(slope,vec2(-.15,.61)))*vec2(.092,.061);
  float h=float(textureSize(wetMirror,0).y);
  float mip=max(.87,log2(max(1.,h)*(.0026+.0247*rough)));
  vec2 dy=vec2(0.,mix(.019,.047,1.-polish)*(.69+.45*ndv));
  vec3 a=textureLod(wetMirror,at,mip).rgb;
  vec3 b=textureLod(wetMirror,at+dy,mip+.49).rgb;
  vec3 d=textureLod(wetMirror,at-dy,mip+.49).rgb;
  vec3 e=textureLod(wetMirror,at-dy*2.43,mip+1.18).rgb;
  vec3 f=textureLod(wetMirror,at+dy*2.43,mip+1.18).rgb;
  vec3 flux=.392*a*a+.211*(b*b+d*d)+.093*(e*e+f*f);
  flux=min(flux,vec3(3.7));
  float k=(.032+.69*fres)*weight*polish*mix(.22,1.,n.y)*(1.-.81*road)*(1.-.93*roughPatch);
  return sqrt(mix(c*c,flux,clamp(k,.0,.274)));
}
vec3 wetFinish(vec3 c,vec3 p,vec3 n,vec3 view,float openness,bool boards,float vis,float range,float vitrified,float smoothPaving){
  vec2 uv=mat2(.96,-.28,.28,.96)*p.xz;
  vec2 plan=uv*.068;
  vec3 surface=texture2D(grain,plan).rgb;
  vec3 micro=texture2D(grain,vec2(-plan.y,plan.x)*3.13).rgb;
  float road=boards?0.:asphaltZone(p.xz);
  vec2 apronDelta=p.x>0.?p.xz-vec2(556.63,-147.41):p.xz-vec2(-589.42,-286.1);
  vec2 along=p.x>0.?vec2(.77591,.63085):vec2(.83236,.55424);
  float apron=(1.-smoothstep(79.,105.,abs(dot(apronDelta,along))))*(1.-smoothstep(74.,124.,abs(dot(apronDelta,vec2(along.y,-along.x)))));
  ${approachWear}
  road*=1.-apron;
  float close=1.-smoothstep(54.,384.,range);
  float ring=1.-smoothstep(12.8,17.6,abs(length(p.xz)-323.));
  float depression=texture2D(grain,p.xz*.018).g;
  float trail=sin(uv.x*.24+sin(uv.y*.115));
  float footfall=pow(sat(.5+.5*trail),2.)*.61+.32;
  // 外周は車道・歩道・ヤードの下地も共通。ほかの路面写真の割れ目を
  // この上に反復させず、同じ粒度の骨材の濃淡だけを使う。雨だまりは別に残す。
  // 島外周の粒は地表の描画に合わせる。反射用は割れの細線を含まない広い範囲の平均で決める。
  if(road>.0){
    float field=textureLod(grain,plan,6.).g;
    float runoff=textureLod(grain,plan.yx*.63,6.).g;
    surface=mix(surface,vec3(.466,field,.715),road);
    micro=mix(micro,vec3(.466,runoff,.715),road);
    depression=mix(depression,textureLod(grain,p.xz*.018,6.).g,road);
  }
  float roughPatch=smoothstep(.58,.84,surface.g)*(1.-smoothPaving)*(1.-apron);
  float aggregateWeight=road*(1.-smoothPaving);
  c*=mix(vec3(1.),vec3(.788,.81,.827)*(.992+close*.018*(footfall-.63)),aggregateWeight);
  if(captureFloor> -19.||abs(p.y-wetLevel)>2.)return c;
  float polish=clamp(.59+.228*footfall-.39*surface.g+.36*(micro.b-.46),.114,.92);
  polish*=vitrified*(1.-.45*ring);
  if(rain<.01)return satin(c,p,n,view,road,roughPatch,polish,range);
  float exposed=boards?1.:mix(smoothstep(.14,.74,openness),smoothstep(3.,18.,abs(length(p.xz)-323.)),ring);
  exposed*=.87+.13*surface.b;
  if(exposed<.015)return satin(c,p,n,view,road,roughPatch,polish,range);
  // 屋根の端から落ちた水。歩行帯の中央は先に乾く。
  if(exposed<.6)c=mix(satin(c,p,n,view,road,roughPatch,polish,range),c,smoothstep(.046,.6,exposed));
  float water=sat(1.11-.655*surface.g-.19*micro.g-.258*depression-.143*footfall+.052*roughPatch);
  float puddle=smoothstep(.489,.546,water)*exposed;
  if(boards)puddle*=.34;
  float saturated=smoothstep(.13,.57,water)*exposed;
  float rough=mix(.64*micro.b+.19*surface.g+.16,.048,puddle);
  rough*=1.-.21*saturated;
  float fres=fresnelDielectric(sat(dot(view,n)),1.,1.333);
  c*=vec3(1.-.53*saturated,1.-.491*saturated,1.-.423*saturated);
  vec3 normal=normalize(mix(n,vec3(0.,1.,0.),.21+.75*puddle));
  vec2 fineDrop=dripGradient(p.xz,time,max(length(dFdx(p.xz)),length(dFdy(p.xz))),puddle*rain);
  normal=normalize(normal-vec3(fineDrop.x,0.,fineDrop.y));
  vec4 coord=wetProjection*vec4(p.x,wetLevel,p.z,1.);
  vec2 q=coord.xy/max(.01,coord.w)*.5+.5;
  vec2 gritXY=vec2(surface.r-.45,micro.b-.68);
  float ripple=sin(uv.y*31.+time*1.8+micro.g)*.00054*rain;
  vec2 delta=(gritXY*.041+normal.xz*.147)*mix(.95,.063,puddle)-fineDrop*.24;
  q+=vec2(delta.x,.3*delta.y+ripple)*close;
  vec2 border=min(q,1.-q);
  float coverage=smoothstep(.0,.04,min(border.x,border.y))*step(.0,coord.w);
  coverage*=fadeEdge(.45,2.,abs(p.y-wetLevel));
  float mip=.15+5.*rough;
  vec3 reflection=textureLod(wetMirror,clamp(q,.001,.999),mip).rgb;
  float stretch=(.0014+.049*rough)*smoothstep(0.,.3,saturated);
  vec3 a=textureLod(wetMirror,clamp(q+vec2(0.,stretch),.001,.999),mip+.72).rgb;
  vec3 b=textureLod(wetMirror,clamp(q-vec2(0.,stretch),.001,.999),mip+.72).rgb;
  reflection=mix(reflection,(a+b)*.5,min(.57,rough*.78));
  float strength=min(1.,vitrified*1.69)*exposed*(.052+.16*saturated+.45*puddle+.223*fres);
  strength*=boards?.64:1.;
  vec3 ray=reflect(-view,normal);
  vec3 environmental=atmosphere(ray);
  if(any(isnan(reflection))||any(isinf(reflection)))reflection=environmental*.414;
  reflection=mix(environmental*.53,clamp(reflection,0.,8.),coverage);
  float shine=pow(sat(dot(ray,sun)),18.+puddle*246.)*vis;
  vec3 glare=mix(vec3(1.,.943,.81),vec3(1.,.613,.312),dusk)*shine;
  c=mix(c,reflection,clamp(strength,0.,.935));
  c+=glare*(.088+.63*saturated)*(1.-night)*(1.-after);
  return c;
}
`;var phases=[[4.75,"夜明け前"],[6,"早朝"],[9,"朝"],[12,"昼"],[16.5,"午後"],[17.75,"夕焼け"],[18.5,"薄暮"],[20,"夜"]];var clockText=h=>String(Math.floor(Math.round(h*60)/60)).padStart(2,"0")+":"+String(Math.round(h*60)%60).padStart(2,"0");function dayCurve(h){const mix3=(a,b,k2)=>a+k2*(b-a);const ease=(a,b)=>{let u2=Math.max(0,Math.min(1,(h-a)/(b-a)));return u2*u2*(3-2*u2)};const morning=h<10;const dusk=morning?1-ease(5.7,9.2):ease(13,17.55);const after=h<5.5?1-.23*ease(5.25,5.5):morning?(1-ease(5.5,6.7))*.77:ease(17.26,19.2);const night=h<5.25||h>=19.25;const midday=Math.atan2(1.18,Math.hypot(.88,.49)),south3=Math.atan2(.49,-.88);const altitude=h<5.5?mix3(-.19,.021,Math.max(h,4.5)-4.5):h<12?mix3(.021,midday,Math.sin((h-5.5)/6.5*Math.PI*.5)):Math.max(-.19,midday*Math.cos((h-12)*.25134));const az2=mix3(.226+.087*(h-6),south3+Math.min(6.7,h-12)*.0435,ease(8.5,12,h));return{dusk,after,night,dir:[Math.cos(az2)*Math.cos(altitude),Math.sin(altitude),Math.sin(az2)*Math.cos(altitude)]}}var profiles=[[6720,5600,1e3,450,.0436652888,4.1],[17600,16e3,1e3,4200,.0288053004,5.3],[16704,10440,1200,350,.0435251967,4.9],[3430,4900,3500,250,.0259745912,7.8],[126e3,18e3,8500,1e3,542212e-9,16.2],[43200,28800,600,4e3,.0201506383,5.9]];var skyLabels=["auto","cumulus","congestus","stratocumulus","altocumulus","cirrus","raincloud"];function cloudClock(T19){const section2=new T19.Vector4,flow=new T19.Vector4,secondSection=new T19.Vector4,secondFlow=new T19.Vector4;let choice="auto";function place(section3,flow2,id2,amount){const[x,z,base,depth3,k2,velocity]=profiles[id2];section3.set(x,z,base,depth3);flow2.set(id2,k2,amount,velocity)}function update(hour,wet){let a=0,b=0,share=0,strength=1;if(choice!=="auto")a=b=skyLabels.indexOf(choice)-1;else if(wet){a=5;b=2;share=.42;strength=.9}else{const path3=[[4,3],[6.25,3],[8.75,4],[9.5,4],[10.75,0],[13.5,0],[15,1],[16.25,1],[17.75,0],[19.3,3],[22,2]];let j=1;while(j<path3.length-1&&hour>path3[j][0])j++;const[u2,i]=path3[j-1],[v2,k2]=path3[j];a=i;b=k2;const mix3=Math.max(0,Math.min(1,(hour-u2)/(v2-u2)));share=a===b?0:mix3*mix3*(3-2*mix3)}place(section2,flow,a,(1-share)*strength);place(secondSection,secondFlow,b,share*strength)}update(12,false);return{uniforms:{cloudSize:{value:section2},cloudFlow:{value:flow},skySize:{value:secondSection},skyFlow:{value:secondFlow}},select(value){choice=skyLabels.includes(value)?value:"auto";return choice},update}}/*! Neural Clouds
MIT License

Copyright (c) 2026 Kyle McDonald

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/var cloudShader=`
// 多重散乱は Kyle McDonald の Neural Clouds（MIT）の学習済み係数を使用。
// 密度と太陽方向の光学的厚さ、密度の勾配、周囲の透過率を、各雲の領域に順に格納する。
uniform highp sampler3D cloud;
uniform highp sampler3D vapor;
uniform sampler2D cirrus;
uniform float skyReady;
uniform vec4 cloudSize,cloudFlow,skySize,skyFlow;
vec4 readCloud(vec3 coord){return textureLod(cloud,coord,0.);}
// Generated by offline/train.py. One invocation per occupied ray sample.
// x is scattered sunlight, y is diffuse sky and sea light.
vec2 indirect(vec4 f0, vec4 f1, vec4 f2) {
    vec4 a0 = max(vec4(0.), vec4(-1.09778500, -0.34817815, -0.70445818, -0.37495327)
        + mat4(0.06744228, 3.80118132, 2.81200242, 4.65962410, 0.58484590, -0.63440531, 0.71113163, -0.52282375, 1.03000259, 1.11328900, 1.14353216, 0.75254589, 0.04947038, 0.03695907, 0.04758091, -0.72999722) * f0
        + mat4(-0.00107728, 0.02254560, -0.04370935, -0.30211771, -0.72906345, 0.52150398, -0.73788053, -0.33341759, 0.02156386, 0.02583048, -0.06471819, 0.45520023, 3.48261809, 1.34436142, -0.03644193, -0.23704356) * f1
        + mat4(-0.07572326, -0.07225307, 0.38165486, -0.15789373, 0.10015871, -0.11842754, -0.20750672, 0.34131289, -0.21990362, -0.01061143, -0.19528663, -0.13341753, 0.33932304, -0.08851009, 1.53913939, 0.09926021) * f2);
    vec4 a1 = max(vec4(0.), vec4(-1.40105689, 0.28124285, 0.31123409, -2.31580281)
        + mat4(0.75159377, 2.00856423, 0.87149072, -0.13910635, 0.52387768, -0.48809916, -0.77966911, 1.68646967, -0.46450797, 0.55733138, 1.21790409, 2.31195402, 0.61821848, 0.05979792, -0.05693312, 1.68190014) * f0
        + mat4(-0.16615614, -0.01384717, 0.08122983, 0.50005478, 4.35317326, 2.01837397, 1.50467336, -0.35571608, -0.17364247, -0.08721844, 0.04999055, -0.39506164, 0.34038526, 0.41074669, 0.50204968, -0.30848205) * f1
        + mat4(-0.40633944, -0.07853928, 0.17424691, 0.57143039, 0.46137014, 0.03068693, -0.21005206, 0.52090824, 1.53235197, 0.92544657, 0.32369521, -0.64320302, -1.67704487, -0.66450173, -1.78779209, 1.93949771) * f2);
    vec4 b0 = max(vec4(0.), vec4(-0.28512159, 0.02946470, -0.15176478, -0.20621404)
        + mat4(-0.23663628, -0.19400634, 0.13294575, -0.47960827, -0.27763611, 0.49905413, 0.41502768, -0.33016163, 0.28062466, 0.24051756, 0.18387082, -0.45369855, 0.08723466, -0.42045921, 0.01462807, -0.21298718) * a0
        + mat4(-0.11605467, -0.58288664, 0.30180520, 0.14076933, -0.41777062, 0.69017106, 0.10062442, -0.37408054, 0.11927874, -0.31227377, 0.20006299, -0.36352280, 0.01832790, 0.09858465, 0.24384767, -0.48187941) * a1);
    vec4 b1 = max(vec4(0.), vec4(0.20090126, -0.06027352, -0.20850495, 0.02531539)
        + mat4(0.31694403, 0.16266324, 0.13470209, -0.36615026, -0.41910559, -0.26028693, -0.35646528, 0.93252063, -0.65417224, 0.07629416, 0.18330681, 0.34215173, 1.02407086, 0.00491754, -0.18417856, -1.02568746) * a0
        + mat4(0.20848437, 0.27225617, -0.08115356, -0.09809109, -0.00930809, 0.39586949, -0.46079659, 0.20098077, -0.33173484, 0.07212485, -0.15577580, -0.69441706, 0.46132508, 0.09668696, 0.14500652, 0.25365362) * a1);
    vec2 s = max(vec2(0.), vec2(0.24390414, 0.31549719)
        + vec2(dot(vec4(-0.14884283, 0.27779832, 0.22995678, -0.03808877), b0), dot(vec4(-0.21473466, 0.18750863, -0.13151845, 0.03682747), b0))
        + vec2(dot(vec4(-0.79302907, -0.08850312, -0.15546115, 0.81784004), b1), dot(vec4(-0.01627927, 0.29711452, 0.25292069, -0.06999067), b1)));
    return s * s;
}

float sunLobe(float mu,float g){
  float rad=1.+g*g-2.*g*mu;
  return (1.-g*g)*inversesqrt(rad)/rad;
}
float skyRand(vec2 pixel){return fract(52.982*fract(dot(pixel,vec2(.06711056,.00583715))));}
vec4 integrateLayer(vec3 rd,vec4 domain,vec4 flow,float mu){
  float base=domain.z;
  float depth=domain.w;
  float slope=abs(rd.y)<.00001?.00001:rd.y;
  vec2 slab=(vec2(base,base+depth)-cameraPosition.y)/slope;
  float start=max(0.,min(slab.x,slab.y));
  float reach=max(24000.,4.2*base);
  float finish=min(max(slab.x,slab.y),reach);
  if(finish<=start)return vec4(0.,0.,0.,1.);
  // 雲底と雲頂の間の14面を基準に、背の高い雲だけ間隔を詰める。
  int count=depth>560.?CLOUD_STEPS:(CLOUD_STEPS>24?17:14);
  float stepSize=(finish-start)/float(count);
  float jitter=(skyRand(gl_FragCoord.xy)-.5)*mix(.88,.48,smoothstep(.34,.69,abs(rd.y)));
  vec2 wind=vec2(.889984,.455992);
  vec2 crossWind=vec2(-wind.y,wind.x);
  float origin=flow.x*14.;
  float age=time*flow.w;
  float mid=smoothstep(.21,.76,sun.y);
  float rising=smoothstep(-.3,.52,sun.x);
  vec3 dirWeight=vec3((1.-mid)*rising,mid,(1.-mid)*(1.-rising));
  float phase=.9*sunLobe(mu,.78)+.1*sunLobe(mu,-.24);
  float amount=sqrt(.5*(1.-mu));
  float amber=(1.-mid)*(.76+.24*dusk);
  vec3 diffuseSun=mix(vec3(1.,.945,.894),vec3(1.21,.643,.315),amber);
  vec3 skylight=mix(vec3(.801,.907,1.123),vec3(.822,.718,.947),amber);
  float stretch=clamp(depth/500.,.68,3.35);
  float lowBank=step(4.5,flow.x);
  float tower=1.-step(.5,abs(flow.x-1.));
  float veil=1.-step(.5,abs(flow.x-3.));
  float bend=.80*smoothstep(600.,3000.,depth);
  float transmission=1.;
  float z=0.;
  vec3 sum=vec3(0.);
  for(int i=0;i<count;i++){
    float u=(float(i)+.5+jitter)/float(count);
    float dist=start+u*(1.-bend*(1.-u))*(finish-start);
    float stride=stepSize*(1.-bend*(1.-2.*u));
    vec3 p=cameraPosition+rd*dist;
    vec2 uv=vec2(dot(p.xz,wind)-age,dot(p.xz,crossWind));
    float h=clamp((p.y-base)/depth,0.,1.);
    vec3 cell=vec3(uv/domain.xy,0.);
    // 隣り合う密度格子を同じ風で変形させる。高い積雲に水平の段が出ないよう高さもずらす。
    vec3 coarse=vec3(uv.x,p.y-base,uv.y)/(2200.*stretch);
    float billow=textureLod(vapor,coarse+vec3(0.,.513,0.),0.).r-.5;
    float cellHeight=clamp(h+.13*billow,.0,1.);
    cell.xy+=vec2(.32,-.23)*billow*depth/domain.xy;
    cell.z=(origin+clamp(cellHeight*14.,.501,13.499))/252.;
    vec4 field=readCloud(cell);
    if(field.x<.009)continue;
    vec3 finePos=vec3(uv.x,p.y-base,uv.y)/(.001+820.*stretch);
    vec3 drift=vec3(1.,.27,.37)*age/(7700.*stretch);
    float shape=textureLod(vapor,finePos+drift,0.).r-.5;
    float grain=textureLod(vapor,3.34*finePos-drift*.53,0.).r-.5;
    float ripple=textureLod(vapor,9.91*finePos+drift*.61,0.).r-.5;
    float erosion=.88*shape+.47*grain+.21*ripple+.5*billow;
    float amplitude=sat(field.r+(.88-.56*lowBank)*erosion-.069);
    amplitude*=mix(1.,smoothstep(.02,.178,h+billow*.36+erosion*.06),lowBank);
    amplitude*=mix(1.,smoothstep(.0,.20,h+erosion*.12+.14*billow),tower);
    if(veil>.5){
      float clearance=textureLod(vapor,vec3(uv/9800.,.66),0.).r;
      amplitude*=smoothstep(.29,.62,clearance);
    }
    float density=flow.y*amplitude*amplitude*smoothstep(.008,.084,field.r);
    if(density<.000002)continue;
    vec4 grad=readCloud(cell+vec3(0.,0.,.33333333));
    vec4 probe=readCloud(cell+vec3(0.,0.,.66666667));
    float tau=max(0.,36.*dot(field.gba*field.gba,dirWeight)+erosion*.87);
    vec4 f0=vec4(1./(1.+tau),mix(probe.g,probe.a,1.-mid),probe.b,probe.r);
    vec4 f1=vec4(sat(density/.072),h,amount,sun.y);
    vec3 normal=grad.xyz-.5;
    vec4 f2=vec4(dot(normal,sun),dot(normal,rd),normal.y,grad.w);
    vec2 multi=indirect(f0,f1,f2);
    vec3 source=vec3(.018,.031,.055)+diffuseSun*(.48*phase*exp(-tau)+.53*multi.x)+skylight*.94*multi.y;
    float alpha=1.-exp(-density*stride);
    float w=transmission*alpha;
    sum+=source*w;
    z+=w*dist;
    transmission*=1.-alpha;
    if(transmission<.007)break;
  }
  float opacity=1.-transmission;
  float meanDistance=z/max(.00001,opacity);
  vec3 value=sqrt(max(vec3(0.),1.-exp(-1.52*sum/max(.00001,opacity))));
  float highlight=smoothstep(.41,.88,value.r);
  value+=mix(vec3(-.012,.001,.025),vec3(.03,.026,.012),highlight);
  vec3 duskTint=mix(vec3(.482,.486,.696),vec3(1.05,.791,.65),highlight);
  value*=mix(vec3(1.),duskTint,dusk*.54);
  value+=vec3(.113,.046,.042)*amber*highlight;
  value=mix(value,value*vec3(.31,.315,.565)+vec3(.098,.088,.153),after);
  value=mix(value,vec3(.15,.23,.36)+value*.46,lowBank*.47);
  if(lowBank>.5){
    // 雲底の低周波は密度を読んだ位置と同じ風に沿って移動。積分距離のゆらぎで模様を引きずらない。
    vec2 baseUV=(cameraPosition.xz+rd.xz*min(19400.,start+.085*(finish-start))-wind*age)*.00022;
    float under=textureLod(vapor,vec3(baseUV,.52),0.).r-.5;
    under+=.50*(textureLod(vapor,vec3(baseUV*4.1,.19),0.).r-.5);
    under+=.15*(textureLod(vapor,vec3(baseUV*13.,.738),0.).r-.5);
    value+=vec3(.46,.435,.392)*under+vec3(.106,.112,.101);
  }
  float haze=1.-exp(-.000053*max(0.,meanDistance-base));
  vec3 aerial=mix(vec3(.58,.725,.874),vec3(.956,.714,.602),amber);
  aerial=mix(aerial,vec3(.511,.429,.617),after);
  value=mix(value,aerial,haze*.77);
  float heightWeight=1.-.30*veil;
  value=mix(value,aerial,.23*veil);
  opacity*=heightWeight;
  transmission=1.-opacity;
  float fades=smoothstep(.62*reach,reach,meanDistance);
  return vec4(value*opacity*(1.-fades),mix(transmission,1.,fades));
}
vec3 daylightSky(vec3 d,vec3 previous){
  if(night>.5||skyReady<.5||d.y<-.08)return previous;
  float mu=clamp(dot(d,sun),-1.,1.);
  float align=max(0.,mu);
  float az=atan(d.z,d.x)-atan(sun.z,sun.x);
  float nearSun=.5+.5*cos(az);
  float alt=asin(clamp(d.y,-.9999,.9999))*.63661977;
  float gold=pow(nearSun,5.);
  float elevation=1.-exp(-max(0.,alt)*4.5);
  vec3 dayHorizon=vec3(.859,.898,.957);
  vec3 dayZenith=vec3(.038,.148,.483);
  vec3 day=mix(dayHorizon,dayZenith,1.-exp(-max(0.,alt)*5.2));
  day+=vec3(.277,.297,.31)*pow(align,2.);
  vec3 horizon=mix(vec3(.895,.582,.51),vec3(1.125,.692,.332),gold);
  vec3 high=mix(vec3(.116,.251,.542),vec3(.348,.291,.553),nearSun*nearSun);
  high=mix(high,vec3(.059,.129,.329),after);
  horizon=mix(horizon,mix(vec3(.25,.352,.575),vec3(.822,.329,.302),gold),after);
  vec3 evening=mix(horizon,high,elevation);
  evening+=vec3(.535,.193,.157)*(1.-.48*after)*exp(-abs(alt-.109)*7.)*(.17+nearSun*.79);
  vec2 uv=vec2(.60449+.15915494*az+time*.00005,clamp(1.-alt,.0,.999));
  vec3 hdr=exp2(textureLod(cirrus,uv,1.).rgb*4.8)-1.;
  vec3 localMean=exp2(textureLod(cirrus,uv,5.1).rgb*4.8)-1.;
  float fiber=log(1.+dot(hdr,vec3(.46,1.34,.2)))-log(1.+dot(localMean,vec3(.46,1.34,.2)));
  evening+=vec3(.084,.105,.14)*fiber*(1.-after*.62);
  vec3 skyColor=mix(day,evening,dusk);
  skyColor+=mix(vec3(.9,.923,1.),vec3(1.,.569,.188),dusk)*(pow(align,10.)*.183+pow(align,55.)*.226+pow(align,450.)*.62)*(1.-after);
  skyColor=mix(skyColor,vec3(.58,.644,.76),.27*rain);
  skyColor+=vec3(2.,1.62,1.23)*smoothstep(.999849,.99995,align)*(1.-after);
  vec4 integrated=vec4(0.);
  if(cloudFlow.z>.0001)integrated+=cloudFlow.z*integrateLayer(d,cloudSize,cloudFlow,mu);
  if(skyFlow.z>.0001)integrated+=skyFlow.z*integrateLayer(d,skySize,skyFlow,mu);
  vec3 color=integrated.rgb+skyColor*(integrated.a+1.-cloudFlow.z-skyFlow.z);
  color=mix(mix(dayHorizon,horizon,dusk),color,smoothstep(-.05,.026,d.y));
  // 周囲の夜の演出と星空に連続的に渡す。
  vec3 blueNight=vec3(.019,.031,.082)+vec3(.112,.091,.072)*pow(1.-sat(d.y),8.);
  color=mix(color,blueNight,smoothstep(.63,1.,after));
  return mix(previous,color,smoothstep(-.08,-.04,d.y));
}
`;import*as T13 from"./lib/three.module.min.js";var heavens=`
uniform sampler2D stars,curtain,moon;
uniform float spectacle;
vec3 dreamSky(vec3 d,vec3 c){
  if(dream<.5||night<.5)return c;
  float y=max(0.,d.y),a=atan(d.x,d.z);
  float lon=a*.159154943;
  float alt=asin(min(y,1.))*.63661977;
  float fade=smoothstep(-.06,.07,d.y);
  vec2 uv=vec2(lon+.12+.00018*time,1.-alt);
  vec3 star=textureLod(stars,uv,.1).rgb;
  float twinkle=sin(1553.*d.x+1342.*d.z+time*2.)*sin(677.*d.y-1.37*time);
  star*=.71+.34*twinkle*smoothstep(.23,.86,star.r);
  float horizon=pow(1.-y,5.);
  vec3 space=vec3(.009,.025,.097)+vec3(.028,.043,.095)*pow(1.-y,2.);
  space+=horizon*(vec3(.147,.057,.102)+vec3(.082,.093,.067)*cos(3.*a-.37));
  space+=star*smoothstep(-.08,.32,y)*(.93-.27*spectacle);
  float t=time*.051;
  float u=lon-.136+.003*sin(9.*a+t)+.00052*time;
  float v=alt*(1.24+.21*sin(3.*a-.7*t))-.042*sin(4.*a+1.25*t)-.047;
  float flow=.004*cos(a*21.-t*1.7)+.0015*sin(a*30.+t*1.3);
  vec3 veils=texture2D(curtain,vec2(u+flow*v,clamp(v,.001,.999))).rgb;
  float pulse=sin(a*4.+t)*.32+.83;
  veils+=texture2D(curtain,vec2(-u*.999-.355,clamp(v*1.39+.121+.018*sin(a*2.-t),.001,.999))).brg*vec3(.15,.2,.64);
  space+=veils*vec3(.71,1.18,.92)*pulse*.585*(1.-.58*spectacle);
  vec3 polar=normalize(vec3(-.61,.213,-1.));
  vec3 right=normalize(cross(polar,vec3(0.,1.,0.)));
  vec3 up=cross(right,polar);
  float r=distance(d,polar);
  vec3 moonC=vec3(1.,.906,.748);
  const float radius=.029;
  space+=moonC*(.16*exp(-r*6.7)+.21*exp(-r*27.)+.33*exp(-abs(r-radius)*119.));
  if(r<radius+.002){
    vec2 xy=vec2(dot(d,right),dot(d,up))/radius;
    vec3 norm=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));
    vec2 atlas=vec2(.508+atan(norm.x,norm.z)*.159155,.5-asin(clamp(norm.y,-1.,1.))*.31831);
    vec3 texel=textureLod(moon,atlas,0.).rgb;
    vec3 luna=moonC*(.086+1.10*pow(texel,vec3(1.55)))*(.09+.92*sqrt(sat(dot(norm,normalize(vec3(.68,.25,.68))))));
    space=mix(space,luna+.064,1.-smoothstep(radius-.0006,radius+.00045,r));
  }
  return mix(c,space+spill*.077,fade*(1.-spectacle*.19));
}`;function stardust(scene,light,pixels,mobile){let seed2=725178;const next=()=>(seed2=Math.imul(1664525,seed2)+1013904223>>>0)/4294967296;function field3(count,kind){const data=[];for(let i=0;i<count;i++)data.push(next(),next(),next(),next(),next(),next());const a=new T13.InterleavedBuffer(new Float32Array(data),6);const g=new T13.BufferGeometry;g.setAttribute("position",new T13.InterleavedBufferAttribute(a,3,0));g.setAttribute("randoms",new T13.InterleavedBufferAttribute(a,3,3));const m=new T13.Points(g,new T13.ShaderMaterial({depthWrite:false,transparent:true,blending:T13.AdditiveBlending,uniforms:{...light.uniforms,pixels},defines:{LOOP:kind},vertexShader:`
      uniform float time,pixels,spectacle;
      attribute vec3 randoms;
      varying vec3 color;
      void main(){
        float t=time;
        float a=position.x*6.2831853;
        float b=randoms.z*6.2831853;
        float phase=b+t*.91;
        float h,r,size,alpha;
        vec3 p;
        float twist=.5+.5*sin(phase+17.*position.z);
        #if LOOP==1
          a+=t*.016;
          float speed=.013*t;
          float theta=a*3.+time*.127;
          float wind=sin(2.*a+1.+speed)*.5+.5;
          float band=floor(randoms.x*5.);
          float width=1.+31.*pow(position.y,5.)+band*.66;
          r=307.+17.*sin(theta*.6666667)+9.*cos(5.*a+time*.148)+width*(position.z-.5);
          h=31.+wind*21.+pow(.5+.5*cos(a-.4-speed),7.)*52.;
          h+=6.*cos(theta+band*.24)+(randoms.y-.35)*width*.7;
          p=vec3(cos(a)*r,h+sin(phase)*.47,sin(a)*r);
          float wave=pow(.5+.5*sin(theta*2.-time*.49),3.);
          color=mix(vec3(.19,.71,1.),vec3(1.,.546,.16),smoothstep(.07,.51,randoms.x));
          color=mix(color,vec3(1.,.94,.66),wave*.79);
          size=.11+pow(randoms.y,7.)*.38;
          alpha=(.31+twist*.77)*(.16+.83*wave)*(1.-spectacle*.94);
        #else
          r=265.*sqrt(position.y);
          p=vec3(cos(a)*r,position.z*position.z*13.+.53,sin(a)*r);
          if(randoms.y>.75){
            p.xz=vec2(-75.,225.)+vec2(140.,56.)*sqrt(position.y)*vec2(cos(a),sin(a));
            p.y*=.53;
          }else if(randoms.y>.48){
            p.xz=vec2(7.,-89.)+vec2(67.,92.)*sqrt(position.y)*vec2(cos(a),sin(a));
          }else if(randoms.y<.22){
            p.xz=vec2(cos(a),sin(a))*(304.+position.y*36.);
            p.y+=randoms.x>.65?13.:0.;
          }
          p+=vec3(cos(t*.44+b),sin(phase)*.69,sin(t*.76+b))*vec3(.83,.62,.93);
          color=mix(vec3(1.,.46,.062),vec3(.092,.88,.91),smoothstep(.32,.76,randoms.x));
          size=.036+.065*randoms.z;
          alpha=(.066+pow(twist,2.))*2.6*(1.-.62*spectacle);
        #endif
        vec4 mv=viewMatrix*vec4(p,1.);
        float r0=size*pixels*projectionMatrix[1][1]/max(.1,-mv.z);
        gl_PointSize=clamp(r0*3.65,3.1,52.);
        color*=alpha*min(1.,.21+r0*1.3)*smoothstep(1.,3.,-mv.z);
        gl_Position=projectionMatrix*mv;
      }`,fragmentShader:`
      varying vec3 color;
      void main(){
        vec2 xy=gl_PointCoord-.5;
        float q=dot(xy,xy);
        float energy=exp(-q*165.)+.23*exp(-q*22.);
        gl_FragColor=vec4(color*energy,1.);
      }`}));m.frustumCulled=false;m.renderOrder=7;return m}const particles=new T13.Group;particles.add(field3(mobile?18500:39400,1),field3(mobile?3300:9270,0));particles.visible=false;scene.add(particles);return particles}import*as T14 from"./lib/three.module.min.js";var v3=(...a)=>new T14.Vector3(...a);var wrap=value=>({value});var varying=`
varying vec3 P;
varying vec2 U;
varying vec3 col;
varying vec3 toolNormal;
`;var vert=varying+buildingInput+`
#ifdef PRINT_ATLAS
attribute vec4 printUV;
#endif
void main(){
  `+receiveLight+`
  U=uv;
  #ifdef PRINT_ATLAS
  U=uv*printUV.zw+printUV.xy;
  #endif
  col=vec3(1.);
  vec4 world=vec4(position,1.);
  vec3 normalL=normal;
  #ifdef USE_INSTANCING
    world=instanceMatrix*world;
    mat3 frame=mat3(instanceMatrix);
    normalL=frame*(normal/max(vec3(.0000001),vec3(dot(frame[0],frame[0]),dot(frame[1],frame[1]),dot(frame[2],frame[2]))));
  #endif
  #ifdef USE_INSTANCING_COLOR
    col=instanceColor;
  #endif
  #ifdef USE_COLOR
    col*=color.rgb;
  #endif
  toolNormal=normalize(mat3(modelMatrix)*normalL+vec3(.000000001));
  world=modelMatrix*world;
  P=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}`;var air=`
uniform vec3 sun;
uniform float dusk,night,fire,dream,rain,after,waterNight;
uniform vec3 spill;
uniform vec3 upperSky,middleSky,lowSky,beltSky;
uniform float droneSky;
uniform vec3 eventColor;
uniform sampler2D sky;
uniform float time;
float sat(float x){return clamp(x,0.,1.);}
vec3 atmosphere(vec3 ray){
  float az=atan(ray.z,ray.x)-atan(sun.z,sun.x);
  vec2 uv=vec2(az*.15915494+mix(.595,.59985,dusk),1.-asin(clamp(ray.y,-1.,1.))*.63662);
  vec3 c=textureLod(sky,vec2(uv.x+time*.000045,min(.998,uv.y)),0.).rgb;
  vec3 day=pow(c,vec3(1.22,1.09,.96))*vec3(.98,1.025,1.055);
  vec3 evening=pow(c,vec3(1.29,1.73,1.94))*vec3(1.12,.96,.91)+vec3(.045,.026,.1);
  c=mix(day,evening,dusk);
  float d=sat(dot(sun,ray));
  c+=vec3(1.,.73,.42)*dusk*(.32*pow(d,20.)+.54*pow(d,470.));
  if(night>.5){
    vec3 nightSky=vec3(.009,.019,.055)+c*vec3(.029,.04,.06);
    nightSky+=vec3(.122,.088,.075)*pow(1.-sat(ray.y),8.);
    nightSky+=eventColor*.077*pow(1.-sat(ray.y),3.);
    // 閉幕の観覧映像では空の青い被りが少ない。地平沿いの灯と実際の光点による照り返しは別に保つ。
    if(fire>.5)nightSky*=mix(vec3(.72,.60,.54),vec3(.31,.25,.175),smoothstep(.0,.32,ray.y));
    nightSky+=spill*vec3(.17,.14,.13)*pow(sat(dot(normalize(vec3(-.24,.24,1.)),ray)),5.);
    if(droneSky>.5){
      vec3 target=normalize(vec3(-.257,.302,1.));
      float concentration=pow(sat(dot(target,ray)),18.);
      float intensity=pow(sat(dot(target,ray)),3.);
      vec3 gradient=mix(lowSky,beltSky,smoothstep(.108,.278,ray.y));
      gradient=mix(gradient,middleSky,smoothstep(.25,.393,ray.y));
      float lobe=pow(sat(dot(target.xz,normalize(ray.xz+vec2(.00001,0.)))),13.);
      vec3 flightTint=mix(upperSky,gradient,max(concentration,lobe*(1.-smoothstep(.39,.629,ray.y))));
      nightSky=mix(nightSky,flightTint,intensity);
    }
    return nightSky*mix(vec3(1.),vec3(.57,.405,.229),waterNight);
  }
  return mix(c,mix(vec3(.79,.865,.957),vec3(.99,.74,.54),dusk),smoothstep(-.15,.025,-ray.y));
}
uniform float thickness;
vec3 haze(vec3 c,vec3 p){
  if(thickness<.01)return c;
  vec3 delta=p-cameraPosition;
  float dist=length(delta);
  float glow=pow(sat(dot(normalize(delta),sun)),6.);
  vec3 fog=mix(vec3(.67,.805,.896),vec3(.578,.57,.702),dusk);
  fog+=glow*vec3(.184,.113,.065)*dusk;
  fog=mix(fog,vec3(.262,.345,.536),after);
  if(night>.5)fog=mix(vec3(.039,.065,.112),vec3(.123,.153,.282),dream*.84);
  else fog+=glow*vec3(.208,.122,.08)*(1.-after);
  float fogAmt=dist*(.00016+.00009*dusk)+max(0.,dist-885.)*.000677;
  fogAmt*=1.-.38*smoothstep(290.,1060.,cameraPosition.y+length(cameraPosition.xz)*.52);
  if(night>.5&&dist>875.)fogAmt*=.74;
  return mix(c,fog,1.-exp(-fogAmt));
}
`;var shade=`
uniform mat4 shadowTransform,nearTransform;
uniform sampler2D shadow,closeShadow;
uniform float coarse;
float visibility(sampler2D depth,vec3 v,float bias,float softness){
  float result=0.;
  vec2 unit=1./vec2(textureSize(depth,0));
  for(int i=0;i<8;i++){
    float r=float(i)+.5;
    vec2 offset=vec2(sin(r*2.4),cos(r*2.4))*sqrt(r)*softness*unit;
    result+=smoothstep(-.000025,.000025,texture2D(depth,v.xy+offset).r-v.z+bias);
  }
  return result*.125;
}
// 近くの壁で各サンプルの比較深度を受光面の傾きに合わせる。
// 同一面が浅い角度で自己遮蔽する格子や、手すり下の影の浮きを減らす。
float softContact(vec3 v,vec3 n,float incidence){
  vec2 screen=vec2(textureSize(closeShadow,0));
  vec2 at=v.xy*screen-.5,uv=fract(at);
  vec2 rightUp=vec2(dot(n,vec3(nearTransform[0][0],nearTransform[1][0],nearTransform[2][0])),
                    dot(n,vec3(nearTransform[0][1],nearTransform[1][1],nearTransform[2][1])))*38.;
  vec2 gradient=(76./269.9)*rightUp/(screen*max(.163,incidence));
  ivec2 base=ivec2(floor(at));
  float result=0.;
  for(int j=-1;j<=2;j++)for(int i=-1;i<=2;i++){
    vec2 offset=vec2(float(i),float(j))-uv;
    vec2 w=max(vec2(0.),min(vec2(1.),2.-abs(offset)));
    float a=texelFetch(closeShadow,base+ivec2(i,j),0).r;
    float delta=a-v.z-dot(gradient,offset);
    result+=w.x*w.y*smoothstep(-.000027,.000017,delta+.000035);
  }
  return result/9.;
}
float lightAt(vec3 p,vec3 n){
  float incidence=dot(n,sun);
  if(incidence<=0.)return 0.;
  vec3 v=(nearTransform*vec4(p+n*.0082,1.)).xyz*.5+.5;
  if(max(abs(v.x-.5),abs(v.y-.5))<.498&&v.z<1.&&v.z>0.){
    return softContact(v,n,incidence);
  }
  v=(shadowTransform*vec4(p+n*coarse,1.)).xyz*.5+.5;
  if(max(abs(v.x-.5),abs(v.y-.5))>.498)return 1.;
  return visibility(shadow,v,.00012,.46);
}`;var surfaceFragment=(paving4,film=false,street=paving4,forest=false)=>varying+air+shade+`
uniform sampler2D tex,stone,grass,wood,island,ambient,grain,woodNormal,stoneNormal;
uniform highp sampler3D beamVolume,skyVolume,bounce;
uniform sampler2D wetMirror;
uniform mat4 wetProjection;
uniform float wetLevel,captureFloor;
vec4 radiance(vec3 point){
  vec3 at=vec3((point.xz+vec2(684.,456.))/vec2(1368.,864.),clamp((point.y-.47)/3.55+.5,.5,7.5)/24.);
  if(min(at.x,at.y)<0.||max(at.x,at.y)>1.)return vec4(.056);
  vec4 day=texture(bounce,at)*1.386,late=texture(bounce,at+vec3(0.,0.,1./3.))*1.386;
  return mix(day*day,late*late,dusk);
}
float skyAccess(vec3 p){
  float radius=length(p.xz);
  vec3 town=vec3((p.xz+vec2(648.,474.))/vec2(1248.,888.),p.y/30.);
  float city=texture(skyVolume,town).r;
  if(radius<300.||radius>346.)return city;
  vec3 ring=vec3(.5+atan(p.z,p.x)*.15915494,(radius-299.)/48.,p.y/24.);
  float local=texture(beamVolume,ring).r;
  return mix(city,local,1.-smoothstep(18.,23.,abs(radius-323.)));
}
vec3 surfaceNormal(sampler2D map,vec2 uv,vec3 n,vec3 view,float strength){
  vec3 dp1=dFdx(-view),dp2=dFdy(-view);
  vec2 a=dFdx(uv),b=dFdy(uv);
  vec3 right=cross(dp2,n),up=cross(n,dp1);
  vec3 S=right*a.x+up*b.x,T=right*a.y+up*b.y;
  vec2 m=texture2D(map,uv).xy*2.-1.;
  return normalize(n+strength*(S*m.x-T*m.y)*inversesqrt(max(1.e-12,max(dot(S,S),dot(T,T)))));
}

  `+reflectedIris+`
  // 06OC95982D の舗装境界。直交した壁面グリッドとは異なる敷地の折れ線に従う。
  float mirrorSite(vec2 p){
    float edge=1e3;
    // 224-0・1・4、225-1。北西の黒い敷材と広場の明度境を22断面から求めた。
    edge=min(edge,dot(p-vec2(-39.565776,140.81401),vec2(0.849144,0.528161)));
    edge=min(edge,dot(p-vec2(-27.201,121.002),vec2(0.006177,0.999981)));
    edge=min(edge,dot(p-vec2(-17.326,120.941),vec2(-0.579152,0.815219)));
    edge=min(edge,dot(p-vec2(9.541,140.028),vec2(-0.935940,-0.352159)));
    edge=min(edge,dot(p-vec2(-3.989,175.987),vec2(0.465169,-0.885222)));
    edge=min(edge,dot(p-vec2(-19.038,168.079),vec2(0.798887,-0.601481)));
    return edge;
  }
uniform vec3 tint;
#ifdef FACADES
uniform int venueGroup;
const int kind=0;
#elif defined(PAVING)
const int kind=1;
#else
uniform int kind;
#endif
uniform vec3 koreaFlux[3];
uniform float spectacle,flying;
uniform vec3 letterGate[5];
uniform vec3 archLight[17],quay[8];
uniform vec4 quayCrest[11];
uniform float innerWash[64];
uniform bool mapped,measuredWest;
`+localLight+reflectiveInterface+residualDrops+stains2+timberShader+microSurface+lighting+wallLight+displayFilter()+`

#ifdef PAVING
${paving4&&!film?woodsPaving:""}int eastCourt(ivec2 cell){
  if(cell.x<0||cell.x>=192||cell.y<0||cell.y>=256)return 0;
  vec4 word=texelFetch(lightList,ivec2(cell.y*4+cell.x/48,textureSize(lightList,0).y-2),0);
  return (int(word[(cell.x/12)&3])>>((cell.x%12)*2))&3;
}
float courseCode(int x,int y){
  int key=y*1344+x+248;
  int n=key/3;
  int value=int(texelFetch(lightList,ivec2(n&1023,n>>10),0).w);
  return float((value>>(8*(key-3*n)))&255);
}
#endif
${paving4&&!film&&!forest?futureGround:""}void main(){
  if(P.y<captureFloor)discard;
  #ifdef PAVING
    float futureSmooth=0.;
    if(captureFloor> -19.&&abs(captureFloor-wetLevel)<.005)discard;
  #endif
  #ifdef FACADES
    if(building==51.&&frontLED(P,normalize(cross(dFdx(P),dFdy(P))).xz))discard;
    if((building==117.&&P.y>8.68)||(building==131.&&P.y>7.594))discard;
  #endif
  vec3 n=normalize(cross(dFdx(P),dFdy(P)));
  if((kind==9||kind==10||kind==11||kind==12||kind==13||kind==14)&&abs(dot(toolNormal,n))>.62)n=normalize(toolNormal)*sign(dot(toolNormal,n));
  vec3 view=normalize(cameraPosition-P);
  float dist=distance(P,cameraPosition);
  float r=length(P.xz);
${paving4&&!film?`  float eastTrack=0.,hallFinish=0.,hallSoffit=0.,earthWear=0.,windBed=0.,underRing=0.;
  vec3 windGlow=vec3(0.);
  bool japanSlope=U.x< -.99&&U.x> -1.01&&U.y< -.99&&U.y> -1.01&&P.x>=342.99&&P.x<428.51&&P.z>=31.11&&P.z<48.41;
`:""}  float occ=1.;
  float gloss=.025;
  float vitrified=.47;
${paving4&&!film&&!forest?futureFlags:""}${paving4&&!film?"  float marketSky=0.,northDining=0.,northApron=0.;":""}  float chowa=0.,kaze=0.,workStone=0.,workPale=0.;
  vec3 base=tint*col;
  vec3 sampleGrit=texture2D(grain,P.xz*.39+P.yy*vec2(.2,.31)).rgb;
  vec3 tile=vec3(.214+sampleGrit.r*.719);
  #ifdef PAVING
  {
    vec2 uv=vec2((P.x+1923.77)/3437.86,(P.z+1033.64)/1848.9);
    vec3 ortho=texture2D(island,uv).rgb;
    vec2 road=mat2(.96,-.28,.28,.96)*P.xz;
    // 材質の照合に同じ解像度を使い、表示距離で撮影時の屋根・影を混ぜない。
    vec3 parcel=textureLod(island,uv,0.).rgb;
    float green=smoothstep(.022,.056,parcel.g-parcel.r)*smoothstep(.0,.05,parcel.g-parcel.b*.96);
    float inside=1.-smoothstep(370.,545.,r);
    // 東口の内側は外周道路と上屋の区切りまで続く。広場内に個別の調査範囲の色を残さない。
    if(P.x>325.&&P.z<57.&&P.z> -267.){
      vec2 localGate=gateUV(P.xz,true);
      float northEdge=max(-243.,-.811*(P.x-463.)-183.);
      float southEdge=min(48.,-1.23*(P.x-540.)-27.);
      if(P.z>northEdge&&P.z<southEdge&&localGate.y<0.)inside=1.;
    }
    // wear.webp 全画素の成分別平均を差し引く。同じ敷材の平均が使う成分で変わらないようにする。
    const vec3 meanWear=vec3(.46555,.54802,.71501);
    // 進歩07といのちの未来の上空。2.56m周期の汚れだけを投影幅に応じて平均化。
    // 舗装区画・実測した小割・黄帯・照明を距離で消さない。
    float wearFade=.0;
    if(!mapped&&!measuredWest&&abs(P.y)<.012){
      vec2 h=abs(P.xz-vec2(-142.,-6.))-vec2(36.,54.);
      vec2 l=abs(P.xz-vec2(14.,56.))-vec2(39.,29.);
      float zone=1.-smoothstep(.0,12.,min(max(h.x,h.y),max(l.x,l.y)));
      vec2 footprint=fwidth(P.xz);
      wearFade=zone*smoothstep(.035,.133,max(footprint.x,footprint.y));
      sampleGrit=mix(sampleGrit,meanWear,wearFade);
    }
    vec3 gritDelta=sampleGrit-meanWear;
    // 共通の歩行面。調査した範囲の端で粒の分布や色を切り替えない。
    vec3 plaza=walkFine*(1.+.158*gritDelta.g);
    float ringway=smoothstep(304.,307.,r)*(1.-smoothstep(338.,340.,r));
    // 172-3、173-3 のフランス館前から光の広場を横切る細粒面、観覧席前の同じ仕上げ。
    // 領域指定は粒の解像度だけに使う。側溝や植栽の輪郭はそれぞれの実測線を使う。
    float walkRise=.0;
    if(!mapped&&!measuredWest&&abs(P.y)<.27){
      vec2 east=abs(P.xz-vec2(255.,-29.))-vec2(44.,49.);
      vec2 south=abs(P.xz-vec2(-88.,151.))-vec2(36.,24.);
      walkRise=1.-smoothstep(.0,13.,min(max(east.x,east.y),max(south.x,south.y)));
    }
    vec3 walkChip=plaza;
    if(walkRise>.0){
      float grainWidth=length(fwidth(P.xz));
      float nearGrain=1.-smoothstep(.005,.033,grainWidth);
      float specks=noise2(road*146.1)+.43*noise2(road*272.4);
      float flecks=texture2D(grain,P.xz*.93).g-.54802;
      walkChip=walkFine*(1.+.185*gritDelta.r+.104*flecks*(1.-smoothstep(.018,.077,grainWidth))+.324*nearGrain*specks);
      plaza=mix(plaza,walkChip,walkRise*inside);
    }
    // 光の広場。200-2/3の青い面からリングへ。植え込みと遊具の立体には触れない。
    // 197と200から169・170へ。誘導線の両側に連続した細粒面。見切りは半径方向の1画素で処理。
    float playReach=0.,playEdge=302.56;
    float playAA=clamp(.5*fwidth(r),.00045,.071);
    if(P.x>231.5&&P.x<307.&&P.z> -65.&&P.z<52.&&abs(P.y)<.263){
      float wall=14.47+.292*(P.x-261.);
      float side=295.55-.292*(P.z-24.);
      float end=49.62+.292*(P.x-290.);
      float west=max(231.5,min(248.1,239.4+P.z*.87));
      float north=P.x>279.?-64.8:-49.;
      // 壁下を回す範囲。植栽と建物の立体・影に変更なし。
      playReach=step(west,P.x)*step(north,P.z)*max(step(P.z,wall),step(side,P.x)*step(P.z,end));
      playEdge+=.045*smoothstep(-38.,-29.,P.z)+.16*smoothstep(-9.,-.5,P.z)-.07*smoothstep(8.,14.,P.z)-.14*smoothstep(42.,46.,P.z);
      ringway=max(ringway,playReach*smoothstep(-playAA,playAA,r-playEdge));
    }
    // 466〜471から475〜512へ。柱と同心の細粒面で小割を止め、西は既存デッキまで。
    float eastRim=0.;
    // 光の広場の地表は昇降路前だけ起伏あり。既存の広場と同じ高さ制限を使う。
    bool eastApron=P.x>276.&&P.z> -65.&&P.z< -30.&&abs(P.y)<.263;
    if(!mapped&&!measuredWest&&(abs(P.y)<.068||eastApron)&&P.z<216.&&r>302.2&&r<310.){
      float transverse=(P.x<0.?189.+.292*P.x-playAA:213.4+.28*(r-302.6))-P.z;
      float rim=(P.x<0.||P.z< -64.8)?302.57:P.z<52.?playEdge:302.555+
        .116*smoothstep(52.,68.,P.z)-.095*smoothstep(82.,92.,P.z);
      eastRim=smoothstep(-playAA,playAA,min(r-rim,transverse));
      ringway=max(ringway,eastRim);
      // 細粒面と道路用の破断線が重ならないようにする。点字帯と側溝は別の形状。
      futureSmooth=max(futureSmooth,eastRim);
    }
${paving4&&!film&&!forest?`    // RL-out22〜34。店舗前の外縁と売店前の狭い帯。柱際の既設側溝は別にある。
    float marketRim=0.,marketWidth=0.;
    // 店舗側は白い庇とコンクリートからの拡散光が続く。格子から外へ13cmで光を切らない。
    if(P.z< -187.&&r>329.&&r<359.&&abs(P.y)<.08&&!mapped&&!measuredWest){
      float along=340.4*P.x/r;
      float rim=along>65.&&along<108.?340.66:340.40;
      northDining=smoothstep(-67.,-48.,along)*(1.-smoothstep(254.,275.,along))
           *smoothstep(329.,338.,r)*(1.-smoothstep(349.,359.,r))*(1.-green);
      northApron=smoothstep(rim-.036,rim+.035,r);
      // 702-1、701-0。水栓台の下だけ茶色い細粒面。
      if(along> -61.6&&along< -57.2&&r>340.45&&r<342.95){
        vec2 q=P.xz-vec2(-59.593,-336.443);
        vec2 e=vec2(.984673,-.174412);
        vec2 d=abs(vec2(dot(q,e),dot(q,vec2(e.y,-e.x))))-vec2(2.035,1.10);
        float pad=1.-smoothstep(-playAA,playAA,max(d.x,d.y));
        ringway=max(ringway,pad);
        futureSmooth=max(futureSmooth,pad);
        northApron*=1.-pad;
      }
    }
    if(P.z< -141.504&&r>338.&&r<341.06&&abs(P.y)<.08&&!mapped&&!measuredWest){
      float along=340.4*P.x/r;
      if(along> -54.8&&along<270.5){
        bool stall=along>65.&&along<108.;
        marketRim=stall?340.66:340.40;
        marketWidth=along<255.?(stall?.21:.47):0.;
        ringway=max(ringway,1.-smoothstep(-playAA,playAA,r-marketRim));
      }else if(along<= -54.8){
        // 702～714。北の客席端から西広場の小割まで。格子は既設の柱側だけ。
        float promenade=1.-smoothstep(-playAA,playAA,r-340.4);
        ringway=max(ringway,promenade);
        futureSmooth=max(futureSmooth,promenade);
      }
    }
    // 705-1・4、706-0・1・4、707-2。待機列の灰色面は隣の両階段と、青い坂・花壇の手前まで。
    if(P.z< -280.&&P.x< -125.&&P.x> -188.&&r>340.3&&r<350.&&abs(P.y)<.08&&!mapped&&!measuredWest){
      float ends=min(dot(P.xz,vec2(.8474,-.530955)),dot(P.xz,vec2(-.927641,.373474)));
      vec2 q=P.xz+vec2(162.26,333.41);
      float u=dot(q,vec2(.873544,-.486746));
      float back=dot(q,vec2(.486746,.873544))-21.955-max(.0155*(u+6.96),.0611*(u+6.96));
      float court=smoothstep(-playAA,playAA,min(ends,back))*(1.-green);
      plaza=mix(plaza,vec3(plaza.g),.85*court);
      futureSmooth=max(futureSmooth,court);
    }
`:""}    if(ringway>.1){
      // 細粒の舗装。大判タイルの見た目と法線はここで切り替える。
      vec2 deck=vec2(atan(P.z,P.x)*322.6,r);
      vec3 fines=texture2D(grain,road*.291).rgb;
      vec3 pebble=texture2D(grain,road*.871).rgb;
      float line=abs(fract((r-307.02)/7.2+.5)-.5);
      float wear=smoothstep(.12,.98,fines.r+.225*pebble.r+.08*sin(deck.x*.27));
      vec3 warmGrey=ringFine*(.95+.073*wear);
      float aggregate=clamp(pebble.r-.42,-.15,.244);
      vec3 strip=warmGrey*(.786+.45*aggregate+.16*fines.g+.25*sampleGrit.b);
      // 469-2手前。粗い骨材の代わりに、細かな粒を近くでだけ分離。
      if(eastRim>0.){
        float part=eastRim*(1.-smoothstep(307.30,309.8,r));
        float fleck=noise2(P.xz*143.)*(1.-smoothstep(.004,.022,playAA));
        strip=mix(strip,ringFine*(1.+.228*gritDelta.g+.467*fleck),part);
      }
      plaza=mix(plaza,strip*(.927+.073*smoothstep(.0,.0025,line)),ringway);
      green*=1.-ringway;
    }
    vec3 lawn=texture2D(grass,P.xz*.19).rgb*vec3(.78,1.26,.68);
    green*=1.-smoothstep(0.,.23,max(0.,parcel.g-.28));
${forest?`    // 森北の歩道3か所。361-2・350-4・368-2、06OC95882D/E。植え床の外で空撮由来の芝色だけを弱める。
    if(green>0.&&abs(P.y)<.012&&P.x>22.&&P.x<51.&&P.z> -158.&&P.z< -141.){
      float x=P.x,z=P.z;
      float west=40.82+clamp(2.*(z+152.22),0.,.4)+clamp(2.*(z+151.42),0.,.4)+clamp(2.*(z+150.62),0.,.4);
      float avenue=min(min(x-west,43.52-x),min(z+154.45,-150.05-z));
      float turn=z+144.;
      float curve=min(48.14+.94*turn,47.91+.54*turn);
      float rim=min(49.22,max(curve,47.23+turn));
      float south=min(min(x-rim,50.72+.36*min(turn,0.)-x),min(z+146.16,-141.20-z));
      float bank=min(-154.49,-155.52+max(.77*(25.3-x),1.28*(x-25.47)));
      float stones=-157.08+.56*max(x-25.48,0.);
      float fork=min(min(x-22.86,27.39-x),min(z-stones,bank-z));
      float walk=max(avenue,max(south,fork));
      green*=1.-smoothstep(0.,.10,walk);
    }
`:""}    plaza=mix(plaza,lawn,green);

    // 46-1、47-2、895-1。両端の階段から腰掛けの後ろまで細粒面が続く。
    float endRun=dot(P.xz-vec2(-61.,184.188),vec2(1.,.292))*.95991394642;
    float endDepth=.96*(202.+.292*P.x-P.z);
    bool sideWalk=abs(P.y)<.08&&endDepth> -5.73&&endDepth<12.55
      &&((endRun>=-177.8&&endRun<=-147.15)||(endRun>=157.6&&endRun<=186.94));
    if(!sideWalk && abs(P.z-.292*P.x-195.)<6. && (P.x< -206.||P.x>94.) && !(P.x>200. && r>305. && r<344.)){
      plaza=mix(plaza,texture2D(wood,road*.13).rgb*vec3(1.32,1.37,1.4),.72);
    }
    float footpath=0.,leafCover=0.;${paving4&&!film?`
    vec3 woodland=woodsFinish(P);`:""}
    if(mapped){
      vec4 survey=texture2D(tex,U);
      leafCover=survey.r;
      footpath=survey.g;
      float damp=clamp((survey.a*255.-4.)/248.,0.,1.);
      // 砕石を洗い出した路面と薄茶色の道。築山では落葉、湿った土、細かな下草が混ざる。
      vec3 dust=texture2D(grain,road*.543).rgb;
      vec3 stoneGrit=texture2D(grain,road*.893).rgb;
      vec3 bank=texture2D(grass,P.xz*.269).rgb*vec3(1.18,1.05,.904);
      vec3 leaves=mix(vec3(.329,.273,.161),vec3(.205,.284,.159),smoothstep(.26,.83,dust.b));
      vec3 loam=mix(leaves*.93,bank,.567)*(.788+.36*dust.g+.191*stoneGrit.g);
      vec3 track=vec3(.844,.71,.618)*(.789+.21*dust.r+.265*clamp(stoneGrit.r,.295,.75));
      float stepCut=abs(fract((P.x*.314-P.z*.812)*.53)-.5);
      track*=.939+.061*smoothstep(.0,.012,stepCut);
      vec3 terrazzo=vec3(.693,.682,.667)*(.714+.362*dust.r+.315*stoneGrit.r);
      vec3 lining=mix(terrazzo,loam,smoothstep(.03,.71,leafCover));
      plaza=mix(plaza,mix(lining,track,footpath),survey.b);${paving4&&!film?`
      plaza=mix(plaza,loam,woodland.g*(1.-max(leafCover,footpath)));`:""}
      if(length(P.xz-vec2(10.61,-103.85))<9.46)plaza=vec3(.061,.090,.063);
    }
    float blend=inside;
    blend=max(blend,ringway);
    float scalePx=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
    // 島外周。航空写真には撮影時の車、影、白い資材も焼き込まれている。
    // 広域の舗装色だけを残し、来場者の視点では区画ごとの粒と地面の色を使う。
    // 広場、測量した植床、バス乗り場、敷き分けなどの個別処理はこの後も有効。
    vec3 outer=ortho*1.05;
    if(blend<1.&&abs(P.y)<.055){
      vec3 areaColor=textureLod(island,uv,4.).rgb;
      float luma=dot(areaColor,vec3(.23,.68,.09));
      vec3 aggregate=mix(vec3(.425,.444,.462),vec3(.578,.594,.604),smoothstep(.222,.762,luma));
      // 外周材。wear は RGB 全成分に撮影元の割れと合成目地が入る。
      // 独立した粗骨材・細粒・締固めの濃淡を、見分けられる距離でだけ描く。
      float fine=1.-smoothstep(.004,.020,scalePx);
      float pebble=1.-smoothstep(.013,.043,scalePx);
      float tone=1.-smoothstep(.058,.182,scalePx);
      float granules=.0;
      if(fine>.0)granules=.36*fine*noise2(road*138.7);
      if(pebble>.0)granules+=.137*pebble*noise2(road*48.26);
      if(tone>.0)granules+=.051*tone*noise2(road*9.91);
      float stone=clamp(granules,-.162,.167);
      sampleGrit=mix(sampleGrit,meanWear+vec3(stone*.48,stone*.45,stone*.33),1.-blend);
      gritDelta=sampleGrit-meanWear;
      vec3 groundTone=aggregate*(1.+stone);
      // 施工区画と緑地のまとまりは上空からも維持。個々の影色や屋根の白は落とす。
      float earth=smoothstep(.009,.058,areaColor.r-areaColor.b);
      float turf=smoothstep(.012,.06,areaColor.g-max(areaColor.r,areaColor.b*.96));
      groundTone=mix(groundTone,groundTone*vec3(1.054,1.,.915),earth);
      groundTone=mix(groundTone,lawn,turf);
      float farLand=smoothstep(93.,374.,max(cameraPosition.y,dist*.57));
      outer=mix(groundTone,outer,.018+.982*farLand);
    }
    base=mix(outer,plaza,blend);
${paving4&&!film?`    // RL-out09〜11。リング外縁の細粒面。Z16.3より北では61番の境を含め変更しない。
    float eastDrain=0.;
${forest?"":`    if(!mapped&&P.x>277.&&P.z>16.3&&P.z<196.&&r>333.7&&(r<406.&&abs(P.y)<.08||japanSlope)){
      float delta=r-340.55;
      // 676-1・4。接線に直交する灰色の溝と白い境石が交わる位置。
      float turn=dot(vec2(-.32045131,.94726499),P.xz);
      // E11-01・RL-out06/07。窓口の先で白い縁が終わり、二色が直接接する。
      float endStone=dot(vec2(-.5012129,.8653240),P.xz);
      float support=smoothstep(16.3,18.89,P.z)*(1.-smoothstep(.0,8.7,endStone));
      float hall=smoothstep(.0,.047,turn);
      float aa=clamp(.48*fwidth(r),.00055,.06);
      float inner=1.-smoothstep(-aa,aa,delta);
      float track=smoothstep(333.7,337.72,r)*support;
      // 679-1から679-0へ回り込む縁。縁石の端と坂の北西角は同じZではない。
      float bedEnd=31.47279+.02371*clamp(343.-P.x,0.,3.68);
      float bedAA=clamp(.5*fwidth(P.z),.001,.04);
      float edgeGround=smoothstep(bedEnd-bedAA,bedEnd+bedAA,P.z);
      // 日本館前。677-0・1、678-0・4。境は同心円でなく壁際の砂利で終わる。
      float frontArc=54.7978-length(P.xz-vec2(393.69002,80.50956));
      vec2 arcPixel=fwidth(P.xz);
      float ashWidth=clamp(.53*max(arcPixel.x,arcPixel.y),.0007,.074);
      float frontLimit=frontArc-1.18;
      if(P.z<58.1){
        float xlim=P.z<48.4?350.8: P.z<53.6?348.88-.15*(P.z-50.):
          P.z<56.52?350.2-.54*(P.z-54.52):P.z<57.49?344.45+4.34*(P.z-56.52):344.94;
        frontLimit=P.x-xlim;
      }else if(P.z>100.84){
        float xlim=P.z<101.99?344.04+1.27*(P.z-100.84):350.1+.376*(P.z-101.99);
        frontLimit=P.x-xlim;
      }
      float outer=edgeGround*(1.-smoothstep(-ashWidth,ashWidth,frontLimit))*(1.-green);
      float japan=smoothstep(28.4,31.45,P.z)*(1.-smoothstep(102.,109.,P.z));
      // 87-2/3/4、675-0。壁画側の暗い通路と北側の淡色舗装の間。植樹床・建物内は含めない。
      vec2 wall=P.xz-vec2(298.7117,177.9034);
      float u=dot(wall,vec2(.95859533,.28477183));
      float v=dot(wall,vec2(-.28477183,.95859533));
      float acrossWall=clamp(.48*fwidth(v),.001,.12);
      // 外側に延びた広場の北縁は円の半径方向と約2.1度ずれる。
      float hallFront=smoothstep(-72.85-acrossWall,-72.85+acrossWall,v);
      float crossingLimit=outer;
      hallFront*=1.-smoothstep(-5.05-acrossWall,-5.05+acrossWall,v);
      hallFront*=1.-smoothstep(51.8,52.5,u);
      // E11-02・03・06。軒下の実測境。扉と袖壁の投影に沿い、建物内は外す。
      float apronArc=length(P.xz-vec2(381.038,161.339))-37.856;
      float arcAA=clamp(.5*fwidth(apronArc),.001,.085);
      float apronZone=0.;
      if(P.x>341.&&P.x<366.&&P.z>128.24&&P.z<179.4){
        float north=362.4-P.x+.6*(P.z-128.53);
        float south=178.86-P.z-.41*(P.x-347.57);
        float gap=min(north,south);
        float d=clamp(P.z-156.,0.,16.);
        float returnX=343.781+d*(.035+d*(.0236+.000263*d));
        float side=mix(1.,1.-smoothstep(returnX-.025,returnX+.055,P.x),smoothstep(156.23,156.46,P.z)*(1.-smoothstep(171.8,172.1,P.z)));
        apronZone=smoothstep(-arcAA,arcAA,gap)*side*smoothstep(-6.16,-6.07,apronArc);
      }
      hallFront*=max(apronZone,smoothstep(33.15,33.64,length(P.xz-vec2(377.948,160.738))));
      float sector=smoothstep(345.,347.,r);
      hall=mix(hall,max(hall,hallFront),sector);
      outer=mix(outer,hallFront,hall);
      // 境石以南も広場は継続。リング側は元の敷材のまま。
      track=mix(track,1.,hallFront*hall*step(340.55,r));
      if(japanSlope)outer=1.;
      float route=track*mix(outer,1.,inner);
      float crossAA=clamp(.48*fwidth(turn),.00055,.06);
      float slit=(1.-smoothstep(.039-aa,.039+aa,abs(delta)))*(1.-smoothstep(-crossAA,crossAA,turn));
      float across=(1.-smoothstep(.036-crossAA,.036+crossAA,abs(turn)))*step(.079,delta);
      float stone=(1.-smoothstep(.065-aa,.065+aa,abs(delta-.033)))*smoothstep(-crossAA,crossAA,turn)*(1.-smoothstep(-crossAA,crossAA,endStone));
      vec3 speck=texture2D(grain,road*.83).rgb;
      float closeUp=1.-smoothstep(.002,.015,aa);
      float chip=noise2(P.xz*128.7)+.49*noise2(P.xz*241.3);
      float wave=.859+.328*speck.r+.162*(speck.g-.5)+.307*chip*closeUp;
      vec3 grey=walkFine*wave;
      vec3 ochre=ringFine*wave;
      vec3 coating=mix(grey,ochre,inner);
      bool stoneBand=P.z>58.05&&P.z<100.89&&frontArc> -.126&&frontArc<1.27;
      float stoneEdge=frontArc;
      // 日本館優先入口。散策18.50、23.12、25.55秒。端柱2本の間は舗装のまま通す。
      if(P.x>343.&&P.x<355.4&&P.z>44.&&P.z<60.8){
        float gateSide=dot(P.xz-vec2(348.55,53.55),vec2(.882,.47));
        float timberBed=min(min(frontArc+.05,P.x-347.82),min(2.10-frontArc,-.14-gateSide));
        timberBed=min(timberBed,min(P.z-44.92,53.58-P.z));
        // 銀の受付の長辺と平行な見切り。曲がり角から既存の円弧に戻す。
        vec2 desk=mat2(.91672,-.39953,.39953,.91672)*(P.xz-vec2(346.82,56.76));
        float deskBed=max(desk.y+.18,min(gateSide-2.04,desk.y+3.54));
        deskBed=min(deskBed,min(2.47-desk.y,3.03-desk.x));
        deskBed=min(deskBed,mix(desk.x+2.40,frontArc,smoothstep(56.,58.,P.z)));
        float entryBed=max(timberBed,deskBed);
        // 受付前の細粒面を長辺まで延長。従来のZ56.52で地の舗装が途切れないようにする。
        float deskApron=min(min(desk.x+1.,2.46-desk.x),min(desk.y+1.91,.04-desk.y));
        route=max(route,smoothstep(-ashWidth,ashWidth,max(entryBed,deskApron)));
        if(entryBed> -.126){
          stoneEdge=stoneBand?max(stoneEdge,entryBed):entryBed;
          stoneBand=true;
        }
      }
      if(stoneBand){
        // 06OC95990C・91C。石の粒径は678-0の見かけ、見切りは208断面の輝度変化を使用。
        // 678-0。斜めの画素では奥行きが一石分になっても、横にはまだ数画素ある。
        // 既存の石の軸・大きさと木壁際の位置を維持し、画素の長い方向を積分する。
        vec2 vx=dFdx(P.xz),vy=dFdy(P.xz);
        vec2 span=dot(vx,vx)>dot(vy,vy)?vx:vy;
        float major=max(.0001,length(span));
        float minor=abs(vx.x*vy.y-vx.y*vy.x)/major;
        float gritStep=(1.-smoothstep(.026,.084,minor))*(1.-smoothstep(.112,.43,major));
        float edgeAA=clamp(.53*fwidth(stoneEdge),.0007,.074);
        float gravelSide=smoothstep(-edgeAA,edgeAA,stoneEdge+.041*noise2(P.xz*22.)*gritStep);
        float bright=1.;
        if(gritStep>.0){
          float elongated=smoothstep(.024,.083,major);
          int taps=elongated>0.?3:1;
          for(int k=0;k<taps;k++){
            vec2 samplePoint=P.xz+span*(k==0?0.:k==1?-.326:.326);
            vec2 stones=mat2(.814,.581,-.581,.814)*(samplePoint-vec2(340.,81.))/vec2(.108,.091);
            stones+=vec2(noise2(samplePoint*3.25),noise2(samplePoint.yx*4.65))*.36;
            float nearest=8.,nextHit=8.,tone=.5,slope=0.;
            vec2 nearCell=floor(stones+.5);
            for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
              vec2 key=nearCell+vec2(float(i),float(j));
              vec2 delta=stones-key-.92*(vec2(woodSeed(key),woodSeed(key+47.))-.5);
              float w=woodSeed(key+9.);
              float dist=dot(delta,delta)*(.84+.32*w);
              if(dist<nearest){
                nextHit=nearest;nearest=dist;tone=w;
                slope=dot(delta,vec2(-.21,.28))-.38*dist;
              }else nextHit=min(nextHit,dist);
            }
            float gap=1.-smoothstep(.003,.084,nextHit-nearest);
            float weight=k==0?1.-.64*elongated:.32*elongated;
            bright+=gritStep*weight*(.89*(tone-.46)+slope+.113-.60*gap);
          }
        }
        vec3 brokenStone=vec3(.365,.391,.452)*max(.22,bright)*(.85+.295*speck.r);
        coating=mix(coating,brokenStone,gravelSide);
      }
      if(japanSlope&&P.x>416.){
        // 06OC95990D。車路の斜めの切替と4本の白線。高さと建物の影は元のまま。
        vec2 j=P.xz-vec2(420.,36.);
        float q=dot(j,vec2(.84458860,.53541582));
        float t=dot(j,vec2(-.53541582,.84458860));
        float border=q-.00178*t-.24070;
        float foot=clamp(.52*fwidth(q),.001,.098);
        float street=smoothstep(-foot,foot,border);
        float line=min(abs(q-1.7642+.0169*t)-.0555,abs(q-2.1255+.0002*t)-.0481);
        line=min(line,min(abs(q-4.9013+.0312*t)-.0567,abs(q-7.6709+.0600*t)-.0622));
        float ink=1.-smoothstep(-foot,foot,line);
        coating=mix(coating,mix(vec3(.138,.146,.178),vec3(.665,.672,.711),ink)*wave,street);
      }
      if(apronZone>0.){
        // 境の細い明線。広場側の粒を軒下まで引き込まない。
        float flatSide=1.-smoothstep(-arcAA,arcAA,apronArc);
        float rim=1.-smoothstep(.032-arcAA,.032+arcAA,abs(apronArc));
        float smoothGrain=1.+.155*(wave-1.14);
        vec3 plain=walkFine*smoothGrain;
        vec3 join=mix(coating,plain,flatSide);
        join=mix(join,vec3(.711,.745,.782)*smoothGrain,rim);
        coating=mix(coating,join,apronZone);
        // C扉からB扉の間。軒の先端は明線より約1m外。直射成分のみを弱める。
        hallSoffit=apronZone*(1.-smoothstep(.13,2.73,apronArc))*(1.-smoothstep(154.9,157.45,P.z));
      }
      // 平行な暗い開口と細い縦桟。溝底の深さ、製品と横桟のピッチは未確認。
      float edge=abs(fract((across>0.?turn:delta)*47.+.5)-.5);
      float rail=(1.-smoothstep(0.,.105+aa*47.,edge))*(1.-smoothstep(.003,.014,aa));
      vec3 band=mix(vec3(.177,.222,.273),vec3(.446,.521,.63),rail);
      // 溝の外縁を薄くし、実測幅の中で暗い部分だけ後退させる。
      float oblique=smoothstep(.004,.016,aa);
      band=mix(band,vec3(.637,.646,.688),japan*(.074+.44*oblique+.445*smoothstep(.019,.039,abs(delta))));
      eastDrain=step(31.56,P.z)*max(slit,across*crossingLimit)*support;
      // 674-2/4・675-1～4。既存の排水帯57、58の間で溝が視認できる範囲。
      // 中央の機器形状は未特定。隠れた撮影点直下と既存の立体区間は触らない。
      float channel=0.;
      if((P.z>122.772&&P.z<133.54)||(P.z>136.325&&P.z<155.14)||(P.z>158.36&&P.z<160.985)){
        float centre=337.856+.044*smoothstep(154.,158.36,P.z);
        channel=1.-smoothstep(.047-aa,.047+aa,abs(r-centre));
      }
      hallFinish=route*hall*step(340.65,r);
      eastTrack=route;
      base=mix(base,coating,route);
      // 看板の外側の踏み跡と浅い見切り。植樹床の内側と芝は別の面。
      if(delta>.117&&P.x<343.01&&P.z>25.15&&P.z<31.62){
        float wear=smoothstep(25.15,26.33,P.z)*(1.-smoothstep(342.15,343.,P.x));
        float edge=max(1.-smoothstep(.929,1.074,delta),smoothstep(30.2,30.52,P.z));
        float rim=1.-smoothstep(.017-bedAA,.017+bedAA,abs(P.z-bedEnd+.018));
        vec3 earth=vec3(.871,.731,.695)*(1.+.31*smoothstep(30.18,31.02,P.z))*(.869+.35*speck.g+.223*(speck.b-.5)+.27*chip*closeUp);
        base=mix(base,mix(earth,vec3(.509,.487,.508),rim),wear*edge*(1.-edgeGround));
        earthWear=wear*edge*(1.-edgeGround);
        footpath=max(footpath,earthWear);
      }
      base=mix(base,vec3(.944,.962,1.)*wave,stone*support);
      base=mix(base,band,eastDrain*(1.-.53*smoothstep(.014,.053,across>0.?crossAA:aa)));
      base=mix(base,vec3(.436,.533,.659)*wave,channel);
      eastDrain=max(eastDrain,channel);
      ringway=max(ringway,track*inner);
      footpath=max(footpath,route*(1.-inner));
      // 87-3と06OC95993C/D。通路と白い縁のみ。白帯より奥の緑地と二つの切れ目は触らない。
      if(u>7.5&&u<52.&&v> -5.05-acrossWall&&v< -2.65+acrossWall){
        float passage=smoothstep(-5.05-acrossWall,-5.05+acrossWall,v);
        float pale=smoothstep(-3.15-acrossWall,-3.15+acrossWall,v);
        passage*=1.-smoothstep(-2.65-acrossWall,-2.65+acrossWall,v);
        vec3 face=mix(vec3(.327,.341,.386),vec3(.807,.822,.882),pale);
        base=mix(base,face*wave,passage);
        footpath=max(footpath,passage);
        eastDrain=max(eastDrain,pale*passage);
      }
    }`}

`:""}    if(P.x< -291.&&P.x> -366.&&P.z< -184.&&P.z> -254.){
      vec2 dd=P.xz-vec2(-320.,-255.);
      vec2 site=vec2(dot(dd,vec2(.832845,.553505)),dot(dd,vec2(-.553505,.832845)));
      float front=dot(site-vec2(-9.255,46.274),vec2(.46938,.882994));
      float edge=site.x-13.902;
      float y=site.y;
      if(site.x> -10.613&&front<9.751&&edge<21.096&&y>7.324&&max(edge,front)>-1.758){
        vec2 v=vec2(dot(site,vec2(.882994,-.46938)),front);
        vec2 q=vec2(v.x/.438,v.y/.223);
        // 段ごとの半枚ずらしが隣の画素との差に加わらないようにする。
        vec2 aa=min(vec2(.433),fwidth(q)*.49);
        q.x+=.5*mod(floor(q.y),2.);
        vec2 id=floor(q);
        float h=fract(17.31*fract(dot(id,vec2(.06127,.138989)))*fract(.1119*id.x+.6691*id.y));
        float lig=mod(id.x+.5*id.y,4.);
        float lightTile=step(3.4,lig)*step(2.9,mod(id.y,4.));
        float reg=step(4.81,front)+step(19.,y)*step(4.73,edge);
        vec3 terracotta=mix(vec3(.638,.475,.347),vec3(.818,.693,.547),.19+.231*h);
        float v2=floor(v.y*1.096)+floor(v.x*.16);
        if(reg>.5&&mod(v2*3.71,6.)>3.472)terracotta=mix(terracotta,vec3(.944,.813,.629),.759);
        terracotta+=.158*lightTile;
        float whiteZone=1.-smoothstep(2.36,2.47,max(edge,front));
        terracotta=mix(terracotta,vec3(.861,.849,.812),whiteZone);
        vec2 edgeDist=abs(fract(q+.5)-.5);
        vec2 grout=vec2(.005,.010);
        vec2 halfPixel=max(aa,vec2(.001)),halfLine=max(grout,halfPixel);
        vec2 gap=(1.-smoothstep(halfLine-halfPixel,halfLine+halfPixel,edgeDist))*(grout/halfLine);
        float seam=1.-.236*max(gap.x,gap.y)*(1.-smoothstep(.1,.346,aa.y));
        vec3 aggregate=texture2D(grain,v*.729).rgb;
        base=terracotta*seam*(.81+.35*aggregate.g+.104*h);
        green=0.;
      }
    }
    // 230-2〜235-3付近。目地法線は会場X軸から16.26度。各列の目地補正と端部を個別に読む。
    float courseMix=0.;
${paving4&&!film&&!forest?`    // 224-4、225-1。植込み前の小割と黒い敷材の北角。柵の辺を受枠脇の斜辺まで延ばす。
    float mirrorCorner=-1.;
    if(abs(P.x+23.)<6.&&abs(P.z-119.)<3.&&!mapped&&!measuredWest&&abs(P.y)<.01){
      float fence=dot(P.xz-vec2(-39.565776,140.81401),vec2(.849144,.528161));
      mirrorCorner=min(fence,dot(P.xz-vec2(-24.44564,116.5048),vec2(-.577798,.81618)));
    }
`:""}    // 228-1・4、227-1。図上20測点の折れ。水盤の西辺から斜面の裾まで。
    float futureEdge=-2.114-.02159*clamp(P.z-65.55,0.,3.6984)-.29055*max(0.,P.z-69.2484);
    // 229-4→0→1。通り庭の際を北西の水盤から入口前へ。
    // 227-4。折れの手前は左の細粒面と小割で同じ縁を使う。白い鎖の脚の所で折り返す。
    float bend227=smoothstep(81.52,83.42,P.z)*(1.-smoothstep(85.43,85.81,P.z));
    futureEdge-=.165*bend227;
    if(P.z<65.55)futureEdge=-1.532-.0195*(P.z-45.)+.39*max(41.79-P.z,.0)-.181275*clamp((P.z-57.22)/8.33,.0,1.);
${forest?"":`    if(!mapped&&!measuredWest&&P.x> -96.&&(P.x< -2.||(P.x<.14&&P.z<65.55))&&P.z<184.&&(P.z>124.||(P.z>73.35&&P.x> -58.6)||(P.x> -25.&&P.z>36.12)||(P.x> -12.&&P.z>28.)||(P.x> -56.5&&P.x< -5.2&&P.z>26.8))){
      vec2 coord=(road-vec2(-36.,130.))/vec2(.07524,.3);
      int i=clamp(int(floor(coord.x)),-248,1094);
      vec2 pos=vec2(courseCode(i,0),courseCode(i+1,0));
      coord.x-=(mix(pos.x,pos.y,fract(coord.x))-128.)/128.;
      int j=clamp(int(floor(coord.x)),-248,1095);
      float endCode=courseCode(j,1);
      coord.y-=(endCode-128.)/252.;
      int row=clamp(int(floor(coord.y))+2,2,170);
      float data=courseCode(j,row);
      float level=mod(data,16.);
      float onGrid=min(min(coord.x+248.,1096.-coord.x),min(coord.y,169.-coord.y));
      courseMix=floor(data/16.)/15.*step(.0,onGrid);
      // 222-4、224-1・4、225-0～2、226-1。日時計の前と植穴の間へ同一列の目地をつなぐ。
      // 旧表の北端より先に各タイルの濃淡は未収録。列の端の明度を帯状に引き延ばさない。
      if(P.z<=124.)courseMix=0.;
      float rimNorth=0.,soilNorth=0.,slot=1.,dialFace=0.,paleGap=0.;
      if(P.z<132.&&P.x> -58.6){
        // 222-1・4。西側は平場の排水蓋手前と斜路の裾で緩く折れる。
        float west=56.755+.039*clamp(P.z-109.51,0.,4.);
        west+=.268*clamp(.296*(P.z-113.51),0.,1.)+.956*clamp(.164*(P.z-116.89),0.,1.);
        // 207～210。西列の外の黄土面と小割の境。06OC95981Cの横断に合わせる。
        float westExit=55.97+.026*clamp(P.z-76.,0.,22.);
        westExit=mix(westExit,56.3,smoothstep(101.5,105.6,P.z));
        west=mix(westExit,west,smoothstep(106.,109.51,P.z));
        // 225-4、226-1・4、227-1・4。北の折点からの距離と、東の斜面までの距離。
        vec2 off=P.xz-vec2(-7.952,84.776);
        float along=dot(off,vec2(-.52264961,.85254759));
        float outwards=dot(off,vec2(.85254759,.52264961));
        float east=1.081+.49*clamp(along-2.64,0.,1.);
        east+=1.33*clamp((along-3.64)/2.6,0.,1.)+.3*clamp((along-6.24)/2.55,0.,1.);
        east-=2.15*clamp((along-9.)/8.4,0.,1.);
        // クラゲ館の白い鎖の下。226-4→0→1の小割端。外側の明るい細粒部と植生を分ける。
        float strip=smoothstep(5.76,6.22,along)*(1.-smoothstep(17.17,17.88,along));
        float pavingBank=along<9.74?(along<7.55?2.91+.21729323*max(0.,along-6.22):3.199-.02694064*(along-7.55)):
          along<12.68?(along<10.82?3.14-.07037037*(along-9.74):3.064-.18387097*(along-10.82)):
          along<15.92?2.722-.36574074*(along-12.68):
          along<16.5?1.537-.3137931*(along-15.92):1.355-.13731343*min(.67,along-16.5);
        east=mix(east,pavingBank,strip);
        float shoulder=mix(futureEdge-P.x,east-outwards,smoothstep(85.30,85.38,P.z));
        if(strip>0.&&abs(shoulder)<.64){
          float width=along<8.66?(along<7.45?.197-.0124*(along-6.24):.182+.10083*(along-7.45)):
            along<10.83?(along<9.66?.304-.055*(along-8.66):.249-.171795*(along-9.66)):
            along<12.7?.048-.00909*(along-10.83):along<14.3?(along<13.5?.031+.08125*(along-12.7):.096-.04125*(along-13.5)):
            along<15.42?.063+.09821*(along-14.3):along<16.6?.173-.01864*(along-15.42):max(.061,.151-.15517*(along-16.6));
          paleGap=strip*smoothstep(-.039,.039,shoulder+width);
        }
        // 225-0の日時計を回る斜めの見切りから鏡の北端にかけて。斜面と広場を分ける。
        float returnEdge=.82666*(P.z-111.13-.68*(P.x+23.));
        float turnBack=min(returnEdge,-13.82-P.x);
        shoulder=max(shoulder,min(turnBack,121.15-P.z));
        shoulder=mix(shoulder,47.87-.622*P.z-P.x,smoothstep(120.45,121.,P.z));
        float aa=clamp(.47*max(fwidth(outwards),fwidth(P.x)),.001,.09);
        float edge=min(P.x+west,shoulder);
        float north=smoothstep(36.12,38.21,P.z)*(1.-smoothstep(129.,132.,P.z));
        // 229-2・3と228-0。広場は専用の楕円床、外の小割は楕円の外周まで連続。
        float westLimit=mix(-15.,-24.85,smoothstep(37.4,42.35,P.z));
        westLimit=mix(westLimit,-27.,smoothstep(85.,95.,P.z));
        float area=max(smoothstep(73.36,76.58,P.z),smoothstep(westLimit,westLimit+2.,P.x));
        // 既設の植樹面を保ち、空白の西側だけを延ばす。
        area*=1.-leafCover*(1.-smoothstep(96.,99.8,P.z))*(1.-smoothstep(westLimit,westLimit+2.,P.x));
        if(P.z<77.&&P.z>69.9){
          float below=P.z-71.39-.245*(P.x+53.);
          area=max(area,smoothstep(-aa,aa,below)*smoothstep(-55.68-aa,-55.68+aa,P.x));
        }
        float stones=area*north*smoothstep(-aa,aa,edge)*(1.-green);
        // 201～206。西の誘導列とEARTH MARTの軒下、側道の折れ。楕円の内側はinochi.jsの別材。
        if(P.z<81.2&&P.x< -5.2&&P.x> -56.5){
          float x=P.x,z=P.z;
          float mart=.85258*(x+37.692)+.5226*(z-35.604);
          float approach=z-35.604+.25933*(x+37.692);
          float bend=z-30.85-.49*(x+19.36);
          float northLimit=smoothstep(-6.53,-3.48,x< -19.36?approach:bend);
          float westSide=z<52.231?mart+.807:z<54.42?x+48.83+.72*(z-52.231):
            z<65.99?x+50.406+.302*(z-54.42):x+53.90+.078*clamp(z-65.99,0.,4.24);
          float k=clamp(.51*fwidth(westSide),.001,.092);
          float apron=smoothstep(-k,k,westSide)*northLimit;
          float trace=(1.-smoothstep(76.6,81.2,z))*(1.-smoothstep(-9.1,-5.2,x));
          stones=max(stones,apron*trace*(1.-max(green,leafCover)));
        }
        // 229-4。北西角で誘導列と一緒に折れる。北側の植込みと水際の外で小割を連続させる。
        if(P.x> -12.&&P.z<41.){
          float bend=P.z-30.85-.49*(P.x+19.36);
          float rim=P.z-33.45+.097*P.x;
          float span=min(P.x+12.,min(bend+5.91,rim+max(.0,-.41*P.x)));
          float end=1.-smoothstep(-1.66,.14,P.x);
          stones=max(stones,smoothstep(.0,1.23,span)*end*(1.-max(green,leafCover)));
        }
        // 距離21〜28mで黄帯の東1.0〜1.1mに暗い線。蓋本体は別担当。
        rimNorth=smoothstep(21.5,21.84,along)*(1.-smoothstep(27.28,28.,along))*(1.-smoothstep(.034-aa,.034+aa,abs(outwards-1.046)));
        // 芝や土の坂の下に露出する既存タイルの法線を切る。斜面自体と植え込みには入れない。

        float northShoulder=smoothstep(2.82,3.75,along)*(1.-smoothstep(29.9,30.56,along));
        float aroundDial=smoothstep(109.,110.42,P.z)*smoothstep(-23.14,-22.98,P.x)*(1.-smoothstep(-19.71,-19.13,P.x))*(1.-smoothstep(.38,1.89,-returnEdge));
        soilNorth=max(northShoulder,aroundDial)*(1.-smoothstep(.63,1.45,-shoulder))*(1.-smoothstep(-aa,aa,shoulder));
        // 227-3・4。白い鎖の足元から折れの外側に続く淡い礫。小割を覆わない。
        float bendBed=smoothstep(-.075,.06,along)*(1.-smoothstep(2.29,3.24,along))*(1.-smoothstep(.36,.65,-shoulder));
        paleGap=max(paleGap,bendBed);
        soilNorth=max(soilNorth,bendBed*(1.-smoothstep(-aa,aa,shoulder)));
        float returnSlit=smoothstep(-23.06,-22.89,P.x)*(1.-smoothstep(-20.2,-19.95,P.x));
        rimNorth=max(rimNorth,returnSlit*(1.-smoothstep(.034-aa,.034+aa,abs(returnEdge))));
        // 225-0・4。06OC95981Dの外縁。器の下も同じ舗装の角に合わせ、台座際の土から外縁の疎な芝までを連続させる。
        if(P.x> -23.7&&P.x< -18.13&&P.z>104.23&&P.z<113.66){
          float turnD=outwards-1.05-.04*clamp((25.7-along)*.36,0.,1.);
          float across=returnEdge+.053;
          float outer=min(turnD,-across);
          float zone=smoothstep(104.23,105.13,P.z)*(1.-smoothstep(-20.19,-18.13,P.x));
          float limit=clamp(.46*fwidth(outer),.001,.055);
          slot=outer;dialFace=zone;
          float margin=smoothstep(-limit,limit,outer);
          stones=mix(stones,1.-margin,zone);
          soilNorth=mix(soilNorth,margin,zone);
          float slit=1.-smoothstep(.041-limit,.041+limit,abs(outer));
          rimNorth=mix(rimNorth,slit,zone);
        }
        if(onGrid<.0)level=0.;
        courseMix=max(courseMix,stones);
      }
      // X14の円形部。2025年点群の境界113断面を使い、周囲の歩行面と一続きにする。
      float court=0.;
      if(P.x< -62.&&P.x> -82.&&P.z>149.&&P.z<169.){
        float delta=length(P.xz-vec2(-72.121,159.025))-9.321;
        float aa=clamp(fwidth(delta),.001,.10);
        court=1.-smoothstep(-aa,aa,delta);
        courseMix*=1.-court;
      }
      vec2 gap=(fract(coord+.5)-.5)*vec2(.07524,.30);
      vec2 aa=max(.0001*vec2(1.),.54*fwidth(road));
      vec2 seam=(1.-smoothstep(max(vec2(0.),.0012-aa),.0021+aa,abs(gap)))*min(vec2(1.),.0022/aa);
      seam.y*=step(.5,endCode);
      // 226-2・3、228-0、229-1～4。小割の目地が広く黒ずむ箇所と粒状舗装を分ける。
      float apronWest=smoothstep(41.2,44.3,P.z)*(1.-smoothstep(74.6,79.8,P.z))*smoothstep(-16.8,-12.65,P.x);
      float apronPark=smoothstep(85.4,88.72,P.z)*(1.-smoothstep(98.5,101.6,P.z))*smoothstep(-22.6,-19.4,P.x)*(1.-smoothstep(-14.26,-11.93,P.x));
      // 226-4・1。鎖沿いの帯の両脇で実測した小割に、大判用のひび割れを重ねない。
      vec2 delta226=P.xz-vec2(-7.952,84.776);
      float s226=dot(delta226,vec2(-.52264961,.85254759));
      float d226=dot(delta226,vec2(.85254759,.52264961));
      float paving226=smoothstep(2.55,3.93,s226)*(1.-smoothstep(18.5,20.62,s226))*(1.-smoothstep(2.18,3.23,abs(d226)));
      seam*=1.-.53*apronWest-max(.31*apronPark,.335*paving226);
      float detail=1.-smoothstep(.011,.064,aa.x);
      float tone=1.+(level-5.)*.039*step(.5,level)*detail;
      // 211-2～216-1で端部まで明暗差のある小割。採録した濃淡は後段で優先。
      float parkEast=smoothstep(-22.65,-19.4,P.x)*(1.-smoothstep(-9.5,-5.45,P.x));
      parkEast*=smoothstep(40.8,46.5,P.z)*(1.-smoothstep(88.4,94.0,P.z));
      // 1行に192枚×256段。各色成分に12枚ずつ、暗・中・明を実写の周囲差によって指定。
      // 225-1・4、228-1。採録対象を除いて姿勢を推定し、実写と測点で明暗の向きが同じ106枚。
      if(P.z>42.&&P.z<114.3&&P.x> -24.&&P.x< -1.&&detail>.0){
        int sx=j-512,sy=int(floor(coord.y))+304;
        if(sx>=0&&sx<192&&sy>=0&&sy<256){
          vec4 marks=texelFetch(lightList,ivec2(sy*4+sx/48,textureSize(lightList,0).y-1),0);
          int code=(int(marks[(sx/12)&3])>>((sx%12)*2))&3;
          tone+=float(code==3?-1:code)*.053*detail;
          if(code!=0)parkEast=0.;
        }
      }
      float grit=mix(texture2D(grain,road*1.14).r,meanWear.r,wearFade);

      // 外側の小割にも目地に合わせて濃淡。各片の明度は未収録のため分布のみ。
      float parkWalk=(1.-smoothstep(76.6,81.2,P.z))*(1.-smoothstep(-19.5,-14.7,P.x));
      float southWalk=smoothstep(73.36,76.58,P.z)*(1.-smoothstep(95.4,100.8,P.z))*(1.-smoothstep(-26.4,-22.65,P.x));
      parkWalk=max(parkWalk,southWalk);
      // 201-2/3/4。個々の小割の差だけを残す。
      float mapNorth=smoothstep(-22.75,-17.7,P.x)*(1.-smoothstep(-10.2,-6.1,P.x))*(1.-smoothstep(39.25,42.1,P.z));
      if(parkWalk+mapNorth+parkEast>.0){
        float nTile=noise2(floor(coord)*.873);
        tone+=detail*.171*max(parkWalk,max(mapNorth,parkEast))*nTile;
      }
      // 231・232を含め同じ割付の目地と点群で採った明暗のみ使用。
      vec3 finish=walkBlock*tone*(.784+.146*sampleGrit.r+.322*grit);
      // 229-1・4。小割の平均色を目地・凹凸から分け、上空で目地が細くなっても地色を残す。
      float westPool=smoothstep(-23.,-12.4,P.x)*smoothstep(31.,35.,P.z)*(1.-smoothstep(68.,77.,P.z));
      finish*=mix(vec3(1.),vec3(1.088,1.023,.94),westPool);
      // あゆみ。公式236-0と237-2/3。年号の列は東から南西へ明度と色味が変わる。
      if(P.x> -61.&&P.x< -50.&&P.z>148.&&P.z<164.&&abs(P.y)<.012){
        vec2 loc=road-vec2(-9.8056,165.1308);
        float wt=1.-smoothstep(.66,1.,max(abs(P.x+55.5)/5.5,abs(P.z-156.)/8.));
        float east=smoothstep(-58.7,-52.9,P.x);
        float south=smoothstep(154.6,160.4,P.z);
        vec3 dim=mix(vec3(-.005,-.026,-.008),vec3(-.108,-.101,-.059),east);
        dim+=south*vec3(.048,.030,.018);
        dim+=(1.-smoothstep(153.28,154.9,P.z))*vec3(.069,.066,.057);
        dim+=smoothstep(157.6,160.3,P.z)*(1.-smoothstep(-58.7,-55.9,P.x))*vec3(.030,.033,.047);
        finish*=1.+wt*(dim+.174*(grit-.5)+.126*(sampleGrit.r-.5));
        // 06OC95982C低反射帯と実写。金属枠は除き、短区間は確認できた部分だけ。
        float s=loc.y;
        float d=loc.x-1.039884+.007208*s;
        vec2 limits=s< -5.35?vec2(-6.85,-5.86):s< -3.43?vec2(-4.82,-3.87):
                    s< -2.2?vec2(-2.88,-2.63):s<-.56?vec2(-1.83,-.845):
                    // 1985の脇。236-0、237-3とも長さ384mm。敷石と中央の暗線の接触だけを復元。
                    s<.38?vec2(-.2785,.1055):s<2.1?vec2(.649,1.61):s<4.?vec2(2.59,3.57):vec2(4.64,5.);
        float w=clamp(aa.x+.007208*aa.y,.0008,.12);
        float dark=(1.-smoothstep(max(.0,.019-w),.019+w,abs(d)))*min(1.,.019/w);
        float cap=1.-smoothstep(-aa.y,aa.y,max(limits.x-s,s-limits.y));
        finish*=1.-.525*cap*dark;
      }
      vec2 bevel=sign(gap)*seam*(1.-seam)*.66*detail*courseMix;
${paving4&&!film&&!forest?`      bevel*=1.-smoothstep(-aa.x,aa.x,mirrorCorner);
`:""}      n=normalize(n-vec3(.96*bevel.x-.28*bevel.y,0.,.28*bevel.x+.96*bevel.y));
      base=mix(base,finish*(1.-.49*max(seam.x,seam.y)),courseMix);
      float turn=(1.-smoothstep(73.4,78.85,P.z))*courseMix;
      float row227=smoothstep(-3.43,-1.89,s226)*(1.-smoothstep(1.49,2.81,s226));
      row227*=smoothstep(.13,.39,d226)*courseMix;
      float northPath=parkWalk*courseMix;
      futureSmooth=max(max(turn,northPath),max(apronPark,max(paving226,row227))*courseMix);
      vec3 soil=vec3(.429,.342,.292)*(.72+.34*grit+.23*sampleGrit.g);
      if(paleGap>0.){
        float scale=1.-smoothstep(.003,.026,max(aa.x,aa.y));
        // 227-4の淡い礫。noise2は中心がすでに0で、近づいても平均輝度が落ちないようにする。
        float grain227=noise2(road*85.);
        float fleck=(s226<3.5?.58*grain227:grain227-.5)*scale;
        vec3 gravel=vec3(.592,.562,.559)*(.777+.224*grit+.235*sampleGrit.g+.93*fleck);
        soil=mix(soil,gravel,paleGap);
      }
      base=mix(base,soil,soilNorth);
      courseMix=max(courseMix,soilNorth);
      vec3 rimStone=vec3(.182,.194,.235)*(.85+.32*grit);
      if(dialFace>0.){
        float fine=clamp(.45*fwidth(slot),.0006,.044);
        float groove=abs(fract(slot/.022+.5)-.5)*.022;
        float web=mix(.24,1.-smoothstep(.0028-fine,.0028+fine,groove),1.-smoothstep(.004,.011,fine));
        rimStone=mix(vec3(.115,.129,.152),vec3(.519,.558,.622),web);
        // 土と草が連続し、角では土が広い。下地のタイル目地を切る。
        float grassEdge=1.-smoothstep(108.16,109.14,P.z+.31*(P.x+21.)+.13*(sampleGrit.g-.5));
        vec3 earth=vec3(.433,.412,.438)*(.664+.26*sampleGrit.r+.42*grit+.182*noise2(P.xz*128.));
        vec3 sod=vec3(.164,.232,.077)*(.63+.75*grit+.32*sampleGrit.g);
        vec2 localDial=P.xz-vec2(-21.232,110.809);
        float band=length(localDial);
        if(band<1.44){
          float strand=.084*(grit-.5)+.071*(sampleGrit.r-.5);
          float area=1.-smoothstep(.98,1.42,band);
          float skirt=1.-smoothstep(.401,.481,band+strand);
          float west=1.-smoothstep(-1.22,-.897,localDial.x-.29*abs(localDial.y)+strand);
          grassEdge=mix(grassEdge,max(skirt,west),area);
          earth=mix(earth,vec3(.313,.273,.224)*(.71+.405*grit+.262*sampleGrit.g+.18*noise2(P.xz*94.)),area);
          earth*=.84+.16*smoothstep(.34,.948,band);
        }
        base=mix(base,mix(earth,sod,grassEdge),soilNorth*dialFace);
        futureSmooth=max(futureSmooth,max(soilNorth,rimNorth));
      }
      base=mix(base,rimStone,rimNorth);
      base=mix(base,vec3(.408,.349,.318)*(.47+.73*grit+.41*sampleGrit.r),court);
      courseMix+=court;
    }
    if(!mapped&&!measuredWest&&P.y<.075&&P.x> -2.16&&P.x<4.7&&P.z>39.21&&P.z<61.08){
      // 西口の黒い小割。縦に半枚ずつずらし、際に既存の排水溝を通す。
      float x=P.x,z=P.z;
      float b=x-futureEdge,w=clamp(.46*fwidth(b),.001,.062);
      float lip=smoothstep(-w,w,b)*(1.-smoothstep(4.45,4.7,x));
      // 229-4・0、229-1の水端まで同じ目地のまま続ける。
      float ramp=min(z-44.583-.231*x,56.474-.12*x-z);
      float strip=max(ramp,1.276-b);
      lip*=smoothstep(-w,w,strip)*smoothstep(39.21,39.54,z);
      vec2 local=mat2(.9998,-.0195,.0195,.9998)*(P.xz-vec2(-1.593,50.20))/.157;
      local.y+=.5*mod(floor(local.x),2.);
      vec2 gap=abs(fract(local+.5)-.5)*.157;
      vec2 aa=clamp(.079*fwidth(local),vec2(.0006),vec2(.087));
      vec2 joint=(1.-smoothstep(max(vec2(.0),.0019-aa),.0019+aa,gap))*min(vec2(1.),.0019/aa);
      float tone=dot(fract(floor(local)*vec2(.371,.911)),vec2(.084,.147));
      vec3 dark=vec3(.151,.179,.249)*(.731+tone+.39*sampleGrit.r);
      dark+=vec3(.169,.177,.165)*max(joint.x,joint.y);
      vec3 bank=vec3(.271,.288,.327)*(.78+.39*sampleGrit.r);
      vec3 stone=mix(bank,dark,smoothstep(-w,w,ramp));
      float drain=1.-smoothstep(.041-w,.041+w,b);
      stone=mix(stone,vec3(.079,.083,.101),drain);
      base=mix(base,stone,lip);
      futureSmooth=max(futureSmooth,lip);
      courseMix=max(courseMix,lip);
    }
    if(!mapped&&!measuredWest&&P.y<.075&&P.x> -7.14&&P.x<15.824&&P.z>61.08&&P.z<88.8){
      // 228-1・2の水際の外。斜めの水盤の辺と、左折後の東の辺で仕上げを止める。
      float x=P.x,z=P.z;
      // 水盤西南角では斜めの辺から東側へ折れる。南は226-4・227-4に続く斜面の裾。
      float pool=max(.686*(z-65.7-1.06*(x+2.114)),.971*(z-69.47-.244*x));
      float border=x-futureEdge;
      float side=min(border,pool);
      float aa=clamp(.47*fwidth(side),.001,.08);
      float outer=smoothstep(-aa,aa,side)*(1.-max(green,leafCover));
      outer*=1.-smoothstep(15.59,15.824,x); // 6-1/2。次の路面が十分に立ち上がるまで下地の目地を隠す。
      float bank=85.63+.289*(x+6.);
      outer*=1.-smoothstep(bank-.08,bank+.08,z);
      outer*=1.-smoothstep(80.54,81.59,z)*smoothstep(2.82,4.16,x);
      float pebbles=clamp(noise2(road*158.)+.37*noise2(road*284.),-.61,.75);
      vec3 finish=walkFine*(1.+.215*gritDelta.r+.376*pebbles*(1.-smoothstep(.007,.036,length(fwidth(road)))));
      // 228-1・2で見える水際の細い暗灰色。水盤本体は変更しない。
      // 228-1・2。新しい水面の外周まで灰色の縁石。水面の下まで余白をとり、裸のタイルを残さない。
      float rim=min(border,max(1.51+pool,1.35-border));
      float curb=smoothstep(-aa,aa,rim)*(1.-smoothstep(-aa,aa,pool))*(1.-smoothstep(12.78,15.824,x));
      base=mix(base,vec3(.275,.284,.316)*(.78+.39*sampleGrit.r+.132*pebbles),curb);
      float nearBend=bend227*(1.-smoothstep(.23,.93,border));
      finish+=nearBend*vec3(.075*pebbles);
      // 228-1・2の細粒舗装。小割から先の青い反射を少し抑え、隣の区画と同じ境界で渡す。
      float bankTone=(1.-smoothstep(80.1,84.5,z))*smoothstep(-5.1,-2.6,x);
      finish*=mix(vec3(1.),vec3(1.067,1.019,.942),bankTone);
      base=mix(base,finish,outer);
      // 228-2。渡りは水盤に向かう斜めの縁で止まり、開口の前で暗くなる。
      vec2 fromPool=P.xz-vec2(8.65,70.65);
      float u=dot(fromPool,vec2(.97236,.23349)),v=dot(fromPool,vec2(.23349,-.97236));
      float end=min(v+.86,5.71-v);
      float stepEdge=min(u+.075-.21922*v,3.551+.12924*v-u);
      float entry=smoothstep(-aa,aa,min(end,stepEdge));
      vec3 walkStone=walkFine*(1.+.37*gritDelta.r+.11*pebbles);
      base=mix(base,walkStone*(1.-.41*smoothstep(2.14,2.59,v)),entry);
      futureSmooth=max(futureSmooth,max(entry,max(curb,outer)));
      footpath=max(footpath,outer);
      courseMix=max(courseMix,futureSmooth);
    }`}
    // 森北。370-0・370-2のコップ列、362-1へ抜ける舗装。植込みの内側と南の土道は除く。
    if(!measuredWest&&P.y<.075&&P.x> -18.&&P.x<38.&&P.z> -175.&&P.z< -141.){
      float x=P.x;
      float inner=x<4.?min(-149.73-.35*x,-151.4-.96*x):
                  x<13.?-155.24-.94*(x-4.):
                  max(-163.7-.176*(x-13.),-165.58+.284*(x-24.));
      float outer=min(-158.68-.54*x,-160.3-1.1*x);
      float south=min(P.z-outer,5.-x);
      float north=min(min(x-1.55,max(x-3.91,-167.7-P.z)),P.z+172.49-.055*(x-3.));
      float fence=min(min(x+17.95,37.81-x),P.z+173.1);
      float edge=min(inner-P.z,max(south,north));
      float insideWalk=smoothstep(-.52,.37,edge)*smoothstep(.0,3.9,fence);
${paving4?`      vec2 q=road/vec2(.07524,.3);
      q.y+=mod(floor(q.x),4.)*.25;
      // 368-0〜4・362-1/2。給水器から森へ続く敷材。小口は同じ列の目地で止める。
      if(x>18.&&P.z> -166.5&&P.z< -153.){
        vec2 center=road+(.5-fract(q))*vec2(.07524,.3);
        vec2 cell=mat2(.96,.28,-.28,.96)*center;
        float z=cell.y;
        float dz=clamp(z+161.12,-2.6,2.6);
        float west=28.92-.295*dz*dz;
        float side=max(32.25-.88*(z+159.85),32.26+1.65*(z+158.85));
        float strip=min(min(cell.x-west,side-cell.x),min(z+166.25,-157.-z));
        float bank=-154.18-.23*max(.0,cell.x-30.);
        float crossPath=min(bank-z,z+158.82-.26*max(.0,cell.x-32.));
        float wing=min(z+166.23,min(-161.66-z-.28*(cell.x-34.15),cell.x-31.69));
        float turn=max(strip,max(crossPath,wing));
        float extent=smoothstep(.0,2.85,min(x-18.,37.95-x));
        float contact=step(-163.64,z)*step(z,-158.05)*smoothstep(.0,1.23,min(x-24.8,36.8-x));
        float joint=mix(smoothstep(-.31,.36,turn),step(.0,turn),contact);
        insideWalk=max(insideWalk,joint*extent);
        float width=mix(.248,.149,smoothstep(29.1,31.8,x));
        float gravel=contact*(1.-smoothstep(width-.071,width+.103,-turn))*(1.-insideWalk);
        float fleck=texture2D(grain,road*3.78).r;
        vec3 chip=vec3(.478,.457,.481)*(.343+fleck*1.12+sampleGrit.b*.25);
        base=mix(base,chip,gravel*(1.-max(green,footpath)));
      }
      courseMix=insideWalk*(1.-max(max(leafCover,green),footpath));`:`      courseMix=insideWalk*(1.-max(max(leafCover,green),footpath));
      vec2 q=road/vec2(.07524,.3);
      q.y+=mod(floor(q.x),4.)*.25;`}
      vec2 gap=(fract(q+.5)-.5)*vec2(.07524,.3);
      vec2 aa=max(vec2(.0001),.54*fwidth(road));
      vec2 seam=(1.-smoothstep(max(vec2(0.),.0012-aa),.0021+aa,abs(gap)))*min(vec2(1.),.0022/aa);
      float detail=1.-smoothstep(.012,.061,aa.x);
      float tone=1.+(woodSeed(floor(q))-.5)*.213*detail;
      float grit=texture2D(grain,road*1.14).r;
      vec3 cool=walkBlock;
      vec3 block=cool*tone*(.784+.146*sampleGrit.r+.322*grit);
      vec2 bevel=sign(gap)*seam*(1.-seam)*.58*detail*courseMix;
      n=normalize(n-vec3(.96*bevel.x-.28*bevel.y,0.,.28*bevel.x+.96*bevel.y));
      base=mix(base,block*(1.-.49*max(seam.x,seam.y)),courseMix);
    }
    float darkApron=0.;
${paving4&&!film&&!forest?`    if(abs(P.x+15.)<29.&&abs(P.z-147.5)<31.5){
      float edge=max(mirrorSite(P.xz),mirrorCorner);`:`    if(abs(P.x+15.)<29.&&abs(P.z-149.)<30.){
      float edge=mirrorSite(P.xz);`}
      float aa=clamp(fwidth(edge),.001,.14);
      darkApron=smoothstep(-aa,aa,edge);
      float rim=1.-smoothstep(.025,.034+aa,abs(edge+.06));
      vec3 noise=texture2D(grain,road*.847).rgb;
      vec3 fines=texture2D(grain,road*1.923).rgb;
      vec3 basalt=vec3(.178,.181,.192)*(.53+noise.r*.71+fines.b*.33);
      // 柵越しの黒い粒状舗装で見える明るい砕石。目地のない区間のみ。
      float gritFace=${paving4&&!film&&!forest?"":"smoothstep(120.93,121.05,P.z)*"}(1.-smoothstep(126.7,137.53,P.z))*smoothstep(-37.1,-34.6,P.x)*(1.-smoothstep(-26.43,-18.74,P.x));
      float pixelSize=length(fwidth(P.xz));
      float pebbles=noise2(P.xz*151.)+.48*noise2(P.xz*281.);
      float tiny=gritFace*(1.-smoothstep(.006,.026,pixelSize));
      basalt*=mix(vec3(1.),vec3(2.008,1.968,2.049),gritFace)*(1.+tiny*.79*pebbles);
      futureSmooth=max(futureSmooth,darkApron*gritFace);
      float stones=smoothstep(.61,.835,noise.r)*smoothstep(.51,.65,fines.r);
      basalt+=.117*stones;
      float whiteLine=(1.-smoothstep(.067,.098+aa,abs(dot(P.xz-vec2(-23.91,155.65),vec2(.93,.367)))))*smoothstep(151.65,152.11,P.z);
      basalt=mix(basalt,vec3(.62,.63,.586)*(.499+noise.g),whiteLine);
      courseMix*=1.-darkApron;
      base=mix(base,basalt,darkApron);
      // 224-0・1・4。外柵の脚の下は幅約19cmの格子。入口の反対側へは回さない。
      vec2 org=P.xz-vec2(-39.565776,140.81401);
      float run=dot(org,vec2(.528161,-.849144));
      float width=dot(org,vec2(.849144,.528161))+.105;
      float sw=clamp(fwidth(run),.0002,.11),dw=clamp(fwidth(width)*.5,.0005,.093);
      float front=smoothstep(1.62,1.96,run)*(1.-smoothstep(23.21,23.32,run));
      float channel=front*(1.-smoothstep(.096-dw,.096+dw,abs(width)));
      base*=1.-rim*.41*(1.-channel);
      if(channel>0.){
        float grid=abs(fract((run-1.96)/.01345+.5)-.5)*.01345;
        float bars=mix(.393,1.-smoothstep(.00264-sw*.45,.00264+sw*.45,grid),1.-smoothstep(.0035,.012,sw));
        float carrier=abs(fract(width/.051+.5)-.5)*.051;
        float rail=1.-smoothstep(.002-dw,.002+dw,carrier);
        float frame=smoothstep(.0705-dw,.0705+dw,abs(width));
        float pattern=max(frame,max(rail,bars));
        vec3 hole=vec3(.273,.296,.336);
        vec3 silver=vec3(.848,.866,.912)*(.89+.247*fines.r);
        base=mix(base,mix(hole,silver,pattern),channel);
        courseMix=max(courseMix,channel);
        futureSmooth=max(futureSmooth,channel);
      }
    }
    // 調和の広場・トイレ1の前。30-0〜4と31-1の粒状面、06OC95992Aの通路の抜けに沿う。
${forest?"":`    if(!mapped&&!measuredWest&&P.y<.08&&P.x>102.&&P.x<181.&&P.z>90.&&P.z<202.){
      float north=max(101.7+.72*(P.x-116.),129.+1.18*(P.x-152.));
      float south=min(201.,196.-.25*(P.x-128.));
      float opening=max(P.x-127.8,max(129.4+.93*(P.x-116.)-P.z,P.z-167.6+(P.x-128.)));
      float side=min(P.x-102.,181.-P.x);
      float gap=min(min(P.z-north,south-P.z),opening);
      // 調査範囲は近接したときの粒の解像度にだけ使う。
      chowa=smoothstep(-.3,2.1,gap)*smoothstep(.0,9.,side)*(1.-green);
      float pixel=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*129.3)+.52*noise2(P.xz*269.7);
      float grainAmount=1.-smoothstep(.006,.027,pixel);
      vec3 mineral=walkFine*(1.+.082*gritDelta.b+.39*grit*grainAmount);
      base=mix(base,mineral,chowa);
    }
    // 35-0〜4、45-2/3。みずべの舗装は調和の広場から連続。06OC95983E・06OC95993A、スタジオ前の切替で止める。
    if(!mapped&&!measuredWest&&P.y<.08&&P.x>89.&&P.x<141.&&P.z>176.&&P.z<218.){
      float edge=min(min(P.x-89.,141.-P.x),min(P.z-176.,218.-P.z));
      float north=P.z-194.28+.259*(P.x-96.);
      float arc=length(P.xz-vec2(109.11,218.41))-10.27;
      float stepWest=209.08-.675*(P.x-107.11);
      float stepEast=max(207.96+.94*(P.x-115.77),208.25-.069*(P.x-111.));
      float studio=mix(max(stepWest,209.08+.226*(P.x-107.11)),stepEast,smoothstep(108.17,111.38,P.x));
      float outside=mix(studio-P.z,arc,smoothstep(7.,10.,abs(P.x-109.11)));
      float apron=smoothstep(.0,6.1,edge)*smoothstep(-2.75,.24,north)*smoothstep(-.08,.24,outside)*(1.-green);
      float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*129.3)+.52*noise2(P.xz*269.7);
      vec3 stoneInk=walkFine*(1.+.082*gritDelta.b+.536*grit*(1.-smoothstep(.006,.027,pix)));
      // 帯南側の黒線は35-4と35-0の実測5本だけ。溝の構造・深さは未同定。
      vec2 line=mat2(-.963,-.270,.270,-.963)*(P.xz-vec2(112.961,200.283));
      float u=line.x;
      float mid=u<1.44?.494:(u<3.33?2.423:(u<5.27?4.352:(u<7.07?6.216:8.015)));
      float halfSpan=u<3.33?.491:(u<5.27?.459:(u<7.07?.447:.412));
      float aa=clamp(.5*fwidth(line.y),.001,.12);
      float ink=(1.-smoothstep(max(.0,.0107-aa),.0107+aa,abs(line.y)))*min(1.,.0107/aa);
      ink*=1.-smoothstep(halfSpan-.003,halfSpan+.006+min(.02,aa),abs(u-mid));
      base=mix(base,stoneInk*(1.-.82*ink),apron);
      chowa=max(chowa,apron);
    }
    // 西ゲート北西。265-2/3・266-1の北列と269-0/1/2の南列。植樹帯を挟み敷材が続く範囲。
    if(!mapped&&!measuredWest&&P.x> -716.&&P.x< -640.&&P.z> -606.&&P.z< -516.&&P.y<.22){
      vec2 uv=mat2(.833146,-.553053,.553053,.833146)*(P.xz-vec2(-678.55,-562.64));
      vec2 gap=uv.y<0.?min(uv-vec2(-4.9,-30.7),vec2(11.1,-12.5)-uv):
                        min(uv-vec2(-12.2,13.9),vec2(15.4,32.2)-uv);
      float end=min(gap.x,gap.y);
      // 南北の植込みの外端。点群色で舗装と区別できる所を除く。
      float bed=min(length((uv-vec2(2.72,-6.35))/vec2(3.05,6.55)),
                    length((uv-vec2(3.73,7.62))/vec2(3.59,8.13)));
      bed=min(bed,length((uv-vec2(1.78,-32.96))/vec2(2.76,4.53)));
      kaze=smoothstep(-1.95,1.95,end)*smoothstep(.91,1.15,bed)*(1.-green);
      float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*143.7)+.37*noise2(P.xz*65.9);
      vec3 ash=walkFine*(1.+.136*gritDelta.r+.239*grit*(1.-smoothstep(.008,.029,pix)));
      base=mix(base,ash,kaze);
    }`}
    float roadEntry=0.;
    if(P.x>423.&&P.z<31.)base=wavePaving(P,base,true,roadEntry);
    // 西のD列手前。乗降場の床が始まる線まで、広場の斜辺を切らない。
    if(P.z< -128.&&(P.x< -421.||P.x< -404.&&P.z> -321.&&P.z< -282.&&gateUV(P.xz,false).y<=121.64))base=wavePaving(P,base,false,roadEntry);
    float gateSlot=0.,gateRows=0.;
    // 東案内所。113-0〜3・123-0〜4の円周側は細粒。門側は106-2/4の短冊。
    // X298 でテラスを切らず、奥の曲線と斜めの通路に届く範囲も判定する。
${forest?"":`    if(!mapped&&abs(P.y)<.08&&P.x<624.&&P.z> -245.&&P.z< -46.&&
       (P.x>298.||P.x>285.8&&P.z> -194.&&P.z< -168.)){
      vec2 q=mat2(.96,-.28,.28,.96)*(P.xz-vec2(500.,-85.6));
      float x=q.x,y=q.y;
      float arc=x< -26.99?-1.89-.498*(x+26.99):
         x< -24.61?-3.36-.618*(x+24.61):
         x< -22.18?-4.67-.539*(x+22.18):
         x< -19.67?-8.49-1.522*(x+19.67):
         x< -18.46?-12.785-3.55*(x+18.46):
         x<19.24?mix(-12.785,-10.84,(x+18.46)/37.70):-10.84+.527*(x-19.24);
      float nearEdge=clamp(.72*fwidth(y-arc),.002,.15);
      float rock=smoothstep(-nearEdge,nearEdge,y-arc);
      float extent=min(min(x+44.8,46.4-x),min(y+36.8,30.2-y));
      float south=30.2-.005*x*x;
      vec2 gate=gateUV(P.xz,true)*vec2(1.,-1.);
      float entry=min(min(gate.x-14.,59.4-gate.x),min(gate.y-17.,62.-gate.y));
      rock*=1.-smoothstep(26.,32.,x);
      float apron=max(smoothstep(.0,3.4,entry),smoothstep(.0,4.8,extent)*smoothstep(.0,3.12,south-y))*(1.-green);
      // 東口106〜109。黒線の前後に75×300の同じ列が通る。既存の案内所に座標系をそろえる。
      float edgeDist=gate.y-(38.706+.001*gate.x);
      // 108-3/4。上屋端の細粒面から案内所の既存列まで同じ格子を通す。
      // 108-4・109-4。−56.14の誘導の先も−68まで暗線を測定。東通路側は既存割付に接続。
      float back=max(-32.-y,51.-gate.y);
      float observed=min(min(gate.x+68.,51.-gate.x),min(gate.y-14.51,back));
      float rowAA=clamp(.52*fwidth(observed),.0005,.15);
      float field=smoothstep(-rowAA,rowAA,observed)*(1.-green);
      apron=max(apron,field);
      gateRows=apron*(1.-rock)*step(.0,51.-gate.x);
      float pix=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
      float grit=noise2(P.xz*143.)*(1.-smoothstep(.006,.03,pix));
      vec3 grainMat=walkFine*(1.+.105*gritDelta.b+.26*grit);
      // 118-2・120-1/2/3。北の短冊は案内所の小割と同じ向き。植込みから離れる2か所で折れる。
      float branch=0.;
      float gritEdge=0.;
      float stonePitch=sqrt(max(.000001,length(dFdx(P.xz))*length(dFdy(P.xz))));
      if(x< -22.18&&P.z> -124.&&P.z< -55.){
        float eastX=P.x,eastZ=P.z;
        float leftWall=eastX-(455.33+.092*(eastZ+80.));
        float start=x< -36.18?3.156-.94*(x+36.18):
            x< -34.26?1.471-.8776*(x+34.26):
            x< -30.82?.415-.307*(x+30.82):
            x< -26.68?-1.792-.533*(x+26.68):
            x< -24.046?-3.503-.6496*(x+24.046):-4.67-.6254*(x+22.18);
        float north=min(y-start,leftWall);
        float terminus=-71.27+.436*(eastX-465.33)-eastZ;
        float contact=min(north,terminus);
        float taperAA=clamp(.52*fwidth(contact),.0008,.14);
        float isFine=smoothstep(-taperAA,taperAA,contact);
        // 北端から118の折れの外まで、既存の同じ75.3mmの列を延ばす。
        float scope=min(min(y+32.,26.4-y),min(eastX-448.2,-22.18-x));
        float aEdge=clamp(.52*fwidth(scope),.0008,.14);
        branch=smoothstep(-aEdge,aEdge,scope);
        rock=mix(rock,isFine,branch);
        apron=max(apron,branch*(1.-green));
        vec3 pathBase=walkFine*(1.+.098*gritDelta.g+.417*grit);
        // 118-2・120-3。日陰は既存の照明に任せ、灰色の通路と小割は同じ光源で比較。
        grainMat=mix(grainMat,pathBase,branch);
        // 119-4・119-0。縦型脇の白い小石の外周は双方から読める折れを優先。
        if(eastX>455.&&eastX<474.&&eastZ> -88.&&eastZ< -72.){
          float distEast=100.;
          if(eastX>467.&&eastZ< -74.67&&eastZ> -79.56){
            float face=eastZ< -78.59?467.99-1.777*(eastZ+78.59):
               eastZ< -77.20?467.45-.38849*(eastZ+77.20):
               eastZ< -76.22?467.945+.5051*(eastZ+76.22):
               eastZ< -75.45?467.74-.26623*(eastZ+75.45):467.74+.856*(eastZ+75.45);
            float top=eastX<469.11?-79.22:-79.22+.127*(eastX-469.11);
            top=max(top,-78.81+.789*(eastX-471.89));
            distEast=max(face-eastX,top-eastZ);
            distEast=max(distEast,max(eastX-472.83,eastZ+74.84));
          }
          // 西北の角。119-1/2の2方向。腰掛下で白い粒が途切れる区間は延長しない。
          if(eastX>455.29&&eastX<460.02&&eastZ< -79.87){
            float end=eastX<457.80?-80.23+.198*(eastX-457.80):
              eastX<459.4?-80.23-.18*(eastX-457.8):-80.518-.765*(eastX-459.4);
            distEast=max(eastZ-end,max(455.32-eastX,eastX-459.92));
          }
          // 西南の外縁。119-1・118-2。手前の脚は別形状。
          if(eastX>455.24&&eastX<462.68&&eastZ> -78.45){
            float tip=eastX<460.29?-78.15-.24*(eastX-460.29):
                eastX<461.72?-78.15+1.049*(eastX-460.29):-76.65+.347*(eastX-461.72);
            distEast=max(tip-eastZ,max(455.53-eastX,eastX-462.61));
          }
          float sandAA=clamp(.50*fwidth(distEast),.0009,.068);
          // 石の外周だけを指定。内側は現行の土の立ち上がりで隠す。地表は1面のまま。
          float jitter=.017*(woodSeed(floor(P.xz*37.))-.5)*(1.-smoothstep(.006,.028,pix));
          gritEdge=smoothstep(-sandAA,sandAA,jitter-distEast)*(1.-smoothstep(.82-sandAA,.82+sandAA,-distEast))*isFine;
          if(gritEdge>0.){
            // 砕石の間に残る暗い隙間。粒の粗さは画素幅で抑える。
            vec2 pebble=(P.xz-vec2(468.,-79.))*mat2(.828,.561,-.561,.828)/vec2(.031,.028);
            float closest=9.,nextOne=9.,seed=.5,relief=0.;
            float fineStone=1.-smoothstep(.006,.031,stonePitch);
            if(fineStone>0.){
              for(int j=0;j<2;j++)for(int k=0;k<2;k++){
                vec2 delta=vec2(float(j),float(k));
                vec2 key=floor(pebble)+delta;
                vec2 jittered=fract(pebble)-delta-.638*(vec2(woodSeed(key),woodSeed(key+17.))-.5);
                float dd=dot(jittered,jittered);
                if(dd<closest){
                  nextOne=closest;closest=dd;seed=woodSeed(key+29.);
                  relief=.19*jittered.x-.13*jittered.y;
                }else nextOne=min(nextOne,dd);
              }
            }
            float crack=1.-smoothstep(.016,.164,nextOne-closest);
            float shade=1.+fineStone*(.737*(seed-.5)+relief+.062-.49*crack);
            grainMat=mix(grainMat,vec3(.394,.423,.566)*shade*(.89+.236*sampleGrit.r),gritEdge);
          }
        }
      }
      // 113-0・113-2、123-2・123-4で見通せる断続線のみ。絵を横切らせない。
      float along=x<0.?y+6.94:y>0.?y-1.51:y+4.895;
      float side=x<0.?x+19.92+.009*y:x-19.21+.039*y;
      float lit=x<0.?max(min(y+14.04,-6.48-y),min(y+1.152,-.113-y)):max(min(y+14.04,-4.36-y),min(y-1.04,4.13-y));
      float dash=x<0.&&y> -2.?.0:abs(mod(along+1.06,2.12)-1.06);
      float aa=clamp(.5*fwidth(side),.001,.14);
      float ink=(1.-smoothstep(max(.0,.017-aa),.017+aa,abs(side)))*min(1.,.017/aa);
      ink*=smoothstep(-.023,.023,min(lit,.511-dash));
      // 144-2〜4、117-0〜4、116-3/4、118-1。案内所の同じ列を像の前まで通す。
      // 従来の像の範囲と誘導線40・75・76の内側。線の外の材料境は未特定。
      float monument=min(min(P.x-389.,433.-P.x),min(P.z+134.,-79.-P.z));
      float north=P.z+117.788+.037875*(P.x-348.31);
      float linkSouth=min(-74.731-.158904*(P.x-383.176),-81.95-.173973*(P.x-428.606))-P.z;
      float between=min(min(P.x-409.8,449.-P.x),min(north,linkSouth));
      float edgeAA=clamp(.5*fwidth(between),.0006,.07);
      float link=max(smoothstep(.0,4.14,monument),smoothstep(-edgeAA,edgeAA,between))*(1.-green);
      // 東044・045、162・163。反射色の主周期74〜76mm、法線16〜17°。東口と割付を共用する。
      // 原点をスギ外壁端に戻し、灰色の待機列の2辺と地模様の切替を1本の線で接続。
      float cedarLane=0.,cedarSlot=0.;
      vec2 cedarPixel=fwidth(P.xz);
      if(P.x>372.&&P.x<454.&&P.z> -92.&&P.z< -48.){
        vec2 uz=mat2(-.989506,-.144492,.144492,-.989506)*(P.xz-vec2(434.418,-59.655));
        float feather=clamp(max(cedarPixel.x,cedarPixel.y)*.43,.001,.124);
        float openSide=max(uz.y-9.985,-4.-uz.x);
        float bounds=min(min(uz.x+18.,57.88-uz.x),min(uz.y+2.97,26.-uz.y));
        cedarLane=smoothstep(-feather,feather,openSide)*smoothstep(.0,2.52,bounds);
        cedarLane*=1.-smoothstep(.015,.18,max(leafCover,green));
        // 138-4。測量の暗線は約2mごとに途切れる。位置と切れ目を元に、画素幅で面積を平均。
        float gap=abs(uz.y-18.012+.01618*uz.x);
        float alongSlot=abs(mod(uz.x+.78,2.)-1.);
        cedarSlot=cedarLane*(1.-smoothstep(.469-feather,.469+feather,alongSlot));
        cedarSlot*=(1.-smoothstep(.021-feather,.021+feather,gap))*min(1.,.021/feather);
        link=max(link,cedarLane);
      }
      // 145-1〜148-4。東口の長目地を同じ原点で通す。146-3/4のベンチ脇は細粒へ切り替える。
      vec2 hallDelta=P.xz-vec2(433.9426,-141.5494);
      vec2 hall=mat2(.95843,.28534,.28534,-.95843)*hallDelta;
      float rim=length(P.xz)-338.5;
      float eX=P.x;
      float eZ=P.z;
      float borderZ=eX<368.87?-139.29+.1291*(eX-368.87):-139.29-.0704*(eX-368.87);
      float seam=eX<354.?min(-134.39,-141.21-.436*(eX-354.)):
        eX<380.65?borderZ:eX<388.?-140.12+1.27*(eX-380.65):-130.79+.146*(eX-388.);
      float galleryEdge=eX<367.?-168.32+.184*(eX-358.):eX<384.?-165.22+.478*(eX-367.):
        eX<405.?-157.1+.025*(eX-384.):-156.575+.206*(eX-405.);
      float apronWest=min(min(rim,eZ-galleryEdge),min(442.-eX,seam-eZ));
      // 147・148の植え込みと丁字を経て、既存の像と東案内に接続。
      float apronEast=min(min(eX-387.99,468.28-.301*(eZ+142.)-eX),
                          min(eZ+152.78-.123*(eX-431.),-119.65-.037875*(eX-398.)-eZ));
      // 158-0/3、159-1/3。列柵側は誘導の芯から約86cmで小割が終わる。
      float canteen=min(min(hall.y-28.65,55.93-hall.y),min(hall.x+6.52,.86-hall.x));
      float lane=min(min(hall.y-6.74,30.15-hall.y),min(hall.x+6.25,4.28-hall.x));
      float joinRows=max(max(apronWest,apronEast),max(lane,canteen));
      float rowWidth=clamp(.5*fwidth(joinRows),.0006,.14);
      float entryRows=smoothstep(-rowWidth,rowWidth,joinRows)*(1.-green);
      // 自販機の奥は小割ではない。上屋の影と人・柵・植え込みを舗装の色に含めない。
      float streetEdge=min(min(hall.y-28.65,98.2-hall.y),min(hall.x+6.52,8.3-hall.x));
      float southPart=min(min(eX-353.9,388.-eX),min(eZ-seam,-125.4-eZ));
      float mineral=max(streetEdge,southPart);
      float fineWidth=clamp(.5*fwidth(mineral),.0006,.14);
      float rowFine=smoothstep(-fineWidth,fineWidth,mineral)*(1.-green);
      apron=max(apron,rowFine);
      rock=max(rock,rowFine);
      link=max(link,entryRows);
      // 148-4・115-0/1/2・110-3。木の囲いの下から案内の縁で、長手目地と細粒が接する。
      float lipEast=eX<446.70?-139.395+.784*(eX-446.70):
        eX<453.62?-137.23+.313*(eX-453.62):
        eX<458.85?-137.23-.184*(eX-453.62):
        eX<463.96?-138.19232-.372*(eX-458.85):
        -140.09324-.559*(eX-463.96);
      float northCut=lipEast-eZ;
      float acrossGate=gate.x+67.995;
      float westRun=min(eX-461.,-121.-eZ);
      float toBoard=min(westRun,min(gate.y-38.70,acrossGate+3.4));
      float roadHalf=min(westRun,min(eZ-lipEast,gate.y-38.7));
      float borderEast=clamp(.5*fwidth(northCut),.0006,.14);
      float hoodEast=clamp(.5*fwidth(roadHalf),.0006,.14);
      link=max(link,smoothstep(-hoodEast,hoodEast,roadHalf)*(1.-green));
      float behind=min(northCut,max(apronEast,toBoard));
      float alongGrain=smoothstep(-borderEast,borderEast,behind)*(1.-green);
      link*=1.-alongGrain;
      apron=max(apron,alongGrain);
      rock=max(rock,alongGrain);
      // 110-0、110-4の円の両側。短冊が斜めに切れ、110-1の白い柱の外で直線に戻る。
      float boardLip=gate.y<59.002?-49.373+.228*(59.002-gate.y):
        gate.y<65.94?-49.373+.379*(gate.y-59.002):
        gate.y<70.21?-46.7435-.033*(gate.y-65.94):-46.8844;
      float boardZone=min(min(gate.x-boardLip,-39.30-gate.x),min(gate.y-53.38,74.29-gate.y));
      float edgeBoard=clamp(.5*fwidth(boardZone),.0006,.14);
      float northFine=smoothstep(-edgeBoard,edgeBoard,boardZone)*(1.-green);
      apron=max(apron,northFine);
      link*=1.-northFine;
      rock=max(rock,northFine);
      // XD HALL の列。中央はHDfB-tkHlHw 35・39秒、折れは3秒と壁角、反対側は会期前の内覧と点群。
      float drawnLip=0.,slotXD=0.,jointXD=0.;
      if(eX<344.&&eZ< -150.){
        vec2 strip=mat2(.28497956,.95853359,-.95853359,.28497956)*(P.xz-vec2(304.537257,-173.419919));
        float s=strip.x,t=strip.y;
        float roll=t+.9738-.000925*s;
        // 南西端の張り出し、中央の白い舗装、正面までの回り込み。
        float side=min(s+.42,2.72-t);
        float wide=min(s-42.83,11.93-t);
        float apronEdge=max(min(min(side,76.43-s),t+1.875),
                            min(min(wide,76.43-s),t+1.875));
        float toe=t+1.875+.185*step(21.29,s);
        // リボーンテラス。通路側は既存の見切りに合流。車の斜壁と反対側の色境、奥は外縁測点の折れと弧。
        float wallEnd=(22.842+.76675*t-s)*.7936;
        float openEdge=max(s+.13,(s-1.69987-.78878*t)*.7852);
        float back=14.87417+1.02425*s+.16973*max(.0,s);
        if(s>2.9){
          float across=min(s,8.84)-5.85535;
          back=15.94921+sqrt(14.43916-across*across);
        }
        float market=min(min(openEdge,wallEnd),min(-roll,t+back));
        float wing=max(market,min(min(66.7-s,s+.13),min(-roll,toe)));
        float stop=roll;
        float regular=min(apronEdge,max(stop,s-66.7));
        float turning=min(min(76.43-s,s-66.7),min(t+4.14,11.93-t));
        float patchXD=max(regular,turning);
        // 壁手前の左右で素材を切り替える。300mmの帯の両側は各75mmの灰。
        // 57秒の水盤側の弧は保持。43～46秒に見える細粒の端を、40・41秒の直線につなぐ。
        float startPool=min(s-8.40438,0.);
        float endPool=max(26.185643-s,0.);
        float bend=s<21.31396?.37605683*max(s-18.26994,0.):
          2.39136-.043*max(31.438645-s,0.)-.034182906*endPool*endPool;
        float turnLine=9.73829-sqrt(max(.01,88.5415131-startPool*startPool))+bend;
        float over=min(min(s+.42,42.83-s),min(t-turnLine,6.45-t));
        float reach=clamp(.52*fwidth(patchXD),.00065,.12);
        float border=clamp(.52*fwidth(wing),.00065,.12);
        float outer=clamp(.52*fwidth(over),.00065,.12);
        float band=smoothstep(-reach,reach,patchXD)*(1.-green);
        float brown=smoothstep(-border,border,wing)*(1.-green);
        float fine=smoothstep(-outer,outer,over)*(1.-green);
        if(P.x<=298.){apron=0.;link=0.;rock=0.;}
        apron=max(apron,max(band,max(brown,fine)));
        // 通りの白い膜と壁に面する足元のみ。光の減衰は素材と独立。
        float corridor=smoothstep(.2,7.,s)*(1.-smoothstep(34.5,42.8,s));
${paving4&&!film?"        marketSky=corridor*(1.-smoothstep(4.1,6.7,abs(t-.29)))*(1.-green);":""}
        link=mix(max(link,band),0.,max(brown,fine));
        rock=max(rock,max(brown,fine));
        // 壁側の赤茶の粒と金属蓋。濃い部分は見切りと縦の口だけ、陰影は既存の光源から。
        vec3 fill=vec3(.453,.294,.222)*(1.+.21*gritDelta.r+.58*grit);
        // 同じ露出の隣り合う小割と白い粒状面。日陰の境を除いた5窓の比は1.13〜1.20。
        // HDfB-tkHlHw 44.845〜47.180。角の手前に粗い茶、仕切りから先は平滑な茶。
        float smoothEnd=22.21145-s+.85659*max(t+1.,-1.33);
        float afMarket=clamp(.5*fwidth(smoothEnd),.0005,.10);
        float smoothFloor=smoothstep(-afMarket,afMarket,smoothEnd);
        // 同じ明るさにある粗い部分と平滑部の色を分け、目地と粒の見え方を保つ。
        fill*=1.+vec3(-.084,.33,1.045)*corridor;
        fill=mix(fill,vec3(.402,.388,.456)*(1.+.045*gritDelta.r+.094*grit),smoothFloor);
        grainMat=mix(grainMat*(1.+.14*fine),fill,brown);
        float aa=clamp(.50*fwidth(roll),.0005,.10);
        float alongXD=min(s-.18,66.54-s);
        float af=clamp(.50*fwidth(s),.0005,.10);
        // 散策39・57秒。継ぎ目の見える区間を測った。白い舗装の内側だけに限定。
        float at=clamp(.50*fwidth(t),.0005,.10);
        float offset,limit;
        if(s>6.9&&s<8.3&&t>.2&&t<2.6||s>31.&&s<32.&&t>2.6&&t<4.6){
          if(s>31.){
            offset=s-(31.477844+.081474*(t-2.72));
            limit=min(t-2.72,4.452-t);
          }else if(t>1.2){
            offset=s-(7.644917-.009282*(t-1.19667));
            limit=min(t-1.60725,2.34405-t);
          }else{
            offset=s-(7.557095-.089554*(t-1.19667));
            limit=min(t-.38596,.72610-t);
          }
          // 近景の判読幅は39秒の約9mm。57秒も線の明暗を積分した値は同程度。
          float cover=max(0.,min(offset+af,.0044)-max(offset-af,-.0044))/(2.*af);
          grainMat*=1.-.445*cover*smoothstep(-at,at,limit)*fine;
        }
${paving4&&!film?`        // 木館側の目地。46.046、44.845、41.275秒の各交点から木館まで。細粒の内側で止める。
        if(s>22.2&&s<28.5&&t>1.6&&t<5.1){
          vec3 d=s-(vec3(22.4101,25.3186,28.2685)+vec3(-.0007,.0141,.0166)*(t-3.25)
            -vec3(0.,.025*max(t-3.7,0.),.024*max(3.1-t,0.)));
          vec3 cut=max(vec3(0.),min(d+af,.0044)-max(d-af,-.0044))/(2.*af);
          vec3 ends=smoothstep(vec3(-at),vec3(at),vec3(4.53,4.96,4.51)-t);
          grainMat*=1.-dot(cut*ends,vec3(.30,.465,.49))*fine;
        }else if(s>16.1&&s<20.1&&t>.15&&t<5.3){
          // 47.180～50.017秒。木館の角へ向かう線と水盤側に残る斜めの横目地。
          float b=t-2.;
          vec2 d=s-(vec2(19.617248,16.709165)+b*(vec2(.062488,.150797)-b*vec2(.003835,.004493)));
          vec2 cut=max(vec2(0.),min(d+af,.0044)-max(d-af,-.0044))/(2.*af);
          vec2 ends=smoothstep(vec2(-at),vec2(at),vec2(4.702,5.13)-t);
          grainMat*=1.-dot(cut*ends,vec2(.392,.425))*fine;
        }else if(s>10.6&&s<14.2&&t>.25&&t<4.9){
          // 53.120～55.989秒。白い枠と水盤の間を横切る線。もう一方は誘導の縁から水際へ。
          bool fromFrame=s>12.;
          float r=s-(fromFrame?13.96805+.00871*(t-2.):10.81399+.00990*(t-2.)-.049*max(t-2.34,0.));
          float edge=fromFrame?min(t-1.282,4.77-t):3.019-t;
          float strip=max(0.,min(r+af,.0044)-max(r-af,-.0044))/(2.*af);
          grainMat*=1.-.346*strip*smoothstep(-at,at,edge)*fine;
        }else if(s>4.35&&s<4.76&&t>1.02&&t<3.1){
          // 58.225・59.459秒、曲線から水際へ伸びる一本。
          float d=s-(4.552+.008*(t-2.));
          float cut=max(0.,min(d+af,.0044)-max(d-af,-.0044))/(2.*af);
          grainMat*=1.-.36*cut*smoothstep(-at,at,2.963-t)*fine;
        }
`:""}        float litXD=smoothstep(-af,af,alongXD)*(1.-green);
        float distXD=abs(roll-.334);
        float seamXD=abs(mod(s-.457+.30,.60)-.30);
        slotXD=(1.-smoothstep(.010-aa,.010+aa,distXD))*min(1.,.010/aa)*litXD;
        drawnLip=(1.-smoothstep(.023-aa,.023+aa,distXD))*min(1.,.023/aa)*litXD;
        float trimXD=(1.-smoothstep(.004-aa,.004+aa,abs(roll)))*min(1.,.004/aa);
        float barXD=(1.-smoothstep(.004-af,.004+af,seamXD))*min(1.,.004/af);
        jointXD=max(trimXD,barXD*smoothstep(-aa,aa,min(roll,.334-roll)))*litXD;
        if(s> -1.25&&t<12.4)q=strip.yx*vec2(1.,-1.);
      }
      apron=max(apron,link);
      rock*=1.-link;
      // 細粒の表面が至近距離で小割の上まで出ないよう、案内所側と像の反射を共用。
      gateRows=max(gateRows,max(link,branch*(1.-rock)*(1.-green)));
      vec2 span=vec2(.0753,.30);
      vec2 cell=q/span;
      cell.y+=mod(floor(cell.x),4.)*.25;
      vec2 distToJoint=(fract(cell+.5)-.5)*span;
      vec2 spread=max(fwidth(q)*.52,vec2(.0001));
      // 目地の厚さは従来の1.5〜2.4mmの半幅の平均。1画素内の全ての目地を短辺と長辺それぞれで積分。
      vec2 c0=(distToJoint-spread+.00195)/span,c1=(distToJoint+spread+.00195)/span;
      vec2 line=clamp(((floor(c1)-floor(c0))*.0039+
         min(fract(c1)*span,vec2(.0039))-min(fract(c0)*span,vec2(.0039)))/(2.*spread),.0,1.);
      float mortar=line.x+line.y-line.x*line.y;
      const float mortarMean=1.-(1.-.0039/.0753)*(1.-.0039/.30);
      float varFade=1.-smoothstep(.018,.079,spread.x);
      float varStone=(woodSeed(floor(cell))-.5)*.225*varFade;
      vec3 block=walkBlock*(1.+varStone+.156*gritDelta.g)*((1.-.295*mortar)/(1.-.295*mortarMean));
      // 106-0/2・108-4。溝両側の粒は細かく、東の長目地が揃う。
      float slotAA=clamp(.5*fwidth(edgeDist),.00065,.14);
      vec3 eastTone=walkBlock;
      block=mix(block,eastTone*(1.+1.02*varStone+.114*gritDelta.g+.106*grit)*((1.-.373*mortar)/(1.-.373*mortarMean)),gateRows);
      // 137-2付近は淡い地色の中に濃い短冊が交じる。奥の目地には元の面積平均を適用。
      block*=(1.+.59*cedarLane*varStone)*(1.-.68*cedarSlot);
      base=mix(base,mix(block,grainMat,rock)*(1.-.86*ink),apron);
      base=mix(base,vec3(.39,.404,.431),drawnLip);
      base=mix(base,vec3(.153,.162,.189),max(slotXD,jointXD));
      chowa=max(chowa,apron);
      // 148-2・158-3。NTT前は屋台の通路より短辺が広い約300角。軸と位相は二方向の明暗境から。
      if(P.x>375.&&P.x<440.&&P.z> -201.&&P.z< -139.){
        vec2 xy=mat2(3.1802608,-.9509724,.9489229,3.1893234)*(P.xz-vec2(407.,-166.))+vec2(96.09061,156.35891);
        vec2 aaCourt=clamp(fwidth(xy)*.51,vec2(.0004),vec2(.5));
        vec2 posCourt=fract(xy)-.5;
        vec2 deltaCourt=.5-abs(posCourt);
        vec2 grout=(1.-smoothstep(max(vec2(.0),.006-aaCourt),.009+aaCourt,deltaCourt))*min(vec2(1.),.008/aaCourt);
        float joint=max(grout.x,grout.y);
        vec2 ratio=deltaCourt/aaCourt;
        vec2 axis=ratio.x<ratio.y?vec2(sign(posCourt.x),0.):vec2(0.,sign(posCourt.y));
        float side=1.-smoothstep(-1.,1.,min(ratio.x,ratio.y));
        ivec2 where=ivec2(floor(xy));
        int mark=eastCourt(where);
        int other=side>0.?eastCourt(where+ivec2(axis)):mark;
        if(mark+other!=0){
          float stoneFlag=mix(mark==0?.0:1.,other==0?.0:1.,side);
          float lawnPart=mix(mark==3?1.:.0,other==3?1.:.0,side);
          float shine=mix(mark==2?1.:.0,other==2?1.:.0,side);
          vec3 slab=eastTone*(.908+.275*shine+.144*gritDelta.g+.11*grit)*(1.-.25*joint);
          base=base*(1.-stoneFlag)+slab*(stoneFlag-lawnPart)+lawn*lawnPart;
          green=mix(green,.0,stoneFlag)+lawnPart;
          gateRows=max(gateRows,stoneFlag);
          chowa=max(chowa,stoneFlag);
        }
      }
      // 06OC96802A・03Aの横断、106-0/2、107-4、108-4、109-1。金属の細い縁と平行な暗部。
      float widthAA=slotAA;
      float alongAA=clamp(.5*fwidth(gate.x),.00065,.060);
      float crossDist=abs(edgeDist);
      gateSlot=(1.-smoothstep(.032-widthAA,.032+widthAA,crossDist))*min(1.,.032/widthAA)*field;
      if(gateSlot>0.){
        float shade;
        if(gate.x>= -10.437&&gate.x<= -2.416){
          // 東口内側。5月23日 131.76～135.22秒。外幅は既存の64mm。暗部と並行する3列を分離。
          float detail=1.-smoothstep(.0032,.009,widthAA);
          float edgeInset=.0011*detail;
          float face=1.-smoothstep(.0275-widthAA,.0295+widthAA,crossDist+edgeInset);
          float sideBar=min(crossDist,abs(crossDist-.0144));
          float opening=1.-smoothstep(max(.0,.0027-widthAA),.0027+widthAA,sideBar);
          float phase=abs(fract(gate.x/.084+.5)-.5)*.084;
          float rib=smoothstep(max(.0,.010-alongAA),.010+alongAA,phase);
          float hole=opening*min(1.,.0027/widthAA)*rib;
          float core=mix(.22*face,hole,detail);
          shade=mix(.515,.224,face)-.169*core;
        }else{
          float sideBar=abs(crossDist-.011);
          float core=(1.-smoothstep(.007-widthAA,.007+widthAA,sideBar))*min(1.,.007/widthAA);
          float face=1.-smoothstep(.0275-widthAA,.0295+widthAA,crossDist);
          shade=mix(.457,.256,face)-.148*core;
        }
        float reflectEast=smoothstep(.29,.91,dot(-view.xz,vec2(.77591,.63085)));
        shade+=.182*reflectEast*(1.-after);
        vec3 rim=vec3(.342,.351,.386)*(.884+.243*sampleGrit.r);
        vec3 finish=rim*(shade/.342);
        base=mix(base,finish,gateSlot);
        float bevel=sign(edgeDist)*.22*gateSlot*(1.-gateSlot)*(1.-smoothstep(.001,.012,widthAA));
        n=normalize(n+vec3(.63085,0.,-.77591)*bevel);
      }
    }
    // 静けさの森東側とアリーナ南。250329_054・183、01-02。長目地の法線は約17.5度、33.5度。
    if(!mapped&&abs(P.y)<.08){
      bool music=P.x< -660.&&P.x> -704.&&P.z> -371.&&P.z< -309.;
      bool leaves=P.x>123.&&P.x<184.&&P.z> -111.&&P.z< -68.;
      bool blue=P.x> -142.&&P.x< -98.&&P.z> -136.&&P.z< -100.;
      bool rock=P.x> -255.&&P.x< -206.&&P.z>71.&&P.z<120.;
      // 公式928〜943。店舗、樹間、PASONA前、球体前は像の前と連続する長手約122度の小割。
      bool westStatue=!measuredWest&&P.x> -558.&&P.x< -265.&&P.z> -246.&&P.z< -132.&&r>338.;
      bool statue=westStatue;
      if(music||leaves||blue||rock||statue){
        vec2 delta=P.xz-(westStatue?vec2(-352.,-165.):music?vec2(-684.23,-340.44):leaves?vec2(151.55,-93.8):blue?vec2(-117.5,-123.56):vec2(-227.,96.));
        float x=delta.x,z=delta.y;
        float weight=0.;
        if(statue){
          // 北辺は店舗の折れ、芝の弧、木床の順。南辺は業務路、館の張出しと縞の手前で切る。
          float h=P.x+400.;
          float north=h< -97.?-221.+.61*(h+97.):h< -92.?-221.-1.35*(h+97.):
                      h< -74.?-227.75+.61*(h+92.):h< -57.?-216.77+.09*(h+74.):
${street&&!film?`                      // 東棟2の前は左の塀、正面の壁、右の塀まで同じ細粒面。963-2・3、964-2・3。
                      h< -42.65?-215.19-1.496*(h+56.7):h< -11.?-236.21+.667*(h+42.65):h<1.47?-215.06+.548*(h+11.):`:`                      h< -52.?-215.24-1.17*(h+57.):h< -26.?-221.09:h<1.?-221.09+.617*(h+26.):`}
                      h<7.?-204.431+.449*(h-1.):h<24.?-201.737+.067*(h-7.):
                      h<29.?-200.598-.201*(h-24.):h<37.45?-201.603-1.305*(h-29.):h<88.3?-212.63+.09839*(h-37.45):
                      h<102.?-207.627+.148*(h-88.3):-205.6+.253*(h-102.);
          float south=h< -20.?-170.+.154*(h+20.):h< -4.?-170.+1.388*(h+20.):
                      h<17.?-147.792-.342*(h+4.):h<38.?-154.974+.278*(h-17.):h<54.?-149.136+.477*(h-38.):-141.504;
          // よしもと館前の小割は緑白の舗装の始端（局所 z=-18.08）で止める。
          if(h>=54.&&h<89.)south=max(south,min(-132.,-123.63+(.29599942*(P.x+340.44)-18.08)/.95518812));
          weight=min(min(gateUV(P.xz,false).x-86.,r-${paving4&&!film&&!forest?"340.4":"339."}),min(P.z-north,south-P.z));${paving4&&!film&&!forest?`
          // West-17・18、06OC95872D。停留所の自販機の裏から長椅子を経て東の乗降口へ。
          // 西の低柵は westStopApron、折返しは westBusSection の74～77。色と目地は広場の同じ座標で連続させる。
          vec2 stopDelta=P.xz+vec2(415.82,150.17);
          float fence=.184466*stopDelta.x-stopDelta.y;
          float opening=stopDelta.x+.40767*stopDelta.y;
          float busRim=max(P.x+416.99-.66001*(P.z+147.30),P.x+414.3223-.43114*(P.z+143.2581));
          busRim=max(busRim,P.x+413.0435-.26355*(P.z+140.292));
          float kerb=max(fence,min(opening,busRim));
          // 柵の西の設備区画とPASONA前の明色の舗装は除く。後者は写真と反射から推定した見切り。
          float entryLimit=min(min(P.x+428.35,P.z+172.2),-147.792-1.25*(P.x+404.)-P.z);
          weight=max(weight,min(kerb,entryLimit));`:""}
        }else if(music){
          float crossAxis=x+.143*z;
          weight=min(min(crossAxis+9.45,12.84-crossAxis),min(z+24.7,24.5-z));
        }else if(leaves){
          float north=z-.092*x;
          weight=min(min(x+24.6,24.-x),min(north+10.03,17.5-north));
        }else if(blue)weight=min(min(x+18.,17.-x),min(z+6.9,15.64-z));
        else weight=min(min(21.+x,16.-x),min(z+12.32,18.5-z));
        float stay=1.-max(green,leafCover);
        float edgePixel=clamp(.5*fwidth(weight),.001,.25);
        float fade=statue?smoothstep(-edgePixel,edgePixel,weight)*stay:smoothstep(.0,4.14,weight*stay);
        float px=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float grainReady=1.-smoothstep(.007,.024,px);
        vec3 fresh;
        if(leaves||music||statue){
          vec2 axis=westStatue?vec2(.8463,.5327):music?vec2(.8341,.5516):vec2(.9537,.3007);
          vec2 coord=vec2(dot(delta,axis),dot(delta,vec2(-axis.y,axis.x)));
          vec2 unit=vec2(.07525,.30);
          vec2 q=coord/unit;
          q.y+=music||statue?.5*mod(floor(q.x),2.):.25*mod(floor(q.x),4.);
          vec2 width=max(vec2(.0002),.515*fwidth(coord));
          vec2 seam=abs((fract(q+.5)-.5)*unit);
          vec2 mark=(1.-smoothstep(max(vec2(0.),.00145-width),.00235+width,seam))*min(vec2(1.),.00242/width);
          float detail=1.-smoothstep(.019,.061,width.x);
          float seed=woodSeed(floor(q));
          float ripple=texture2D(grain,P.xz*1.36).r-.46555;
          vec3 tint=walkBlock;
          if(statue){
            tint+=detail*.574*(seed<.19?vec3(.13,.125,.096):seed<.58?vec3(.015,.009,-.007):vec3(-.112,-.101,-.086));
          }else if(music)tint+=detail*(seed<.24?vec3(.118,.154,.14):seed<.58?vec3(.037,.039,.038):vec3(-.053,-.071,-.092));
          else tint*=(1.+(seed-.5)*.284*detail);
          fresh=tint*(1.+.267*ripple)*(1.-.436*max(mark.x,mark.y));
          if(statue){
            // 深い黒線と斜行する線。0.1m点群の暗部中心と932-0/933-1。黄帯や車道へ延長しない。
            float slotA=P.z-.094522*P.x+163.4663;
            float slotB=(P.x+.644047*P.z+522.5541)*.8408;
            float run=max(abs(slotA)-.056,abs(P.x+437.4)-65.6);
            float diagonal=max(abs(slotB)-.045,abs(P.z+185.56)-15.07);
            float gap=min(run,diagonal);
            // 964-2/3、963-2。傘の足元は見切りの奥だけ細粒になる。東西の細い黒線が下端。
${street&&!film?`            // 右の塀の前は、見切り線と細粒面の間に幅約3.8mの小割の帯が入る。963-2・3、964-3。
            float apronBack=mix(slotA,max(slotA,P.z-.0355*P.x+190.71),smoothstep(-436.,-428.,P.x));
            float apronWest=min(min(P.x+467.5,-398.5-P.x),-apronBack);`:`            float apronWest=min(min(P.x+467.5,-408.3-P.x),-slotA);`}
            float lip=max(.001,.5*fwidth(apronWest));
            fresh=mix(fresh,walkFine*(1.+.172*ripple),smoothstep(-lip,lip,apronWest));
            float aa=max(.001,.5*(run<diagonal?fwidth(slotA):fwidth(slotB)));
            fresh*=1.-.894*(1.-smoothstep(-aa,aa,gap))*min(1.,.067/aa);
          }
          if(leaves){
            // 丸蓋の反対、ベンチ側で小割が終わる。弧の手前3区間が制作写真に写る。
            float band=1.04+.618*(x+4.)+.135*max(x+4.,0.)*max(x+4.,0.);
            float edge=smoothstep(-px-.006,px+.006,z-band);
            fresh=mix(fresh,walkFine*(1.+.183*ripple),edge);
          }
        }else{
          // 883-2/3と885-0/4の青灰粒面。西の青い矢印の下は、250329_087の明るい粒面。
          float grit=noise2(P.xz*151.7)+.52*noise2(P.xz*239.4);
          vec3 hue=walkFine;
          fresh=hue*(.97+.063*sampleGrit.r+(blue?.145:.48)*grit*grainReady);
          if(rock){
            vec2 u=P.xz-vec2(-229.572,97.90);
            float along=dot(u,vec2(.414,.91)),side=dot(u,vec2(.91,-.414));
            float d=abs(mod(along+1.,2.)-1.);
            float aa=clamp(.5*fwidth(side),.001,.125);
            float ink=(1.-smoothstep(max(.0,.014-aa),.014+aa,abs(side)))*min(1.,.014/aa);
            fresh*=1.-.738*ink*smoothstep(.0,.042,min(.523-d,min(1.0-along,along+4.51)));
          }
        }
        base=mix(base,fresh,fade);
        chowa=max(chowa,fade);
        workStone=statue?.221*step(.001,fade):blue?.083:rock?.637:.21;
        workPale=fade*(statue?.7:rock?.21:music?1.22:1.04);
      }
    }`}
${paving4&&!film&&!forest?`    // 西門内側。944〜959、965〜970。上屋の端から店舗まで、案内の灰色と黒い断続線。
    if(!mapped&&P.y<.22&&P.y> -.075&&P.x> -755.&&P.x< -512.&&P.z> -362.&&P.z< -160.){
      vec2 m=gateUV(P.xz,false)*vec2(1.,-1.);
      float t=m.x,d=m.y;
      float outer=min(76.8,76.8-.54*max(0.,t-54.5));
      // 944-0,3,4、965-3。店舗の出隅から西へ回り込む小割。北側は既存の音符側の小割とつなぐ。
      float corner=t< -104.4?87.65:outer;
      float mouth=20.45+.0014*t;
      if(t< -93.8){
        float way=max(2.6,20.32+1.21*(t+93.8));
        mouth=max(way,min(33.5,33.5-2.5*(t+122.5)));
      }
      float apron=min(min(t+136.,86.-t),min(d-mouth,corner-d));
      vec2 px=clamp(fwidth(m)*.54,vec2(.0003),vec2(.33));
      float edge=max(px.x,px.y);
      float mask=smoothstep(-edge,edge,apron)*(1.-max(leafCover,green));
      if(mask>.0){
        vec2 size=vec2(.0746,.2997);
        vec2 row=(m+vec2(5.,-20.5))/size;
        row.y+=.5*mod(floor(row.x),2.);
        vec2 gap=abs(fract(row+.5)-.5)*size;
        vec2 seam=(1.-smoothstep(max(vec2(0.),.0013-px),.0023+px,gap))*min(vec2(1.),.0021/px);
        float grit=texture2D(grain,m*.93).r;
        float tone=.42*(woodSeed(floor(row))-.5)*(1.-smoothstep(.012,.063,px.x));
        vec3 face=walkBlock*(1.+tone)*(.79+.14*sampleGrit.r+.30*grit)*(1.-.46*max(seam.x,seam.y));
        // 965-2,3、966-2、958-0。濃色から淡色になる位置を、列の単位で変える。
        float border=t< -100.?40.+.16*(t+100.):t< -84.?40.-.15*(t+100.):t< -68.?37.6+.6*(t+84.):
          t< -56.?47.2+.6167*(t+68.):t< -40.?54.6-.3875*(t+56.):t< -31.?48.4-.644*(t+40.):
          t< -18.?42.6+.38*(t+31.):t<16.?47.54-.302*(t+18.):t<28.?37.27-.089*(t-16.):
          t<44.?36.2+.523*(t-28.):t<61.?44.57-.143*(t-44.):42.14+.73*(t-61.);
        // 濃淡は敷石単位で選ぶ。遠隔では画素に入る石の平均。異材の見切りは別。
        float ratio=clamp(.5+(d-border)/9.,0.,1.);
        float selectPale=step(woodSeed(floor(row)+vec2(17.,7.)),ratio);
        float portion=mix(selectPale,ratio,smoothstep(.014,.056,px.x));
        face*=1.+vec3(.181,.144,.071)*portion;
        // 957-0、2、3。案内柱側の細粒は折れを挟んで植え込みに接する。
        if(d>37.&&d<53.&&t>9.&&t<39.){
          float north=t<16.?39.4+.268*(16.-t):t<21.?39.4-.27*(t-16.):t<24.5?38.05+.04*(t-21.):
            t<30.6?38.19+.419*(t-24.5):t<33.32?40.746+.645*(t-30.6):42.5+1.02*(t-33.32);
          float strip=min(min(d-north,51.5-.46*abs(t-24.)-d),min(t-11.5,37.85-t));
          vec3 pebble=walkFine*(1.+.16*(grit-.48)+.317*noise2(P.xz*213.)*(1.-smoothstep(.005,.021,edge)));
          face=mix(face,pebble,smoothstep(-edge,edge,strip));
        }
        // 967、968、958、957。暗部の周期を点群で確認した3区間。見えない間は延長しない。
        float reach=max(max(min(t+95.,-48.8-t),min(t+36.4,7.7-t)),min(t-25.8,47.65-t));
        float phase=t< -47.?1.065:t<20.?1.38:.93;
        float slit=max(-reach,abs(mod(t-phase+1.,2.)-1.)-.5);
        float cut=(1.-smoothstep(-px.x,px.x,slit))*(1.-smoothstep(.051-px.y,.051+px.y,abs(d-45.76)))*min(1.,.051/px.y);
        float toe=abs(d-20.45-.0014*t);
        float lip=(1.-smoothstep(.031-px.y,.031+px.y,toe))*min(1.,.031/px.y)*step(abs(t),73.);
        base=mix(base,face*(1.-.826*cut),mask);
        base*=1.-.68*lip;
        chowa=max(chowa,mask);
        workStone=mix(workStone,.221,mask);
      }
    }
`:""}    if(measuredWest){
    `+westFinish+`
    }
    // 101-0/102-0、970-3。下地と同じ割を文字にも使用。
    bool wordEast=P.x>527.&&P.x<554.&&P.z> -139.&&P.z< -110.;
    bool wordWest=P.x< -588.&&P.x> -618.&&P.z> -281.&&P.z< -249.;
    float wordTone=0.;
    if((wordEast||wordWest)&&P.y<.26){
      vec2 q=gateUV(P.xz,wordEast)*vec2(1.,-1.)-(wordEast?vec2(2.,28.3):vec2(.21,25.04));
      float reach=1.-smoothstep(6.,12.,abs(q.x));
      wordTone=reach*(1.-smoothstep(2.4,7.,abs(q.y)));

    }
    // 主催12-01/02。柵際の明るい粒面。横断路と駅舎側の別材はそのまま。
    if(!mapped&&abs(P.y)<.08&&roadEntry>.01&&P.z< -148.&&abs(P.x)>478.){
      bool east=P.x>0.;
      vec2 uvFlag=gateUV(P.xz,east);
      float span=east?min(min(uvFlag.x+65.,26.-uvFlag.x),min(uvFlag.y-34.,104.-uvFlag.y))
                     :min(min(uvFlag.x+17.,80.-uvFlag.x),min(uvFlag.y-37.,99.-uvFlag.y));
      float fade=smoothstep(.0,9.,span)*roadEntry;
      if(fade>0.){
        float px=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float stone=noise2(P.xz*165.)+.61*noise2(P.xz*286.);
        vec3 hue=walkFine;
        vec3 coat=hue*(1.+.091*gritDelta.g+(east?.769:1.146)*stone*(1.-smoothstep(.006,.026,px)));
        base=mix(base,coat,fade);
        chowa=max(chowa,fade);
        workStone=east?.67:.789;
        workPale=.72*fade;
      }
    }
    // 513〜516・635・659・661。停留所とマーケットの淡褐色の床。共通色に近接の粒を加える。
    if(ringway>0.&&!mapped&&abs(P.y)<.08&&(P.z< -258.||P.x>188.&&P.z>204.)){
      vec2 d=P.xz;
      bool station=d.y>0.,east=d.x>80.;
      vec2 axis=station?vec2(-.7604,.6495):east?vec2(.8455,.534):vec2(.9993,-.0381);
      vec2 origin=station?vec2(213.4,239.4):east?vec2(171.1,-285.9):vec2(-12.8,-331.9);
      float lateral=dot(d-origin,axis);
      float span=(station?21.:18.)-abs(lateral);
      if(span>0.){
        float w=smoothstep(0.,7.25,span)*ringway*(1.-green);

        float px=max(length(dFdx(P.xz)),length(dFdy(P.xz)));
        float detail=1.-smoothstep(.004,.034,px);
        float ripple=texture2D(grain,P.xz*1.36).r-.46555;
        float sand=noise2(P.xz*139.)+.57*noise2(P.xz*285.);
        vec3 tone=ringFine;
        // 44番柱。637-2・3と5月23日の往路。手前の黄赤の増幅を外し、際の影は照明に従う。
        float path=east&&!station?1.-smoothstep(-2.,5.,lateral):0.;

        vec3 mixStone=tone*(1.+.16*ripple+(station?.49:mix(.347,.533,path))*detail*sand);
        base=mix(base,mixStone,w);
        chowa=max(chowa,w);
        workStone=.734;
        workPale=w*${film?"(station?.97:.896)":"(station?.408:.304+(.21-.304)*path)"};
      }
    }
    // 竹屋根のある両脇。中央の階段・誘導帯・植栽を避け、灰色の細粒仕上げに戻す。
    float quayRun=.96*P.x+.28*P.z;
    float quayDepth=.96*(202.+.292*P.x-P.z);
    float quayWalk=smoothstep(.0,.42,min(quayDepth-2.94,17.31-quayDepth))
      *smoothstep(.0,.46,max(min(quayRun+154.3,-56.45-quayRun),min(quayRun-39.1,148.2-quayRun)))
      *(1.-max(green,leafCover))*(1.-footpath);
    if(sideWalk&&n.y>.92)quayWalk=max(quayWalk,(endDepth<.5?1.:1.-max(green,leafCover))*(1.-footpath));
    if(quayWalk>.0){
      vec3 terrazzo=mix(walkFine*(1.+.19*gritDelta.r+.206*(texture2D(grain,P.xz*.87).r-.46555)),walkChip,walkRise);
      base=mix(base,terrazzo,quayWalk);
    }
    // 240〜245 の水辺棟に挟まれた広場。敷石の割付は段床側の仕上げに続ける。
    // 240-3、241-2/3、242-4、243-2/3。通路上面から陸側まで目地を通す。
    bool quayTop=P.y>.003&&P.y<.036&&n.y>.92&&quayDepth> -4.5&&quayDepth<3.2;
    if(quayRun> -46.252&&quayRun<26.53&&(quayTop||(quayDepth>1.4&&quayDepth<18.83&&green<.1&&leafCover<.1&&footpath<.1))){
      vec2 delta=P.xz-vec2(-61.,184.188);
      vec2 st=vec2(delta.x+.292*delta.y,.292*delta.x-delta.y)*.95991394642;
      vec2 cell=st/vec2(.0775,.30);
      cell.y+=fract(sin(floor(cell.x)*13.152)*1379.176);
      float hash=fract(sin(dot(floor(cell),vec2(13.152,41.623)))*1379.176);
      vec2 gap=abs(fract(cell+.5)-.5)*vec2(.0775,.30);
      vec2 spread=max(.52*fwidth(st),vec2(.0001));
      // 240～244。長短の目地を画素内の占有率で評価。遠方は同じ割付の平均へ戻す。
      vec2 meanLine=.004/vec2(.0775,.30);
      vec2 seam=max(vec2(0.),min(gap+spread,.002)-max(gap-spread,-.002))/(2.*spread);
      seam=mix(seam,meanLine,smoothstep(vec2(.018,.068),vec2(.03875,.15),spread));
      float paver=1.+.268*(hash-.5)*(1.-smoothstep(.012,.065,spread.x));
      vec2 joint=1.-.447*seam;
      vec2 stock=1.-.447*meanLine;
      float paving=paver*(joint.x*joint.y)/(stock.x*stock.y);
      float apron=max(1.-smoothstep(12.4,12.6,st.y),1.-smoothstep(14.69,15.04,abs(st.x+2.86)));
      apron=max(apron,(1.-smoothstep(-35.,-31.2,st.x))*(1.-smoothstep(13.13,13.68,st.y)));
      apron*=1.-smoothstep(18.1,18.8,st.y);
      // 242-2、243-2、244-3の陸側の小割。
      vec3 shoreStone=walkBlock;
      base=mix(base,shoreStone*(.917+.151*sampleGrit.r)*paving,apron);
    }
    // 208-4。柱の西、06OC95981Cの暗い円。細い目地は外輪まで。
    if(!mapped&&!measuredWest&&abs(P.y)<.075&&abs(P.x+46.3695)<.61&&abs(P.z-84.035)<.61){
      vec2 point=P.xz-vec2(-46.3695,84.035);
      float r=length(point);
      float blur=clamp(.5*fwidth(r),.00065,.148);
      float edge=1.-smoothstep(.457-blur,.457+blur,r);
      float disc=1.-smoothstep(.333-blur,.333+blur,r);
      float detail=1.-smoothstep(.003,.017,blur);
      float grit=noise2(point*55.)+.42*noise2(point*136.);
      vec3 rim=walkBlock*(.942+.13*grit*detail);
      float cut=abs(r-.454);
      rim*=1.-.26*max(.0,min(cut+blur,.004)-max(cut-blur,-.004))/(2.*blur);
      vec3 inner=vec3(.236,.258,.323)*(.993+.25*grit*detail+.082*(sampleGrit.r-.48));
      base=mix(base,mix(rim,inner,disc),edge);
    }
    // 242-2・3。手すりの角、06OC95982Cの暗い円。目地を外枠で止める。
    if(!mapped&&!measuredWest&&abs(P.y)<.075&&abs(P.x+61.4592)<.61&&abs(P.z-179.5698)<.61){
      vec2 point=P.xz-vec2(-61.4592,179.5698);
      float r=length(point);
      float blur=clamp(.5*fwidth(r),.00065,.148);
      float edge=1.-smoothstep(.443-blur,.443+blur,r);
      float disc=1.-smoothstep(.313-blur,.313+blur,r);
      float detail=1.-smoothstep(.003,.017,blur);
      float grit=noise2(point*55.)+.42*noise2(point*136.);
      vec3 rim=walkBlock*(.974+.13*grit*detail);
      float cut=abs(r-.439);
      rim*=1.-.26*max(.0,min(cut+blur,.004)-max(cut-blur,-.004))/(2.*blur);
      // 中央左右で29〜30mm、端で約39〜44mmの変化。文字や製品模様は未特定。
      vec2 grainAxis=vec2(.932,.362);
      vec2 crossAxis=vec2(-.362,.932);
      float width=min(blur,.032);
      float shade=noise2(vec2(dot(point,grainAxis)*33.,dot(point,crossAxis)*12.));
      shade*=1.-smoothstep(.005,.019,width);
      vec3 inner=vec3(.314,.325,.391)*(.993+.12*grit*detail+.257*shade+.094*(sampleGrit.r-.48));
      base=mix(base,mix(rim,inner,disc),edge);
    }
    vitrified=(1.-max(leafCover,green))*(1.-.46*footpath)*(1.-darkApron*.62);
    float o=texture2D(ambient,P.xz/1638.4+.5).r;
    occ=(1.-o*.478)*(1.-ringway*.056);
${paving4&&!film?`    // 内周に接する細粒面のみ。床の材料・印刷・上階・別の敷材は変えない。
    if(!mapped&&abs(P.y)<.08)underRing=ringway*(1.-max(max(green,leafCover),max(earthWear,eastTrack)));
`:""}    vec2 dp=max(abs(dFdx(P.xz)),abs(dFdy(P.xz)));
${paving4&&!film&&!forest?`    // 692-2、695-0、698-0、701-2。灰の客席と茶の通路の間の両縁と桟。細線は遠くで平均化。
    if(northDining>0.){
      // RL-out22〜33。実写と集計点群どちらでも、客席の灰色は通路の茶よりわずかに暗い。
      float grey=northApron*northDining*(1.-max(leafCover,footpath));
      base*=mix(vec3(1.),vec3(1.156,1.104,.944),grey);
      futureSmooth=max(futureSmooth,grey);
    }
    if(marketWidth>0.){
      float u=r-marketRim;
      float edge=min(u,marketWidth-u);
      if(edge> -playAA){
        float mask=smoothstep(-playAA,playAA,edge);
        float lip=1.-smoothstep(.036-playAA,.036+playAA,edge);
        float bars=abs(fract((u-.036)/.021+.5)-.5);
        float grid=(.5-smoothstep(.12,.38,bars))*(1.-smoothstep(.003,.011,playAA));
        float ribs=abs(fract((u-.5*marketWidth)/.096+.5)-.5);
        float joint=(1.-smoothstep(.021,.064+playAA/.096,ribs))*(1.-smoothstep(.008,.04,playAA));
        float crossBar=0.;
        float cell=max(dp.x,dp.y);
        if(cell<.026){
          float arc=340.6*atan(P.x,-P.z);
          float wire=abs(fract(arc/.046+.5)-.5);
          crossBar=(1.-smoothstep(.04,.19,wire)-.23)*(1.-smoothstep(.006,.026,cell));
        }
        vec3 metal=vec3(.295,.359,.469)*(1.+grid*.77+joint*.34+crossBar*.24);
        base=mix(base,mix(metal,vec3(.678,.722,.793),lip),mask);
        eastDrain=max(eastDrain,mask);
        futureSmooth=max(futureSmooth,mask);
      }
    }
`:""}${film?`      // 370-0/2・制作写真22,29,34,47。印刷面に舗装の骨材や亀裂を描かず、目地だけを弱く残す。
      float pixel=max(dp.x,dp.y);
      float close=1.-smoothstep(.0015,.0075,pixel);
      float cloud=noise2(P.xz*14.2)*.042+(sampleGrit.r-.5)*.065;
      float grainInk=noise2(P.xz*273.)*.075+noise2(P.xz*101.)*.032;
      vec3 plane=normalize(cross(dFdx(P),dFdy(P)));
      n=normalize(mix(plane,n,.16));
      float printStock=luma(base);
      float through=P.y>9.?0.:.065*(printStock-.56);
      // 木床の上は木目を写し込まず、見える粒も小さい。露出の違いは残す。
      float rough=P.y>9.?.19:workPale>0.?.54:mix(.61,1.,max(chowa,kaze));
      base=col*(1.002+through+rough*(cloud+grainInk*close));
      if(wordTone>.0){
        // 視線が浅いほど空が白く返る。東の赤には下地の目地に沿う褪色がある。
        float glance=1.-smoothstep(.19,.65,abs(view.y));
        float fade=wordEast?.031+.408*glance:.074+.384*glance;
        float red=step(.2,col.r-col.g);
        if(wordEast){
          float rub=smoothstep(.567,.773,printStock+.066*cloud);
          fade+=.375*red*rub;
          base*=1.+.665*(printStock-.527);
        }
        vec3 wordLight=wordEast?vec3(.908,.814,1.):vec3(1.,.887,1.);
        base=mix(base,wordLight,wordTone*fade*(1.-after)*mix(.355,1.,red));
      }
      // 同じバスが制作08と07-03の正対で赤、513-2と514-2の水面を向いた斜視では桃色。
      if(P.z>243.&&P.z<258.&&P.x>203.&&P.x<221.&&ringway>.1&&P.y<.08){
        float glance=1.-smoothstep(.22,.59,abs(view.y));
        float coast=smoothstep(.13,.9,dot(-view.xz,vec2(.65,.76)));
        float haze=glance*(.164+.607*coast)*(1.-after);
        base=mix(base,vec3(.846,.839,1.),haze);
      }
      // 北東の白い花の中心・赤い顔。輪郭の白に映り込みが重なるのは遠くを見通す方向。
      if(P.x>157.&&P.x<188.&&P.z< -266.&&P.z> -301.&&P.y<.08&&ringway>.1){
        float edge=1.-smoothstep(.17,.432,abs(view.y));
        base=mix(base,vec3(.804,.831,1.),.418*edge*(1.-after));
      }
      if(workPale>0.&&col.b>col.r+.5&&abs(P.x)>320.&&abs(P.x)<445.)base.b*=1.31;
      gloss=.039;`:`    // 広場奥の敷き分けはカメラ距離で切らない。既存の各区画条件を含む外枠で早期に分岐。
${paving4&&!film&&!forest?`
      // 東ゲートマーケットプレイス、協会VR 155-0・156-1/2。二方向からの逆投影で長い目地の間隔74〜74.4mm。
      // 案内所の敷材と通しで割る。屋根の直下でも点字ブロックと原地盤の高さは変えない。
      // 東の公式店は点字広場が正面レールの上端（26 mm）へ続く。建物内部は従来どおり field で分ける。
      if(!mapped&&!measuredWest&&abs(P.y)<.027&&P.x>534.&&P.x<600.&&P.z> -88.&&P.z< -27.){
        vec2 nearEast=P.xz-vec2(581.536,-41.62);
        vec2 aisle=mat2(-.6340814,-.7732663,.7732663,-.6340814)*nearEast;
        float x=aisle.x,z=aisle.y;
        // ガラス面と裏側の通路の位置で切り、建物の床仕上げには重ねない。
        float depth=min(z-25.56,35.8-z);
        float channel=min(min(x+8.975,7.17-x),z-7.53);
        float eastRow=min(min(x+.94,7.17-x),z+11.15);
        float opening=min(min(x-7.13,26.39-x),z-14.707);
        float field=min(min(x+21.,27.75-x),min(35.8-z,max(max(channel,eastRow),max(opening,depth))));
        vec2 g=mat2(.96,-.28,.28,.96)*(P.xz-vec2(500.,-85.6));
        vec2 dd=max(fwidth(g)*.50,vec2(.0002));
        float outer=smoothstep(-21.,-18.55,x)*(1.-smoothstep(26.36,27.75,x))*(1.-smoothstep(32.35,35.8,z));
        float edgeAA=min(.171,max(.002,max(dd.x,dd.y)));
        float cover=outer*smoothstep(-edgeAA,edgeAA,field);
        if(cover>0.){
          vec2 stepEast=vec2(.0753,.30);
          vec2 cell=g/stepEast;
          cell.y+=mod(floor(cell.x),4.)*.25;
          vec2 delta=(fract(cell+.5)-.5)*stepEast+.0019;
          vec2 a=(delta-dd)/stepEast,b=(delta+dd)/stepEast;
          vec2 grout=clamp(((floor(b)-floor(a))*.0038+min(fract(b)*stepEast,vec2(.0038))-min(fract(a)*stepEast,vec2(.0038)))/(2.*dd),.0,1.);
          float seam=grout.x+grout.y-grout.x*grout.y;
          float keep=1.-smoothstep(.012,.066,dd.x);
          float shade=woodSeed(floor(cell));
          float pale=smoothstep(.842,.938,shade);
          float variance=(.151*(woodSeed(floor(cell)+5.6)-.50)+.198*pale-.022)*keep;
          float chipGrain=noise2(g*141.)*(1.-smoothstep(.004,.019,max(dd.x,dd.y)));
          vec3 smallBlock=vec3(.516,.567,.688)*(1.+variance+.217*gritDelta.g+.153*chipGrain)*(1.-.343*seam);
          float strip=min(max(max(abs(x+7.167)-.107,z-26.3),7.79-z),abs(z-28.723+.004*x)-.238);
          float lip=1.-smoothstep(-edgeAA,edgeAA,strip);
          float line=1.-smoothstep(.003,.011+edgeAA,abs(fract(g.x*5.45+.5)-.5)*.183);
          smallBlock=mix(smallBlock,vec3(.36,.392,.446)*(.93+.12*sampleGrit.b-.115*line),lip);
          base=mix(base,smallBlock,cover);
          gateRows=max(gateRows,cover);
        }
      }
`:""}    bool westDistrict=P.x> -677.&&P.x< -562.&&P.z> -749.&&P.z< -547.;
    bool innerDistrict=P.x> -139.&&P.x<303.&&P.z> -125.4&&P.z<225.;
    bool windSouth=P.x> -730.&&P.x< -662.&&P.z> -589.&&P.z< -536.;
    // 西門〜球体前は視点を上げても路面の処理をカメラからの球面で切らない。
    bool westStreet=(P.x> -566.&&P.x< -260.&&P.z> -256.&&P.z< -112.)||(P.x> -755.&&P.x< -512.&&P.z> -362.&&P.z< -160.);
    if(dist<95.||innerDistrict||westDistrict||windSouth||westStreet){
      float apron=abs(P.x)>421.?gatePavement(P,P.x>0.):0.;
      n=surfaceNormal(stoneNormal,road*1.364,n,cameraPosition-P,(.28-.191*ringway)*(1.-max(walkRise,max(playReach,eastRim)))*(1.-.842*apron)*(1.-roadEntry)*(1.-courseMix)*(1.-chowa-kaze)*(1.-smoothstep(34.,95.,dist)));
      float chip=.148+.193*footpath+.066*ringway;
      chip=mix(chip,.31,walkRise*(1.-max(footpath,max(courseMix,ringway))));
      vitrified=mix(vitrified,.101,walkRise*(1.-max(footpath,max(courseMix,ringway))));
      if(apron>.01){
        vec2 face=gateUV(P.xz,P.x>0.);
        float center=1.-smoothstep(-.019,.019,abs(face.y-(P.x>0.?.87:.14))-(P.x>0.?15.38:16.14));
        chip=mix(chip,.068+.515*center,apron);
      }
      // 開口の広場側は実写で骨材が粗い。一般部との切替を入口の座標に合わせる。
      if(P.x>706.&&P.x<719.&&P.z< -224.&&P.z> -242.){
        vec2 lip=gateUV(P.xz,true);
        chip+=.49*(1.-smoothstep(4.0,4.54,abs(lip.x-66.)))*smoothstep(162.,165.7,lip.y)*(1.-smoothstep(166.94,167.26,lip.y));
      }
      chip=mix(chip,.658,chowa+kaze);
      if(workStone>0.)chip=mix(chip,workStone,chowa);
${paving4&&!film?`      chip=mix(chip,.485,eastTrack)*(1.-eastDrain);
      if(earthWear>0.)n=normalize(mix(n,vec3(.0,1.,.0),earthWear*.967));
      // 270-0/1/2/4、271-0/1/2。植込みの外側の砕石と、膜の縁まで続く細粒面。
${forest?"":`      if(windSouth&&!mapped&&!measuredWest&&abs(P.y)<.087){
        vec2 point=P.xz+vec2(579.94689,680.955632);
        float u=dot(point,vec2(-.83082827,-.55652887)),d=dot(point,vec2(-.55652887,.83082827));
        if(d>134.96&&d<180.02&&u>9.46&&u<57.3){
          float aa=clamp(.54*max(dp.x,dp.y),.0009,.16);
          float rim=d<154.57?(d<146.219?(d<145.55?(15.8480+0.2520947*(d-142.8050)):(16.5400+0.0179372*(d-145.5500))):(d<148.921?(16.5520-0.3800888*(d-146.2190)):(d<153.154?(15.5250+0.2622254*(d-148.9210)):(16.6350-0.0812147*(d-153.1540))))):(d<158.35?(d<157.268?(16.5200-0.3317272*(d-154.5700)):(15.6250-0.4112754*(d-157.2680))):(d<162.866?(15.1800+0.1640833*(d-158.3500)):(d<165.94?(15.9210-0.6070267*(d-162.8660)):(14.0550-1.1151961*(d-165.9400)))));
          // 樹列の北端と南端。点群の植込みの色が始まる側で止める。
          if(d<142.805)rim=d<140.5?13.70:d<141.7?13.70+1.3083*(d-140.5):15.27+.523*(d-141.7);
          if(d>167.98)rim=max(10.857,11.78-1.115*(d-167.98));
          float lateral=u-rim;
          float width=.258+.043*(1.-smoothstep(145.,147.,d))+.028*smoothstep(151.,154.,d)+.084*smoothstep(165.8,166.1,d);
          float band=1.-smoothstep(-aa,aa,max(max(140.5-d,d-169.0),max(lateral,-width-lateral)));
          // 同じ灰色の通りの奥まで。一つ前の区間と同じ敷材・見切り断面を使う。
          float crossToe=(157.70+.18*(u-19.445)-d)*.98418;
          float returnToe=(45.17-u+.3772*(162.3305-d))*.9356;
          float lip=min(u-19.445,min(crossToe,returnToe));
          // 269-3/4、271～273。柱脚の交点を通る4m目地。奥は暗線、右は屋根際、三角の植込みは除く。
          vec2 distMat=vec2(u-19.445,d-157.70);
          vec2 grid=mat2(.984333,-.176320,.176320,.984333)*distMat+vec2(.538,-1.816);
          // 植込みの先は点群でA35.5まで。両端の隅を実測区間で折り返す。
          float garden=min(min(grid.x-15.49,36.29-grid.x),min(grid.y-12.024,179.35-d));
          garden=min(garden,min(2.12*(grid.x-15.47)+12.43-grid.y,grid.y-12.98+1.65*(grid.x-15.49)));
          float upper=min(max(u-21.75,135.17-d),max(max(crossToe-2.24,19.445-u),u-45.78));
          upper=min(upper,max(45.68-u,160.49-d));
          float boundLeft=max(-width-lateral,10.857-u);
          float bounds=max(max(boundLeft,upper),max(max(d-179.781,u-56.916),garden));
          float lane=(1.-smoothstep(-aa,aa,bounds))*(1.-smoothstep(.02,.28,max(leafCover,green)));
          if(lane>0.){
            float fine=1.-smoothstep(.008,.028,aa);
            float grain=noise2(point*137.6)+.31*noise2(point*65.3);
            vec3 gray=walkFine*(1.+.136*gritDelta.r+.239*grain*fine);
            // 曲がりの赤みは石の混合色。日照や木陰は照明の段で扱う。
            vec3 gravel=vec3(.542,.51,.55)*(1.+.175*gritDelta.g);
            if(band>0.&&aa<.025){
              vec4 stone=cobble(point*1.14);
              float relief=(.74+.62*stone.y)*smoothstep(-.056,.034,stone.w);
              gravel*=1.062+(.52*(relief-.714)+.147*grain)*(1.-smoothstep(.006,.025,aa));
            }
            if(grid.x>-.65&&d>157.56){
              // 黒い線の実写半値幅は画素を含む。方向の違いを別々に積分する。
              vec2 slab=abs(fract(grid/4.00868+.5)-.5)*4.00868;
              float cut=min(max(slab.x,2.-grid.x),max(slab.y,2.-grid.y));
              float line=max(.0,min(cut+aa,.0068)-max(cut-aa,-.0068))/(2.*aa);
              gray*=1.-.535*line*smoothstep(-.42,-.22,grid.x);
            }
            float borderLine=min(abs(d-179.781),d>169.0?abs(u-10.857):1.);
            float slot=max(.0,min(borderLine+aa,.034)-max(borderLine-aa,-.034))/(2.*aa);
            gray*=1.-.64*slot;
            float white=smoothstep(-aa,aa,lip);
            if(white>0.){
              float pebble=1.;
              if(aa<.026&&lip>.16){
                vec4 rock=cobble(point*1.11);
                float fleck=.477+(.409+.343*rock.y)*smoothstep(-.052,.045,rock.w);
                pebble=mix(1.069+.348*(fleck-1.),1.,smoothstep(.004,.025,aa));
              }
              float along=lip==crossToe?(u-19.445)*1.01607+157.70:d;
              float seam=abs(fract((along-89.801)/.305+.5)-.5)*.305;
              float gap=(1.-smoothstep(.001,.006+aa,seam))*min(1.,.006/aa);
              vec3 border=vec3(.759,.805,.891)*(1.+.088*grain*fine-.42*gap);
              vec3 pale=vec3(.825,.911,1.016)*(1.+.181*grain*fine)*pebble;
              gray=mix(gray,mix(border,pale,smoothstep(.178-aa,.178+aa,lip)),white);
            }
            // 通路の外に道路用の亀裂を出さず、植込み側では既設の地表を保つ。
            futureSmooth=max(futureSmooth,lane);
            // 既存の白膜から路面に戻る光の計算を折れの先にも通す。
            float skyReturn=1.-smoothstep(.24,13.56,max(.0,-lip));
            windBed=max(windBed,lane*skyReturn*(1.-band)*smoothstep(.35,.85,n.y));
            base=mix(base,gray,lane);
            base=mix(base,gravel,band*(1.-smoothstep(.02,.28,max(leafCover,green))));
            chip=mix(chip,.126,lane);
            vitrified=mix(vitrified,.114,lane);
            n=normalize(mix(n,vec3(0.,1.,0.),lane*.92*smoothstep(.45,.81,n.y)));
          }
        }
      }
      // 246〜252。格納庫の壁から海側の曲がりまで。柵内の黒い舗装、側溝、粒状歩道、建物際の順。
      if(!mapped&&!measuredWest&&P.x< -562.&&P.x> -669.&&P.z< -640.&&P.z> -749.&&abs(P.y)<.08){
        vec2 loc=P.xz+vec2(579.94689,680.955632);
        float u=dot(loc,vec2(-.83082827,-.55652887)),d=dot(loc,vec2(-.55652887,.83082827));
        float px=clamp(.67*max(dp.x,dp.y),.0011,.19);
        float fence=2.596+.0026*u;
        // 246-0～249-2。点群106断面の黒と灰の境。端部の板で既存の折れへ戻る。
        float run=clamp(min(u-4.37,56.27-u)*2.,0.,1.);
        fence+=run*(2.389546+.0041582*u-fence);
        float ramp=max(max(18.98-u,u-32.28),max(8.87-d,d-14.59));
        float nearWall=max(max(32.28-u,u-54.55),max(7.63-d,d-14.6));
        float side=max(max(54.45-u,u-56.72),14.27-d);
        float bed=length(vec2((u-13.86)*.89,d-13.25))-2.475;
        float garden=min(bed,max(abs(u-13.86)-2.78,13.25-d));
        float frontage=max(2.98-u,u-67.84);
        float north=max(frontage,max(fence-d,d-(u<18.98?17.38:14.57)));
        float south=max(max(54.46-u,u-67.84),12.21-d);
        float limit=min(north,south);
        float approach=1.-smoothstep(-px,px,max(limit,-garden));
        approach*=1.-smoothstep(40.8,44.6,d);
        if(d>14.5&&u<19.)approach*=1.-smoothstep(14.5,17.36,d);
        float apron=max(max(-.29-u,u-68.28),max(-30.5-d,d-fence));
        float inset=max(max(2.66-u,u-3.18),max(2.36-d,d-14.62));
        float dark=max(1.-smoothstep(-px,px,min(apron,max(max(.12-u,u-2.77),max(-.1-d,d-8.0)))),1.-smoothstep(-px,px,inset));
        dark*=smoothstep(-30.44,-26.4,d);
        float field=max(dark,approach);
        // 駐機面と側溝の共有辺。色はdarkで渡し、下地の被覆は歩道の両端だけでぼかす。
        if(abs(d-fence)<px)field=max(field,1.-smoothstep(-px,px,frontage));
        if(field>0.){
          float fine=1.-smoothstep(.005,.024,px);
          float grit=noise2(loc*174.3)+.414*noise2(loc*61.4);
          float dust=.897+.124*sampleGrit.r+.056*sampleGrit.b;
          float wall=1.-smoothstep(-px,px,min(min(nearWall,ramp),side));
          float cut=1.-smoothstep(-px,px,abs(d-fence-.54)-.54);
          cut*=1.-smoothstep(56.93,57.14,u);
          float moduleU=(u-3.277136)/2.004347;
          float edgeU=abs(fract(moduleU+.5)-.5)*2.004347;
          float seam=abs(fract(4.*moduleU+.5)-.5)*.501087;
          float across=d-fence-.54;
          float joint=(1.-smoothstep(.0,.007+px,seam))*min(1.,.006/px);
          float paired=min(.501087-edgeU,.49-abs(across));
          float outline=(1.-smoothstep(.001,.005+px,abs(paired)))*min(1.,.0045/px);
          joint=max(joint*(1.-smoothstep(.49-px,.49+px,abs(across))),outline);
          vec3 mass=walkFine*(dust+.214*grit*fine);
          vec3 slab=vec3(.795,.863,1.118)*(dust+.096*grit*fine);
          float pitch=u>54.46?d-14.46:u-32.28;
          float s=abs(fract(pitch/2.+.5)-.5)*2.;
          float line=(1.-smoothstep(.0,.009+px,s))*min(1.,.008/px);
          mass=mix(mass,slab*(1.-.177*line),wall);
          mass=mix(mass,vec3(.682,.765,.958)*dust*(1.-.275*joint),cut);
          // 同じ側帯の10か所。2枚組の片側に入り、左・右で異なる。格子の外枠と床の継ぎ目を共有。
          if(cut>0.){
            float center=u<6.?3.04:3.277136+2.004347*(floor((u-6.)/10.021737)*5.+(mod(u-6.,10.021737)<5.3?2.875:5.125));
            float delta=u-center;
            float cover=max(abs(delta)-.246,abs(across)-.492);
            float frame=1.-smoothstep(-px,px,cover);
            if(frame>0.){
              // 247-1・248-1は3列。横桟の間隔は約100mm。列内の細い桟の幅と本数は近似。
              float group=abs(fract(delta/.14+.5)-.5)*.14;
              float lengthwise=abs(fract(across/.098)-.5)*.098;
              float lath=abs(fract((delta+.07)/.0175)-.5)*.0175;
              float hole=1.-smoothstep(-px,px,max(max(group-.058,abs(delta)-.198),lengthwise-.041));
              float channel=1.-smoothstep(.003,.007+px,lath);
              channel=mix(channel,.574,smoothstep(.003,.0088,px));
              hole=mix(hole,.55,smoothstep(.012,.052,px));
              float brightness=.39+.502*(1.-channel*hole);
              mass=mix(mass,vec3(.676,.751,.895)*brightness*dust,frame);
            }
          }
          vec3 pitchBlack=vec3(.263,.251,.347)*(dust+.64*grit*fine);
          // 06OC95663Eほか、二つの円の内外を個別に当てる。中央の広場側の白い文字をここで重ねない。
          bool west=u>30.76;
          float radius=length(vec2(u,d)-(west?vec2(43.1964,-16.0681):vec2(18.3283,-16.1336)));
          float white=1.-smoothstep(.149-px,.149+px,abs(radius-(west?6.3413:6.3547)));
          float orange=(1.-smoothstep(.067-px,.067+px,abs(radius-(west?9.2403:9.259))))*min(1.,.11/px);
          pitchBlack=mix(pitchBlack,vec3(.728,.745,.813)*dust,white);
          pitchBlack=mix(pitchBlack,vec3(.88,.366,.126)*dust,orange);
          float tip=max(max(57.18-u,u-68.28),max(.82-.425*(u-57.18)-d,d-fence+.28));
          pitchBlack=mix(pitchBlack,slab,1.-smoothstep(-px,px,tip));
          base=mix(base,mix(mass,pitchBlack,dark),field);
          n=normalize(mix(n,vec3(.0,1.,.0),field*.929));
          chip=mix(chip,mix(.24,.093,max(wall,dark)),field);
          vitrified=mix(vitrified,.128,field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // Kaze-08〜17。格納庫側の既存の歩道から続く灰色の粒状路面。立体・植樹面と同じ位置に板を重ねない。
      if(!mapped&&!measuredWest&&P.x> -677.&&P.x< -581.&&P.z> -683.&&P.z< -547.&&(abs(P.y)<.281||
         (P.y>=.281&&P.y<.46&&P.x> -644.&&P.x< -626.&&P.z> -607.))){
        vec2 loc=P.xz+vec2(579.94689,680.955632);
        float u=dot(loc,vec2(-.83082827,-.55652887)),d=dot(loc,vec2(-.55652887,.83082827));
        float px=clamp(.67*max(dp.x,dp.y),.0011,.19);
        float edgeWind=max(max(-6.9-u,u-22.92),max(14.48-d,d-104.8));
        // 8月15日の像とガラス戸の足元。写真から照射範囲を近似。膜には弱い色を返す。
        if(d>79.&&d<103.&&u>3.&&u<23.){
          vec2 ray=vec2((u-13.96)*.116,(d-93.31)*.142);
          float lamp=pow(max(0.,1.-dot(ray,ray)),1.42);
          float footing=1.-smoothstep(.48,2.68,distance(vec2((u-14.1)*1.36,d-93.54),vec2(0.)));
          float shade=1.-.66*footing;
          float frame=(1.-smoothstep(1.95,5.22,abs(d-90.14)))*smoothstep(14.,21.4,u);
          float edgeLit=(1.-smoothstep(.1,4.86,abs(u-20.18)))*smoothstep(79.,85.,d)*(1.-smoothstep(97.,103.,d));
          windGlow=vec3(.848,.592,.396)*lamp*shade+vec3(.789,.596,.404)*frame+vec3(.413,.299,.393)*edgeLit;
          windGlow*=1.-smoothstep(22.35,22.97,u);
        }
        float field=(1.-smoothstep(-px,px,edgeWind))*(1.-smoothstep(101.86,104.74,d));
        // 262-1、263〜267。開口から黄土の縁、白膜下の砂利へ。路面作品の区画は既存のまま。
        if(d>101.85){
          float entry=smoothstep(-5.27,-3.5,u)*(1.-smoothstep(8.62,10.55,u));
          // 263-3・264-1/2。植え込み2か所は実測の外端で除く。作品の既存仕上げを保持。
          float northBed=length(vec2((u-14.7)*.399,(d-103.2)*.166));
          float nextBed=length(vec2((u-14.38-.154*(d-118.))* .367,(d-118.5)*.185));
          float lane=smoothstep(-1.3,.2,u)*(1.-smoothstep(20.99,21.56,u));
          lane*=smoothstep(.92,1.06,min(northBed,nextBed));
          lane*=1.-smoothstep(135.,135.34,d);
          float walk=smoothstep(-3.32,-1.75,u)*(1.-smoothstep(8.12,8.53,u));
          walk*=1.-smoothstep(155.2,157.91,d);
          walk=max(walk,(1.-smoothstep(137.6,140.5,d))*smoothstep(.65,1.22,u)*(1.-smoothstep(12.,13.,u)));
          field=max(field,max(entry*(1.-smoothstep(112.6,114.95,d)),max(lane,walk)));
          field*=1.-kaze*smoothstep(116.,118.,d)*(1.-smoothstep(17.8,18.64,u));
        }
        if(u<3.18)field*=smoothstep(14.61,16.5,d);
        field*=1.-smoothstep(.02,.28,max(leafCover,green));
        if(field>0.){
          float fine=1.-smoothstep(.004,.028,px);
          float grit=noise2(loc*153.)+.37*noise2(loc*54.7);
          float dust=.897+.124*sampleGrit.r+.056*sampleGrit.b;
          vec3 mass=walkFine*(dust+.337*grit*fine);
          // 259-0/4、262-1。木の壁側の薄茶の歩道は灰色との見切りから。
          float endSand=4.81+.046*smoothstep(101.49,102.55,d)+.215*smoothstep(116.,127.,d);
          float canvas=1.-smoothstep(-px,px,max(u-endSand,max(87.70-d,d-136.67)));
          if(canvas>0.){
            vec3 sand=vec3(.576,.527,.541)*(dust+.139*grit*fine);
            // 259-0/4。赤褐色の粗い区画、砂状の区画、列柵前の淡茶。仮設の網や支柱は別。
            if(d<94.12){
              float rag=noise2(loc*8.1);
              float rough=1.-smoothstep(90.17-px,90.36+px,d+.13*rag);
              // 262-0と259-0。淡茶の端の褐色の帯。砂がかぶった側は明瞭な直線にならない。
              float rim=1.-smoothstep(93.9-px,93.9+px,d);
              float strip=smoothstep(93.49-px,93.67+px,d+.091*rag)*smoothstep(1.24,1.46,u);
              vec3 ochre=vec3(.659,.546,.535)*(dust+.12*rag+.49*grit*fine);
              float chipShade=1.+.23*rag+.36*grit*fine;
              if(px<.039&&rough+strip>0.){
                vec4 bit=cobble(vec2(u*1.21,d*.78));
                chipShade+=((.68+.56*bit.y)*smoothstep(-.052,.043,bit.w)-.79)*(1.-smoothstep(.009,.039,px));
              }
              vec3 fill=mix(ochre,vec3(.389,.299,.346)*chipShade,rough);
              sand=mix(sand,mix(fill,vec3(.469,.337,.32)*chipShade,strip),rim);
            }
            // 263-1。通りに直角に走る細い目地。d方向約57mm。長手周期は概算。
            if(d>104.&&d<116.12&&px<.031){
              float row=(d-116.)/.057;
              vec2 coord=vec2((u-endSand)/.269+.5*mod(floor(row),2.),row);
              vec2 joint=abs(fract(coord+.5)-.5)*vec2(.269,.057);
              float line=(1.-smoothstep(.0006,.0025+px,min(joint.x,joint.y)))*min(1.,.004/px);
              float strength=smoothstep(104.,106.5,d)*(1.-smoothstep(.009,.031,px));
              sand*=1.+strength*(.112*noise2(floor(coord)*1.51)-.43*line);
            }
            // 263-2、266-3/4。黄土の細粒と小片。敷材に投影された列柵の影は含めない。
            if(d>115.8){
              float rag=noise2(loc*8.1);
              float ochre=smoothstep(115.97-px,116.11+px,d+.08*rag);
              sand=mix(sand,vec3(.563,.465,.464)*(dust+.104*rag+.32*grit*fine),ochre);
            }
            // 263-1の淡茶。既設の開口で色を接続。
            sand*=1.-.074*smoothstep(104.,108.,d)*(1.-smoothstep(115.88,116.16,d));
            mass=mix(mass,sand,canvas);
          }
          // 254-0と258-3、入口ごとに円弧の実測値が異なる。板の長手は街路とほぼ直角。
          float small=length(vec2(u+.3464,d-30.0659))-3.545;
          float large=max(length(vec2(u+8.5882,d-62.7769))-13.7071,54.91-d);
          float deck=1.-smoothstep(-px,px,min(small,large));
          if(deck>0.){
            // 正射化した板目の周期は北側147mm、南側155mm前後。開口の支柱や植込みは別。
            float pitch=d<40.?.147:.155;
            float row=d/pitch;
            float gap=1.-smoothstep(.001,.0035+px,abs(fract(row+.5)-.5)*pitch);
            float joint=gap*min(1.,.004/px);
            float board=noise2(vec2(u*.058,floor(row)*1.73));
            float grain=sampleGrit.g-.5;
            // 254-0と254-1。北は正面の白い膜を望む端まで、板面の赤みと一枚ごとの明暗差が小さい。
            vec3 finish=d<40.?vec3(.388,.422,.507):vec3(.304,.285,.324);
            float variation=d<40.?.123:.24;
            mass=mix(mass,finish*(.965+variation*board+.11*grain*fine-.53*joint),deck);
          }
          // 255-0/1。蛇籠の足元から主線へ出る暗い石。点群での円弧と実写の外周を照合。蓋を描き込まない。
          vec2 cone=vec2(u-4.3222,d-49.6543);
          if(dot(cone,cone)<4.84){
            float clast=noise2(loc*11.3);
            float extent=length(cone)-1.9838+.036*clast;
            float rock=1.-smoothstep(-px,px,extent);
            float grain=noise2(vec2(u+d,u-d)*30.1);
            if(px<.033){
              vec4 stone=cobble(loc*.51);
              grain+=((.87+stone.y*.62)*smoothstep(-.064,.04,stone.w)-.73)*(1.-smoothstep(.01,.033,px));
            }
            vec3 dark=vec3(.285,.303,.371)*(.942+(.57*clast+.4*grain+.237*grit)*fine);
            mass=mix(mass,dark,rock);
          }
          // 253-1/2、257-1、260-2/3、261-4。白い砕石と長い縁、扉へ寄る小割、戸口の濃い床。
          float toe=19.51-.065*clamp((d-102.12)/5.,0.,1.);
          float shoulder=smoothstep(toe-px,toe+px,u);
          if(shoulder>0.){
            windBed=shoulder*field*smoothstep(.4,.89,n.y);
            // 260-2と261-4。管の切れ目の間に幅6枚、奥行き4枚と端の小割。外壁に接する両脇は既設範囲を維持。
            float door=abs(d-90.56);
            float entrance=1.-smoothstep(.915-px,.915+px,door);
            float threshold=1.-smoothstep(3.49-px,3.49+px,abs(d-90.72));
            float curb=1.-smoothstep(toe+.174-px,toe+.174+px,u+.079*entrance);
            float seam=abs(fract((d-(door<.915?89.645:89.801))/.305+.5)-.5)*.305;
            float joint=(1.-smoothstep(.001,.006+px,seam))*min(1.,.006/px);
            vec3 kerb=vec3(.759,.805,.891)*(dust+.082*grit*fine-.42*joint);
            // 253-2、261-3。砕石にかかる光と暗い隙間。路面から上がる一段の側面は別の明度にする。
            float stone=1.;
            if(px<.025&&curb<.999&&entrance<.999){
              vec4 peb=cobble(loc*1.11);
              float bit=.477+(.409+.343*peb.y)*smoothstep(-.052,.045,peb.w);
              stone=mix(1.069+.348*(bit-1.),1.,smoothstep(.004,.025,px));
            }
            float upright=1.-smoothstep(.22,.78,n.y);
            windBed+=field*curb*upright*2.09;
            shoulder=max(shoulder,upright*curb);
            vec3 gravel=vec3(.825,.911,1.016)*(dust+.181*grit*fine)*stone;
            vec3 apron=mix(gravel,kerb,curb);
            vec2 grid=abs(fract((vec2(u-21.,d-90.56))/.305+.5)-.5)*.305;
            float edge=(1.-smoothstep(.001,.005+px,min(grid.x,grid.y)))*min(1.,.005/px);
            apron=mix(apron,vec3(.774,.771,.84)*(dust-.276*edge+.078*grit*fine),entrance*(1.-curb));
            apron=mix(apron,vec3(.484,.456,.515)*(dust+.093*grit*fine),threshold*smoothstep(21.-px,21.+px,u));
            mass=mix(mass,apron,shoulder);
          }
          // 259-1/2/3、262-0/1。誘導帯の両側で種類が異なる。灰色の床面で直接刻む。
          if(d>84.47&&d<96.14&&u>7.3&&u<11.57){
            float au=clamp(.5*fwidth(u),.0005,.19),ad=clamp(.5*fwidth(d),.0005,.19);
            if(u>10.4){
              // 06OC95674A・3A。二つの角枠と6区間。途切れている場所をつながない。
              float dd=min(min(abs(d-85.5975)-.845,abs(d-87.6)-.5075),
                       min(min(abs(d-89.605)-.5025,abs(d-91.6075)-.515),min(abs(d-93.595)-.4975,abs(d-95.53)-.3525)));
              float ax=d<86.85?10.9625:d<88.6?10.9525:d<90.6?10.9475:10.9425;
              float dx=abs(u-ax);
              float cover=clamp((min(dx+au,.0455)-max(dx-au,-.0455))/(2.*au),0.,1.)*(1.-smoothstep(-ad,ad,dd));
              float axEnd=d<90.?10.972:10.952;
              float edge=max(abs(u-axEnd)-.346,min(abs(d-85.097),abs(d-95.53))-.348);
              float sm=max(au,ad);
              float rim=clamp((min(edge+sm,.005)-max(edge-sm,-.005))/(2.*sm),0.,1.);
              mass=mix(mass,vec3(.138,.138,.163)*dust,rim);
              float rails=1.-smoothstep(.001,.004+au,abs(dx-.014));
              rails*=min(1.,.003/au);
              mass=mix(mass,vec3(.069,.071,.087)*(.92+.16*grit*fine)+.121*rails,cover);
            }else if(u<8.69&&d>92.86&&d<94.21){
              // 262-0の太い横桟7本。細桟は投影後1画素未満で面積平均に戻す。
              vec2 e=vec2(u-8.022,d-93.548);
              float sm=max(au,ad);
              float edge=max(abs(e.x),abs(e.y));
              float surround=1.-smoothstep(.459-sm,.459+sm,edge);
              mass=mix(mass,vec3(.524,.447,.393)*(dust+.185*grit*fine),surround);
              float plate=1.-smoothstep(.363-sm,.363+sm,edge);
              float rods=abs(fract(e.y/.0151+.5)-.5)*.0151;
              float longBar=clamp((min(rods+ad,.0029)-max(rods-ad,-.0029))/(2.*ad),0.,1.);
              longBar=mix(longBar,.3841,smoothstep(.003,.00755,ad));
              float bars=abs(fract(e.x/.101+.5)-.5)*.101;
              float crossBar=clamp((min(bars+au,.0059)-max(bars-au,-.0059))/(2.*au),0.,1.);
              crossBar=mix(crossBar,.1168,smoothstep(.026,.05,au));
              float closed=max(crossBar,longBar);
              closed=mix(closed,.21,smoothstep(.35-sm,.35+sm,edge));
              mass=mix(mass,mix(vec3(.102,.121,.147),vec3(.603,.651,.698),closed),plate);
            }
          }
          mass*=1.-.081*smoothstep(104.,108.,d)*(1.-max(canvas,shoulder));
          base=mix(base,mass,field);
          n=normalize(mix(n,vec3(.0,1.,.0),field*.945*smoothstep(.4,.89,n.y)));
          chip=mix(chip,mix(.209,.092,max(deck,shoulder)),field);
          vitrified=mix(vitrified,mix(.105,.295,deck),field);
          futureSmooth=max(futureSmooth,field);
        }
      }`}
      // 181-0〜4、182-0〜4。コモンズ側の小割と案内台前で折れる粒状舗装。端は俯瞰の測線。
      if(woodland.r>0.||woodland.b>0.||(P.x>85.5&&P.x<122.5&&P.z> -105.&&P.z< -70.8&&P.y<.093)){
        float x=P.x,z=P.z;
        float west=1.-smoothstep(99.86,102.87,x);
        float useRoad=smoothstep(85.5,90.6,x)*smoothstep(-105.,-103.52,z)*(1.-smoothstep(-74.89,-70.8,z));
        useRoad*=1.-smoothstep(115.19,122.5,x);
        useRoad*=1.-smoothstep(.024,.093,P.y);
        useRoad*=1.-smoothstep(.02,.28,max(leafCover,green));
        float endZ=-87.07+.165*(x-108.);
        float westArm=west;
        float reach=westArm+(1.-westArm)*(1.-smoothstep(endZ-1.16,endZ+.19,z));
        useRoad*=reach;
        float joinRoad=woodland.r*(1.-max(leafCover,footpath));
        useRoad=max(useRoad,joinRoad);
        if(useRoad>.0){
          float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
          float fine=1.-smoothstep(.003,.018,px);
          float grain=noise2(P.xz*131.)*fine;
          vec2 e=z< -87.8?vec2(.95882,.28401):vec2(.98325,.18224);
          vec2 uv=vec2(dot(P.xz,e)/.078,dot(P.xz,vec2(-e.y,e.x))/.311);
          uv.y+=.25*mod(floor(uv.x)*3.,4.);
          vec2 seam=abs(fract(uv+.5)-.5)*vec2(.078,.311);
          float div=(1.-smoothstep(.0016-px,.0016+px,min(seam.x,seam.y)))*min(1.,.005/px);
          float key=fract(39.871*fract(dot(floor(uv),vec2(.081941,.033784))));
          vec3 unit=walkBlock*(.885+.111*key+.114*sampleGrit.r+.137*grain)*(1.-.30*div);
          if(joinRoad>0.)unit=woodsUnit(unit,floor(uv),px,div,joinRoad*(1.-smoothstep(85.5,90.6,x)));
          float path=x<100.699?-88.791-.694*(x-98.605):x<104.951?-90.244-.379*(x-100.699):x<107.183?-91.855-.0932*(x-104.951):-92.063-.446*(x-107.183);
          float coarse=smoothstep(path-px,path+px,z)*smoothstep(98.41,98.65,x)*(1.-smoothstep(110.42,111.95,x));
          coarse*=1.-smoothstep(-89.22,-88.48,z);
          vec3 stone=walkFine*(1.+.187*gritDelta.r+.097*gritDelta.b+.468*grain);
          vec3 finish=mix(unit,stone,coarse);
          base=mix(base,finish*(1.+rain*.12),useRoad);
          chip=mix(chip,mix(.067,.37,coarse),useRoad);
          vitrified=mix(vitrified,.128,useRoad);
          futureSmooth=max(futureSmooth,useRoad);
        }
        if(woodland.b>0.){
          float cover=woodland.b*(1.-max(leafCover,footpath));
          base=mix(base,woodsPebbles(P.xz,max(dp.x,dp.y),woodland.g),cover);
          chip*=1.-cover;
          vitrified=mix(vitrified,.046,cover);
        }
      }
      // 188-0/2、189-0/4、190-2/3。分岐から木格子前へ。実測範囲の端は周囲に戻す。
${forest?"":`      if(P.x>203.2&&P.x<298.7&&P.z> -125.4&&P.z< -81.2&&P.y<.091){
        vec2 p=P.xz-vec2(214.94,-94.1);
        float x=P.x,z=P.z;
        float s=dot(p,vec2(.947588,-.319496)),d=dot(p,vec2(.319496,.947588));
        float north=x<216.?-101.8-.208*(x-210.):x<225.?-103.048-.496*(x-216.):
          x<244.?-107.512-.062*(x-225.):-108.69+.104*(x-244.);
        float south=x<218.?-83.16+.07*(x-218.):x<235.?-83.16-.269*(x-218.):
          x<251.?-87.733-.046*(x-235.):-88.469-.25*(x-251.);
        // 190-0/1から191-0/1。木格子の裾の砂利と小割。上部の樹木と照明は動かさない。
        float garden=z-north;
        if(x>242.6){
          float a=max((z+107.38+.073*(x-247.))*.997,(z+108.11+.251*(x-257.))*.97);
          a=max(a,(z+108.863+.343*(x-260.))*.946);
          a=max(a,(z+111.264+.675*(x-267.))*.829);
          a=max(a,(z+113.289+1.263*(x-270.))*.621);
          a=max(a,(x-272.2+.386*(z+116.068))*.933);
          a=max(a,(x-273.47+.119*(z+119.358))*.993);
          a=max(a,x-273.88-.21*(z+122.8));
          garden=mix(garden,a,smoothstep(242.6,246.16,x));
          south=mix(south,-85.4+.152*(x-267.),smoothstep(251.53,266.39,x));
          // 193-0、3、4の実写の境。地図の脇、手前の角、木の衝立前で向きが変わる。
          if(x>248.3&&x<269.3){
            float join=smoothstep(248.3,251.04,x)*(1.-smoothstep(266.13,269.3,x));
            float edge=x<253.26?-88.55+.422*(x-253.26):x<255.47?-88.55+.286*(x-253.26):
              x<257.4?-87.918:x<259.96?-87.918+.224*(x-257.4):-87.345-.034*(x-259.96);
            south=mix(south,edge+1.02,join);
          }
        }
        float hedge=smoothstep(245.,248.,x);
        float spread=smoothstep(-1.35,.78,south-z)*smoothstep(203.2,207.31,x);
        spread*=smoothstep(-125.4,-123.53,z)*(1.-smoothstep(-82.34,-81.2,z));
        spread*=mix(smoothstep(-1.35,.78,garden),smoothstep(-3.21,-2.07,garden),hedge);
        // 191-2。既設の表土はbanks.jsのまま。リング直下は最初の柱列に戻す。
        if(x>260.1&&z< -109.97)spread*=smoothstep(-.611,-.284,garden);
        spread*=1.-smoothstep(305.92,308.01,r);
        spread*=(1.-smoothstep(.028,.091,P.y))*(1.-smoothstep(.028,.269,max(leafCover,green)));
        if(spread>.0){
          // 15方向の短辺の周期。角度は断続する排水線と異なる。
          float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
          vec2 e=vec2(.9563,.2924);
          vec2 uv=vec2(dot(p,e)/.077,dot(p,vec2(-e.y,e.x))/.309);
          uv.y+=.25*mod(floor(uv.x)*3.,4.);
          vec2 seam=abs(fract(uv+.5)-.5)*vec2(.077,.309);
          float joint=(1.-smoothstep(.0016-px,.0016+px,min(seam.x,seam.y)))*min(1.,.0048/px);
          float grain=noise2(P.xz*127.)*(1.-smoothstep(.003,.018,px));
          vec2 id=floor(uv);
          float key=fract(47.34*fract(dot(id,vec2(.06711,.005837))+.0237*mod(id.x*id.y,19.)));
          vec3 unit=walkBlock*(.81+.256*key+(.5-key)*.048*smoothstep(255.,267.,x)+.134*sampleGrit.r+.153*grain)*(1.-.371*joint);
          // 分岐直下と灯柱前で読める格子の割込み。遮蔽で追えない中間は足さない。
          float gap=2.,crossing=2.;
          if(s> -7.2&&s<16.14){
            gap=s<1.?abs(s-.072)-.522:min(abs(s-6.197)-.488,abs(s-8.128)-.502);
            if(s< -1.0)gap=min(abs(s+2.046)-.534,abs(s+4.14)-.533);
            if(s>9.1)gap=min(abs(s-10.043)-.516,min(abs(s-12.061)-.506,min(abs(s-14.028)-.494,abs(s-15.568)-.244)));
            crossing=d-mix(.957,.903,smoothstep(1.,5.5,s));
          }else if(s>36.88&&s<48.5){
            gap=min(abs(s-42.143)-.482,abs(s-40.113)-.502);
            if(s<39.2)gap=abs(s-38.134)-.488;
            if(s>43.)gap=min(abs(s-44.023)-.462,min(abs(s-45.913)-.458,abs(s-47.916)-.461));
            crossing=d-9.301;
          }else if(s>22.8&&s<24.1){
            gap=abs(s-23.432)-.426;
            crossing=d-9.264;
          }
          if(gap<px&&abs(crossing)<px+.021){
            float strip=(1.-smoothstep(-px,px,max(gap,abs(crossing)-.019)))*min(1.,.032/px);
            float bars=smoothstep(.27,.48,abs(fract(crossing*77.)-.5))*(1.-smoothstep(.002,.011,px));
            unit*=1.-strip*(.539-.319*bars);
          }
          if(x>245.){
            float gravel=hedge*(1.-smoothstep(-px,px,garden));
            float grit=noise2(P.xz*65.);
            vec3 stone=vec3(.593,.493,.474)*(.697+.348*sampleGrit.r+.201*grit+.516*grain);
            unit=mix(unit,stone,gravel);
            // 191-2・192-3。3本の放射断面で赤青差が変わる半径302.5〜302.7m。
            float walk=smoothstep(-px,px,r-302.57);
            // 191-2から470-3へ向かう同じ細粒の通路。灰色の灯影は日照に従う。
            vec3 roadTone=ringFine*(.875+.173*sampleGrit.g+.057*grit+.24*grain);
            unit=mix(unit,roadTone,walk);
          }
          base=mix(base,unit*(1.+rain*.118),spread);
          chip=mix(chip,.068,spread);
          vitrified=mix(vitrified,.159,spread);
          futureSmooth=max(futureSmooth,spread);
        }
      }
      // 217-0・4、218-1。茅葺の外構。樽の列と入口を基準に長辺を通路側へ向ける。
      if(P.x> -73.5&&P.x< -39.6&&P.z>37.1&&P.z<54.6&&abs(P.y)<.071){
        vec2 q=P.xz-vec2(-53.232033,47.4823);
        vec2 st=vec2(.526975*q.x-.849881*q.y,.849881*q.x+.526975*q.y);
        float x=P.x,z=P.z,mart=.85258*(x+37.692)+.5226*(z-35.604);
        float stop=z<52.231?mart+.807:x+48.83+.72*(z-52.231);
        float side=min(-stop,54.42+.235*(x+50.406)-z);
        float aa=clamp(.51*max(dp.x,dp.y),.001,.092);
        float apron=smoothstep(-aa,aa,side)*max(smoothstep(-.093,.015,st.y),smoothstep(48.22,48.46,z-.235*(x+50.406)));
        apron*=smoothstep(-73.45,-70.38,x)*smoothstep(37.12,38.77,z);
        apron*=1.-smoothstep(.018,.18,max(green,leafCover));
        if(apron>.0){
          vec2 cell=(st-vec2(1.74,.08))/vec2(.15,.30);
          float key=fract(sin(dot(floor(cell),vec2(13.152,41.623)))*1379.176);
          vec2 gap=abs(fract(cell+.5)-.5)*vec2(.15,.30);
          vec2 spread=max(.52*fwidth(st),vec2(.0001));
          vec2 seam=(1.-smoothstep(max(vec2(0.),.00175-spread),.0024+spread,gap))*min(vec2(1.),.0025/spread);
          float tone=.918+.154*sampleGrit.r+.117*(key-.5)*(1.-smoothstep(.025,.092,aa))-.43*max(seam.x,seam.y);
          base=mix(base,vec3(.563,.524,.55)*tone,apron);
          chip=mix(chip,.077,apron);
          vitrified=mix(vitrified,.155,apron);
          // 217-0・1。既存の散乱光を軒下にも。日向と夜間は加算しない。
          workPale=max(workPale,.792*apron);
          futureSmooth=max(futureSmooth,apron);
        }
      }
      // 204-2・205-3・206-3。茅葺の南の細粒面と小割との見切り。06OC95980C・981C。
      if(P.x< -49.8&&P.x> -75.3&&P.z>48.37&&P.z<72.0&&abs(P.y)<.071){
        vec2 side=P.xz-vec2(-50.406,54.42);
        float north=side.y-.235*side.x;
        float east=-side.x-.302*min(11.57,side.y)-.078*max(.0,side.y-11.57);
        float south=71.644+.245*(P.x+53.)-P.z;
        float aa=clamp(.52*max(dp.x,dp.y),.001,.077);
        float part=smoothstep(-aa,aa,min(east,min(north,south)))*smoothstep(-75.3,-72.43,P.x);
        part*=1.-smoothstep(.018,.184,max(leafCover,green));
        float grit=noise2(P.xz*132.)-.5;
        vec3 gray=walkFine*(1.+.205*gritDelta.r+.232*grit*(1.-smoothstep(.004,.027,aa)));
        base=mix(base,gray*(1.+rain*.078),part);
        chip=mix(chip,.091,part);
        vitrified=mix(vitrified,.129,part);
        futureSmooth=max(futureSmooth,part);
      }
      // X06。219-0・220-1・221-0の真砂土。北端は二段折れ、東は通りに沿って南へ少し開く。
      if(P.x> -78.1&&P.x< -55.16&&P.z>65.1&&P.z<103.67&&abs(P.y)<.071){
        float x=P.x,z=P.z;
        float halfW=.214;
        float east=-55.742-.0265*(z-73.)-x;
        float north=(z-69.821-.245*(x+60.57))*.9713;
        float south=102.668+.021*(x+57.)-z;
        float reach=x+60.57;
        float kink=(z-69.821-1.82*reach)*.4815;
        float inner=(z-71.642-.245*(x+59.57))*.9713;
        float across=max(inner,min(kink,north));
        float side=min(east,min(north,south));
        float aa=clamp(.47*max(dp.x,dp.y),.001,.081);
        float blend=smoothstep(-aa,aa,side+halfW)*smoothstep(-78.07,-75.3,x);
        blend*=1.-smoothstep(.018,.18,max(leafCover,green));
        if(blend>.0){
          float grit=(noise2(P.xz*103.3)-.5)*(1.-smoothstep(.003,.038,aa));
          float speck=(noise2(P.xz*17.9)-.5)*(1.-smoothstep(.019,.15,aa));
          vec3 soil=vec3(.699,.647,.688)*(.885+.22*sampleGrit.r+.142*grit+.051*speck);
          float channel=min(min(east,south),across);
          float along=channel==east?z:channel==south?x:across==kink?.4815*(x+1.82*z):.9713*(x+.245*z);
          float drain=abs(channel)-halfW;
          // 北東の直交端。二枚組脇の切り欠き。蓋の模様や個別器具は別管理。
          float branch=x+56.72+.245*(z-70.76);
          float fin=max(abs(branch)-(north<.67?.339:.235),max(-north,inner));
          if(fin<drain){
            drain=fin;
            channel=branch;
            along=north;
          }
          float edge=1.-smoothstep(-aa,aa,drain);
          float rim=smoothstep(-.028-aa,-.021+aa,drain);
          float bar=1.-smoothstep(.004,.010+aa,abs(fract(channel/.104+.5)-.5)*.104);
          float slit=1.-smoothstep(.002,.005+aa,abs(fract(along/.023)-.5)*.023);
          float strip=.91+.23*bar*(1.-smoothstep(.005,.033,aa))+(.49-slit)*.32*(1.-smoothstep(.002,.013,aa));
          vec3 border=vec3(.493,.553,.684)*(strip+.152*rim);
          base=mix(base,mix(soil,border,edge)*(1.+rain*.084),blend);
          chip=mix(chip,.062,blend);
          vitrified=mix(vitrified,.032+.53*edge,blend);
          workPale=max(workPale,.908*blend*(1.-.65*edge));
          futureSmooth=max(futureSmooth,blend);
        }
      }
      // 193-0/2/3/4 と194。小割から目地のない粒面へ。断続する暗線は2つの画角群で追える範囲。
      // east-stage.jsの最初の路面は+260mmまで同じ舗装。客席、段鼻、木床、弾性舗装は別材質。
      if(P.x>231.5&&P.x<303.&&P.z> -92.14&&P.z<52.&&P.y<.263){
        float x=P.x,z=P.z;
        float px=clamp(.58*max(dp.x,dp.y),.0011,.063);
        float edge=x<253.26?-88.55+.422*(x-253.26):x<255.47?-88.55+.286*(x-253.26):
          x<257.4?-87.918:x<259.96?-87.918+.224*(x-257.4):-87.345-.034*(x-259.96);
        float apron=smoothstep(-px,px,z-edge);
        // 194-1/2/3・195-0/1/2。テント、丸い屋根、地図の前まで。画面の陰を地面に重ねない。
        float reach=smoothstep(-87.28,-79.95,z);
        float hold=smoothstep(mix(244.2,231.5,reach),mix(249.93,237.9,reach),x);
        hold*=(1.-smoothstep(mix(267.45,277.1,reach),mix(273.1,283.6,reach),x));
        // 195と196。客席横からテントの背面へ。同じ粒面の見える範囲を南へつなぐ。
        float southEnd=smoothstep(236.2,246.18,x)*(1.-smoothstep(275.8,282.1,x));
        hold*=(1.-smoothstep(-60.28+13.78*southEnd,-52.36+10.79*southEnd,z))*smoothstep(-92.14,-91.18,z);
        // 197の柱間から198の青いコーン、199の案内、200の遊具の切り欠きまで。
        float walk=playReach*(1.-smoothstep(-playAA,playAA,r-playEdge));
        // 197-2、468-1から469-1/2。木の衝立の側で列の敷石が折れ、昇降路の下の小割に接続。
        float northRow=0.;
        if(!mapped&&!measuredWest&&z< -61.9&&x>276.&&(P.y<.068||eastApron)){
          float inner=299.18+.114*clamp(-z-62.,0.,7.)-.39*max(0.,-z-69.);
          float openEdge=min(r-inner,302.57-r);
          northRow=smoothstep(-px,px,min(openEdge,-61.95-z));
        }
        hold=max(max(hold,walk),northRow);
        // 197-2の小割とリングの細粒面は同じ半径で止める。
        if(x<252.||z< -76.)hold*=1.-smoothstep(.022,.078,P.y);
        hold*=1.-smoothstep(.019,.197,max(leafCover,green));
        if(hold>.0){
          vec2 local=P.xz-vec2(262.7714,-89.3657);
          float s=dot(local,vec2(-.25573,.96679));
          float off=dot(local,vec2(.96679,.25573));
          // 195-1と195-4の間。06OC95893B、94Bの反射強度で14番を含む3〜17番を確認。
          float line=0.;
          if(s>5.){
            vec2 q=P.xz-vec2(262.9138,-89.35454);
            s=dot(q,vec2(-.285863,.958271));
            off=dot(q,vec2(.958271,.285863));
            if(s<34.61&&abs(off)<px+.03){
              float distanceAlong=abs(s-2.00051*floor(s/2.00051+.5))-.49;
              line=(1.-smoothstep(-px,px,max(distanceAlong,abs(off)-.0275)))*min(1.,.03/px);
            }
          }else if(s> -2.53&&abs(off)<px+.022){
            float distanceAlong=abs(s-1.9881*floor(s/1.9881+.5))-.492;
            line=(1.-smoothstep(-px,px,max(distanceAlong,abs(off)-.017)))*min(1.,.025/px);
          }
          if(apron+line>0.){
            float pebble=noise2(P.xz*174.)-.5;
            vec3 unit=walkFine*(1.+.211*gritDelta.r+.343*pebble*(1.-smoothstep(.004,.021,px)));
            // 197-2/3/4の敷き分け。影の明暗とは分離し、既存の接地面の材質を変える。
            float a=road.x,b=road.y;
            float cut=263.012-.074*min(b+133.56,0.)+.126*clamp(b+133.56,0.,4.75)+.46*max(b+128.81,0.);
            // 影と夕方の色は照明から得る。青い弾性舗装とは別の細粒面。
            unit=mix(unit,walkChip,walkRise);
            float corner=clamp((a-267.)*.125,0.,1.);
            float finish=-119.169+2.219*corner*corner;
            float stop=max(cut-a,b-finish);
            float pavers=max(northRow,1.-smoothstep(-px,px,stop));
            if(pavers>.0){
              vec2 tile=road/vec2(.07524,.300);
              tile.y+=fract(floor(tile.x)*.5);
              vec2 gap=abs(fract(tile+.5)-.5)*vec2(.07524,.300);
              vec2 w=max(fwidth(road)*.53,vec2(.0003));
              vec2 joint=(1.-smoothstep(max(vec2(0.),.0012-w),.0021+w,gap))*min(vec2(1.),.0022/w);
              float tone=1.+.29*(noise2(floor(tile)*.857)-.5)*(1.-smoothstep(.013,.061,w.x));
              vec3 block=walkBlock*tone*(1.+.39*gritDelta.r)*(1.-.535*max(joint.x,joint.y));
              unit=mix(unit,block,pavers);
            }
            // 197-4と200-2の断続溝。パラソル列の下で見えない区間は延長しない。
            if(abs(a-262.69)<.28&&(b< -120.78||b> -110.22)){
              float t=b< -120.78?b+129.635:b+109.447;
              float dc=a-262.765+.00655*(b+129.635);
              float ds=abs(t-1.986*floor(t/1.986+.5))-.49;
              float clip=max(-.51-t,t-(b< -120.78?8.445:7.685));
              line=max(line,(1.-smoothstep(-px,px,max(max(ds,clip),abs(dc)-.0175)))*min(1.,.025/px));
            }
            vec3 face=mix(base,unit*(1.+rain*.095),apron);
            face*=1.-line*(.581+.132*sampleGrit.g);
            base=mix(base,face,hold);
            chip=mix(chip,mix(.105,.31,walkRise*(1.-pavers)),hold*apron);
            vitrified=mix(vitrified,.101,hold*apron);
            futureSmooth=max(futureSmooth,hold*apron);
          }
        }
      }
      // 183-2/3/4、184-2。ヨルダン館向かいで折れる白い砂利の外端。樹床の高さは変えない。
      // 185-0・4、186-1・2。竹の座面をまたいで曲がる小割と粒面。白い縁は南の裾だけに限る。
      bool atPeru=P.x>=121.45&&P.x<165.74&&P.z> -99.47&&P.z< -72.75;
      if(((P.x>96.95&&P.x<121.45&&P.z> -89.51&&P.z< -73.1)||atPeru)&&P.y<.12){
        float x=P.x,z=P.z;
        vec2 line=x<101.7700+clamp((z+80.1950)*(-0.8297518),-.34,.34)?vec2(-80.8050+(0.3910256)*(x-100.2100),0.931331):
          x<102.7100+clamp((z+78.6900)*(-0.7035913),-.34,.34)?vec2(-80.1950+(1.6010638)*(x-101.7700),0.529746):
          x<104.7000+clamp((z+78.2580)*(0.1110472),-.34,.34)?vec2(-78.6900+(0.2170854)*(x-102.7100),0.977238):
          x<106.3400+clamp((z+79.0200)*(0.1351810),-.34,.34)?vec2(-78.2580+(-0.4646341)*(x-104.7000),0.906888):
          x<107.8480+clamp((z+78.7670)*(0.1438456),-.34,.34)?vec2(-79.0200+(0.1677719)*(x-106.3400),0.986217):
          x<111.2200+clamp((z+80.4040)*(0.3549683),-.34,.34)?vec2(-78.7670+(-0.4854686)*(x-107.8480),0.899595):
          x<113.4300+clamp((z+80.9220)*(0.2357782),-.34,.34)?vec2(-80.4040+(-0.2343891)*(x-111.2200),0.973613):
          vec2(-80.9220+(-0.2371681)*(x-113.4300),0.973009);
        float side=(z-line.x)*line.y;
        // 184-3。角から北側へ曲がる帯。地面は0.1m格子と正面の両端を照合。
        float span=smoothstep(99.95,100.54,x)*(1.-smoothstep(120.31,121.45,x));
        float back=0.;
        if(x>115.24||z< -82.33){
          float east=x<116.19?-81.351-.293*(x-115.24):x<118.?-81.629+.114*(x-116.19):-81.423-.517*(x-118.);
          float north=x<117.27?-86.132:x<118.19?-86.132+.709*(x-117.27):-85.48+.369*(x-118.19);
          float end=x-119.913-.047*(z+83.51);
          float corner=max((north-z)*(1.-.184*smoothstep(117.03,117.47,x)+.122*smoothstep(117.97,118.41,x)),end);
          back=(1.-smoothstep(-84.06,-83.22,z));
          if(x>115.24)side=mix(side,max((z-east)*(.961-.073*smoothstep(117.73,118.31,x)),corner),smoothstep(115.24,115.64,x));
          span*=smoothstep(-87.9,-87.22,z);
          span*=mix(1.,smoothstep(115.92,116.48,x),back);
        }
        // 182-0・1の西側と181-3・2の案内から腰掛けまで。旧南側の計測線に接続。
        bool backEdge=x<116.48&&(x<100.54||z< -83.22);
        if(backEdge){
          float rim=x<101.98?-88.947+.19*(x-98.465):
            x<107.1?-88.279+.195*(x-101.98):
            x<111.4?-87.28+.204*(x-107.1):-86.403+.05658*(x-111.4);
          float west=max((98.465-.314*(z+88.947)-x)*.954,
                         (97.37+.626*(z+85.46)-x)*.848);
          float up=max(west,(rim-z)*.982);
          float joinZ=-80.805+.3910256*(x-100.21);
          float outSide=max(up,(z-joinZ)*.931331);
          float seq=smoothstep(115.98,116.48,x);
          if(z> -83.22)seq=smoothstep(100.17,100.54,x);
          side=mix(outSide,side,seq);
          span=mix(1.,span,seq)*(1.-smoothstep(.04,.358,side));
        }
        if(atPeru){
          // 06OC95883E・93A。地表の緑が途切れる位置と実写の折れから。内側の植栽は保持。
          float lip=x<123.65?-85.936-.065*(x-123.05):
            x<126.54?-85.975-.382*(x-123.65):
            x<130.42?-87.079-.205*(x-126.54):
            x<134.59?-87.874+.53*(x-130.42):
            x<135.78?-85.664+.096*(x-134.59):
            x<142.06?-85.55-.136*(x-135.78):-86.404-.234*(x-142.06);
          // 186-2。折れの手前は土側からの離れを反射格子に合わせる。東端では外形の確度が下がる。
          lip-=.138*smoothstep(133.01,134.18,x)*(1.-smoothstep(138.41,141.62,x));
          float tip=122.747-.146*(z+86.5)-x;
          side=max((z-lip)*.974,tip);
          // 186-4・0。白い縁が幅を狭め、足元灯の先で曲がる。植込みを越える道は幕の前まで。
          // 187-2。足元灯から北の折れと、コモンズA前の蓋を挟む小割。実測のある範囲で戻す。
          float endEast=x-149.487+1.154*clamp(z+89.019,0.,.866)+.321*min(0.,z+89.019);
          float turn=max(endEast*mix(.952,.655,smoothstep(-89.137,-88.901,z)),-90.892+.10*(x-150.09)-z);
          if(x>145.3)side=max(side,mix(x-149.681+.57*clamp(z+88.86,0.,.77),turn,smoothstep(145.3,147.11,x)));
          span=smoothstep(121.45,122.15,x)*(1.-smoothstep(163.81,165.74,x));
          span*=mix(smoothstep(-89.7,-88.28,z),smoothstep(-99.47,-97.9,z),smoothstep(145.55,147.42,x));
          if(x<122.56)side=max(side,z+86.29);
        }
        float px=clamp(.62*max(dp.x,dp.y),.0009,.074);
        float band=atPeru?mix(.302,.237,smoothstep(131.,135.,x)):mix(.317,.357,smoothstep(108.3,111.5,x));
        // 184-3・185-2。左右の測線から離れる中間で旧舗装に戻らないよう、同じ粒面をつなぐ。
        float through=0.;
        if(x>119.94&&x<122.44){
          through=smoothstep(119.94,120.31,x)*(1.-smoothstep(122.15,122.44,x));
          through*=smoothstep(-87.19,-86.13,z)*(1.-smoothstep(-81.38,-80.62,z));
          span=mix(span,1.,through);
        }
        if(backEdge){
          float width=mix(.237,.19,smoothstep(-85.42,-84.28,z));
          width=mix(width,.305,1.-smoothstep(-88.58,-87.49,z));
          float blend=max(smoothstep(115.45,116.48,x),smoothstep(-81.76,-80.81,z));
          band=mix(width,band,blend);
        }
        float d=side+band;
        float fade=span*(1.-smoothstep(.044,.12,P.y));
        // 土に戻る側は舗装が露出する低部だけ。植栽の密度・草丈・根元には変更を加えない。
        float borderFade=1.-smoothstep(.045,.42,max(leafCover,green));
        float soil=smoothstep(-.027,.022,-d);
        float contact=1.-smoothstep(.657,1.06,-d);
        fade*=contact*mix(1.,borderFade,soil)*(1.-smoothstep(-74.68,-73.1,z));
        if(!backEdge&&x<115.24&&z< -82.33)fade*=smoothstep(-83.39,-82.33,z);
        if(fade>0.){
          float joint=1.-smoothstep(-px,px,side);
          float fine=1.-smoothstep(.003,.018,px);
          float grain=noise2(P.xz*131.)*fine;
          // 両側の小割。長辺の向きを183-2と183-4の横目地から別々に取る。
          vec2 e=x<105.33?vec2(.93789,.34694):vec2(.9799,.19947);
          if(atPeru)e=vec2(.95372,.3007);
          vec2 cm=vec2(dot(P.xz,e)/.078,dot(P.xz,vec2(-e.y,e.x))/.311);
          cm.y+=.25*mod(floor(cm.x)*3.,4.);
          vec2 seam=abs(fract(cm+.5)-.5)*vec2(.078,.311);
          float div=(1.-smoothstep(.0016-px,.0016+px,min(seam.x,seam.y)))*min(1.,.005/px);
          float key=fract(57.38*fract(dot(floor(cm),vec2(.06711,.005837))));
          vec3 unit=walkBlock*(.804+.173*key+.19*sampleGrit.r+.18*grain)*(1.-.49*div);
          // 183-4。粒状の歩道と小割の間。反対側の続きは画面外。
          float stop=x<109.47?-77.14+.403*(x-107.49):-76.34-.148*(x-109.47);
          float grey=smoothstep(105.5,106.07,x)*max(step(116.,x),1.-smoothstep(stop-px,stop+px,z));
          float nearGate=(1.-smoothstep(109.4,111.1,x));
          float lane=1.-smoothstep(mix(1.78,3.98,nearGate),mix(3.19,5.90,nearGate),side);
          float onPath=fade*max(lane,through);
          vec3 course=walkFine*(1.+.193*gritDelta.r+.086*gritDelta.b+.46*grain);
          if(atPeru){
            float arc=x<129.258?-79.031-.223*(x-129.258):
              x<130.981?-79.031-.351*(x-129.258):
              x<132.85?-79.636-.519*(x-130.981):-80.606-.79*(x-132.85);
            float bend=z> -83.24?135.092-.307*(z+82.15):135.427-.687*(z+83.24);
            float jointLine=max((z-arc)*.844,(x-bend)*.917);
            grey=1.-smoothstep(-px,px,jointLine);
            float tent=clamp(.214*(x-144.),0.,2.91);
            onPath=fade*(1.-smoothstep(-76.91-tent,-74.65-tent,z))*(1.-smoothstep(.052,.31,max(leafCover,green)));
            vec2 cell=floor(cm);
            float tile=fract(47.341*fract(dot(cell,vec2(.057913,.072719))+.0339*mod(cell.x*cell.y,17.)));
            unit=walkBlock*(1.+.267*(tile-.5)+.172*gritDelta.r+.16*grain)*(1.-.38*div);
            course=walkFine*(1.+.146*gritDelta.r+.067*gritDelta.b+.421*grain);
            unit*=1.-.226*(1.-smoothstep(.002,.002+px,abs(jointLine)))*min(1.,.006/px);
            // 186-4。幕の下から日向へ同じ小割が続く。照明と影は敷材を決めた後に計算。
            if(x>145.4&&z< -81.63){
              // 187-3・4。細い暗線と反射。太い柱の影を路面に固定しない。蓋と路面サインは別描画。
              if(x>153.06&&x<163.92){
                float gap=x<154.034?abs(x-153.404)-.266:x<155.903?abs(x-154.928)-.499:
                  x<157.976?abs(x-156.938)-.574:x<160.04?abs(x-158.983)-.547:
                  x<162.038?abs(x-161.012)-.489:abs(x-163.177)-.618;
                float edge=x<155.903?-89.396+.116*(x-153.163):-88.99+.109*(x-156.365);
                float groove=(1.-smoothstep(-px,px,max(gap,abs(z-edge)-.019)))*min(1.,.030/px);
                unit*=1.-groove*mix(.571,.109,smoothstep(155.37,157.12,x));
              }
            }
          }
          vec3 material=mix(unit,course,grey);
          if(side<px+.032){
            // 骨材の角・陰と細い内外の見切り。描画素より小さい距離では平均色へ移行。
            vec2 uv=P.xz*vec2(32.3,35.7);
            vec2 anchor=floor(uv),part=uv-anchor;
            float near2=2.,next2=2.,tone=.45;
            vec2 offset=vec2(0.);
            if(fine>.01){
              for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
                vec2 k=vec2(float(i),float(j));
                float seed=fract(dot(anchor+k,vec2(.06711056,.00583715)));
                vec2 r=.106+.788*fract(seed*vec2(51.8241,103.122));
                vec2 delta=part-(k+r);
                float sq=dot(delta,delta);
                if(sq<near2){next2=near2;near2=sq;tone=r.x;offset=delta;}
                else next2=min(next2,sq);
              }
            }
            float gap=sqrt(next2)-sqrt(near2);
            float pebble=smoothstep(.009,.124,gap);
            float speck=fine*(pebble*(.537+.533*tone)-.655);
            vec3 rock=vec3(.526,.525,.583)*(.839+.24*sampleGrit.b+.27*grain+speck);
            if(atPeru)rock*=mix(vec3(.856,.827,.788),vec3(1.04,.974,.916),smoothstep(147.52,149.22,x));
            if(backEdge)rock*=mix(vec3(.811,.843,.926),vec3(1.),max(smoothstep(-81.9,-80.81,z),smoothstep(115.65,116.48,x)));
            float outline=1.-smoothstep(.006-px,.006+px,min(abs(side),abs(d)));
            n=normalize(n+vec3(offset.x,0.,offset.y)*(.54*pebble*joint*onPath*fine*(1.-soil)));
            material=mix(material,rock,joint);
            vec3 earth=(atPeru?vec3(.25,.201,.176):vec3(.277,.231,.217))*(.733+.441*sampleGrit.b+.281*grain);
            material=mix(material,earth,soil);
            material*=1.-.535*outline*min(1.,.012/px);
          }
          vitrified=mix(vitrified,mix(.128,.363,soil),onPath);
          // 雨が降ると暗くなる骨材。環境の照り返しは既存の wetFinish を使う。
          material*=1.+rain*(.142-.084*joint)*(1.-soil);
          base=mix(base,material,onPath);
          chip=mix(chip,mix(.067,.369,grey)*(1.-joint),onPath);
          futureSmooth=max(futureSmooth,onPath);
        }
      }
      // クラゲ館北の入口。19-4・19-0の白い点の列とゴム製のクラゲガイド、06OC95981Dの色境に接する園路。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x> -6.7&&P.x<8.2&&P.z>81.2&&P.z<90.5){
        float x=P.x,z=P.z,aa=clamp(.74*max(dp.x,dp.y),.001,.083);
        float across=(z-86.13539-.240696*(x+3.))*.97223;
        float front=smoothstep(-aa,aa,across);
        float field=smoothstep(-6.7,-5.1,x)*(1.-smoothstep(5.7,8.2,x));
        field*=smoothstep(82.4,84.2,z)*(1.-smoothstep(89.3,90.5,z));
        field*=(1.-smoothstep(1.48,1.83,across))*(1.-max(green,leafCover));
        field*=max(1.-smoothstep(.16,.57,-across),smoothstep(-3.1,-1.7,x)*smoothstep(82.4,85.6,z));
        if(field>.0001){
          float ramp=smoothstep(-aa,aa,min(x+4.59+.263*(z-85.76),-x-.548-.946*(z-86.917)));
          vec2 fromSign=P.xz-vec2(-.567,87.618);
          float bed=(1.-smoothstep(.884-aa,.884+aa,length(fromSign*vec2(.944,1.042))))*(1.-ramp);
          vec3 granular=walkFine*(1.+.174*gritDelta.b+.222*noise2(P.xz*128.)*(1.-smoothstep(.005,.03,aa)));
          vec3 smoothPath=vec3(.488,.506,.606)*(.965+.07*sampleGrit.b);
          vec3 guideBed=vec3(.427,.386,.388)*(.925+.154*sampleGrit.r+.251*noise2(P.xz*37.));
          float wi=0.;
          if(x> -1.67&&x<.49&&z>86.75&&z<88.6){
            // 白い点は2方向から逆投影、10×5個。誘導マットは実写と点群で対応した10枚だけ個別に配置。
            vec2 dc=P.xz-vec2(-1.096655,87.222991);
            vec2 v=vec2(dot(dc,vec2(-0.715125,0.698997)),dot(dc,vec2(-0.698997,-0.715125)));
            vec2 spacing=vec2(0.056078,0.058902);
            vec2 cell=clamp(floor(v/spacing+vec2(5.,2.5))-vec2(4.5,2.),vec2(-4.5,-2.),vec2(4.5,2.));
            vec2 delta=v-cell*spacing;
            float dome=length(delta);
            wi=(1.-smoothstep(.0115-aa,.0115+aa,dome))*min(1.,.012/aa);
            if(wi>.001){
              vec2 offset=vec2(-0.715125*delta.x-0.698997*delta.y,0.698997*delta.x-0.715125*delta.y);
              n=normalize(n+vec3(offset.x,0.,offset.y)*wi*(45.*(1.-smoothstep(.004,.015,aa))));
              smoothPath=mix(smoothPath,vec3(.614,.626,.697),wi);
            }
            if(bed>0.){
              vec2 mark,lane;
              float inset=1.;
              mark=vec2(x-(0.0163),z-87.8224); lane=vec2(0.83381,-0.55205);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0413,0.0317),0.))-0.0517);
              mark=vec2(x-(-0.0733),z-87.6367); lane=vec2(0.03870,-0.99925);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0608,0.0260),0.))-0.0425);
              mark=vec2(x-(0.0682),z-87.4724); lane=vec2(0.44837,0.89385);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0550,0.0270),0.))-0.0441);
              mark=vec2(x-(-0.1419),z-87.3749); lane=vec2(0.57950,0.81497);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0567,0.0255),0.))-0.0416);
              mark=vec2(x-(-0.1151),z-87.1268); lane=vec2(0.75869,0.65145);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0564,0.0264),0.))-0.0431);
              mark=vec2(x-(-0.3667),z-87.2185); lane=vec2(0.80520,0.59301);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0604,0.0318),0.))-0.0519);
              mark=vec2(x-(-0.4608),z-87.0047); lane=vec2(0.99047,0.13775);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0579,0.0285),0.))-0.0464);
              mark=vec2(x-(-0.6314),z-87.1940); lane=vec2(0.98721,-0.15943);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0547,0.0311),0.))-0.0508);
              mark=vec2(x-(-0.9890),z-87.9088); lane=vec2(0.88769,0.46044);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0426,0.0277),0.))-0.0453);
              mark=vec2(x-(-1.0716),z-87.6952); lane=vec2(0.83915,0.54390);
              inset=min(inset,length(max(abs(vec2(dot(mark,lane),dot(mark,vec2(-lane.y,lane.x))))-vec2(0.0558,0.0245),0.))-0.0399);
              float rim=1.-smoothstep(-aa,aa,inset);
              guideBed=mix(guideBed,mix(vec3(.202,.243,.341),vec3(.133,.168,.247),smoothstep(.73,.96,-x))*(.903+.185*sampleGrit.g),rim);
              guideBed*=1.-.256*(1.-smoothstep(.002-aa,.002+aa,abs(inset)))*min(1.,.004/aa);
            }
          }
          float path=max(ramp,bed);
          vec3 apron=mix(smoothPath,guideBed,bed);
          vec3 gravel=vec3(.372,.382,.436)*(.692+.546*sampleGrit.g+.352*noise2(P.xz*55.));
          vec3 finish=mix(granular,mix(gravel,apron,path),front);
          base=mix(base,finish,field);
          n=normalize(mix(n,vec3(0.,1.,0.),field*(1.-wi)*.858));
          chip=mix(chip,mix(.314,mix(.481,.086,path),front)*(1.-wi),field);
          futureSmooth=max(futureSmooth,field);
          workPale=max(workPale,.303*field);
        }
      }
      // 10-0/4、11-0〜4、12-2〜4。クウェートの明るい縁からブラジルの前の横断へ。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>78.&&P.x<157.&&P.z>87.&&P.z<151.5){
        float x=P.x,z=P.z,aa=clamp(.74*max(dp.x,dp.y),.0012,.103);
        float west=clamp((x-78.)/7.86,0.,1.);
        float lip=z-80.25-.24624*(x-45.)+.097;
        float north=x<94.34?lip:z-92.303-.338*(x-94.34)-.339*max(0.,x-113.52);
        float south=115.84+.283*(x-94.83)+.187*max(0.,x-99.95);
        // 12-1・13-1/2。団体休憩所と黒い囲いの間から赤い席、売店の前へ。
        // 14-1/2/3、逆向き15-2。広場から売店の見切り、折れから隣棟の手前まで。
        float lip23=(144.73325+.842664*(z-122.)-x)*.764701-.219915*max(0.,z-131.28);
        float along23=z-.644387*min(0.,lip23);
        float seam23=smoothstep(118.15,119.89,along23)*(1.-smoothstep(132.43,133.24,along23));
        // 手前の縁は連続。奥は低い点の明暗と欠測域から、入口と売店を別々に制限。
        float extent23=mix(7.6,5.7,smoothstep(122.6,124.9,along23));
        extent23=mix(extent23,2.84,smoothstep(124.9,126.22,along23));
        extent23-=1.32*smoothstep(127.5,129.58,along23);
        extent23+=1.77*smoothstep(129.98,131.32,along23);
        float floor23=seam23*(1.-smoothstep(.624*extent23,extent23,-lip23));
        float inside23=smoothstep(-.08,.04,-lip23);
        if(x>126.){
          float u=(x-108.367+.316*(z-97.464))*.953525;
          float fence=max((132.64312-.400425*(z-105.)-x)*.92834,
                          (z-104.95112-.760764*(x-132.5))*.79586);
          float stall=142.-x+.18*clamp(118.-z,0.,5.)+.53*max(0.,z-118.);
          float entry=min(fence,min(u-22.48,z-99.17));
          stall=mix(stall,lip23,smoothstep(117.92,118.52,z));
          north=min(stall,max(north,entry));
          // 13-3。植樹帯の内側を除き、調査した誘導芯と周辺の見える範囲で止める。
          float run=113.155+.74043*(x-126.397)+.46086*max(0.,x-137.97)+.4115*max(0.,x-148.258);
          south=max(min(south,131.43),mix(south,run+5.94,smoothstep(130.78,138.,x)));
        }
        // 入口側は実測できた切り替わり、奥は既存の植樹帯と建物手前まで。
        float field=smoothstep(-aa,aa,north)*(1.-max(green,leafCover));
        field*=1.-smoothstep(south-1.43,south+.24,z);
        if(z>=130.)field*=smoothstep(126.,129.9,x);
        field*=smoothstep(0.,1.,west)*(1.-smoothstep(152.68,155.,x));
        field=max(field,floor23*inside23*(1.-max(green,leafCover)));
        if(field>.0001){
          vec2 axis=vec2(x+.24*z,z-.24*x)*.9723873;
          float change=1.+.28*gritDelta.b+.394*noise2(axis*119.)*(1.-smoothstep(.006,.025,aa));
          // 11-0と反対側、12-2〜4を共通の配合で合わせる。西の通路に連続させる。
          vec3 mixStone=walkFine;
          vec3 stone=mixStone*change;
          // 白線は横断の両端。点群の反射点を別々に近似。中央の黄土の誘導帯は実形状。
          float westLine=abs(x-105.6713+1.15156*(z-106.))*.65566;
          float eastLine=abs(x-117.49055+1.16711*(z-106.))*.65066;
          float westEnd=max(100.29-z,z-112.28);
          float eastEnd=max(104.95-z,z-118.75);
          float side=min(max(westLine-.080,westEnd),max(eastLine-.076,eastEnd));
          float line=(1.-smoothstep(-aa,aa,side))*min(1.,.115/aa);
          stone=mix(stone,vec3(.529,.603,.788)*(.919+.158*sampleGrit.g),line);
          float dark23=seam23*(1.-smoothstep(-aa,aa,lip23));
          float band23=seam23*(1.-smoothstep(-aa,aa,abs(lip23)-.0715));
          stone*=mix(vec3(1.),vec3(.362,.412,.448),dark23);
          stone=mix(stone,vec3(.518,.547,.653)*(.93+.14*sampleGrit.b),band23);
          base=mix(base,stone,field);
          chip=mix(chip,mix(.388-.281*line,.139,max(dark23,band23)),field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // 20-0〜4。クラゲ館の北面を19と21の通路へ接続。外階段・植栽・敷居より内側は別。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>4.65&&P.x<32.6&&P.z>80.5&&P.z<107.){
        float x=P.x,z=P.z,px=clamp(.68*max(dp.x,dp.y),.001,.094);
        float field=smoothstep(4.65,6.65,x)*(1.-smoothstep(32.1,32.6,x));
        field*=smoothstep(80.65,83.52,z)*(1.-max(green,leafCover));
        vec2 front=vec2(x-17.,z-96.95);
        float stepOut=dot(front,vec2(.284,-.959));
        float across=dot(front,vec2(.959,.284));
        float edge=stepOut;
        if(x<13.2){
          // 西の斜面の丸みに従う。20-2、20-1で白い砂利が見える範囲。
          float flank=12.992-.131*max(0.,94.04-z)-.153*pow(max(0.,93.59-z),2.);
          float arc=min(90.37+.90*max(0.,x-11.),89.62+.235*(x-9.55)+.58*smoothstep(9.78,11.21,x));
          edge=min(stepOut,max(arc-z,(x-flank)*.88));
        }else if(x>19.62){
          float bend=97.82-.194*clamp(x-20.55,0.,7.82);
          // 20-0/4の階段裾。立体の奥で止め、側面に白い三角が出ないよう下地を通す。
          float stair=bend;
          edge=stair-z;
          edge=max(edge,min(x-28.89,105.689+.2952*(x-28.689)-z));
        }
        field*=smoothstep(-.09-px,-.012+px,edge);
        if(field>.0001){
          float grit=noise2(P.xz*124.)*(1.-smoothstep(.006,.027,px));
          float joint=(z-89.54898-.232287*(x-10.))*.9741;
          float line=smoothstep(8.12,8.55,x)*(1.-smoothstep(15.38,15.86,x));
          float fine=line*smoothstep(-px,px,joint);
          vec3 court=walkFine;
          vec3 finish=court*(1.+.218*gritDelta.b+.267*grit);
          finish=mix(finish,court*vec3(.926,.959,.981)*(.968+.064*sampleGrit.b+.134*grit),fine);
          finish*=1.-.182*line*(1.-smoothstep(.009-px,.009+px,abs(joint)))*min(1.,.01/px);
          float rim=(1.-smoothstep(.15-px,.15+px,edge))*smoothstep(8.72,10.23,x)*(1.-smoothstep(13.01,13.2,x));
          finish=mix(finish,vec3(.461,.416,.384)*(.604+.792*sampleGrit.r+.417*noise2(P.xz*47.)),rim);
          // 閉じた売店と両開口の前の二列。投影の間隔は0.560m、奥行と切れ端は近似。
          if(x>13.03&&x<19.83&&stepOut<1.1){
            float face=min(across+3.938,2.593-across);
            float depth=.773-.031*across;
            float curb=smoothstep(-px,px,min(face,depth-stepOut));
            float course=depth-stepOut;
            float sideCut=abs(fract((across-1.474)/.55954+.5)-.5)*.55954;
            float seam=min(abs(course),min(abs(course-.328),sideCut));
            vec3 stone=vec3(.394,.443,.541)*(.952+.092*sampleGrit.r+.084*grit);
            stone*=1.-.396*(1.-smoothstep(.007-px,.007+px,seam))*min(1.,.009/px);
            finish=mix(finish,stone,curb);
          }
          n=normalize(mix(n,vec3(0.,1.,0.),field*.887));
          // 北面下で空と周囲の舗装から受ける散乱光。直射と夜間の照明には掛けない。
          float northWall=smoothstep(9.97,13.12,x)*(1.-smoothstep(19.55,23.82,x));
          workPale=max(workPale,field*northWall*(1.-smoothstep(2.84,6.21,stepOut))*1.055);
          base=mix(base,finish,field);
          chip=mix(chip,mix(.331,.554,rim),field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // 6-1/2/3、7-2/3/4の誘導帯の脇。樹木や販売車の直射の影を残して明るい周辺からの反射を加える。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>2.14&&P.x<30.2&&P.z>72.4&&P.z<83.9){
        float off=P.z-78.014-(P.x-15.824)*(P.x<15.824?.227963:.213671);
        float span=smoothstep(2.146,4.37,P.x)*(1.-smoothstep(22.63,25.75,P.x))*(1.-smoothstep(.87,2.12,abs(off)));
        workPale=max(workPale,.872*span*(1.-max(green,leafCover)));
      }
      // 15-2〜4。前庭の白い見切りから16-0〜4の粒状面と入口へ。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>149.&&P.x<189.&&P.z>132.4&&P.z<185.){
        float x=P.x,z=P.z,px=clamp(max(dp.x,dp.y)*.74,.0015,.087);
        float kerb=154.69431+.629105*(z-135.)+.246*max(z-143.58,0.);
        kerb=min(kerb,164.1+.923*(z-148.08)+1.9*max(148.08-z,0.));
        float border=(kerb-x)*mix(.84645,.7525,smoothstep(143.51,143.65,z));
        float road=148.032+1.50144*(x-156.907)+.11135*min(0.,x-156.907);
        float overlap=smoothstep(149.,152.68,x);
        float span=overlap*(1.-smoothstep(182.5,188.5,x))*(1.-smoothstep(177.1,184.87,z));
        span*=smoothstep(132.43,133.24,z)*(1.-smoothstep(5.85,9.24,z-road));
        float edge=(1.-smoothstep(147.35,148.21,z))*smoothstep(132.43,133.24,z);
        vec2 at=P.xz-vec2(172.,156.8);
        vec2 uv=vec2(dot(at,vec2(.668,.744)),dot(at,vec2(.744,-.668)));
        float entry=uv.y-.056-.021*uv.x;
        float front=mix(border,-entry,smoothstep(147.5,151.6,z));
        float weight=smoothstep(-px,px,front);
        float board=153.21252+.52875*(z-131.486)+.44233*max(z-135.22116,0.)+.46805*max(z-137.87784,0.);
        // 15-4の板端は列柱の裏から奥へ斜めに引く。材番22の外にだけつなぐ。
        float apronEnd=1.-smoothstep(-px,px,z-138.49-.251*(x-157.));
        float limitBoard=1.-smoothstep(board-.003,board-.001,x);
        float extra=limitBoard*(1.-smoothstep(139.01,139.10,z));
        float white=(1.-smoothstep(.063-px,.063+px,abs(border)))*edge;
        // 15-4 板が終わった直後も帯の内側は低い暗部。既存の植樹面と板は残す。
        float inlet=smoothstep(.032,.067,-border)*(1.-smoothstep(.556,.983,-border));
        inlet*=limitBoard*(1.-smoothstep(142.54,144.47,z));
        // 先に暗部と板の被覆を合成し、重なる角で元の明るい地面を出さない。
        float infill=max(extra,inlet)*(1.-smoothstep(-.006,0.,border));
        float local=max(weight,max(infill,white));
        float outside=1.-max(green,leafCover);
        float path=span*local*outside;
        if(path>.0001){
          float grainy=1.+.28*gritDelta.b+.37*noise2(P.xz*119.)*(1.-smoothstep(.006,.025,px));
          vec3 mineral=walkFine*grainy;
          if(infill>0.&&border<0.){
            // 小球脇の板間だけ。既存の材番22に達したところで終了。
            float key=dot(P.xz-vec2(155.208,135.65),vec2(.772,.635));
            float seam=abs(fract(key/.131+.5)-.5)*.131;
            float joint=1.-smoothstep(.0025-px,.0025+px,seam);
            vec3 wood=vec3(.197,.202,.254)*(.89+.25*sampleGrit.r)*(1.-joint*.38);
            mineral=mix(vec3(.153,.146,.175)*grainy,wood,smoothstep(-.045,.045,key));
          }
          if(infill>0.)mineral=mix(vec3(.174,.166,.18)*grainy,mineral,apronEnd);
          float joint=abs(fract((z-135.23)/.426+.5)-.5)*.426;
          vec3 edgeStone=mix(vec3(.463,.527,.748),vec3(.444,.481,.674),smoothstep(137.1,139.2,z))*(.91+.18*sampleGrit.b)*(1.-.33*(1.-smoothstep(.002-px,.002+px,joint)));
          base=mix(base,mix(mineral,edgeStone,white),path);
          chip=mix(chip,mix(.388,.146,max(infill,white)),path);
          futureSmooth=max(futureSmooth,path);
        }
        // 16-3、16-4、16-0。入口の敷き分け。傘や案内の裏は白い挿し石を補わない。
        float bound=min(min(uv.x+5.42-.14*uv.y,11.55-uv.x),min(entry,6.6-uv.y));
        float plaza=smoothstep(-px,px,bound)*outside;
        if(plaza>.0001){
          vec2 q=uv-vec2(.167,.54);
          vec2 small=vec2(q.x+.021*q.y,q.y-.021*q.x);
          vec2 tile=small/vec2(.106,.213);
          float tone=noise2(floor(tile)+vec2(8.5,19.4));
          float joints=min(.106*abs(fract(tile.x+.5)-.5),.213*abs(fract(tile.y+.5)-.5));
          float split=1.-smoothstep(.002-px,.002+px,joints);
          vec3 stone=vec3(.319,.353,.455)*(.942+.12*sampleGrit.g+.16*tone)*(1.-.19*split);
          const vec2 inserts[56]=vec2[56](
            vec2(8.623,5.227),vec2(7.847,5.313),vec2(9.182,3.576),vec2(5.414,5.728),vec2(7.756,3.914),
            vec2(6.678,4.307),vec2(9.034,2.566),vec2(4.839,5.102),vec2(5.480,4.640),vec2(6.120,3.964),
            vec2(8.029,2.855),vec2(9.554,1.043),vec2(5.036,3.949),vec2(6.209,3.200),vec2(8.108,1.886),
            vec2(7.265,2.104),vec2(9.112,0.459),vec2(4.369,3.474),vec2(7.635,1.196),vec2(4.900,2.729),
            vec2(5.744,2.045),vec2(6.360,1.382),vec2(5.206,1.704),vec2(3.173,2.920),vec2(3.922,2.149),
            vec2(5.626,0.843),vec2(-0.841,5.470),vec2(-0.410,5.258),vec2(3.069,1.925),vec2(4.442,0.711),
            vec2(4.969,0.399),vec2(-0.292,4.059),vec2(3.378,1.149),vec2(0.587,2.927),vec2(-0.282,2.893),
            vec2(0.810,1.813),vec2(0.596,1.356),vec2(0.924,0.824),vec2(-0.265,1.563),vec2(-4.678,4.006),
            vec2(-4.759,3.397),vec2(-4.733,2.524),vec2(-4.224,2.683),vec2(-1.814,4.498),vec2(-4.294,2.095),
            vec2(-5.125,1.223),vec2(-3.455,1.898),vec2(-4.573,0.689),vec2(-3.613,0.545),vec2(-2.598,1.274),
            vec2(-2.886,0.697),vec2(-2.453,0.261),vec2(-0.884,0.217),vec2(10.123,0.869),vec2(6.900,0.844),
            vec2(6.539,2.582));
          float gap=1.;
          for(int k=0;k<56;k++){
            vec2 d=abs(uv-inserts[k]);
            gap=min(gap,max(d.x-.053,d.y-.105));
          }
          float inlay=1.-smoothstep(-px,px,gap);
          stone=mix(stone,vec3(.567,.636,.817)*(.93+.14*sampleGrit.g),inlay);
          float crossbar=max(abs(small.x)-.49,abs(small.y)-.15);
          // 16-4の横断63本。明るい帯の芯、縦の濃淡。隆起は未測。
          float line=q.x-.0043+.00721*q.y;
          float guide=max(abs(line)-.1647,max(.15-small.y,small.y-6.15));
          float start=max(abs(small.x)-.058,max(-.352-small.y,small.y+.15));
          float guideMix=1.-smoothstep(-px,px,min(start,min(crossbar,guide)));
          float rib=(1.-smoothstep(.009-px,.009+px,abs(fract(line/.082+.5)-.5)*.082))*(1.-smoothstep(-px,px,guide));
          stone=mix(stone,vec3(.434,.525,.732)*(.94+.12*sampleGrit.g)*(1.-.082*rib),guideMix);
          base=mix(base,stone,plaza);
          chip=mix(chip,.148,plaza);
          futureSmooth=max(futureSmooth,plaza);
        }
      }
      // 国際機関前。21-0〜4、22-0〜4、23・24と25の機関棟手前は灰色の連続面。
      // 3-60-0、3-60-2の壁の北側。西の斜面と植込みの中、P28前庭と誘導列を除く。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>30.28&&P.x<87.12&&P.z>82.14&&P.z<123.1){
        float x=P.x,z=P.z;
        float north=(z-80.25-.24*(x-45.))*.972387;
        float wall=105.689+.2952*(x-28.689)-.308*smoothstep(37.2,52.02,x);
        float field=smoothstep(30.28,32.1,x)*(1.-smoothstep(84.42,87.12,x));
        field*=smoothstep(6.44,8.18,north)*(1.-smoothstep(wall-.105,wall+.012,z))*(1.-max(green,leafCover));
        if(field>.0001){
          float aa=clamp(.71*max(dp.x,dp.y),.001,.09);
          float grain=noise2(P.xz*124.)*(1.-smoothstep(.006,.027,aa));
          vec3 surface=walkFine*(1.+.218*gritDelta.b+.267*grain);
          // 21-0足元と22-0の丸蓋の奥。両方向に出る切れ目2本のみ。幅は濃淡の半値から近似。
          if(x>40.21&&x<43.48&&z>89.31&&z<90.87){
            float axis=.97018*(z-89.88902-.249851*(x-41.));
            float px=clamp(.64*max(dp.x,dp.y),.001,.13);
            float section=min(abs(x-40.902)-.468,abs(x-42.775)-.491);
            float seam=(1.-smoothstep(-px,px,max(section,abs(axis)-.015)))*min(1.,.021/px);
            surface*=1.-mix(.667,.263,smoothstep(41.51,42.12,x))*seam;
          }
          n=normalize(mix(n,vec3(0.,1.,0.),field*.887));
          base=mix(base,surface,field);
          chip=mix(chip,.331,field);
          futureSmooth=max(futureSmooth,field);
        }
      }
      // 中国館 8-1/2・9-2/3。手前の白粒の列を基準に東西の異なる斜辺、開口下まで。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>12.75&&P.x<92.&&P.z>53.&&P.z<102.){
        vec2 q=P.xz-vec2(45.,80.25);
        vec2 uv28=vec2(q.x+.24*q.y,q.y-.24*q.x)*.9723873;
        float u28=uv28.x,v28=uv28.y;
        float along=v28-.002*u28+.01474;
        float sides=min(u28+9.774+.05643*v28,20.326-.07208*v28-u28);
        float north=v28+19.79-.075*u28;
        // 西の階段への折れと東の植えます。背後の館内には回り込まない。
        north=max(north,v28+23.31-abs(u28-.21)*.789);
        float aa=clamp(max(dp.x,dp.y)*.74,.0012,.098);
        float inside28=smoothstep(-aa,aa,min(north,sides));
        float entry28=inside28*(1.-smoothstep(.073-aa,.073+aa,along));
        // 7-2の水際外の通路から8・9を通り、10-2/3の明色床の手前まで。
        // 06OC95981D/Eで淡色と灰色の切替は東寄りほど南へずれる。
        float curb28=along-.0039*clamp(u28-20.33,0.,24.);
        float front28=smoothstep(-aa,aa,curb28);
        float south28=9.24-.71*smoothstep(4.,10.,u28)*(1.-smoothstep(18.,22.,u28));
        front28*=1.-smoothstep(south28-.24,south28+.84,v28);
        front28*=smoothstep(12.78,15.824,P.x)*(1.-smoothstep(43.25,46.53,u28));
        front28*=1.-max(green,leafCover);
        float area28=max(front28,entry28);
        if(area28>.0001){
          vec2 ray28=uv28-vec2(14.731,-38.378);
          float rr=length(ray28);
          vec2 joint=vec2((atan(ray28.x,ray28.y)+.31795)/.02196,(rr-39.296)/1.0376);
          vec2 edge28=fract(joint+.5)-.5;
          vec2 gap28=edge28*vec2(.02196*rr,1.0376);
          float joint28=(1.-smoothstep(.005-aa,.005+aa,min(abs(gap28.x),abs(gap28.y))))*min(1.,.007/aa)*(1.-smoothstep(3.,9.,-v28));
          float slope=1.-smoothstep(.137,.59,abs(view.y));
          vec2 cell=floor(joint+.5);
          float shade=woodSeed(cell)-.5;
          float change=(sampleGrit.r-.5)*.124+noise2(uv28*3.15)*.084+shade*.089;
          float wear28=smoothstep(.16,.36,noise2(uv28*24.)+.38*noise2(uv28*5.));
          vec3 panel=vec3(.14,.142,.168)*(1.+change+.079*wear28);
          // 斜視での空の返り。天候と日没に応じて弱め、人や旗の影は描き込まない。
          panel+=vec3(.111,.116,.15)*slope*(1.-max(after,night))*(.97+.34*shade);
          panel*=1.-.443*joint28;
          vec2 side28=vec2(ray28.y,-ray28.x)/rr;
          vec2 bevel28=mix(ray28/rr,side28,step(abs(gap28.x),abs(gap28.y)));
          float turn=abs(gap28.x)<abs(gap28.y)?sign(gap28.x):sign(gap28.y);
          vec2 cut=bevel28*turn*.123*joint28;
          n=normalize(n+vec3(cut.x-.24*cut.y,.0,cut.y+.24*cut.x)*entry28);
          float d=abs(along);
          float lip=(1.-smoothstep(.076-aa,.076+aa,d))*inside28;
          float flecks=(1.-smoothstep(.037-aa,.037+aa,d))*inside28*min(1.,.061/aa);
          float pebble=.528;
          if(flecks>.005&&aa<.025){
            vec4 granule=cobble(uv28*1.42);
            float chip28=.179+(.432+.27*granule.y)*smoothstep(-.048,.048,granule.w);
            pebble=mix(chip28,.528,smoothstep(.003,.025,aa));
          }
          vec3 grey28=walkFine*(1.+.28*gritDelta.b+.394*noise2(uv28*119.)*(1.-smoothstep(.006,.025,aa)));
          // 西隣の水盤沿いから連続する明灰色。21の誘導列と重なる手前で元に戻す。
          float poolWalk=(1.-smoothstep(26.,32.,P.x))*(1.-smoothstep(80.1,84.5,P.z));
          grey28*=mix(vec3(1.),vec3(1.067,1.019,.942),poolWalk);
          vec3 mouth=mix(vec3(.124,.123,.129),vec3(.323,.332,.361),smoothstep(.042,.071,d));
          // 21-0・4、機関館前から見た黄列両側の舗装。別の縁材は未同定。地色の青みだけを弱める。
          if(P.x>28.8&&P.x<50.2){
            float width=abs((P.z-81.19-(P.x-30.688)*(P.x<30.688?.213671:.253965))*.97);
            float tint=smoothstep(28.8,33.4,P.x)*(1.-smoothstep(45.1,50.2,P.x));
            tint*=1.-smoothstep(.32,1.86,width);
            grey28+=vec3(.031,-.008,-.042)*tint;
          }
          base=mix(base,grey28,front28);
          base=mix(base,panel,entry28);
          base=mix(base,mouth,lip);
          base=mix(base,vec3(.988,.983,1.)*pebble,flecks);
          gloss=mix(gloss,.112+.051*slope,entry28*(1.-lip));
          chip=mix(chip,.388,front28)*(1.-entry28);
          futureSmooth=max(futureSmooth,area28);
          vitrified=mix(vitrified,.893,entry28);
          // 9-4、10-0/2/4。クウェート前の誘導芯を基準に列のテープ、白い矢印と青緑の折れを分離。
          if(u28>22.76&&u28<43.25&&v28>.41&&v28<4.81){
            float u=u28, d=4.43438+.0131632*u-v28;
            float west=clamp((u-26.6)/6.6,0.,1.);
            float east=clamp((u-33.2)/9.8,0.,1.);
            float south=1.291+.022*west-(.015+.070*east)*east;
            float north=3.19+.04*west+.051*east+.082*clamp((26.76-u)/1.66,0.,1.);
            float edge=min(max(abs(d-south),max(25.235-u,u-42.944)+.025),
                           max(abs(d-north),max(25.100-u,u-43.066)+.025));
            // 中列は東端の折返しを確定できず、10-2で確認できた範囲だけ。
            edge=min(edge,max(abs(d-2.266),max(26.68-u,u-37.88)+.025));
            float tape=1.-smoothstep(.025-aa,.025+aa,edge);
            float white=0.;
            if((u>33.23&&u<34.63)||(u>37.&&u<38.12)){
              bool nearArrow=u>37.;
              vec4 mark=nearArrow?(d<1.32?vec4(37.181,.844,1.,.40):vec4(37.878,1.823,-1.,.29)):
                (d<1.32?vec4(33.500,.885,1.,.406):d<2.27?vec4(34.392,1.779,-1.,.353):
                 d<3.24?vec4(33.902,2.762,1.,.478):vec4(33.819,3.853,-1.,.322));
              float a=(u-mark.x)*mark.z,b=abs(d-mark.y);
              float shaft=max(max(-a,a-mark.w),b-.025);
              float head=max(max(-.014-a,a-.093),abs(b-.93*a)-.028);
              float arrow=1.-smoothstep(-aa,aa,min(shaft,head));
              if(nearArrow)tape=max(tape,arrow);else white=arrow;
            }
            if(u>41.78&&u<42.85){
              // 10-4に写る向きの異なる二つの矢。10-0は南に残る短いテープ。
              vec2 a=vec2(2.443-d,u-42.600);
              vec2 b=vec2(u-41.952,d-2.812);
              float x=min(max(abs(a.x-.116)-.122,abs(a.y)-.024),max(abs(a.x-.245)-.024,abs(a.y+.10)-.10));
              float y=min(max(abs(b.x-.107)-.107,abs(b.y)-.024),max(abs(b.x-.215)-.024,abs(b.y+.059)-.070));
              float l=max(max(-.012-a.x,a.x-.086),abs(abs(a.y)-a.x*.96)-.027);
              float h=max(max(-.01-b.x,b.x-.088),abs(abs(b.y)-b.x*.98)-.027);
              float end=max(abs(u-42.666)-.021,abs(d-.637)-.187);
              tape=max(tape,1.-smoothstep(-aa,aa,min(end,min(min(x,y),min(l,h)))));
            }
            float wear=min(1.,.054/aa)*front28;
            // 緑に寄りすぎない青緑。テープの表面に浅い角度の空が映る。
            float skyTape=(1.-smoothstep(.23,.64,abs(view.y)))*(1.-max(after,night));
            vec3 strip=vec3(.314,.518,.633)+skyTape*vec3(.143,.055,.172);
            vec3 stripe=mix(strip,vec3(.678,.711,.967),white);
            float cover=max(tape,white)*wear;
            base=mix(base,stripe*(.938+.116*sampleGrit.b),cover);
            chip*=1.-cover*.76;
          }
        }
        // 7-0〜2。水際側の二列と通路側の二列は千鳥。灰色の帯が東の角で折れる。
        if(u28< -9.38&&u28> -33.45&&v28<.29&&v28> -11.57){
          float southLip=v28+.7225065-.00084965*u28;
          float eastLip=u28+11.9154946+.09852584*v28-.064*max(0.,-6.65-v28);
          float angleLip=max(southLip,eastLip);
          float land=smoothstep(-33.45,-31.78,u28)*smoothstep(-11.57,-8.72,v28);
          float margin=(1.-smoothstep(-.052-aa,-.052+aa,sides))*(1.-smoothstep(-.034-aa,-.034+aa,curb28))*land;
          float path=margin*smoothstep(.65,.94,angleLip);
          float structure=land*(1.-smoothstep(.794-aa,.794+aa,angleLip))*smoothstep(-.045-aa,-.045+aa,angleLip);
          vec3 walk=vec3(.215,.231,.27)*(.853+.301*sampleGrit.b);
          base=mix(base,walk,path);
          if(structure>.001){
            float axis=southLip>eastLip?u28+23.9:v28+1.1;
            float d=angleLip-.422;
            float lane=d<.0?d/.1575:d/.166;
            float row=floor(lane);
            float shift=fract(.5*row);
            vec2 course=vec2((axis-.071)/.163+shift,lane);
            vec2 edge=(.5-abs(fract(course)-.5))*.163;
            float line=(1.-smoothstep(.003-aa,.003+aa,min(edge.x,edge.y)))*min(1.,.005/aa);
            float facing=1.-smoothstep(.12,.57,abs(view.y));
            float slope=1.-smoothstep(-aa,aa,d);
            float brightness=.91+.18*sampleGrit.r;
            vec3 stone=mix(vec3(.118,.133,.179),vec3(.222,.246,.302),slope)*brightness;
            // 7-0の横からの光と7-2の斜めの照り。岸に沿って見たときだけ空の光を戻す。
            float rimView=clamp(-dot(view.xz,vec2(.97239,.23337)),0.,1.);
            vec3 gleam=vec3(.185,.19,.229)+vec3(.158,.143,.134)*rimView;
            stone+=gleam*facing*(1.-max(night,after));
            // 浅い視線で見える磨き面と溝の縁。斜光が強い箇所で反射を重複加算しない。
            float reflected=smoothstep(.56,.72,rimView)*smoothstep(.075,.435,facing)*(1.-max(night,after));
            vec3 blueSky=gleam*vec3(1.,1.144,1.428)*reflected;
            stone+=blueSky*(.766-.50*facing)*(1.-slope);
            stone+=mix(.115,-.093,slope)*line;
            float slot=1.-smoothstep(.027-aa,.027+aa,abs(angleLip-.759));
            float seam=1.-smoothstep(.005-aa,.005+aa,min(abs(angleLip-.727),abs(d)));
            float mesh=.034*step(.004,abs(fract((axis+angleLip)*46.)-.5)*.018)*(1.-smoothstep(.002,.011,aa));
            stone=mix(stone,vec3(.093,.094,.116)+mesh+.29*gleam*facing+blueSky*(1.07-.355*facing),slot);
            stone+=vec3(.157,.165,.183)*seam*min(1.,.008/aa);
            vec2 across=southLip>eastLip?vec2(-.23337,.97239):vec2(.945,.329);
            n=normalize(n-vec3(across.x,0.,across.y)*(.129*slope*structure));
            base=mix(base,stone,structure);
            gloss=mix(gloss,.053+.084*slope,structure);
            vitrified=mix(vitrified,.38+.30*slope,structure*(1.-slot));
          }
          float bank=max(path,structure);
          chip=mix(chip,.223,bank);
          futureSmooth=max(futureSmooth,bank);
        }
      }
      // ポルトガル館前。17・18の敷き分けとリング側の色の境。植栽と既設床を除く。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>179.&&P.x<231.&&P.z>164.&&P.z<225.){
        float x=P.x,z=P.z,d=x-z,r=length(P.xz),aa=clamp(.74*max(dp.x,dp.y),.0012,.109);
        float edge=min((d-15.89-.026*(.5*(x+z)-192.))*.707107,198.48+.015*(x-214.8)-z);
        float reach=smoothstep(179.,184.1,x)*smoothstep(164.,171.,z)*smoothstep(-18.,-13.,d);
        if(x<186.&&z<173.){
          vec2 a=P.xz-vec2(172.,156.8);
          vec2 uv=vec2(dot(a,vec2(.668,.744)),dot(a,vec2(.744,-.668)));
          reach*=smoothstep(11.67,13.32,uv.x);
        }
        reach*=(1.-smoothstep(3.,5.3,edge))*(1.-smoothstep(225.5,231.,x))*(1.-smoothstep(304.8,307.1,r));
        reach*=(1.-max(green,leafCover))*(1.-smoothstep(221.,225.,z));
        if(reach>.0001){
          float apron=smoothstep(-aa,aa,edge);
          float ring=smoothstep(-aa,aa,r-302.57);
          float fleck=1.+.28*gritDelta.b+.35*noise2(P.xz*119.)*(1.-smoothstep(.006,.025,aa));
          vec3 floor20=mix(walkFine,walkBlock,apron);
          floor20=mix(floor20,ringFine,ring);
          floor20*=mix(fleck,.43*fleck+.57,apron);
          // 実景で始終点を読めた区間のみ。隠れている中間部はつながない。
          if(d>1.82&&d<2.85){
            float s=(x+z-380.)*.707107,cut=2.;
            cut=min(cut,max(abs(s-(1.1936))-0.4663,abs(d-2.4535)*.707107));
            cut=min(cut,max(abs(s-(-0.7489))-0.5206,abs(d-2.3805)*.707107));
            cut=min(cut,max(abs(s-(-2.5830))-0.5254,abs(d-2.3923)*.707107));
            cut=min(cut,max(abs(s-(-4.4647))-0.4512,abs(d-2.3678)*.707107));
            cut=min(cut,max(abs(s-(3.0641))-0.4449,abs(d-2.4894)*.707107));
            cut=min(cut,max(abs(s-(4.2582))-0.1838,abs(d-2.4817)*.707107));
            cut=min(cut,max(abs(s-(-8.2824))-0.4146,abs(d-2.2521)*.707107));
            cut=min(cut,max(abs(s-(-10.2215))-0.3619,abs(d-2.1735)*.707107));
            cut=min(cut,max(abs(s-(18.3069))-0.4510,abs(d-2.3360)*.707107));
            cut=min(cut,max(abs(s-(16.4589))-0.4389,abs(d-2.3161)*.707107));
            cut=min(cut,max(abs(s-(14.6019))-0.3351,abs(d-2.2874)*.707107));
            cut=min(cut,max(abs(s-(12.6676))-0.3383,abs(d-2.2665)*.707107));
            cut=min(cut,max(abs(s-(25.6468))-0.4524,abs(d-2.4351)*.707107));
            float dark=(1.-smoothstep(.016-aa,.016+aa,cut))*min(1.,.028/aa);
            floor20*=1.-.773*dark;
          }
          // 18-2・3。エスカレーターの下とリングの境。遮られた直射の代わりに明るい敷材の反射と散乱を受ける。
          vec2 offset=P.xz-vec2(190.920773,199.733012);
          float rise=dot(offset,vec2(.677,.736));
          float side=dot(offset,vec2(-.736,.677));
          float openSide=smoothstep(-17.,-11.,side)*(1.-smoothstep(2.8,8.6,side));
          float under=smoothstep(4.,12.,rise)*(1.-smoothstep(26.,31.,rise));
          workPale=max(workPale,reach*under*openSide*mix(.847,.525,ring));
          base=mix(base,floor20,reach);
          chip=mix(chip,mix(.322,.138,apron),reach);
          futureSmooth=max(futureSmooth,reach);
        }
      }
      // 11-0・11-4。ブラジル前、北の建物と道路の間。折返しの白線と山形の方向は個別に採寸。
      if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x>93.&&P.x<135.&&P.z>79.&&P.z<111.){
        vec2 p26=P.xz-vec2(108.367,97.464);
        vec2 uv26=vec2(p26.x+.316*p26.y,p26.y-.316*p26.x)*.953525;
        float u=uv26.x,v=uv26.y,aa=clamp(.74*max(dp.x,dp.y),.0012,.109);
        float lip=.42+.013*u-v;
        // 11-0・12-0/1。団体休憩所の前。奥行きの折れの両側は壁の測点を別々に使う。
        float north=P.z-92.303-.338*(P.x-94.34)-.339*max(0.,P.x-113.52);
        float west=v+12.92-max(0.,u-4.19)*1.73;
        float shelter=u<19.33?v+6.56-.077*(u-15.):v+7.81-.071*(u-20.);
        float top=u<5.87?west:u<12.58?v+11.0:u<14.12?v+6.48:shelter;
        float reach=max(lip,(.35-north)*.84);
        float field=smoothstep(-aa,aa,min(reach,top))*smoothstep(-13.85,-12.88,u)*(1.-smoothstep(22.67,23.08,u));
        if(u>5.87&&u<12.58)field*=smoothstep(-11.,-8.91,v);
        field*=1.-max(green,leafCover);
        if(field>.0001){
          vec3 mat26=walkFine;
          vec3 floor26=mat26*(1.+.268*gritDelta.b+.344*noise2(uv26*133.)*(1.-smoothstep(.004,.019,aa)));
          float paint=0.;
          if(u>.47&&u<5.8&&v<-.27){
            bool left=u<2.201,mid=!left&&u<4.115;
            float axis=left?1.24:mid?3.16:5.07;
            float du=abs(u-axis),dir=mid?-1.:1.;
            vec2 peaks=left?vec2(-2.61,-7.32):mid?vec2(-4.29,-9.09):vec2(-1.45,-6.23);
            float turn=(v-(v>(peaks.x+peaks.y)*.5?peaks.x:peaks.y))*dir;
            float offset=abs(turn-du);
            float chevron=max(du-.554,min(offset,abs(offset-.34))*.707107-.068);
            float slot=min(turn+.56,1.046-turn);
            float stroke=max(du-(left?.065:.070),max(slot,max((left?-11.01:mid?-11.25:-9.35)-v,v+(mid||left?.51:1.04))));
            float front=max(abs(v+.51)-.068,max(1.175-u,u-3.23));
            float rear=max(abs(v+11.25)-.068,max(3.09-u,u-4.39));
            float dist=min(min(stroke,chevron),min(front,rear));
            paint=(1.-smoothstep(-aa,aa,dist))*min(1.,.126/aa);
          }
          // ブラジル西戸。協会正面写真と11-3・4で確認。点群3区間の山の間隔336～339mm。
          if(u> -9.72&&u< -8.32&&v> -11.83&&v< -.79){
            float ax=abs(u+9.01925);
            float cycle=-v-.98731*ax-.00663;
            // 一画素がまたぐ山の範囲を積分する。斜めからも山の隙間を残す。
            float footprint=max(.0009,.5*length(vec2(dFdx(cycle),dFdy(cycle))));
            vec2 ends=clamp(vec2(cycle-footprint,cycle+footprint),.846220,11.677836);
            vec2 periodIndex=ends/.338488+.5;
            vec2 covered=floor(periodIndex)*.23384+clamp(fract(periodIndex)*.338488-.052324,.0,.23384);
            float width=clamp(.49*fwidth(u),.00085,.088);
            float mask=1.-smoothstep(-width,width,max(ax-.55895,-11.70-v));
            paint=mask*clamp((covered.y-covered.x)/(2.*footprint),.0,1.);
          }
          floor26=mix(floor26,vec3(.586,.672,.833)*(.933+.134*sampleGrit.b),paint);
          base=mix(base,floor26,field);
          chip=mix(chip,.212-.126*paint,field);
          futureSmooth=max(futureSmooth,field);
        }
      }`}
`:""}      chip*=1.-max(leafCover,green);
      if(mapped)chip*=.37+.61*footpath;
      chip=max(chip,mix(.654,.31,walkRise)*quayWalk);
      chip=mix(chip,.083,gateRows)*(1.-gateSlot);
      if(P.y<.08||mapped)washAggregate(base,n,P.xz,chip,max(dp.x,dp.y),rain);
    }`}
${paving4&&!film&&!forest?`    // 進歩07の地上。UENOA竣工写真C01/C02、859〜861、06OC95884B/C・95980B/C。
    // 敷地の境は距離に依存させない。建物67の斜面は別材、ここは地表だけ。
    if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x> -176.&&P.x< -108.&&P.z> -59.&&P.z<46.){
      float x=P.x,z=P.z;
      float aa=clamp(.67*max(dp.x,dp.y),.0009,.19);
      // 北の搬入路。二本の淡色の帯とその間の灰色。個別車両と建物の落影は残さない。
      float rear=z+50.24-.089*(x+135.);
      float reach=smoothstep(-165.,-155.,x)*(1.-smoothstep(-117.,-108.,x));
      float lane=reach*smoothstep(-4.3,-2.5,rear)*(1.-smoothstep(6.75,8.65,rear));
      float edge=min(abs(rear),abs(rear-5.69));
      float lightBand=(1.-smoothstep(.253-aa,.253+aa,edge))*smoothstep(-155.,-147.,x);
      // コモンズEと西の赤い棟へ抜ける側道。入口周辺の表面は暗いひび割れを含まない。
      float east=x+134.69+.060*(z-32.);
      float west=x+155.04+.025*(z-32.);
      float side=max(min(east+.85,4.8-east),min(west+1.51,1.55-west));
      float path=smoothstep(-.75,.34,side)*smoothstep(4.1,6.5,rear)*(1.-smoothstep(32.,35.,z));
      float front=33.47+.025*(x+145.);
      float promenade=smoothstep(-176.,-166.,x)*(1.-smoothstep(-119.,-111.,x));
      promenade*=smoothstep(-1.2,1.,z-front+clamp(east,0.,8.))*(1.-smoothstep(40.1,46.,z));
      // 正面、二つの園路の立上りと左の脇道。溝と立上りの形状は植樹床と建築側で扱う。
      float curve=z<17.9?-150.61+1.41*(17.9-z):z<23.?-150.61+.377*(z-17.9):-148.69+.434*(z-23.);
      float rise=(1.18+.073*clamp(z-23.,0.,6.))-abs(x-curve);
      rise=min(rise,z-14.6);
      float right=min(x+143.18-.70*smoothstep(22.7,26.2,z),
        -140.0+3.72*smoothstep(20.,24.,z)-.207*max(z-25.,0.)-x);
      float garden=max(rise,min(z-18.7,right));
      garden=max(garden,min(z-26.48,-152.9+.57*clamp(z-27.,0.,1.25)-x));
      garden=max(garden,z-31.94);
      garden=max(garden,min(z-29.4,1.59-abs(x+144.94)));
      float court=smoothstep(-aa,aa,min(min(west,-east),min(garden,front-z)));
      // 植込みの下や坂の始端で露出する平面も同じ下地。敷地内だけ、東西の隣棟へ越えない。
      float apron=smoothstep(-aa,aa,min(min(west,-east),front-z))*smoothstep(14.7,22.,z);
      court=max(court,apron*.91);
      float useFloor=max(max(lane,path),max(max(court,apron),promenade))*(1.-max(green,leafCover));
      if(useFloor>.0){
        vec3 material=mix(vec3(.435,.463,.534),mix(vec3(.252,.273,.319),vec3(.383,.401,.453),lightBand),lane);
        // 859〜861正面の一般路は側道より明るい灰色。園路の切替線で止める。
        material=mix(material,vec3(.484,.507,.59),promenade);
        material=mix(material,vec3(.59,.548,.521),court);
        float grit=.217*gritDelta.g+.34*noise2(P.xz*53.)*(1.-smoothstep(.005,.026,aa));
        base=mix(base,material*(1.+grit),useFloor);
        n=normalize(mix(n,vec3(0.,1.,0.),useFloor));
        futureSmooth=max(futureSmooth,useFloor);
        washAggregate(base,n,P.xz,useFloor*(1.-lane)*.82,max(dp.x,dp.y),rain);
      }
    }
    // いのちの未来。06OC95980D/E の植栽際と平行な明色帯、東側の小径。
    // 北路の明暗には膜の日陰が重なる。撮影時の影は再現せず、同じ基色に現時刻の陰影を掛ける。
    if(!mapped&&!measuredWest&&abs(P.y)<.012&&P.x> -.9&&P.x<50.&&P.z>28.&&P.z<75.){
      float x=P.x,z=P.z;
      float aa=clamp(.65*max(dp.x,dp.y),.001,.17);
      float north=z-33.45+.097*x;
      float east=x-44.45+.24*(z-40.);
      float start=smoothstep(-.82,3.24,x);
      float lane=start*smoothstep(-.18-aa,-.18+aa,north)*(1.-smoothstep(1.26,2.84,east));
      lane*=1.-smoothstep(5.52,6.12,north);
      float joint=abs(north-3.07);
      float strip=(1.-smoothstep(.155-aa,.155+aa,joint))*smoothstep(7.6,13.4,x);
      float rim=1.-smoothstep(.34-aa,.34+aa,north);
      float jointEdge=1.-smoothstep(.054-aa,.054+aa,abs(north+.105));
      float eastWalk=smoothstep(34.,37.3,z)*(1.-smoothstep(66.,72.,z));
      eastWalk*=smoothstep(-1.5,-.59,east)*(1.-smoothstep(1.41,2.09,east));
      float area=max(lane,eastWalk)*(1.-max(green,leafCover));
      if(area>.0){
        vec3 mat=mix(vec3(.403,.433,.506),vec3(.526,.538,.593),max(rim,strip)*lane);
        mat*=1.-.52*lane*jointEdge*min(1.,.061/aa);
        float fleck=.18*gritDelta.g+.21*noise2(P.xz*42.)*(1.-smoothstep(.007,.023,aa));
        base=mix(base,mat*(1.+fleck),area);
        n=normalize(mix(n,vec3(0.,1.,0.),area));
        futureSmooth=max(futureSmooth,area);
      }
    }
    // イタリア館。503-4、504-0・4、盛夏04・05・08。敷地脇の道路と台座は元の仕上げを保つ。
    if(!mapped&&!measuredWest&&abs(P.y)<.068&&P.x< -244.&&P.x> -304.&&P.z> -89.&&P.z< -31.){
      vec2 q=P.xz+vec2(244.877,55.3731);
      float u=dot(q,vec2(-.2847362,.9586059)),d=dot(q,vec2(-.9586059,-.2847362));
      float side=min(20.69,20.39+.038*max(0.,d-24.));
      float court=max(d-37.48,min(u-13.34,d-16.93));
      float bound=min(min(u+16.51,side-u),min(court,302.53-r));
      float aa=clamp(max(dp.x,dp.y)*.61,.0008,.21);
      float weight=smoothstep(-aa,aa,bound)*(1.-max(green,leafCover));
      if(weight>0.){
        futureSmooth=max(futureSmooth,weight);
        float seam=abs(d-47.30);
        float line=1.-smoothstep(.057-aa,.057+aa,seam);
        float fleck=(1.-smoothstep(.004,.019,aa))*(noise2(P.xz*176.)-.5);
        vec3 warm=vec3(.775,.634,.588)*(1.+.086*fleck);
        base=mix(base,warm*(1.-.45*line*min(1.,.057/aa)),weight);
        n=normalize(mix(n,vec3(0.,1.,0.),weight));
      }
    }
`+futurePaving:""}  }
  #elif !defined(FACADES)
  if(kind==2){
    vec3 photo=U.x<1.5?texture2D(tex,U).rgb:vec3(0.);
    vec2 local=vec2(atan(P.z,P.x)*322.,r);
    float h=P.y;
    bool top=h>10.8&&n.y>.61;
    if(top && U.x<1.5){
      base=photo;
      if(photo.g>photo.r*.95 && photo.r<.59 && r>314.0)
        base=texture2D(grass,local*.27).rgb*vec3(.69,1.06,.61);
      if(photo.r>.7)base=texture2D(stone,local*.21).rgb*1.32;
      if(r<314.83){
        // RU-in13・65・73。外側も植栽前の手すりの足元まで同じ横張り。
        if(r<307.85)base=tile*1.58;
        else{
          // RU-in の通路では板目が誘導帯を横切る。13枚の木目画像を一周で整数回にする。
          vec2 deck=vec2((r-310.)*.195,local.x*(1296./(322.*6.283185307)));
          vec3 stock=texture2D(wood,deck).rgb;
          float luma=dot(stock,vec3(.32,.51,.17));
          base=(.167+.657*mix(vec3(luma),stock,.239))*vec3(.979,1.081,1.244);
          if(dist<45.)n=surfaceNormal(woodNormal,deck,n,cameraPosition-P,.44);
        }
      }
    }else{
      vec2 grainDir=U.x>1.5?U:vec2(h*.193,(local.x+local.y)*.27);
      base=glulam(grainDir,local,P,n,dist);
      // 木柱が仕上げ面に直接接する。下端の土はねと濡れは色だけにとどめる。
      base*=1.-.048*exp(-4.2*max(.0,h));
      if(photo.r>.77&&photo.g>.77)base=vec3(.95,.93,.9)*(.7+tile*.68);
      occ=.91+.09*smoothstep(0.,.8,h);
    }
    gloss=.045;
  }else if(kind==3){
    base=texture2D(wood,vec2(P.x+P.z,P.y)*.38).rgb*tint;
  }else
  #endif
  if(kind==0){
    if(mapped)base=texture2D(tex,U).rgb;
    if(length(base)<.058)base=vec3(.16,.18,.2);
    base=pow(base,vec3(.93))*vec3(1.02,1.025,1.025);
    #ifdef FACADES
    // クラゲ館西の芝。Inochi-25、26。区画53の西斜面の外壁番号は78。斜面の緑の部分だけ。日時計の台座を除く。
    if(venueGroup==53&&building==78.&&P.x< -8.45&&P.x> -21.32&&P.z>93.06&&P.z<110.1&&P.y<1.98&&
       base.g>base.b+.081&&base.g>base.r+.021&&distance(P.xz,vec2(-21.232,110.809))>1.18){
      vec2 p=P.xz;
      float boundary=min(min(p.x+21.32,-8.45-p.x),min(p.y-93.06,110.1-p.y));
      float rim=smoothstep(.0,.59,boundary)*(1.-smoothstep(1.54,1.98,P.y));
      vec2 tilt=vec2(1.04,.56)*P.y;
      vec3 cut=texture2D(grass,p*.74+tilt*.47).rgb;
      float strands=texture2D(grain,vec2(.86*p.x+.53*p.y,.86*p.y-.53*p.x)+tilt*.99).r;
      float north=1.-smoothstep(104.7,106.3,p.y);
      float lush=1.-smoothstep(.44,1.24,length((p-vec2(-19.84,108.28))*vec2(1.03,.62))+.31*(strands-.49));
      float tuft=1.-smoothstep(.26,.86,length((p-vec2(-16.52,107.34))*vec2(1.14,.51)));
      vec3 lawn=mix(vec3(.376,.39,.207),vec3(.203,.322,.068),max(lush,tuft));
      lawn+=north*vec3(.011,.016,.008);
      lawn*=clamp(.94+1.16*(cut.g-.365)+.93*(strands-.5)+.46*(sampleGrit.r-.5),.49,1.42);
      base=mix(base,lawn,rim*.90);
    }
    if(building==12.)base=ceramics(P,n,base,sampleGrit);
    if(building==4.){
      vec2 q=P.xz-vec2(160.42825,-244.49483);
      vec2 k=vec2(dot(q,vec2(-.8676232,-.4972223)),dot(q,vec2(.4972223,-.8676232)));
      bool signBoard=(k.x<.12&&k.y> -10.264&&k.y< -3.55)
           || (k.x>26.883&&k.y> -11.248&&k.y< -4.48)
           || (k.y< -81.90&&k.x<23.641&&k.x>16.792);
      if(signBoard&&P.y>9.017&&P.y<10.882)base=vec3(.813,.816,.793);
      if((k.x>.0&&k.x<.13||k.x<27.067&&k.x>26.934)&&P.y>1.5){
        float edgeK=spacing(k.y+.48,2.);
        float crossK=spacing(P.y-.55,1.);
        float latticeK=max(1.-smoothstep(.012,.037+fwidth(k.y),edgeK),1.-smoothstep(.009,.021+fwidth(P.y),crossK));
        base*=1.-.201*latticeK*(1.-smoothstep(.03,.146,length(fwidth(P))));
      }
    }
    #endif
    float b=base.b-base.r;
    float glass=smoothstep(.015,.115,b)*(1.-abs(n.y));
    gloss+=glass*.25;
    base=mix(base,atmosphere(reflect(-view,n)),glass*.21);
    base*=.94+tile*.165;
    occ*=.73+.27*smoothstep(.0,2.4,P.y);
  }
  // 231-0/1・230-2の舗装と誘導帯を横切る継ぎ目。06OC95982Cで端を取れた部分のみ。
  if(kind==1&&!mapped&&abs(P.y)<.012&&P.x> -83.53&&P.x< -66.69&&P.z>143.35&&P.z<148.67){
    vec4 ends=
      P.x>-68.193?vec4(-66.817,143.4868,-67.6917,143.7813):
      P.x>-70.048?vec4(-68.6944,144.0639,-69.5458,144.3252):
      P.x>-71.894?vec4(-70.5496,144.6371,-71.4745,144.9079):
      P.x>-76.942?vec4(-72.3127,145.1791,-73.3541,145.4938):
      P.x>-82.036?vec4(-80.5293,147.658,-81.415,147.9469):
             vec4(-82.6572,148.308,-83.3971,148.5571);
    vec2 v=ends.zw-ends.xy;
    vec2 dp=P.xz-ends.xy;
    float len=length(v);
    vec2 at=vec2(dot(dp,v),dot(dp,vec2(-v.y,v.x)))/len;
    vec2 aa=clamp(.54*fwidth(at),vec2(.0008),vec2(.12));
    float cut=P.x> -68.?.03:P.x> -70.?.020:.023;
    float cap=1.-smoothstep(-aa.x,aa.x,max(-at.x,at.x-len));
    float seam=(1.-smoothstep(max(.0,cut-aa.y),cut+aa.y,abs(at.y)))*min(1.,cut/aa.y);
    base*=1.-seam*cap*(P.x> -68.?.34:.58);
  }
  float ambientLight=skyAccess(P+n*.71);
  #if defined(PAVING) || defined(KAZE_GUIDE)
  // 254。skyVolumeの範囲外でZ−474mの端の値を参照するため、足元だけ点群からの天空光を補う。
  if(!mapped&&P.x> -629.&&P.x< -582.&&P.z> -682.&&P.z< -636.&&abs(P.y)<.066){
    vec2 qWind=P.xz+vec2(579.94689,680.955632);
    float uWind=dot(qWind,vec2(-.83082827,-.55652887));
    float dWind=dot(qWind,vec2(-.55652887,.83082827));
    float reach=smoothstep(15.,21.,dWind)*(1.-smoothstep(37.,48.,dWind));
    reach*=smoothstep(-.15,2.6,uWind)*(1.-smoothstep(10.,17.,uWind));
    float openWalk=mix(.68,.787,smoothstep(2.,5.4,uWind))-.098*smoothstep(33.,42.,dWind);
    ambientLight+=max(0.,openWalk-ambientLight)*reach*(1.-after)*(1.-.66*dusk);
  }
  #endif
${paving4&&!film&&!forest?futureAmbient:""}  if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);
  vec4 bounceLight=radiance(P+n*1.46);
${paving4&&!film&&!forest?futureBounce:""}  float rimPower=(kind==2||kind==1&&abs(r-323.)<18.)?1.:0.;
  if(kind==1&&!mapped&&abs(P.y)<.08&&abs(r-341.)<1.)rimPower=1.-smoothstep(340.,342.,r);
  if(kind==5){
    gloss=.14;
    base*=.89+tile*.237;
    if(U.x>8.){
      // いのちの未来の水盤に据えられた濃色の石
      float dust=texture2D(grain,vec2(P.x+P.z*.296,P.z+P.y)*1.25).r;
      base=vec3(.098,.093,.092)*(.38+1.83*dust);
      gloss=.237;
    }
  }
  if(kind==13){base=pow(max(base,vec3(.001)),vec3(1.197));gloss=.137;}
  if(kind==15){
    vec2 uv=P.y<.944?vec2(U.x*.746,U.y*.448):vec2(U.y*.643,U.x*.236);
    vec3 maple=texture2D(wood,uv).rgb;
    base=vec3(.961,.807,.602)*(.632+.614*dot(maple,vec3(.22,.665,.115)));
    gloss=.07;
  }
  if(kind==8){base=gateBoards(P,n,dist);gloss=.018;}
  if(kind==10||kind==11){
    if(mapped){
      vec4 printLayer=texture2D(tex,U);
      if(printLayer.a<.46)discard;
      base*=printLayer.rgb;
    }
    gloss=kind==10?.153:.077;
    occ*=.63+.37*smoothstep(.0,.43,P.y);
  }
  if(kind==9){
    base*=.962+.073*sampleGrit.r;
    gloss=.168;
    occ*=.7+.30*smoothstep(.0,.35,P.y);
  }
  float lambert=sat(dot(n,sun));
  float vis=lightAt(P,n);
  vec3 light=mix(vec3(.448,.554,.614),vec3(.344,.395,.574),dusk);
  light=mix(light,vec3(.124,.191,.336),after);
  light+=n.y*vec3(.13,.125,.105)+vec3(.167,.081,.027)*sat(-n.y);
  light*=mix(vec3(.69,.621,.569),vec3(1.082,1.073,1.056),ambientLight);
  vec3 bounced=sqrt(max(vec3(.0),bounceLight.rgb))*mix(vec3(.332,.315,.271),vec3(.581,.356,.21),dusk);
  light+=bounced*(.78+.44*(1.-ambientLight))*(1.-after*.89);
  if(rimPower>0.)light+=rimPower*mix(vec3(.316,.294,.297),vec3(.102,.073,.061),after)*(1.-ambientLight)${paving4&&!film?`*(1.-max(earthWear,eastTrack*step(340.55,r)))*(1.-northDining*(1.-after)*(1.-dusk))`:""};
  vec3 key=mix(vec3(.596,.507,.411),vec3(.98,.67,.307),dusk)*(1.-after*.96);
  float direct=vis*mix(lambert,sqrt(lambert),.492);
  light*=.789+.191*ambientLight;
  key*=vec3(1.279,1.221,1.139);
  float grainRough=.34+.36*sampleGrit.g;
  vec3 halfway=normalize(view+sun);
  float nh=sat(dot(n,halfway));
  float vh=sat(dot(view,halfway));
  float rough2=pow(grainRough,4.);
  float nd=nh*nh*(rough2-1.)+1.;
  float fresnel=.041+.959*pow(1.-vh,5.);
  float spec=fresnel*rough2/(3.14159*nd*nd+.0001);
  if(kind>=8&&kind<=11)light+=vec3(.163,.151,.132)*(1.-after);
  if((kind==1||kind==9)&&abs(P.x)>421.){
    vec2 uv=gateUV(P.xz,P.x>0.);
    vec2 distTo=abs(uv)-vec2(P.x>0.?59.55:73.,P.x>0.?14.51:16.);
    float apron=1.-smoothstep(.0,2.81,length(max(vec2(.0),distTo)));
    float scatter=apron*(1.-direct)*(1.-after);
    light+=mix(vec3(.326,.319,.297),vec3(.221,.159,.108),dusk)*scatter*(kind==1?.922:.53);
    if(kind==1)occ=mix(occ,.913,apron*.87);
  }
${film?`  // 路面印刷に限る。通常の敷材に作品調査域の明暗を重ねない。
  if(workPale>0.)light+=vec3(.631,.546,.43)*workPale*(1.-vis)*(1.-after)*(1.-dusk*.59);
`:""}  float coat=(kind==0?1.25:kind==2?.64:kind==5?1.51:.26);
${paving4&&!film?`  // 白い膜からの拡散反射を受ける足元。夜と直射下では照り返しを加えない。
  light+=vec3(.287,.29,.291)*windBed*(1.-direct)*(1.-after)*(1.-dusk*.7);
  // 513・514・516、635・637・659・661。屋根裏の遮光と路面の遮蔽が重なるので、
  // 木架構から床に戻る光は、天空の見え方を使って抑え過ぎないようにする。
  if(underRing>0.){
    float day=underRing*(1.-after)*(1.-dusk*.7);
    float roof=1.-smoothstep(.09,.94,ambientLight);
    // 暗部の順序を保つ。直射を除く赤の入射量に対する傾きは最小でも .31。
    float side=.033+.69*max(.0,.657-light.r*occ);
    light+=vec3(1.,.823,.708)*day*roof*(1.-direct)*side/max(.45,occ);
  }
  if(eastTrack>0.){
    vec3 bouncedWalk=mix(vec3(.254,.252,.307),vec3(.307,.267,.376),step(340.55,r));
    // 674-1・87-4。案内所側は暖色側に比べ、直射光の反射が小さい。
    bouncedWalk+=vec3(.102,.117,.063)*hallFinish;
    // 明るいタイル向けの照り返しを細粒面から外す。木陰、夜間は対象外。
    float matte=hallFinish*(1.-after)*(1.-dusk*.63);
    // 直射に移る時に増える反射を、なくなる散乱光よりやや強く保つ。
    key=mix(key,vec3(.444,.412,.47),matte);
    key*=1.-.485*hallSoffit*matte;
    coat*=1.-.71*matte;
    light+=bouncedWalk*eastTrack*(1.-direct)*(1.-after)*(1.-dusk*.63);
    // 外周の明るい細粒敷材。677-2と678-4で日中の間接光を校正、夜と他の舗装は不変。
    vec3 skyGain=mix(vec3(.316,.319,.353),vec3(1.059,.905,.512),step(340.55,r));
    // 674-1・675-4と87-4。ホール前の濃い敷材を日陰と直射の同じ法線で比較。
    skyGain=mix(skyGain,mix(vec3(.382,.325,.132),vec3(.287,.214,-.118),vis),hallFinish);
    float returnLight=eastTrack*(1.-after)*(1.-dusk)*(.94-.14*direct);
    light*=1.+skyGain*returnLight;
  }
  light+=earthWear*vec3(.079,.072,.067)*(1.-ambientLight)*(1.-after);
  if(northDining>0.){
    float spread=northDining*(1.-dusk)*(1.-after)*(1.-rain*.74);
    vec3 diffuse=mix(vec3(.775,.731,.71),vec3(.776,.765,.707),northApron);
    light+=diffuse*spread*(1.-.79*direct)*(.69+.31*ambientLight);
  }
  light+=vec3(1.074,.99,.631)*marketSky*(1.-dusk)*(1.-after)*(1.-night)*(1.-rain*.68);
`:""}  vec3 result=base*(light*occ+key*direct);
  result+=key*direct*(gloss*pow(nh,36.)+min(1.13,spec*coat));
  if(kind==4)result=base;
  if(kind==7){
    float floor=fract(P.y*.184);
    float stretch=fract((P.x+P.z)*.125);
    float bay=smoothstep(.33,.36,floor)*(1.-smoothstep(.76,.8,floor))*step(.08,stretch);
    result*=.89+.11*smoothstep(.0,.19,fract((P.x+P.z)*.652));
    result=mix(result,result*vec3(.268,.34,.42),bay*(1.-abs(n.y)));
  }
  if(kind==6){
    float cladding=smoothstep(.28,.36,fract(P.y*.31));
    float glass=smoothstep(.16,.23,fract((P.x+P.z)*.43));
    result=mix(result,result*vec3(.38,.52,.67),cladding*glass*.92*(1.-abs(n.y)));
  }
  if(kind==2&&P.y<11.)result*=vec3(1.106,1.075,1.032)*(1.-.093*sat((P.y-4.)/8.));
  // 空からの光に、日没後の灯具による照度と反射を加える。
  float power=duration();
  if(power>.0001){
    float level=power*(.848+.152*night);
    vec3 skyLight=base*mix(vec3(.114,.146,.219),vec3(.175,.219,.317),dream*.677);
    skyLight*=.32+.584*ambientLight+.18*n.y;
    skyLight*=1.-waterNight*.61*smoothstep(188.,218.,P.z-.292*P.x);
    if(kind==4)skyLight*=.63;
    skyLight+=spill*base*(.163+.156*sat(n.z));
    result=mix(result,skyLight,max(night,smoothstep(.74,1.,after)*.87));
    vec3 reflected=fillLight(P,n,base)*occ*vec3(.815,.832,.865);
${paving4&&!film&&!forest?futureNight:""}    vec3 fixtures=vec3(0.);
    if(kind==0){
      #ifdef FACADES
        fixtures=facadeLight(P,n,view,base,sampleGrit);
      #else
        if(distance(P.xz,vec2(-77.88,229.48))<10.){
          vec2 axis=vec2(.95994,.28019);
          vec2 xy=P.xz-vec2(-77.88,229.48);
          float side=abs(dot(xy,axis)),h=P.y+1.12;
          float cone=peak((side-6.974)*.652)*peak((h-3.25)*.102);
          float tablet=peak((h-16.)*.746)*peak(side*.137);
          float reveal=abs(dot(n.xz,axis));
          vec3 cool=vec3(.769,.914,.962)*(.499+.47*cone+.209*tablet+.092*reveal);
          cool+=vec3(.065,.14,.166)*peak((h-1.76)*.34);
          cool*=.68+.37*smoothstep(.0,.42,h);
          float band=abs(h-15.285);
          cool+=vec3(.72,.97,1.1)*peak(band*9.6)*step(side,5.879);
          float gx=dot(xy,axis);
          float l=h>15.57?12.+clamp(2.+gx*.293,0.,3.999):
            (gx<0.?0.:6.)+clamp(h/2.82-.5,0.,4.999);
          vec3 activeGate=mix(archLight[int(l)],archLight[int(l)+1],fract(l));
          activeGate*=.874+.142*reveal;
          if(flying>.5){
            float j=clamp(2.-dot(xy,axis)*.244,0.,3.999);
            activeGate=mix(letterGate[int(j)],letterGate[int(j)+1],fract(j));
            activeGate*=.956+.066*cone+.094*reveal;
          }
          fixtures=(fire>.5||spectacle<.5)?cool+spill*.136+vec3(.016,.116,.354)*dream:activeGate;
        }else fixtures=base*incandescent*(.108+.258*peak((P.y-1.3)*.54));
      #endif
    }else if(kind==1){
      if(abs(r-322.48)<26.)fixtures=timberLight(P,n,view,base,r,1);
${street?`      // 夜のモザンビーク館とコモンズA、マレーシア館。立面から舗装と誘導面に届く光のみ。
      if(P.y<.059&&P.z< -75.&&P.z> -110.&&n.y>.05&&P.x>139.&&P.x<246.){
        float x=P.x,z=P.z;
        float foot=smoothstep(.05,.72,n.y)*(1.-smoothstep(.022,.059,P.y));
        if(x<168.){
          float south=-78.5-.229*(x-150.)-z;
          float north=z+99.53-.095*(x-151.);
          float a=peak(south*.214)*smoothstep(-.17,.84,south)*(1.-smoothstep(8.1,13.4,south));
          float b=peak(north*.184)*smoothstep(-.12,.84,north)*(1.-smoothstep(10.3,14.47,north));
          a*=smoothstep(139.,145.14,x)*(1.-smoothstep(160.4,163.88,x));
          b*=smoothstep(142.4,148.34,x)*(1.-smoothstep(164.61,168.,x));
          fixtures+=foot*base*(a*vec3(.928,.689,.39)+b*vec3(.685,.473,.252));
        }else if(x>215.){
          float lip=z+106.921+.128*(x-227.);
          float e=smoothstep(215.,224.1,x)*(1.-smoothstep(237.61,246.,x));
          e*=smoothstep(-.22,.89,lip)*peak(lip*.142)*(1.-smoothstep(13.74,18.,lip));
          fixtures+=foot*base*e*vec3(.826,.617,.321);
        }
      }
`:""}      if(P.x>423.&&P.z<31.)fixtures+=gateGround(P,n,base,view,true);
      if(P.z< -128.&&(P.x< -421.||P.x< -404.&&P.z> -321.&&P.z< -282.&&gateUV(P.xz,false).y<=121.64))fixtures+=gateGround(P,n,base,view,false);
      if(mapped){
        vec4 survey=texture2D(tex,U);
        float path=clamp((survey.a*255.-2.)/246.,0.,1.);
        fixtures+=base*amber*path*2.78;
        fixtures+=survey.b*base*(vec3(.053,.084,.107)+dream*vec3(.009,.108,.13));
      }
      float waterside=1.-smoothstep(3.,12.,abs(P.z-P.x*.292-184.));
      fixtures+=waterside*base*(.202*amber+.398*spectacle*eventColor);
    }else if(kind==2||kind==5){
      if(abs(r-322.48)<18.)fixtures=timberLight(P,n,view,base,r,kind);
      else fixtures+=base*incandescent*.139*peak((P.y-.57)*1.34);
    }else if(kind==8||kind==9){
      bool east=P.x>0.;
      vec2 gate=gateUV(P.xz,east);
      float rim=1.-smoothstep(0.,5.9,abs(abs(gate.y)-(east?14.55:16.)));
      float row=peak(spacing(gate.x-(east?2.04:0.),east?4.:3.945)*.51);
      float focus=peak((abs(gate.y)-10.)*.257);
      if(kind==8){
        vec3 incandescentWood=vec3(1.28,1.04,.8)*base;
        // 上向きのライン照明。木天井の中央を暗転させず、実写と同様に軒先を抑える。
        vec2 arm=east?vec2(-8.58,8.55):vec2(-7.42,8.58);
        vec2 gap=vec2(gate.y)-arm;
        float lineGlow=peak(gap.x*.205)+peak(gap.y*.205);
        fixtures=incandescentWood*(.54+.33*lineGlow+.11*row-.14*rim)*sat(-n.y);
      }else fixtures=base*mix(incandescent,ivory,.47)*(.50+.35*rim+.33*row*focus);
    }else if(kind==6||kind==7){
      float window=fract(P.y*.306);
      float line=fract((P.x+P.z)*.411);
      vec2 spot=floor(vec2((P.x+P.z)*.411,P.y*.306));
      float random=fract(41.783*fract(spot.x*.196+spot.y*.029)*fract(spot.x*.0037+spot.y*.055));
      float windows=step(.31,window)*step(.16,line)*step(.31,random)*(1.-abs(n.y));
      fixtures=mix(vec3(.46,.724,1.),incandescent,random)*windows*(.336+random*.706);
    }

    #ifndef FACADES
    if(kind==1&&abs(P.x+15.)<29.&&abs(P.z-149.)<30.){
      fixtures+=forecourt(P,n,view,base)*smoothstep(-.24,.19,mirrorSite(P.xz));
    }
    #endif
${paving4&&!film?`    fixtures+=windGlow*base*max(.0,n.y);
`:""}    float inter=level*(.74+.26*level);
    result=rgbLight(result,inter*rgbLight(reflected,fixtures));
  }
  if(barCount>0&&dist<89.&&kind!=4&&kind!=6&&kind!=7){
    float level=power*(.848+.152*night);
    float inter=level*(.74+.26*level);
    vec3 nearLight=nearFixtures(P,n,view,base,sat(gloss*3.13),inter);
    result=rgbLight(result,nearLight*(1.-smoothstep(57.,89.,dist)));
  }
  if(kind==13){
    // 曲面上の顔料層と透明塗膜を分離する。小さな光沢点の背後に空と地面の広い反射を残す。
    vec3 reflected=reflect(-view,n);
    float grazing=.034+.93*pow(1.-sat(dot(view,n)),5.);
    float glint=pow(sat(dot(reflected,sun)),354.);
    vec3 skyPart=atmosphere(normalize(reflected))*mix(.67,.14,power);
    vec3 pavement=vec3(.338,.294,.235)*mix(.65,.188,power);
    vec3 coat=mix(pavement,skyPart,smoothstep(-.06,.11,reflected.y));
    float baseAO=smoothstep(0.,.221,P.y-(P.x>0.?1.032:.54));
    vec3 ambient=vec3(.155,.171,.199)*sat(n.y+.79)*(.93-.63*power);
    vec3 sky=vec3(.088,.155,.251)*power;
    vec3 gate=vec3(.278,.143,.08)*sat(dot(n,normalize(vec3(.536*sign(P.x),.37,.316))))*power;
    float turn=pow(1.-sat(dot(n,view)),3.);
    result=result*(.68+.32*baseAO)+base*(ambient+sky+gate);
    result+=vec3(.296,.461,.676)*turn*(.18+.158*max(0.,n.y))*power;
    result+=vec3(.269,.292,.361)*(.186+.65*sat(n.y))*pow(sat(dot(reflected,normalize(vec3(.74,.635,-.43)))),32.);
    result=mix(result,coat,.672*grazing);
    result+=key*vis*glint*3.84+coat*.068;
  }
  if(kind==14){
    vec3 alb=tint*col;
    float grazing=pow(1.-sat(dot(n,view)),4.);
    float hemi=.82+.18*n.y;
    result+=alb*(vec3(.086,.081,.089)*(1.-after)+vec3(.094,.087,.085)*power)*hemi;
    result+=vec3(.022,.025,.028)*grazing;
  }
  if(kind==12){
    float wrapLight=.54+.46*dot(n,normalize(vec3(-.42,.73,.54)));
    float edge=pow(1.-sat(dot(n,view)),3.);
    vec3 diffuse=base*(vec3(.196,.163,.154)+vec3(.196,.167,.127)*wrapLight);
    result+=diffuse*(.59+.339*power+.135*tile.g)+vec3(.074,.081,.102)*edge;
  }
  if(kind==10){
    float trough=smoothstep(.19,.76,P.y)*(1.-smoothstep(.95,1.74,P.y));
    result+=base*power*vec3(.164,.185,.221)*(.63+.68*trough);
  }
  if(kind==11){
    float wrapLight=.45+.55*max(.0,dot(n,normalize(vec3(-.217,.81,.492))));
    float edge=.52+.48*pow(sat(dot(n,view)),.46);
    result=result*.369+base*vec3(1.076,1.159,1.267)*wrapLight*edge*(.88+.42*power);
    result+=vec3(.234,.264,.301)*pow(1.-sat(dot(n,view)),4.)*sat(n.y+.57);
  }
  if((kind==9||kind==10)&&dist<31.){
    float metal=1.-smoothstep(.029,.13,max(abs(base.r-base.g),abs(base.g-base.b)));
    result+=brushedRail(n,view,P,base,vis*(1.-after))*metal*(kind==10?1.56:.87)*(1.-smoothstep(9.,31.,dist));
  }
  // 三つの発光区画から受ける光を立体角で減衰させる。正面側だけに届かせる。
  if(abs(P.x-148.691)<40.&&abs(P.z+251.22)<34.&&P.y<21.){
    vec2 axisK=vec2(.4972223,-.8676232),tanK=vec2(axisK.y,-axisK.x);
    vec2 d=P.xz-vec2(148.693,-251.22);
    float z=dot(d,axisK),x=dot(d,tanK);
    if(z>.0&&z<28.){
      vec3 waterK=vec3(0.);
      for(int j=0;j<3;j++){
        float w=x-(float(j)-1.)*9.017;
        vec2 to=-w*tanK-z*axisK;
        vec3 L=vec3(to.x,6.448-P.y,to.y);
        float r=dot(L,L)+16.;
        waterK+=koreaFlux[j]*(z+1.)*max(0.,dot(L,n)+1.8)*46./(r*r);
      }
      result+=waterK*(1.-smoothstep(14.,28.,z))*mix(.21,1.,power)*(.145+base*.923);
    }
  }
  if(kind==1||(kind==2&&n.y>.72&&P.y>11.45&&r<316.)){
    // 広場の施工目地と溝は位置を測ったものを使用。車道用の破断線を一般歩道に散らさない。
    result=wetFinish(result,P,n,view,ambientLight,kind==2,vis,dist,vitrified,${film?"1.":paving4?"max(1.-asphaltZone(P.xz),max(futureSmooth,max(eastTrack,chowa+kaze)))":"chowa+kaze"});
  }
  #if defined(PAVING)
  ${paving4&&!film?`// P28 正面。鏡像の文字面へ届く光線だけ、雨で平滑になった面の赤の反射を保つ。
  if(kind==1&&!mapped&&abs(P.y)<.012&&P.x>49.&&P.x<61.&&P.z>78.8&&P.z<84.16&&
     P.z<80.149+.2421*(P.x-45.)&&captureFloor< -19.&&abs(wetLevel)<.08&&power>.01){
    vec2 axis28=vec2(-.3168,.94849);
    float facing28=dot(view.xz,axis28);
    float depth28=dot(P.xz-vec2(53.003,79.554),axis28);
    float run28=depth28/max(facing28,.075);
    float signX=P.x-run28*view.x;
    float signY=run28*view.y+.024;
    float latin=max(abs(signX-54.3425)-1.3395,abs(signY-.314)-.266);
    float han=max(abs(signX-56.2275)-.4555,abs(signY-1.06)-.87);
    float mask28=(1.-smoothstep(.039,.197,min(latin,han)))*smoothstep(.13,.29,facing28)*smoothstep(.013,.114,depth28);
    if(mask28>.001){
      vec4 q28=wetProjection*vec4(P.x,wetLevel,P.z,1.);
      vec2 tex28=q28.xy*.5/max(.001,q28.w)+.5;
      vec2 rim28=min(tex28,1.-tex28);
      mask28*=smoothstep(.0,.057,min(rim28.x,rim28.y))*step(.001,q28.w);
      vec2 texel28=1./vec2(textureSize(wetMirror,0));
      vec2 rough28=vec2(noise2(P.xz*63.),noise2(P.xz*133.));
      tex28+=texel28*rough28*vec2(2.51,5.26);
      // 立体と遮蔽物を既存の鏡像から再利用。赤く発光する画素がなければ色を発生させない。
      vec3 light28=textureLod(wetMirror,tex28,mix(1.45,.57,rain)).rgb;
      vec2 blur28=vec2(.0,texel28.y*3.72);
      light28=light28*.65+.175*(textureLod(wetMirror,tex28-blur28,1.63).rgb+textureLod(wetMirror,tex28+blur28,1.63).rgb);
      float red28=max(.0,light28.r-1.48*max(light28.g,light28.b));
      red28*=smoothstep(.19,.54,light28.r)*smoothstep(.042,.264,red28);
      float sheen28=mask28*power*mix(.244,.517,rain)*(.869+.51*rough28.x+.54*rough28.y);
      float reflected=min(1.17,red28)*smoothstep(.19,.94,red28)*sheen28*(1.-.69*smoothstep(.35,.91,view.y));
      result.r=max(result.r,reflected);
    }
  }
`:""}
  #endif
  #ifdef FACADES
  if(building==77.)result=wetWall(result,n,view,base,power,dist);
  #endif
  if(any(isnan(result))||any(isinf(result)))result=max(base*.41,vec3(.027));
  #ifdef LUMINOUS_SHELL
`+shellJoints+`
  #endif
  gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);
  #ifdef FACADES
  // X02の簡略面。流下が読み取れる間だけ、黒い外壁に近景と同じ履歴用の印を付ける。
  if(building==77.&&P.y>.1&&P.y<11.94&&abs(n.y)<.54&&dist<96.)
    gl_FragColor.a=.125;
  #endif
}`;var frag=surfaceFragment(false);async function sunlight2(renderer,scene,terrainSource,mobile,lightweight=false,finish2=""){const cutouts=[];const compact=mobile&&lightweight;function checkLighting(){if(modelSignal.aborted)throw new DOMException("照明の準備を中断しました","AbortError")}async function volume(name,...args){const t=await voxel(name,...args);checkLighting();if(name==="vapor")t.wrapS=t.wrapT=t.wrapR=T14.RepeatWrapping;if(lightweight)uploadLighting(renderer,t);return t}async function surface2(name,repeat=true){const t=await texture(name,repeat,modelSignal);if(compact){checkLighting();if(name==="sky1")wrapSky(t);renderer.initTexture(t)}return t}const reflected=volume("bounce",456,288,24);const skyVolume=()=>volume("skyLight",832,592,24);const[optData,bounce,vapor,beam,skyLight,stoneN,woodN,sky,wood,stone2,grass2,grain,island,course,future,terrain2]=await Promise.all([readModel("model/optics.bin","arrayBuffer"),reflected,volume("vapor",96,96,96),volume("beam",2048,48,32),compact?reflected.then(skyVolume):skyVolume(),surface2("stoneNormal"),surface2("woodNormal"),surface2("sky1",false),surface2("hinoki_planks"),surface2("concrete_pavement_02"),surface2("grass_ground"),surface2("wear"),surface2("island",false),readModel("model/signature-course.dat","gzip"),readModel("model/future-paving.dat","gzip"),terrainSource]);checkLighting();if(course.byteLength!==1344*171)throw Error("シグネチャーゾーンの測量表のサイズが違います");if(!compact){sky.wrapS=T14.RepeatWrapping;sky.needsUpdate=true}function uploadSurfaces(){checkLighting();if(compact)return;for(const t of[stoneN,woodN,sky,wood,stone2,grass2,grain,island])renderer.initTexture(t)}const sun=v3(-.88,1.18,.49).normalize();const optics=new T14.DataTexture(new Float32Array(optData),4,256,T14.RGBAFormat,T14.FloatType);optics.needsUpdate=true;const tones=new Uint8Array(12288),cells=atob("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");for(let i=0;i<cells.length;i+=3)tones[cells.charCodeAt(i)+256*cells.charCodeAt(i+1)]=cells.charCodeAt(i+2);const fields=new Uint8Array(24576);const runs=atob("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");let pos=0;for(let i=0;i<runs.length;){const u2=runs.charCodeAt(i++);if(u2)fields[pos++]=u2;else{const n2=runs.charCodeAt(i++);fields.fill(runs.charCodeAt(i++),pos,pos+n2);pos+=n2}}if(pos!==12288)throw Error("NTT前の地表記録の長さが違います");fields.set(tones,12288);const rig=areaRig(mobile,new Uint8Array(course),eastWalkFields(fields),futurePavingRows(new Uint8Array(future)));const uniforms={...rig.uniforms,waterNight:wrap(0),upperSky:wrap(v3()),middleSky:wrap(v3()),lowSky:wrap(v3()),beltSky:wrap(v3()),droneSky:wrap(0),quayCrest:wrap(new Float32Array(44)),quay:wrap(Array.from({length:8},()=>v3())),archLight:wrap(Array.from({length:17},()=>v3())),letterGate:wrap(Array.from({length:5},()=>v3())),innerWash:wrap(new Float32Array(64)),koreaFlux:wrap([v3(),v3(),v3()]),hornSignal:wrap(Array.from({length:6},()=>new T14.Vector4(0,0,0,0))),optics:wrap(optics),rain:wrap(0),after:wrap(0),wetLevel:wrap(0),captureFloor:wrap(-200),wetProjection:wrap(new T14.Matrix4),wetMirror:wrap(null),bounce:wrap(bounce),skyReady:wrap(0),cloud:wrap(null),cirrus:wrap(null),vapor:wrap(vapor),thickness:wrap(0),tourNight:wrap(0),spectacle:wrap(0),flying:wrap(0),stars:wrap(null),curtain:wrap(null),moon:wrap(null),fire:wrap(0),dream:wrap(0),spill:wrap(v3()),beamVolume:wrap(beam),skyVolume:wrap(skyLight),stoneNormal:wrap(stoneN),woodNormal:wrap(woodN),sun:wrap(sun),night:wrap(0),eventColor:wrap(v3(.47,.28,.84)),dusk:wrap(0),time:wrap(0),sky:wrap(sky),ambient:wrap(terrain2.ao),wood:wrap(wood),grass:wrap(grass2),stone:wrap(stone2),grain:wrap(grain),island:wrap(island),coarse:wrap(mobile?.42:.22)};const weatherLayers=cloudClock(T14);const dome=new T14.Mesh(new T14.SphereGeometry(5100,40,25),new T14.ShaderMaterial({uniforms:{...uniforms,...weatherLayers.uniforms},side:T14.BackSide,depthWrite:false,defines:{CLOUD_STEPS:mobile?20:34},vertexShader:vert,fragmentShader:varying+air+layered(cloudShader)+heavens+`
  void main(){vec3 d=normalize(P-cameraPosition);gl_FragColor=vec4(dreamSky(d,daylightSky(d,atmosphere(d))),1.);}`}));dome.renderOrder=-100;scene.add(dome);const depth3=new T14.MeshDepthMaterial({side:T14.DoubleSide});function prepareShadow(){const batch={children:[]},seen=new Set;const add=(m,material2)=>{const proxy=Object.create(m);proxy.material=material2;batch.children.push(proxy)};batch.traverse=batch.traverseVisible=visit=>{for(const m of batch.children)visit(m)};const masks=new Map(cutouts.map(item=>[item.m,item.cutout]));scene.traverseVisible(m=>{if(!m.isMesh||m===dome)return;const mat=masks.get(m)||m.material;if(!mat?.visible)return;if(mat.allowOverride===false){if(mat.defines?.SPRAYS||m.name==="銀幕遠景"||m.name==="ETFE 外周とアトリウム"){if(!seen.has(mat)){seen.add(mat);add(m,mat)}}return}const a=m.geometry.attributes;const key=(m.isInstancedMesh?1:0)+(m.instanceColor?2:0)+(a.normal?4:0);if(!seen.has(key)){seen.add(key);add(m,depth3)}});const target=renderer.getRenderTarget();try{renderer.setRenderTarget(wideTarget);renderer.compile(batch,wideCamera,scene)}finally{renderer.setRenderTarget(target)}}let wideTarget,wideCamera;const gl=renderer.isWebGLRenderer?renderer.getContext():null;const textureEdge=gl?renderer.capabilities.maxTextureSize:renderer.device.limits.maxTextureDimension2D;const targetEdge=gl?Math.min(textureEdge,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),...gl.getParameter(gl.MAX_VIEWPORT_DIMS)):textureEdge;const maps=[mobile?2048:4096,mobile?1024:2048].map((requested,i)=>{const size=Math.min(requested,targetEdge);const fb=new T14.WebGLRenderTarget(size,size,{format:T14.RedFormat,depthTexture:new T14.DepthTexture(size,size)});fb.depthTexture.type=T14.UnsignedIntType;const half=i?38:621,cam=new T14.OrthographicCamera(-half,half,half,-half,.1,i?270:2100);if(!i){wideTarget=fb;wideCamera=cam}const transform=new T14.Matrix4;uniforms[i?"closeShadow":"shadow"]=wrap(fb.depthTexture);uniforms[i?"nearTransform":"shadowTransform"]=wrap(transform);return function(center2,distant){cam.position.copy(center2).addScaledVector(sun,i?130:1e3);cam.lookAt(center2);cam.updateMatrixWorld();transform.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);renderer.setRenderTarget(fb);scene.overrideMaterial=depth3;dome.visible=false;for(const item of cutouts)item.m.material=item.cutout;const skip=i&&distant?.visible&&center2.x*center2.x+center2.z*center2.z<800*800;if(skip)distant.visible=false;try{renderer.render(scene,cam);if(!i)renderer.releaseShadow?.(fb)}finally{if(skip)distant.visible=true;for(const item of cutouts)item.m.material=item.mat;dome.visible=true;scene.overrideMaterial=null;renderer.setRenderTarget(null)}}});const common=layered(frag);const pavingShader=layered(surfaceFragment(true));const paintedWalk=layered(surfaceFragment(false,false,true));const tag="    base=pow(base,vec3(.93))*vec3(1.02,1.025,1.025);";const otherWalls=finish2.replace(zannen.finish,"\n    {\n      vec2 a=P.xz-vec2(-232.295,79.76);\n      vec2 b=P.xz-vec2(-226.365,83.47);\n      vec2 ax=abs(vec2(dot(a,vec2(.9654,.261)),dot(a,vec2(-.261,.9654))));\n      vec2 bx=abs(vec2(dot(b,vec2(.795,-.607)),dot(b,vec2(.607,.795))));\n      bool room=(ax.x<1.455&&ax.y<2.705)||(bx.x<2.988&&bx.y<1.909);\n      float luminance=dot(base,vec3(.254,.627,.119));\n      vec2 q=abs(n.y)>.58?P.xz:vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);\n      if(!room&&P.y<2.64&&P.y>.024){\n        float grainA=texture2D(grain,q*.777).r;\n        float grainB=texture2D(grain,q*1.783).g;\n        float grainC=texture2D(grain,q*.241).b;\n        if(n.y>.49&&P.y<.942)base=vec3(.772,.739,.701)*(.61+.41*grainA+.38*grainB);\n        else{\n          base=vec3(.697,.524,.423)*(.232+.36*luminance+.47*grainA+.44*grainB+.235*grainC);\n          vec2 gritCell=floor(q*170.);\n          float grainD=fract(52.982*fract(dot(gritCell,vec2(.06711,.00584))));\n          float fade=1.-smoothstep(.45,1.56,length(fwidth(q))*170.);\n          base+=.085*smoothstep(.582,.80,grainB)+.35*(grainD-.5)*fade;\n          gloss=.038;\n        }\n      }else if(room){\n        base=vec3(.381,.357,.35)*(.536+1.037*luminance+.185*sampleGrit.r);\n      }else if(P.y>=2.64) base=vec3(.183,.167,.163)*(.609+.87*luminance);\n    }\n");const facadeShader=common.replace(tag,tag+"\n"+otherWalls);const stoneShader=common.replace(tag,tag+"\n"+finish2);function variant(){if(this.fragmentShader===common||this.defines?.FACADES||this.defines?.PAVING)return"";const kind=this.uniforms.kind?.value;return Number.isInteger(kind)?"kind"+kind:""}let filmShader;function specialize(shader){if(this.defines?.SIGN_FILM)shader.fragmentShader=filmShader??=layered(surfaceFragment(true,true));if(variant.call(this))shader.fragmentShader=shader.fragmentShader.replace("uniform int kind;","const int kind="+this.uniforms.kind.value+";")}function material(kind,tex=null,tint=[.78,.75,.7],vertexColors=false,facades2=false,group=-1){const mat=new T14.ShaderMaterial({defines:facades2?{FACADES:1,LUMINOUS_SHELL:1}:kind===1?{PAVING:1}:{},uniforms:{...uniforms,kind:wrap(kind),tex:wrap(tex),mapped:wrap(!!tex),measuredWest:wrap(false),tint:wrap(v3(...tint))},vertexShader:vert,fragmentShader:facades2?group===73?stoneShader:facadeShader:kind===1?vertexColors?paintedWalk:pavingShader:common,side:T14.DoubleSide,vertexColors});if(facades2){mat.uniforms.venueGroup=wrap(group);mat.uniforms.shellMode=wrap(0);mat.defaultAttributeValues.onShell=[0]}mat.customProgramCacheKey=variant;mat.onBeforeCompile=specialize;return mat}function updateRig(p){const previous2=uniforms.lightList.value;rig.update(p);const list=uniforms.lightList.value;if(compact&&list!==previous2)uploadLighting(renderer,list)}let dirty=true,near2=v3(999,0,0);const wide3=v3();function update(p,sec,distant){uniforms.time.value=sec;updateRig(p);dome.position.copy(p);const r2=p.x*p.x+p.z*p.z;if(r2>850*850||(wide3.x||wide3.z)&&r2>785*785){const x=p.x-wide3.x,z=p.z-wide3.z;if(x*x+z*z>440*440){wide3.set(Math.round(p.x/360)*360,0,Math.round(p.z/360)*360);dirty=true}}else if(wide3.x||wide3.z){wide3.set(0,0,0);dirty=true}if(dirty)maps[0](wide3);if(dirty||near2.distanceTo(p)>22){near2.copy(p);maps[1](v3(p.x,6,p.z),distant)}dirty=false}function wrapSky(t){if(t.wrapS!==T14.RepeatWrapping){t.wrapS=T14.RepeatWrapping;t.needsUpdate=true}}function uploadSky(t){checkLighting();wrapSky(t);if(!t.onUpdate&&t.image?.removeAttribute)t.onUpdate=()=>{t.onUpdate=null;t.image.removeAttribute("src")};renderer.initTexture(t)}const skyImage=name=>texture(name,false,modelSignal,compact?uploadSky:void 0);let cloudPromise=null;async function loadCloud(){if(uniforms.skyReady.value)return;if(!cloudPromise)cloudPromise=volume("cloud",128,128,252).catch(e=>{cloudPromise=null;throw e});const[cloud,cirrus]=await Promise.all([cloudPromise,skyImage("sky3")]);checkLighting();wrapSky(cirrus);uniforms.cloud.value=cloud;uniforms.cirrus.value=cirrus;uniforms.skyReady.value=1}let clock=0,hour=12,wet=false,currentShow=null,previous=-100,evening=null;function sunlightAt(h,water){hour=h;wet=water;const actual=currentShow==="day"?12:hour;const curve=dayCurve(actual);if(evening)uniforms.sky.value=curve.dusk>.56?evening:sky;const isDark=curve.night||uniforms.dream.value>.5;uniforms.tourNight.value=Number(isDark);uniforms.night.value=currentShow?Number(currentShow!=="day"):uniforms.tourNight.value;uniforms.after.value=uniforms.night.value?0:curve.after;uniforms.dusk.value=curve.dusk;uniforms.rain.value=Number(water);sun.set(...curve.dir).normalize();weatherLayers.update(actual,water);if(Math.abs(actual-previous)>.063){dirty=true;previous=actual}}async function setTime(h=12,water=false,magic=false,advance=false){const token=++clock;const curve=dayCurve(h);const[late]=await Promise.all([advance||curve.dusk>.56?evening||skyImage("sky2"):null,(advance||!curve.night)&&!magic?loadCloud():null,magic?loadStars():null]);checkLighting();if(token!==clock)return;if(late){evening=late;wrapSky(late)}uniforms.dream.value=Number(magic);sunlightAt(h,water)}function show(id2){uniforms.waterNight.value=id2==="night"?1:0;currentShow=id2;sunlightAt(hour,wet)}async function loadStars(){if(uniforms.stars.value)return;const names2=["stars","moon","curtain"];const packed=await Promise.all(names2.map(skyImage));checkLighting();packed.forEach((t,i)=>{wrapSky(t);uniforms[names2[i]].value=t})}function forestFloor(channel){const tile=material(1,channel);if(tile.uniforms.mapped.value)tile.fragmentShader=layered(surfaceFragment(true,false,true,true)).replace("uniform bool mapped,measuredWest;","const bool mapped=true,measuredWest=false;");return tile}return{textureEdge,targetEdge,prepareShadow,uniforms,rig,material,forestFloor,update,uploadSurfaces,cutouts,setTime,show,sunlightAt,cloudShape(name){const chosen=weatherLayers.select(name);weatherLayers.update(currentShow==="day"?12:hour,wet);return chosen},refresh(){dirty=true},get sceneHour(){return hour},nearChanged(){near2.set(999,0,0)},get closing(){return hour>=20.999&&!currentShow&&!uniforms.dream.value},setSky(mode){return setTime(mode==="night"?20:mode==="rain"?17.94:hour,mode==="rain",mode==="dream")},setDusk(on){return setTime(on?17.4:12,false)}}}var{gaps,curb,lake,isle,V:V2,J,streetStart,road:road4,opening,rear,underStart}={"gaps":[[[344.445,14.424],[344.28,13.82],[344.29,12.59],[340.16,12.59],[340.16,16.34],[340.27,16.473],[346.148,27.945],[346.95,29.61],[347.66,30.12],[348.98,30.28],[349.242,30.287],[349.167,30.363],[367.088,30.316],[358.246,21.465],[360.1,21.97],[361.39,22.41],[363.27,23.92],[364.23,24.98],[365.75,25.94],[365.75,27.735],[375,27.69],[376.8,27.681],[376.8,28.02],[376.8,30.35],[376.8,31.314944],[375,31.32335],[371,31.34203],[367,31.36071],[363,31.37939],[359,31.39807],[355,31.41675],[351,31.43543],[347,31.45411],[343,31.47279],[343,39],[345.4,44],[348.6,47.6],[350.8,48.4],[352.46,46.03],[357.752,40.828],[361.02,37.817],[366.612,44.616],[370.404,41.895],[372.948,40.347],[377.002,38.335],[379.498,37.432],[382.237,36.489],[385.909,35.565],[389.692,34.994],[390.107,33.96],[392.644,33.723],[392.696,37.164],[395.218,37.205],[396.956,33.696],[400.377,37.509],[403.481,37.854],[406.391,38.437],[409.784,39.011],[411.2,35.474],[413.717,36.482],[415.46,37.25],[418.4,38.522],[422.957,41.453],[426.43,44.07],[428.5,40.87],[422.8,34.94],[418,31.12254],[415,31.13655],[411,31.15523],[407,31.17391],[403,31.19259],[399,31.21127],[395,31.22995],[391,31.24863],[387,31.26731],[383,31.28599],[379.24,31.3035492],[379.24,30.35],[379.24,28.02],[379.24,27.669],[379.77,27.666],[422.8,27.453],[422.8,25.673],[368.53,25.94],[368.587,25.67],[369.31,24.074],[367.371,24],[367.51,23.62],[369.28,19.6],[368.77,19.08],[367.78,18.36],[366.77,18.42],[366.07,18.91],[365.52,19.078],[365.12,18.78],[364.53,18.33],[363.22,17.84],[362.29,17.65],[360.49,17.45],[358.67,17.49],[358.07,17.56],[357.62,17.84],[357.21,18.49],[356.49,19.66],[356.463,19.687],[350.158,13.422],[350.167,25.591]]],"curb":[[[350.168,26.279],[356.612,19.835],[350.158,13.422]],[[367.088,30.316],[358.118,21.337],[349.167,30.363]]],"lake":[[[350.472,25.545],[356.182,19.835],[350.462,14.154]],[[366.356,30.014],[358.118,21.768],[349.899,30.057]]],"isle":[[361.6,19.03],[361.87,19.44],[362.64,20.08],[363.41,20.67],[364.06,20.72],[364.56,20.29],[364.64,19.84],[364.31,19.39],[363.53,18.89],[362.43,18.575],[361.87,18.593]],"V":[[348.98,-.612,30.28],[346.95,-.612,29.61],[347.66,-.612,30.12],[350.168,-.612,26.279],[349.242,-.612,30.287],[358.118,-.714,21.337],[358.246,-.714,21.465],[360.1,-.714,21.97],[361.87,-.714,19.44],[361.39,-.714,22.41],[361.6,-.714,19.03],[368.587,-.714,25.67],[364.23,-.714,24.98],[365.75,-.714,25.94],[367.371,-.714,24],[369.31,-.714,24.074],[369.28,-.714,19.6],[368.77,-.714,19.08],[367.78,-.714,18.36],[366.77,-.714,18.42],[363.53,-.714,18.89],[364.53,-.714,18.33],[363.22,-.714,17.84],[360.49,-.714,17.45],[358.67,-.714,17.49],[357.62,-.714,17.84],[358.07,-.714,17.56],[357.21,-.714,18.49],[356.49,-.714,19.66],[356.463,-.714,19.687],[356.612,-.714,19.835],[344.28,-0,13.82],[340.16,-0,16.34],[344.445,-0,14.424],[344.29,-0,12.59],[340.16,-0,12.59],[340.27,-0,16.473],[346.148,-.612,27.945],[362.64,-.714,20.08],[364.06,-.714,20.72],[366.07,-.714,18.91],[364.31,-.714,19.39],[361.87,-.714,18.593],[362.29,-.714,17.65],[350.167,-.6107,25.591],[363.41,-.714,20.67],[363.27,-.714,23.92],[364.56,-.714,20.29],[365.52,-.714,19.078],[362.43,-.714,18.575],[364.64,-.714,19.84],[365.12,-.714,18.78],[368.53,-.714,25.94],[365.75,-.714,27.735],[375,-.714,27.69],[376.8,-.7641,27.681],[376.8,-.714,27],[379.24,-.714,27],[379.24,-.7468,27.669],[379.77,-.714,27.666],[422.8,-.714,27.453],[422.8,-.714,25.673],[376.8,-.789,28.02],[379.24,-.764,28.02],[376.8,-.939,30.35],[379.24,-.939,30.35],[376.8,-.967,31.314944],[379.24,-1.005,31.3035492],[351,-.274,31.43543],[343,0,39],[345.4,-.0151,44],[352.46,-.0496,46.03],[348.6,0,47.6],[350.8,0,48.4],[361.02,-.4516,37.817],[366.612,-.5285,44.616],[370.404,-.6703,41.895],[387,-1.138,31.26731],[389.692,-1.1785,34.994],[390.107,-1.199,33.96],[392.644,-1.2554,33.723],[392.696,-1.227,37.164],[395.218,-1.2746,37.205],[403,-1.52,31.19259],[400.377,-1.4064,37.509],[403.481,-1.4906,37.854],[411.2,-1.6058,35.474],[406.391,-1.5523,38.437],[409.784,-1.5878,39.011],[422.957,-1.614,41.453],[422.8,-1.614,34.94],[418.4,-1.614,38.522],[426.43,-1.614,44.07],[428.5,-1.614,40.87],[415.46,-1.614,37.25],[418,-1.614,31.12254],[415,-1.614,31.13655],[411,-1.614,31.15523],[385.909,-1.0727,35.565],[383,-1.048,31.28599],[377.002,-.8749,38.335],[375,-.94,31.32335],[347,-.138,31.45411],[343,0,31.47279],[367,-.782,31.36071],[372.948,-.7578,40.347],[396.956,-1.3467,33.696],[407,-1.595,31.17391],[391,-1.247,31.24863],[371,-.864,31.34203],[357.752,-.2831,40.828],[359,-.564,31.39807],[363,-.691,31.37939],[379.498,-.9323,37.432],[413.717,-1.6106,36.482],[382.237,-.9815,36.489],[355,-.429,31.41675],[399,-1.417,31.21127],[395,-1.319,31.22995],[366.333,-.7668,27.87],[366.333,-.7668,29.28],[367.18,-.7857,30.25],[363,-.691,30.79],[376.8,-.967,30.35],[376.8,-.967,28.02],[376.8,-.967,27.681],[375,-.94,27.69],[365.75,-.7536,27.735],[367.18,-.7857,30.74],[379.24,-1.005,30.35],[422.8,-1.614,27.453],[422.8,-1.614,31.100124],[379.77,-1.0111,27.666],[379.24,-1.005,27.669],[379.24,-1.005,28.02],[367.51,-.714,23.62]],"J":[0,1,2,3,0,4,5,6,7,8,7,9,7,8,10,52,53,54,52,57,61,11,15,14,17,18,19,20,21,22,10,23,24,25,24,26,24,25,27,28,29,30,31,32,33,31,34,35,33,32,36,1,3,37,3,5,30,5,7,10,38,8,9,40,16,17,135,40,47,17,19,40,41,21,20,23,42,43,30,27,28,32,31,35,44,36,37,23,10,42,45,38,9,12,39,46,47,40,48,49,22,43,5,27,30,36,44,33,46,45,9,47,48,50,37,3,44,45,46,39,1,0,3,135,39,12,5,3,4,53,52,13,24,27,5,57,52,56,24,5,10,51,50,48,43,42,49,50,51,41,20,22,49,21,41,51,13,11,14,54,55,56,57,58,59,59,60,61,16,40,135,39,135,47,57,59,61,54,56,52,135,12,14,11,13,52,55,62,63,55,57,56,57,55,63,62,64,65,65,63,62,64,66,67,67,65,64,13,14,12,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,89,92,93,94,95,96,86,96,97,98,77,99,100,66,101,69,102,103,72,71,70,104,76,105,78,77,98,80,82,106,107,85,87,90,89,93,95,91,90,77,79,108,105,101,109,69,68,102,70,71,110,101,105,100,107,87,86,95,94,91,86,97,107,80,108,79,110,68,70,111,74,112,66,100,113,96,114,94,85,107,83,115,99,67,68,110,116,67,113,115,96,86,114,74,116,110,99,115,98,117,84,83,116,74,111,84,117,106,112,74,104,118,106,117,76,104,74,106,118,80,104,105,109,108,80,118,113,67,66,119,120,121,104,122,112,123,101,66,124,125,126,126,127,119,122,104,128,126,109,101,123,124,126,109,119,121,109,128,104,101,123,126,109,121,128,119,109,126,129,67,99,130,95,131,83,130,132,132,133,134,132,129,99,130,96,95,129,132,134,130,97,96,132,99,77,130,107,97,132,77,108,130,83,107,132,108,118,117,83,132,132,118,117],"streetStart":210,"road":[[343,0],[347,-.138],[351,-.274],[355,-.429],[359,-.564],[363,-.691],[367,-.782],[371,-.864],[375,-.94],[376.8,-.967],[379.24,-1.005],[383,-1.048],[387,-1.138],[391,-1.247],[395,-1.319],[399,-1.417],[403,-1.52],[407,-1.595],[411,-1.614],[415,-1.614],[418,-1.614]],"opening":[[422.8,31.100124],[422.8,27.453],[422.8,25.673],[368.53,25.94],[368.587,25.67],[369.31,24.074],[367.371,24],[367.51,23.62],[369.28,19.6],[368.77,19.08],[367.78,18.36],[366.77,18.42],[366.07,18.91],[365.52,19.078],[365.12,18.78],[364.53,18.33],[363.22,17.84],[362.29,17.65],[360.49,17.45],[358.67,17.49],[358.07,17.56],[357.62,17.84],[357.21,18.49],[356.49,19.66],[356.463,19.687],[350.158,13.422],[350.167,25.591],[344.445,14.424],[344.28,13.82],[344.29,12.59],[340.16,12.59],[340.16,16.34],[340.27,16.473],[346.148,27.945],[346.95,29.61],[347.66,30.12],[348.98,30.28],[349.242,30.287],[349.167,30.363],[367.088,30.316],[358.246,21.465],[360.1,21.97],[361.39,22.41],[363.27,23.92],[364.23,24.98],[365.75,25.94],[365.75,27.735],[366.333,27.87],[366.333,29.28],[367.18,30.25],[367.18,30.74],[363,30.79],[363,31.37939],[359,31.39807],[355,31.41675],[351,31.43543],[347,31.45411],[343,31.47279],[343,39],[345.4,44],[348.6,47.6],[350.8,48.4],[352.46,46.03],[357.752,40.828],[361.02,37.817],[366.612,44.616],[370.404,41.895],[372.948,40.347],[377.002,38.335],[379.498,37.432],[382.237,36.489],[385.909,35.565],[389.692,34.994],[390.107,33.96],[392.644,33.723],[392.696,37.164],[395.218,37.205],[396.956,33.696],[400.377,37.509],[403.481,37.854],[406.391,38.437],[409.784,39.011],[411.2,35.474],[413.717,36.482],[415.46,37.25],[418.4,38.522],[422.957,41.453],[426.43,44.07],[428.5,40.87],[422.8,34.94],[418,31.12254]],"rear":[[[365.75,27.735],[375,27.69],[376.8,27.681],[376.8,28.02],[376.8,30.35],[376.8,31.314944],[375,31.32335],[371,31.34203],[367,31.36071],[363,31.37939],[363,30.79],[367.18,30.74],[367.18,30.25],[366.333,29.28],[366.333,27.87]],[[379.24,27.669],[379.77,27.666],[422.8,27.453],[422.8,31.100124],[418,31.12254],[415,31.13655],[411,31.15523],[407,31.17391],[403,31.19259],[399,31.21127],[395,31.22995],[391,31.24863],[387,31.26731],[383,31.28599],[379.24,31.3035492],[379.24,30.35],[379.24,28.02]]],"underStart":363};var axis2=(u2,v2)=>[340.53+.456*u2+.88998*v2,16.98+.88998*u2-.456*v2];function inside(x,z,ring){let on=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const[ax,az2]=ring[i],[bx,bz]=ring[j];if(az2>z!==bz>z&&x<(bx-ax)*(z-az2)/(bz-az2)+ax)on=!on}return on}function near(x,z,ring,r,close=true){for(let i=0;i<ring.length-(close?0:1);i++){const[ax,az2]=ring[i],[bx,bz]=ring[(i+1)%ring.length];const a=bx-ax,b=bz-az2,t=Math.max(0,Math.min(1,((x-ax)*a+(z-az2)*b)/(a*a+b*b)));if((x-ax-t*a)**2+(z-az2-t*b)**2<r*r)return true}return false}var rails=[0,4.65].map(v2=>[axis2(-.55,v2),axis2(12.28,v2)]);var panels=[[[340.426,27.755],[340.214,30.315]],[[348.73,13.22],[345.12,13.242]]];var lip3=[18.89,20.28,21.65,23.11,24.52,25.27,26.107,26.414,27.122,27.734,27.752,27.758,28.391,28.397,29.031,29.037,29.682,29.688,30.943,30.949,30.966,31.417,31.56];var radial=(z,u2)=>Math.sqrt((340.55+u2)**2-z*z);function lipX(x,z,pad=0){if(x<338.75||x>340.64||z<lip3[0]-pad||z>lip3.at(-1)+pad)return;for(let j=1;j<lip3.length;j++){const a=lip3[j-1],b=lip3[j];if(z>b&&j!==lip3.length-1)continue;const dx=(z-a)/(b-a);const left2=radial(a,0)*(1-dx)+radial(b,0)*dx;const span=radial(a,.126)*(1-dx)+radial(b,.126)*dx-left2;const u2=.126*(x-left2)/span;if(u2>=-pad&&u2<.126+pad)return u2;return}}function womenSouthBase(x){for(let i=1;i<road4.length;i++){const[u2,h]=road4[i-1],[v2,H2]=road4[i];if(x<=v2)return h+(H2-h)*Math.max(0,(x-u2)/(v2-u2))}return road4.at(-1)[1]}function womenBarrier(x,z){if(lipX(x,z,.131)!==void 0)return true;if(x<339.94||x>428.72||z<12.37||z>48.62)return false;if(z>27.43&&z<31.5&&x>=363&&rear.some(loop=>inside(x,z,loop)))return true;for(const line of panels)if(near(x,z,line,.208,false))return true;for(const pool of curb)if(inside(x,z,pool)||near(x,z,pool,.17))return true;if(womenSouthBed(x,z)||womenCourtBed(x,z,"west")||inside(x,z,isle)||near(x,z,isle,.13))return true;if(x>345.8&&near(x,z,gaps[0],.124)){if(z<31.1||x>351||z<43)return true}for(const rail of rails)if(near(x,z,rail,.164,false))return true;return false}function plane(x,z,bed=false){const apron=z>31.3-.00467*(x-380)+.001;const end3=bed?J.length:z>31.3-.00467*(x-380)-.001?underStart:streetStart;for(let i=bed?underStart:apron?streetStart:0;i<end3;i+=3){const[a,h,b]=V2[J[i]],[c6,H2,d]=V2[J[i+1]],[e,K,f]=V2[J[i+2]];const den=(c6-a)*(f-b)-(d-b)*(e-a);const u2=((x-a)*(f-b)-(z-b)*(e-a))/den,v2=((z-b)*(c6-a)-(x-a)*(d-b))/den;if(u2>=-1e-5&&v2>=-1e-5&&u2+v2<=1.00001)return h+(H2-h)*u2+(K-h)*v2}}function womenHeight(x,z){const e=lipX(x,z);if(e!==void 0)return Math.min(.098,.088+e*1.111111,.216-e);if(x<340.15||x>428.51||z<12.58||z>48.41)return;const y2=plane(x,z);if(y2!==void 0)return y2;if(x>=350.5&&x<364.94&&z>30.31&&z<31.45){const h=womenPoolLevel(x,z,womenSouthBase);if(h!==void 0)return h}if(z>27.43&&z<31.5&&x>=363&&rear.some(loop=>inside(x,z,loop)))return plane(x,z,true)??womenSouthBase(x);if(inside(x,z,isle))return-.714;for(const pool of curb)if(inside(x,z,pool))return-.456}var surface=()=>varying+air+shade+`
uniform sampler2D grain;
void main(){
 vec3 n=normalize(cross(dFdx(P),dFdy(P)));
 vec3 view=normalize(cameraPosition-P);
 float light=lightAt(P,n),vis=max(0.,dot(sun,n))*light;
 float power=max(night,.76*dusk);
 vec3 tone=col;
 float a=U.x;
 vec2 uv=P.xz+vec2(.83,.49)*P.y;
 float mote=texture2D(grain,uv*.76).r-.5;
 float noise=texture2D(grain,uv*.106).g-.5;
 float center=.70710678*(P.x+P.z-377.963);
 float d=abs(center);
 float s=.70710678*(P.x-P.z-323.89);
 float l=clamp(s,center<0.?0.:-3.598,9.10);
 float falloff=exp(-3.52*abs(d-1.06))*exp(-4.*abs(l-s));

 float u=dot(P.xz-vec2(340.53,16.98),vec2(.456,.88998));
 float v=dot(P.xz-vec2(340.53,16.98),vec2(.88998,-.456));
 if(a<.5){
  float stone=fract(52.982*fract(dot(floor(uv*279.),vec2(.06711056,.00583715))))-.5;
  float aa=1.-smoothstep(.002,.009,length(fwidth(uv)));
  tone*=1.+.42*mote+.153*noise+.58*aa*stone;
  float slot=abs(u-11.964);
  if(v>0.&&v<4.65&&slot<.11){
   float beam=abs(fract(v*108.)-.5);
   float slit=1.-smoothstep(.021,.029+fwidth(u),slot);
   tone=mix(tone,vec3(.145,.143,.135)*(.88+.46*beam),slit);
  }
 }else if(a<1.5){
  tone*=1.+.12*mote+.06*noise;
 }else if(a<2.5){
  tone*=1.+.17*mote;
 }else if(a<3.5){
  vec2 g=texture2D(grain,P.xz*.093).rg-.5;
  vec3 N=normalize(vec3(g.x*.022,1.,g.y*.027));
  vec3 sky=atmosphere(reflect(-view,N));
  float fresnel=.021+.81*pow(1.-max(dot(view,N),0.),4.);
  vec3 water=vec3(.023,.042,.045)*(.66+.6*vis)*(1.-.74*power);
  vec3 mirror=water+sky*fresnel*(.48+.52*light)+pow(max(dot(reflect(-view,N),sun),0.),330.)*light*vec3(.82,.72,.62);
  gl_FragColor=vec4(haze(mirror,P),1.);
  return;
 }
 vec3 base=tone*(vec3(.713,.752,.814)*(.79+.21*max(n.y,0.))+vec3(.724,.678,.607)*vis);
 vec3 outLight=mix(base,tone*vec3(.139,.124,.128),power);
 if(a>.5&&a<1.5){
  outLight+=vec3(.34,.33,.32)*pow(max(dot(normalize(view+sun),n),0.),44.)*vis;
 }
 if(a<.5){
  vec2 b=vec2((u-9.28)*2.11,(v-3.82)*1.24);
  vec2 m=vec2((u-5.55)*2.15,(v-3.82)*1.27);
  vec2 w=vec2((u-12.17)*1.91,(v-1.12)*1.11);
  float point=exp(-dot(b,b))+exp(-dot(m,m))+exp(-dot(w,w));
  if(P.z<30.36)outLight+=power*vec3(1.,.618,.216)*(falloff*1.37+point*.99)*(.96+.24*mote);
 }else if(a>3.5&&a<4.5){
  outLight+=power*vec3(2.81,1.49,.48);
 }
 if(a>6.5){
  outLight+=tone*(.27+.13*noise+.24*mote)*(.83-.56*power);
 }else if(a>5.5){
  vec3 refl=atmosphere(reflect(-view,n));
  float k=.5+.5*dot(n,normalize(view+sun));
  float silver=1.22-.94*smoothstep(.0,.75,P.y)+.18*smoothstep(1.33,2.08,P.y);
  outLight=mix(outLight,refl,.285*k)+vec3(.21,.20,.19)*pow(k,54.)*vis;
  outLight+=(1.-power)*silver*vec3(.379,.397,.43)*(.92+.15*noise);
 }else if(a>4.5){
  outLight*=1.21+.29*power;
 }
 gl_FragColor=vec4(haze(outLight,P),1.);
}
`;function womenGround(scene,light,shape2){const north=opening.findIndex(q=>q[0]===369.28&&q[1]===19.6);const west4=opening.findIndex(q=>q[0]===350.158&&q[1]===13.422);const tip=opening.findIndex(q=>q[0]===349.167&&q[1]===30.363);const street=opening.findIndex(q=>q[0]===347&&q[1]===31.45411);const courtOpening=[...opening.slice(0,north+1),[369.27,13.92],[366.17,13.92],[352.09,13.97],...opening.slice(west4,tip+1),[350.5,30.3595],[350.5,31.437765],...opening.slice(street)];shape2.holes.push(new T15.Path(courtOpening.map(([x,z])=>new T15.Vector2(x,-z))));const p=[],c6=[],uv=[],idx=[];function add(points,tint,kind){const i=p.length/3;for(const pt of points){p.push(...pt);c6.push(...tint);uv.push(kind,0)}for(let j=1;j<points.length-1;j++)idx.push(i,i+j,i+j+1)}const sand=[.765,.661,.564],concrete2=[.612,.546,.473],metal=[.429,.425,.4],retaining=[.239,.165,.1];const xyz=([x,z],h)=>[x,h,z];function panel(a,b,y2,Y,tint,kind=2){add([xyz(a,y2),xyz(b,y2),xyz(b,Y),xyz(a,Y)],tint,kind)}const subgrade=[.236,.211,.18];const common=[];for(let i=0;i<J.length;i+=3){const face2=[V2[J[i]],V2[J[i+1]],V2[J[i+2]]];if(i>=streetStart&&i<underStart)common.push(...face2);else add(face2,i>=underStart?subgrade:sand,i>=underStart?2:0)}const apron=new T15.BufferGeometry;apron.setAttribute("position",new T15.Float32BufferAttribute(common.flat(),3));apron.setAttribute("uv",new T15.Float32BufferAttribute(new Float32Array(2*common.length).fill(-1),2));buildVenueNormals(apron);const way=new T15.Mesh(apron,light.material(1));way.name="日本館前と西の坂";scene.add(way);for(const loop2 of[courtOpening]){for(let i=0;i<loop2.length;i++){const a=loop2[i],b=loop2[(i+1)%loop2.length];const bank3=a[0]===350.5&&b[0]===350.5||rear.some(r=>near((a[0]+b[0])*.5,(a[1]+b[1])*.5,r,.001));const level2=p2=>i>=north&&i<=north+3?-.714:bank3?womenSouthBase(p2[0]):plane(...p2)??-.423;const y2=level2(a),Y=level2(b);const top=i>=2&&i<=north+2?-.656:0;if(y2<-.001||Y<-.001)add([xyz(a,y2),xyz(b,Y),xyz(b,top),xyz(a,top)],i>=2&&i<=north+2?concrete2:retaining,2)}}for(const[x,X2]of[[350.5,351],[351,355],[355,359],[359,363],[363,364.94]]){const at3=x2=>[x2,womenSouthBase(x2)-.017,30.316-.047/17.921*(x2-367.088)];const end3=x2=>[x2,womenSouthBase(x2)-.017,x2>=363?30.79-(x2-363)*.05/4.18:31.3-.00467*(x2-380)];if(x===359)add([at3(x),at3(X2),[363,womenSouthBase(363)-.017,31.37939],end3(x)],[.2,.25,.13],2);else add([at3(x),at3(X2),end3(X2),end3(x)],[.2,.25,.13],2)}for(const side3 of rear)for(let i=0;i<side3.length;i++){const a=side3[i],b=side3[(i+1)%side3.length];if(!near((a[0]+b[0])*.5,(a[1]+b[1])*.5,gaps[0],.001))continue;const y2=plane(...a),Y=plane(...b),u2=womenSouthBase(a[0]),v2=womenSouthBase(b[0]);if(y2!==void 0&&Y!==void 0&&(Math.abs(y2-u2)>.001||Math.abs(Y-v2)>.001))add([xyz(a,u2),xyz(b,v2),xyz(b,Y),xyz(a,y2)],retaining,2)}const rim2=[.748,.675,.583];for(const[start4,end3]of[[366.34,376.8],[379.24,422.04]]){const side3=x=>[x,27.82-.00467*(x-380)];const front2=x=>[x,30.13-.004955*(x-382.98)-2.48];const cuts=[start4,...road4.map(q=>q[0]).filter(x=>x>start4&&x<end3),end3];for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i],u2=front2(a),v2=front2(b),c7=side3(a),d=side3(b);const lo=x=>Math.min(-.797,womenSouthBase(x));add([xyz(u2,lo(a)),xyz(v2,lo(b)),xyz(v2,-.414),xyz(u2,-.414)],rim2,2);add([xyz(u2,-.414),xyz(v2,-.414),xyz(d,-.414),xyz(c7,-.414)],rim2,2);add([xyz(c7,-.414),xyz(d,-.414),[b,lo(b),d[1]-.001],[a,lo(a),c7[1]-.001]],retaining,2);if(i===1)panel(u2,c7,lo(a),-.414,rim2);if(i===cuts.length-1)panel(v2,d,lo(b),-.414,rim2)}}for(let k2=0;k2<2;k2++){const a=curb[k2],b=lake[k2];add(b.map(q=>xyz(q,-.467)),[.04,.075,.068],3);for(let j=0;j<3;j++){const l=(j+1)%3;panel(a[j],a[l],-.747,-.425,concrete2);panel(b[j],b[l],-.469,-.425,concrete2);add([xyz(a[j],-.425),xyz(a[l],-.425),xyz(b[l],-.425),xyz(b[j],-.425)],concrete2,2);if(k2===0&&j===0||k2===1&&j===1){const w=k2===0?.006:-.006;const edge2=q=>[q[0]+w,q[1]+w];panel(edge2(a[j]),edge2(a[l]),-.565,-.548,[.771,.623,.325],4)}}}function pipe(start4,end3,r){const dir=new T15.Vector3(...end3).sub(new T15.Vector3(...start4)).normalize();const u2=dir.clone().cross(Math.abs(dir.y)>.9?new T15.Vector3(1,0,0):new T15.Vector3(0,1,0)).normalize();const v2=dir.clone().cross(u2);const pos=(point3,j)=>{const a=j*Math.PI*.25;return point3.map((c7,k2)=>c7+r*(Math.cos(a)*u2.getComponent(k2)+Math.sin(a)*v2.getComponent(k2)))};for(let j=0;j<8;j++)add([pos(start4,j),pos(end3,j),pos(end3,j+1),pos(start4,j+1)],metal,1);for(const a of[start4,end3])add(Array.from({length:8},(_,j)=>pos(a,j)),metal,1)}for(const v2 of[0,4.65]){const railing=[];for(const u2 of[-.56,-.09,...Array.from({length:16},(_,j)=>.65+.75*j),12.28]){const[x,z]=axis2(u2,v2);const y2=plane(...axis2(u2,v2===0?.035:4.615))??-Math.max(0,Math.min(.612,.0515*(u2-.2)));const top=[x,y2+.747,z];if(u2<=11.91&&(u2>-.5||v2===0))pipe([x,y2-.015,z],top,.012);if(railing.length)pipe(railing.at(-1),top,.019);railing.push(top)}}const marks={W:"0,0 17,0 23,67 38,0 62,0 76,67 83,0 100,0 85,100 66,100 50,20 33,100 15,100",O:"50,0 Q100,0,100,50 Q100,100,50,100 Q0,100,0,50 Q0,0,50,0;50,21 Q21,21,21,50 Q21,79,50,79 Q79,79,79,50 Q79,21,50,21",M:"0,100 0,0 25,0 50,52 75,0 100,0 100,100 81,100 81,25 61,68 39,68 19,25 19,100",E:"0,0 100,0 100,20 24,20 24,39 68,39 68,60 24,60 24,80 100,80 100,100 0,100",N:"0,100 0,0 26,0 78,39 78,0 100,0 100,100 78,100 78,64 22,21 22,100",S:"94,12 C74,-4,6,-9,6,28 C6,68,73,51,73,70 C73,86,34,84,12,71 2,88 C26,106,98,108,98,70 C98,28,31,48,31,28 C31,16,63,15,84,28",P:"0,100 0,0 64,0 Q100,0,100,33 Q100,67,65,67 25,67 25,100;25,22 25,45 60,45 Q75,45,75,33 Q75,22,60,22",A:"0,100 34,0 66,0 100,100 75,100 67,77 33,77 25,100;40,56 60,56 50,22",V:"0,0 25,0 50,78 75,0 100,0 65,100 35,100",I:"0,0 100,0 100,100 0,100",L:"0,0 28,0 28,76 100,76 100,100 0,100",X:"0,0 29,0 50,30 71,0 100,0 64,49 100,100 70,100 50,69 30,100 0,100 36,49",C:"98,16 C70,-14,0,-5,0,50 C0,104,65,112,98,85 82,67 C63,86,25,81,25,50 C25,17,62,15,82,33",B:"0,100 0,0 60,0 Q96,0,96,27 Q96,40,80,48 Q100,51,100,70 Q100,100,66,100;24,20 24,39 58,39 Q71,39,71,30 Q71,20,57,20;24,58 24,80 62,80 Q75,80,75,69 Q75,58,62,58",R:"0,100 0,0 62,0 Q98,0,98,33 Q98,54,75,64 100,100 70,100 48,67 24,67 24,100;24,21 24,45 60,45 Q73,45,73,33 Q73,21,60,21",T:"0,0 100,0 100,23 62,23 62,100 38,100 38,23 0,23",H:"0,0 23,0 23,39 77,39 77,0 100,0 100,100 77,100 77,61 23,61 23,100 0,100",K:"0,0 24,0 24,47 71,0 100,0 58,43 100,100 71,100 42,60 24,76 24,100 0,100",0:"50,0 C113,0,117,100,50,100 C-17,100,-13,0,50,0;50,23 C17,23,17,77,50,77 C83,77,83,23,50,23",2:"0,35 Q4,-1,52,0 Q99,0,99,31 C99,62,34,59,28,78 98,78 98,100 0,100 C-1,39,74,56,74,31 Q74,19,52,19 Q28,19,25,35",5:"8,0 96,0 96,20 32,20 30,37 C72,26,100,37,100,65 Q100,100,50,100 Q7,100,0,76 24,69 Q53,94,77,69 Q82,44,26,57 3,52"};function loop(s6){const path3=new T15.Path;for(const[j,t]of s6.split(" ").entries()){const mode=t[0],q=t.replace(/^[CQ]/,"").split(",").map(Number);if(!j)path3.moveTo(...q);else if(mode==="C")path3.bezierCurveTo(...q);else if(mode==="Q")path3.quadraticCurveTo(...q);else path3.lineTo(...q)}return path3.getPoints(7)}const ink=[.025,.028,.032],ink2=[.079,.092,.123];function letterSheet(box,north2){const dot=(d,x=0,y2=0,w=100,h=100,t=ink)=>{const paths=d.split(";").map(loop);const faces=T15.ShapeUtils.triangulateShape(paths[0],paths.slice(1));const first=p.length/3;for(const pt of paths.flat()){const a=pt.x*w*.01+x,b=pt.y*h*.01+y2;p.push(...box(north2?(a-405)*1.072+405:a,north2?b-9:b,-.005));uv.push(5,0);const blue=t[2]>.27,red=t[0]>.4;const pigment=north2?t===ink?ink2:blue?[.103,.631,1.04]:red?[.966,.104,.463]:[.041,.605,.453]:t;c6.push(...pigment)}for(const face2 of faces)idx.push(...face2.map(i=>i+first))};for(const[letter,x,w]of[["W",100,103],["O",227,77],["M",333,81],["E",446,61],["N",537,65],["S",668,59]])dot(marks[letter],x,197,w,69);dot("631,211 636,191 650,191 641,211");for(const[letter,x,w]of[["P",228,41],["A",279,47],["V",335,43],["I",395,10],["L",425,33],["I",474,10],["O",501,45],["N",562,40]])dot(marks[letter],x,281,w,41);function line(text2,x,y2,X2,h){const width2=l=>l==="I"?.242:l===" "?.55:l==="L"?.77:l==="O"?1.06:l==="W"?1.42:1;const step=(X2-x)/([...text2].reduce((s6,l)=>s6+width2(l)+.132,0)-.132);for(const l of text2){if(l!==" ")dot(marks[l],x,y2,width2(l)*step,h);x+=step*(width2(l)+.132)}}line("EXPO 2025 OSAKA",98,379,488,27);line("IN COLLABORATION WITH",98,417,488,20);dot("106,98 C113,90,124,116,135,125 Q149,113,163,120 C151,132,125,143,126,154 Q131,163,161,149 C148,189,97,187,118,141 Q94,132,106,98",0,0,100,100,[.016,.367,.492]);dot("177,101 Q184,95,193,103 L200,95 L212,98 L209,105 Q217,108,217,122 L206,121 L204,131 L212,135 L203,142 Q199,159,212,152 Q221,146,228,125 C250,165,208,197,193,164 L190,143 Q178,137,174,122 L190,126 L193,117 Q181,114,177,101".replaceAll("L",""),0,0,100,100,[.555,.028,.239]);dot("250,96 Q270,103,268,125 Q266,156,272,172 L261,175 Q244,152,250,96".replaceAll("L",""),0,0,100,100,[.002,.394,.229]);dot("277,109 Q314,105,319,130 Q283,132,277,109",0,0,100,100,[.002,.394,.229]);dot("287,153 Q327,151,333,167 Q298,174,287,153",0,0,100,100,[.002,.394,.229]);dot("582,390 C605,366,547,368,531,409 C522,441,552,440,565,418 C541,440,530,433,543,407 C556,380,590,364,582,390");dot("592,405 C579,392,547,436,580,433 588,428 Q589,442,607,424 Q591,439,596,426 607,403 598,403;592,407 C586,399,561,433,579,431 Q586,428,592,407");dot("602,432 619,403 627,403 624,409 Q637,396,639,408 634,413 Q632,400,620,416 612,432");dot("628,403 640,403 648,390 656,390 648,403 656,403 654,405 647,405 637,424 Q632,439,652,420 Q627,445,629,424 639,405 628,405");dot("661,403 669,403 658,424 Q654,437,669,422 Q652,442,648,426");dot("666,391 671,394 669,399 664,397");dot("676,419 C711,414,696,387,672,412 C658,439,679,439,696,419 Q669,442,676,419;677,416 Q688,398,692,406 Q691,413,677,416");dot("692,432 710,403 717,403 715,409 Q728,397,728,408 723,413 Q719,401,711,416 701,432")}letterSheet((x,y2,t)=>{const d=-7.375+(x-405)*.00328,u2=-18.138-d*.414-.065+t;return[382.98+.9999877*u2+.004955*d,.886+(455-y2)*.00333,30.13-.004955*u2+.9999877*d]},false);for(const[i,[[ax,az2],[bx,bz]]]of panels.entries()){let loc=function(s6,y2,t){return[ax+s6*tx+t*tz,y2,az2+s6*tz-t*tx]},prism=function(x,X2,y2,Y,z,Z2,tint,kind){const a=loc(x,y2,z),b=loc(X2,y2,z),c7=loc(X2,Y,z),d=loc(x,Y,z);const e=loc(x,y2,Z2),f=loc(X2,y2,Z2),g2=loc(X2,Y,Z2),h=loc(x,Y,Z2);for(const q of[[a,b,c7,d],[f,e,h,g2],[e,a,d,h],[b,f,g2,c7],[d,c7,g2,h],[a,e,f,b]])add(q,tint,kind)};const north2=i===1,base=north2?.009:.082,top=north2?2.185:1.437;const dx=bx-ax,dz=bz-az2,L=Math.hypot(dx,dz),tx=dx/L,tz=dz/L;const point3=(x,y2,t,back=false)=>{const s6=(x-16)*L/792;return loc(back?L-s6:s6,base+(455-y2)*(top-base)/411,back?.152-t:t)};if(north2){prism(0,L,-.01,top,0,.152,[.395,.397,.414],6);letterSheet((x,y2,t)=>point3(x,y2,t,true),true)}else{prism(-.02,L+.02,-.008,base,-.044,.058,[.102,.125,.116],1);const glass=new T15.Mesh(new T15.BoxGeometry(L,top-base,.016),new T15.MeshBasicMaterial({color:9552077,transparent:true,opacity:.079,depthWrite:false}));glass.position.set(...loc(.5*L,(top+base)*.5,.008));glass.rotation.y=-Math.atan2(tz,tx);glass.name="E09 南サインの透明板";scene.add(glass);const edge2=[.284,.327,.354];prism(0,.005,base,top,.001,.014,edge2,1);prism(L-.005,L,base,top,.001,.014,edge2,1);prism(0,L,top-.005,top,.001,.014,edge2,1)}letterSheet(point3,north2)}for(const[u2,v2]of[[5.55,4.79],[9.28,4.8],[12.17,-.13]]){const a=v2<0?1:-1,base=a>0?0:4.65;const y2=(plane(...axis2(u2,base+.075*a))??-.61)+.5;const loc=(s6,b,h)=>xyz(axis2(u2+s6,b),h);const front2=base+.081*a;pipe(loc(0,v2,y2-.54),loc(0,v2,y2),.013);pipe(loc(0,v2,y2),loc(0,front2,y2),.032);const glass=[];for(let i=0;i<10;i++){const r=i*Math.PI*.2;glass.push(loc(.024*Math.sin(r),front2+a*(.002+.012*Math.cos(r)),y2+.02*Math.cos(r)))}add(glass,[.45,.349,.165],4)}const shell2=[...lip3.map(z=>[radial(z,0),z]),...lip3.slice().reverse().map(z=>[radial(z,.126),z])];shape2.holes.push(new T15.Path(shell2.map(([x,z])=>new T15.Vector2(x,-z))));const white2=[.768,.796,.827],orange=[1.19,.46,.053],gap=[.308,.29,.277];const skin=(z,u2,h)=>[radial(z,u2),h,z];const cross=[[0,0],[0,.067],[0,.088],[.009,.098],[.118,.098],[.126,.09],[.126,0]];for(let j=1;j<lip3.length;j++){const z=lip3[j-1],Z2=lip3[j],s6=(z+Z2)*.5;const marked=s6>=26.107&&s6<26.414||s6>=27.122&&s6<27.734||s6>=30.966&&s6<31.417;for(let i=1;i<cross.length;i++){const a=cross[i-1],b=cross[i];const paint=marked&&(i===2||i===3);add([skin(z,...a),skin(Z2,...a),skin(Z2,...b),skin(z,...b)],Z2-z<.009?gap:paint?orange:white2,7)}}for(const z of[lip3[0],lip3.at(-1)])add(cross.map(q=>skin(z,...q)),white2,7);const g=new T15.BufferGeometry;g.setAttribute("position",new T15.Float32BufferAttribute(p,3));g.setAttribute("color",new T15.Float32BufferAttribute(c6,3));g.setAttribute("uv",new T15.Float32BufferAttribute(uv,2));g.setIndex(idx);buildVenueNormals(g);const mesh=new T15.Mesh(g,new T15.ShaderMaterial({vertexShader:vert,fragmentShader:surface(),uniforms:{...light.uniforms},vertexColors:true,side:T15.DoubleSide}));mesh.name="E09 西入口・水盤間の園路と南の出入口";scene.add(mesh)}import*as T16 from"./lib/three.module.min.js";async function heights2(unpack2){const[data,west4]=await Promise.all([unpack2("siteground"),unpack2("west-court")]);const n2=new DataView(data).getUint32(0,true);const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,n2)));let offset=n2+4;const tiles=meta.map(([name,x02,z02,sx,sz,h])=>{const count=(sx+1)*(sz+1),values=new Int16Array(data,offset,count);offset+=2*count;return{name,x0:x02,z0:z02,sx,sz,h,x1:x02+sx*h,z1:z02+sz*h,values}});if(offset!==data.byteLength)throw Error("地表の範囲が合いません");const edge40=[-139467,92353,-140072,95991,-139723,99933,-138304,103779,-135863,107082,-132769,109539,-129397,111023,-118839,114183,-124002,131433,-134537,128273,-138188,127651,-142119,128002,-145979,129438,-149282,131864,-151723,134976,-153212,138343,-165933,180917,-166561,184556,-166212,188497,-164770,192343,-162352,195646,-159235,198103,-155863,199588,49585,261008,53213,261614,57167,261279,61004,259843,64307,257418,66772,254306,68260,250939,81051,208093,81679,204471,81330,200529,79889,196683,77470,193364,75888,192119,79563,192470,83493,192391,87517,191832,91517,190779,95424,189215,99145,187141,102564,184635,105634,181731,108262,178540,110448,175125,112145,171566,113401,167992,94819,162103,169240,-86818,169798,-89754,169752,-92978,168938,-96265,167380,-99377,165147,-102041,162426,-104068,159496,-105377,156565,-106015,46306,-118605,42980,-118605,39538,-117823,36306,-116196,33562,-113850,31492,-110994,30213,-107930,13933,-52541,-40325,-39616,-80744,-51711,-84372,-52318,-88326,-51967,-92163,-50531,-95466,-48105,-97931,-45009,-99419,-41626];function ground2(x,z){if(x>=-274.097&&x<=-240.46&&z>=-117.661&&z<=-79.638){const a=(x+257.44)*1e4,b=(z+105.8)*1e4;let room=false;for(let i=0,j=edge40.length-2;i<edge40.length;j=i,i+=2){const q=edge40[i+1],Q=edge40[j+1];if(q>b!==Q>b&&a<edge40[i]+(edge40[j]-edge40[i])*(b-q)/(Q-q))room=!room}if(room)return .1556314+66525e-9*(x+257.44)+34506e-9*(z+105.8)}for(const t of tiles){if(x<t.x0||x>=t.x1||z<t.z0||z>=t.z1)continue;const col=(x-t.x0)/t.h,row=(z-t.z0)/t.h;const i=Math.floor(col),j=Math.floor(row),u2=col-i,v2=row-j;const k2=j*(t.sx+1)+i,y2=t.values;const a=y2[k2],b=y2[k2+1],c6=y2[k2+t.sx+1],d=y2[k2+t.sx+2];return .001*(u2+v2<=1?a+(b-a)*u2+(c6-a)*v2:d+(b-d)*(1-v2)+(c6-d)*(1-u2))}return galleryHeight(x,z)??womenHeight(x,z)??westHeight(x,z)}function add(scene,light,shape2){westCourt(scene,light,shape2,west4);womenGround(scene,light,shape2);galleryGround(scene,light,shape2);for(const{name,x0:x02,x1,z0:z02,z1,sx,sz,h,values}of tiles){const path3=new T16.Path([[x02,z02],[x1,z02],[x1,z1],[x02,z1]].map(([x,z])=>new T16.Vector2(x,-z)));shape2.holes.push(path3);const g=new T16.PlaneGeometry(x1-x02,z1-z02,sx,sz);const attr=g.attributes.position;for(let j=0,k2=0;j<=sz;j++)for(let i=0;i<=sx;i++,k2++)attr.setXYZ(k2,x02+i*h,values[k2]*.001,z02+j*h);buildVenueNormals(g);const surface2=new T16.Mesh(g,light.material(1));surface2.name=name;scene.add(surface2)}}return{ground:ground2,add}}var vault=atob("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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");var land=atob("aGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGlpaWlpaWlpaWhnZmZmZmZmZ2hqbG1tbW1saWZiYF5cW1tbW1tcXV1bWVhXV1dXWl5hZmhoaGhoaGlqampqampqamloZmRkZWZobHB0d3p8e3h1cGlhWlRQTk5OTk5OTk5MSUdHR0dHTFNbY2hoaGhoaGlqa2tra2tra2tqaGZna291fIOIjpGSjoqDfHFkWE5FQkFBQUFBQUE/Ozg3ODk6QUtVYWhoaGhoaGlqa2xsbGxsbGxsbG1xeICIkZieo6akn5iQhnpsXlBEPjw8PDw8PDs7ODU0Njo8Q0xWYWhoaGhoaGlqa2xsbGxsbG1vcnh/ho+ZoqqwtLWxqqKZjYB0ZldKQT08PDw8PDw9PT0+QUZITVRaY2hoaGhoaGlqa2xsbGxsbXB0eoKKkpynsrrAxcS+tauhlIZ4a11RR0A9PDw9PkBCRklMUVVXWVxfZGhoaGhoaGlqa2xsbGxtcHV7gouTnaizv8jN0dDJv7Somot8bWFWTEVBQEBBREdLUVZbYGVoZ2VkZWhoaGhoaGlqa2xsbGxuc3mAiJKcp7O/ytLW2NbRx7utnY6AcWVbUkxJSEhJTVJXXWNpb3R3dG5pZ2hoaGhoaGlqa2xsbGxvdHuDjZiksLzH0djc3dnTybytnY+CdWlgWFNRUVJUV15kanB3fYOGgHZtaGhoaGhoaGlqa2xsbGxvdXuEj5uns77J0tjc3NjRxrepmo2Cd2tiXFhXWFxfY2tzeYCIkJaXjH5yamhoaGhoaGlqa2tra2xuc3qDjZiksLvGztPW1dDIva+gkod+dWtjX11eYGNobneBiZKbo6iomoZ2a2hoaGhoaGlqamlpamttcXiAiJOeqLO+xsrLyMK6r6KUiIB3b2hiYGBjZ2pweYSPmaSttLm5po57bWhoaGhoaGlpaGVlZ2lrbnR7goyXn6myur69ubGonpKGfXZuaGNgYGJma3B5g4+bp7O8w8jHsZZ/bmhoaGhoaGlpZWFhYmRoa3B1fISOl56lq66tp56UjIN5cGpjX11dXWFnbXWAjZqns7/J0NTTu52Db2hoaGhoaGloZGBgYGFkaGxwdXyFjZSZnJ2ak4uCe3NrY15ZV1dXWF1kbXeDkaGwvsrT2d3cxKOHcWhoaGhoaGloZGBgYGBhZWltcXd9hIqOjoyHgXlxa2ReV1NRUFBRU1hha3eEk6S1xdHa3+LhyqiKcWhoaGhoaGloZGBgYGBgY2drbnN4fIGDgXx3cGpjXVdRS0hHR0hJTFJcaHSBkaO0xtTd4uPjzKqKcWhoaGhoaGlpZWFgYGBgYmZqbXBzdXd3dG9pY11XUUtGQT08PT5BRUxVYG17jJ6wwtHc4ePhyqiKcWhoaGhoaGlpaGRiYWFiZWhrbG1ub25saWNdV1FLRT87ODUzNTc6P0VNV2V0hZiqu8rV3N7bxKOHcWhoaGhoaGlqamlnZWVnaWprbGxsa2hkX1lTTUdBOzUxLy0tLjA0OT9HUV5sfY+isr/K0NLOuZyDcGhoaGhoaGlqa2tqaWprbGxsbGxsaWRfWFFLRT85My0pJiUlJiktMzlBS1dkdIaYp7K7wMG/rZR/bmhoaGhoaGprbGxsbW5vb3BwcG9uamNdVU1HQDkzLSciIB0dICInLTQ8RlFda3qKmaOqr7Ctnot5bGhoaGhoaGttbm9vcXN1d3h4eHd0bWVdVEtFPTQtJyEdGhkZGh0hJy43P0lUYG17iZOanZ2ajX9za2hoaGhoaGxwc3V2eHp8gIKDg4F7c2lfVU1FPDEpIx0ZGBgYGBkdIykxOUFLVmFteYOKjIuIfnRtaWhoaGhoaG1xdnl7f4OFiY2Pj4yEem9jWVBGPDEpIhsYGBgYGBgbIScuNTxGT1ljbXV6e3p3cWtoZ2hoaGhoaG1yeH2BhouQlZmbm5iPhHdqXlNHPDIrIxwYGBgYGBgbISctMzpBSlJbY2lsbGtoZGJiZmhoaGhoaG1zfIKHjZSboqaop6SbjoBwYlVIPTUtJB0ZGBgYGBgbISctMzk/Rk1VXF9gX11ZWFpeZGhoaGhoaG10foaMk5ymrrO2tbGnmYh4aFlMQTgvJyAcGRgYGBkdIictMzk/RUtRVVZVVFFMTVNaY2hoaGhoaG10foePmaSut7/FxL6zpJOBcGBSRjwyKiQgHRsbGx0gJCkvNDo/RUpOUE9NSkdCRU1XYmhoaGhoaG1zfYaQm6i1wMrQ0Mq/sJ6LeWhYS0E4MComIiEhIiQmKS0zODxBRUlKS0pIREA8P0hUYWhoaGhoaG1yeoWPnKq5x9HW19PJuqeTgW9fUUc/ODEsKScnKSstMDQ5PUFESEpKSUhFQDw4O0VRYGhoaGhoaG1xeYKMmam6ydTa3NnQwa+biHVlV0xFPjg0MTAwMTI1ODxBRklLTU9PTElFPzo0OEJQYGhoaGhoaG1xd32GlKS2xtLa3dvTxrSijntrXVJJRD86OTg5Ozw9QUZLUFNUVVZVUUxGQDozNkFPYGhoaGhoaG5ydnqAjJ2uvsrU2NjSxrakkYBwY1dOSERBPz9BRUdJTVNYXWBgYGBdWFFLRDw1N0FPX2hoaGhoaG9zdnh8hZOks7/K0dLNw7SjkoN1aF1TTUpJSElLUFRWW2FnbG5vbmxoYVhRSUA4OUJQYGhoaGhoaG90d3h5f4qZp7S/x8nFvK+fkIN3a2BYU1FRUlRXXGFla3F4fH+Afnp0a2FYT0Y9PUVRYGhoaGhoaHB1eHh4e4OPm6izu726sqaZjIF2bGJcWFdYXF9jaW91fISLj5GRjoiBd2xhVk1EQ0lTYGhoaGhoaHB3enl4eX2FkJumra6qo5qPhHtza2NfXV1fZGlvd3+Hj5eeoqSinZeOg3hsYFVMSU1VYWhoaGhoaHB3fHp4eHl+hZCZnZ2alI2EenNtZ2JgX2Bka3N6hI6ZoqqwtLWyrKWbj4N3a2BVUFJZYmhoaGhoaHB4fnx5eHh5fYWMj4+LhX94cGplYmBfYGJpcnuEj5unsrvCxsbCu7Knm42BdmtgWFhcY2hoaGhoaHB4f356eHd3eXyBg4F8d3JsZ2JeXVxdX2NsdoGMmKWyvsnP09TQyb+zpZaJf3RpYF1fZGhoaGhoaHB4f356d3V0dXZ3d3Rva2diXllXV1dYXGJsd4OPnKu6x9HX29zZ08q+r56RhntxaGNiZmhoaGhoaHB3fXt3dHFvb29ubWplYV1ZVlNRUVJUWWBpdYKPnq6+y9Tb3+Hf2tLGt6eZjoN5bmhmZ2hoaGhoaG91eXh0cG1sbGtoZWFdWVZST0xLS01QVVxlcX+Nna6+y9Xc4ePi3dXKvK6glIqAdG1paGhoaGhoaG1zdnRwbmxsbGllYFxYVFBMSUZFRkhMUVhhbXqImaq7ytTb3+Lh3NPIvLCkmY6EeXFsaWhoaGhoaG1xdHNxcHBvbmpjXllUUExIREE/QURITVRdaXaEk6S2xtHX293b1cvBtayjmpCIfXRuamhoaGhoaGxwdXd3eHh3dG1lXldSTEhEQD08PUBESVBYY3B/jZ2uvsnP09TRysG4rqafmJGLgHdxa2hoaGhoaGpvdnyBhISBe3NpX1dRS0ZBPTs5OTxARUxUXmp4hpWls73Dx8nGv7auqKKalI+KgXlya2hoaGhoaGpweoWNkZGNhHpuYllSS0U/Ozg1NTg8QUhQWWNwf42bp7C0uLq5s6ymoJqUjouIgHlya2hoaGhoaGxzgZCaoaGakIN0Z1xTS0U/OjUxMjU6PkRMVV9qd4OPmqKnqaqqp6Kcl5KNiIaEf3lya2hoaGhoaGx3iZqnr7ConI19bWBVTUY/OTQxMTU5PUFJU1xlb3qFjpWanJycmpaRjYqFgoGAfXhya2hoaGhoaG15jqOxu724q5uJd2ZZUEc/OjUyNDg6PEBIUVlha3R8hIuOj5CPjYmFg4F9e3t7eXZxa2hoaGhoaG16kai5xsvIvKqXg29fU0lBPDg2ODo8PUFJUFdfZ291e4GDhISDgX15eHd2dXZ3dnRxa2hoaGhoaG16kam9ztbWzLumj3lmWE1FQDw6Ozw9QERKUVdeZGpwdXl6eXh4d3Rxb29vb3BzdHJva2hoaGhoaG15j6a8z9zf2Mizm4NuXlNLRUA9PT5BREhMUlddY2ltcHNzcW9ubWtpaWhpaWtvcXFva2hoaGhoaGx3iqG3zNzh3tK+pYt1ZVlRS0VBQUNFSExQVFlfZGlsbW5ubGlnZWNiYWFiY2Vpbm9uamhoaGhoaGx0hZuxx9nh4djGrZN9a15WUEtJSUpLTVFVWV1jaGtsbGxraGViYF1bWVlcX2Flam1tamhoaGhoaGtygpWpv9Lc3tjIspqEcmRaVFJRUFFSVFhcYGVqbm9ubWxpZWFfXFlWVVVYXF9jaWxtamhoaGhoaGpygJGhtcfT1tLEsZ2LeWthWldXV1dZXmJma290d3VzcGxpY2BdWVVUVFRVWV5jaWxtamhoaGhoaGpxfo2brLzIzMi8rJ2Of3JoYl5eX2BjaW5zeH2BgX15dG5qZWFdWVVUVFRVWV5jaWxtamhoaGhoaGpwe4eUpLK9wb2zqJyPg3dvaWVlaGtvdnyCiI6RjomCenJsaGRgXFlWVVVYXGBlam1ua2hoaGhoaGpweYSOm6ewtLKro5qPhHp0b21tcXZ8hIyUnKGinpeOg3hwbGhkYF1bWVlcYGRpbnBva2hoaGhoaGpveICIkZukp6ajnpaNg3t3dXR1eoKJkp2osLW0r6aajH92cGxoZGFfXl9hZWlvc3Nxa2hoaGhoaGpudXyBiJGYm5yalo+HgHp4d3h6gYqUoK67xMfFvrKklIZ8dXBsaGVjY2RobHB1d3ZybGhoaGhoaGltcnh8gYiOkpKQjYeBfHh3d3l9hZCdrb3K09bTyr2unZCFfHVwbGppaWtvc3d7fHlzbGhoaGhoaGlrb3R4e4CFioqIhYB7eHV1dnl/hpKjtMXT3ODd1Me3ppiMgnt1cW9vb3F1en6CgXt1bWhoaGhoaGlqbHBzdnl9gYF/fHh1c3Fwcnd/hpOktsfW4OTh2Mu7qpyQh4B7d3V1dnh7gIOHhX52bWhoaGhoaGlqa21ucXN1d3Z0cnBvbm1tb3R8hZKjtMXT3ODd1Mi5qpySi4WAfHt7fH+BhIeLiIB2bWhoaGhoaGlqa2xsbW5vb29tbWxsbGxsbXF4go6er77K09bTy7+zp5yTjIeDgYCAgYOGiIyOiYB3bWhoaGhoaGlqa2xsbGxsbGxsbGxsbGxsbG90fYmXprO/x8rHv7Wso5uTjIeEg4ODhIeLjY6PioF5bmhoaGhoaGlqa2xsbGxsbGxsbGxsbGxsbG1xeIOPnKiyubu5s6qknpeRi4aEhISEhoqOj4+QioF5bmhoaGhoaGlqa2xsbGxsbGxsbGxsbGxsbGxvdHyHkpylqquqpqCcl5GMh4SEhISEhoqOj5CQioF4bmhoaGhoaGlqa2xsbGxsbGxsbGxsbGxsbGxtcHeAipOZnZ6enJiTjoiEgoGDg4SEhYiNj5CQiYB3bWhoaGhoaGlqa2xsbGxsbGxsbGxsbGxsbGxsbXF5gomOkpWWk4+LhYF9fH2Bg4SEhIeMj5CQiYB2bWhoaGhoaGlqa2xsbGxsbGxsbGxsbGxsbGxsbG1xeH6DhouNi4aCfnt5eXyBg4SEhIeMj5CQiYB2bWhoaGhoaGlqa2xsbGxsbGxsbGxsbGxsbGxsbGxucnd6fX+CgX57eXl7fH6ChISEhIeMj5CQiYB2bWhoaGhoaGlqa2xsbGtra2tsbGxsbGxsbGxsbG1vcnV4eHl7enl5enyAg4WHh4eGhomNj5CQiYB2bWhoaGhoaGlqa2tra2ppaWpra2tra2tra2trbG1xc3V2dnZ3d3d5fICEh4qLiomHhoiKi4uLhX11bGhoaGhoaGlqampqamlnZmhpampqampqampqamxvcXNzc3NzdHV4e36AgYOEg4KBgH9/f39/fHZwa2hoaGhoaGlpaWlpaWhnZmdpaWlpaWlpaWlpaWpsbm9vb3BwcHFzdXZ2dnd3d3Z2dnV0dHR0cm9saWhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGhoaGho");var contacts=[[27,21],[77,29],[17,69],[64,85],[13,117],[55,133]];function hillFloor(values,x02,z02,nx,step){const ix=Math.round((61.6-x02)/step),iz=Math.round((-141.6-z02)/step);const out=Float32Array.from(values);for(let j=0;j<82;j++)for(let i=0;i<57;i++){const k2=(iz+j)*nx+ix+i;out[k2]+=(land.charCodeAt(57*j+i)-104)*1.25}return out}import*as T17 from"./lib/three.module.min.js";async function relief(unpack2){const[plan,raw,patches,shoreRaw]=await Promise.all([readModel("model/woods.json"),unpack2("woods"),heights2(unpack2),unpack2("shore")]);const{origin:[x02,z02],span:[w,d],shape:[ny,nx],scale,heightStep:step}=plan;const cells=nx*ny;const values=hillFloor(new Uint16Array(raw,0,cells),x02,z02,nx,step),landscape=new Uint8Array(raw,cells*2);const width2=w*scale+1,height=d*scale+1;if(landscape.length!==4*width2*height)throw Error("地形データのサイズが違います");rampLevels(values,landscape,x02,z02,nx,step,width2,scale);clumpLevels(values,landscape,x02,z02,nx,step,width2,scale);fringeLevels(values,landscape,nx,width2);const inside2=(x,z)=>x>=x02&&x<x02+w&&z>=z02&&z<z02+d;const at3=(x,z)=>4*(Math.round((x-x02)*scale)+width2*Math.round((z-z02)*scale));function ground2(x,z){const y2=originalLevel(x,z);if(x>77.5&&x<93.32&&z>-113.41&&z<-99.85)return Math.max(y2,forestSlope(x,z));return y2}function originalLevel(x,z){if(!inside2(x,z))return patches.ground(x,z);const u2=(x-x02)/step,v2=(z-z02)/step;const i=Math.min(nx-2,Math.floor(u2)),j=Math.min(ny-2,Math.floor(v2));const s6=u2-i,t=v2-j,k2=i+nx*j;const a=values[k2],b=values[k2+1],c6=values[k2+nx],h=values[k2+nx+1];return shore.sample(x,z)+.01*(s6+t<=1?a+(b-a)*s6+(c6-a)*t:h+(c6-h)*(1-s6)+(b-h)*(1-t))}function block(x,z){if(!inside2(x,z))return false;const k2=at3(x,z),water=landscape[k2+3]&7;if(water!==2||z>-95.2||landscape[k2])return water!==0;const join=z>=-97&&path3(x-1,z)&&path3(x+1,z);return!((path3(x,z)||join)&&shore.sample(x,z,4)>.48&&originalLevel(x,z)>=plan.pools[1][0]+.025)}const planted=(x,z)=>inside2(x,z)?landscape[at3(x,z)]/255:0;const path3=(x,z)=>inside2(x,z)&&landscape[at3(x,z)+1]>111;function surface2(scene,light,shape2){patches.add(scene,light,shape2);shape2.holes.push(new T17.Path([[x02,z02],[x02+w,z02],[x02+w,z02+d],[x02,z02+d]].map(([x,z])=>new T17.Vector2(x,-z))));const channel=new T17.DataTexture(landscape,width2,height);channel.minFilter=T17.LinearMipmapLinearFilter;channel.magFilter=T17.LinearFilter;channel.generateMipmaps=true;channel.anisotropy=4;channel.needsUpdate=true;api.texture=channel;const tile=light.forestFloor?light.forestFloor(channel):light.material(1,channel);finishShore(tile);fringeMaterial(tile);tile.fragmentShader=tile.fragmentShader.replace("if(any(isnan(result))",`
     if(P.x>61.6&&P.x<83.6&&P.z<-109.2&&P.z>-141.6){
       float band4=min(min(P.x-61.6,83.6-P.x),min(P.z+141.6,-109.2-P.z));
       float noise4=texture2D(grain,P.xz*.562).g;
       vec3 loose4=vec3(.71,.666,.607)*(.56+noise4*.38)*(.33+.67*vis)*(.905+.095*n.y)*(1.-after*.894);
       result=mix(result,loose4,.821*smoothstep(.0,2.2,band4));
     }
     if(any(isnan(result))`);for(let j=0;j<ny-1;j+=96)for(let i=0;i<nx-1;i+=96){const sx=Math.min(nx-1-i,96),sy=Math.min(ny-1-j,96);const geo=shore.grid(i,j,sx,sy,step);const p=geo.attributes.position,uv=geo.attributes.uv;let k2=0;for(let v2=0;v2<=sy;v2++)for(let u2=0;u2<=sx;u2++,k2++){p.setXYZ(k2,x02+step*(i+u2),.01*values[i+u2+nx*(j+v2)],z02+step*(j+v2));uv.setXY(k2,((i+u2)*step*scale+.5)/width2,((j+v2)*step*scale+.5)/height)}shore.detail(geo,i,j,sx,sy);geo.computeBoundingSphere();const ground3=new T17.Mesh(geo,tile);ground3.name="静けさの森・築山と歩道";scene.add(ground3)}}const shore=shores(shoreRaw,plan,landscape);const api={shore,ground:ground2,inside:inside2,path:path3,planted,block,surface:surface2,plan};return api}import*as T18 from"./lib/three.module.min.js";var path2="model/";var outerSheet={"3-0-0":[104114,3072,1536,1024,512,[0,624,2392,909,1001,381,2,2,0,1258,475,9,43,5,23,480,432,1,1270,253,7,42,4,22,480,448,1,2365,154,8,31,5,17,666,410,0,1273,486,8,32,5,17,984,387,1,2379,154,9,32,5,17,984,396,1,1091,211,138,3,49,2,825,508,0,2234,144,138,3,49,2,878,508,0,1067,404,10,64,6,34,1013,2,0,1083,404,9,64,5,34,1013,268,0,1107,404,10,64,6,34,1013,40,0,1235,404,10,64,6,34,1013,78,0,1160,404,10,64,6,34,1013,116,0,1145,404,10,64,6,34,1013,154,0,1260,404,10,64,6,34,1013,192,0,1198,404,10,64,6,34,1013,230,0,1214,404,6,64,4,34,1013,306,0,1225,404,4,64,3,34,1013,458,0,1175,404,7,64,4,34,1013,344,0,1188,404,4,64,3,34,825,464,0,1091,221,64,6,34,4,1013,382,1,1098,404,4,64,3,34,832,464,0,1250,404,4,64,3,34,839,464,0,1133,404,6,64,4,34,1013,420,0,1122,404,5,64,3,34,846,464,0,0,144,1112,4,501,2,2,508,0,1114,145,1113,3,502,2,1007,2,1,0,398,895,220,314,78,507,432,0,0,191,875,202,307,71,2,432,0,878,230,386,162,136,57,313,432,0,902,403,159,65,56,23,453,432,1,1270,299,3,94,2,49,931,508,1,881,192,203,34,99,17,563,410,0,1044,475,208,146,73,52,825,387,1,1211,221,46,6,23,3,480,441,0,1278,595,3,23,2,11,984,508,1,1270,243,5,4,2,2,1010,508,0,1161,221,44,6,21,3,480,456,0,1262,223,15,4,7,2,999,508,0,0,150,1287,36,669,19,2,387,0,1259,523,13,95,7,50,453,492,1,1289,151,1070,34,557,18,2,410,0,897,474,145,144,67,66,881,387,0]],"3-25-0":[164218,2048,2048,1024,1024,[0,560,2048,1488,1024,1024,0,0,0]],"3-3-0":[45840,3072,1536,1024,512,[93,936,2351,600,888,227,2,2,0,0,25,1255,145,561,65,2,233,0,3,783,87,750,39,335,894,2,0,1,175,1223,602,421,207,2,302,0]],"3-34-0":[271102,2048,2048,1024,1024,[0,537,2048,1509,1024,1024,0,0,0]],"3-44-0":[110356,3072,1536,1024,512,[0,289,1155,35,551,17,2,177,0,1490,1384,432,149,150,52,392,297,1,0,210,1140,6,544,3,2,198,0,1103,1293,440,4,210,2,386,293,1,1151,1303,440,14,153,5,200,502,0,814,224,1052,7,502,4,968,2,1,1481,624,440,91,153,32,202,466,0,3,406,1917,45,914,22,2,2,0,1780,201,112,4,54,2,968,508,0,1650,507,100,8,35,3,448,444,0,1482,298,73,4,35,2,637,159,0,1764,1327,59,8,21,3,804,467,1,1287,201,48,4,23,2,672,153,0,1723,1327,35,8,13,3,423,488,1,3,220,809,30,297,12,616,165,0,1073,824,808,8,386,4,2,277,0,0,717,723,100,251,35,880,204,1,822,504,822,43,392,21,484,205,0,0,504,821,42,392,21,484,230,0,1146,213,766,4,366,2,550,198,0,818,234,766,3,366,2,2,460,0,990,257,808,30,297,12,557,181,0,1741,244,73,7,35,4,827,280,1,1940,1002,5,35,2,13,406,488,1,818,243,807,8,385,4,2,285,0,725,718,724,100,251,35,836,255,1,1035,456,821,42,392,21,440,255,0,1842,244,73,7,35,4,827,319,1,1927,680,5,35,2,13,359,501,1,1823,1352,93,25,45,12,678,497,0,1822,735,58,24,28,12,440,239,0,1241,297,235,5,110,3,357,507,0,1493,201,133,4,64,2,471,488,0,1735,310,17,14,6,5,993,498,1,1919,372,26,8,10,3,513,494,0,1930,1328,15,7,6,3,707,373,1,1918,213,14,4,5,2,827,422,0,1938,344,6,17,3,6,707,383,1,1195,297,18,5,7,2,830,501,1,1886,736,29,22,13,10,359,487,0,1878,923,14,18,5,7,685,419,1,1819,1305,28,12,12,6,472,239,1,1649,310,29,14,13,6,976,498,0,1834,386,12,18,5,7,698,357,0,1720,369,26,11,10,4,547,505,0,1919,526,17,21,7,8,527,494,1,1852,923,20,18,8,7,668,349,1,1708,923,13,18,5,7,698,368,0,1684,310,23,14,9,5,661,310,1,1609,921,24,20,9,8,663,401,1,1900,385,12,19,5,7,699,320,0,1902,947,25,9,9,4,660,349,1,1898,573,15,5,6,2,687,159,0,1639,922,13,19,5,7,700,308,0,1657,922,14,19,5,7,701,297,0,1795,310,24,14,9,5,660,336,1,1748,1304,17,13,6,5,696,418,1,1787,370,17,10,6,4,706,407,1,1485,309,25,15,9,6,660,323,1,1866,1341,15,5,6,2,405,274,0,1758,310,5,14,2,5,676,421,1,1898,924,10,17,4,6,707,353,0,1699,1304,17,13,6,5,705,418,1,1846,1341,16,5,6,2,415,274,0,1720,244,15,7,6,3,714,373,1,1625,1303,9,14,4,5,708,319,0,1901,1306,30,11,11,4,487,505,0,1927,1383,17,13,6,5,703,397,1,1518,921,24,20,9,8,664,414,1,1726,922,16,19,6,7,689,321,0,1822,310,33,14,12,5,827,358,1,1219,297,16,5,6,2,425,274,0,1912,844,24,22,9,8,649,297,1,1903,337,29,24,11,9,446,488,1,1433,308,20,16,7,6,690,309,1,1860,844,21,22,9,10,405,260,0,1886,844,21,22,9,10,418,260,0,1408,308,19,16,7,6,691,297,1,1854,573,18,5,7,2,430,488,0,1870,1324,34,11,12,4,827,390,1,1902,962,17,23,8,10,699,153,1,1924,962,19,23,8,10,713,153,1,1926,428,18,23,7,8,669,336,0,1927,652,16,22,7,10,471,494,1,1918,386,23,17,10,8,727,153,0,1768,310,22,14,8,5,676,409,1,1826,505,34,10,12,4,827,406,1,1581,921,23,20,10,9,650,387,1,1804,266,26,21,12,9,430,494,0,1875,1306,21,11,8,4,681,321,1,1836,266,29,21,13,9,406,494,0,1921,737,25,21,11,9,392,260,1,1753,504,33,11,12,4,471,505,0,1887,1341,18,5,7,2,676,159,0,1851,525,31,22,14,10,392,488,1,1918,267,26,21,10,8,741,153,0,1579,368,33,12,12,5,827,374,1,1325,307,25,17,10,7,485,494,0,1875,385,19,18,7,7,685,397,0,1826,923,20,18,8,7,670,310,1,1888,310,20,14,8,5,679,348,1,1382,308,20,16,8,6,668,373,1,1861,310,21,14,8,5,679,360,1,1583,309,21,15,8,6,670,385,1,1748,923,21,17,8,7,671,297,1,1459,308,20,16,8,6,678,373,1,1597,1303,22,14,8,5,680,334,1,1813,844,19,22,7,8,670,322,0,1548,921,27,20,10,8,755,153,0,1797,923,23,18,9,7,649,323,1,1677,922,25,19,9,7,649,336,1,1721,1304,21,13,9,6,661,297,1,1829,525,19,22,9,10,650,401,0,1810,371,22,9,10,4,561,505,0,1771,1305,20,12,8,5,681,309,1,1852,1305,17,12,7,5,699,331,1,1921,1355,19,23,7,9,649,349,0,1713,309,19,15,7,6,689,332,1,1305,307,15,17,6,7,688,357,0,1837,844,17,22,6,8,675,397,0,1513,309,32,15,12,6,504,439,0,1938,697,6,18,3,7,690,390,1,1161,297,16,5,6,2,721,407,1,1631,244,15,7,6,3,712,390,1,1792,505,28,10,10,4,575,505,0,1651,241,29,10,11,4,502,505,0,1887,822,28,10,10,4,589,505,0,1924,1342,15,4,6,2,722,400,0,1877,573,16,5,6,2,726,390,1,1687,369,27,11,10,4,603,505,0,1654,369,27,11,10,4,617,505,0,1828,1327,27,8,10,3,663,387,1,1686,241,28,10,10,4,631,505,0,1804,525,19,22,7,8,668,361,0,1918,573,16,5,6,2,721,417,1,1618,369,31,11,11,4,517,505,0,1666,1304,27,13,10,5,431,260,1,1888,526,26,21,10,8,650,415,0,1938,601,6,18,3,7,700,379,0,1819,244,17,7,6,3,717,383,0,1103,1303,31,14,11,5,910,499,1,1487,920,25,21,9,8,649,310,1,1690,1324,27,11,10,4,645,505,0,1885,368,28,11,10,4,659,505,0,1551,309,26,15,10,6,499,494,0,1639,1303,21,14,8,5,682,297,1,1609,309,21,15,8,6,680,385,1,1899,508,15,7,6,3,712,400,0,1893,267,19,20,7,7,685,408,0,1849,385,20,19,7,7,688,346,0,1914,310,19,14,7,5,699,342,1,1774,923,17,17,6,6,696,408,0,1913,924,20,17,7,6,688,368,1,1870,267,17,20,6,7,690,379,0,1827,1341,15,5,6,2,727,406,1,1752,369,29,11,11,4,532,505,0,1933,245,8,5,4,3,709,308,1,1876,508,6,7,3,4,710,297,0,1938,587,5,8,3,4,708,328,0,1933,949,4,8,2,4,723,305,0,1921,245,7,6,4,3,708,336,1,1921,825,5,7,3,4,708,344,0,1932,825,4,7,2,4,724,297,0,1866,508,5,7,3,4,715,328,0,1861,1328,4,7,2,4,723,313,0,1910,1327,4,8,2,4,715,336,0,1920,1327,5,8,3,4,716,305,0,1932,508,6,7,3,4,717,297,0,1888,507,5,8,2,3,721,336,0,1940,576,4,3,2,2,729,305,0,1911,1341,7,5,3,2,722,328,1,1919,507,7,7,3,3,715,344,0,1635,309,9,15,4,6,707,363,0,1937,1306,7,11,3,4,716,313,0,1938,680,7,11,3,4,716,321,1,1182,297,7,4,3,2,724,321,1,1938,926,7,15,3,6,719,390,0,1807,1305,5,12,3,6,714,407,0,1938,310,6,14,3,7,696,397,0,1796,1305,6,12,3,6,714,417,0,1140,1303,5,14,3,7,701,390,1,1926,410,12,12,5,5,727,416,0,3,256,981,32,386,13,2,260,0,1483,942,413,95,143,33,392,451,0,3,363,1008,41,481,20,1002,2,1,990,326,910,35,434,17,2,239,0,1452,724,364,94,127,33,524,297,1,3,1042,1943,242,909,114,2,28,0,183,549,1609,6,767,3,2,146,0,0,191,1276,4,609,2,2,171,0,3,201,1278,3,610,2,2,165,0,0,823,1067,213,370,74,2,382,0,3,182,1337,3,631,2,2,159,0,3,175,1337,3,633,2,2,153,0,0,1290,1097,243,380,85,2,293,0,1821,726,83,4,29,2,639,153,0,1561,298,169,4,59,2,773,495,0,1341,201,147,4,51,2,376,452,1,1632,201,142,4,50,2,485,433,0,3,330,981,31,385,13,392,280,0,0,621,412,95,143,33,448,297,1,3,453,1031,45,492,22,976,2,1,1875,762,63,56,31,27,875,482,0,1068,915,414,121,144,42,781,280,1,1854,581,78,38,38,19,875,459,0,1902,988,32,49,12,17,1002,487,0,1355,308,21,16,11,8,520,439,0,1222,308,35,16,13,6,910,482,1,618,557,1003,61,478,30,2,205,0,1161,307,56,17,27,9,799,501,0,1821,762,48,56,23,27,773,467,1,1863,458,77,40,37,20,627,363,0,1818,570,30,48,11,17,359,466,0,1927,624,16,21,8,11,459,488,0,1263,308,36,16,13,6,487,439,0,1424,368,150,12,66,6,376,382,1,1494,1325,190,53,91,26,678,467,0,1627,566,185,53,89,26,561,297,1,188,557,428,61,196,28,2,466,0,1099,1323,389,210,135,73,539,428,0,1650,520,149,27,56,10,858,181,0,1812,873,131,37,63,18,811,428,1,1691,1341,130,37,62,18,627,297,1,414,623,1065,92,508,44,920,2,1,1347,837,275,72,132,35,485,297,1,1013,367,405,37,141,13,773,146,0,1928,1464,17,69,9,33,727,501,1,1838,370,41,10,15,4,1018,487,1,1928,1398,17,64,9,31,764,501,1,1423,386,405,17,194,9,2,498,0,1072,837,269,72,129,35,678,428,0,1629,843,178,67,85,32,561,390,0,3,553,178,66,85,32,591,297,1]],"3-64-0":[255522,2048,2048,1024,1024,[1202,1487,9,226,6,141,130,809,0,647,1209,10,98,7,61,667,571,1,234,1173,227,369,116,189,744,389,0,1218,1510,10,203,7,126,504,788,1,1274,1530,10,182,7,113,625,799,0,1259,1530,8,183,5,94,984,596,0,766,1314,4,362,3,225,737,342,0,1310,716,6,29,4,18,140,947,1,784,1277,7,29,5,18,493,901,0,748,1314,11,362,6,185,527,475,1,676,1314,11,362,6,185,527,485,1,880,1714,1164,334,596,171,201,44,1,708,527,19,9,12,6,263,1016,0,1233,577,19,9,12,6,342,961,1,468,1176,11,361,6,185,527,495,1,486,1176,11,361,6,185,527,505,1,1271,560,18,9,12,6,348,944,1,1296,560,19,9,12,6,357,934,0,504,1176,11,361,6,185,527,515,1,522,1176,11,361,6,185,527,525,1,569,1175,4,362,3,225,2,1016,1,1311,1645,6,30,4,19,839,582,1,581,1175,3,362,2,225,98,671,1,591,1176,12,361,7,185,1011,192,0,609,1176,12,361,7,185,1011,381,0,637,1683,4,361,3,224,458,342,0,870,987,7,30,5,19,495,820,0,637,1314,4,361,3,224,465,342,0,647,1683,12,362,7,185,719,342,0,647,1314,12,362,7,185,527,464,1,802,1316,4,362,3,225,672,699,1,870,950,7,30,5,19,409,870,0,851,1316,4,362,3,225,419,583,1,676,1683,11,362,6,185,864,389,0,694,1683,11,362,6,185,874,389,0,666,1683,3,361,2,224,419,590,1,730,1236,7,25,5,16,316,644,0,666,1314,3,361,2,224,647,590,1,708,511,215,8,111,5,901,699,0,989,560,215,9,110,5,504,1017,0,768,560,214,9,110,5,618,994,0,708,496,215,8,111,5,201,644,0,873,1684,4,362,3,225,438,571,1,766,1244,7,26,5,17,458,913,1,873,1317,4,361,3,224,472,342,0,968,527,215,9,111,5,201,653,0,827,543,215,10,110,6,504,1007,0,1049,543,215,9,110,5,618,1003,0,930,511,215,8,111,5,201,662,0,863,1684,3,361,2,224,521,342,0,827,1172,6,25,4,16,478,923,1,863,1315,3,362,2,225,452,342,0,814,1684,5,361,3,186,1011,2,0,827,1684,6,361,4,185,1018,2,0,827,1315,6,362,4,185,315,977,1,814,1315,5,362,3,187,648,582,1,840,1684,4,361,3,224,479,342,0,827,1278,6,30,4,19,418,873,1,840,1315,4,362,3,225,438,342,0,694,1314,11,361,6,185,527,535,1,712,1683,11,361,6,185,527,545,1,851,1684,4,361,3,224,486,342,0,827,1204,6,30,4,19,468,868,0,802,1684,4,361,3,224,493,342,0,766,1683,11,361,6,185,527,555,1,784,1683,11,361,6,185,315,994,1,784,1314,4,361,3,224,500,342,0,1311,1683,6,30,4,19,476,868,0,540,1175,4,362,3,225,445,342,0,551,1176,11,361,6,185,315,1004,1,948,1007,215,17,110,9,504,994,0,0,239,883,75,548,47,960,44,1,1108,82,877,22,544,14,42,709,0,730,1314,4,361,3,224,507,342,0,826,1241,7,30,5,19,385,884,1,712,1314,4,361,3,224,514,342,0,730,1683,11,361,6,185,315,1014,1,748,1683,11,362,6,185,315,788,0,1291,1638,13,75,8,47,618,1012,1,1235,1516,16,197,10,113,1011,570,0,1313,991,8,6,5,4,385,925,1,676,1189,8,4,5,3,497,941,1,814,1294,9,15,6,10,366,958,0,1312,767,5,45,3,23,926,382,1,694,1254,11,53,7,32,851,1015,1,1312,1164,5,4,3,3,953,382,0,840,1254,5,4,3,3,403,923,0,840,1281,4,10,3,6,273,934,0,665,1286,4,21,3,13,730,511,0,637,1221,4,29,3,17,273,913,0,803,1227,4,82,3,42,316,664,1,637,1256,4,51,3,31,730,476,0,1226,516,14,4,8,3,477,854,1,748,1269,9,38,6,23,325,888,1,841,1265,3,9,2,6,991,988,1,870,825,7,4,4,3,344,914,0,766,1233,8,4,5,3,403,916,0,1312,1174,5,4,3,3,386,954,0,803,1175,4,45,3,23,497,788,0,712,1265,10,45,6,27,389,844,1,1312,1517,8,6,5,4,495,843,0,748,1213,9,4,6,3,273,944,1,784,1249,9,4,6,3,497,931,1,1283,532,33,4,19,3,273,890,1,1292,758,13,53,8,31,887,990,0,1185,524,66,12,41,8,669,1012,0,1291,1006,18,18,10,10,352,960,0,879,980,50,18,31,12,1010,708,1,0,47,1102,58,684,36,2,44,1,880,1472,315,241,161,124,2,788,1,880,1372,442,92,274,57,2,955,0,1263,1472,53,8,33,5,932,489,1,880,1028,382,24,237,15,419,342,1,793,1286,3,21,2,11,902,572,1,937,981,55,16,29,9,756,596,1,1316,1274,5,22,4,14,931,526,0,704,646,506,45,314,28,419,596,0,1254,960,52,14,30,9,924,544,1,768,593,52,11,28,6,865,596,1,828,594,51,11,27,6,357,853,0,1109,883,50,12,30,8,926,121,0,997,576,52,11,28,6,231,1016,0,1055,901,48,13,29,8,769,596,1,718,818,52,11,27,6,325,856,0,1055,882,51,12,31,8,893,955,1,709,543,52,10,28,6,487,788,1,880,576,52,10,28,6,423,799,0,822,576,52,10,28,6,455,799,0,767,576,52,10,28,6,423,809,0,1212,559,52,10,28,6,455,809,0,708,576,52,10,28,6,389,814,0,1208,939,52,14,30,8,926,133,0,1172,864,52,12,28,7,357,812,0,999,882,50,12,30,8,926,145,0,941,883,50,12,30,8,926,157,0,944,846,51,11,27,6,420,853,0,1181,592,52,13,30,8,926,169,0,880,940,52,13,30,8,926,181,0,1003,846,49,12,29,8,781,596,1,1060,846,49,11,29,7,325,788,0,1064,594,52,10,28,6,357,823,0,939,940,52,13,30,8,926,193,0,998,940,52,13,30,8,926,205,0,1233,846,51,11,31,7,947,990,1,967,828,50,11,30,7,926,349,0,1025,828,51,11,30,7,926,360,0,1117,846,51,11,30,7,926,371,0,884,882,50,12,30,8,926,217,0,1201,828,50,11,30,7,969,990,1,1056,940,53,13,31,8,899,990,1,767,540,53,13,31,8,905,955,1,1223,902,52,12,28,7,325,815,0,1141,827,53,12,31,7,953,955,1,946,592,53,13,31,8,911,990,1,1147,940,53,13,31,8,917,955,1,1257,828,51,11,31,7,958,990,1,1224,883,50,12,30,8,926,229,0,939,573,52,14,30,9,926,82,0,1239,591,53,14,31,9,880,955,1,884,846,52,12,30,7,975,955,1,1082,827,52,12,28,7,423,788,0,884,865,52,11,28,6,325,826,0,1166,901,51,12,31,8,923,990,1,1110,902,50,12,30,8,926,241,0,943,864,52,11,28,6,421,819,0,886,592,52,13,30,8,926,253,0,1135,961,53,13,31,8,929,955,1,1166,883,51,11,31,7,964,955,1,1175,846,51,12,31,8,935,990,1,1006,594,52,11,30,7,980,989,1,1123,594,52,11,28,6,389,824,0,1113,864,52,11,28,6,357,833,0,1056,573,52,14,30,9,926,95,0,1196,960,52,14,30,9,926,108,0,709,593,52,12,28,7,455,788,0,997,902,50,12,30,8,926,265,0,939,901,51,12,31,8,941,955,1,1115,576,52,11,28,6,325,836,0,884,901,49,12,30,8,926,277,0,1268,921,48,12,29,8,793,596,1,1174,576,52,11,28,6,453,819,0,1303,1316,12,49,8,30,926,289,1,1216,920,49,12,29,8,805,596,1,709,559,52,10,28,6,485,820,1,1161,920,49,12,30,8,926,301,0,1105,921,49,12,30,8,926,313,0,659,818,52,11,28,6,421,829,0,1049,920,49,12,29,8,817,596,1,994,921,48,12,29,8,829,596,1,1259,577,52,10,28,6,389,834,0,1001,864,49,12,30,8,926,325,0,1057,864,49,12,29,8,841,596,1,777,818,52,11,28,6,357,843,0,939,921,48,12,29,8,853,596,1,1231,864,48,12,29,8,986,955,1,600,819,52,10,28,6,325,846,0,883,920,49,12,30,8,926,337,0,840,949,23,69,15,43,590,709,1,1116,939,24,14,13,8,336,944,1,1211,611,75,32,47,20,960,596,1,1268,1487,28,16,15,9,478,931,0,1187,1057,111,24,69,15,206,871,0,1202,1471,54,9,28,5,993,690,0,1291,1562,25,70,16,44,327,644,1,1169,1007,23,18,12,10,341,930,0,1062,1060,53,21,33,14,842,955,1,2026,90,18,15,10,8,362,664,0,1061,1085,235,27,146,17,130,788,0,789,1064,50,99,26,51,551,929,0,712,1232,10,26,7,17,416,903,1,1182,1244,26,51,17,32,851,994,1,1269,1033,38,19,20,10,385,870,0,827,1029,31,28,20,18,960,647,0,784,1260,10,10,6,6,376,956,0,647,1175,8,27,5,17,437,921,1,1287,864,27,12,17,8,395,893,0,1259,1516,21,7,11,4,367,916,0,1292,616,21,27,14,17,374,893,1,1269,1123,37,20,23,13,484,852,1,1287,1517,17,7,9,4,862,582,0,1298,941,16,11,10,7,382,911,1,1298,594,16,11,10,7,358,944,1,675,1199,11,11,6,6,376,966,0,766,1276,9,31,6,20,444,868,1,840,933,24,10,15,7,325,910,0,1291,847,22,11,12,6,357,924,0,1122,1060,59,22,37,14,941,588,1,693,1197,11,50,7,29,358,788,1,883,828,76,11,48,7,625,916,1,1216,649,67,41,35,21,705,955,1,1832,253,213,61,133,38,140,809,0,1148,984,67,14,35,8,811,955,1,883,960,45,14,28,9,357,799,0,935,959,97,14,61,9,244,890,1,1136,1186,52,41,27,21,453,829,0,1112,984,30,14,16,8,458,922,0,1218,1487,42,15,27,10,421,839,0,1264,1250,46,45,29,28,991,994,0,1e3,983,27,14,14,8,714,1012,0,841,1244,3,3,2,2,917,572,0,847,1093,24,70,15,44,941,540,0,841,1297,4,12,3,8,732,571,1,1292,1530,22,25,12,13,325,924,0,1094,1186,35,40,22,25,356,863,1,1303,1098,14,14,8,8,369,944,0,0,0,1009,45,626,28,42,677,0,748,1224,11,7,6,4,1016,699,0,1152,512,67,7,35,4,834,955,1,712,1202,10,7,6,4,393,916,0,595,1025,187,138,96,71,884,389,1,2019,130,28,39,18,25,325,866,1,842,844,28,61,18,38,625,968,1,1290,662,25,29,16,18,484,879,0,1993,126,19,43,10,22,451,854,1,1266,940,24,12,15,8,325,898,0,1247,517,24,2,14,2,884,572,0,712,1215,11,10,6,6,381,944,0,627,1534,3,3,2,2,498,923,0,675,1216,9,28,6,18,440,900,1,1208,1121,54,23,28,12,325,799,0,883,1115,148,29,92,18,140,851,1,841,1060,29,28,18,18,441,878,0,730,1218,10,11,6,6,385,934,0,879,1151,398,28,247,18,1002,743,1,880,1059,176,27,90,14,993,596,1,883,1088,171,25,107,16,531,872,1,1199,1004,85,20,44,11,884,489,0,1289,651,18,5,12,4,341,921,0,1271,543,27,10,17,7,395,905,0,836,818,27,11,17,7,437,910,0,693,1170,11,21,6,11,352,911,1,1809,178,180,57,112,36,585,872,1,1215,1242,42,53,22,28,391,788,1,1205,1306,69,58,43,36,884,504,0,1221,984,52,14,27,8,636,955,0,1257,531,19,5,12,4,344,898,1,1303,1488,14,14,8,8,373,930,0,1279,1151,28,28,18,18,418,881,0,1306,698,10,11,6,6,393,924,0,1094,1119,107,25,67,16,732,955,1,1195,1201,111,25,69,16,206,851,0,595,911,121,106,62,55,752,955,1,638,1186,6,28,4,18,352,889,1,1149,1310,54,55,34,35,667,955,0,2018,184,22,50,12,26,388,854,1,723,921,54,97,34,61,206,890,0,1115,1310,28,55,15,29,737,596,0,1037,1119,51,25,32,16,860,955,1,1616,120,371,49,231,31,280,788,1,883,1e3,57,24,36,15,716,531,1,730,1265,10,42,6,22,418,863,1,4,405,1017,83,629,52,42,44,1,4,316,1017,83,631,52,2,732,0,0,492,702,320,359,164,637,787,0,1030,979,75,19,47,12,941,489,1,1280,981,25,16,13,9,325,963,0,890,252,935,62,580,39,376,629,0,3,172,936,62,581,39,376,44,1,0,815,593,348,303,178,744,82,1,708,607,496,37,308,23,672,672,0,880,1182,208,45,107,23,504,872,1,1029,322,1006,76,623,48,98,44,1,1029,413,1006,76,622,47,150,44,1,1282,903,35,11,18,6,483,901,1,785,933,48,85,30,53,551,872,0,1281,883,33,11,17,6,416,914,0,675,1251,11,56,7,35,823,955,0,748,1238,10,24,7,15,325,944,0,1034,955,95,18,59,12,257,890,1,1987,86,32,19,17,10,352,897,0,930,499,253,5,130,3,730,342,1,1620,112,254,6,130,4,451,985,0,734,528,227,8,132,5,315,985,0,704,748,581,64,361,40,637,743,0,703,841,131,64,82,40,162,851,1,880,1233,228,62,117,32,504,836,0,880,1302,228,63,117,33,504,799,0,595,832,100,73,62,46,875,578,0,785,1025,35,31,18,16,463,891,1,1137,1239,15,57,10,36,162,937,1,1996,178,15,57,10,36,884,544,1,1115,1239,15,57,10,36,884,558,1,1159,1239,16,57,10,36,811,994,1,1282,1308,15,57,10,36,811,1008,1,946,181,857,54,532,34,419,44,0,0,108,1614,61,1001,38,2,2,0,3,1544,627,500,321,256,419,82,0,709,697,594,48,369,30,637,709,0,0,1170,231,367,118,188,527,342,1]]};function arrangeOuterUV(geo,label,texture2){const pack=outerSheet[label];if(!pack||texture2?.userData?.outerSheet!==pack[0])return;const[,W,H2,w,h,regions]=pack;const uv=geo.attributes.uv.array;let hit=0;for(let i=0;i<uv.length;i+=2){const x=uv[i]*W,y2=uv[i+1]*H2;if(x<regions[hit]||x>regions[hit]+regions[hit+2]||y2<regions[hit+1]||y2>regions[hit+1]+regions[hit+3]){let j=0;while(j<regions.length&&(x<regions[j]||x>regions[j]+regions[j+2]||y2<regions[j+1]||y2>regions[j+1]+regions[j+3]))j+=9;if(j===regions.length)continue;hit=j}const u2=(x-regions[hit])*regions[hit+4]/regions[hit+2];const v2=(y2-regions[hit+1])*regions[hit+5]/regions[hit+3];const rotated=regions[hit+8];uv[i]=(regions[hit+6]+(rotated?regions[hit+5]-v2:u2))/w;uv[i+1]=(regions[hit+7]+(rotated?u2:v2))/h}}async function unpack(name,signal2){return readModel(path2+name+".dat","gzip",signal2)}var device="desktop";function resolution(mode){device=mode}async function voxel(name,w,h,d){const rgba=["cloud","bounce"].includes(name);const length=w*h*d*(rgba?4:1);let data;const fill=(file,start4=0,end3=length)=>readModel(path2+file+".dat","gzip",void 0,()=>{data??=new Uint8Array(length);return data.subarray(start4,end3)});if(name==="bounce"){const split=length/3*2;await Promise.all([fill(name,0,split),fill("lamplight",split)])}else await fill(name);if(data?.length!==length)throw Error(name);const t=volumeTexture(data,w,h,d);t.format=rgba?T18.RGBAFormat:T18.RedFormat;t.minFilter=t.magFilter=T18.LinearFilter;t.unpackAlignment=1;if(name==="beam"||name==="cloud")t.wrapS=T18.RepeatWrapping;if(name==="cloud")t.wrapT=T18.RepeatWrapping;t.needsUpdate=true;return t}var fixedSurfaces=new Set(["stoneNormal","woodNormal","hinoki_planks","concrete_pavement_02","grass_ground","wear"]);var decodeQueue=Promise.resolve();function check(signal2){if(signal2?.aborted)throw new DOMException("表示範囲の外です","AbortError")}async function decode(blob,name,signal2){check(signal2);const url=URL.createObjectURL(blob);let t;try{t=await new T18.TextureLoader().loadAsync(url);check(signal2);const limit3=device==="mobile"?/^(2-|3-)/.test(name)?1024:2048:device==="desktop"?3072:8192;const ratio=limit3/Math.max(t.image.width,t.image.height);if(ratio<1){const c6=document.createElement("canvas");c6.width=Math.round(t.image.width*ratio);c6.height=Math.round(t.image.height*ratio);const ctx=c6.getContext("2d",{alpha:false});if(!ctx)throw Error("画像の展開用メモリが不足しています");ctx.imageSmoothingQuality="high";ctx.drawImage(t.image,0,0,c6.width,c6.height);if(device!=="film"){t.image.removeAttribute("src");t.onUpdate=()=>{t.onUpdate=null;c6.width=c6.height=1}}t.image=c6}if(device==="mobile"&&(/^[23]-/.test(name)||fixedSurfaces.has(name))&&!t.onUpdate){t.onUpdate=()=>{t.onUpdate=null;t.image.removeAttribute("src")}}return t}catch(error){if(t)releaseImage(t);throw error}finally{URL.revokeObjectURL(url)}}function releaseImage(t){if(t.image instanceof HTMLCanvasElement)t.image.width=t.image.height=1;else t.image?.removeAttribute?.("src");t.onUpdate=null;t.dispose()}async function loadTexture(name,repeat,signal2=modelSignal,upload){const file=modelTexture(name+".webp",device==="mobile");const blob=await readModel(file,"blob",signal2);check(signal2);const prepare=async()=>{check(signal2);const t=await decode(blob,name,signal2);try{managed.add(t);if(outerSheet[name]&&file===path2+"m-"+name+".webp")t.userData.outerSheet=blob.size;t.flipY=false;t.anisotropy=repeat?8:4;if(repeat)t.wrapS=t.wrapT=T18.RepeatWrapping;if(upload)await upload(t,signal2);check(signal2);return t}catch(error){releaseImage(t);throw error}};if(device!=="mobile")return prepare();const run=decodeQueue.then(prepare);decodeQueue=run.then(()=>{},()=>{});return run}var managed=new WeakSet;var cache=new Map;function texture(name,repeat=false,signal2,upload){if(signal2?.aborted||modelSignal.aborted)return Promise.reject(new DOMException("画像の取得を中断しました","AbortError"));if(!cache.has(name)){let request=loadTexture(name,repeat,signal2,upload);if(name==="3-77-0"&&device!=="film"&&signal2&&signal2!==modelSignal)request=request.catch(async error=>{if(!error?.repeated503||signal2.aborted||modelSignal.aborted)throw error;const alternate="m-"+name;if(device==="desktop"&&modelTexture(name+".webp",true)===path2+alternate+".webp"){try{return await loadTexture(alternate,repeat,signal2,upload)}catch(cause){if(signal2.aborted||modelSignal.aborted||cause?.name==="AbortError")throw cause;error.cause=cause}}throw Object.assign(error,{forecourtUnavailable:true})});cache.set(name,request);const cancel=()=>releaseTexture(name,request);const done=()=>signal2?.removeEventListener("abort",cancel);signal2?.addEventListener("abort",cancel,{once:true});request.then(done,()=>{done();if(cache.get(name)===request)cache.delete(name)})}return cache.get(name)}var text=new TextDecoder;var facadeTable;modelSignal.addEventListener("abort",()=>{facadeTable=null;for(const name of cache.keys())releaseTexture(name)},{once:true});async function facades(){const data=await unpack("facades"),n2=new DataView(data).getUint32(0,true);return{data,start:n2+4,parts:JSON.parse(text.decode(new Uint8Array(data,4,n2)))}}async function loadMeshes(name,material,signal2,upload){const[raw,info]=await Promise.all([name==="timber"?readModel(path2+"timber.dat","timber",signal2):unpack(name,signal2),name==="timber"?null:facadeTable??=facades().catch(error=>{facadeTable=null;throw error})]),data=Array.isArray(raw)?null:new DataView(raw);let i=0;const uint=()=>{i+=4;return data.getUint32(i-4,true)};const float=()=>{i+=4;return data.getFloat32(i-4,true)};check(signal2);const parts2=[],start4=visitStart();if(!data){for(const{group,label,pos,uv,indices}of raw)addPart(group,label,pos,uv,indices)}else while(i<raw.byteLength){const group=uint(),n2=uint(),count=uint(),len=uint();const min=Array.from({length:5},float),range=Array.from({length:5},float);const label=text.decode(new Uint8Array(raw,i,len));i+=len;const pos=new Float32Array(n2*3),uv=new Float32Array(n2*2);for(let a=0;a<5;a++){const out=a<3?pos:uv,stride=a<3?3:2,offset=a<3?a:a-3;let value=0;for(let j=0;j<n2;j++){value=value+data.getUint16(i,true)&65535;i+=2;out[j*stride+offset]=min[a]+range[a]*value/65534}}const indices=n2>65535?new Uint32Array(count):new Uint16Array(count);let idx=0;const dif=new Uint8Array(raw,i,count);i+=count;for(let t=0;t<count;t++){const v2=dif[t]===255?uint():dif[t];idx+=v2>>>1^-(v2&1);indices[t]=idx}addPart(group,label,pos,uv,indices)}function addPart(group,label,pos,uv,indices){const n2=pos.length/3;const geo=new T18.BufferGeometry;geo.setAttribute("position",new T18.BufferAttribute(pos,3));geo.setAttribute("uv",new T18.BufferAttribute(uv,2));if(info){const[offset,count]=info.parts[name][parts2.length];if(count!==n2)throw Error("照明データと建物の頂点数が一致しません "+name);geo.setAttribute("venue",new T18.BufferAttribute(new Uint8Array(info.data,info.start+offset,n2),1))}geo.setIndex(new T18.BufferAttribute(indices,1));geo.computeBoundingSphere();parts2.push({geo,group,label})}if(data)discardBuffer(raw);const owned=new Map,built=[];try{const jobs=parts2.map(({label})=>{if(!label)return null;const shared=cache.has(label);const job=texture(label,false,signal2,upload);if(!shared)owned.set(label,job);return job});const textures=await Promise.all(jobs);check(signal2);for(const[i2,{geo,group,label}]of parts2.entries()){if(label)arrangeOuterUV(geo,label,textures[i2]);const m=new T18.Mesh(geo,material(group,textures[i2]));m.userData={group,label};built.push(m)}recordVisit(built,start4);return built}catch(error){for(const m of built)m.material.dispose();for(const p of parts2)p.geo.dispose();for(const[label,job]of owned)releaseTexture(label,job);throw error}}function releaseTexture(label,job=cache.get(label)){if(!job||cache.get(label)!==job)return;cache.delete(label);job.then(releaseImage,()=>{})}function freeMeshes(meshes,renderer,common){const release=watchVisit(meshes,renderer,common,managed);for(const m of meshes){releaseChildren(m,renderer);m.removeFromParent();m.geometry.dispose();if(Array.isArray(m.material))m.material[0].dispose();else m.material.dispose();if(m.userData.label&&m.userData.label!=="3-31-1")releaseTexture(m.userData.label)}release()}async function terrain(){const[data,ext,park]=await Promise.all([unpack("nav-blocks"),unpack("west"),relief(unpack)]);const originalFloor=park.ground;park.ground=(x,z)=>approachHeight(x,z)||originalFloor(x,z);const westWalls=new Uint8Array(ext,0,393216),westMap=new Uint8Array(ext,393216);const blocks=heightBlocks(data);const ambient=new Uint8Array(data,0,4194304);const map=new Uint8Array(data,4194304,1048576);const ao=new T18.DataTexture(ambient,2048,2048,T18.RedFormat);ao.magFilter=ao.minFilter=T18.LinearFilter;ao.needsUpdate=true;const index=(x,z)=>Math.round(x*2.5+2048)+4096*Math.round(z*2.5+2048);const apronPastGrid=(x,z,coarse=false)=>x>817.3&&eastApron(x,z)&&(coarse?Math.round(x/1.6+512)>=1024:Math.round(x*2.5+2048)>=4096);const blocked=(x,z)=>{if(taxiNorth(x,z))return z<-819.2?false:blocks.blocked(index(x,z));if(x<-951||x>790&&!eastApron(x,z)||z<-804||x<-957-(z+337)*.673||z>385||z>202+.292*x-1)return true;if(x<-477&&overWestPool(x,z))return true;if(z>260&&southRailBlocked(x,z))return true;if(x<-815){const i2=Math.round(x*2.5+2752)+768*Math.round(z*2.5+2048);return Boolean(westWalls[i2>>3]&128>>(i2&7))}if(x>-260&&x<-248&&z>50&&z<62){const ice=iceBlock(x,z);if(ice!==void 0)return ice}if(x>=205.4&&x<206.6&&z>=242.6&&z<243.8&&(x-205.833)*.770548-(z-243.628)*.637382>.446)return false;if(x>-43.6&&x<-42.4&&z>161.4&&z<162.5){const a=x+43.52906,b=z-162.65112,u2=-.262756*a-.9648623*b,v2=.9648623*a-.262756*b;if(u2>.28&&u2<.94&&v2>=.39&&v2<1.04)return false}if(x>-670.45&&x<-669.21&&z>-538.19&&z<-537){const a=x+669.2304,b=z+537.5063,u2=-.30824*a+.95131*b,v2=-.95131*a-.30824*b;if(Math.abs(u2)<.42&&v2>=.257&&v2<1.07)return false}if(apronPastGrid(x,z))return false;const i=index(x,z);return blocks.blocked(i)};const height=(x,z)=>apronPastGrid(x,z)||z<-819.2&&taxiNorth(x,z)?0:blocks.height(index(x,z))*.1;const elevation=(x,z)=>apronPastGrid(x,z,true)||z<-819.2&&taxiNorth(x,z)?0:x<-815?westMap[Math.round(x/1.6+688)+192*Math.round(z/1.6+512)]:map[Math.round(x/1.6+512)+1024*Math.round(z/1.6+512)];return{ao,blocked,height,map,elevation,westMap,park,ground:park.ground}}export{ceramicFixtures,workbench,zannen,classifyShell,fitWestSign,volumeLimit,layered,adaptVolumes,asset,modelSignal,stopModels,beginModels,endModels,readModel,iris,reflectiveInterface,residualDrops,goldWidth,waterLight,feed,phases,clockText,stardust,promenade,quayWalks,southRails,coast,edging,islandEnds,shoreline,road3 as road,walk,stand,connection,fence,guidingLines,eastLotWalk229,columns,rows,apronHeight,stationRise,approachHeight,coolSeats,waterLevel,registerRails,railPlanting,eastLanding,kioskWalk,clumpStems,clumpTrees,clumpBed,clumpBlocked,clumpSeed,rampBlocked,rampBed,mergeSoils,repaveBeds,lush,bedGrass,wellGrass,bankCover,galleryHeight,womenBedOverlap,womenGarden,womenCourt,womenSouthBase,womenBarrier,vault,contacts,unpack,resolution,texture,loadMeshes,releaseTexture,freeMeshes,terrain,wrap,varying,vert,air,shade,sunlight2 as sunlight};
