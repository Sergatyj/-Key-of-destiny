// Polskie wersje interpretacji według metody Syucai (psychologia liczb).
// Struktura i klucze w pełni odpowiadają oryginałom w suicai.ts oraz planner.ts.

import type { NumberMeaning, ReportKind, MISSION, DIGIT, PERSONAL_YEAR, CHILD, PURPOSE, YEAR_AREAS } from './suicai.js';
import type { SPHERES } from './planner.js';

export const CONSCIOUSNESS_PL: Record<number, NumberMeaning> = {
  1: {
    title: 'Lider',
    planet: 'Słońce',
    short: 'Inicjatywa, wola i umiejętność prowadzenia innych.',
    text: 'Jesteś osobą czynu: podejmujesz decyzje szybciej niż inni i w naturalny sposób bierzesz na siebie odpowiedzialność. Ludzi przyciąga Twoja pewność siebie, a sprawdzone ścieżki dają Ci oparcie.',
    shadow: 'Kategoryczność i chęć kontrolowania wszystkiego. Ucz się słuchać innych — to pomnaża Twoją siłę.',
  },
  2: {
    title: 'Dyplomata',
    planet: 'Księżyc',
    short: 'Empatia, wrażliwość i talent do łączenia ludzi.',
    text: 'Subtelnie wyczuwasz nastroje ludzi i potrafisz znaleźć słowa, które godzą. Twoja siła tkwi w relacjach, partnerstwie i trosce. Przy Tobie ludzie czują spokój.',
    shadow: 'Wątpliwości i zależność od cudzej opinii. Ufaj swojej intuicji — rzadko się myli.',
  },
  3: {
    title: 'Analityk',
    planet: 'Jowisz',
    short: 'Wiedza, strategia i umiejętność dostrzegania systemu.',
    text: 'Myślisz w sposób uporządkowany, lubisz dociekać, „jak to działa”, i widzisz kilka kroków naprzód. Inni ufają Twoim radom, a wiedzę potrafisz zamieniać w rezultaty.',
    shadow: 'Skłonność do utykania w analizach i do kategorycznych sądów. Działaj, nawet jeśli plan nie jest idealny w 100%.',
  },
  4: {
    title: 'Poszukiwacz prawdy',
    planet: 'Rahu',
    short: 'Niestandardowe spojrzenie i dążenie do sprawiedliwości.',
    text: 'Widzisz to, co ukryte przed innymi, i nie boisz się iść pod prąd. Twoim darem jest znajdowanie nowych rozwiązań i otwieranie ludziom oczu na prawdę.',
    shadow: 'Podejrzliwość i bunt dla samego buntu. Kieruj energię na tworzenie, a nie na niszczenie.',
  },
  5: {
    title: 'Komunikator',
    planet: 'Merkury',
    short: 'Kontakt z ludźmi, lekkość i bystry umysł.',
    text: 'Łatwo nawiązujesz znajomości, szybko się uczysz i umiesz przekonywać do pomysłów. Informacja, negocjacje, nauka i podróże — to Twój żywioł.',
    shadow: 'Szybko się zapalasz i równie szybko stygniesz. Doprowadzaj rozpoczęte sprawy do końca — a sukces stanie się trwały.',
  },
  6: {
    title: 'Twórca',
    planet: 'Wenus',
    short: 'Piękno, smak i tworzenie.',
    text: 'Czujesz harmonię i umiesz upiększać świat: w domu, w relacjach, w pracy. Masz naturalny gust i mądrość, dlatego inni przychodzą do Ciebie po radę.',
    shadow: 'Perfekcjonizm i skłonność do urazy. Odpuszczaj przeszłość — tak robi się miejsce na nowe.',
  },
  7: {
    title: 'Zdobywca',
    planet: 'Ketu',
    short: 'Siła ducha, tempo i umiejętność pokonywania kryzysów.',
    text: 'Tam, gdzie inni się poddają, Ty dopiero zaczynasz. Działasz szybko, łatwo się dostosowujesz i umiesz znaleźć wyjście z każdej sytuacji.',
    shadow: 'Nadmierna powaga i chaos w sprawach. Wnieś do życia więcej zabawy i porządku — a energia przestanie się rozpraszać.',
  },
  8: {
    title: 'Mistrz w swoim fachu',
    planet: 'Saturn',
    short: 'Odpowiedzialność, dyscyplina i realizm.',
    text: 'Można na Tobie polegać, nie boisz się pracy i umiesz budować na długo. Twoje rezultaty to systematyczność i wytrwałość, a dane słowo jest dla Ciebie święte.',
    shadow: 'Pracoholizm i totalna kontrola. Dbaj o siebie tak samo jak o swoje sprawy.',
  },
  9: {
    title: 'Wojownik w służbie ludziom',
    planet: 'Mars',
    short: 'Energia, odwaga i służenie ludziom.',
    text: 'Działasz szybko i zdecydowanie, umiesz chronić i inspirować. Twoja siła ujawnia się, gdy działasz w imię wielkiej idei i pomagasz innym.',
    shadow: 'Porywczość i nawyk myślenia o sobie na końcu. Regeneruj siły na czas.',
  },
};

