// Auto-generated. Per-entity form-enhancements config for "Klassentreffen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["titel", {"row": ["termin", "anmeldeschluss"], "cols": "1fr 1fr"}, {"row": ["jubilaeum_jahre", "kosten_pro_person"], "cols": "1fr 1fr"}, "location_name", {"row": ["location_strasse", "location_hausnummer"], "cols": "2fr 1fr"}, {"row": ["location_plz", "location_ort"], "cols": "1fr 2fr"}, "beschreibung"],
  defaults: {},
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
