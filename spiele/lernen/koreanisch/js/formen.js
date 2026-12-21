// formen.js — Silben zerlegen und zusammensetzen, Verben und Eigenschaftswörter beugen. Kein Modul; globale Objekte HG (Hangul) und FO (Formen).
// Verwendet vom Formentrainer (js/spiele.js), vom Formen-Baukasten auf den Grammatikseiten und beim Silbenlegen.
//
// Gebeugt wird aus zwei Angaben, die in den Lektionen stehen: Grundform (듣다) und höfliche Gegenwart (들어요). Aus dem Vergleich der beiden
// ergibt sich, ob und wie der Stamm unregelmäßig ist. Das Ergebnis ist geteilt in kern (was man bilden muss) und rest (fester Teil dahinter).
var HG = {
  L: "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ".split(""), V: "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".split(""),
  T: ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"],
  ist: function (z) { return z >= "가" && z <= "힣"; },
  // Silbe → [Anlaut, Vokal, Auslaut] und zurück
  auf: function (z) { var n = z.charCodeAt(0) - 0xac00; return [this.L[Math.floor(n / 588)], this.V[Math.floor(n % 588 / 28)], this.T[n % 28]]; },
  zu: function (l, v, t) { return String.fromCharCode(0xac00 + (this.L.indexOf(l) * 21 + this.V.indexOf(v)) * 28 + this.T.indexOf(t || "")); },
  batchim: function (wort) { var z = wort.slice(-1); return this.ist(z) ? this.auf(z)[2] : ""; },
  mitBatchim: function (wort, t) { var a = this.auf(wort.slice(-1)); return wort.slice(0, -1) + this.zu(a[0], a[1], t); },
  // Silben, die einer Silbe zum Verwechseln ähnlich sind: ein Baustein geändert (ㅓ statt ㅗ, ㄱ statt ㅋ, mit oder ohne Auslaut)
  NAH_V: { "ㅏ": "ㅓㅑ", "ㅓ": "ㅏㅗ", "ㅗ": "ㅜㅓ", "ㅜ": "ㅗㅡ", "ㅡ": "ㅜㅓ", "ㅣ": "ㅡㅢ", "ㅐ": "ㅔㅏ", "ㅔ": "ㅐㅓ", "ㅕ": "ㅑㅓ", "ㅑ": "ㅕㅏ", "ㅛ": "ㅠㅗ", "ㅠ": "ㅛㅜ", "ㅘ": "ㅝㅏ", "ㅝ": "ㅘㅓ", "ㅚ": "ㅟㅗ", "ㅟ": "ㅚㅜ", "ㅢ": "ㅣㅡ", "ㅖ": "ㅔㅕ", "ㅒ": "ㅐㅖ", "ㅙ": "ㅞㅐ", "ㅞ": "ㅙㅔ" },
  NAH_L: { "ㄱ": "ㅋㄲ", "ㄲ": "ㄱㅋ", "ㄴ": "ㄹㄷ", "ㄷ": "ㅌㄸ", "ㄸ": "ㄷㅌ", "ㄹ": "ㄴㄷ", "ㅁ": "ㅂㄴ", "ㅂ": "ㅍㅃ", "ㅃ": "ㅂㅍ", "ㅅ": "ㅆㅈ", "ㅆ": "ㅅㅉ", "ㅇ": "ㅎㅁ", "ㅈ": "ㅊㅉ", "ㅉ": "ㅈㅊ", "ㅊ": "ㅈㅅ", "ㅋ": "ㄱㅌ", "ㅌ": "ㄷㅋ", "ㅍ": "ㅂㅎ", "ㅎ": "ㅇㅍ" },
  NAH_T: { "": "ㄴㄹ", "ㄱ": "ㅂㅇ", "ㄴ": "ㅇㅁ", "ㄹ": "ㄴ", "ㅁ": "ㄴㅇ", "ㅂ": "ㄱㅁ", "ㅅ": "ㄷㅆ", "ㅆ": "ㅅㄴ", "ㅇ": "ㄴㅁ", "ㄷ": "ㅅㄹ", "ㅎ": "ㅅ" },
  aehnlich: function (z) {
    if (!this.ist(z)) return [];
    var a = this.auf(z), self = this, aus = [];
    (this.NAH_V[a[1]] || "").split("").forEach(function (v) { if (v) aus.push(self.zu(a[0], v, a[2])); });
    (this.NAH_L[a[0]] || "").split("").forEach(function (l) { if (l) aus.push(self.zu(l, a[1], a[2])); });
    (this.NAH_T[a[2]] || "").split("").forEach(function (t) { if (t) aus.push(self.zu(a[0], a[1], t)); });
    return aus;
  }
};

