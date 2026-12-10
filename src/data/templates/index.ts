import type { TaskTemplate } from '../../engine/types';
import { spE8CkeArkuszeTemplates } from './sp/e8-arkusze-cke';
import { spE8GeometriaBrylyStatystykaTemplates } from './sp/e8-geometria-bryly-statystyka';
import { spE8InformatorUzupelnienieTemplates } from './sp/e8-informator-uzupelnienie';
import { spE8LiczbyProcentyTemplates } from './sp/e8-liczby-i-procenty';
import { spE8PotegiAlgebraProporcjeTemplates } from './sp/e8-potegi-algebra-proporcje';
import { spKlasa1Templates } from './sp/klasa1-pokazowe';
import { spKlasa23Templates } from './sp/klasa2-3';
import { spPolaTemplates } from './sp/pola-figur';
import { spRownaniaTemplates } from './sp/rownania-liniowe';
import { spUlamkiTemplates } from './sp/ulamki-zwykle';
import { ssKlasa1Templates } from './ss/klasa1-pokazowe';
import { ssLogarytmyTemplates } from './ss/logarytmy';
import { ssMaturaCkeArkuszeTemplates } from './ss/matura-arkusze-cke';
import { ssMaturaFunkcjeCiagiTemplates } from './ss/matura-funkcje-ciagi';
import { ssMaturaInformatorUzupelnienieTemplates } from './ss/matura-informator-uzupelnienie';
import { ssMaturaLiczbyAlgebraRownaniaTemplates } from './ss/matura-liczby-algebra-rownania';
import { ssMaturaStereometriaPrawdopStatystykaTemplates } from './ss/matura-stereometria-prawdop-statystyka';
import { ssMaturaTrygPlanimetriaAnalitycznaTemplates } from './ss/matura-tryg-planimetria-analityczna';
import { ssRownaniaKwadratoweTemplates } from './ss/rownania-kwadratowe';
import { ssTrygonometriaTemplates } from './ss/trygonometria-trojkat';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const E8_POOL: TaskTemplate<any>[] = [
  ...spUlamkiTemplates,
  ...spRownaniaTemplates,
  ...spPolaTemplates,
  ...spE8LiczbyProcentyTemplates,
  ...spE8PotegiAlgebraProporcjeTemplates.filter((t) => t.topicId.startsWith('sp-')),
  ...spE8GeometriaBrylyStatystykaTemplates,
  ...spE8InformatorUzupelnienieTemplates,
  ...spE8CkeArkuszeTemplates,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const MATURA_BASIC_POOL: TaskTemplate<any>[] = [
  ...ssRownaniaKwadratoweTemplates,
  ...ssLogarytmyTemplates,
  ...ssTrygonometriaTemplates,
  ...spE8PotegiAlgebraProporcjeTemplates.filter((t) => t.topicId.startsWith('ss-')),
  ...ssMaturaLiczbyAlgebraRownaniaTemplates,
  ...ssMaturaFunkcjeCiagiTemplates,
  ...ssMaturaTrygPlanimetriaAnalitycznaTemplates,
  ...ssMaturaStereometriaPrawdopStatystykaTemplates,
  ...ssMaturaInformatorUzupelnienieTemplates,
  ...ssMaturaCkeArkuszeTemplates,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ALL_TEMPLATES: TaskTemplate<any>[] = [
  ...spKlasa1Templates,
  ...spKlasa23Templates,
  ...E8_POOL,
  ...ssKlasa1Templates,
  ...MATURA_BASIC_POOL,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const templatesByTopic: Record<string, TaskTemplate<any>[]> = {};
for (const tpl of ALL_TEMPLATES) {
  (templatesByTopic[tpl.topicId] ??= []).push(tpl);
}

// Przekrojowe arkusze treningowe oraz dedykowane zestawy z oficjalnych arkuszy CKE (2023–2026)
templatesByTopic['sp-e8-arkusz'] = E8_POOL;
templatesByTopic['sp-e8-cke-2023-2026'] = spE8CkeArkuszeTemplates;
templatesByTopic['ss-p-matura-arkusz'] = MATURA_BASIC_POOL;
templatesByTopic['ss-p-matura-cke-2023-2026'] = ssMaturaCkeArkuszeTemplates;

export function getTemplatesForTopic(topicId: string) {
  return templatesByTopic[topicId] ?? [];
}
