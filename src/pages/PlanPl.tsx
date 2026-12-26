import { useEffect, useState } from 'react';
import { defaultTargetYear } from '../../shared/suicai';
import { PLANNER_PRICE, paymentUrl } from '../api';
import PlannerShowcase from '../components/PlannerShowcase';
import Seal from '../components/Seal';
import { ValueCompare } from '../components/OfferBanner';
import PlannerPrefill from '../components/PlannerPrefill';
import { pendingPlannerReady } from '../api';
import { useReveal } from '../components/useReveal';

const YEAR = defaultTargetYear();

function BuyPlanner({ children, className = '' }: { children?: React.ReactNode; className?: string }) {
  const url = paymentUrl('planner');
  const price = PLANNER_PRICE;
  return (
    <a
      className={`btn btn-gold btn-lg ${className}`}
      href={url || '#offer'}
      onClick={(e) => {
        if (!url) {
          e.preventDefault();
          alert('Płatność za planer będzie dostępna wkrótce.');
          return;
        }
        // Сначала анкета (ниша и цель) — потом оплата.
        if (!pendingPlannerReady()) {
          e.preventDefault();
          const box = document.getElementById('planner-prefill');
          box?.classList.add('need');
          box?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          window.setTimeout(() => (document.getElementById('pf-niche') as HTMLInputElement | null)?.focus(), 400);
        }
      }}
    >
      {children || `Wyznacz moją trasę · ${price}`}
    </a>
  );
}