var FO = {
  // Wörter mit dieser Grundform sind Eigenschaftswörter; alle anderen mit höflicher Form sind Verben. 있다 und 없다 zählen in den meisten Formen als Verb.
  EIGEN: ("맛있다 맵다 배고프다 비싸다 싸다 좋다 나쁘다 크다 작다 많다 적다 덥다 춥다 뜨겁다 차갑다 바쁘다 피곤하다 아프다 예쁘다 재미있다 재미없다 어렵다 쉽다 행복하다 졸리다 필요하다 멀다 가깝다 빠르다 느리다 따뜻하다 시원하다 달다 짜다 배부르다 " +
    "건강하다 무섭다 기쁘다 슬프다 힘들다 심심하다 외롭다 편하다 불편하다 가능하다 심하다 어지럽다 조용하다 시끄럽다 깨끗하다 더럽다 길다 짧다 무겁다 가볍다 급하다 유명하다 친절하다 복잡하다 한가하다 신선하다 싱겁다 느끼하다 맑다 흐리다 어리다 간단하다 " +
    "위험하다 안전하다 당연하다 착하다 똑똑하다 활발하다 젊다 귀엽다 멋있다 확실하다 이상하다 비슷하다 다르다 같다 궁금하다 답답하다 아쉽다 속상하다 대단하다 넓다 좁다 높다 낮다 부족하다 가렵다 중요하다 편리하다 저렴하다 다양하다 충분하다 창피하다 그립다 " +
    "익숙하다 낯설다 어색하다 신기하다 심각하다 꼼꼼하다 성실하다 해롭다 게으르다 부지런하다").split(" "),
  // nicht zum Üben geeignet: feste Wendungen, ehrende Verben (eigene Formen), Wörter, deren Formen aus der Reihe fallen
  AUS: "계시다 드시다 주무시다 말씀하다 잘생기다 그렇다 있다 없다 되다 늙다 낫다".split(" "),
  // Verben für etwas, das einem geschieht: Wunsch, Bitte, Erlaubnis … ergeben damit keinen Sinn
  OHNE_WILLEN: ("모르다 붓다 걸리다 막히다 끝나다 생기다 그치다 오르다 늘다 줄다 변하다 어울리다 맞다 틀리다 놀라다 화나다 신나다 넘어지다 다치다 젖다 불다 기억나다 닮다 토하다 열리다 닫히다 켜지다 꺼지다 혼나다 발생하다 증가하다 감소하다 줄어들다 늘어나다 " +
    "미끄러지다 부딪히다 떨어지다 깨지다 졸다 새다 당황하다 실망하다 착각하다 웃기다 잃어버리다 놓치다 깜빡하다 잊다 늦다 헤매다 알다 감동하다 부탁하다 웃다 울다").split(" "),
  WILLE: "wunsch bitte nicht koennen muessen duerfen absicht damit statt haette sollen".split(" "),
  istEigen: function (ko) { return this.EIGEN.indexOf(ko) >= 0; },

  // Stammformen: s Stamm, h höfliche Form ohne 요, e Stamm für Endungen mit 으 (먹으, 가, 더우, 들으), l Stamm auf ㄹ, art der Unregelmäßigkeit
  stamm: function (ko, hoeflich) {
    var s = ko.slice(0, -1), h = hoeflich.slice(0, -1), t = HG.batchim(s), v = { ko: ko, s: s, h: h, l: t === "ㄹ", eigen: this.istEigen(ko), hat: /[있없]$/.test(s), art: "" }, vorn = s.slice(0, -1), z = HG.auf(s.slice(-1));
    if (!t) { v.e = s; if (z[1] === "ㅡ") v.art = z[0] === "ㄹ" && h.indexOf(s) < 0 && /ㄹ/.test(HG.batchim(h.slice(0, -1))) ? "르" : "ㅡ"; }
    else if (t === "ㄹ") v.e = s;
    else {
      var gleich = h.indexOf(s) === 0;                       // 먹 → 먹어, 입 → 입어: der Stamm bleibt sichtbar
      if (t === "ㅂ" && !gleich) { v.e = vorn + HG.zu(z[0], z[1]) + "우"; v.art = "ㅂ"; }
      else if (t === "ㄷ" && !gleich) { v.e = vorn + HG.zu(z[0], z[1], "ㄹ") + "으"; v.art = "ㄷ"; }
      else if (t === "ㅅ" && !gleich) { v.e = vorn + HG.zu(z[0], z[1]) + "으"; v.art = "ㅅ"; }
      else v.e = s + "으";
    }
    v.ohneL = v.l ? vorn + HG.zu(z[0], z[1]) : v.e;            // ㄹ fällt vor ㄴ, ㅂ, ㅅ weg
    return v;
  },
  // Bausteine der Endungen
  B: {
    s: function (v, e) { return v.s + e; },                                                                 // direkt am Stamm: 먹고
    h: function (v, e) { return v.h + e; },                                                                 // an der höflichen Form: 먹어서
    ss: function (v) { return HG.batchim(v.h) ? v.h : HG.mitBatchim(v.h, "ㅆ"); },                             // 먹었, 갔
    eu: function (v, e) { return (v.l ? v.s : v.e) + e; },                                                  // 먹으면, 가면, 살면
    euOhne: function (v, e) { return v.ohneL + e; },                                                        // 먹으세요, 사세요
    l: function (v) { return v.l ? v.s : HG.mitBatchim(v.e, "ㄹ"); },                                         // 먹을, 갈, 살
    n: function (v) { return HG.mitBatchim(v.ohneL, "ㄴ"); },                                                 // 먹은, 간, 산
    neun: function (v) { return (v.l ? v.ohneL : v.s) + "는"; },                                             // 먹는, 가는, 사는
    vor: function (v) { return v.eigen && !v.hat ? FO.B.n(v) : FO.B.neun(v); },                             // Beschreibung jetzt: 먹는 / 큰
    nda: function (v) { return v.eigen ? v.s : v.l || !HG.batchim(v.s) ? HG.mitBatchim(v.l ? v.ohneL : v.s, "ㄴ") : v.s + "는"; }   // 간(다), 먹는(다), 좋(다)
  },
  // Formen: [Schlüssel, Stufe, Name, Endung, deutsch, für: v Verben / a Eigenschaftswörter / va beide, Bildung → [kern, rest]]
  FORMEN: [
    ["geg", "A1", "Höfliche Gegenwart", "-아요 / -어요", "ich mache, es ist", "va", function (v, B) { return [B.h(v, "요"), ""]; }],
    ["verg", "A1", "Vergangenheit", "-았어요 / -었어요", "ich habe gemacht, es war", "va", function (v, B) { return [B.ss(v) + "어요", ""]; }],
    ["zuk", "A1", "Zukunft, Plan", "-(으)ㄹ 거예요", "ich werde machen", "va", function (v, B) { return [B.l(v), " 거예요"]; }],
    ["wunsch", "A1", "Wunsch", "-고 싶어요", "ich möchte machen", "v", function (v, B) { return [B.s(v, "고"), " 싶어요"]; }],
    ["bitte", "A1", "Aufforderung", "-(으)세요", "machen Sie bitte", "v", function (v, B) { return [B.euOhne(v, "세요"), ""]; }],
    ["nicht", "A1", "Bitte nicht", "-지 마세요", "machen Sie bitte nicht", "v", function (v, B) { return [B.s(v, "지"), " 마세요"]; }],
    ["koennen", "A1", "Können", "-(으)ㄹ 수 있어요", "ich kann machen", "v", function (v, B) { return [B.l(v), " 수 있어요"]; }],
    ["muessen", "A1", "Müssen", "-아야 / -어야 해요", "ich muss machen", "v", function (v, B) { return [B.h(v, "야"), " 해요"]; }],
    ["duerfen", "A1", "Dürfen", "-아도 / -어도 돼요", "ich darf machen", "v", function (v, B) { return [B.h(v, "도"), " 돼요"]; }],
    ["weil", "A2", "Weil, und dann", "-아서 / -어서", "weil ich mache", "va", function (v, B) { return [B.h(v, "서"), ""]; }],
    ["wenn", "A2", "Wenn, falls", "-(으)면", "wenn ich mache", "va", function (v, B) { return [B.eu(v, "면"), ""]; }],
    ["aber", "A2", "Aber", "-지만", "ich mache, aber", "va", function (v, B) { return [B.s(v, "지만"), ""]; }],
    ["grund", "A2", "Weil (vor Bitte)", "-(으)니까", "da ich mache", "va", function (v, B) { return [B.euOhne(v, "니까"), ""]; }],
    ["absicht", "A2", "Vorhaben", "-(으)려고 해요", "ich habe vor zu machen", "v", function (v, B) { return [B.eu(v, "려고"), " 해요"]; }],
    ["dabei", "A2", "Während, dabei", "-(으)면서", "während ich mache", "v", function (v, B) { return [B.eu(v, "면서"), ""]; }],
    ["bevor", "A2", "Bevor", "-기 전에", "bevor ich mache", "v", function (v, B) { return [B.s(v, "기"), " 전에"]; }],
    ["nachdem", "A2", "Nachdem", "-(으)ㄴ 후에", "nachdem ich gemacht habe", "v", function (v, B) { return [B.n(v), " 후에"]; }],
    ["vor", "A2", "Vor dem Nomen, jetzt", "-는 / -(으)ㄴ", "ein …, der macht; ein großes …", "va", function (v, B) { return [B.vor(v), " 것"]; }],
    ["foerm", "A2", "Förmlich", "-습니다 / -ㅂ니다", "ich mache (förmlich)", "va", function (v, B) { return [HG.batchim(v.s) && !v.l ? v.s + "습니다" : HG.mitBatchim(v.l ? v.ohneL : v.s, "ㅂ") + "니다", ""]; }],
    ["werden", "A2", "Werden", "-아져요 / -어져요", "es wird größer, wärmer …", "a", function (v, B) { return [B.h(v, "져요"), ""]; }],
    ["schrift", "B1", "Schriftform", "-ㄴ다 / -는다 / -다", "er macht (Zeitung)", "va", function (v, B) { return [B.nda(v) + "다", ""]; }],
    ["dass", "B1", "Ich finde, dass", "-다고 생각해요", "ich finde, dass …", "va", function (v, B) { return [B.nda(v) + "다고", " 생각해요"]; }],
    ["sobald", "B1", "Sobald", "-자마자", "sobald ich mache", "v", function (v, B) { return [B.s(v, "자마자"), ""]; }],
    ["damit", "B1", "Damit, so dass", "-도록", "damit ich mache", "v", function (v, B) { return [B.s(v, "도록"), ""]; }],
    ["jedesto", "B1", "Je … desto", "-(으)ㄹ수록", "je mehr ich mache", "va", function (v, B) { return [B.l(v) + "수록", ""]; }],
    ["beinahe", "B1", "Beinahe", "-(으)ㄹ 뻔했어요", "ich hätte fast gemacht", "v", function (v, B) { return [B.l(v), " 뻔했어요"]; }],
    ["statt", "B1", "Statt", "-는 대신에", "statt zu machen", "v", function (v, B) { return [B.neun(v), " 대신에"]; }],
    ["dachte", "B1", "Ich dachte, dass", "-는 / -(으)ㄴ 줄 알았어요", "ich dachte, dass …", "va", function (v, B) { return [B.vor(v), " 줄 알았어요"]; }],
    ["haette", "B1", "Hätte ich doch", "-(으)ㄹ걸 그랬어요", "hätte ich doch gemacht", "v", function (v, B) { return [B.l(v) + "걸", " 그랬어요"]; }],
    ["sollen", "B1", "Hätte sollen", "-았어야 / -었어야 했어요", "ich hätte machen sollen", "v", function (v, B) { return [B.ss(v) + "어야", " 했어요"]; }],
    ["notiz", "B1", "Stichwortstil", "-(으)ㅁ", "Notiz: macht, ist", "va", function (v, B) { return [v.l ? HG.mitBatchim(v.s, "ㄻ") : HG.mitBatchim(v.e, "ㅁ"), ""]; }]
  ],
  // welche Form zu welcher Grammatikseite gehört (für den Formen-Baukasten auf der Seite)
  SEITEN: { "g-gegenwart": "geg", "a1-03n2": "geg", "a1-09n1": "verg", "a1-10n2": "geg", "a1-10n3": "geg", "a1-24n3": "verg", "a1-19n1": "zuk", "a1-12n1": "wunsch", "a1-11n1": "bitte", "a1-11n3": "nicht", "a1-12n2": "koennen", "a1-20n1": "muessen", "a1-13n1": "duerfen",
    "a2-01n1": "weil", "a2-01n4": "weil", "a2-03n1": "wenn", "a2-02n1": "aber", "a2-01n2": "grund", "a2-05n1": "absicht", "a2-04n4": "dabei", "a2-04n1": "bevor", "a2-04n2": "nachdem", "a2-08n1": "vor", "a1-22n3": "vor", "g-vornomen": "vor", "a2-13n1": "foerm", "a2-10n3": "werden",
    "b1-05n1": "schrift", "g-schrift": "schrift", "b1-01n1": "dass", "b1-03n4": "sobald", "b1-07n1": "damit", "b1-06n4": "jedesto", "b1-03n2": "beinahe", "b1-11n2": "statt", "b1-04n3": "dachte", "b1-12n1": "haette", "b1-12n2": "sollen", "b1-08n4": "notiz" },
  form: function (id) { for (var i = 0; i < this.FORMEN.length; i++) if (this.FORMEN[i][0] === id) { var f = this.FORMEN[i]; return { id: f[0], stufe: f[1], name: f[2], endung: f[3], de: f[4], fuer: f[5], bilde: f[6] }; } return null; },
  // d: Wort mit ko und form; liefert { kern, rest, ganz, art, v }
  beuge: function (d, formId) {
    var f = this.form(formId), v = this.stamm(d.ko, d.form), r = f.bilde(v, this.B);
    return { kern: r[0], rest: r[1], ganz: r[0] + r[1], art: v.art || (v.l ? "ㄹ" : ""), v: v, f: f };
  },
  // passt das Wort zu dieser Form?
  passt: function (d, f) {
    if (!d.form || / /.test(d.ko) || this.AUS.indexOf(d.ko) >= 0) return false;
    if (this.WILLE.indexOf(f.id) >= 0 && this.OHNE_WILLEN.indexOf(d.ko) >= 0) return false;
    var e = this.istEigen(d.ko); return f.fuer === "va" || (f.fuer === "a" ? e : !e);
  },
  // falsche Silben zum Legen: was herauskäme, wenn man den Stamm regelmäßig behandelt, die falsche Vokalreihe nimmt oder 으 falsch setzt
  falscheSilben: function (r) {
    var v = r.v, da = {}, aus = [];
    var nimm = function (t) { t.split("").forEach(function (z) { if (HG.ist(z) && r.kern.indexOf(z) < 0 && !da[z]) { da[z] = 1; aus.push(z); } }); };
    if (v.art) nimm(v.s.slice(-1));
    nimm(r.kern.indexOf("으") >= 0 ? "" : /[으을은]/.test(r.f.endung) ? "으" : "");
    nimm(/어/.test(r.kern) ? "아" : /아/.test(r.kern) ? "어" : "");
    nimm(/었/.test(r.kern) ? "았" : /았/.test(r.kern) ? "었" : "");
    nimm(/을/.test(r.kern) ? "를" : ""); nimm(/은/.test(r.kern) ? "는" : ""); nimm(/는/.test(r.kern) ? "은" : "");
    var ende = v.h.slice(-1); if (HG.ist(ende)) nimm(ende);
    HG.aehnlich(r.kern.slice(0, v.s.length).slice(-1) || r.kern.slice(-1)).forEach(nimm);
    return aus;
  }
};
