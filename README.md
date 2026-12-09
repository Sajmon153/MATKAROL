# MATKAROL – interaktywny trening matematyki

Aplikacja webowa do nauki matematyki dla uczniów w Polsce (**Szkoła Podstawowa kl. 1–8 / Egzamin Ósmoklasisty** oraz **Szkoła Średnia / Matura Podstawowa**).

## Główne funkcje
- **133 parametryczne szablony zadań** generujące tysiące wariantów liczbowych z rozwiązaniami krok po kroku.
- **Pełne pokrycie tematów** do Egzaminu Ósmoklasisty oraz wszystkich 11 działów Matury Podstawowej + przekrojowe arkusze treningowe po 20 zadań.
- **Eksplorator Brył 3D (`/bryly`)** – obracanie brył, podświetlanie przekątnych, wysokości i kątów w przestrzeni z trójkątami prostokątnymi pomocniczymi oraz własne zaznaczanie na wierzchołkach.
- **Wprowadzanie i walidacja wzorów** – MathLive (`<math-field>`), KaTeX, CortexJS Compute Engine (obsługa polskiego przecinka dziesiętnego i równoważności wyrażeń) oraz wbudowany kalkulator.
- **Zapis postępów** w `localStorage` z eksportem i importem do pliku JSON.

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

## Testy i budowanie produkcyjne

```bash
npm test
npm run build
```