/** Польская версия лонгрида «Маршрут к цели». */
export default function PlanPl() {
  useReveal();
  useEffect(() => {
    if (window.location.hash === '#offer') window.setTimeout(() => document.getElementById('offer')?.scrollIntoView({ block: 'start' }), 150);
  }, []);
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    const on = () => {
      const offer = document.getElementById('offer')?.getBoundingClientRect();
      const inOffer = !!offer && offer.top < window.innerHeight && offer.bottom > 0;
      setSticky(window.scrollY > 700 && !inOffer);
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <main className="longread">
      <nav className="topbar lr-top no-print">
        <a href="/" className="brand">
          <img src="/seal-pl-256.png" alt="" width={36} height={36} />
          <span>Kod przeznaczenia</span>
        </a>
      </nav>

      <header className="lr-hero">
        <p className="eyebrow">Droga do celu · {YEAR}</p>
        <h1>
          Dlaczego Twoje noworoczne cele <span className="gold-text">się nie spełniają</span>
        </h1>
        <p className="lr-lead">I dlaczego wcale nie chodzi o siłę woli.</p>
      </header>

      <article className="lr-body">
        <p data-reveal>
          Przypomnij sobie ostatni 31 grudnia. Kieliszek, odliczanie, życzenie o północy. Może nawet lista celów w notatkach telefonu: „więcej zarabiać”, „schudnąć”,
          „w końcu ruszyć z własnym biznesem”.
        </p>
        <p data-reveal>A teraz szczerze. Ile z tej listy się spełniło?</p>
        <p data-reveal>
          Jeśli odpowiedź brzmi „prawie nic” — to nie lenistwo ani brak silnej woli. To po prostu to samo, co robi większość ludzi. <b>Punkt docelowy został wybrany — ale nikt nie wyznaczył trasy.</b>
        </p>

        <h2 data-reveal>Historia o kapitanie</h2>
        <p data-reveal>Wyobraź sobie kapitana. Ma świetny statek, silną załogę i pełne ładownie. Wie, że chce dotrzeć na ciepłe wyspy.</p>
        <p data-reveal>
          Ale nie otwiera mapy. Nie wyznacza kursu. Nie zaznacza, gdzie ma być za tydzień i za miesiąc. Po prostu stawia żagle i wypływa na otwarte morze.
        </p>
        <p data-reveal>Co będzie dalej?</p>
        <p data-reveal>
          Wiatr powieje na północ — statek popłynie na północ. Prąd pociągnie na wschód — popłynie na wschód. Przyjdzie sztorm — i odrzuci go tam, skąd wyruszył. Będzie
          <b> dryfował od brzegu do brzegu</b>. Za rok znajdzie się gdziekolwiek, tylko nie na swoich wyspach.
        </p>
        <p data-reveal>Dobry statek ma. Nie ma mapy.</p>
        <blockquote className="lr-quote" data-reveal>
          Cel bez planu to życzenie. Cel z trasą to projekt z terminem oddania.
        </blockquote>
        <p data-reveal>
          Z nami dzieje się to samo. Styczeń — motywacja na szczycie. Luty — praca, dzieci, choroby, sprawy. Marzec — „zacznę od poniedziałku”. A w grudniu znów życzymy sobie
          dokładnie tego samego. Rok minął, a my stoimy w tym samym porcie.
        </p>

        <h2 data-reveal>Trzy powody, dla których cel tonie</h2>
        <div className="lr-reasons">
          <div className="card" data-reveal>
            <span className="lr-num">1</span>
            <h3>Brak punktu docelowego</h3>
            <p>„Więcej pieniędzy” to nie cel. Ile? Do kiedy? Umysł nie może iść ku czemuś, czego nie da się zmierzyć. Niejasny cel = brak celu.</p>
          </div>
          <div className="card" data-reveal>
            <span className="lr-num">2</span>
            <h3>Brak trasy</h3>
            <p>Między „teraz” a „31 grudnia” jest 365 dni mgły. Gdy nie wiadomo, co zrobić właśnie w tym miesiącu, łatwiej nie zrobić nic.</p>
          </div>
          <div className="card" data-reveal>
            <span className="lr-num">3</span>
            <h3>Brak planu na sztorm</h3>
            <p>Potknięcie się zdarzy. Zawsze. Pytanie nie brzmi „czy będzie sztorm”, lecz „co zrobię, gdy się zacznie”. Bez odpowiedzi już pierwszy sztorm zawraca statek.</p>
          </div>
        </div>

        <h2 data-reveal>Moja historia: od zera do 200 osób</h2>
        <p data-reveal>
          Opowiem, dlaczego w ogóle wierzę w tę metodę. Kilka lat temu zajmowałem się marketingiem sieciowym. I postawiłem sobie cel, który wtedy wydawał się niemal
          szalony: <b>w ciągu roku wprowadzić do swojego zespołu 200 osób.</b>
        </p>
        <p data-reveal>
          Na starcie miałem dokładnie <b>zero</b>. Ani jednego partnera. Ani zespołu, ani kontaktów, ani pojęcia, skąd te 200 osób miałoby się wziąć. Szczerze — bałem
          się. Liczba 200 patrzyła na mnie z kartki papieru, a wewnętrzny głos mówił: „Ty tak na serio?”
        </p>
        <p data-reveal>
          I wtedy zrobiłem coś, czego nie robiłem nigdy wcześniej. Nie zacząłem „po prostu się starać”. Usiadłem i <b>rozpisałem trasę</b>. Najpierw punkt końcowy: 200 osób w
          zespole do końca roku. A potem szedłem wstecz, miesiąc po miesiącu: ilu ludzi powinno być do końca listopada? Do końca września? Do końca marca? I najważniejsze — co
          konkretnie robię w każdym miesiącu, żeby osiągnąć ten rezultat.
        </p>
        <p data-reveal>
          Co miesiąc otwierałem plan i sprawdzałem kurs na mapie. Jeśli zostawałem w tyle — widziałem to od razu, a nie w grudniu, gdy jest już za późno. Jeśli byłem do przodu — wiedziałem, co
          działa, i robiłem tego więcej. Ogromna, przerażająca liczba zamieniła się w jasne kroki na ten tydzień.
        </p>
        <blockquote className="lr-quote" data-reveal>
          Rezultat: ponad 200 osób w zespole. I to nie w rok — szybciej.
        </blockquote>
        <p data-reveal>
          Nie stałem się innym człowiekiem. Moja doba nie stała się dłuższa. Zmieniło się jedno: <b>miałem mapę.</b> Dokładnie wiedziałem, gdzie mam być na koniec
          każdego miesiąca i co zrobić dzisiaj, żeby tam dotrzeć. Właśnie ta metoda jest podstawą planera „Droga do celu”, który dla Ciebie stworzyliśmy.
        </p>

        <h2 data-reveal>Co robią ci, którzy docierają do celu</h2>
        <p data-reveal>
          Planują <b>od końca</b>. Nie „od czego by tu zacząć w styczniu?”, lecz „gdzie mam być 31 grudnia — i co musi być w tym celu zrobione do końca listopada? A do końca
          października? A do końca września?”
        </p>
        <p data-reveal>
          To się nazywa planowanie wsteczne. W badaniu Park, Lu i Hedgcocka (czasopismo Psychological Science, 2017) osoby, które planowały złożony cel od mety
          do startu, miały większą motywację, słabiej odczuwały presję czasu i osiągały lepsze wyniki niż te, które planowały od dnia dzisiejszego naprzód.
        </p>
        <p data-reveal>Oto jak to wygląda na prostym przykładzie:</p>
        <div className="card lr-example" data-reveal>
          <p className="eyebrow">Cel: 3000 € miesięcznie z własnej działalności do 31 grudnia</p>
          <ol>
            <li>
              <b>Grudzień:</b> 3000 € miesięcznie — 30 klientów po 100 €
            </li>
            <li>
              <b>Październik:</b> stale 20 klientów, działająca reklama
            </li>
            <li>
              <b>Lipiec:</b> 10 płacących klientów, pierwsze opinie
            </li>
            <li>
              <b>Kwiecień:</b> produkt gotowy, pierwsze 3 sprzedaże
            </li>
            <li>
              <b>Styczeń:</b> cel zapisany, wybrana nisza, 5 rozmów z przyszłymi klientami
            </li>
          </ol>
          <p className="muted small">Widzisz? Ogromny cel zamienił się w jasny krok na ten tydzień.</p>
        </div>
        <p data-reveal>
          Dodaj do tego drugą sprawdzoną technikę — <b>plany „jeśli… to…”</b> (metoda WOOP Gabriele Oettingen). Zapisujesz z wyprzedzeniem: „Jeśli opuszczę tydzień, to w
          niedzielę siadam na 20 minut i wybieram trzy kroki”. Sztorm przestaje być katastrofą. Staje się punktem w planie.
        </p>

        <h2 data-reveal>Twoja osobista „Droga do celu {YEAR}”</h2>
        <p data-reveal>
          Zebraliśmy to w jednym narzędziu. Piszesz, jaki masz cel, gdzie jesteś teraz i po co Ci to. Podajesz datę urodzenia. Po kilku minutach otrzymujesz osobisty planer
          zbudowany metodą planowania wstecznego — i zestawiony z Twoim kodem przeznaczenia: które miesiące roku są dla Ciebie najmocniejsze, gdzie jest Twoja supermoc, a gdzie
          słaba strona, która może zatopić statek.
        </p>

        <div className="card lr-stack" data-reveal>
          <h3>Co jest w środku</h3>
          <ul>
            <li>
              <b>Punkt docelowy.</b> Twoje marzenie zapisane jako jasny, mierzalny cel z datą. Do tego „po co” i obraz mety 31 grudnia.
            </li>
            <li>
              <b>Mapa trasy.</b> 4 punkty orientacyjne kwartałów i 12 wyników miesięcy — od grudnia wstecz do stycznia.
            </li>
            <li>
              <b>12 stron miesięcy.</b> Na każdej: wynik miesiąca, 3–5 konkretnych działań, co mierzymy, energia miesiąca według Syucai, zadania na tygodnie, tracker nawyków i podsumowanie.
            </li>
            <li>
              <b>Sztormy po drodze.</b> 5 głównych przeszkód właśnie dla Ciebie i gotowy plan „jeśli… to…” na każdą z nich.
            </li>
            <li>
              <b>Rytuał kapitana.</b> 20-minutowy cotygodniowy przegląd, który utrzymuje kurs przez cały rok.
            </li>
            <li>
              <b>Przykład wypełnienia dla Twojej branży.</b> Przed płatnością piszesz, czym się zajmujesz i czego chcesz, a otrzymujesz wzór: zadania na tygodnie, nawyki i podsumowanie miesiąca właśnie dla Twojej dziedziny.
            </li>
            <li>
              <b>Zobowiązanie z podpisem</b> i strona podsumowania roku.
            </li>
          </ul>
          <p className="muted small">Do 25 stron A4 w stylu „Kodu przeznaczenia”. Pobierz PDF, wydrukuj i powieś mapę trasy w widocznym miejscu.</p>
        </div>

        <PlannerShowcase />

        <section id="offer" className="card price lr-offer" data-reveal>
          <p className="eyebrow">Cena noworoczna</p>
          <ValueCompare />
          <div className="price-value">{PLANNER_PRICE}</div>
          <p className="price-per">osobisty planer na {YEAR} rok</p>
          <PlannerPrefill />
          <BuyPlanner />
          <p className="small muted">Bezpieczna płatność przez Stripe · karta, Apple Pay, Google Pay</p>
        </section>

        <h2 data-reveal>Dla kogo to nie jest</h2>
        <p data-reveal>
          Jeśli oczekujesz, że planer zrobi wszystko za Ciebie — nie kupuj. Mapa nie wiosłuje. Pokazuje tylko, w którą stronę wiosłować dzisiaj. Praca należy do Ciebie: 20
          minut tygodniowo na przegląd i kilka kroków w miesiącu.
        </p>
        <p data-reveal>Ale jeśli masz dość powtarzania co grudzień tego samego życzenia — to jest dla Ciebie.</p>

        <h2 data-reveal>Policz to</h2>
        <p data-reveal>
          Cena jednego niespełnionego roku to kolejne 12 miesięcy z tą samą pensją, w tym samym ciele, z tym samym marzeniem „kiedyś”. Cena mapy — {PLANNER_PRICE}. Mniej niż
          kolacja na mieście.
        </p>
        <p data-reveal>Rok i tak minie. Pytanie tylko, gdzie będziesz 31 grudnia: znów w tym samym porcie — czy na swoich wyspach.</p>

        <div className="center" data-reveal>
          <Seal size="sm" />
          <BuyPlanner />
        </div>

        <p className="lr-ps" data-reveal>
          <b>P.S.</b> Najlepszy moment na wyznaczenie trasy jest przed wypłynięciem w morze. Nie czekaj na styczeń: w styczniu wszyscy dopiero składają sobie życzenia, a Ty będziesz już wiedzieć, co robić w
          pierwszym tygodniu.
        </p>
        <p className="lr-ps" data-reveal>
          <b>P.P.S.</b> Chcesz najpierw poznać swój kod przeznaczenia? <a href="/">Zamów 2 pełne analizy</a> — dla siebie i dla dziecka.
        </p>
        <p className="disclaimer">Serwis ma charakter informacyjno-rozrywkowy i nie gwarantuje osiągnięcia celów. Rezultat zależy od Twoich działań.</p>
      </article>

      <div className={`sticky-cta no-print ${sticky ? 'show' : ''}`}>
        <BuyPlanner className="btn-block" />
      </div>
    </main>
  );
}
