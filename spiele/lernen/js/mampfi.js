// mampfi.js — Mampfi, das Monster der Kinderecke: eigene Zeichnung (SVG), Gesichter und Bewegungen, Sprechblase, Quatsch-Sprueche.
// Zustaende (Klasse am Rahmen, CSS in index.html): offen (Mund auf, wartet aufs Essen), kaut, freut, tanzt, verwirrt, ruelpst, lacht, zwinkert,
// verliebt (Herzaugen), begeistert (Sternaugen), staunt, erschrickt, frech (Zunge raus), schielt, gaehnt, schlaeft, niest, denkt.
// huepft (ueber die Zahlensteine im Zaehlspiel).
// Dazu: Die Augen schauen dorthin, wo getippt wird. Wird eine Weile nicht getippt, gaehnt Mampfi und schlaeft dann ein; Antippen weckt ihn.
// Geschenke: Fuer Sterne bekommt Mampfi Sachen zum Anziehen und neue Farben (Liste SACHEN). Das erste Geschenk gibt es sofort, danach
// eines je JE_GESCHENK Sterne. Gezaehlt wird ab dem ersten Start mit dieser Fassung (basis), damit alle Geschenke noch zu holen sind.
// Was er traegt, steht in lernen_mampfi und gilt fuer jeden Mampfi auf der Seite. Kein Modul; globales Objekt MAMPFI.