export const MISSION_PL: typeof MISSION = {
  1: { title: 'Prowadzić innych', text: 'Twoją misją jest przecierać szlaki: tworzyć własne przedsięwzięcie, kierować, wyznaczać kierunek.', paths: 'własny biznes, zarządzanie, projekty, w których grasz rolę autora i lidera' },
  2: { title: 'Łączyć ludzi', text: 'Twoją misją są relacje: godzić, wspierać, tworzyć sojusze i zespoły.', paths: 'psychologia, HR, usługi, partnerstwa, praca z klientami, rodzina' },
  3: { title: 'Uczyć i wyjaśniać', text: 'Twoją misją jest wiedza: analizować, porządkować i przekazywać doświadczenie.', paths: 'mentoring, nauczanie, analityka, konsulting, praca ekspercka' },
  4: { title: 'Odkrywać nowe', text: 'Twoją misją są niestandardowe rozwiązania: odnajdywać ukryte, zmieniać zasady, tworzyć niezwykłe rzeczy.', paths: 'technologie, badania, branże kreatywne, reformy, wszystko, co nowe i niezwykłe' },
  5: { title: 'Nieść idee światu', text: 'Twoją misją są intelekt i komunikacja: szerzyć informację, inspirować słowem.', paths: 'media, marketing, sprzedaż, blog, negocjacje, podróże' },
  6: { title: 'Tworzyć piękno', text: 'Twoją misją jest twórczość: tworzyć to, co czyni życie ludzi piękniejszym i bardziej harmonijnym.', paths: 'design, sztuka, branża beauty, wnętrza, moda, kulinaria' },
  7: { title: 'Pokonywać kryzysy', text: 'Twoją misją jest dyscyplina ducha: przechodzić przez trudności i pokazywać innym drogę.', paths: 'zarządzanie kryzysowe, sport, praktyki rozwoju osobistego, kierunki duchowe' },
  8: { title: 'Budować na długo', text: 'Twoją misją są praca i tworzenie: budować systemy, rodziny i dzieła, które służą latami.', paths: 'zarządzanie, finanse, produkcja, nieruchomości, mistrzostwo w dowolnym fachu' },
  9: { title: 'Służyć idei', text: 'Twoją misją jest wielka idea: pomagać, prowadzić i zmieniać życie wielu ludzi na lepsze.', paths: 'projekty społeczne, medycyna, mentoring, działalność społeczna' },
};

export const DIGIT_PL: typeof DIGIT = {
  1: { name: 'Wola i „Ja”', present: 'jest wewnętrzny kręgosłup i umiejętność zaznaczenia siebie', strong: 'silna wola, cechy przywódcze, ważne, by nie wywierać presji na innych', missing: 'warto rozwijać pewność siebie i umiejętność obrony własnego zdania' },
  2: { name: 'Energia i uczucia', present: 'dobry zapas energii i wrażliwość na ludzi', strong: 'dużo energii i empatii, potrzebne regularne „rozładowanie” — sport, twórczość', missing: 'energię trzeba oszczędzać i uzupełniać: sen, natura, życzliwi ludzie' },
  3: { name: 'Poznanie i porządek', present: 'zainteresowanie wiedzą i umiejętność zaprowadzania porządku', strong: 'analityczny umysł, pociąg do nauki i precyzji', missing: 'warto uczyć się planowania i przekuwać wiedzę w praktykę' },
  4: { name: 'Ciało i wytrzymałość', present: 'niezła wytrzymałość i kontakt z ciałem', strong: 'mocne zdrowie i duża zdolność do pracy', missing: 'trzeba troskliwie dbać o zdrowie i rytm dnia' },
  5: { name: 'Intuicja i logika', present: 'jest wyczucie i umiejętność przewidywania sytuacji', strong: 'silna intuicja, talent strategiczny i „wyczucie” ludzi', missing: 'warto rozwijać logikę i wsłuchiwać się w głos wewnętrzny' },
  6: { name: 'Kunszt i praca', present: 'zręczne ręce i zdolność do wytrwałej pracy', strong: 'mistrzostwo w swoim fachu, zamiłowanie do pracy rękami', missing: 'rezultat przychodzi dzięki systemowi i małym codziennym krokom' },
  7: { name: 'Szczęście i talent', present: 'jest wrodzony talent i „anioł stróż”', strong: 'duży talent i szczęście — ważne, by ich nie zmarnować', missing: 'szczęście przychodzi przez pracę i wdzięczność — talent ujawnia się w działaniu' },
  8: { name: 'Obowiązek i troska', present: 'poczucie odpowiedzialności i gotowość do pomocy', strong: 'ogromna odpowiedzialność, solidność i troskliwość', missing: 'warto uczyć się brać odpowiedzialność i dotrzymywać słowa' },
  9: { name: 'Umysł i pamięć', present: 'dobra pamięć i jasny umysł', strong: 'bystry umysł i zdolność szybkiego chwytania sedna', missing: 'pamięć i umysł rozwijają czytanie, nauka i trening uwagi' },
};

