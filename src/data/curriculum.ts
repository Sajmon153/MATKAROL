export type CurriculumKind = 'stage' | 'grade' | 'section' | 'topic';

export interface CurriculumNode {
  id: string;
  title: string;
  kind: CurriculumKind;
  /** Krótki opis widoczny na kafelku. */
  subtitle?: string;
  icon?: string;
  /** Liczba zadań w serii dla tego tematu (domyślnie 10). */
  seriesLength?: number;
  children?: CurriculumNode[];
}

const topic = (id: string, title: string, subtitle?: string, seriesLength?: number): CurriculumNode => ({
  id,
  title,
  kind: 'topic',
  subtitle,
  seriesLength,
});
const section = (id: string, title: string, children: CurriculumNode[], icon?: string): CurriculumNode => ({
  id,
  title,
  kind: 'section',
  icon,
  children,
});
const grade = (id: string, title: string, children: CurriculumNode[], subtitle?: string): CurriculumNode => ({
  id,
  title,
  kind: 'grade',
  subtitle,
  children,
});

/**
 * Pełne drzewo materiału zgodne z polską podstawą programową:
 * - Szkoła Podstawowa (kl. 1–8 + kompletny zakres Egzaminu Ósmoklasisty)
 * - Szkoła Średnia (Klasa 1 + kompletny zakres Matury Podstawowej + Poziom rozszerzony)
 */
