/**
 * Field rules — GENERATED from the app metadata. Do not edit.
 *
 * The mechanical truth about every field: what kind it is, whether the
 * platform's base view marks it required, which lookup keys exist, where an
 * applookup points, what the label is. `useStepForm` validates against these
 * rules and phrases its messages with the real labels; `toWirePayload` uses
 * them to shape the create payload; `SHAPES` tells a page which input FORM
 * fits the data (a date pair wants a calendar, not two fields) — it is a
 * signal, not a gate.
 */
import { appLabel, fieldLabel, lookupLabel } from '@/i18n';
import { policyLabel } from './policy';
import { LOOKUP_OPTIONS } from '@/types/app';

export type EntityKey = 'klassenkameraden' | 'klassentreffen' | 'anmeldungen' | 'programm_und_aufgaben' | 'budget';

/** The text fields of each entity — what a search may run over (generated;
 *  `never` for an entity without text of its own, e.g. a link table). */
export interface StringFields {
  "klassenkameraden": "vorname" | "nachname" | "geburtsname" | "strasse" | "hausnummer" | "plz" | "ort" | "email" | "telefon" | "bemerkungen";
  "klassentreffen": "titel" | "location_name" | "location_strasse" | "location_hausnummer" | "location_plz" | "location_ort" | "beschreibung";
  "anmeldungen": "essenswuensche" | "bemerkung";
  "programm_und_aufgaben": "titel" | "beschreibung";
  "budget": "bezeichnung";
}
export type StringFieldKey<E extends EntityKey> = E extends keyof StringFields ? StringFields[E] : never;

/** The applookup fields of each entity (generated). A pick stored through
 *  `form.set` on one of these must carry its display name — at compile time
 *  (`StepForm.set`), because the review would otherwise show the id. */
export interface RecordFields {
  "klassenkameraden": never;
  "klassentreffen": never;
  "anmeldungen": "klassentreffen" | "klassenkamerad";
  "programm_und_aufgaben": "klassentreffen" | "verantwortlicher";
  "budget": "klassentreffen";
}
export type RecordFieldKey<E extends EntityKey> = E extends keyof RecordFields ? RecordFields[E] : never;

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'tel'
  | 'url'
  | 'number'
  | 'bool'
  | 'date'
  | 'datetime'
  | 'lookup'
  | 'multilookup'
  | 'record'
  | 'multirecord'
  | 'file'
  | 'geo';

export interface FieldRule {
  key: string;
  fulltype: string;
  kind: FieldKind;
  /** From the app's base view. A public page may override this per field. */
  required: boolean;
  /** Build-time label — `labelOf()` prefers the runtime i18n bundle. */
  label: string;
  /** Whether a journey may write it as a value. `file` is false: a file is UPLOADED
   *  (`form.file(key)` → FileField; the chosen file travels in the create as a data URL). */
  writable: boolean;
  maxLength?: number;
  /** lookup / multilookup: the ONLY valid write values. */
  options?: string[];
  /** record / multirecord: the target app (always) and its entity key (when inside this appgroup). */
  targetAppId?: string;
  targetEntity?: EntityKey;
  format?: 'currency';
  /** HTML autocomplete token derived from the field name (given-name, email, tel, …). */
  autoComplete?: string;
}

export interface EntityInfo {
  key: EntityKey;
  appId: string;
  label: string;
  /** PascalCase plural — `get<pascal>()` on the service. */
  pascal: string;
  /** The single-record suffix — `create<single>()` on the service. */
  single: string;
}

/** Input-form signals per entity: which data shape each field (pair) has.
 *  `range`  — two date fields that form a stay/period → AvailabilityRangePicker
 *  `choice` — a lookup with few options → ChoiceGroup pills instead of a select
 *  `record` — an applookup → EntitySelectStep with search, never a raw id field
 *  `stock`  — a quantity that has a stock/capacity counterpart → show it, warn on overshoot */
export type Shape =
  | { kind: 'range'; from: string; to: string }
  | { kind: 'choice'; field: string; count: number }
  | { kind: 'record'; field: string; targetEntity?: EntityKey }
  | { kind: 'stock'; field: string };