export const PERSONAL_YEAR_PL: typeof PERSONAL_YEAR = {
  1: { title: 'Rok nowych początków', text: 'Start nowego dziewięcioletniego cyklu. Wszystko, co teraz zaczniesz, będzie rosło przez kilka lat. Czas odważnych decyzji, nowych projektów i samodzielności.', focus: ['uruchamiać nowe rzeczy', 'stawiać wielkie cele', 'wykazywać inicjatywę'] },
  2: { title: 'Rok partnerstwa', text: 'Rok relacji, sojuszy i cierpliwości. Rezultaty przychodzą dzięki ludziom i współpracy. Dobry czas dla rodziny, miłości i projektów zespołowych.', focus: ['umacniać relacje', 'dogadywać się', 'dbać o zasoby emocjonalne'] },
  3: { title: 'Rok wyrażania siebie', text: 'Rok twórczości, kontaktów i wzrostu. Inni będą Cię zauważać — pokazuj siebie, ucz się, dziel się wiedzą. Sprzyja nauce i publicznym wystąpieniom.', focus: ['uczyć się i uczyć innych', 'pokazywać siebie', 'poszerzać krąg znajomych'] },
  4: { title: 'Rok fundamentów', text: 'Rok porządku, systemu i pracy. Czas budować solidną bazę: finanse, zdrowie, dom, procesy w firmie. Wysiłek tego roku zwróci się z nawiązką.', focus: ['zaprowadzać porządek', 'wzmacniać zdrowie', 'budować system'] },
  5: { title: 'Rok zmian', text: 'Dynamiczny rok ruchu, podróży i nieoczekiwanych możliwości. Zachowaj elastyczność — zmiany prowadzą ku lepszemu, jeśli nie trzymasz się kurczowo starego.', focus: ['próbować nowego', 'podróżować', 'zachowywać elastyczność'] },
  6: { title: 'Rok miłości i domu', text: 'Rok rodziny, piękna i odpowiedzialności za bliskich. Sprzyja relacjom, narodzinom dzieci, urządzaniu domu i projektom twórczym.', focus: ['troszczyć się o bliskich', 'tworzyć piękno', 'wprowadzać harmonię w relacje'] },
  7: { title: 'Rok mądrości', text: 'Rok wewnętrznego wzrostu, analizy i duchowych poszukiwań. Mniej pośpiechu — więcej głębi. Doskonały czas na naukę, praktyki i przemyślenie celów.', focus: ['uczyć się i analizować', 'regenerować siły', 'słuchać intuicji'] },
  8: { title: 'Rok siły i pieniędzy', text: 'Rok materialnych rezultatów, kariery i wpływu. Wszystko, co budujesz od lat, zaczyna przynosić owoce. Czas zwiększać skalę i brać odpowiedzialność.', focus: ['zwiększać dochód', 'brać odpowiedzialność', 'zarządzać zasobami'] },
  9: { title: 'Rok domykania', text: 'Finał dziewięcioletniego cyklu. Czas podsumować, odpuścić to, co zbędne, i zrobić miejsce na nowe. Sprzyja pomaganiu ludziom i dobroczynności.', focus: ['kończyć rozpoczęte sprawy', 'odpuszczać to, co zbędne', 'dzielić się i pomagać'] },
};

