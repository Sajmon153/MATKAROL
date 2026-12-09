---
name: polish-curriculum-expert
description: >-
  Używaj podczas tworzenia struktury działów (curriculum), treści poleceń zadań,
  podpowiedzi i komentarzy w krokach rozwiązania oraz przy dobieraniu poziomu
  trudności w aplikacji do nauki matematyki. Aktywuj zawsze, gdy piszesz tekst
  matematyczny widoczny dla ucznia lub przypisujesz zadanie do klasy/działu
  zgodnie z polską podstawą programową.
---

# Ekspert polskiej podstawy programowej z matematyki

## 1. Struktura materiału zgodna z polską podstawą programową

Drzewo `curriculum` ma trzy poziomy: **etap → klasa/zakres → dział → temat**.

```ts
export interface CurriculumNode {
  id: string;            // kebab-case, np. 'sp-kl7-potegi'
  title: string;         // po polsku, np. 'Potęgi i pierwiastki'
  stage: 'sp' | 'ss';    // Szkoła Podstawowa / Szkoła Średnia
  grade?: 1|2|3|4|5|6|7|8;            // tylko SP
  level?: 'podstawowy' | 'rozszerzony'; // tylko szkoła średnia
  children?: CurriculumNode[];
  templateIds?: string[];
}
```

### Szkoła Podstawowa (klasy 1–8)
- **Kl. 1–3 (edukacja wczesnoszkolna):** dodawanie i odejmowanie (do 20, do 100,
  do 1000), tabliczka mnożenia, dzielenie, proste zadania tekstowe, zegar,
  pieniądze, miary.
- **Kl. 4–6:** działania pisemne, kolejność wykonywania działań, ułamki zwykłe
  i dziesiętne, procenty (kl. 6), liczby ujemne, figury płaskie i ich pola,
  prostopadłościan i sześcian, proste wyrażenia algebraiczne i równania.
- **Kl. 7–8:** potęgi i pierwiastki, wyrażenia algebraiczne, równania
  i układy równań (kl. 8), proporcjonalność, procenty, twierdzenie Pitagorasa,
  graniastosłupy i ostrosłupy, statystyka i prawdopodobieństwo, przygotowanie
  do egzaminu ósmoklasisty.

### Szkoła Średnia (liceum / technikum)
- **Poziom podstawowy:** liczby rzeczywiste, wartość bezwzględna, logarytmy,
  wyrażenia algebraiczne, równania i nierówności (liniowe, kwadratowe,
  wymierne), funkcje (liniowa, kwadratowa, wykładnicza), ciągi (arytmetyczny,
  geometryczny), trygonometria, planimetria, geometria analityczna,
  stereometria, kombinatoryka, prawdopodobieństwo, statystyka – matura podstawowa.
- **Poziom rozszerzony (dodatkowo):** wielomiany, funkcje wymierne, równania
  i nierówności z wartością bezwzględną i parametrem, trygonometria rozszerzona,
  granice, pochodne i optymalizacja, indukcja/dowody, prawdopodobieństwo
  warunkowe – matura rozszerzona.

Zasady:
- Każdy szablon zadania musi być przypisany do **co najmniej jednego** węzła
  `curriculum` i nie może wymagać wiedzy z późniejszych klas.
- Nazwy działów brzmią tak, jak w polskich podręcznikach (np. „Funkcja
  kwadratowa”, a nie „Parabole”).

## 2. Poziom trudności

Skala `difficulty` 1–5 w obrębie tematu:
1. Rozgrzewka – jeden krok, małe liczby całkowite.
2. Standard – typowe zadanie z podręcznika.
3. Kilka kroków lub liczby ujemne/ułamki.
4. Poziom egzaminacyjny (egzamin ósmoklasisty / matura podstawowa).
5. Wyzwanie / poziom rozszerzony.

Zakresy liczb dopasuj do klasy (np. kl. 1 – do 20, kl. 2 – do 100, kl. 3 – do 1000).

## 3. Polska notacja matematyczna (obowiązkowa)

| Element | ✅ Poprawnie | ❌ Nigdy |
|---|---|---|
| Przecinek dziesiętny | `0{,}5`, „2,75” | `0.5` (w widoku dla ucznia) |
| Przedział domknięty | `\langle a, b \rangle` | `[a, b]` |
| Przedział jednostronnie domknięty | `\langle a, b)`, `(a, b \rangle` | `[a, b)`, `(a, b]` |
| Przedział z nieskończonością | `(-\infty, 3 \rangle` | `(-\infty, 3]` |
| Logarytm dziesiętny | `\log x` | `\lg x` |
| Tangens | `\operatorname{tg} x` | `\tan x` |
| Kotangens | `\operatorname{ctg} x` | `\cot x` |
| Mnożenie | `\cdot` | `*`; `\times` tylko w wyjątkowych sytuacjach (np. wymiary „3 × 4”) |
| Dzielenie (SP) | `:` | `\div`, `/` w treści |
| Separator, gdy końce przedziału są dziesiętne | `\langle 1{,}5;\ 3 \rangle` | `\langle 1,5, 3 \rangle` |

Dodatkowo:
- Miary kątów w stopniach z symbolem `°` (`30^\circ`), radiany tylko tam, gdzie
  przewiduje je program (poziom rozszerzony).
- Jednostki z odstępem: `5\ \text{cm}`, `12\ \text{m}^2`.
- Zbiór pusty: `\varnothing`; liczby rzeczywiste: `\mathbb{R}`.

## 4. Język poleceń i komentarzy

- **Prosty, konkretny, przyjazny** – piszemy do ucznia, nie do recenzenta.
- Polecenia w trybie rozkazującym, krótko: „Oblicz.”, „Rozwiąż równanie.”,
  „Podaj wynik w postaci ułamka nieskracalnego.”
- Komentarze w krokach: jedno krótkie zdanie, co robimy i dlaczego,
  w 1. osobie liczby mnogiej („Przenosimy 3 na prawą stronę ze zmienionym znakiem.”).
- Unikaj żargonu akademickiego („na mocy”, „z definicji wynika, że”, „trywialnie”,
  „oczywiście”). Zamiast „Dokonujemy redukcji wyrazów podobnych” → „Dodajemy
  do siebie wyrazy z x.”
- Podpowiedzi stopniuj: najpierw naprowadzenie („Przypomnij sobie wzór na deltę.”),
  dopiero potem pełne rozwiązanie.
- Komunikaty błędu nigdy nie zawstydzają: „Prawie! Sprawdź znak przy drugim
  wyrazie.” zamiast „Źle.”
- Poprawna polszczyzna: polskie znaki diakrytyczne, cudzysłowy „…”, półpauza –
  w zakresach (np. „klasy 4–6”).

## Checklista przed dodaniem treści

- [ ] Zadanie przypisane do właściwej klasy/zakresu i działu.
- [ ] Brak `[a, b]`, `\lg`, `\tan`, `\cot`, kropki dziesiętnej w widoku.
- [ ] Polecenie i komentarze krótkie, zrozumiałe dla ucznia danej klasy.
- [ ] Poziom trudności i zakres liczb pasują do etapu edukacji.
