import type { EnrichedAnmeldungen, EnrichedBudget, EnrichedProgrammUndAufgaben } from '@/types/enriched';
import type { Anmeldungen, Budget, Klassenkameraden, Klassentreffen, ProgrammUndAufgaben } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface AnmeldungenMaps {
  klassentreffenMap: Map<string, Klassentreffen>;
  klassenkameradenMap: Map<string, Klassenkameraden>;
}

export function enrichAnmeldungen(
  anmeldungen: Anmeldungen[],
  maps: AnmeldungenMaps
): EnrichedAnmeldungen[] {
  return anmeldungen.map(r => ({
    ...r,
    klassentreffenName: resolveDisplay(r.fields.klassentreffen, maps.klassentreffenMap, 'titel'),
    klassenkameradName: resolveDisplay(r.fields.klassenkamerad, maps.klassenkameradenMap, 'vorname', 'nachname'),
  }));
}

interface ProgrammUndAufgabenMaps {
  klassentreffenMap: Map<string, Klassentreffen>;
  klassenkameradenMap: Map<string, Klassenkameraden>;
}

export function enrichProgrammUndAufgaben(
  programmUndAufgaben: ProgrammUndAufgaben[],
  maps: ProgrammUndAufgabenMaps
): EnrichedProgrammUndAufgaben[] {
  return programmUndAufgaben.map(r => ({
    ...r,
    klassentreffenName: resolveDisplay(r.fields.klassentreffen, maps.klassentreffenMap, 'titel'),
    verantwortlicherName: resolveDisplay(r.fields.verantwortlicher, maps.klassenkameradenMap, 'vorname', 'nachname'),
  }));
}

interface BudgetMaps {
  klassentreffenMap: Map<string, Klassentreffen>;
}

export function enrichBudget(
  budget: Budget[],
  maps: BudgetMaps
): EnrichedBudget[] {
  return budget.map(r => ({
    ...r,
    klassentreffenName: resolveDisplay(r.fields.klassentreffen, maps.klassentreffenMap, 'titel'),
  }));
}