export const CHILD_PL: typeof CHILD = {
  1: { talents: 'przywództwo, samodzielność, sportowy charakter', develop: ['sporty zespołowe z rolą kapitana', 'szachy i gry strategiczne', 'wystąpienia publiczne'], approach: 'Dawaj prawo wyboru i obszar odpowiedzialności. Rozkazy wywołują sprzeciw, a zaufanie — chęć bycia najlepszym.', careers: 'przedsiębiorca, menedżer, sportowiec, organizator' },
  2: { talents: 'empatia, muzykalność, umiejętność przyjaźni', develop: ['muzyka i śpiew', 'teatr i taniec', 'wolontariat i praca ze zwierzętami'], approach: 'Dla dziecka ważne jest poczucie bezpieczeństwa emocjonalnego. Chwal za starania, nie tylko za wynik, i nie porównuj z innymi.', careers: 'psycholog, pedagog, lekarz, dyplomata, specjalista HR' },
  3: { talents: 'ciekawość świata, logika, głód wiedzy', develop: ['robotyka i programowanie', 'kółka matematyczne', 'czytanie i encyklopedie'], approach: 'Odpowiadaj na pytania poważnie i podsuwaj źródła wiedzy. Wyjaśniaj „dlaczego”, a nie tylko „trzeba”.', careers: 'analityk, naukowiec, inżynier, wykładowca, specjalista IT' },
  4: { talents: 'niestandardowe myślenie, wynalazczość, poczucie sprawiedliwości', develop: ['konstruowanie i eksperymenty', 'sztuki plastyczne', 'debaty i praca projektowa'], approach: 'Nie łam „inności” — ukierunkowuj ją. Tłumacz sens zasad, a bunt zamieni się w wynalazki.', careers: 'wynalazca, badacz, projektant, prawnik, innowator IT' },
  5: { talents: 'towarzyskość, bystry umysł, języki', develop: ['języki obce', 'dziennikarstwo, blogowanie, retoryka', 'podróże i wycieczki'], approach: 'Potrzebne są różnorodność i ruch. Ucz kończyć sprawy małymi krokami i świętujcie każdą metę.', careers: 'marketer, dziennikarz, tłumacz, producent, menedżer' },
  6: { talents: 'gust, twórczość, troska o piękno', develop: ['rysunek i design', 'muzyka i taniec', 'gotowanie i rękodzieło'], approach: 'Stwórz piękną i spokojną przestrzeń. Dziecko jest wrażliwe na krytykę — mów łagodnie i konkretnie.', careers: 'projektant, artysta, architekt, stylista, restaurator' },
  7: { talents: 'odwaga, szybkość, siła ducha', develop: ['sztuki walki i sporty ekstremalne', 'turystyka i survival', 'joga i praktyki oddechowe'], approach: 'Dziecko potrzebuje energii i wyzwań. Dawaj trudne zadania i ucz porządku przez zabawę.', careers: 'ratownik, sportowiec, menedżer kryzysowy, podróżnik, trener' },
  8: { talents: 'odpowiedzialność, wytrwałość, praktyczność', develop: ['klocki konstrukcyjne i modelarstwo', 'edukacja finansowa dla dzieci', 'sport z jasnym systemem treningów'], approach: 'Chwal za solidność, ale pilnuj, by dziecko nie brało na siebie zbyt wiele. Ucz odpoczywać.', careers: 'finansista, menedżer, inżynier, budowniczy, prawnik' },
  9: { talents: 'energia, odwaga, chęć pomagania', develop: ['aktywny sport i sztuki walki', 'obozy liderskie i harcerstwo', 'medycyna i biologia dla dzieci'], approach: 'Kieruj energię na sport i dobre uczynki. Ucz panować nad złością przez ruch i oddech.', careers: 'lekarz, żołnierz, ratownik, lider społeczny, trener' },
};

