// zahlen.js — Zahlentrainer: Preise, Uhrzeiten, Datum, Stück, Dauer, große Zahlen … Die koreanischen Texte werden aus den Ziffern gebildet.
//
// KO.zahlengruppe({ id, stufe, titel, kurz, tipp: Merksatz, eintippen: true, wenn man den Wert auch mit Ziffern eingeben kann, e: [[Koreanisch, Anzeige, Ziffern]] })
// Kennung eines Eintrags = "z-" + Gruppe + "z" + Platz (z-geld1z4); daran hängt die Tondatei. Neue Werte nur am Ende der Listen anhängen.
(function () {
  var EINER = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"], KO_E = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"], KO_Z = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
  var VOR = { "하나": "한", "둘": "두", "셋": "세", "넷": "네" };
  // Reihe aus dem Chinesischen (Geld, Datum, Minuten …), in Zehntausendern gebündelt: 12500 → 만 이천오백
  var vier = function (n) {
    var t = "";
    [[1000, "천"], [100, "백"], [10, "십"]].forEach(function (s) { var z = Math.floor(n / s[0]) % 10; if (z) t += (z > 1 ? EINER[z] : "") + s[1]; });
    return t + EINER[n % 10];
  };
  var sino = function (n) {
    if (n === 0) return "영";
    var eok = Math.floor(n / 1e8), man = Math.floor(n / 1e4) % 1e4, rest = n % 1e4, teile = [];
    if (eok) teile.push(vier(eok) + "억");
    if (man) teile.push(man === 1 && !eok ? "만" : vier(man) + "만");
    if (rest) teile.push(vier(rest));
    return teile.join(" ");
  };
  // koreanische Reihe bis 99; vor = Form vor einem Zählwort (한, 두, 세, 네, 스무)
  var kor = function (n, vor) {
    if (vor && n === 20) return "스무";
    var e = KO_E[n % 10];
    return KO_Z[Math.floor(n / 10)] + (vor && VOR[e] ? VOR[e] : e);
  };
  var punkt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  KO.zahlwort = { sino: sino, kor: kor, punkt: punkt };

  var geld = function (n) { return [sino(n) + " 원", punkt(n) + " ₩", String(n)]; };
  var zeit = function (t) {
    var h = Math.floor(t / 100), m = t % 100;
    return [kor(h, true) + " 시" + (m === 30 ? " 반" : m ? " " + sino(m) + " 분" : ""), h + ":" + ("0" + m).slice(-2) + " Uhr", ""];
  };
  var MON = ["", "일월", "이월", "삼월", "사월", "오월", "유월", "칠월", "팔월", "구월", "시월", "십일월", "십이월"], MONDE = ["", "Jänner", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  var datum = function (d) { var m = Math.floor(d / 100), t = d % 100; return [MON[m] + " " + sino(t) + " 일", t + ". " + MONDE[m], ""]; };
  var stueck = function (ding, n, wort, de) { return [(ding ? ding + " " : "") + kor(n, true) + " " + wort, n + " " + de, ""]; };

  KO.zahlengruppe({ id: "geld1", stufe: "A1", titel: "Preise bis 50.000 Won", kurz: "만 이천오백 원 = 12.500 ₩", eintippen: true,
    tipp: "Koreanisch bündelt in Zehntausendern: 만. Lies 12.500 als „ein 만, 2.500“. Die Eins vor 만, 천, 백 und 십 fällt weg.",
    e: [500, 900, 1000, 1500, 2000, 2500, 3500, 4000, 4500, 5500, 6800, 7000, 8900, 9900, 10000, 11000, 12500, 13000, 15000, 16500, 18000, 19900, 20000, 23000, 25000, 28500, 32000, 37000, 45000, 50000].map(geld) });
  KO.zahlengruppe({ id: "zeit", stufe: "A1", titel: "Uhrzeit", kurz: "세 시 반 = 3:30 Uhr",
    tipp: "Stunden mit 한, 두, 세 … (abzählen), Minuten mit 일, 이, 삼 … (ablesen). Halb heißt 반 und steht nach der vollen Stunde.",
    e: [100, 130, 200, 210, 300, 330, 345, 400, 420, 500, 505, 530, 600, 615, 700, 730, 750, 800, 825, 900, 930, 940, 1000, 1010, 1030, 1100, 1120, 1130, 1200, 1230].map(zeit) });
  KO.zahlengruppe({ id: "datum", stufe: "A1", titel: "Datum", kurz: "십이월 이십오 일 = 25. Dezember",
    tipp: "Zuerst der Monat, dann der Tag. Zwei Monate klingen anders als die Zahl: Juni heißt 유월, Oktober 시월.",
    e: [101, 214, 301, 315, 402, 420, 505, 508, 606, 621, 707, 718, 815, 826, 902, 919, 1003, 1009, 1026, 1101, 1111, 1206, 1225, 1231].map(datum) });
  KO.zahlengruppe({ id: "stueck", stufe: "A1", titel: "Stück, Personen, Alter", kurz: "사과 세 개 = 3 Äpfel",
    tipp: "Abzählen mit 하나, 둘, 셋. Vor dem Zählwort kürzen sich 한, 두, 세, 네 und 스무.",
    e: [["사과", 3, "개", "Äpfel"], ["커피", 2, "잔", "Tassen Kaffee"], ["맥주", 4, "병", "Flaschen Bier"], ["물", 1, "잔", "Glas Wasser"], ["아이", 2, "명", "Kinder"], ["친구", 5, "명", "Freunde"], ["", 6, "명", "Personen"], ["", 10, "명", "Personen"],
      ["책", 7, "권", "Bücher"], ["표", 3, "장", "Karten"], ["사진", 8, "장", "Fotos"], ["고양이", 2, "마리", "Katzen"], ["", 5, "살", "Jahre alt"], ["", 7, "살", "Jahre alt"], ["", 20, "살", "Jahre alt"], ["", 34, "살", "Jahre alt"], ["", 40, "살", "Jahre alt"], ["", 62, "살", "Jahre alt"],
      ["빵", 9, "개", "Stück Brot"], ["의자", 4, "개", "Stühle"], ["차", 1, "대", "Auto"], ["신발", 2, "켤레", "Paar Schuhe"]].map(function (x) { return stueck(x[0], x[1], x[2], x[3]); }) });
  KO.zahlengruppe({ id: "geld2", stufe: "A2", titel: "Preise bis zwei Millionen", kurz: "이십오만 원 = 250.000 ₩", eintippen: true,
    tipp: "Trenne nach vier Stellen: 25|0000 = 이십오 + 만. Eine Million ist 백만, also hundert mal zehntausend.",
    e: [55000, 64000, 78000, 89000, 99000, 100000, 120000, 135000, 150000, 180000, 210000, 250000, 320000, 390000, 450000, 580000, 640000, 790000, 880000, 990000, 1000000, 1200000, 1550000, 2000000].map(geld) });
  KO.zahlengruppe({ id: "dauer", stufe: "A2", titel: "Dauer: Minuten bis Jahre", kurz: "두 시간 = 2 Stunden, 삼 개월 = 3 Monate",
    tipp: "Stunden und 달 mit der koreanischen Reihe (두 시간, 두 달). Minuten, Wochen, Jahre und 개월 mit 일, 이, 삼. Für die ersten Tage gibt es eigene Wörter: 하루, 이틀, 사흘.",
    e: [["오 분", "5 Minuten"], ["사십오 분", "45 Minuten"], ["한 시간", "1 Stunde"], ["두 시간", "2 Stunden"], ["세 시간 반", "3½ Stunden"], ["여덟 시간", "8 Stunden"], ["열두 시간", "12 Stunden"], ["하루", "1 Tag"], ["이틀", "2 Tage"], ["사흘", "3 Tage"], ["십 일", "10 Tage"], ["일주일", "1 Woche"],
      ["이 주일", "2 Wochen"], ["삼 주일", "3 Wochen"], ["한 달", "1 Monat"], ["두 달", "2 Monate"], ["세 달", "3 Monate"], ["육 개월", "6 Monate"], ["구 개월", "9 Monate"], ["일 년", "1 Jahr"], ["오 년", "5 Jahre"], ["십 년", "10 Jahre"]].map(function (x) { return [x[0], x[1], ""]; }) });
  KO.zahlengruppe({ id: "nummer", stufe: "A2", titel: "Linie, Ausgang, Etage, Zimmer", kurz: "이 호선 삼 번 출구 = Linie 2, Ausgang 3",
    tipp: "Nummern liest man ab: 일, 이, 삼. Das Erdgeschoss zählt als 일 층, Etage 4 ist also unser 3. Stock.",
    e: [["이 호선", "Linie 2"], ["오 호선", "Linie 5"], ["구 호선", "Linie 9"], ["삼 번 출구", "Ausgang 3"], ["팔 번 출구", "Ausgang 8"], ["십일 번 출구", "Ausgang 11"], ["칠 번 버스", "Bus 7"], ["백사십 번 버스", "Bus 140"], ["이백칠십삼 번 버스", "Bus 273"],
      ["지하 일 층", "1. Untergeschoss"], ["사 층", "Etage 4"], ["십이 층", "Etage 12"], ["이십오 층", "Etage 25"], ["삼백이 호", "Zimmer 302"], ["칠백삼 호", "Zimmer 703"], ["천백십오 호", "Zimmer 1115"], ["육 번 창구", "Schalter 6"], ["십사 번 탑승구", "Flugsteig 14"]].map(function (x) { return [x[0], x[1], ""]; }) });
  KO.zahlengruppe({ id: "wetter", stufe: "A2", titel: "Temperatur", kurz: "영하 오 도 = minus 5 Grad",
    tipp: "도 heißt Grad. Unter null steht 영하 davor.",
    e: [["영 도", "0 °C"], ["삼 도", "3 °C"], ["십 도", "10 °C"], ["십칠 도", "17 °C"], ["이십이 도", "22 °C"], ["이십팔 도", "28 °C"], ["삼십사 도", "34 °C"], ["영하 일 도", "−1 °C"], ["영하 오 도", "−5 °C"], ["영하 십이 도", "−12 °C"], ["삼십육 점 오 도", "36,5 °C"], ["삼십팔 도", "38 °C"]].map(function (x) { return [x[0], x[1], ""]; }) });
  KO.zahlengruppe({ id: "jahr", stufe: "B1", titel: "Jahreszahlen", kurz: "천구백팔십팔 년 = 1988",
    tipp: "Jahre liest man als ganze Zahl: 이천이십육 년. Kein „neunzehnhundert“, sondern 천구백.",
    e: [1392, 1443, 1897, 1919, 1945, 1950, 1953, 1964, 1979, 1987, 1988, 1995, 1999, 2000, 2002, 2010, 2018, 2024, 2026, 2030].map(function (j) { return [sino(j) + " 년", String(j), ""]; }) });
  KO.zahlengruppe({ id: "gross", stufe: "B1", titel: "Große Beträge: 억", kurz: "삼억 오천만 원 = 350.000.000 ₩",
    tipp: "억 ist hundert Millionen, also zehntausend mal 만. Trenne nach vier Stellen: 3|5000|0000 = 삼억 오천만.",
    e: [3000000, 5500000, 10000000, 12000000, 25000000, 48000000, 80000000, 100000000, 120000000, 250000000, 350000000, 480000000, 700000000, 1000000000, 1500000000, 10000000000].map(function (n) { return [n === 1e7 ? "천만 원" : sino(n) + " 원", punkt(n) + " ₩", ""]; }) });
  KO.zahlengruppe({ id: "anteil", stufe: "B1", titel: "Prozent, Brüche, Mengen", kurz: "이십오 퍼센트 = 25 %, 삼분의 일 = ein Drittel",
    tipp: "Beim Bruch kommt der Nenner zuerst: 삼분의 일 heißt wörtlich „von drei Teilen einer“. Das Komma spricht man 점.",
    e: [["십 퍼센트", "10 %"], ["이십오 퍼센트", "25 %"], ["오십 퍼센트", "50 %"], ["팔십칠 퍼센트", "87 %"], ["백 퍼센트", "100 %"], ["삼 점 오 퍼센트", "3,5 %"], ["영 점 칠 퍼센트", "0,7 %"], ["절반", "die Hälfte"], ["삼분의 일", "ein Drittel"], ["삼분의 이", "zwei Drittel"],
      ["사분의 일", "ein Viertel"], ["사분의 삼", "drei Viertel"], ["두 배", "das Doppelte"], ["세 배", "das Dreifache"], ["천만 명", "10 Millionen Menschen"], ["오천만 명", "50 Millionen Menschen"], ["첫 번째", "der erste"], ["두 번째", "der zweite"], ["세 번째", "der dritte"]].map(function (x) { return [x[0], x[1], ""]; }) });
})();
