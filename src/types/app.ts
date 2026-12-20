import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Klassenkameraden {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    geburtsname?: string;
    strasse?: string;
    hausnummer?: string;
    plz?: string;
    ort?: string;
    email?: string;
    telefon?: string;
    kontaktstatus?: LookupValue;
    bemerkungen?: string;
  };
}

export interface Klassentreffen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    jubilaeum_jahre?: number;
    termin?: string; // Format: YYYY-MM-DD oder ISO String
    anmeldeschluss?: string; // Format: YYYY-MM-DD oder ISO String
    location_name?: string;
    location_strasse?: string;
    location_hausnummer?: string;
    location_plz?: string;
    location_ort?: string;
    kosten_pro_person?: number;
    beschreibung?: string;
  };
}

export interface Anmeldungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    klassentreffen?: RecordUrl; // applookup -> URL zu 'Klassentreffen' Record
    klassenkamerad?: RecordUrl; // applookup -> URL zu 'Klassenkameraden' Record
    status?: LookupValue;
    anzahl_begleitpersonen?: number;
    uebernachtung?: boolean;
    essenswuensche?: string;
    zahlungsstatus?: LookupValue;
    bemerkung?: string;
  };
}

export interface ProgrammUndAufgaben {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    klassentreffen?: RecordUrl; // applookup -> URL zu 'Klassentreffen' Record
    titel?: string;
    art?: LookupValue;
    termin?: string; // Format: YYYY-MM-DD oder ISO String
    verantwortlicher?: RecordUrl; // applookup -> URL zu 'Klassenkameraden' Record
    status?: LookupValue;
    beschreibung?: string;
  };
}

export interface Budget {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    klassentreffen?: RecordUrl; // applookup -> URL zu 'Klassentreffen' Record
    bezeichnung?: string;
    art?: LookupValue;
    kategorie?: LookupValue;
    geplanter_betrag?: number;
    tatsaechlicher_betrag?: number;
    zahlungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
  };
}

