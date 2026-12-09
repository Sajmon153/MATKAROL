---
name: gamified-edtech-ui
description: >-
  Używaj podczas budowania komponentów interfejsu (React + TypeScript + Tailwind
  CSS) aplikacji do nauki matematyki: ekranu rozwiązywania zadań w stylu Matzoo,
  karty wyjaśnienia krok po kroku w stylu Szalonych Liczb, nawigacji po działach,
  systemu nagród (gwiazdki, puchary) oraz zapisu, eksportu i importu postępów
  w localStorage.
---

# Grywalizowany interfejs edukacyjny

## 1. Ekran rozwiązywania zadań – w duchu Matzoo

**Zero rozpraszaczy.** Podczas serii nie pokazuj menu bocznego, reklam,
animowanych teł ani zbędnych przycisków.

Układ (od góry):
1. Cienki pasek górny: przycisk „✕ Zakończ”, nazwa tematu, **licznik
   poprawnych ✅ i błędnych ❌ odpowiedzi**.
2. **Pasek postępu serii** – domyślnie **10 zadań** (`SERIES_LENGTH = 10`,
   konfigurowalne), segmenty kolorowane na zielono/czerwono po każdej odpowiedzi.
3. **Duże, czytelne pole zadania na środku** – treść w KaTeX, min. `text-3xl`
   na desktopie / `text-2xl` na mobile, wyśrodkowana w karcie `max-w-2xl`.
4. Pole odpowiedzi `<math-field>` pod zadaniem + przycisk „Sprawdź”.
5. Przycisk drugorzędny „Pokaż rozwiązanie krok po kroku”.

Interakcje:
- **`Enter` zatwierdza odpowiedź**; po wyświetleniu feedbacku kolejny `Enter`
  przechodzi do następnego zadania.
- Autofokus na polu odpowiedzi po załadowaniu każdego zadania.
- Po zakończeniu serii: ekran podsumowania (wynik `x/10`, zdobyte gwiazdki,
  „Jeszcze raz” / „Następny temat”).

Wzorcowy podział komponentów:
`TrainingScreen` → `SeriesHeader` (`ProgressBar`, `ScoreCounter`) →
`TaskCard` (`Tex`) → `AnswerInput` (`<math-field>`) → `FeedbackBanner` →
`SolutionCard` → `SeriesSummary`.

Stan serii trzymaj w `useReducer` (akcje: `SUBMIT`, `REVEAL_SOLUTION`,
`NEXT`, `FINISH`), nie w rozproszonych `useState`.

## 2. Natychmiastowy feedback i karta rozwiązania – w stylu Szalonych Liczb

- Po sprawdzeniu **od razu** wyraźny sygnał:
  - sukces: zielona ramka karty (`ring-4 ring-emerald-400`), ikona ✓,
    krótka pochwała („Świetnie!”, „Brawo!”),
  - błąd: czerwona ramka (`ring-rose-400`), delikatne „potrząśnięcie” karty,
    pokazanie poprawnej odpowiedzi.
- Przy **błędzie** lub po kliknięciu „Pokaż rozwiązanie krok po kroku” –
  **płynne rozwinięcie** `SolutionCard` (animacja wysokości/opacity, np.
  `grid-rows-[0fr] → grid-rows-[1fr]` + `transition-all duration-300`;
  respektuj `prefers-reduced-motion`).
- Karta renderuje `hintSteps` (patrz `math-generator-architect`):
  - `formula` – **wzór w wyróżnionej ramce** (np. `border-2 border-amber-400
    bg-amber-50 rounded-xl`),
  - `substitution` – podstawione liczby wyróżnione kolorem (np. niebieskim),
  - `calculation` – przekształcenia z **kolorowymi komentarzami** obok/pod
    wzorem (np. `text-violet-600 italic`),
  - `result` – wynik końcowy w mocno wyróżnionym polu (np. zielone tło,
    pogrubienie).
- Kroki mogą pojawiać się kolejno (przycisk „Następny krok” lub sekwencyjna
  animacja), ale zawsze musi być opcja „Pokaż wszystko”.
- Pokazanie rozwiązania przed odpowiedzią liczy zadanie jako niezaliczone.

## 3. Nawigacja

- Ekran główny: wybór etapu (Szkoła Podstawowa / Szkoła Średnia) → klasa / poziom
  → dział → temat (zgodnie z `curriculum`, patrz `polish-curriculum-expert`).
- Przy każdym temacie: pasek opanowania (%) i zdobyte gwiazdki.
- Duże, dotykowe kafelki (min. 44×44 px), kontrast WCAG AA, pełna obsługa klawiatury.
- Routing przez `react-router` (np. `/`, `/dzial/:nodeId`, `/trening/:nodeId`,
  `/postepy`).

## 4. Postępy, nagrody i localStorage

Cały stan postępów zapisuj **lokalnie w `localStorage`** – bez backendu i kont.

```ts
export interface ProgressState {
  version: 1;                         // do migracji schematu
  topics: Record<string, {           // klucz = id węzła curriculum
    attempts: number;
    correct: number;
    bestSeriesScore: number;         // np. 9 (z 10)
    stars: 0 | 1 | 2 | 3;
    mastery: number;                 // 0–1, np. średnia z ostatnich 30 odpowiedzi
    lastPracticed: string;           // ISO
  }>;
  trophies: string[];                // id zdobytych pucharów
  streakDays: number;
  lastActiveDate: string;
}
```

- Klucz: `matkarol.progress.v1`. Jeden moduł `src/storage/progress.ts`
  (`loadProgress`, `saveProgress`, `recordAnswer`, `resetProgress`) + hook
  `useProgress()`; komponenty nie dotykają `localStorage` bezpośrednio.
- Odczyt w `try/catch` z walidacją kształtu; przy błędzie – stan domyślny
  (nigdy biały ekran).
- Gwiazdki za serię: 3★ – 10/10, 2★ – 8–9/10, 1★ – 6–7/10. Puchary za kamienie
  milowe (np. „Pierwsza seria”, „7 dni z rzędu”, „Opanowany dział”).

### Eksport i import do pliku JSON

```ts
export function exportProgress(state: ProgressState) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), {
    href: url,
    download: `postepy-matematyka-${new Date().toISOString().slice(0, 10)}.json`,
  });
  a.click();
  URL.revokeObjectURL(url);
}

export async function importProgress(file: File): Promise<ProgressState> {
  const data = JSON.parse(await file.text());
  if (!isValidProgress(data)) throw new Error('Nieprawidłowy plik postępów.');
  return migrate(data);
}
```

- Przyciski „Eksportuj postępy” i „Importuj postępy” na ekranie `/postepy`;
  przed nadpisaniem przy imporcie – potwierdzenie.

## Checklista UI

- [ ] Ekran treningu bez rozpraszaczy, zadanie duże i na środku.
- [ ] Pasek postępu serii (10) i licznik ✅/❌.
- [ ] `Enter` zatwierdza i przechodzi dalej.
- [ ] Natychmiastowy feedback + płynnie rozwijana karta rozwiązania z ramką wzoru
      i kolorowymi komentarzami.
- [ ] Postępy, gwiazdki, puchary w `localStorage`; działa eksport/import JSON.
- [ ] Responsywność (mobile-first) i dostępność (fokus, kontrast, ARIA).
