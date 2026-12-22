// gespraeche_a1.js — zu jeder Lektion ein kurzes Gespräch mit Antworten zum Auswählen (Übung „Gespräch“). Stufe A1.
//
// Aufbau: Lektion: { titel, szene (Lage in einem Satz), st: Stimme des Gegenübers, z: Zeilen }
//   Stimmen: w Frau, x zweite Frau, m Mann, a älterer Mann, k Kind (Nummern in werkzeug/daten_als_json.js über KO.STIMMEN)
//   Zeile des Gegenübers: ["p", Koreanisch, Deutsch]
//   eigene Zeile:         ["i", Koreanisch, Deutsch, [falsche Antwort, Deutsch, Grund], [falsche Antwort, Deutsch, Grund]]
//     Deutsch einer falschen Antwort leer lassen (""), wenn der Satz so nicht gebildet wird.
// Kennung einer Zeile = "d-" + Lektion + "z" + Platz (d-a1-01z3); daran hängt die Tondatei. Zeilen nur am Ende anhängen, nichts umreihen.
// Falsche Antworten haben keine Tondatei.
KO.gespraeche({
  "a1-01": { titel: "Im Sprachcafé", szene: "Du lernst Jisu kennen. Am Ende gehst du, sie bleibt sitzen.", st: "w", z: [
    ["p", "안녕하세요. 저는 지수예요.", "Hallo. Ich bin Jisu."],
    ["i", "안녕하세요. 저는 파울이에요.", "Hallo. Ich bin Paul.", ["안녕히 가세요.", "Auf Wiedersehen.", "Das sagt man zu jemandem, der geht."], ["안녕하세요. 저는 파울예요.", "", "파울 endet auf einen Konsonanten (ㄹ), dann folgt 이에요."]],
    ["p", "만나서 반갑습니다. 어느 나라 사람이에요?", "Freut mich. Aus welchem Land kommen Sie?"],
    ["i", "저는 오스트리아 사람이에요.", "Ich bin Österreicher.", ["이름은 오스트리아예요.", "Der Name ist Österreich.", "이름 heißt Name. Gefragt ist das Land."], ["저는 오스트리아 있어요.", "", "있어요 heißt „ist da, habe ich“. „Ich bin …“ heißt 이에요 / 예요."]],
    ["p", "아, 그래요? 반갑습니다. 그럼 안녕히 가세요.", "Ach ja? Freut mich. Dann auf Wiedersehen."],
    ["i", "안녕히 계세요.", "Auf Wiedersehen. (Ich gehe, Sie bleiben.)", ["안녕히 가세요.", "Auf Wiedersehen. (zu dem, der geht)", "Du gehst, sie bleibt. Zu der Person, die bleibt, sagt man 계세요."], ["안녕하세요.", "Guten Tag.", "Das ist die Begrüßung."]]
  ] },
  "a1-02": { titel: "Fotos am Handy", szene: "Eine Bekannte schaut mit dir Familienfotos an.", st: "x", z: [
    ["p", "이 사람은 누구예요?", "Wer ist diese Person?"],
    ["i", "우리 아내예요. 한국 사람이에요.", "Das ist meine Frau. Sie ist Koreanerin.", ["우리 남편이에요. 한국 사람이에요.", "Das ist mein Mann. Er ist Koreaner.", "남편 ist der Ehemann, 아내 die Ehefrau."], ["아내가 없어요.", "Ich habe keine Frau.", "없어요 heißt: ist nicht da, habe ich nicht."]],
    ["p", "아, 그래요? 아이도 있어요?", "Ach ja? Haben Sie auch Kinder?"],
    ["i", "네, 아들이 한 명 있어요.", "Ja, ich habe einen Sohn.", ["네, 아들이 계세요.", "", "계세요 ehrt Ältere. Beim eigenen Kind sagt man 있어요."], ["네, 아들이 한 명이에요.", "Ja, der Sohn ist einer.", "„Haben“ drückt man mit 있어요 aus: Der Sohn „ist da“."]],
    ["p", "어머니도 한국에 계세요?", "Ist Ihre Mutter auch in Korea?"],
    ["i", "아니요, 오스트리아에 계세요.", "Nein, sie ist in Österreich.", ["아니요, 오스트리아 사람이에요.", "Nein, sie ist Österreicherin.", "Gefragt ist, wo sie ist – nicht, woher sie kommt."], ["아니요, 오스트리아에 있어.", "Nein, sie ist in Österreich. (vertraut)", "Ohne 요 ist es die vertraute Form. Und für die Mutter nimmt man das ehrende 계세요."]],
    ["p", "사진이 정말 좋아요.", "Das Foto ist wirklich schön."]
  ] },
  "a1-03": { titel: "Mittagessen bestellen", szene: "Du sitzt im Lokal, die Bedienung kommt.", st: "w", z: [
    ["p", "어서 오세요. 뭐 드릴까요?", "Willkommen. Was darf ich bringen?"],
    ["i", "비빔밥 하나 주세요.", "Einmal Bibimbap, bitte.", ["비빔밥을 먹어요.", "Ich esse Bibimbap.", "Das ist eine Aussage. Bestellt wird mit 주세요."], ["비빔밥이 맛있어요.", "Das Bibimbap schmeckt gut.", "Das sagt man, wenn es schon am Tisch steht."]],
    ["p", "네. 물도 드릴까요?", "Gern. Möchten Sie auch Wasser?"],
    ["i", "네, 물 주세요. 맥주도 한 병 주세요.", "Ja, Wasser bitte. Und eine Flasche Bier.", ["아니요, 물 주세요.", "Nein, Wasser bitte.", "아니요 heißt nein, das passt nicht zu 주세요."], ["네, 물이 없어요.", "Ja, es ist kein Wasser da.", "없어요 heißt: ist nicht da."]],
    ["p", "맛있어요?", "Schmeckt es?"],
    ["i", "네, 정말 맛있어요. 조금 매워요.", "Ja, wirklich gut. Ein bisschen scharf.", ["네, 좋아해요.", "Ja, ich mag das (grundsätzlich).", "좋아해요 sagt man über Vorlieben. Über das Essen vor dir: 맛있어요."], ["네, 배고파요.", "Ja, ich habe Hunger.", "Sie fragt, wie es schmeckt."]]
  ] },
  "a1-04": { titel: "Auf dem Markt", szene: "Du willst etwas kaufen. In der Hand hast du einen 10.000-Won-Schein.", st: "m", z: [
    ["p", "어서 오세요.", "Guten Tag, kommen Sie."],
    ["i", "이거 얼마예요?", "Wie viel kostet das?", ["이거 몇 살이에요?", "Wie alt ist das?", "몇 살 fragt nach dem Alter."], ["이거 누구예요?", "Wer ist das?", "누구 fragt nach einer Person."]],
    ["p", "만 오천 원이에요.", "15.000 Won."],
    ["i", "너무 비싸요. 저건 얼마예요?", "Das ist zu teuer. Was kostet das dort?", ["너무 싸요. 저건 얼마예요?", "Das ist zu billig. Was kostet das dort?", "싸요 heißt billig, 비싸요 teuer."], ["너무 많이요. 저건 몇 시예요?", "Zu viel. Wie spät ist das dort?", "몇 시 fragt nach der Uhrzeit."]],
    ["p", "저건 팔천 원이에요.", "Das kostet 8.000 Won."],
    ["i", "그거 주세요. 여기 만 원이에요.", "Das nehme ich. Hier sind 10.000 Won.", ["그거 주세요. 여기 천 원이에요.", "Das nehme ich. Hier sind 1.000 Won.", "천 ist 1.000, das reicht nicht. 10.000 heißt 만."], ["그거 주세요. 여기 백 원이에요.", "Das nehme ich. Hier sind 100 Won.", "백 ist 100. 10.000 heißt 만."]],
    ["p", "네, 이천 원 받으세요. 감사합니다.", "Bitte, 2.000 Won zurück. Danke."]
  ] },
  "a1-05": { titel: "Ein Tisch für drei", szene: "Ihr kommt zu dritt ins Café: zwei Erwachsene und ein fünfjähriges Kind.", st: "x", z: [
    ["p", "어서 오세요. 몇 명이세요?", "Willkommen. Wie viele Personen sind Sie?"],
    ["i", "세 명이에요.", "Wir sind zu dritt.", ["삼 명이에요.", "", "Personen zählt man mit der koreanischen Reihe: 한, 두, 세."], ["셋 명이에요.", "", "Vor einem Zählwort wird 셋 zu 세."]],
    ["p", "아이는 몇 살이에요?", "Wie alt ist das Kind?"],
    ["i", "다섯 살이에요.", "Fünf Jahre.", ["오 살이에요.", "", "Das Alter zählt man mit der koreanischen Reihe: 다섯."], ["다섯 개예요.", "Fünf Stück.", "개 zählt Dinge, 살 die Lebensjahre."]],
    ["p", "네. 뭐 드릴까요?", "Gut. Was darf ich bringen?"],
    ["i", "커피 두 잔하고 물 한 잔 주세요.", "Zwei Kaffee und ein Glas Wasser, bitte.", ["두 커피하고 한 물 주세요.", "", "Die Reihenfolge ist Ding, Zahl, Zählwort: 커피 두 잔."], ["커피 두 명하고 물 한 명 주세요.", "Zwei Personen Kaffee und eine Person Wasser, bitte.", "명 zählt Personen, 잔 Gläser und Tassen."]]
  ] },
  "a1-06": { titel: "Wann treffen wir uns?", szene: "Junho will sich mit dir treffen. Am Sonntag hast du keine Zeit.", st: "m", z: [
    ["p", "주말에 시간 있어요?", "Hast du am Wochenende Zeit?"],
    ["i", "토요일은 괜찮아요. 일요일은 시간이 없어요.", "Samstag passt. Sonntag habe ich keine Zeit.", ["어제는 괜찮아요.", "Gestern passt es.", "어제 heißt gestern."], ["네, 세 시예요.", "Ja, es ist drei Uhr.", "Damit sagst du, wie spät es jetzt ist."]],
    ["p", "그럼 토요일 몇 시에 만나요?", "Um wie viel Uhr treffen wir uns dann am Samstag?"],
    ["i", "두 시 반에 만나요.", "Treffen wir uns um halb drei.", ["이 시 반에 만나요.", "", "Stunden zählt man mit der koreanischen Reihe: 두 시."], ["두 분 반에 만나요.", "", "분 sind Minuten, 시 ist die Stunde."]],
    ["p", "좋아요. 오후 두 시 반이에요?", "Gut. Halb drei am Nachmittag?"],
    ["i", "네, 오후예요. 토요일에 봐요.", "Ja, am Nachmittag. Bis Samstag.", ["네, 오전이에요. 토요일에 봐요.", "Ja, am Vormittag. Bis Samstag.", "오전 ist der Vormittag."], ["네, 밤이에요. 어제 봐요.", "Ja, in der Nacht. Bis gestern.", "밤 ist die Nacht, 어제 gestern."]]
  ] },
  "a1-07": { titel: "Nach dem Weg fragen", szene: "Du suchst die U-Bahn und willst zum Flughafen.", st: "w", z: [
    ["i", "저기요, 지하철역이 어디예요?", "Entschuldigung, wo ist die U-Bahn-Station?", ["저기요, 지하철역에서 어디예요?", "", "에서 heißt „in, von“. Nach dem Ort eines Dings fragt man mit 이/가 oder 은/는: 지하철역이 어디예요?"], ["저기요, 지하철을 타요.", "Entschuldigung, ich fahre mit der U-Bahn.", "Das ist eine Aussage. Nach dem Ort fragt 어디예요?"]],
    ["p", "저기 은행 옆에 있어요.", "Dort drüben, neben der Bank."],
    ["i", "감사합니다. 공항에 어떻게 가요?", "Danke. Wie komme ich zum Flughafen?", ["감사합니다. 공항에 언제 왔어요?", "Danke. Wann sind Sie zum Flughafen gekommen?", "언제 heißt wann, 어떻게 heißt wie."], ["감사합니다. 공항이 뭐예요?", "Danke. Was ist ein Flughafen?", "뭐 heißt was."]],
    ["p", "지하철을 타세요. 택시는 비싸요.", "Nehmen Sie die U-Bahn. Ein Taxi ist teuer."],
    ["i", "네, 알겠습니다. 감사합니다.", "Alles klar. Vielen Dank.", ["네, 몰라요. 감사합니다.", "Ja, ich weiß es nicht. Danke.", "몰라요 heißt „weiß ich nicht“."], ["네, 버스에서 내려요.", "Ja, ich steige aus dem Bus aus.", "Vom Bus war keine Rede."]]
  ] },
  "a1-08": { titel: "Wo ist der Schlüssel?", szene: "Du suchst den Wohnungsschlüssel. Deine Frau hilft.", st: "x", z: [
    ["p", "뭐 찾아요?", "Was suchst du?"],
    ["i", "열쇠를 찾아요. 어디에 있어요?", "Den Schlüssel. Wo ist er?", ["열쇠가 여기 있어요.", "Der Schlüssel ist hier.", "Dann bräuchtest du ihn nicht zu suchen."], ["열쇠를 먹어요. 어디에 있어요?", "Ich esse den Schlüssel. Wo ist er?", "먹어요 heißt essen, 찾아요 suchen."]],
    ["p", "식탁 위에 없어요?", "Ist er nicht auf dem Esstisch?"],
    ["i", "네, 식탁 위에 없어요.", "Nein, auf dem Esstisch ist er nicht.", ["아니요, 식탁 위에 없어요.", "", "Auf eine verneinte Frage antwortet Koreanisch mit 네, wenn die Verneinung stimmt: „Richtig, er ist nicht dort.“"], ["네, 식탁 위에 있어요.", "", "있어요 heißt „ist da“. Er liegt aber nicht dort."]],
    ["p", "그럼 가방 안을 보세요.", "Dann schau in die Tasche."],
    ["i", "아, 가방 안에 있어요! 고마워요.", "Ah, er ist in der Tasche! Danke.", ["아, 가방 뒤에 있어요! 고마워요.", "Ah, er ist hinter der Tasche! Danke.", "뒤 ist hinten, 안 ist innen."], ["아, 가방이 없어요! 고마워요.", "Ah, die Tasche ist weg! Danke.", "Dafür würde man sich eher nicht bedanken."]]
  ] },
  "a1-09": { titel: "Montag in der Kaffeeküche", szene: "Eine Kollegin fragt nach deinem Wochenende.", st: "w", z: [
    ["p", "주말에 뭐 했어요?", "Was hast du am Wochenende gemacht?"],
    ["i", "토요일에 친구를 만났어요. 일요일에는 집에서 쉬었어요.", "Am Samstag habe ich einen Freund getroffen. Am Sonntag habe ich mich zu Hause ausgeruht.", ["토요일에 친구를 만나요.", "Am Samstag treffe ich einen Freund.", "Das Wochenende ist vorbei: 만났어요."], ["토요일에 친구가 만났어요.", "", "Der Freund ist das Objekt: 친구를 만났어요."]],
    ["p", "영화도 봤어요?", "Habt ihr auch einen Film gesehen?"],
    ["i", "아니요, 영화는 안 봤어요.", "Nein, einen Film haben wir nicht gesehen.", ["아니요, 영화는 안 봐요.", "Nein, Filme schaue ich nicht.", "Gefragt ist nach dem Wochenende: 안 봤어요."], ["아니요, 영화는 봤어요 안.", "", "안 steht direkt vor dem Verb."]],
    ["p", "지금은 뭐 해요?", "Und was machst du gerade?"],
    ["i", "한국어를 공부해요.", "Ich lerne Koreanisch.", ["한국어가 공부해요.", "Das Koreanische lernt.", "Das, was gelernt wird, bekommt 를."], ["한국어에서 공부해요.", "", "에서 steht bei Orten: 집에서 공부해요."]]
  ] },
  "a1-10": { titel: "Mit dem Nachbarn plaudern", szene: "Ein kalter Tag vor der Haustür.", st: "a", z: [
    ["p", "오늘 정말 추워요.", "Heute ist es wirklich kalt."],
    ["i", "네, 너무 추워요. 눈도 와요.", "Ja, sehr kalt. Es schneit auch.", ["네, 너무 차가워요.", "Ja, zu kalt (beim Anfassen).", "차갑다 ist kalt beim Anfassen, 춥다 ist kaltes Wetter."], ["네, 너무 더워요.", "Ja, zu heiß.", "덥다 ist heißes Wetter."]],
    ["p", "한국어는 어때요? 어려워요?", "Und wie ist Koreanisch? Schwierig?"],
    ["i", "네, 어려워요. 하지만 재미있어요.", "Ja, schwierig. Aber es macht Spaß.", ["네, 어렵어요. 하지만 재미있어요.", "", "어렵다 ist unregelmäßig: ㅂ wird zu 우, also 어려워요."], ["네, 맛있어요.", "Ja, es schmeckt gut.", "맛있어요 sagt man über Essen."]],
    ["p", "요즘 바빠요?", "Sind Sie zurzeit beschäftigt?"],
    ["i", "네, 조금 바빠요. 오늘은 피곤해요.", "Ja, ein wenig. Heute bin ich müde.", ["네, 조금 바쁘어요.", "", "ㅡ fällt vor 아/어 weg: 바쁘다 → 바빠요."], ["네, 조금 예뻐요.", "Ja, ein bisschen hübsch.", "예쁘다 ist hübsch, 바쁘다 beschäftigt."]]
  ] },
  "a1-11": { titel: "Zum Essen eingeladen", szene: "Du bist bei Bekannten. Die Gastgeberin spricht schnell.", st: "x", z: [
    ["p", "어서 오세요! 여기 앉으세요.", "Willkommen! Setzen Sie sich hierher."],
    ["i", "죄송해요, 천천히 말해 주세요.", "Entschuldigung, sprechen Sie bitte langsam.", ["죄송해요, 빨리 말해 주세요.", "Entschuldigung, sprechen Sie bitte schnell.", "빨리 heißt schnell, 천천히 langsam."], ["죄송해요, 말하지 마세요.", "Entschuldigung, sprechen Sie bitte nicht.", "-지 마세요 heißt „bitte nicht“ und wäre hier unhöflich."]],
    ["p", "아, 네. 같이 저녁 먹어요.", "Ach so. Essen wir zusammen zu Abend."],
    ["i", "좋아요. 잠깐만 기다려 주세요. 손을 씻어요.", "Gern. Warten Sie bitte kurz, ich wasche mir die Hände.", ["좋아요. 기다리지 마세요. 이를 닦아요.", "Gern. Warten Sie nicht. Ich putze mir die Zähne.", "Vor dem Essen wäscht man die Hände: 손을 씻어요."], ["좋아요. 잠깐만 기다려요 주세요.", "", "Vor 주세요 fällt 요 weg: 기다려 주세요."]],
    ["p", "아이가 울어요. 졸려요?", "Das Kind weint. Ist es müde?"],
    ["i", "네, 조금 졸려요. 괜찮아요.", "Ja, ein bisschen müde. Alles gut.", ["네, 많이 웃어요.", "Ja, es lacht viel.", "웃다 ist lachen, 울다 weinen."], ["네, 생일 축하해요.", "Ja, alles Gute zum Geburtstag.", "Das passt nur zum Geburtstag."]]
  ] },
  "a1-12": { titel: "Bestellen und zahlen", szene: "Ihr seid zu zweit im Lokal und nehmt beide dasselbe.", st: "m", z: [
    ["p", "주문하시겠어요?", "Möchten Sie bestellen?"],
    ["i", "네, 이거 두 개 주세요.", "Ja, zweimal das hier, bitte.", ["네, 이거 둘 개 주세요.", "", "Vor dem Zählwort wird 둘 zu 두."], ["네, 예약하고 싶어요.", "Ja, ich möchte reservieren.", "Du sitzt schon am Tisch."]],
    ["p", "더 필요한 거 있으세요?", "Brauchen Sie noch etwas?"],
    ["i", "아니요, 괜찮아요. 계산해 주세요.", "Nein, danke. Zahlen, bitte.", ["네, 괜찮아요. 계산해 주세요.", "", "Zum Ablehnen sagt man 아니요, 괜찮아요. Mit 네 bleibt unklar, was du meinst."], ["아니요, 메뉴 주세요.", "Nein, die Speisekarte, bitte.", "Zahlen möchten heißt 계산해 주세요."]],
    ["p", "삼만 이천 원입니다.", "32.000 Won, bitte."],
    ["i", "카드로 계산할 수 있어요?", "Kann ich mit Karte zahlen?", ["카드에 계산할 수 있어요?", "", "Das Mittel steht mit (으)로: 카드로."], ["카드를 찾고 싶어요.", "Ich möchte die Karte suchen.", "Damit verrätst du, dass du sie verloren hast."]],
    ["p", "네, 그럼요. 영수증 드릴까요?", "Natürlich. Möchten Sie den Beleg?"]
  ] },
  "a1-13": { titel: "Kein Internet im Café", szene: "Du brauchst WLAN, und der Akku ist fast leer.", st: "w", z: [
    ["i", "여기요, 와이파이 비밀번호가 뭐예요?", "Entschuldigung, wie ist das WLAN-Passwort?", ["여기요, 와이파이 비밀번호가 어디예요?", "Entschuldigung, wo ist das WLAN-Passwort?", "Mit 뭐예요? fragst du, wie es lautet."], ["여기요, 와이파이를 꺼 주세요.", "Entschuldigung, schalten Sie das WLAN aus.", "끄다 heißt ausschalten."]],
    ["p", "영수증에 있어요.", "Es steht auf dem Beleg."],
    ["i", "그런데 인터넷이 안 돼요.", "Aber das Internet geht nicht.", ["그런데 인터넷이 안 해요.", "", "Geräte und Dienste „gehen“ mit 되다: 안 돼요."], ["그런데 인터넷이 너무 빨라요.", "Aber das Internet ist zu schnell.", "빨라요 heißt schnell, 느려요 langsam."]],
    ["p", "잠깐만요. 다시 해 보세요.", "Einen Moment. Versuchen Sie es noch einmal."],
    ["i", "이제 돼요! 여기서 충전해도 돼요?", "Jetzt geht es! Darf ich hier aufladen?", ["이제 돼요! 여기서 충전하지 마세요.", "Jetzt geht es! Laden Sie hier nicht auf.", "Um Erlaubnis bittet man mit -아도 돼요?"], ["이제 돼요! 여기서 충전했어요?", "Jetzt geht es! Haben Sie hier aufgeladen?", "Um Erlaubnis bittet man mit -아도 돼요?"]],
    ["p", "네, 그럼요. 저기 자리가 있어요.", "Ja, natürlich. Dort ist ein Platz."]
  ] },
  "a1-14": { titel: "Kaffee zum Mitnehmen", szene: "Du hast es eilig und willst den Kaffee mitnehmen. Ein Sackerl brauchst du nicht.", st: "x", z: [
    ["p", "주문하시겠어요?", "Möchten Sie bestellen?"],
    ["i", "아이스 아메리카노 한 잔 주세요.", "Einen Eiskaffee schwarz, bitte.", ["아이스 아메리카노 일 잔 주세요.", "", "Tassen zählt man mit der koreanischen Reihe: 한 잔."], ["아이스 아메리카노 한 명 주세요.", "Eine Person Eiskaffee, bitte.", "명 zählt Personen."]],
    ["p", "드시고 가세요?", "Trinken Sie ihn hier?"],
    ["i", "아니요, 포장해 주세요.", "Nein, zum Mitnehmen, bitte.", ["네, 여기서 먹고 갈게요.", "Ja, ich bleibe hier.", "Du hast es eilig."], ["아니요, 배달해 주세요.", "Nein, bitte liefern.", "배달 ist die Lieferung nach Hause."]],
    ["p", "사천오백 원입니다. 봉투 필요하세요?", "4.500 Won. Brauchen Sie ein Sackerl?"],
    ["i", "아니요, 필요 없어요. 카드로 할게요.", "Nein, nicht nötig. Ich zahle mit Karte.", ["네, 필요 없어요. 카드로 할게요.", "", "Die Frage ist nicht verneint, also lehnt man mit 아니요 ab."], ["아니요, 봉투 주세요.", "Nein, ein Sackerl bitte.", "아니요 und 주세요 widersprechen sich."]],
    ["p", "네, 감사합니다. 잠시만 기다려 주세요.", "Danke. Einen Moment, bitte."]
  ] },
  "a1-15": { titel: "Im Taxi", szene: "Du zeigst dem Fahrer eine Adresse am Handy.", st: "a", z: [
    ["p", "안녕하세요. 어디로 가세요?", "Guten Tag. Wohin möchten Sie?"],
    ["i", "이 주소로 가 주세요.", "Zu dieser Adresse, bitte.", ["이 주소에서 가 주세요.", "", "에서 heißt „von“. Das Ziel steht mit (으)로 oder 까지."], ["이 주소를 써 주세요.", "Schreiben Sie bitte diese Adresse auf.", "Die Adresse hast du schon am Handy."]],
    ["p", "네. 지금 길이 많이 막혀요.", "Gut. Gerade ist viel Stau."],
    ["i", "얼마나 걸려요?", "Wie lange dauert es?", ["얼마예요?", "Wie viel kostet es?", "Das fragt nach dem Preis. Nach der Dauer: 얼마나 걸려요?"], ["몇 번 출구예요?", "Welcher Ausgang ist es?", "Das fragt man in der U-Bahn."]],
    ["p", "이십 분쯤 걸려요.", "Ungefähr zwanzig Minuten."],
    ["i", "네. 저기 편의점 앞에서 세워 주세요.", "Gut. Halten Sie bitte dort vor dem Convenience-Store.", ["네. 저기 편의점 앞에서 갈아타 주세요.", "Gut. Steigen Sie bitte dort um.", "갈아타다 heißt umsteigen, 세우다 anhalten."], ["네. 저기 편의점 앞에서 출발했어요.", "Gut. Ich bin dort losgefahren.", "출발하다 heißt losfahren."]]
  ] },
  "a1-16": { titel: "Bei der Schwiegermutter", szene: "Du kommst zum Essen. Mit der Schwiegermutter sprichst du höflich und ehrend.", st: "x", z: [
    ["p", "어서 와요. 밥 먹었어요?", "Komm herein. Hast du schon gegessen?"],
    ["i", "아직 안 먹었어요, 어머님.", "Noch nicht, Mutter.", ["아직 안 먹었어, 엄마.", "Noch nicht, Mama. (vertraut)", "Die vertraute Form ohne 요 passt zur Schwiegermutter nicht."], ["아직 안 드셨어요, 어머님.", "", "드시다 ehrt andere. Über sich selbst sagt man 먹다."]],
    ["p", "그럼 많이 먹어요.", "Dann iss viel."],
    ["i", "잘 먹겠습니다.", "Danke, ich fange an.", ["잘 먹었습니다.", "Danke, es war gut.", "Das sagt man nach dem Essen."], ["다녀오겠습니다.", "Ich gehe dann, bis später.", "Das sagt man beim Weggehen."]],
    ["p", "맛있어요? 더 줄까요?", "Schmeckt es? Soll ich dir noch etwas geben?"],
    ["i", "정말 맛있어요. 조금만 더 주세요.", "Es schmeckt wirklich gut. Noch ein bisschen, bitte.", ["응, 더 줘.", "Ja, gib mir mehr. (vertraut)", "Zur Schwiegermutter mit 네 und 주세요."], ["괜찮아요. 맛없어요.", "Passt schon. Es schmeckt nicht.", "Das kränkt. Wer satt ist, sagt 배불러요, 어머님."]]
  ] },
  "a1-17": { titel: "Auf dem Spielplatz", szene: "Dein Kind will mit dir spielen. Ihr sprecht vertraut, ohne 요.", st: "k", z: [
    ["p", "아빠, 같이 놀자!", "Papa, spielen wir zusammen!"],
    ["i", "그래, 뭐 하고 싶어?", "Gern, was möchtest du machen?", ["네, 뭐 하고 싶으세요?", "Ja, was möchten Sie machen?", "So spricht man mit Älteren und Fremden."], ["아니, 이제 자자.", "Nein, gehen wir jetzt schlafen.", "Am Spielplatz noch nicht."]],
    ["p", "공놀이! 아빠, 공 잡아!", "Ball spielen! Papa, fang den Ball!"],
    ["i", "잡았어! 뛰지 마, 조심해.", "Hab ihn! Nicht laufen, pass auf.", ["잡았어! 뛰자, 조심해.", "Hab ihn! Laufen wir, pass auf.", "-자 heißt „lass uns“. „Nicht!“ heißt -지 마."], ["잡았어! 뛰지 마세요, 조심하세요.", "Hab ihn! Bitte laufen Sie nicht, passen Sie auf.", "Zum eigenen Kind sagt man es vertraut: 뛰지 마, 조심해."]],
    ["p", "아빠, 배고파.", "Papa, ich habe Hunger."],
    ["i", "그럼 집에 가자. 간식 먹자.", "Dann gehen wir heim und essen eine Jause.", ["그럼 집에 가. 간식 먹어.", "Dann geh heim und iss eine Jause.", "So schickst du das Kind allein. Zusammen heißt es 가자, 먹자."], ["그럼 양치하자.", "Dann gehen wir Zähne putzen.", "Gegen Hunger hilft das nicht."]]
  ] },
  "a1-18": { titel: "Ist alles in Ordnung?", szene: "Eine Freundin merkt, dass du müde bist. Wütend bist du nicht.", st: "w", z: [
    ["p", "오늘 기분이 안 좋아요?", "Bist du heute schlecht drauf?"],
    ["i", "그냥 좀 피곤해요.", "Ich bin nur etwas müde.", ["그래서 좀 피곤해요.", "Deshalb bin ich etwas müde.", "그래서 (deshalb) braucht vorher einen Grund."], ["진짜 화났어요.", "Ich bin echt wütend.", "Wütend bist du nicht."]],
    ["p", "왜요? 일이 힘들어요?", "Warum? Ist die Arbeit anstrengend?"],
    ["i", "네, 요즘 스트레스를 많이 받아요.", "Ja, ich bin zurzeit sehr gestresst.", ["네, 요즘 스트레스를 많이 줘요.", "Ja, ich mache zurzeit viel Stress.", "Stress „bekommt“ man: 받다."], ["네, 요즘 너무 심심해요.", "Ja, mir ist zurzeit sehr langweilig.", "심심하다 heißt sich langweilen."]],
    ["p", "걱정하지 마세요. 같이 커피 마셔요.", "Mach dir keine Sorgen. Trinken wir einen Kaffee."],
    ["i", "좋아요. 고마워요. 벌써 기분이 좋아요.", "Gern. Danke. Ich bin gleich besser drauf.", ["저도 그렇게 생각해요.", "Das denke ich auch.", "Das passt zu einer Meinung. Auf eine Einladung sagt man 좋아요."], ["좋아요. 깜짝 놀랐어요.", "Gern. Ich bin erschrocken.", "놀라다 heißt erschrecken."]]
  ] },
  "a1-19": { titel: "Ein Kinoabend", szene: "Du willst mit Junho ins Kino. Am Samstag hast du schon etwas vor.", st: "m", z: [
    ["p", "이번 주말에 뭐 할 거예요?", "Was hast du dieses Wochenende vor?"],
    ["i", "아직 계획이 없어요. 같이 영화 볼까요?", "Noch nichts. Sollen wir einen Film schauen?", ["집에서 쉬었어요.", "Ich habe mich zu Hause ausgeruht.", "Für Pläne steht die Zukunft: 쉴 거예요."], ["아직 계획이 없어요. 같이 영화 봤어요?", "Noch nichts. Habt ihr zusammen einen Film gesehen?", "Ein Vorschlag endet auf -(으)ㄹ까요?"]],
    ["p", "좋아요! 토요일 어때요?", "Gern! Wie wäre Samstag?"],
    ["i", "토요일은 약속이 있어요. 일요일은 어때요?", "Samstag habe ich schon etwas vor. Wie wäre Sonntag?", ["토요일은 약속이 있어요. 그럼 그때 봐요.", "Samstag habe ich schon etwas vor. Dann bis dann.", "Zuerst absagen und dann „bis dann“ passt nicht zusammen."], ["네, 토요일에 꼭 갈게요.", "Ja, am Samstag komme ich sicher.", "Am Samstag hast du schon etwas vor."]],
    ["p", "일요일 괜찮아요. 몇 시에 만날까요?", "Sonntag passt. Um wie viel Uhr treffen wir uns?"],
    ["i", "세 시에 만나요. 제가 예약할게요.", "Um drei. Ich reserviere.", ["세 시간에 만나요. 제가 예약할게요.", "", "시간 ist die Dauer (drei Stunden), 시 die Uhrzeit."], ["삼 시에 만나요. 제가 예약할게요.", "", "Stunden zählt man mit der koreanischen Reihe: 세 시."]],
    ["p", "고마워요. 그럼 일요일에 봐요!", "Danke. Dann bis Sonntag!"]
  ] },
  "a1-20": { titel: "In der Apotheke", szene: "Seit gestern bist du erkältet.", st: "w", z: [
    ["p", "어디가 아프세요?", "Was fehlt Ihnen?"],
    ["i", "감기에 걸렸어요. 목이 아파요.", "Ich bin erkältet. Ich habe Halsweh.", ["감기가 있어요. 목이 나았어요.", "Es gibt eine Erkältung. Der Hals ist wieder gut.", "„Erkältet sein“ heißt 감기에 걸렸어요, 나았어요 heißt „ist geheilt“."], ["목을 다쳤어요. 응급실이 어디예요?", "Ich habe mich am Hals verletzt. Wo ist die Notaufnahme?", "Du bist nur erkältet."]],
    ["p", "언제부터 아프셨어요?", "Seit wann haben Sie das?"],
    ["i", "어제부터 아파요. 열도 있어요.", "Seit gestern. Ich habe auch Fieber.", ["어제까지 아파요.", "", "까지 heißt „bis“, 부터 „seit“."], ["내일부터 아파요.", "Ab morgen tut es weh.", "내일 heißt morgen."]],
    ["p", "이 약을 하루에 세 번 드세요.", "Nehmen Sie dieses Mittel dreimal am Tag."],
    ["i", "하루에 세 번이요? 네, 감사합니다.", "Dreimal am Tag? Gut, danke.", ["한 번에 세 개요? 네, 감사합니다.", "Drei auf einmal? Gut, danke.", "하루에 세 번 heißt „dreimal am Tag“. 한 번에 heißt „auf einmal“."], ["세 시에요? 네, 감사합니다.", "Um drei Uhr? Gut, danke.", "번 heißt „Mal“, 시 die Uhrzeit."]],
    ["p", "네. 빨리 나으세요.", "Genau. Gute Besserung."]
  ] },
  "a1-21": { titel: "Die Klimaanlage streikt", szene: "Du rufst den Vermieter an.", st: "a", z: [
    ["p", "여보세요?", "Hallo?"],
    ["i", "안녕하세요. 에어컨이 고장 났어요.", "Guten Tag. Die Klimaanlage ist kaputt.", ["안녕하세요. 에어컨을 고장 났어요.", "", "Das kaputte Gerät ist das Subjekt: 에어컨이."], ["안녕하세요. 에어컨을 꺼 주세요.", "Guten Tag. Schalten Sie bitte die Klimaanlage aus.", "끄다 heißt ausschalten."]],
    ["p", "다시 켜 봤어요?", "Haben Sie sie noch einmal eingeschaltet?"],
    ["i", "네, 켰어요. 그런데 안 돼요.", "Ja, habe ich. Aber sie geht nicht.", ["네, 껐어요. 그래서 안 돼요.", "Ja, ich habe sie ausgeschaltet. Deshalb geht sie nicht.", "끄다 heißt ausschalten, 켜다 einschalten."], ["네, 버렸어요.", "Ja, ich habe sie weggeworfen.", "버리다 heißt wegwerfen."]],
    ["p", "그럼 제가 오후에 갈게요.", "Dann komme ich am Nachmittag."],
    ["i", "감사합니다. 고칠 수 있어요?", "Danke. Kann man sie reparieren?", ["감사합니다. 고쳐도 돼요?", "Danke. Darf ich sie reparieren?", "-아도 돼요? bittet um Erlaubnis. „Können“ ist -(으)ㄹ 수 있어요?"], ["감사합니다. 고치지 마세요.", "Danke. Reparieren Sie sie nicht.", "Dann bliebe es heiß."]],
    ["p", "네, 걱정하지 마세요.", "Ja, machen Sie sich keine Sorgen."]
  ] },
  "a1-22": { titel: "Eine Hose kaufen", szene: "Du probierst eine Hose. Die erste ist zu klein.", st: "x", z: [
    ["p", "뭐 찾으세요?", "Was suchen Sie?"],
    ["i", "이 바지 입어 봐도 돼요?", "Darf ich diese Hose anprobieren?", ["이 바지 입어 주세요.", "Ziehen Sie bitte diese Hose an.", "Damit bittest du die Verkäuferin, sie anzuziehen."], ["이 바지 벗어도 돼요?", "Darf ich diese Hose ausziehen?", "벗다 heißt ausziehen."]],
    ["p", "네, 입어 보세요. 어때요?", "Ja, probieren Sie. Und, wie ist sie?"],
    ["i", "좀 작아요. 더 큰 사이즈 있어요?", "Etwas klein. Haben Sie eine größere Größe?", ["좀 작아요. 더 크다 사이즈 있어요?", "", "Vor dem Nomen bekommt das Eigenschaftswort -(으)ㄴ: 큰."], ["좀 작아요. 더 작은 사이즈 있어요?", "Etwas klein. Haben Sie eine kleinere Größe?", "작은 heißt klein, 큰 groß."]],
    ["p", "네, 여기 있어요.", "Ja, hier bitte."],
    ["i", "이건 잘 맞아요. 이걸로 할게요.", "Die passt gut. Die nehme ich.", ["이건 잘 맞아요. 환불해 주세요.", "Die passt gut. Ich möchte mein Geld zurück.", "환불 ist die Rückerstattung."], ["이건 품절이에요.", "Die ist ausverkauft.", "Das sagt das Personal."]]
  ] },
  "a1-23": { titel: "Ein Kompliment", szene: "Jemand lobt dein Koreanisch. Ein Wort kennst du nicht.", st: "m", z: [
    ["p", "한국어 잘하시네요!", "Sie können aber gut Koreanisch!"],
    ["i", "아니에요, 아직 멀었어요.", "Ach nein, da fehlt noch viel.", ["네, 정말 잘해요.", "Ja, ich bin wirklich gut.", "Das klingt unbescheiden. Üblich ist, das Lob abzuschwächen."], ["아니요, 집이 멀어요.", "Nein, mein Haus ist weit weg.", "Gemeint ist hier 아직 멀었어요: Es fehlt noch viel."]],
    ["p", "한국어를 왜 배우세요?", "Warum lernen Sie Koreanisch?"],
    ["i", "아내가 한국 사람이에요. 그래서 배우고 있어요.", "Meine Frau ist Koreanerin. Deshalb lerne ich es.", ["아내가 한국 사람이에요. 그런데 배우고 있어요.", "Meine Frau ist Koreanerin. Aber ich lerne es.", "Es ist ein Grund, also 그래서 (deshalb)."], ["아내가 한국 사람이에요. 그래서 가르치고 있어요.", "Meine Frau ist Koreanerin. Deshalb unterrichte ich es.", "가르치다 heißt unterrichten, 배우다 lernen."]],
    ["p", "발음이 자연스러워요.", "Ihre Aussprache ist natürlich."],
    ["i", "죄송해요, 이 단어가 무슨 뜻이에요?", "Entschuldigung, was bedeutet dieses Wort?", ["죄송해요, 이거 한국어로 뭐예요?", "Entschuldigung, wie heißt das auf Koreanisch?", "Damit fragst du nach dem koreanischen Wort. Nach der Bedeutung: 무슨 뜻이에요?"], ["죄송해요, 이 단어가 몇 개예요?", "Entschuldigung, wie viele Stück sind das?", "몇 개 fragt nach der Anzahl."]],
    ["p", "아주 좋다는 뜻이에요!", "Es heißt, dass sie sehr gut ist!"]
  ] },
  "a1-24": { titel: "Über Hobbys reden", szene: "Du spielst manchmal Gitarre, hast aber wenig Zeit.", st: "w", z: [
    ["p", "취미가 뭐예요?", "Was ist dein Hobby?"],
    ["i", "기타를 쳐요. 요리하는 것도 좋아해요.", "Ich spiele Gitarre. Ich koche auch gern.", ["기타를 놀아요. 요리하는 것도 좋아해요.", "", "Ein Instrument „schlägt“ man: 기타를 치다."], ["기타를 쳐요. 요리하다도 좋아해요.", "", "Aus dem Verb wird mit 는 것 ein Nomen: 요리하는 것."]],
    ["p", "와, 자주 쳐요?", "Oh, spielst du oft?"],
    ["i", "아니요, 가끔 쳐요. 시간이 별로 없어요.", "Nein, manchmal. Ich habe nicht viel Zeit.", ["아니요, 항상 쳐요.", "Nein, immer.", "항상 heißt immer."], ["아니요, 별로 쳐요.", "", "별로 braucht eine Verneinung: 별로 안 쳐요."]],
    ["p", "저는 피아노를 쳐요. 같이 연습할까요?", "Ich spiele Klavier. Wollen wir zusammen üben?"],
    ["i", "좋아요! 다음 주에 시간 있어요?", "Gern! Hast du nächste Woche Zeit?", ["좋아요! 지난주에 시간 있어요?", "Gern! Hast du letzte Woche Zeit?", "지난주 heißt letzte Woche."], ["좋아요! 피아노는 별로 안 좋아해요.", "Gern! Klavier mag ich nicht besonders.", "Das passt nicht zu einer Zusage."]]
  ] }
});