export const ENTITIES: Record<EntityKey, EntityInfo> = {
  "klassenkameraden": {
    "key": "klassenkameraden",
    "appId": "6b27f3af648ab565a65857d2",
    "label": "Klassenkameraden",
    "pascal": "Klassenkameraden",
    "single": "KlassenkameradenEntry"
  },
  "klassentreffen": {
    "key": "klassentreffen",
    "appId": "6b27f3b4eae2acb5a5998db9",
    "label": "Klassentreffen",
    "pascal": "Klassentreffen",
    "single": "KlassentreffenEntry"
  },
  "anmeldungen": {
    "key": "anmeldungen",
    "appId": "6b27f3b60ae26eb8f9ba18a2",
    "label": "Anmeldungen",
    "pascal": "Anmeldungen",
    "single": "AnmeldungenEntry"
  },
  "programm_und_aufgaben": {
    "key": "programm_und_aufgaben",
    "appId": "6b27f3b68a9c838295e6f875",
    "label": "Programm und Aufgaben",
    "pascal": "ProgrammUndAufgaben",
    "single": "ProgrammUndAufgabenEntry"
  },
  "budget": {
    "key": "budget",
    "appId": "6b27f3b7e30fd23b83124d97",
    "label": "Budget",
    "pascal": "Budget",
    "single": "BudgetEntry"
  }
};