export const curriculum: CurriculumNode[] = [
  {
    id: 'sp',
    title: 'Szkoła podstawowa',
    kind: 'stage',
    subtitle: 'Klasy 1–8 i Egzamin Ósmoklasisty',
    icon: '🎒',
    children: [
      grade(
        'sp-kl1',
        'Klasa 1',
        [
          section(
            'sp-kl1-liczby',
            'Liczby i działania do 20',
            [
              topic(
                'sp-kl1-dodawanie-20',
                'Klasa 1 – zadania pokazowe (do 20)',
                'Dodawanie, odejmowanie, zadania tekstowe – 20 zadań',
                20,
              ),
            ],
            '➕',
          ),
        ],
        'Zadania pokazowe (20 zadań)',
      ),
      grade('sp-kl2', 'Klasa 2', [
        section(
          'sp-kl2-liczby',
          'Liczby i działania do 100',
          [
            topic('sp-kl2-dodawanie-100', 'Dodawanie i odejmowanie do 100'),
            topic('sp-kl2-mnozenie', 'Tabliczka mnożenia'),
          ],
          '✖️',
        ),
      ]),
      grade('sp-kl3', 'Klasa 3', [
        section(
          'sp-kl3-liczby',
          'Liczby i działania do 1000',
          [
            topic('sp-kl3-dzialania-1000', 'Działania w zakresie 1000'),
            topic('sp-kl3-dzielenie', 'Dzielenie z resztą'),
          ],
          '🔢',
        ),
      ]),
      grade(
        'sp-kl4',
        'Klasa 4',
        [
          section(
            'sp-kl4-dzialania',
            'Liczby całkowite i kolejność działań',
            [
              topic(
                'sp-kl4-kolejnosc',
                'Kolejność działań i liczby ujemne',
                'Nawiasy, mnożenie, dzielenie i działania na liczbach całkowitych',
              ),
            ],
            '✏️',
          ),
        ],
        'Fundamenty do E8',
      ),
      grade(
        'sp-kl5',
        'Klasa 5',
        [
          section(
            'sp-kl5-ulamki',
            'Ułamki zwykłe i podzielność',
            [
              topic(
                'sp-kl5-ulamki-dzialania',
                'Działania na ułamkach zwykłych',
                'Dodawanie, odejmowanie, mnożenie i dzielenie',
              ),
              topic(
                'sp-kl5-ulamki-skracanie',
                'Skracanie ułamków, NWD i NWW',
                'Podzielność liczb, największy wspólny dzielnik i najmniejsza wspólna wielokrotność',
              ),
            ],
            '🍕',
          ),
          section(
            'sp-kl5-geometria',
            'Pola wielokątów',
            [
              topic(
                'sp-kl5-pola-wielokatow',
                'Pola figur płaskich',
                'Prostokąt, trójkąt, równoległobok, trapez',
              ),
            ],
            '📐',
          ),
        ],
        'Ułamki, podzielność i pola',
      ),
      grade(
        'sp-kl6',
        'Klasa 6',
        [
          section(
            'sp-kl6-ulamki-dziesietne',
            'Ułamki dziesiętne',
            [
              topic(
                'sp-kl6-dziesietne-dzialania',
                'Ułamki dziesiętne i zaokrąglanie',
                'Działania na ułamkach dziesiętnych, zamiana ułamków i zaokrąglenia',
              ),
            ],
            '🔟',
          ),
          section(
            'sp-kl6-procenty',
            'Procenty',
            [
              topic(
                'sp-kl6-procenty-wstep',
                'Obliczenia procentowe',
                'Procent danej liczby, podwyżki, obniżki i wyznaczanie całości',
              ),
            ],
            '💯',
          ),
          section(
            'sp-kl6-geometria',
            'Kąty i wielokąty',
            [
              topic(
                'sp-kl6-katy-i-figury',
                'Kąty, obwody i własności figur',
                'Kąty przyległe, wierzchołkowe, kąty w trójkącie i czworokącie, obwody',
              ),
            ],
            '📏',
          ),
        ],
        'Dziesiętne, procenty i kąty',
      ),
      grade(
        'sp-kl7',
        'Klasa 7',
        [
          section(
            'sp-kl7-potegi',
            'Potęgi i pierwiastki',
            [
              topic(
                'sp-kl7-potegi-dzialania',
                'Działania na potęgach i notacja wykładnicza',
                'Iloczyn i iloraz potęg, potęga potęgi, zapis wykładniczy',
              ),
              topic(
                'sp-kl7-pierwiastki',
                'Pierwiastki kwadratowe i sześcienne',
                'Obliczanie pierwiastków i wyłączanie czynnika przed znak pierwiastka',
              ),
            ],
            '🔺',
          ),
          section(
            'sp-kl7-algebra',
            'Wyrażenia algebraiczne i równania',
            [
              topic(
                'sp-kl7-wyrazenia-algebraiczne',
                'Wyrażenia algebraiczne',
                'Redukcja wyrazów podobnych, wartość liczbowa i mnożenie nawiasów',
              ),
              topic(
                'sp-kl7-rownania-liniowe',
                'Równania z jedną niewiadomą',
                'Równania pierwszego stopnia i opuszczanie nawiasów',
              ),
            ],
            '⚖️',
          ),
          section(
            'sp-kl7-proporcje',
            'Proporcjonalność i obliczenia praktyczne',
            [
              topic(
                'sp-kl7-proporcjonalnosc',
                'Prędkość, droga, czas i skala',
                'Zadania z ruchu, proporcje i skala na mapie',
              ),
            ],
            '🚆',
          ),
          section(
            'sp-kl7-pitagoras',
            'Twierdzenie Pitagorasa',
            [
              topic(
                'sp-kl7-pitagoras-zadania',
                'Twierdzenie Pitagorasa i przekątne',
                'Boki trójkąta prostokątnego, przekątna kwadratu i wysokość trójkąta równobocznego',
              ),
            ],
            '📐',
          ),
        ],
        'Kluczowe działy E8',
      ),
      grade(
        'sp-kl8',
        'Klasa 8 i Egzamin Ósmoklasisty',
        [
          section(
            'sp-kl8-uklady',
            'Zadania tekstowe z równaniem',
            [
              topic(
                'sp-kl8-uklady-rownan',
                'Zadania tekstowe z jedną niewiadomą (E8)',
                'Egzaminacyjne zadania tekstowe rozwiązywane równaniem 1. stopnia (zgodne z E8 2025+)',
              ),
            ],
            '🧩',
          ),
          section(
            'sp-kl8-geometria-plaska',
            'Koło, okrąg i układ współrzędnych',
            [
              topic(
                'sp-kl8-kolo-i-uklad',
                'Koło, okrąg i układ współrzędnych',
                'Długość okręgu, pole koła, środek i długość odcinka na płaszczyźnie',
              ),
            ],
            '⭕',
          ),
          section(
            'sp-kl8-bryly',
            'Bryły 3D (graniastosłupy i ostrosłupy)',
            [
              topic(
                'sp-kl8-graniastoslupy',
                'Graniastosłupy – objętość, pole i przekątne (3D)',
                'Sześcian, prostopadłościan i graniastosłupy prawidłowe z modelem 3D',
              ),
              topic(
                'sp-kl8-ostroslupy',
                'Ostrosłupy – objętość, pole i krawędzie (3D)',
                'Ostrosłupy prawidłowe, wysokość ściany bocznej i suma krawędzi z modelem 3D',
              ),
            ],
            '🧊',
          ),
          section(
            'sp-kl8-statystyka',
            'Statystyka i prawdopodobieństwo',
            [
              topic(
                'sp-kl8-statystyka-prawdopodobienstwo',
                'Średnia, mediana i prawdopodobieństwo',
                'Analiza danych, reguła mnożenia i klasyczne prawdopodobieństwo',
              ),
            ],
            '🎲',
          ),
          section(
            'sp-e8-powtorka',
            'Egzamin Ósmoklasisty – arkusze',
            [
              topic(
                'sp-e8-cke-2023-2026',
                'Zadania z oficjalnych arkuszy E8 (2023–2026)',
                'Autentyczne zadania z arkuszy CKE 2023, 2024, 2025 i 2026 z oznaczeniem źródła',
                20,
              ),
              topic(
                'sp-e8-arkusz',
                'Arkusz treningowy Egzaminu Ósmoklasisty (20 zadań)',
                'Przekrojowy zestaw egzaminacyjny ze wszystkich działów CKE kl. 4–8',
                20,
              ),
            ],
            '📝',
          ),
        ],
        'Pełne przygotowanie do E8',
      ),
    ],
  },
  {
    id: 'ss',
    title: 'Szkoła średnia',
    kind: 'stage',
    subtitle: 'Liceum, technikum i Matura Podstawowa',
    icon: '🎓',
    children: [
      grade(
        'ss-kl1',
        'Klasa 1 – zestaw startowy',
        [
          section(
            'ss-kl1-pokaz',
            'Zadania pokazowe – klasa 1',
            [
              topic(
                'ss-kl1-zestaw',
                'Klasa 1 – zadania pokazowe',
                'Liczby rzeczywiste, potęgi, pierwiastki, wartość bezwzględna – 20 zadań',
                20,
              ),
            ],
            '📘',
          ),
        ],
        'Zadania pokazowe (20 zadań)',
      ),
      grade(
        'ss-p',
        'Matura podstawowa – wszystkie działy',
        [
          section(
            'ss-p-liczby',
            '1. Liczby rzeczywiste i logarytmy',
            [
              topic(
                'ss-p-liczby-rzeczywiste',
                'Potęgi, pierwiastki, procenty i lokaty',
                'Potęga o wykładniku wymiernym, procent składany i błąd względny',
              ),
              topic(
                'ss-p-wartosc-bezwzgledna',
                'Wartość bezwzględna i przedziały',
                'Odległość na osi liczbowej, równania i nierówności z wartością bezwzględną',
              ),
              topic('ss-p-logarytmy-definicja', 'Logarytmy', 'Definicja i własności logarytmów'),
            ],
            '🧮',
          ),
          section(
            'ss-p-algebra',
            '2. Wyrażenia algebraiczne',
            [
              topic(
                'ss-p-wyrazenia-wielomiany',
                'Wzory skróconego mnożenia, wielomiany i ułamki algebraiczne',
                'Rozkład na czynniki, dodawanie i skracanie wyrażeń wymiernych',
              ),
            ],
            '🔤',
          ),
          section(
            'ss-p-rownania',
            '3. Równania, nierówności i układy',
            [
              topic('ss-p-rownania-kwadratowe', 'Równania kwadratowe', 'Delta i wzory na pierwiastki'),
              topic(
                'ss-p-nierownosci-kwadratowe',
                'Nierówności kwadratowe',
                'Rozwiązywanie nierówności kwadratowych – zapis w postaci przedziału',
              ),
              topic(
                'ss-p-rownania-iloczynowe-uklady',
                'Równania iloczynowe, wymierne i układy równań',
                'Postać iloczynowa wielomianu, dziedzina równania wymiernego i układy',
              ),
            ],
            '📈',
          ),
          section(
            'ss-p-funkcje',
            '4. Funkcje',
            [
              topic(
                'ss-p-funkcja-liniowa',
                'Funkcja liniowa',
                'Miejsce zerowe, współczynnik kierunkowy, monotoniczność i wzór prostej',
              ),
              topic(
                'ss-p-funkcja-kwadratowa',
                'Funkcja kwadratowa',
                'Wierzchołek paraboli, postać kanoniczna i iloczynowa, wartość najw./najmn.',
              ),
              topic(
                'ss-p-funkcja-wykladnicza',
                'Funkcja wykładnicza i przekształcenia wykresów',
                'Wartości funkcji wykładniczej, proste równania wykładnicze i przesunięcia wykresu',
              ),
            ],
            '📊',
          ),
          section(
            'ss-p-ciagi',
            '5. Ciągi',
            [
              topic(
                'ss-p-ciag-arytmetyczny',
                'Ciąg arytmetyczny',
                'Wzór na n-ty wyraz, różnica ciągu, trzy kolejne wyrazy i suma Sn',
              ),
              topic(
                'ss-p-ciag-geometryczny',
                'Ciąg geometryczny',
                'Wzór na n-ty wyraz, iloraz ciągu, trzy kolejne wyrazy i suma Sn',
              ),
            ],
            '🔗',
          ),
          section(
            'ss-p-trygonometria',
            '6. Trygonometria',
            [
              topic(
                'ss-p-trygonometria-trojkat',
                'Trygonometria w trójkącie prostokątnym',
                'sin, cos, tg oraz kąty 30°, 45°, 60°',
              ),
              topic(
                'ss-p-trygonometria-tozsamosci',
                'Jedynka trygonometryczna i związki między funkcjami',
                'Obliczanie pozostałych funkcji kąta oraz wyrażeń trygonometrycznych',
              ),
            ],
            '📐',
          ),
          section(
            'ss-p-planimetria-sec',
            '7. Planimetria',
            [
              topic(
                'ss-p-planimetria',
                'Kąty w okręgu, podobieństwo i pola trójkątów',
                'Kąt środkowy i wpisany, skala podobieństwa, pole ½ab·sinγ i tw. cosinusów',
              ),
            ],
            '⭕',
          ),
          section(
            'ss-p-analityczna-sec',
            '8. Geometria analityczna',
            [
              topic(
                'ss-p-geometria-analityczna',
                'Odcinki, proste równoległe i prostopadłe, równanie okręgu',
                'Środek i długość odcinka, prostopadłość prostych oraz okrąg w układzie współrzędnych',
              ),
            ],
            '🧭',
          ),
          section(
            'ss-p-stereometria-sec',
            '9. Stereometria – bryły 3D (kąty i przekątne)',
            [
              topic(
                'ss-p-stereometria-graniastoslupy',
                'Graniastosłupy – przekątne i kąty (3D)',
                'Przekątna bryły, kąt nachylenia przekątnej do podstawy, objętość i pole z modelem 3D',
              ),
              topic(
                'ss-p-stereometria-ostroslupy',
                'Ostrosłupy – krawędzie, wysokości i kąty (3D)',
                'Kąt krawędzi bocznej i ściany bocznej z podstawą oraz objętość z modelem 3D',
              ),
              topic(
                'ss-p-stereometria-obrotowe',
                'Walec, stożek i kula (3D)',
                'Przekrój osiowy walca i stożka, tworząca, objętość i pole kuli z modelem 3D',
              ),
            ],
            '🧊',
          ),
          section(
            'ss-p-prawdopodobienstwo-sec',
            '10. Kombinatoryka i prawdopodobieństwo',
            [
              topic(
                'ss-p-kombinatoryka-prawdopodobienstwo',
                'Reguła mnożenia i prawdopodobieństwo klasyczne',
                'Zliczanie liczb wielocyfrowych, losowania, kostki i monety',
              ),
            ],
            '🎲',
          ),
          section(
            'ss-p-statystyka-sec',
            '11. Statystyka i optymalizacja',
            [
              topic(
                'ss-p-statystyka-optymalizacja',
                'Średnia, mediana, dominanta i optymalizacja',
                'Średnia arytmetyczna i ważona, mediana, dominanta oraz optymalizacja kwadratowa (2025+)',
              ),
            ],
            '📉',
          ),
          section(
            'ss-p-arkusz-sec',
            '12. Arkusze treningowe Matury Podstawowej',
            [
              topic(
                'ss-p-matura-cke-2023-2026',
                'Zadania z oficjalnych arkuszy Matury (2023–2026)',
                'Autentyczne zadania z arkuszy CKE 2023–2026 (maj, czerwiec, sierpień, próbne) z oznaczeniem źródła',
                20,
              ),
              topic(
                'ss-p-matura-arkusz',
                'Arkusz treningowy Matury Podstawowej (20 zadań)',
                'Przekrojowy zestaw 20 zadań ze wszystkich działów matury podstawowej',
                20,
              ),
            ],
            '🎓',
          ),
        ],
        'Komplet 11 działów CKE + arkusz 20 zadań',
      ),
      grade(
        'ss-r',
        'Poziom rozszerzony',
        [
          section(
            'ss-r-wielomiany',
            'Wielomiany',
            [topic('ss-r-wielomiany-rownania', 'Równania wielomianowe')],
            '🧬',
          ),
          section(
            'ss-r-pochodne',
            'Rachunek różniczkowy',
            [topic('ss-r-pochodne-wstep', 'Pochodna funkcji')],
            '📉',
          ),
        ],
        'Matura rozszerzona',
      ),
    ],
  },
];

const index = new Map<string, { node: CurriculumNode; parent?: CurriculumNode }>();
(function build(nodes: CurriculumNode[], parent?: CurriculumNode) {
  for (const node of nodes) {
    index.set(node.id, { node, parent });
    if (node.children) build(node.children, node);
  }
})(curriculum);

export function findNode(id: string): CurriculumNode | undefined {
  return index.get(id)?.node;
}

/** Ścieżka od korzenia do węzła (do okruszków nawigacji). */
export function nodePath(id: string): CurriculumNode[] {
  const path: CurriculumNode[] = [];
  let cur = index.get(id);
  while (cur) {
    path.unshift(cur.node);
    cur = cur.parent ? index.get(cur.parent.id) : undefined;
  }
  return path;
}

/** Wszystkie tematy (liście) pod danym węzłem. */
export function topicsUnder(node: CurriculumNode): CurriculumNode[] {
  if (node.kind === 'topic') return [node];
  return (node.children ?? []).flatMap(topicsUnder);
}

export function allTopics(): CurriculumNode[] {
  return curriculum.flatMap(topicsUnder);
}