export const PURPOSE_PL: typeof PURPOSE = {
  1: { purpose: 'Przecierać nowe szlaki i prowadzić ludzi za sobą — iść przodem tam, gdzie inni jeszcze się wahają.', realize: 'Własna firma, rola kierownicza, autorskie projekty, w których to Ty podejmujesz decyzje.', skills: ['przywództwo i zarządzanie zespołem', 'podejmowanie decyzji w warunkach niepewności', 'wystąpienia publiczne', 'delegowanie'], learn: ['zarządzanie i przedsiębiorczość', 'sztuka przemawiania', 'planowanie strategiczne'] },
  2: { purpose: 'Łączyć ludzi, tworzyć sojusze i harmonię — tam, gdzie jesteś, ludzie zaczynają się dogadywać.', realize: 'Praca z ludźmi: doradztwo, usługi, partnerstwa, społeczności, projekty rodzinne.', skills: ['aktywne słuchanie i empatia', 'negocjacje i mediacje', 'stawianie własnych granic', 'praca zespołowa'], learn: ['psychologia i coaching', 'techniki negocjacji', 'inteligencja emocjonalna'] },
  3: { purpose: 'Poznawać świat i przekazywać wiedzę — zamieniać złożone w zrozumiałe.', realize: 'Praca ekspercka, nauczanie, analityka, konsulting, autorskie kursy.', skills: ['myślenie systemowe', 'umiejętność prostego wyjaśniania', 'analiza danych', 'przekuwanie pomysłów w praktykę'], learn: ['pedagogika i metodyka nauczania', 'analityka i badania', 'tworzenie kursów online'] },
  4: { purpose: 'Odkrywać nowe i zmieniać reguły gry — widzieć to, co ukryte przed innymi.', realize: 'Innowacje, technologie, badania, branże kreatywne, reformy.', skills: ['wynalazczość i szukanie niestandardowych rozwiązań', 'myślenie krytyczne', 'doprowadzanie pomysłów do rezultatu', 'konstruktywne wyrażanie sprzeciwu'], learn: ['technologie i IT', 'design thinking', 'metody badawcze'] },
  5: { purpose: 'Nieść idee i informacje w świat — inspirować słowem i łączyć znaczenia.', realize: 'Media, marketing, sprzedaż, blog, szkolenia, podróże, projekty międzynarodowe.', skills: ['copywriting i storytelling', 'sprzedaż i negocjacje', 'dyscyplina i kończenie spraw', 'networking'], learn: ['marketing i marka osobista', 'języki obce', 'dziennikarstwo i wideo'] },
  6: { purpose: 'Tworzyć piękno i harmonię — czynić życie ludzi piękniejszym i przytulniejszym.', realize: 'Twórczość, design, branża beauty, wnętrza, moda, kulinaria, wartości rodzinne.', skills: ['zmysł artystyczny i poczucie stylu', 'zarabianie na twórczości', 'spokojne podejście do krytyki', 'troska o siebie'], learn: ['design i sztuki wizualne', 'biznes dla osób twórczych', 'psychologia relacji'] },
  7: { purpose: 'Przechodzić przez kryzysy i pokazywać drogę innym — być oparciem, gdy jest trudno.', realize: 'Zarządzanie kryzysowe, sport, praktyki rozwoju osobistego, mentoring, kierunki duchowe.', skills: ['odporność na stres', 'samodyscyplina i porządek w sprawach', 'umiejętność odpoczynku i regeneracji', 'mentoring'], learn: ['praktyki uważności i praca z ciałem', 'zarządzanie kryzysowe', 'coaching i mentoring'] },
  8: { purpose: 'Budować na długo — tworzyć systemy, firmy i rodziny, które służą latami.', realize: 'Zarządzanie, finanse, produkcja, nieruchomości, mistrzostwo w dowolnym fachu.', skills: ['zarządzanie finansami', 'budowanie systemów i procesów', 'delegowanie zamiast kontroli', 'równowaga pracy i odpoczynku'], learn: ['wiedza finansowa i inwestycje', 'zarządzanie operacyjne', 'zarządzanie czasem'] },
  9: { purpose: 'Służyć wielkiej idei — pomagać, chronić i zmieniać życie wielu ludzi na lepsze.', realize: 'Projekty społeczne, medycyna, mentoring, działalność społeczna, dobroczynność.', skills: ['przywództwo w dużych projektach', 'panowanie nad emocjami i gniewem', 'troska o własne zasoby', 'inspirowanie zespołu'], learn: ['przedsiębiorczość społeczna', 'medycyna, psychologia lub pedagogika', 'zarządzanie projektami'] },
};