export const APP_IDS = {
  KLASSENKAMERADEN: '6b27f3af648ab565a65857d2',
  KLASSENTREFFEN: '6b27f3b4eae2acb5a5998db9',
  ANMELDUNGEN: '6b27f3b60ae26eb8f9ba18a2',
  PROGRAMM_UND_AUFGABEN: '6b27f3b68a9c838295e6f875',
  BUDGET: '6b27f3b7e30fd23b83124d97',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'klassenkameraden': {
    kontaktstatus: [{ key: "adresse_bekannt", get label() { return lookupLabel('klassenkameraden', 'kontaktstatus', "adresse_bekannt") ?? "Adresse bekannt"; } }, { key: "adresse_unbekannt", get label() { return lookupLabel('klassenkameraden', 'kontaktstatus', "adresse_unbekannt") ?? "Adresse unbekannt"; } }, { key: "verstorben", get label() { return lookupLabel('klassenkameraden', 'kontaktstatus', "verstorben") ?? "Verstorben"; } }],
  },
  'anmeldungen': {
    status: [{ key: "offen", get label() { return lookupLabel('anmeldungen', 'status', "offen") ?? "Offen"; } }, { key: "eingeladen", get label() { return lookupLabel('anmeldungen', 'status', "eingeladen") ?? "Eingeladen"; } }, { key: "zugesagt", get label() { return lookupLabel('anmeldungen', 'status', "zugesagt") ?? "Zugesagt"; } }, { key: "abgesagt", get label() { return lookupLabel('anmeldungen', 'status', "abgesagt") ?? "Abgesagt"; } }],
    zahlungsstatus: [{ key: "offen", get label() { return lookupLabel('anmeldungen', 'zahlungsstatus', "offen") ?? "Offen"; } }, { key: "teilweise_bezahlt", get label() { return lookupLabel('anmeldungen', 'zahlungsstatus', "teilweise_bezahlt") ?? "Teilweise bezahlt"; } }, { key: "bezahlt", get label() { return lookupLabel('anmeldungen', 'zahlungsstatus', "bezahlt") ?? "Bezahlt"; } }],
  },
  'programm_und_aufgaben': {
    art: [{ key: "programmpunkt", get label() { return lookupLabel('programm_und_aufgaben', 'art', "programmpunkt") ?? "Programmpunkt"; } }, { key: "aufgabe", get label() { return lookupLabel('programm_und_aufgaben', 'art', "aufgabe") ?? "Aufgabe"; } }],
    status: [{ key: "offen", get label() { return lookupLabel('programm_und_aufgaben', 'status', "offen") ?? "Offen"; } }, { key: "in_arbeit", get label() { return lookupLabel('programm_und_aufgaben', 'status', "in_arbeit") ?? "In Arbeit"; } }, { key: "erledigt", get label() { return lookupLabel('programm_und_aufgaben', 'status', "erledigt") ?? "Erledigt"; } }],
  },
  'budget': {
    art: [{ key: "einnahme", get label() { return lookupLabel('budget', 'art', "einnahme") ?? "Einnahme"; } }, { key: "ausgabe", get label() { return lookupLabel('budget', 'art', "ausgabe") ?? "Ausgabe"; } }],
    kategorie: [{ key: "location", get label() { return lookupLabel('budget', 'kategorie', "location") ?? "Location"; } }, { key: "verpflegung", get label() { return lookupLabel('budget', 'kategorie', "verpflegung") ?? "Verpflegung"; } }, { key: "musik_unterhaltung", get label() { return lookupLabel('budget', 'kategorie', "musik_unterhaltung") ?? "Musik und Unterhaltung"; } }, { key: "dekoration", get label() { return lookupLabel('budget', 'kategorie', "dekoration") ?? "Dekoration"; } }, { key: "teilnahmegebuehren", get label() { return lookupLabel('budget', 'kategorie', "teilnahmegebuehren") ?? "Teilnahmegebühren"; } }, { key: "sonstiges", get label() { return lookupLabel('budget', 'kategorie', "sonstiges") ?? "Sonstiges"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'klassenkameraden': {
    'vorname': 'string/text',
    'nachname': 'string/text',
    'geburtsname': 'string/text',
    'strasse': 'string/text',
    'hausnummer': 'string/text',
    'plz': 'string/text',
    'ort': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'kontaktstatus': 'lookup/select',
    'bemerkungen': 'string/textarea',
  },
  'klassentreffen': {
    'titel': 'string/text',
    'jubilaeum_jahre': 'number',
    'termin': 'date/datetimeminute',
    'anmeldeschluss': 'date/date',
    'location_name': 'string/text',
    'location_strasse': 'string/text',
    'location_hausnummer': 'string/text',
    'location_plz': 'string/text',
    'location_ort': 'string/text',
    'kosten_pro_person': 'number',
    'beschreibung': 'string/textarea',
  },
  'anmeldungen': {
    'klassentreffen': 'applookup/select',
    'klassenkamerad': 'applookup/select',
    'status': 'lookup/radio',
    'anzahl_begleitpersonen': 'number',
    'uebernachtung': 'bool',
    'essenswuensche': 'string/textarea',
    'zahlungsstatus': 'lookup/select',
    'bemerkung': 'string/textarea',
  },
  'programm_und_aufgaben': {
    'klassentreffen': 'applookup/select',
    'titel': 'string/text',
    'art': 'lookup/radio',
    'termin': 'date/datetimeminute',
    'verantwortlicher': 'applookup/select',
    'status': 'lookup/select',
    'beschreibung': 'string/textarea',
  },
  'budget': {
    'klassentreffen': 'applookup/select',
    'bezeichnung': 'string/text',
    'art': 'lookup/radio',
    'kategorie': 'lookup/select',
    'geplanter_betrag': 'number',
    'tatsaechlicher_betrag': 'number',
    'zahlungsdatum': 'date/date',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
  'klassentreffen': [
    { field: 'klassentreffen', entity: 'anmeldungen' },
    { field: 'klassentreffen', entity: 'programm_und_aufgaben' },
    { field: 'klassentreffen', entity: 'budget' },
  ],
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateKlassenkameraden = StripLookup<Klassenkameraden['fields']>;
export type CreateKlassentreffen = StripLookup<Klassentreffen['fields']>;
export type CreateAnmeldungen = StripLookup<Anmeldungen['fields']>;
export type CreateProgrammUndAufgaben = StripLookup<ProgrammUndAufgaben['fields']>;
export type CreateBudget = StripLookup<Budget['fields']>;