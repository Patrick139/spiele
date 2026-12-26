// merkur.js — Mampfi am Merkur: Zweimal Frühstück (zweite Weltraumreise, Teil 1).
// Nach dem überarbeiteten Entwurf vom 26.12.2026. Zwölf Bilder, drei Antipp-Aktionen je Bild.
// Wissenschaft: Merkur ist der kleinste Planet und der Sonne am nächsten. Umlaufzeit um die Sonne ca. 88 Erdentage;
// Eigendrehung ca. 59 Erdentage. Nahe der Sonne bewegt sich Merkur auf seiner elliptischen Bahn kurz schneller im Winkel
// als er sich dreht; dadurch kann die Sonne an bestimmten Orten aufgehen, untergehen und nochmals aufgehen.
// (NASA, https://science.nasa.gov/mercury/facts/). Karte und Film sind schematisch; Toast und Wecki sind erfunden.
// Der rote Koffer (Klasse merkurkoffer) ist auf jeder Geschichtsseite wirklich zu sehen.
(function (F) {
  "use strict";
  var e = F.e, k = F.k, r = F.r, p = F.p, l = F.l, g = F.g, n = F.n, rand = F.rand, nur = F.nur, weg = F.weg, statt = F.statt, ziel = F.ziel, X = F.monster, M = F.siebmampfi, T = F.TINTE;
  var GRAU = ["#857871", "#e7d6c5", "#b3a297"], ROT = "#e5484d", GELB = "#ffcf3d";
  function ort(h, x, y, s, kl, w) { return g(g(h, "translate(" + x + " " + y + ") scale(" + (s || 1) + ")" + (w ? " rotate(" + w + ")" : "")), "", kl); }
  function all(saat) { return F.weltall("#0e1233", "#39315d") + F.sternenfeld(65, saat); }
  function boden(saat) {
    var h = p("M0 220 Q47 201 104 223 T206 215 T300 221 T400 216 V320 H0 Z", "#a99a92") + p("M0 245 Q94 225 180 250 T400 239 V320 H0 Z", "#c5b6aa");
    var z = saat + 1;
    function wurf() { z = (z * 16807) % 2147483647; return z / 2147483647; }
    for (var i = 0; i < 13; i++) { var x = wurf() * 400, y = 247 + wurf() * 75, b = 6 + wurf() * 12; h += e(x, y, b, b * .27, i % 2 ? "#ad9d92" : "#b9a79c"); }
    return h + F.krater(25, 270, 18, "", "", GRAU) + F.krater(365, 288, 23, "", "", GRAU);
  }
  function berg() { return p("M0 221 L45 199 L95 213 L139 170 L165 176 L192 132 L218 172 L248 186 L280 161 L320 206 L370 193 L400 219 V249 H0 Z", "#796c73") +
    p("M139 170 L165 176 L192 132 L185 165 L164 198 L150 180 Z M280 161 L320 206 L302 194 L282 191 Z", "#b3a195"); }
  function sonnenbild(saat, sicht, kl) {
    var h = all(saat) + F.schein(192, 143, 132, "#ffb03b", sicht ? .83 : .32);
    h += ort(F.weltsonne(0, 0, 61, 22), 198, sicht ? 106 : 211, 1, kl);
    return h + berg() + boden(saat);
  }
  function tiefer(saat, kl) { return all(saat) + ort(F.weltsonne(0,0,58,22),198,216,1,kl) + berg() + boden(saat); }
  function stein(x, y, s, kl) { return ort(p("M-33 0 Q-44 -9 -29 -26 L-12 -43 13 -34 35 -17 Q47 -6 33 0 Z", "#8b7d75", rand("#6e6260", 3)) + p("M-29 -14 L-12 -43 13 -34 2 -24 Z", "#c4b5aa"), x,y,s,kl); }
  function patschen(x,y,s,w,kl,spiegel) { return g(ort(g(p("M-37 0 Q-47 -7 -35 -21 Q-24 -35 -1 -26 L23 -25 Q36 -19 40 -7 Q44 1 36 4 Z","#ffb65c",rand("#a96d38",3.4)) + p("M-35 -1 Q-2 4 37 -2 L39 4 Q3 12 -35 5 Z","#744f37") + e(-6,-19,20,7,"#ffcf99") + F.stern(18,-12,8,3.8,5,"#f8e9ae"), spiegel ? "scale(-1 1)" : ""),x,y,s,"",w),"",kl); }
  // Wecki, roter Wecker mit zwei Messingglocken, kleinen Armen und riesigen Patschen.
  // Sein Ziffernblatt zeigt absichtlich keine verlässliche Uhrzeit; er läutet zum Sonnenaufgang.
  function wecki(x,y,s,o) {
    o = o || {}; var h = "";
    h += l("M-22 -34 L-28 -8 M20 -34 L28 -8", "#565466", 9);
    if (o.patL !== false) h += patschen(-32,-2,.68,-8,o.klPatL,true);
    if (o.patR !== false) h += patschen(34,-2,.68,9,o.klPatR);
    h += l("M-44 -61 Q-66 -68 -73 -49 M44 -61 Q64 -68 70 -45", "#c33b40", 11) + k(-73,-49,7,ROT,rand("#a82f37",2)) + k(70,-45,7,ROT,rand("#a82f37",2));
    h += k(0,-70,48,ROT,rand("#a82f37",4)) + k(0,-70,39,"#fff9e9",rand("#b43c43",3)) + e(-12,-99,25,5,"#fff", 'opacity=".7"');
    for (var i=0;i<12;i++) {var a=i*Math.PI/6;h+=k(Math.sin(a)*31,-70-Math.cos(a)*31, i%3===0?2.8:1.55,"#8b7d75");}
    h += l("M0 -70 L-5 -91 M0 -70 L19 -77", "#a79d87", 3) + k(0,-70,3,"#a79d87");
    h += F.auge(-15,-74,10,o.augen||"auf",[0,0],-1) + F.auge(15,-74,10,o.augen||"auf",[0,0],1) + F.mund(o.mund||"lach",0,-60,.5);
    function glocke(a,kl,neigung) { return ort(p("M-21 -7 Q-22 -23 0 -29 Q22 -23 21 -7 Z","#f5b940",rand("#9c681c",3)) + p("M-19 -9 Q-14 -20 -6 -21 L-4 -9 Z","#ffe594") + r(-23,-8,46,7,3,"#db8e26") + k(0,-1,5,"#a66a1e"),a,-111,.92,kl,neigung); }
    h += l("M-28 -105 Q-27 -140 0 -140 Q27 -140 28 -105","#b86437",5);
    h += glocke(-31,o.klGlockeL||o.klGlocke, o.schraeg ? -29:-13)+glocke(31,o.klGlockeR||o.klGlocke, o.schraeg ? 31:13);
    return ort(h,x,y,s,o.kl,o.dreh);
  }
  function koffer(x,y,s,o) {
    o = o || {};
    var h=r(-26,-42,52,40,6,ROT,rand("#9f303c",2.5)) + r(-22,-36,44,28,4,"#f06c66") + l("M-20 -32 V-7 M20 -32 V-7","#a92e38",2.5)+l("M-9 -42 V-48 Q0 -53 9 -48 V-42","#753f3f",4)+r(-4,-26,8,7,1,GELB,rand("#ad7920",1.3));
    if (o.offen) {
      var tuer = r(-15,-101,30,58,4,"#b64f43",rand("#693f3c",3)) + r(-12,-96,24,43,3,"#ffe5a0") + r(-8,-88,16,15,2,"#93daf6") + k(8,-66,2.7,"#8b5a37");
      h += g(tuer,"","||a-merkur-tuer");
    }
    return '<g class="merkurkoffer">' + ort(h,x,y,s,o.kl,o.dreh) + "</g>";
  }
  function toast(x,y,s,kl,w) {
    return ort(p("M-15 12 V-6 C-22 -13 -14 -22 0 -22 C14 -22 22 -13 15 -6 V12 Z","#c98a45",rand("#80502f",3))+
      p("M-12 8 V-7 Q-19 -17 0 -18 Q19 -17 12 -7 V8 Z","#edc17a")+l("M-7 -9 h14 M-7 -1 h14 M-7 6 h14","#b47738",2.5),x,y,s,kl,w);
  }
  function teller(x,y,s) { return ort(e(0,0,43,14,"#d1dce8",rand("#758fa8",3))+e(0,-3,31,9,"#fdfaff",rand("#bacbdc",2)),x,y,s); }
  function zange(x,y,s,kl) {
    return ort(l("M-20 38 Q-8 9 2 -6 Q13 -18 13 -36 M20 38 Q8 9 -2 -6 Q-13 -18 -13 -36","#747f8a",9)+l("M-20 38 L-11 20 M20 38 L11 20",ROT,12)+k(0,-2,7,"#c5d0dc",rand("#6a7985",2.8)),x,y,s,kl);
  }
  function pfeil(x1,y1,x2,y2,f,kl) {
    var a=Math.atan2(y2-y1,x2-x1), d=11;
    return g(l("M"+x1+" "+y1+" L"+x2+" "+y2+" M"+n(x2-d*Math.cos(a-.6))+" "+n(y2-d*Math.sin(a-.6))+" L"+x2+" "+y2+" L"+n(x2-d*Math.cos(a+.6))+" "+n(y2-d*Math.sin(a+.6)),f||"#8de7ff",3.8),"",kl);
  }
  function blinki(x,y,s,kl,o) { return g(X("blinki",F.mit({x:x,y:y,s:s,glimmt:true,augen:"auf",mund:"o",schatten:false},o||{})),"",kl); }
  function dampfi(x,y,s,kl,o) { return g(X("dampfi",F.mit({x:x,y:y,s:s,augen:"auf",mund:"lach",schatten:false},o||{})),"",kl); }
  function mampfi(x,y,s,kl,o) { return g(M(F.mit({x:x,y:y,s:s,augen:"auf",mund:"lach",schatten:false},o||{})),"",kl); }
  function schlafi(x,y,s,kl,o) { return g(X("schlafi",F.mit({x:x,y:y,s:s,augen:"zu",mund:"o",schatten:false},o||{})),"",kl); }
  function rakete(x,y,s,kl,dreh) { return g(F.reiserakete({x:x,y:y,s:s,dreh:dreh||0},{art:"blinki",augen:"gross",mund:"o"}),"",kl); }
  function glanz(x,y,s,kl) {return g(F.stern(x,y,s,s*.3,4,"#fff3a6"),"",kl);}
  function frage(x,y,kl) {return g(F.t(x,y,"?",38,GELB),"",kl);}
  function rahmen(x,y,b,h) {return r(x,y,b,h,9,"#1d3764",rand("#a2bfd3",4))+r(x+6,y+6,b-12,h-12,5,"#162540");}
  // Größenvergleich der acht Planeten. Die Durchmesser sind hier ungefähr proportional, die Abstände nicht.
  function groessen(x,y,s,kl) {
    var rr=[4,9.3,9.8,5.2,47,39,19.5,19], xx=[19,36,61,83,147,244,327,374], yy=[55,55,55,55,55,55,55,55];
    var h=l("M3 109 H396","#52647c",1.8);
    F.PLANETEN.forEach(function(a,i){h+=F.planet(a,xx[i],yy[i],rr[i],a==="saturn"?{dreh:0}:undefined);});
    h += g(k(19,55,13,"none",rand(GELB,2.6))+pfeil(19,10,19,35,GELB),"","||a-pop");
    return ort(h,x,y,s,kl);
  }
  function orbitkarte(x,y,kl) {
    var h=e(0,0,86,44,"none",rand("#91c6df",2))+e(0,0,129,73,"none",rand("#4b8aa9",2))+
      F.weltsonne(0,0,15,14)+g(g(F.planet("merkur",0,0,9),"translate(86 0)"),"","|a-merkur-kreis|")+g(g(F.planet("erde",0,0,14),"translate(129 0)"),"","||a-merkur-erde");
    h+=g(e(0,0,86,44,"none",rand(GELB,3.4)),"","|a-pop|");
    return ort(h,x,y,1,kl);
  }
  function filmfeld(x,y,s,phase,kl) { 
    var h = r(-55,-47,110,94,5,"#22304b",rand("#9fb8d0",2)) + r(-50,-42,100,84,3,"#4c3e65") +
      F.schein(0,8,49,"#ffcf6b",phase===1?.4:.9);
    if(phase!==1) h+=F.weltsonne(3,-9,20,14); 
    h+=p("M-50 35 L-30 20 -17 23 0 3 19 25 36 16 50 32 V42 H-50 Z","#82737a")+
      r(-48,30,96,10,3,"#b8a89b")+F.t(0,-26,String(phase+1),14,"#fff");
    return ort(h,x,y,s,kl);
  }
  BUECHER.push({
    id: "merkur", teil: 1, ort: "merkur", farbe: "#f6d79e", farbe2: "#8f452b",
    titel: { de:["Mamp-fi","am Mer-kur"], en:["Mamp-fi","on Mer-cu-ry"], ko:["수성에 간","맘피"] },
    bild: function () {return sonnenbild(17,true,"a-merkur-auf||")+mampfi(102,311,.8,"a-huepf||",{augen:"gross",mund:"zunge"})+wecki(263,306,.95,{klGlocke:"a-merkur-glocke",mund:"lach"})+teller(197,291,.72)+toast(198,281,.8,"a-toast")+koffer(367,264,.48);},
    woerter:[
      ["Son-ne","sun","해",function(){return F.weltsonne(60,60,28,20);}],
      ["Mer-kur","Mer-cu-ry","수성",function(){return F.planet("merkur",60,60,42);}],
      ["Pla-net","plan-et","행성",function(){return F.planet("saturn",60,60,26);}],
      ["Jahr","year","년",function(){return F.weltsonne(60,60,11,14)+k(60,60,41,"none",rand("#60799b",2))+F.planet("merkur",101,60,10)+pfeil(18,73,18,42,"#d98432");}],
      ["We-cker","a-larm clock","알람 시계",function(){return wecki(60,114,.77,{mund:"lach"});}],
      ["Toast","toast","토스트",function(){return toast(60,63,2.15);}]
    ],
    seiten:[
      // 3: Blinki zeigt das Ziel. Schlafi schläft ein. Die Rakete dreht um.
      {de:["„Zum Mars!“, ruft Blin-ki.","Schla-fi hält das Steu-er.","Schla-fi schnarcht.","Die Ra-ke-te dreht um."],
       en:["“To Mars!” says Blink-y.","Snooz-y holds the wheel.","Snooz-y snores.","The rock-et turns a-round."],
       ko:["“화성으로!” 깜빡이가 외쳐요.","쿨쿨이가 조종해요.","쿨쿨이가 코를 골아요.","로켓이 돌아서요."],
       ton:"ruf|schnarch|wirbel",bild:function(){
         var tafel=rahmen(89,18,222,128)+F.planet("mars",131,71,26)+F.weltsonne(268,71,34,18)+pfeil(179,67,153,67,GELB,"a-wackel||")+
           statt(rakete(197,108,.19,"", -82),rakete(197,108,.19,"||a-merkur-wende",82),3,"d3");
         return F.zentrale({fenster:all(8),ohnePult:true,ohneTisch:true})+tafel+
           blinki(76,315,.65,"a-huepf||",{armR:[185,42],blick:[6,-8],mund:"auf"})+schlafi(248,293,.88,"|a-merkur-einnick|",{dreh:9,armL:[18,106],armR:[181,105]})+
           g(k(247,227,35,"none",rand("#687f95",8))+l("M212 227 H282 M247 192 V261","#687f95",6)+ k(247,227,7,"#ffb65c"),"","||a-merkur-wende")+
           mampfi(168,316,.42,"||a-schreck",{augen:"gross",mund:"o"})+nur(g(F.t(279,156,"Z",30,"#dbe5ed")+F.t(297,138,"Z",21,"#dbe5ed"),"","|a-steig|"),2,"d3")+
           koffer(368,307,.45);
       }},
      // 4: Krater, Vergleich der Größe aller acht Planeten, innerste Bahn.
      {de:["„Ist das der Mond?“","„Nein, der Mer-kur!","Der kleins-te Pla-net.","Kein Pla-net ist nä-her","an der Son-ne.“"],
       en:["“Is that the moon?”","“No, it is Mer-cu-ry!","It is the small-est plan-et.","No plan-et is clos-er","to the sun.”"],
       ko:["“저건 달이야?”","“아니, 수성이야!”","가장 작은 행성이에요.","해와 가장 가까운","행성이에요."],
       ton:"landung|staun|bahnen",bild:function(){
         return all(13)+F.weltsonne(50,56,85,24)+boden(4)+F.planet("merkur",292,74,55)+g(F.krater(203,266,43,"","",GRAU),"","a-wachs||")+
           rahmen(10,110,380,110)+groessen(13,111,.94,"|a-merkur-einblend|")+
           nur(ort(F.weltsonne(0,0,21,16)+e(0,0,52,26,"none",rand(GELB,3))+F.planet("merkur",52,0,9)+e(0,0,80,40,"none",rand("#5a83a4",2)),315,65,.72,"||a-pop"),3,"d3")+
           mampfi(90,318,.66,"a-guck||",{augen:"gross",mund:"o",blick:[8,-8]})+dampfi(278,317,.58,"|a-nick|a-huepf",{armL:[8,65],blick:[-6,-6]})+
           koffer(365,243,.33);
       }},
      // 5: Weckis Patschen wackeln, er zeigt die Sonne, Mampfi holt zwei Brote.
      {de:["Da wa-ckelt ein Stein.","„Ich bin We-cki.","Die Son-ne geht auf.","Dann läu-te ich.“","Mamp-fi holt zwei Bro-te."],
       en:["A rock be-gins to wob-ble.","“I am Wake-y.","The sun comes up.","Then I ring.”","Mamp-fi gets two slic-es."],
       ko:["바위가 흔들려요.","“난 알람이야!","해가 뜨면","내가 울려.”","맘피가 빵 두 장을 꺼내요."],
       ton:"wackel|glocke|raschel",bild:function(){
         return sonnenbild(14,false,"")+stein(105,245,1.05,"a-dreh||")+
           wecki(155,284,.86,{kl:"a-merkur-versteck||",klGlocke:"|a-merkur-glocke|",mund:"lach"})+
           pfeil(218,160,197,124,GELB,"|a-schreib|")+
           teller(239,296,.83)+g(F.brot(223,290,.57)+F.brot(253,290,.57),"","||a-plopp")+
           mampfi(329,320,.63,"||a-lach",{augen:"froh",mund:"zunge"})+koffer(378,234,.35);
       }},
      // 6: Sonne über demselben Berg; Toast springt; Mampfi fängt den ersten.
      {de:["Die Son-ne schaut her-vor.","We-cki läu-tet.","Das Brot wird zu Toast.","„Für mich?“, fragt Mamp-fi.","Da ist er schon weg."],
       en:["The sun peeks out.","Wake-y rings.","The bread turns to toast.","“For me?” asks Mamp-fi.","Now it is gone."],
       ko:["해가 고개를 내밀어요.","알람이가 울려요.","빵이 토스트가 돼요.","맘피가 물어요. “내 거야?”","벌써 먹었어요."],
       ton:"aufleucht|glocke|haps",bild:function(){
         return sonnenbild(14,true,"a-merkur-auf||")+wecki(84,309,.8,{klGlocke:"|a-merkur-glocke|",mund:"lach"})+
           teller(209,278,.8)+F.brot(226,274,.54)+g(toast(192,250,.7),"","|a-toast|a-weg d3")+
           mampfi(316,314,.85,"||a-huepf",{augen:"herz",mund:"gross",armL:[0,80],armR:[192,85],mienen:[[3,{mund:"voll"},"d3"]]})+
           nur(ziel(toast(307,233,.74),-115,26,"||a-wurf"),3,"d2")+koffer(374,212,.39);
       }},
      // 7: Sonne bleibt stehen, sinkt hinter demselben Gipfel. Ist die Uhr kaputt?
      {de:["Die Son-ne bleibt ste-hen.","Jetzt geht sie un-ter!","„A-ber ich hab doch","ge-ra-de erst ge-läu-tet!","Bin ich ka-putt?“"],
       en:["The sun seems to stop.","Now it goes down!","“But I just rang!","Am I bro-ken?”"],
       ko:["해가 잠깐 멈춰요.","다시 지네요!","“방금 울렸는데!","내가 고장 났나?”"],
       ton:"staun|abend|klapper",bild:function(){
         var h=tiefer(14,"|a-merkur-unter|")+nur(ort(F.weltsonne(0,0,61,22),198,111,1,"a-merkur-halt||"),1,"d3");
         return h+wecki(101,310,.92,{mund:"traurig",schraeg:true,klGlocke:"||a-merkur-glocke",kl:"||a-schreck"})+
           mampfi(311,316,.76,"|a-guck|",{augen:"gross",mund:"o",blick:[-9,-6]})+frage(105,135,"||a-pop")+koffer(360,239,.36);
       }},
      // 8: Zange, Wecki im Krater, nur der Patschen bleibt.
      {de:["„Ich kann dich rich-ten!“","Mamp-fi holt die Zan-ge.","We-cki rennt da-von.","Ein Pat-schen bleibt da."],
       en:["“I can fix you!”","Mamp-fi gets the pli-ers.","Wake-y runs a-way.","One slip-per stays be-hind."],
       ko:["“내가 고쳐 줄게!”","맘피가 집게를 꺼내요.","알람이가 도망가요.","신발 하나가 남아요."],
       ton:"klick|lauf|klong",bild:function(){
         return all(18)+F.weltsonne(363,33,42,18)+boden(9)+
           F.krater(283,251,48,wecki(283,265,.63,{patL:false,mund:"o",augen:"gross",kl:"|a-merkur-versteck|"}),"",GRAU)+
           mampfi(89,314,.85,"a-lach||",{augen:"gross",mund:"auf",armR:[190,80]})+
           zange(151,213,.62,"a-merkur-glocke||a-merkur-zange")+
           patschen(191,280,.9,11,"||a-plopp")+koffer(372,231,.38)+
           nur(ziel(wecki(283,240,.62,{patL:true,mund:"o"}),-120,18,"|a-wurf|"),2,"d2");
       }},
      // 9: zweiter Aufgang; Wecki läutet; der zweite Toast landet.
      {de:["Da ist die Son-ne wie-der!","We-cki läu-tet wie-der.","„O-je“, sagt We-cki.","„Schon wie-der Früh-stück!“"],
       en:["The sun is up a-gain!","Wake-y rings a-gain.","“Oh dear!” says Wake-y.","“Break-fast a-gain!”"],
       ko:["해가 다시 떠요!","알람이가 또 울려요.","“큰일이야!”","“또 아침밥이야!”"],
       ton:"aufleucht|glocke|toast",bild:function(){
         return sonnenbild(14,true,"a-merkur-auf||")+F.krater(111,285,56,wecki(111,287,.72,{patL:false,mund:"o",klGlocke:"|a-merkur-glocke|"}),"",GRAU)+
           teller(270,282,1)+toast(270,271,.85,"||a-toast")+mampfi(336,312,.53,"||a-schreck",{augen:"herz",mund:"gross"})+
           patschen(181,285,.58,10)+koffer(368,219,.4);
       }},
      // 10: Zange loslassen, Wecki aus dem Krater heben, Umarmung.
      {de:["„Zwei-mal Früh-stück?“","Mamp-fi drückt We-cki fest.","„Dich rich-te ich nicht.","Du bist ge-nau rich-tig!“"],
       en:["“Break-fast twice?”","Mamp-fi hugs Wake-y tight.","“I will not fix you.","You are just right!”"],
       ko:["“아침밥을 두 번?”","맘피가 알람이를 안아요.","“안 고쳐도 돼.","넌 딱 좋아!”"],
       ton:"klong|hopp|klong",bild:function(){
         return sonnenbild(14,true,"")+F.krater(328,274,35,"","",GRAU)+
           mampfi(146,315,1,"||a-lach",{augen:"froh",mund:"lach",armR:[196,84],biegR:[-8,20]})+
           wecki(229,289,.93,{mund:"lach",augen:"froh",kl:"|a-merkur-ausloch|",klGlocke:"||a-merkur-glocke"})+
           zange(70,278,.55,"a-merkur-fall||",20)+patschen(285,305,.53,5)+
           nur(F.herz(188,119,.7,"||a-steig")+F.herz(265,139,.55,"||a-steig"),3,"d2")+koffer(363,239,.4);
       }},
      // 11: Blinkis Film zeigt den zweimaligen Aufgang in Zeitraffer.
      {de:["Blin-ki zeigt den Film.","„Wie oft geht die","Son-ne auf?“","„Zwei-mal!“, ruft We-cki.","„Ich läu-te rich-tig!“"],
       en:["Blink-y shows his film.","“How of-ten does","the sun rise?”","“Twice!” says Wake-y.","“My bell was right!”"],
       ko:["깜빡이가 영상을 보여요.","“산꼭대기를 봐.","해가 몇 번 뜨니?”","“두 번!” 알람이가 외쳐요.","“제대로 울렸어!”"],
       ton:"knopf|abend|glocke",bild:function(){
         return F.zentrale({fenster:all(19),ohnePult:true,ohneTisch:true})+
           rahmen(20,25,360,154)+filmfeld(82,97,.91,0,"a-merkur-einblend||")+filmfeld(200,97,.91,1,"|a-merkur-einblend|")+filmfeld(318,97,.91,2,"||a-merkur-einblend")+
           pfeil(136,98,145,98,"#9ccde2","|a-pop|")+pfeil(254,98,263,98,"#9ccde2","||a-pop")+
           blinki(57,317,.57,"a-huepf||",{armR:[185,50]})+
           wecki(241,317,.88,{augen:"froh",klGlockeL:"a-merkur-glocke||",klGlockeR:"||a-merkur-glocke",mund:"lach"})+
           mampfi(136,316,.46,"||a-nick")+dampfi(352,315,.52,"|a-guck|")+koffer(374,182,.34);
       }},
      // 12: Ein Merkurjahr dauert 88 Erdentage. Die Erde noch nicht ganz ein Viertel.
      {de:["Damp-fi zeigt die Kar-te.","„Ein Jahr: ei-ne Run-de","um die Son-ne.","Der Mer-kur braucht da-für","nur 88 Er-den-ta-ge.“"],
       en:["Puff-y shows the map.","“One lap a-round the sun:","one year.","Mer-cu-ry takes on-ly","88 Earth days.”"],
       ko:["모락이가 지도를 보여요.","“해를 한 바퀴 돌아.","그게 일 년이야.","수성의 일 년은","지구의 88일이야.”"],
       ton:"aufleucht|kreisel|zaehl",bild:function(){
         return F.zentrale({fenster:all(20),ohnePult:true,ohneTisch:true})+
           rahmen(14,12,372,206)+orbitkarte(196,106,"a-merkur-einblend||")+
           weg(F.t(196,194,"88",33,GELB),2,"d3")+g(F.t(310,194,"&lt; ¼",25,"#bfe4ff"),"","||a-pop")+
           nur([0,22,44,66,88].map(function(a,i){return g(F.t(196,194,String(a),33,GELB),"","|a-merkur-zahl"+i+"|");}).join(""),2,"d3")+
           dampfi(71,314,.61,"a-guck|a-nick|",{armR:[191,55],mund:"auf",blick:[8,-8]})+
           mampfi(150,314,.42,"||a-nick")+wecki(318,314,.55,{mund:"o",kl:"||a-huepf"})+
           koffer(378,268,.36);
       }},
      // 13: langsame Eigendrehung und schneller Winkelumlauf nahe der Sonne.
      {de:["Mer-kur dreht sich lang-sam.","Na-he der Son-ne saust er.","Die Son-ne scheint","zu-rück zu lau-fen."],
       en:["Mer-cu-ry spins slow-ly.","Near the sun it whiz-zes.","The sun seems","to move back-wards."],
       ko:["수성은 천천히 자전해요.","해 가까이서 빨리 돌아요.","해가 뒤로 가는 것","같아요."],
       ton:"rollen|flitz|staun",bild:function(){
         var h=rahmen(12,12,238,188)+F.weltsonne(74,106,27,18)+e(115,106,89,61,"none",rand("#6b9fbb",2.6))+
           g(g(g(F.planet("merkur",0,0,16)+k(0,-14,3.8,ROT,rand("#fff",1.5)),"","a-merkur-dreht||"),"translate(202 106)"),"","|a-merkur-saus|");
         h+=pfeil(42,56,68,43,GELB,"|a-schreib|")+pfeil(192,134,170,155,"#a3d8f6");
         return F.zentrale({fenster:all(21),ohnePult:true,ohneTisch:true})+h+
           rahmen(261,12,127,188)+ort(g(F.weltsonne(0,0,24,17),"","||a-merkur-rueck"),323,98,1)+pfeil(349,148,290,148,GELB,"||a-schreib")+
           dampfi(80,317,.63,"a-guck||",{armR:[191,45]})+wecki(210,315,.55,{mund:"o",kl:"||a-schreck"})+
           blinki(323,317,.52,"|a-huepf|")+koffer(376,283,.31);
       }},
      // 14: Schlafi im Patschen, der zweite Toast wird eingepackt, die überraschende Haustür im Koffer.
      {de:["Schla-fi pennt im Pat-schen.","Mamp-fi packt den Toast.","Damp-fi packt auch.","„Was hast denn du da?“","„Mei-ne Haus-tür.“"],
       en:["Snooz-y naps in a slip-per.","Mamp-fi packs the toast.","Puff-y packs too.","“What have you got?”","“My front door.”"],
       ko:["쿨쿨이가 신발에서 자요.","맘피가 토스트를 싸요.","모락이도 가방을 싸요.","“그건 뭐야?”","“우리 집 문이야.”"],
       ton:"schnarch|raschel|klopf",bild:function(){
         return sonnenbild(23,true,"")+rakete(337,215,.48,"",6)+
           patschen(80,299,1.22,0,"a-dreh||")+schlafi(81,292,.45,"a-schnarch||",{dreh:-20})+
           mampfi(184,315,.67,"|a-lach|",{mund:"lach",augen:"froh",armR:[196,112]})+
           g(r(179,262,47,36,4,"#d9b786",rand("#9f754c",2.4))+l("M203 263 V298 M181 279 H224",ROT,5)+p("M203 280 Q182 255 185 273 Q188 283 203 280 Q217 253 222 273 Q220 283 203 280 Z",ROT,rand("#ac3037",1.5)),"","|a-merkur-schleife|")+
           nur(toast(203,262,.67,"|a-weg d2|"),2,"d2")+
           dampfi(294,317,.7,"||a-huepf",{armR:[195,92],blick:[3,-8]})+koffer(354,310,1.03,{offen:true})+wecki(30,228,.32,{klGlocke:"a-merkur-glocke||",mund:"lach"});
       }}
    ],
    raetsel:[
      {seite:2,de:["Wer ist der Son-ne am nächs-ten?","der Mer-kur","die Er-de","der Mars"],en:["Which is clos-est to the sun?","Mer-cu-ry","Earth","Mars"],ko:["해와 가장 가까운 행성은?","수성","지구","화성"]},
      {seite:9,de:["Was sieht We-cki zwei-mal?","den Son-nen-auf-gang","den Mond","den Mars"],en:["What does Wake-y see twice?","the sun-rise","the moon","Mars"],ko:["알람이는 뭘 두 번 봤어요?","해 뜨는 것","달","화성"]},
      {seite:10,de:["Wie lang ist ein Mer-kur=Jahr?","88 Er-den-ta-ge","18 Er-den-ta-ge","8 Er-den-ta-ge"],en:["How long is a Mer-cu-ry year?","88 Earth days","18 Earth days","8 Earth days"],ko:["수성의 일 년은 얼마예요?","88일","18일","8일"]}
    ],
    malen:{de:"Mal We-cki! Die Son-ne geht zum zwei-ten Mal auf.",en:"Draw Wake-y! The sun ris-es a-gain.",ko:"해가 두 번째 뜰 때 알람이를 그려 봐요!"}
  });
})(FIGUREN);