export const YEAR_AREAS_PL: typeof YEAR_AREAS = {
  1: { money: 'Czas uruchamiać nowe źródła dochodu. Pieniądze przychodzą dzięki inicjatywie i samodzielnym decyzjom.', love: 'Nowe znajomości i świeże spojrzenie na relacje. Single mają szansę spotkać osobę, z którą zacznie się nowy etap.', health: 'Dużo energii na start. Dobry rok, by zacząć uprawiać sport lub wprowadzić nowy rytm dnia.' },
  2: { money: 'Dochód rośnie dzięki partnerstwom i porozumieniom. Nie przyspieszaj wydarzeń — pieniądze przychodzą do cierpliwych.', love: 'Rok relacji: zbliżenie, związki, pojednania. Dobry czas na poważne decyzje w parze.', health: 'Dbaj o układ nerwowy i zasoby emocjonalne. Ważne są sen i spokojny rytm.' },
  3: { money: 'Pieniądze przez wiedzę, kontakty i widoczność. Sprzyja nauce, która się zwróci.', love: 'Lekkość, flirt, nowi ludzie. Mów otwarcie o uczuciach — zostaną wysłuchane.', health: 'Uważaj na rozpraszanie sił. Pomogą twórcze hobby i ruch.' },
  4: { money: 'Rok fundamentu finansowego: porządek w pieniądzach, oszczędności, systematyczny wzrost dochodu.', love: 'Stabilność i wspólna codzienność. Wzmacniaj zaufanie — stanie się podstawą przyszłości.', health: 'Rok na uporządkowanie zdrowia: badania, rytm dnia, regularny sport.' },
  5: { money: 'Nieoczekiwane możliwości i zmiany w dochodach. Zachowaj elastyczność i nie trzymaj się kurczowo starego.', love: 'Dynamika i nowość. Podróże we dwoje odświeżą związek; singli czekają barwne spotkania.', health: 'Nie przeciążaj się tempem. Ważne są odpoczynek i zmiana otoczenia.' },
  6: { money: 'Pieniądze przez troskę, piękno i rodzinę. Sprzyja inwestowaniu w dom i bliskich.', love: 'Jeden z najlepszych lat dla miłości, małżeństwa i rodziny. Harmonia w domu to Twój główny zasób.', health: 'Troszcz się o siebie tak samo jak o innych. Uroda i zdrowie idą w parze.' },
  7: { money: 'Rok przewartościowania: mniej pośpiechu, więcej strategii. Inwestuj w wiedzę i umiejętności.', love: 'Głębia zamiast ilości. Czas zrozumieć, czego naprawdę chcesz w relacjach.', health: 'Potrzebne są regeneracja, cisza i praktyki. Nie ignoruj sygnałów zmęczenia.' },
  8: { money: 'Jeden z najbardziej dochodowych lat cyklu: wzrost dochodu, kariera, duże projekty.', love: 'Relacje wymagają uwagi na tle pracy. Nie zapominaj o bliskich w pogoni za wynikiem.', health: 'Duże obciążenie — planuj odpoczynek z wyprzedzeniem, by uniknąć wypalenia.' },
  9: { money: 'Rok domykania: spłacaj długi i kończ stare projekty, rób miejsce na nowy dochód.', love: 'Odpuszczanie tego, co dobiegło końca. Szczerość i wybaczenie otwierają drogę nowemu.', health: 'Czas oczyszczenia i odpoczynku. Zakończ rok z zapasem sił, a nie na ostatnim oddechu.' },
};

export const REPORT_QUESTIONS_PL: Record<ReportKind, string[]> = {
  self: [
    'Kim jestem i na czym polega moja supermoc',
    'Moja misja',
    'Moje przeznaczenie',
    'Czym się zajmować, aby się spełniać',
    'Jakie umiejętności rozwijać',
    'Czego się uczyć, aby wypełnić misję',
    'Mocne strony i co warto uzupełnić według matrycy',
    'Co mnie czeka w roku prognozy: najważniejsze',
    'Prognoza na rok: pieniądze i kariera',
    'Prognoza na rok: relacje i miłość',
    'Prognoza na rok: zdrowie i energia',
    'Prognoza według pór roku i najlepsze miesiące',
    'Najważniejsze rady na rok',
  ],
  child: [
    'Charakter i naturalne talenty dziecka',
    'Misja i przeznaczenie dziecka',
    'Co rozwijać: kółka, zajęcia, hobby',
    'Jak rozmawiać i motywować',
    'Na co powinni zwrócić uwagę rodzice',
    'Zawody przyszłości, które będą pasować',
    'Prognoza dla dziecka na rok',
  ],
};

export const SPHERES_PL: Record<keyof typeof SPHERES, string> = {
  money: 'Pieniądze i dochód',
  business: 'Własny biznes',
  career: 'Kariera',
  relationships: 'Relacje i rodzina',
  health: 'Zdrowie i ciało',
  growth: 'Rozwój osobisty',
  other: 'Inne',
};

export const MONTHS_PL: string[] = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
