// merkur.js — Mampfi am Merkur. Bilder und Bewegungen in sonnenreise.js.
(function (F) {
  "use strict";
  const bild = n => () => F.sonnenreise("merkur", n);
  BUECHER.push({
    id: "merkur", teil: 1, ort: "merkur", farbe: "#9887ea", farbe2: "#39347b",
    titel: { de: ["Mamp-fi", "am Mer-kur"], en: ["Mamp-fi on", "Mer-cu-ry"], ko: ["수성에 간", "맘피"] }, bild: bild(0),
    woerter: [
      ["Son-ne", "Sun", "해", bild(-1)],
      ["Mer-kur", "Mer-cu-ry", "수성", bild(-2)],
      ["Pla-net", "Plan-et", "행성", bild(-3)],
      ["Jahr", "Year", "일 년", bild(-4)],
      ["We-cker", "Clock", "알람 시계", bild(-5)],
      ["Toast", "Toast", "토스트", bild(-6)],
    ],
    seiten: [
      // 3
      { de: ["„Zum Mars!“, ruft Blin-ki.", "Schla-fi hält das Steu-er.", "Schla-fi schnarcht.", "Die Ra-ke-te dreht um.", "„Zur Son-ne?“, ruft Blin-ki."],
        en: ["“To Mars!” says Blink-y.", "Snooz-y takes the wheel.", "He starts to snore.", "The rock-et turns round.", "“To the Sun?” asks Blink-y."],
        ko: ["“화성으로 가자!”", "쿨쿨이가 운전해요.", "코를 골아요.", "로켓이 돌아서요.", "“해로 간다고?”"],
        ton: "piep|schnarch|wirbel", bild: bild(1) },
      // 4
      { de: ["„Ist das der Mond?“", "„Nein, der Mer-kur!", "Er ist der kleins-te Pla-net.", "Kein Pla-net ist nä-her", "an der Son-ne.“"],
        en: ["“Is that the Moon?”", "“No, it’s Mer-cu-ry!", "It’s the small-est plan-et.", "It’s clos-est to the Sun.”"],
        ko: ["“저건 달이야?”", "“아니, 수성이야!", "가장 작은 행성이야.", "해와 제일 가까워.”"],
        ton: "steinfall|bahnen|aufleucht", bild: bild(2) },
      // 5
      { de: ["Da wa-ckelt ein Stein.", "„Ich bin We-cki.", "Geht die Son-ne auf,", "läu-te ich zum Früh-stück.“", "Mamp-fi holt zwei Bro-te."],
        en: ["A rock starts to shake.", "“I’m Chim-ey.", "I ring at sun-rise.", "Time for break-fast!”", "Mamp-fi gets two slic-es."],
        ko: ["돌이 흔들려요.", "“난 따르릉이야.", "해가 뜨면 종을 쳐.", "아침 먹을 시간이야!”", "맘피가 빵을 꺼내요."],
        ton: "wackel|glocke|stapel", bild: bild(3) },
      // 6
      { de: ["Die Son-ne schaut her-vor.", "We-cki läu-tet.", "Aus dem Brot wird Toast.", "„Für mich?“, fragt Mamp-fi.", "Da ist er schon weg."],
        en: ["The Sun peeps out.", "Chim-ey rings.", "The bread turns to toast.", "“For me?” asks Mamp-fi.", "It’s gone!"],
        ko: ["해가 고개를 내밀어요.", "따르릉이가 종을 쳐요.", "빵이 토스트가 돼요.", "“내 거야?”", "벌써 다 먹었어요."],
        ton: "talsonne|weckruf|knusper", bild: bild(4) },
      // 7
      { de: ["Die Son-ne bleibt ste-hen.", "Jetzt geht sie un-ter!", "„A-ber ich hab doch", "ge-ra-de erst ge-läu-tet!", "Bin ich ka-putt?“"],
        en: ["The Sun stops.", "Now it goes down!", "“But I just rang my bell!", "Am I bro-ken?”"],
        ko: ["해가 멈춰요.", "다시 해가 져요!", "“방금 종을 쳤는데!", "내가 고장 났나?”"],
        ton: "denkpause|nachtfall|schluchz", bild: bild(5) },
      // 8
      { de: ["„Ich kann dich rich-ten!“", "Mamp-fi holt die Zan-ge.", "We-cki rennt da-von.", "Ein Pat-schen bleibt da."],
        en: ["“I can fix you!”", "Mamp-fi gets his pli-ers.", "Chim-ey runs off.", "He leaves one slip-per."],
        ko: ["“내가 고쳐 줄게!”", "맘피가 펜치를 들어요.", "따르릉이가 도망가요.", "슬리퍼 한 짝이 남아요."],
        ton: "klapper|lauf|fang", bild: bild(6) },
      // 9
      { de: ["Da ist die Son-ne wie-der!", "We-cki läu-tet wie-der.", "„O-je“, sagt We-cki.", "„Schon wie-der Früh-stück!“"],
        en: ["The Sun is back!", "Chim-ey rings a-gain.", "“Oh dear!” says Chim-ey.", "“Break-fast a-gain!”"],
        ko: ["해가 또 떠요!", "따르릉이가 또 종을 쳐요.", "“이런!", "또 아침밥이야!”"],
        ton: "talsonne|weckruf|toast", bild: bild(7) },
      // 10
      { de: ["„Zwei-mal Früh-stück?“", "Mamp-fi drückt We-cki fest.", "„Dich rich-te ich nicht.", "Du bist ge-nau rich-tig!“"],
        en: ["“Two break-fasts?”", "Mamp-fi hugs Chim-ey.", "“I won’t fix you.", "You’re just right!”"],
        ko: ["“아침밥을 두 번이나?”", "맘피가 꼭 안아 줘요.", "“안 고칠래.", "넌 이대로 딱 좋아!”"],
        ton: "verdutzt|jubel|glocke", bild: bild(8) },
      // 11
      { de: ["Blin-ki zeigt den Film.", "„Schau auf den Gip-fel.", "Wie oft geht die Son-ne auf?“", "„Zwei-mal!“, ruft We-cki.", "„Ich lag rich-tig!“"],
        en: ["Blink-y shows the film.", "“Watch the hill.", "How of-ten does it rise?”", "“Twice!” says Chim-ey.", "“I was right!”"],
        ko: ["깜빡이가 영상을 틀어요.", "“산을 봐.", "해가 몇 번 떠?”", "“두 번!", "내가 맞았어!”"],
        ton: "lichtan|nachtfall|glocke", bild: bild(9) },
      // 12
      { de: ["Damp-fi zeigt die Kar-te.", "„Ei-ne Run-de um die Son-ne.", "Das ist ein Jahr.", "Der Mer-kur braucht da-für", "nur 88 Er-den-ta-ge.“"],
        en: ["Puff-y shows the map.", "“One trip round the Sun.", "That’s a year.", "On Mer-cu-ry that takes", "just 88 Earth days.”"],
        ko: ["모락이가 지도를 펴요.", "“해를 한 바퀴 돌아.", "그게 일 년이야.", "수성은 팔십팔 일이면 돼.”"],
        ton: "lichtan|jahresrunde|zaehl", bild: bild(10) },
      // 13
      { de: ["Der Mer-kur dreht sich", "lang-sam um sich selbst.", "Er rast um die Son-ne.", "Da sieht es manch-mal so aus:", "Die Son-ne läuft zu-rück!"],
        en: ["Mer-cu-ry spins slow-ly.", "It rac-es round the Sun.", "Some-times it looks", "as if the Sun", "goes back-wards!"],
        ko: ["수성은 천천히 돌아요.", "해 주위는 빨리 돌아요.", "가끔 해가 거꾸로", "가는 듯해요!"],
        ton: "kreisel|flitz|rueckwaerts", bild: bild(11) },
      // 14
      { de: ["Schla-fi schläft im Pat-schen.", "Mamp-fi packt den Toast ein.", "Damp-fi packt auch.", "„Was hast denn du da?“", "„Mei-ne Haus-tür.“"],
        en: ["Snooz-y naps in the shoe.", "Mamp-fi wraps the toast.", "Puff-y packs too.", "“What have you got?”", "“My front door.”"],
        ko: ["쿨쿨이는 슬리퍼에서 자요.", "맘피가 토스트를 싸요.", "모락이도 짐을 싸요.", "“그게 뭐야?”", "“우리 집 문이야.”"],
        ton: "schnarch|papier|fensterauf", bild: bild(12) },
    ],
    raetsel: [
      { seite: 2, de: ["Wer ist der Son-ne am nächs-ten?", "der Mer-kur", "die Er-de", "der Mars"], en: ["Which is clos-est to the Sun?", "Mer-cu-ry", "Earth", "Mars"], ko: ["해에 가장 가까운 행성은?", "수성", "지구", "화성"] },
      { seite: 9, de: ["Was sieht We-cki zwei-mal?", "den Son-nen-auf-gang", "den Mond", "den Mars"], en: ["What does Chim-ey see twice?", "sun-rise", "the Moon", "Mars"], ko: ["두 번 본 것은?", "해가 뜨는 모습", "달", "화성"] },
      { seite: 10, de: ["Wie lang ist ein Jahr am Mer-kur?", "88 Er-den-ta-ge", "8 Er-den-ta-ge", "18 Er-den-ta-ge"], en: ["How long is a year on Mer-cu-ry?", "88 Earth days", "8 Earth days", "18 Earth days"], ko: ["수성의 일 년은 지구에서 며칠일까?", "팔십팔 일", "팔 일", "십팔 일"] },
    ],
    malen: { de: "Mal We-cki beim zwei-ten Son-nen-auf-gang!", en: "Draw Chim-ey at the sec-ond sun-rise!", ko: "해가 또 뜰 때 따르릉이를 그려 봐요!" }
  });
})(FIGUREN);