export const FIELD_RULES: Record<EntityKey, Record<string, FieldRule>> = {
  "klassenkameraden": {
    "vorname": {
      "key": "vorname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Vorname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "given-name"
    },
    "nachname": {
      "key": "nachname",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Nachname",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "family-name"
    },
    "geburtsname": {
      "key": "geburtsname",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Geburtsname",
      "writable": true,
      "maxLength": 4000
    },
    "strasse": {
      "key": "strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "hausnummer": {
      "key": "hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "plz": {
      "key": "plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "ort": {
      "key": "ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "email": {
      "key": "email",
      "fulltype": "string/email",
      "kind": "email",
      "required": false,
      "label": "E-Mail",
      "writable": true,
      "autoComplete": "email"
    },
    "telefon": {
      "key": "telefon",
      "fulltype": "string/tel",
      "kind": "tel",
      "required": false,
      "label": "Telefon",
      "writable": true,
      "autoComplete": "tel"
    },
    "kontaktstatus": {
      "key": "kontaktstatus",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Kontaktstatus",
      "writable": true,
      "options": [
        "adresse_bekannt",
        "adresse_unbekannt",
        "verstorben"
      ]
    },
    "bemerkungen": {
      "key": "bemerkungen",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Bemerkungen",
      "writable": true
    }
  },
  "klassentreffen": {
    "titel": {
      "key": "titel",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Titel",
      "writable": true,
      "maxLength": 4000
    },
    "jubilaeum_jahre": {
      "key": "jubilaeum_jahre",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Jubiläum in Jahren",
      "writable": true
    },
    "termin": {
      "key": "termin",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": true,
      "label": "Datum und Uhrzeit",
      "writable": true
    },
    "anmeldeschluss": {
      "key": "anmeldeschluss",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Anmeldeschluss",
      "writable": true
    },
    "location_name": {
      "key": "location_name",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Name der Location",
      "writable": true,
      "maxLength": 4000
    },
    "location_strasse": {
      "key": "location_strasse",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Straße",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-line1"
    },
    "location_hausnummer": {
      "key": "location_hausnummer",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Hausnummer",
      "writable": true,
      "maxLength": 4000
    },
    "location_plz": {
      "key": "location_plz",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Postleitzahl",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "postal-code"
    },
    "location_ort": {
      "key": "location_ort",
      "fulltype": "string/text",
      "kind": "text",
      "required": false,
      "label": "Ort",
      "writable": true,
      "maxLength": 4000,
      "autoComplete": "address-level2"
    },
    "kosten_pro_person": {
      "key": "kosten_pro_person",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Kosten pro Person in Euro",
      "writable": true,
      "format": "currency"
    },
    "beschreibung": {
      "key": "beschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Beschreibung",
      "writable": true
    }
  },
  "anmeldungen": {
    "klassentreffen": {
      "key": "klassentreffen",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Klassentreffen",
      "writable": true,
      "targetAppId": "6b27f3b4eae2acb5a5998db9",
      "targetEntity": "klassentreffen"
    },
    "klassenkamerad": {
      "key": "klassenkamerad",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Klassenkamerad",
      "writable": true,
      "targetAppId": "6b27f3af648ab565a65857d2",
      "targetEntity": "klassenkameraden"
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Status",
      "writable": true,
      "options": [
        "offen",
        "eingeladen",
        "zugesagt",
        "abgesagt"
      ]
    },
    "anzahl_begleitpersonen": {
      "key": "anzahl_begleitpersonen",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Anzahl Begleitpersonen",
      "writable": true
    },
    "uebernachtung": {
      "key": "uebernachtung",
      "fulltype": "bool",
      "kind": "bool",
      "required": false,
      "label": "Übernachtung gewünscht",
      "writable": true
    },
    "essenswuensche": {
      "key": "essenswuensche",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Essenswünsche und Unverträglichkeiten",
      "writable": true
    },
    "zahlungsstatus": {
      "key": "zahlungsstatus",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Zahlungsstatus",
      "writable": true,
      "options": [
        "offen",
        "teilweise_bezahlt",
        "bezahlt"
      ]
    },
    "bemerkung": {
      "key": "bemerkung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Bemerkung",
      "writable": true
    }
  },
  "programm_und_aufgaben": {
    "klassentreffen": {
      "key": "klassentreffen",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Klassentreffen",
      "writable": true,
      "targetAppId": "6b27f3b4eae2acb5a5998db9",
      "targetEntity": "klassentreffen"
    },
    "titel": {
      "key": "titel",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Titel",
      "writable": true,
      "maxLength": 4000
    },
    "art": {
      "key": "art",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Art",
      "writable": true,
      "options": [
        "programmpunkt",
        "aufgabe"
      ]
    },
    "termin": {
      "key": "termin",
      "fulltype": "date/datetimeminute",
      "kind": "datetime",
      "required": false,
      "label": "Datum und Uhrzeit",
      "writable": true
    },
    "verantwortlicher": {
      "key": "verantwortlicher",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": false,
      "label": "Verantwortlicher",
      "writable": true,
      "targetAppId": "6b27f3af648ab565a65857d2",
      "targetEntity": "klassenkameraden"
    },
    "status": {
      "key": "status",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Status",
      "writable": true,
      "options": [
        "offen",
        "in_arbeit",
        "erledigt"
      ]
    },
    "beschreibung": {
      "key": "beschreibung",
      "fulltype": "string/textarea",
      "kind": "textarea",
      "required": false,
      "label": "Beschreibung",
      "writable": true
    }
  },
  "budget": {
    "klassentreffen": {
      "key": "klassentreffen",
      "fulltype": "applookup/select",
      "kind": "record",
      "required": true,
      "label": "Klassentreffen",
      "writable": true,
      "targetAppId": "6b27f3b4eae2acb5a5998db9",
      "targetEntity": "klassentreffen"
    },
    "bezeichnung": {
      "key": "bezeichnung",
      "fulltype": "string/text",
      "kind": "text",
      "required": true,
      "label": "Bezeichnung",
      "writable": true,
      "maxLength": 4000
    },
    "art": {
      "key": "art",
      "fulltype": "lookup/radio",
      "kind": "lookup",
      "required": true,
      "label": "Art",
      "writable": true,
      "options": [
        "einnahme",
        "ausgabe"
      ]
    },
    "kategorie": {
      "key": "kategorie",
      "fulltype": "lookup/select",
      "kind": "lookup",
      "required": false,
      "label": "Kategorie",
      "writable": true,
      "options": [
        "location",
        "verpflegung",
        "musik_unterhaltung",
        "dekoration",
        "teilnahmegebuehren",
        "sonstiges"
      ]
    },
    "geplanter_betrag": {
      "key": "geplanter_betrag",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Geplanter Betrag in Euro",
      "writable": true,
      "format": "currency"
    },
    "tatsaechlicher_betrag": {
      "key": "tatsaechlicher_betrag",
      "fulltype": "number",
      "kind": "number",
      "required": false,
      "label": "Tatsächlicher Betrag in Euro",
      "writable": true,
      "format": "currency"
    },
    "zahlungsdatum": {
      "key": "zahlungsdatum",
      "fulltype": "date/date",
      "kind": "date",
      "required": false,
      "label": "Zahlungsdatum",
      "writable": true
    }
  }
};

