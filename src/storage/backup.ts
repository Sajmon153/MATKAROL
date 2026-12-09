import { isValidProgress, migrate, type ProgressState } from './progress';

/** Pobiera plik JSON z kopią zapasową postępów. */
export function exportProgress(state: ProgressState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `matkarol-postepy-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Parsuje treść pliku JSON z postępami; rzuca czytelny błąd po polsku. */
export function parseProgressJson(text: string): ProgressState {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('To nie jest poprawny plik JSON.');
  }
  if (!isValidProgress(data)) throw new Error('Plik nie zawiera postępów z tej aplikacji.');
  return migrate(data);
}

export async function importProgress(file: File): Promise<ProgressState> {
  return parseProgressJson(await file.text());
}
