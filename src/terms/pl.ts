import { EFFECTIVE, seller, type Prices, type TermsDoc } from './types';

// Regulamin: prawo polskie i unijne (ustawa o świadczeniu usług drogą elektroniczną, ustawa o prawach konsumenta, RODO).
export function termsPl(p: Prices): TermsDoc {
  const s = seller();
  return {
    title: 'Regulamin serwisu „Kod przeznaczenia”',
    lead: `Obowiązuje od ${EFFECTIVE}. Regulamin jest udostępniany bezpłatnie przed zawarciem umowy. Można go w każdej chwili zapisać lub wydrukować.`,
    sections: [
      { title: 'Sprzedawca i kontakt', items: [
        `Sprzedawcą i usługodawcą jest: ${s.name}, adres: ${s.address}${s.taxId ? `, ${s.taxId}` : ''} (dalej: „Sprzedawca”).`,
        `Kontakt, reklamacje i odstąpienie od umowy: ${s.email}.`,
        'Regulamin jest regulaminem w rozumieniu art. 8 ustawy z 18 lipca 2002 r. o świadczeniu usług drogą elektroniczną.',
      ] },
      { title: 'Co oferuje serwis', items: [
        `Serwis przygotowuje spersonalizowane dokumenty cyfrowe na podstawie daty urodzenia: 2 analizy osobiste — ${p.reports}; planer roczny „Droga do celu” — ${p.planner}; analizę dopasowania pary — ${p.compat}.`,
        'Dokument można przeczytać w przeglądarce, pobrać jako plik PDF i wydrukować. Nie wysyłamy produktów fizycznych.',
        'Obliczenia wykonuje algorytm, a teksty powstają automatycznie z użyciem sztucznej inteligencji (AI). Nie przygotowuje ich człowiek.',
        'Treści mają charakter informacyjno-rozrywkowy. Numerologia nie jest nauką, a dokumenty nie są prognozą zdarzeń ani poradą medyczną, psychologiczną, prawną lub finansową. Nie gwarantujemy osiągnięcia określonych rezultatów.',
      ] },
      { title: 'Wymagania techniczne', items: [
        'Potrzebne są: urządzenie z dostępem do internetu, aktualna przeglądarka z włączoną obsługą JavaScript i pamięcią lokalną oraz program do otwierania plików PDF.',
        'Zabronione jest dostarczanie przez użytkownika treści o charakterze bezprawnym oraz działania zakłócające pracę serwisu.',
      ] },
      { title: 'Zamówienie, cena i płatność', items: [
        'Umowa zostaje zawarta z chwilą potwierdzenia płatności. Kupować mogą osoby pełnoletnie; osoby niepełnoletnie — za zgodą rodzica lub opiekuna.',
        'Płatność jest jednorazowa, bez abonamentu i bez automatycznego odnawiania. Obsługuje ją Stripe; Sprzedawca nie otrzymuje pełnych danych karty.',
        'Ceny podane są w euro. Łączną kwotę do zapłaty, wraz z podatkami, widać na stronie płatności przed jej zatwierdzeniem. Jeśli Stripe zaproponuje zapłatę w innej walucie, pokaże kurs i opłatę za przewalutowanie; można wtedy wybrać euro.',
        'Zapłata nie wymaga założenia konta w serwisie.',
      ] },
      { title: 'Dostarczenie dokumentu', items: [
        'Po płatności następuje przekierowanie do formularza. Po jego wypełnieniu dokument powstaje zwykle w ciągu kilku minut i od razu pojawia się na ekranie.',
        'Dokumenty zapisują się w pamięci przeglądarki na urządzeniu kupującego. Po wyczyszczeniu danych przeglądarki lub zmianie urządzenia mogą być niedostępne, dlatego zalecamy od razu pobrać PDF.',
        'Pobranie PDF z zapisanego dokumentu jest możliwe przez rok od jego utworzenia.',
        'Jeżeli dokument nie powstał z przyczyn technicznych, prosimy o kontakt: dostarczymy go albo zwrócimy pieniądze.',
      ] },
      { title: 'Prawo odstąpienia od umowy', items: [
        'Konsument może odstąpić od umowy bez podania przyczyny w ciągu 14 dni od jej zawarcia. Wystarczy wysłać oświadczenie na adres e-mail Sprzedawcy przed upływem tego terminu, na przykład według wzoru na końcu regulaminu.',
        'Potwierdzimy otrzymanie oświadczenia i zwrócimy wszystkie otrzymane płatności niezwłocznie, nie później niż w ciągu 14 dni, tym samym sposobem płatności, chyba że konsument zgodzi się na inny. Zwrot nic nie kosztuje.',
        'Prawo to wygasa po dostarczeniu dokumentu tylko wtedy, gdy przed rozpoczęciem jego tworzenia konsument wyraźnie zgodził się na natychmiastowe wykonanie, został poinformowany o utracie prawa odstąpienia, przyjął to do wiadomości i otrzymał wymagane prawem potwierdzenie (art. 38 ust. 1 pkt 1 i 13 ustawy o prawach konsumenta).',
        'Jeżeli którykolwiek z tych warunków nie został spełniony, prawo odstąpienia przysługuje także po otrzymaniu dokumentu.',
        'Te same prawa ma osoba fizyczna, która zawiera umowę związaną ze swoją działalnością gospodarczą, jeśli umowa nie ma dla niej charakteru zawodowego.',
      ] },
      { title: 'Zgodność z umową i reklamacje', items: [
        'Sprzedawca odpowiada za zgodność treści cyfrowej z umową na zasadach określonych w rozdziale 5b ustawy o prawach konsumenta.',
        'Jeżeli dokument jest niezgodny z umową, na przykład niepełny, w innym języku lub oparty na innej dacie niż podana, można żądać doprowadzenia go do zgodności, a w przypadkach przewidzianych ustawą — obniżenia ceny lub odstąpienia od umowy.',
        'Reklamację można wysłać na adres e-mail Sprzedawcy. Prosimy podać e-mail użyty przy płatności, opis problemu i oczekiwane rozwiązanie.',
        'Odpowiadamy w ciągu 14 dni od otrzymania reklamacji. Brak odpowiedzi w tym terminie oznacza uznanie reklamacji konsumenta.',
      ] },
      { title: 'Dane osobowe (RODO)', items: [
        'Administratorem danych jest Sprzedawca. Kontakt w sprawach danych — pod adresem e-mail podanym w regulaminie.',
        'Przetwarzamy: imię, datę urodzenia, cel i odpowiedzi podane w formularzu, a w analizie dopasowania także imię i datę urodzenia drugiej osoby; ponadto dane płatności (e-mail, kwota, status, identyfikator), oznaczenie źródła wejścia na stronę oraz dane techniczne.',
        'Cele i podstawy: wykonanie umowy (art. 6 ust. 1 lit. b RODO); obowiązki podatkowe i rachunkowe (lit. c); bezpieczeństwo, statystyka odwiedzin, obsługa roszczeń oraz przygotowanie dokumentu z danymi osoby trzeciej na zlecenie kupującego (lit. f — prawnie uzasadniony interes).',
        'Odbiorcy: Stripe (płatności), Vercel (hosting i statystyka odwiedzin bez plików cookie), Anthropic (model AI, który tworzy tekst), Google (czcionki; otrzymuje adres IP) oraz podmioty uprawnione z mocy prawa.',
        'Dane mogą być przekazywane poza Europejski Obszar Gospodarczy, w tym do USA, na podstawie mechanizmów z rozdziału V RODO, takich jak decyzja o adekwatności lub standardowe klauzule umowne. Informacje o zabezpieczeniach można otrzymać na żądanie.',
        'Serwis nie prowadzi własnej bazy gotowych dokumentów: zapisują się one na urządzeniu kupującego. Dane płatności przechowujemy przez okres wymagany przepisami podatkowymi i do przedawnienia roszczeń. Dostawcy przechowują dane techniczne przez okresy określone w ich zasadach.',
        'Przysługuje prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz sprzeciwu, a także skargi do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stanisława Moniuszki 1A, 00-014 Warszawa).',
        'Podanie danych jest dobrowolne, ale bez nich nie da się przygotować dokumentu. Nie podejmujemy wobec użytkowników zautomatyzowanych decyzji wywołujących skutki prawne.',
        'Dane dziecka może podać wyłącznie rodzic lub opiekun. Dane drugiej osoby należy podawać za jej wiedzą. Prosimy nie wpisywać w formularzu informacji o zdrowiu ani innych danych wrażliwych.',
      ] },
      { title: 'Pamięć przeglądarki', items: [
        'Serwis nie używa reklamowych plików cookie. W pamięci lokalnej przeglądarki zapisuje język, dane wpisane do formularza, identyfikator płatności, gotowe dokumenty i oznaczenie źródła wejścia (używane przez 30 dni).',
        'Zapisy te można usunąć w ustawieniach przeglądarki. Razem z nimi znikną zapisane dokumenty.',
      ] },
      { title: 'Prawa autorskie', items: [
        'Zakupiony dokument można bez ograniczeń czasowych czytać, drukować i przechowywać na własny użytek oraz pokazać bliskim. Odsprzedaż, publikowanie całości i wykorzystywanie szablonów serwisu do celów komercyjnych wymaga zgody Sprzedawcy.',
      ] },
      { title: 'Spory i prawo właściwe', items: [
        'Do umowy stosuje się prawo polskie. Konsument mieszkający w innym państwie zachowuje ochronę, którą dają mu bezwzględnie obowiązujące przepisy tego państwa.',
        'Konsument może bezpłatnie zwrócić się o pomoc do powiatowego (miejskiego) rzecznika konsumentów, wojewódzkiego inspektora Inspekcji Handlowej lub Europejskiego Centrum Konsumenckiego. Korzystanie z pozasądowych metod rozwiązywania sporów jest dobrowolne.',
        'Spory rozstrzyga sąd właściwy według przepisów. Regulamin nie ogranicza prawa konsumenta do wyboru sądu, który przyznaje mu ustawa.',
      ] },
      { title: 'Zmiany regulaminu', items: [
        'Do każdej umowy stosuje się wersję regulaminu obowiązującą w chwili zakupu. Późniejsze zmiany nie wpływają na już zawarte umowy.',
        'Żadne postanowienie regulaminu nie wyłącza ani nie ogranicza praw konsumenta wynikających z przepisów prawa. W razie sprzeczności stosuje się przepisy.',
      ] },
    ],
    form: {
      title: 'Wzór odstąpienia od umowy',
      hint: 'Formularz można wypełnić i odesłać tylko w przypadku chęci odstąpienia od umowy. Jego użycie nie jest obowiązkowe.',
      lines: [`Adresat: ${s.name}, ${s.address}, ${s.email}`, 'Niniejszym informuję o moim odstąpieniu od umowy o dostarczenie: … (nazwa dokumentu)', 'Data zawarcia umowy: …', 'Imię i nazwisko konsumenta: …', 'Adres konsumenta: …', 'E-mail użyty przy płatności: …', 'Data: …', 'Podpis (tylko w wersji papierowej): …'],
    },
    print: 'Zapisz lub wydrukuj',
    back: 'Wróć na stronę główną',
  };
}
