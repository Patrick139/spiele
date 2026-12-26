// venus.js — Mampfi auf der Venus. Bilder und Bewegungen in sonnenreise.js.
(function (F) {
  "use strict";
  const bild = n => () => F.sonnenreise("venus", n);
  BUECHER.push({
    id: "venus", teil: 2, ort: "venus", farbe: "#ffbf6a", farbe2: "#ae3e24",
    titel: { de: ["Mamp-fi auf", "der Ve-nus"], en: ["Mamp-fi", "on Ve-nus"], ko: ["금성에 간", "맘피"] }, bild: bild(0),
    woerter: [
      ["Ve-nus", "Ve-nus", "금성", bild(-1)],
      ["Wär-me", "Heat", "열", bild(-2)],
      ["Luft", "Air", "공기", bild(-3)],
      ["Haus", "House", "집", bild(-4)],
      ["Bal-lon", "Bal-loon", "풍선", bild(-5)],
      ["Be-such", "Guest", "손님", bild(-6)],
    ],
    seiten: [
      // 3
      { de: ["Da ist die Ve-nus!", "„Hier will ich woh-nen!“", "Mamp-fi lacht.", "„Das hast du schon ge-sagt.“", "„Drum bin ich ja da.“"],
        en: ["There’s Ve-nus!", "“I want to live here!”", "Mamp-fi laughs.", "“You said that last time.”", "“That’s why I’m here.”"],
        ko: ["금성이에요!", "“나 여기서 살래!”", "맘피가 웃어요.", "“전에 그랬잖아.”", "“그래서 왔지.”"],
        ton: "aufleucht|meinhaus|klopf", bild: bild(1) },
      // 4
      { de: ["„Hier ist es noch hei-ßer!", "Da-bei ist der Mer-kur", "nä-her an der Son-ne!“", "„Die dich-te Luft der Ve-nus", "hält die Wär-me fest.“"],
        en: ["“It’s hot-ter here!", "But Mer-cu-ry is near-er", "to the Sun!”", "“The thick air on Ve-nus", "traps the heat.”"],
        ko: ["“여기가 더 뜨거워!", "수성이 해랑 더 가까운데!”", "“두꺼운 공기가", "열을 가두거든.”"],
        ton: "bahnen|talsonne|brutzel", bild: bild(2) },
      // 5
      { de: ["Damp-fi bläst das Haus auf.", "Am Seil geht es hi-nun-ter.", "Es sinkt im-mer tie-fer.", "Die Luft drückt stär-ker.", "Von al-len Sei-ten!"],
        en: ["Puff-y blows up the house.", "Down it goes on a rope.", "The low-er it goes,", "the hard-er the air", "push-es on all sides!"],
        ko: ["모락이가 집을 부풀려요.", "줄로 집을 내려요.", "내려갈수록 공기가", "더 세게 눌러요.", "사방에서요!"],
        ton: "aufblasen|kurbel|quetsch", bild: bild(3) },
      // 6
      { de: ["Sie zie-hen es her-auf.", "Mamp-fi putzt die Schu-he ab.", "„Ein Fuß-ab-strei-fer!“", "Damp-fi ruft em-pört:", "„Das ist mein Wohn-zim-mer!“"],
        en: ["They pull it back up.", "Mamp-fi wipes his feet.", "“A door-mat!”", "Puff-y cries out.", "“That’s my liv-ing room!”"],
        ko: ["집을 끌어올려요.", "맘피가 발을 닦아요.", "“발판이다!”", "모락이가 외쳐요.", "“내 거실이야!”"],
        ton: "hauruck|patschen|verdutzt", bild: bild(4) },
      // 7
      { de: ["„Mach es leich-ter!“", "Mamp-fi greift zum He-bel.", "„Das Haus ist schon leicht.", "Die Luft drückt es platt!“", "Da klopft es am Fens-ter."],
        en: ["“Make it light-er!”", "Mamp-fi pulls the le-ver.", "“It’s light now.", "The air squash-es it!”", "Who taps on the glass?"],
        ko: ["“더 가볍게 하자!”", "맘피가 손잡이를 당겨요.", "“집은 벌써 가벼워.", "공기가 누르는 거야!”", "누가 창을 두드려요."],
        ton: "klick|leichtflug|klopf", bild: bild(5) },
      // 8
      { de: ["„Ich bin Schwe-bi.", "Kommt mit hi-nauf!", "Hier o-ben ist es küh-ler.", "Die Luft drückt we-ni-ger.“", "„Pro-bie-ren wir es aus!“"],
        en: ["“I’m Float-y.", "Come up here!", "It’s cool-er up here.", "The air push-es less.”", "“Let’s try it!”"],
        ko: ["“난 둥실이야.", "올라와 봐!", "여긴 더 시원해.", "공기도 덜 눌러.”", "“해 보자!”"],
        ton: "aufwaerts|pfeif|aufblasen", bild: bild(6) },
      // 9
      { de: ["Schwe-bis Haus hängt", "an ei-nem Bal-lon.", "Damp-fi näht noch ei-nen.", "Jetzt schwe-ben zwei Häu-ser", "ü-ber der Ve-nus."],
        en: ["Float-y’s house hangs", "from a bal-loon.", "Puff-y sews one too.", "Now two hous-es float", "a-bove Ve-nus."],
        ko: ["둥실이 집은", "풍선에 달렸어요.", "모락이도 풍선을 만들어요.", "두 집이 금성 위에 떠요."],
        ton: "windstoss|naehmaschine|schwupp", bild: bild(7) },
      // 10
      { de: ["Der Tisch ist ge-deckt.", "Die Klin-gel geht auch.", "Ding, dong!", "Damp-fi setzt sich an die Tür.", "Sie war-tet."],
        en: ["The ta-ble is set.", "The bell works too.", "Ding, dong!", "Puff-y sits by the door.", "She waits."],
        ko: ["상을 차렸어요.", "초인종도 잘돼요.", "딩동!", "모락이가 문 앞에 앉아요.", "기다려요."],
        ton: "schnarch|glocke|denkpause", bild: bild(8) },
      // 11
      { de: ["„Auf wen war-test du?“", "„Auf Be-such.“", "Al-le schau-en Mamp-fi an.", "Mamp-fi sagt lei-se:", "„Wir müs-sen jetzt ge-hen.“"],
        en: ["“Who’s com-ing?”", "“A guest.”", "They all look at Mamp-fi.", "Mamp-fi whis-pers,", "“We have to go now.”"],
        ko: ["“누구 기다려?”", "“손님.”", "다들 맘피를 봐요.", "맘피가 살짝 말해요.", "“이제 가자.”"],
        ton: "frageton|zwinker|klong", bild: bild(9) },
      // 12
      { de: ["Ding, dong!", "„Wer ist da?“", "„Der Be-such!“", "Drau-ßen steht Mamp-fi.", "Er hat et-was mit."],
        en: ["Ding, dong!", "“Who is it?”", "“Your guest!”", "It’s Mamp-fi.", "He has a gift."],
        ko: ["딩동!", "“누구세요?”", "“손님이요!”", "맘피가 서 있어요.", "선물을 들고 왔어요."],
        ton: "glocke|fensterauf|papier", bild: bild(10) },
      // 13
      { de: ["„Für dich. Zum Ein-zug.“", "„Dein Toast vom Mer-kur?“", "Damp-fi dreht ihn um.", "„Du hast ja gar nicht", "hi-nein-ge-bis-sen!“"],
        en: ["“For your new home.”", "“Your toast from Mer-cu-ry?”", "Puff-y turns it o-ver.", "“You didn’t take", "a sin-gle bite!”"],
        ko: ["“집들이 선물이야.”", "“수성에서 만든 토스트?”", "모락이가 뒤집어 봐요.", "“한 입도 안 먹었네!”"],
        ton: "brotzeit|wackel|knack", bild: bild(11) },
      // 14
      { de: ["„Ich flieg mit!“", "„Du wohnst doch jetzt da!“", "Damp-fi lacht.", "„Ja! Und jetzt komm ich", "euch be-su-chen!“"],
        en: ["“I’m com-ing too!”", "“But you live here now!”", "Puff-y laughs.", "“Yes! Now I’m com-ing", "to vis-it you!”"],
        ko: ["“나도 갈래!”", "“여기가 네 집이잖아!”", "모락이가 웃어요.", "“응! 이젠 내가", "놀러 갈 차례야!”"],
        ton: "winken|rakete|kekschen", bild: bild(12) },
    ],
    raetsel: [
      { seite: 2, de: ["Wo ist es am Bo-den hei-ßer?", "auf der Ve-nus", "am Mer-kur", "auf der Er-de"], en: ["Which world is hot-test?", "Ve-nus", "Mer-cu-ry", "Earth"], ko: ["어디가 가장 뜨거워요?", "금성", "수성", "지구"] },
      { seite: 5, de: ["Was drückt das Haus platt?", "die Luft", "Mamp-fis Fuß", "der Bal-lon"], en: ["What makes the house flat?", "the air", "Mamp-fi’s foot", "the bal-loon"], ko: ["뭐가 집을 눌러요?", "공기", "맘피의 발", "풍선"] },
      { seite: 6, de: ["Wo drückt die Luft we-ni-ger?", "hoch o-ben", "am Bo-den", "ü-ber-all gleich"], en: ["Where does the air push less?", "high up", "on the ground", "it’s the same"], ko: ["어디서 공기가 덜 눌러요?", "높은 곳", "땅", "어디나 같아요"] },
    ],
    malen: { de: "Mal dein Haus in den Wol-ken!", en: "Draw your house in the clouds!", ko: "구름 속 집을 그려 봐요!" }
  });
})(FIGUREN);