export const SHAPES: Record<EntityKey, Shape[]> = {
  "klassenkameraden": [
    {
      "kind": "choice",
      "field": "kontaktstatus",
      "count": 3
    }
  ],
  "klassentreffen": [],
  "anmeldungen": [
    {
      "kind": "choice",
      "field": "status",
      "count": 4
    },
    {
      "kind": "choice",
      "field": "zahlungsstatus",
      "count": 3
    },
    {
      "kind": "record",
      "field": "klassentreffen",
      "targetEntity": "klassentreffen"
    },
    {
      "kind": "record",
      "field": "klassenkamerad",
      "targetEntity": "klassenkameraden"
    }
  ],
  "programm_und_aufgaben": [
    {
      "kind": "choice",
      "field": "art",
      "count": 2
    },
    {
      "kind": "choice",
      "field": "status",
      "count": 3
    },
    {
      "kind": "record",
      "field": "klassentreffen",
      "targetEntity": "klassentreffen"
    },
    {
      "kind": "record",
      "field": "verantwortlicher",
      "targetEntity": "klassenkameraden"
    }
  ],
  "budget": [
    {
      "kind": "choice",
      "field": "art",
      "count": 2
    },
    {
      "kind": "choice",
      "field": "kategorie",
      "count": 6
    },
    {
      "kind": "record",
      "field": "klassentreffen",
      "targetEntity": "klassentreffen"
    }
  ]
};

/** The fields a record of this entity is recognised by (a person: first and
 *  last name; else its title-like text field) — the same choice the dashboard's
 *  enrichment makes for `<key>Name`. `useRecordSearch` resolves an applookup to
 *  this name (`ctx.ref('gast')` in `toItem`). */
export const DISPLAY_FIELDS: Record<EntityKey, string[]> = {
  "klassenkameraden": [
    "vorname",
    "nachname"
  ],
  "klassentreffen": [
    "titel"
  ],
  "anmeldungen": [
    "essenswuensche"
  ],
  "programm_und_aufgaben": [
    "titel"
  ],
  "budget": [
    "bezeichnung"
  ]
};

/** The display name of a record: its display fields joined, else the first
 *  non-empty text value, else ''. */
/** A display-field value as text: strings as they are, a lookup `{ key, label }`
 *  (either door hydrates lookups to objects) by its label — an entity whose
 *  only title-like field is a lookup/select otherwise had no name at all. */
function displayPart(v: unknown): string {
  if (typeof v === 'string') return v.trim();
  if (v && typeof v === 'object' && 'label' in v) {
    const l = (v as { label?: unknown }).label;
    return l === null || l === undefined ? '' : String(l).trim();
  }
  return '';
}

export function displayNameOf(entity: EntityKey, fields: Record<string, unknown>): string {
  const parts = (DISPLAY_FIELDS[entity] ?? [])
    .map(k => displayPart(fields[k]))
    .filter(v => v !== '');
  if (parts.length > 0) return parts.join(' ');
  for (const [k, rule] of Object.entries(FIELD_RULES[entity] ?? {})) {
    if (rule.kind !== 'text' && rule.kind !== 'email') continue;
    const v = fields[k];
    if (typeof v === 'string' && v.trim() !== '') return v.trim();
  }
  return '';
}

export function ruleOf(entity: EntityKey, key: string): FieldRule | undefined {
  return FIELD_RULES[entity]?.[key];
}

/** The field label as the user sees it — the owner's policy label first (a
 *  public page's "Felder anpassen"), runtime bundle second, generated label last. */
export function labelOf(entity: EntityKey, key: string): string {
  const own = policyLabel(entity, key);
  if (own) return own;
  const fromBundle = fieldLabel(entity, key);
  if (fromBundle !== key) return fromBundle;
  return ruleOf(entity, key)?.label ?? key;
}

export function entityLabel(entity: EntityKey): string {
  const fromBundle = appLabel(entity);
  if (fromBundle !== entity) return fromBundle;
  return ENTITIES[entity]?.label ?? entity;
}

/** Lookup options with runtime labels — the only legitimate source of `{key,label}` pairs. */
export function optionsOf(entity: EntityKey, key: string): Array<{ key: string; label: string }> {
  const generated = (LOOKUP_OPTIONS as Record<string, Record<string, Array<{ key: string; label: string }>>>)[entity]?.[key];
  if (generated && generated.length) return generated.map(o => ({ key: o.key, label: o.label }));
  const keys = ruleOf(entity, key)?.options ?? [];
  return keys.map(k => ({ key: k, label: lookupLabel(entity, key, k) ?? k }));
}

export function isEmptyValue(v: unknown): boolean {
  if (v === undefined || v === null) return true;
  if (typeof v === 'string') return v.trim() === '';
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === 'object' && 'from' in (v as object) && 'to' in (v as object)) {
    const r = v as { from: unknown; to: unknown };
    return isEmptyValue(r.from) && isEmptyValue(r.to);
  }
  return false;
}