var MAMPFI = {
  svg: function (blick) {
    var herz = function (x, y) {
      return "M" + x + " " + (y + 14) + " C" + (x - 18) + " " + (y + 2) + " " + (x - 20) + " " + (y - 11) + " " + (x - 11) + " " + (y - 15) +
        " C" + (x - 6) + " " + (y - 17) + " " + (x - 1) + " " + (y - 13) + " " + x + " " + (y - 8) +
        " C" + (x + 1) + " " + (y - 13) + " " + (x + 6) + " " + (y - 17) + " " + (x + 11) + " " + (y - 15) +
        " C" + (x + 20) + " " + (y - 11) + " " + (x + 18) + " " + (y + 2) + " " + x + " " + (y + 14) + " Z";
    };
    var stern = function (x, y) {
      var p = [];
      for (var i = 0; i < 10; i++) { var r = i % 2 ? 7.5 : 18, w = (i * 36 - 90) * Math.PI / 180; p.push((x + r * Math.cos(w)).toFixed(1) + " " + (y + r * Math.sin(w)).toFixed(1)); }
      return "M" + p.join(" L") + " Z";
    };
    var strich = ' fill="none" stroke="#2b2233" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
    var F = function (v, std) { return ' style="fill:var(--m-' + v + ',' + std + ')"'; };
    var platz = function (slot) { return '<g class="m-s" data-slot="' + slot + '"></g>'; };
    return '<svg viewBox="' + (blick || "0 0 200 212") + '" aria-hidden="true">' +
      '<ellipse cx="100" cy="203" rx="62" ry="8" fill="rgba(80,50,10,.13)"/>' +
      '<g class="m-koerper">' + platz("ruecken") +
        '<ellipse cx="70" cy="190" rx="22" ry="12"' + F("fuss", "#3aa884") + '/><ellipse cx="130" cy="190" rx="22" ry="12"' + F("fuss", "#3aa884") + '/>' +
        '<g class="m-arm m-arm-l"><ellipse cx="33" cy="128" rx="13" ry="25"' + F("arm", "#49bf98") + ' transform="rotate(28 33 128)"/></g>' +
        '<g class="m-arm m-arm-r"><ellipse cx="167" cy="128" rx="13" ry="25"' + F("arm", "#49bf98") + ' transform="rotate(-28 167 128)"/></g>' +
        '<path d="M66 54 L56 20 L86 45 Z"' + F("horn", "#ffb347") + '/><path d="M134 54 L144 20 L114 45 Z"' + F("horn", "#ffb347") + '/>' +
        '<path d="M100 38 C150 38 173 80 173 123 C173 170 140 194 100 194 C60 194 27 170 27 123 C27 80 50 38 100 38 Z"' + F("k", "#5ccfa8") + '/>' +
        '<circle cx="58" cy="78" r="6"' + F("fleck", "#4cbf98") + '/><circle cx="146" cy="88" r="8"' + F("fleck", "#4cbf98") + '/><circle cx="150" cy="150" r="5"' + F("fleck", "#4cbf98") + '/><circle cx="48" cy="152" r="7"' + F("fleck", "#4cbf98") + '/>' +
        '<ellipse cx="100" cy="155" rx="42" ry="31"' + F("bauch", "#cbf6e6") + '/>' +
        // Augen: je Auge eine Gruppe, Pupillen einzeln (fuer Blick, Schielen, Zwinkern)
        '<g class="m-augen">' +
          '<g class="m-auge m-auge-l"><circle cx="78" cy="92" r="19" fill="#fff"/><g class="m-pup m-pup-l"><circle cx="80" cy="95" r="8.5" fill="#2b2233"/><circle cx="83" cy="91" r="3" fill="#fff"/></g></g>' +
          '<g class="m-auge m-auge-r"><circle cx="122" cy="92" r="19" fill="#fff"/><g class="m-pup m-pup-r"><circle cx="124" cy="95" r="8.5" fill="#2b2233"/><circle cx="127" cy="91" r="3" fill="#fff"/></g></g>' +
        '</g>' +
        '<g class="m-lider"><path d="M57 93 A21 21 0 0 1 99 93 Z"' + F("k", "#5ccfa8") + '/><path d="M101 93 A21 21 0 0 1 143 93 Z"' + F("k", "#5ccfa8") + '/>' +
          '<path d="M59 93 L97 93 M103 93 L141 93" fill="none" stroke="#2b2233" stroke-width="4.5" stroke-linecap="round"/></g>' +
        '<path class="m-froh-l" d="M62 98 Q78 78 94 98"' + strich + '/>' +
        '<path class="m-froh-r" d="M106 98 Q122 78 138 98"' + strich + '/>' +
        '<path class="m-zu" d="M62 91 Q78 104 94 91 M106 91 Q122 104 138 91"' + strich + '/>' +
        '<path class="m-kneif" d="M67 82 L90 93 L67 104 M133 82 L110 93 L133 104"' + strich + '/>' +
        '<g class="m-herzen"><path class="m-herz" d="' + herz(78, 92) + '" fill="#ff4f7b" stroke="#c9244f" stroke-width="2"/><path class="m-herz" d="' + herz(122, 92) + '" fill="#ff4f7b" stroke="#c9244f" stroke-width="2"/></g>' +
        '<g class="m-sterne"><path class="m-stern" d="' + stern(78, 92) + '" fill="#ffcf3d" stroke="#e0a91f" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path class="m-stern" d="' + stern(122, 92) + '" fill="#ffcf3d" stroke="#e0a91f" stroke-width="2.5" stroke-linejoin="round"/></g>' +
        platz("gesicht") +
        '<g class="m-brauen"><path d="M60 68 L94 76" stroke="#2b2233" stroke-width="6" stroke-linecap="round"/><path d="M140 68 L108 74" stroke="#2b2233" stroke-width="6" stroke-linecap="round"/></g>' +
        '<path class="m-brauen-hoch" d="M60 64 Q78 52 95 61 M105 61 Q122 52 140 64" fill="none" stroke="#2b2233" stroke-width="5.5" stroke-linecap="round"/>' +
        '<g class="m-rot"><ellipse cx="57" cy="121" rx="10" ry="6" fill="#ff9bb5" opacity=".75"/><ellipse cx="143" cy="121" rx="10" ry="6" fill="#ff9bb5" opacity=".75"/></g>' +
        // Muender
        '<g class="m-zunge"><path d="M90 129 Q89 152 100 153 Q111 152 110 129 Z" fill="#ff7a9a" stroke="#2b2233" stroke-width="3"/><path d="M100 134 L100 145" stroke="#e0567a" stroke-width="2.5" stroke-linecap="round"/></g>' +
        '<path class="m-mund-zu" d="M76 122 Q100 143 124 122" fill="none" stroke="#2b2233" stroke-width="6" stroke-linecap="round"/>' +
        '<g class="m-mund-auf"><path d="M68 117 Q100 110 132 117 Q130 156 100 158 Q70 156 68 117 Z" fill="#7a1f3d"/>' +
          '<ellipse cx="100" cy="147" rx="17" ry="8" fill="#ff7a9a"/><rect x="83" y="115" width="11" height="10" rx="2" fill="#fff"/><rect x="106" y="115" width="11" height="10" rx="2" fill="#fff"/></g>' +
        '<path class="m-mund-schief" d="M80 136 Q92 126 104 132 T124 128" fill="none" stroke="#2b2233" stroke-width="6" stroke-linecap="round"/>' +
        '<g class="m-mund-o"><ellipse cx="100" cy="134" rx="10" ry="13" fill="#7a1f3d" stroke="#2b2233" stroke-width="2"/><ellipse cx="100" cy="141" rx="6" ry="4" fill="#ff7a9a"/></g>' +
        '<g class="m-mund-gaehn"><ellipse cx="100" cy="135" rx="17" ry="22" fill="#7a1f3d" stroke="#2b2233" stroke-width="2"/><ellipse cx="100" cy="148" rx="11" ry="7" fill="#ff7a9a"/></g>' +
        '<g class="m-backen"><circle cx="64" cy="128" r="14"' + F("backe", "#6fe0b9") + '/><circle cx="136" cy="128" r="14"' + F("backe", "#6fe0b9") + '/></g>' +
        platz("bart") + platz("bauch") + platz("kopf") +
        '<path class="m-tropfen" d="M156 52 Q165 68 156 74 Q147 68 156 52 Z" fill="#bfeeff" stroke="#3fa9d6" stroke-width="2.5"/>' +
      '</g>' +
      '<g class="m-zzz" fill="#3fa9d6" font-weight="900"><text x="148" y="46" font-size="20">z</text><text x="162" y="30" font-size="26">Z</text><text x="178" y="12" font-size="32">Z</text></g>' +
      '</svg>';
  },

  SPRUECHE: {
    de: {
      hallo: ["Hallo! Ich bin Mampfi!", "Hast du was zu essen für mich?", "Ich hab so einen Hunger!", "Spielen wir was?"],
      lecker: ["Mampf, mampf!", "Lecker!", "Hmmm, köstlich!", "Mehr davon!", "Njam njam!"],
      ruelps: ["Rülps! Oh, Entschuldigung!", "Hupps! Pardon!", "Bäärp! Hihi!"],
      jubel: ["Juhu!", "Hurra!", "Du bist super!", "Wahnsinn!", "Yippie!", "Toll gemacht!"],
      ups: ["Hä?", "Hmm, komisch.", "Ups!", "Hmmm …", "Nochmal!"],
      lacht: ["Hihi, das kitzelt!", "Hahaha!", "Nicht kitzeln! Hihi!"],
      frech: ["Bäääh!", "Ätsch!"],
      niest: ["Hatschi!", "Ha… Hatschi!"],
      zwinkert: ["Psst! Ich hab Hunger.", "Hallo, du!"],
      schielt: ["Huiii, mir ist schwindlig!", "Wo bin ich?"],
      verliebt: ["Ich hab dich gern!", "Du bist mein Lieblingsmensch!"],
      staunt: ["Oh! Hallo!", "Wow!"],
      tanzt: ["Tanz mit mir!", "Lalala!"],
      genug: ["Hör auf! Hihihi!", "Hilfe, das kitzelt so!"],
      gaehnt: ["Uaaah …", "Mir ist langweilig …"],
      wach: ["Huch! Ich bin wach!", "Was? Ich hab nicht geschlafen!"],
      stufe: ["Juhu! Jetzt wird's spannend!", "Stufe geschafft!"],
      zuviel: ["Uff, das war zu viel!", "Hilfe, mein Bauch!", "Puh, ich platze gleich!"],
      zuwenig: ["Ich hab noch Hunger!", "Da fehlt noch was!"],
      geschenk: ["Oh! Für mich?", "Ein Geschenk! Danke!", "Juhu, das zieh ich gleich an!"],
      knabber: ["Ups, die Buchstaben waren lecker!", "Hihi, ich hab genascht!", "Knusper, knusper!"],
      lesen: ["Was steht da?", "Ich kann das nicht lesen!", "Lies du mir vor!"],
      huepf: ["Hopp, hopp, hopp!", "Ich hüpfe!", "Hui!"]
    },
    en: {
      hallo: ["Hello! I'm Mampfi!", "Do you have some food for me?", "I'm so hungry!", "Shall we play?"],
      lecker: ["Yum yum!", "Delicious!", "Mmm, tasty!", "More, please!", "Nom nom!"],
      ruelps: ["Burp! Oops, excuse me!", "Whoops! Pardon me!", "Buuurp! Hee hee!"],
      jubel: ["Hooray!", "Yippee!", "You're super!", "Amazing!", "Woohoo!", "Well done!"],
      ups: ["Huh?", "Hmm, funny.", "Oops!", "Hmmm …", "Try again!"],
      lacht: ["Hee hee, that tickles!", "Ha ha ha!", "Don't tickle me! Hee hee!"],
      frech: ["Bleeeh!", "Nah nah!"],
      niest: ["Achoo!", "Ah… Achoo!"],
      zwinkert: ["Psst! I'm hungry.", "Hello, you!"],
      schielt: ["Whee, I'm dizzy!", "Where am I?"],
      verliebt: ["I like you!", "You're my favourite!"],
      staunt: ["Oh! Hello!", "Wow!"],
      tanzt: ["Dance with me!", "La la la!"],
      genug: ["Stop it! Hee hee hee!", "Help, that tickles so much!"],
      gaehnt: ["Yaaawn …", "I'm bored …"],
      wach: ["Whoa! I'm awake!", "What? I wasn't sleeping!"],
      stufe: ["Woohoo! Now it gets exciting!", "Level done!"],
      zuviel: ["Oof, that was too much!", "Help, my tummy!", "Phew, I'm about to pop!"],
      zuwenig: ["I'm still hungry!", "Something is missing!"],
      geschenk: ["Oh! For me?", "A present! Thank you!", "Yay, I'll put it on right away!"],
      knabber: ["Oops, the letters were yummy!", "Hee hee, I had a nibble!", "Crunch, crunch!"],
      lesen: ["What does it say?", "I can't read that!", "Read it to me!"],
      huepf: ["Hop, hop, hop!", "I'm hopping!", "Whee!"]
    }
  },
  spruch: function (art) {
    var l = (this.SPRUECHE[LERNEN.sprache] || this.SPRUECHE.de)[art] || [""], name = LERNEN.name();
    if (art === "hallo" && name && Math.random() < 0.5) return (LERNEN.sprache === "en" ? "Hello, " : "Hallo, ") + name + "!";
    return l[Math.floor(Math.random() * l.length)];
  },

  // ---- Geschenke: Sachen zum Anziehen und Farben. Reihenfolge = Reihenfolge, in der Mampfi sie bekommt. Nur hinten anhaengen
  // (gespeichert wird, wie viele schon ausgepackt sind). slot: je Platz nur eine Sache. blick: Bildausschnitt fuer das Bildchen im Schrank.
  SACHEN: (function () {
    var stern = function (x, y, R, r) {
      var p = [];
      for (var i = 0; i < 10; i++) { var q = i % 2 ? r : R, w = (i * 36 - 90) * Math.PI / 180; p.push((x + q * Math.cos(w)).toFixed(1) + " " + (y + q * Math.sin(w)).toFixed(1)); }
      return "M" + p.join(" L") + " Z";
    };
    var KOPF = "38 -12 124 124", GESICHT = "38 34 124 124", BAUCH = "38 88 124 124", GANZ = "0 0 200 212";
    return [
      { id: "partyhut", slot: "kopf", de: "ein Partyhut", en: "a party hat", blick: KOPF,
        svg: '<path d="M72 47 L100 2 L128 47 Q100 57 72 47 Z" fill="#ff6b6b" stroke="#d94a4a" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="91" cy="36" r="4" fill="#ffd25c"/><circle cx="109" cy="40" r="4" fill="#8fdcf7"/><circle cx="100" cy="22" r="3.6" fill="#b4ec8c"/>' +
          '<circle cx="100" cy="2" r="7.5" fill="#ffd25c" stroke="#e0a91f" stroke-width="2"/>' },
      { id: "blau", slot: "farbe", de: "die Farbe Blau", en: "the colour blue", blick: GANZ,
        farbe: { k: "#6cc4f5", arm: "#55b0e6", fuss: "#3d94cc", fleck: "#58b4e8", bauch: "#dbf2ff", backe: "#8ad4fa", horn: "#ffb347" } },
      { id: "fliege", slot: "bauch", de: "eine Fliege", en: "a bow tie", blick: BAUCH,
        svg: '<path d="M100 173 L79 161 Q75 173 79 185 Z M100 173 L121 161 Q125 173 121 185 Z" fill="#e5484d" stroke="#b8343a" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="100" cy="173" r="5.5" fill="#b8343a"/>' },
      { id: "brille", slot: "gesicht", de: "eine Brille", en: "glasses", blick: GESICHT,
        svg: '<g fill="rgba(255,255,255,.14)" stroke="#e5484d" stroke-width="5"><circle cx="77" cy="92" r="21.5"/><circle cx="123" cy="92" r="21.5"/></g>' +
          '<path d="M56 88 L40 82 M144 88 L160 82" fill="none" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/>' },
      { id: "krone", slot: "kopf", de: "eine Krone", en: "a crown", blick: KOPF,
        svg: '<path d="M76 46 L71 19 L86 33 L100 13 L114 33 L129 19 L124 46 Q100 55 76 46 Z" fill="#ffcf3d" stroke="#e0a91f" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="71" cy="19" r="3.5" fill="#ff6b6b"/><circle cx="100" cy="13" r="3.5" fill="#ff6b6b"/><circle cx="129" cy="19" r="3.5" fill="#ff6b6b"/>' +
          '<circle cx="100" cy="39" r="4.5" fill="#e5484d"/><circle cx="86" cy="41" r="3" fill="#3fa9d6"/><circle cx="114" cy="41" r="3" fill="#3fa9d6"/>' },
      { id: "rosa", slot: "farbe", de: "die Farbe Rosa", en: "the colour pink", blick: GANZ,
        farbe: { k: "#ff9ec4", arm: "#f587b3", fuss: "#dc6c9a", fleck: "#f78bb7", bauch: "#ffe6f0", backe: "#ffb9d5", horn: "#ffd25c" } },
      { id: "schnurrbart", slot: "bart", de: "ein Schnurrbart", en: "a moustache", blick: GESICHT,
        svg: '<path d="M100 115 C94 108 82 108 76 114 C72 118 69 117 67 112 C66 122 77 126 88 122 C94 120 98 118 100 116 C102 118 106 120 112 122 C123 126 134 122 133 112 ' +
          'C131 117 128 118 124 114 C118 108 106 108 100 115 Z" fill="#5a3a22" stroke="#3e2714" stroke-width="1.5" stroke-linejoin="round"/>' },
      { id: "umhang", slot: "ruecken", de: "ein Umhang", en: "a cape", blick: GANZ,
        svg: '<path d="M48 64 C14 108 4 158 10 200 L40 191 L70 202 L100 193 L130 202 L160 191 L190 200 C196 158 186 108 152 64 Z" fill="#e5484d" stroke="#b8343a" stroke-width="3" stroke-linejoin="round"/>' },
      { id: "zauberhut", slot: "kopf", de: "ein Zauberhut", en: "a wizard hat", blick: KOPF,
        svg: '<path d="M76 44 Q90 22 110 2 Q112 26 124 44 Z" fill="#7b5be0" stroke="#5a3fb8" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<ellipse cx="100" cy="46" rx="38" ry="8" fill="#6a4bc4" stroke="#5a3fb8" stroke-width="2.5"/>' +
          '<path d="M77 41 Q100 50 123 41 L121 35 Q100 43 80 35 Z" fill="#ffcf3d"/><path d="' + stern(101, 24, 6.5, 2.8) + '" fill="#ffcf3d"/>' },
      { id: "lila", slot: "farbe", de: "die Farbe Lila", en: "the colour purple", blick: GANZ,
        farbe: { k: "#b79cff", arm: "#a386f2", fuss: "#8668d8", fleck: "#a78af5", bauch: "#eee7ff", backe: "#cdbaff", horn: "#ffb347" } },
      { id: "sonnenbrille", slot: "gesicht", de: "eine Sonnenbrille", en: "sunglasses", blick: GESICHT,
        svg: '<path d="M54 80 H98 V96 Q98 112 77 112 Q54 112 54 96 Z M102 80 H146 V96 Q146 112 123 112 Q102 112 102 96 Z" fill="#2b2233" stroke="#2b2233" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M96 84 H104 M54 84 L40 79 M146 84 L160 79" fill="none" stroke="#2b2233" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M62 88 L70 86 M110 88 L118 86" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>' },
      { id: "stern", slot: "bauch", de: "ein Stern-Abzeichen", en: "a star badge", blick: BAUCH,
        svg: '<path d="' + stern(100, 173, 16.5, 7.2) + '" fill="#ffcf3d" stroke="#e0a91f" stroke-width="2.5" stroke-linejoin="round"/>' },
      { id: "piratenhut", slot: "kopf", de: "ein Piratenhut", en: "a pirate hat", blick: KOPF,
        svg: '<path d="M56 48 Q60 14 100 10 Q140 14 144 48 Q100 34 56 48 Z" fill="#2b2233" stroke="#17121d" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path d="M89 37 L111 29 M89 29 L111 37" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="100" cy="27" r="6.5" fill="#fff"/><circle cx="97.6" cy="26.5" r="1.5" fill="#2b2233"/><circle cx="102.4" cy="26.5" r="1.5" fill="#2b2233"/>' },
      { id: "orange", slot: "farbe", de: "die Farbe Orange", en: "the colour orange", blick: GANZ,
        farbe: { k: "#ffb061", arm: "#f59c48", fuss: "#db8030", fleck: "#f7a04e", bauch: "#fff0db", backe: "#ffc98f", horn: "#59c3ab" } },
      { id: "kochmuetze", slot: "kopf", de: "eine Kochmütze", en: "a chef's hat", blick: KOPF,
        svg: '<g fill="#fff" stroke="#cfc5b4" stroke-width="2.5"><circle cx="81" cy="20" r="14"/><circle cx="119" cy="20" r="14"/><circle cx="100" cy="12" r="16"/>' +
          '<path d="M76 24 H124 V45 Q100 53 76 45 Z" stroke-linejoin="round"/></g><path d="M78.5 23 H121.5" stroke="#fff" stroke-width="6"/>' }
    ];
  })(),
  // Sachen, die nicht aus einem Geschenk kommen, sondern anderswo verdient werden (Einmaleins: je Reihe ein Hut, siehe ../einmaleins/spiel.js). Angaben wie oben, dazu
  // hat(): schon verdient?  wofuer(): Satz, solange es noch verschlossen ist; marke(): kurz, unter dem Schloss. svg darf hier eine Funktion sein
  EXTRAS: [],
  JE_GESCHENK: 3,
  stand: function () { return LERNEN.lies("mampfi", { basis: -1, gesehen: 0, an: {} }); },
  sterneSeit: function () { var st = this.stand(); return st.basis < 0 ? 0 : Math.max(0, LERNEN.gesamt() - st.basis); },
  // So viele Geschenke sind verdient (ausgepackt oder nicht)
  frei: function () { return Math.min(this.SACHEN.length, 1 + Math.floor(this.sterneSeit() / this.JE_GESCHENK)); },
  wartet: function () { return this.frei() > Math.min(this.SACHEN.length, this.stand().gesehen); },
  // Fortschritt zum naechsten Geschenk: { hat, von } oder null, wenn alle da sind
  bisNaechstes: function () {
    if (this.frei() >= this.SACHEN.length) return null;
    return { hat: this.sterneSeit() % this.JE_GESCHENK, von: this.JE_GESCHENK };
  },
  sache: function (id) { var l = this.SACHEN.concat(this.EXTRAS); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; },
  hat: function (s) { return !!s && (s.hat ? s.hat() : this.SACHEN.indexOf(s) < this.stand().gesehen); },
  // Etwas aus EXTRAS ist gerade verdient: Mampfi zieht es gleich an
  bekommt: function (id) { var st = this.stand(), s = this.sache(id); if (!this.hat(s)) return; st.an = st.an || {}; st.an[s.slot] = id; LERNEN.schreib("mampfi", st); this.alleAnziehen(); },
  // Naechstes Geschenk auspacken: Mampfi zieht es gleich an. Gibt die Sache zurueck (oder null)
  oeffne: function () {
    if (!this.wartet()) return null;
    var st = this.stand(), s = this.SACHEN[st.gesehen];
    st.gesehen++; st.an = st.an || {}; st.an[s.slot] = s.id;
    LERNEN.schreib("mampfi", st); this.alleAnziehen();
    return s;
  },
  // Im Schrank: Sache an- oder ausziehen
  trage: function (id) {
    var st = this.stand(), s = this.sache(id);
    if (!this.hat(s)) return false;
    st.an = st.an || {};
    if (st.an[s.slot] === id) delete st.an[s.slot]; else st.an[s.slot] = id;
    LERNEN.schreib("mampfi", st); this.alleAnziehen();
    return st.an[s.slot] === id;
  },
  // Sachen und Farbe auf einen Mampfi malen. an: { slot: id }; ohne Angabe das, was gespeichert ist
  anziehen: function (el, an) {
    var self = this, a = an || this.stand().an || {}, farbe = (this.sache(a.farbe) || {}).farbe || {};
    Array.prototype.forEach.call(el.querySelectorAll(".m-s"), function (g) {
      var s = self.sache(a[g.getAttribute("data-slot")]);
      g.innerHTML = s && s.svg ? (typeof s.svg === "function" ? s.svg() : s.svg) : "";
    });
    ["k", "arm", "fuss", "fleck", "bauch", "backe", "horn"].forEach(function (v) {
      if (farbe[v]) el.style.setProperty("--m-" + v, farbe[v]); else el.style.removeProperty("--m-" + v);
    });
  },
  alleAnziehen: function () {
    var self = this;
    Array.prototype.forEach.call(document.querySelectorAll(".mampfi:not(.m-bild)"), function (m) { self.anziehen(m); });
  },

  // Mampfi in ein Element setzen (leert es). Er traegt, was im Schrank gewaehlt ist
  einsetzen: function (el) {
    el.classList.add("mampfi"); el.innerHTML = this.svg() + '<div class="m-blase weg"></div>';
    this.anziehen(el);
    return el;
  },
  // Bildchen fuer den Schrank: Mampfi nur mit dieser einen Sache, auf sie herangeholt. Schaut nicht mit, schlaeft nicht ein
  bild: function (el, s) {
    var an = {}; an[s.slot] = s.id;
    el.classList.add("mampfi", "m-bild"); el.innerHTML = this.svg(s.blick);
    this.anziehen(el, an);
    return el;
  },
  ZUSTAENDE: ["offen", "kaut", "freut", "verwirrt", "tanzt", "ruelpst", "lacht", "zwinkert", "verliebt", "begeistert", "staunt", "erschrickt",
    "frech", "schielt", "gaehnt", "schlaeft", "niest", "denkt", "huepft"],
  setze: function (el, zustand, ms) {
    if (!el) return;
    this.ZUSTAENDE.forEach(function (z) { el.classList.remove("m-" + z); });
    void el.offsetWidth;                                     // Animation neu starten
    if (zustand) el.classList.add("m-" + zustand);
    if (zustand !== "schlaeft") el._schlaeft = false;
    clearTimeout(el._mT);
    if (ms) el._mT = setTimeout(function () { MAMPFI.setze(el, el._mRuhe || null); }, ms);
  },
  ruhe: function (el, zustand) { el._mRuhe = zustand || null; this.setze(el, el._mRuhe); },   // Zustand, zu dem er nach jeder Reaktion zurueckkehrt
  blase: function (el, text, ms) {
    var b = el && el.querySelector(".m-blase");
    if (!b) return;
    b.textContent = text; b.classList.remove("weg");
    // Am Rand des Bildschirms (oder der Buehne im Einmaleins, die alles abschneidet) die Blase so weit verschieben, dass sie ganz zu sehen ist (die Spitze bleibt ueber Mampfi)
    var r = el.getBoundingClientRect(), q = el.closest(".mal-buehne"), mitte = r.left + r.width / 2, halb = b.offsetWidth / 2, v = 0, links, rechts;
    q = q ? q.getBoundingClientRect() : { left: 0, right: window.innerWidth }; links = q.left + 6; rechts = q.right - 6;
    if (mitte - halb < links) v = links - (mitte - halb); else if (mitte + halb > rechts) v = rechts - (mitte + halb);
    v = Math.max(-(halb - 22), Math.min(halb - 22, v));
    b.style.setProperty("--v", v.toFixed(0) + "px");
    clearTimeout(b._t); b._t = setTimeout(function () { b.classList.add("weg"); }, ms || 1800);
  },
  // Zufaellig aus einer Liste, aber nicht zweimal hintereinander dasselbe
  wahl: function (el, liste) {
    var l = liste.filter(function (x) { return x !== el._letzte; }), a = l[Math.floor(Math.random() * l.length)] || liste[0];
    el._letzte = a; return a;
  },

  // Kleine Vorstellungen, die die Spiele benutzen
  frisst: function (el, mitRuelpser) {
    this.setze(el, "kaut", 900); TOENE.mampf();
    var self = this;
    setTimeout(function () {
      if (mitRuelpser) { self.setze(el, "ruelpst", 900); TOENE.ruelps(); self.blase(el, self.spruch("ruelps"), 1600); }
      else { self.setze(el, self.wahl(el, ["freut", "lacht", "verliebt", "zwinkert"]), 1100); self.blase(el, self.spruch("lecker"), 1300); }
    }, 950);
  },
  jubelt: function (el) {
    var art = this.wahl(el, ["freut", "tanzt", "lacht", "zwinkert", "verliebt", "freut", "tanzt"]);
    this.setze(el, art, 1500); this.blase(el, this.spruch("jubel"), 1400);
  },
  wundert: function (el) {
    var art = this.wahl(el, ["verwirrt", "staunt", "schielt", "denkt"]);
    this.setze(el, art, 1300); TOENE.hae(); this.blase(el, this.spruch("ups"), 1200);
  },
  begeistert: function (el) {
    if (!el) return;
    this.setze(el, "begeistert", 2000); TOENE.stufe(); this.blase(el, this.spruch("stufe"), 1900);
  },
  // Zu viel gefressen: dicke Backen, Ruelpser
  platzt: function (el) {
    this.setze(el, "ruelpst", 1100); TOENE.ruelps(); this.blase(el, this.spruch("zuviel"), 1700);
  },
  sagt: function (el, art, zustand, ms) { this.setze(el, zustand || null, ms || 1500); this.blase(el, this.spruch(art), (ms || 1500) + 200); },
  // Antippen: jedes Mal ein anderes Gesicht; wer ganz oft kitzelt, bringt ihn zum Lachen
  kitzeln: function (el) {
    if (el._geweckt && Date.now() - el._geweckt < 400) return;                // wurde gerade aufgeweckt
    var jetzt = Date.now();
    el._kitzel = (el._kitzel || []).filter(function (t) { return jetzt - t < 4000; }); el._kitzel.push(jetzt);
    var art, t;
    if (el._kitzel.length >= 5) { art = "lacht"; t = this.spruch("genug"); el._kitzel = []; }
    else {
      art = this.wahl(el, ["hallo", "lacht", "frech", "niest", "zwinkert", "schielt", "verliebt", "staunt", "tanzt"]);
      t = this.spruch(art);
      if (art === "hallo") art = "freut";
    }
    this.setze(el, art, art === "lacht" ? 1500 : 1300); this.blase(el, t, 1900);
    if (art === "lacht") TOENE.kichern(); else if (art === "niest") TOENE.hatschi();
    LERNEN.sagNur(t);
  },

  // ---- Augen folgen dem Finger; gaehnen und einschlafen, wenn lange niemand tippt ----
  GAEHNEN: 25000, SCHLAFEN: 45000,
  letzte: 0, gegaehnt: false,
  sichtbar: function () {
    return Array.prototype.filter.call(document.querySelectorAll(".schirm:not(.weg) .mampfi:not(.m-bild)"), function (m) { return m.getBoundingClientRect().width > 30; });
  },
  schau: function (x, y) {
    this.sichtbar().forEach(function (m) {
      var r = m.getBoundingClientRect(), ax = r.left + r.width * 0.5, ay = r.top + r.width * 92 / 200;
      var dx = x - ax, dy = y - ay, d = Math.hypot(dx, dy), k = d < 2 ? 0 : Math.min(1, d / 140) * 6 / d;
      m.style.setProperty("--bx", (dx * k).toFixed(1) + "px"); m.style.setProperty("--by", (dy * k).toFixed(1) + "px");
      clearTimeout(m._bT); m._bT = setTimeout(function () { m.style.setProperty("--bx", "0px"); m.style.setProperty("--by", "0px"); }, 2500);
    });
  },
  wecken: function () {
    var self = this;
    this.letzte = Date.now(); this.gegaehnt = false;
    this.sichtbar().forEach(function (m) {
      if (!m._schlaeft) return;
      m._schlaeft = false; m._geweckt = Date.now();
      self.setze(m, "erschrickt", 1000); TOENE.schreck(); self.blase(m, self.spruch("wach"), 1600);
    });
  },
  pruefeRuhe: function () {
    var still = Date.now() - this.letzte, self = this;
    if (window.speechSynthesis && speechSynthesis.speaking) { this.letzte = Date.now(); return; }
    if (still > this.SCHLAFEN) {
      this.sichtbar().forEach(function (m) { if (!m._schlaeft && !m.classList.contains("mini-m")) { self.setze(m, "schlaeft"); m._schlaeft = true; } });
    } else if (still > this.GAEHNEN && !this.gegaehnt) {
      this.gegaehnt = true;
      var l = this.sichtbar().filter(function (m) { return !m.classList.contains("mini-m"); });
      l.forEach(function (m) { self.setze(m, "gaehnt", 2300); self.blase(m, self.spruch("gaehnt"), 2000); });
      if (l.length) TOENE.gaehn();
    }
  },
  init: function () {
    var self = this;
    this.letzte = Date.now();
    document.addEventListener("pointerdown", function (e) { self.wecken(); self.schau(e.clientX, e.clientY); }, true);
    document.addEventListener("pointermove", function (e) {
      if (!e.buttons) return;
      var j = Date.now(); if (j - (self._mv || 0) < 60) return; self._mv = j;
      self.letzte = j; self.schau(e.clientX, e.clientY);
    }, true);
    setInterval(function () { self.pruefeRuhe(); }, 1000);
  }
};
