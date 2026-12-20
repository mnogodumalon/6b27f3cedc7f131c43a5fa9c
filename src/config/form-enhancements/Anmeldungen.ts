// Auto-generated. Per-entity form-enhancements config for "Anmeldungen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: [{"row": ["klassentreffen", "klassenkamerad"], "cols": "1fr 1fr"}, {"row": ["status", "zahlungsstatus"], "cols": "1fr 1fr"}, {"row": ["anzahl_begleitpersonen", "uebernachtung"], "cols": "1fr 1fr"}, "essenswuensche", "bemerkung"],
  defaults: {
    'status': { kind: 'lookup', key: 'offen', label: 'Offen' },
    'zahlungsstatus': { kind: 'lookup', key: 'offen', label: 'Offen' },
    'anzahl_begleitpersonen': { kind: 'literal', value: 0 },
  },
  computed: {
    '_gesamtkosten': { op: 'mul', left: { op: 'add', left: { kind: 'field', key: 'anzahl_begleitpersonen' }, right: { kind: 'literal', value: 1 } }, right: { kind: 'applookup', ownKey: 'klassentreffen', lookupKey: 'kosten_pro_person' } },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
