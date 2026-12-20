/**
 * useProgrammAufgabePlanenFlow — the plumbing of the flow « Programm und Aufgaben planen », generated from the plan.
 *
 * Writes `programm_und_aufgaben` SEVERAL times — one record per entry of `flow.lists.programm_und_aufgaben`; the form is the editor of one entry: asks `klassentreffen`, `titel`, `art`, `termin`, `verantwortlicher`, `beschreibung`; sets `status` itself.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 4)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   Lists (several records of one entity per run): `flow.lists.<key>` holds the
 *   entries — `add()` validates the editor form and takes its values as one more
 *   record, `remove(id)`, `edit(id)` (back into the editor), `entries`, `count`.
 *   Render the editor's fields INSIDE <ListEntries list={flow.lists.<key>}> (the
 *   block adds „Hinzufügen“ and the entry list); „Weiter“ on that step takes a
 *   filled editor as one more entry and needs at least one entry.
 *
 *   const flow = useProgrammAufgabePlanenFlow({
 *     steps: { klassentreffen: 1, verantwortlicher: 2, titel: 3, art: 3, termin: 3, beschreibung: 3 },
 *     items: { klassentreffen: r => ({ id: r.id, title: fieldText(r, 'titel') }) },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <EntitySelectStep {...flow.picks.klassentreffen.select} {...flow.pick('klassentreffen')} />
 *     <EntitySelectStep {...flow.picks.verantwortlicher.select} {...flow.pick('verantwortlicher')} />
 *     <ListEntries list={flow.lists.programm_und_aufgaben}><Bound form={flow.forms.programm_und_aufgaben} name="titel" /><Bound form={flow.forms.programm_und_aufgaben} name="art" /><Bound form={flow.forms.programm_und_aufgaben} name="termin" /><Bound form={flow.forms.programm_und_aufgaben} name="beschreibung" /></ListEntries>
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} />}
 *   </IntentWizardShell>
 */
import { useState } from 'react';
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion,
  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep, type SummaryItem,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
import { pickHint, whereSentence, type PickWhere } from '@/lib/journey/policy';
import { labelOf, optionsOf, type EntityKey } from '@/lib/journey/rules';
import { entityLabel } from '@/lib/journey/rules';
export type ProgrammAufgabePlanenFieldKey = 'art' | 'beschreibung' | 'klassentreffen' | 'termin' | 'titel' | 'verantwortlicher';

export interface ProgrammAufgabePlanenForms {
  programm_und_aufgaben: StepForm<'programm_und_aufgaben'>;
}

// Alias so the option generics stay readable.
type Key = ProgrammAufgabePlanenFieldKey;

export interface ProgrammAufgabePlanenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
  /** How a search hit reads — the card's title/subtitle/status per pick. */
  items?: {
    klassentreffen?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
    verantwortlicher?: (record: JourneyRecord, ctx: RefContext) => SelectItemLike;
  };
}

/** One entry of a list the flow creates several records from (`flow.lists.<key>`). */
export interface ListEntry { id: string; values: FormValues; labels: Record<string, string>; rows: SummaryItem[] }

const DEFAULT_STEPS: Record<string, number> = {"art": 3, "beschreibung": 3, "klassentreffen": 1, "termin": 3, "titel": 3, "verantwortlicher": 2};
export const PROGRAMMAUFGABEPLANEN_REVIEW_STEP = 4;

function fromPick<T>(pick: { recordOf(id: string): JourneyRecord | undefined }, form: StepForm, field: string, read: (r: JourneyRecord) => T): T | undefined {
  const id = form.get(field);
  const rec = typeof id === 'string' && id ? pick.recordOf(id) : undefined;
  return rec ? read(rec) : undefined;
}
function isoDaysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// Returns T, not Partial<T>: a Record's index signature is already "maybe
// absent", and Partial<Record<string, string>> does not assign to the
// Record<string, string> useStepForm wants (tsc, live 23.09.2026 — eight
// errors, one per hook, caught only in the sandbox build).
function only<T extends Record<string, unknown>>(obj: T | undefined, keys: string[]): T | undefined {
  if (!obj) return undefined;
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in obj) out[k] = obj[k];
  return out as T;
}

function hasValues(form: StepForm): boolean {
  return form.keys.some(k => !isEmptyValue(form.values[k]));
}

export function useProgrammAufgabePlanenFlow(options: ProgrammAufgabePlanenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const programm_und_aufgaben = useStepForm('programm_und_aufgaben', {
    fields: ["klassentreffen", "titel", "art", "termin", "verantwortlicher", "beschreibung"],
    steps: only(steps, ["klassentreffen", "titel", "art", "termin", "verantwortlicher", "beschreibung"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["klassentreffen", "titel", "art", "termin", "verantwortlicher", "beschreibung"]),
    messages: only(options.messages as Record<string, string> | undefined, ["klassentreffen", "titel", "art", "termin", "verantwortlicher", "beschreibung"]),
  });
  const [programm_und_aufgabenEntries, setProgrammUndAufgabenEntries] = useState<ListEntry[]>([]);
  const forms: ProgrammAufgabePlanenForms = { programm_und_aufgaben };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [];
  const allForms: StepForm[] = [programm_und_aufgaben];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  const searches = {
    klassentreffen: useRecordSearch(servicePort, 'klassentreffen', withPickPolicy('klassentreffen', {
      searchFields: ["titel"] as never,
      toItem: options.items?.klassentreffen as never,
    })),
    verantwortlicher: useRecordSearch(servicePort, 'klassenkameraden', withPickPolicy('verantwortlicher', {
      searchFields: ["vorname", "nachname"] as never,
      filter: "r.v_kontaktstatus != 'verstorben'",
      where: (r: JourneyRecord) => (fieldLookup(r, "kontaktstatus")?.key ?? null) !== "verstorben",
      toItem: options.items?.verantwortlicher as never,
    })),
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  // what the person sees under the search field: the rule that narrows the
  // pick (the owner's, else the plan's) — and the link that changes it
  const hintFor = (key: string, entity: EntityKey, planned: PickWhere | null) => pickHint(key, planned,
    w => whereSentence(w, f => labelOf(entity, f), (f, v) => optionsOf(entity, f).find(o => o.key === String(v))?.label ?? String(v)),
    `#/verwaltung/anwendung?line=intent:programm-aufgabe-planen:read:${entity}`);
  // a fixed value the flow sets itself, as a review row with the link that changes it
  const setting = (entity: EntityKey, field: string, value: unknown): SummaryItem => ({
    key: `setting:${entity}.${field}`, label: labelOf(entity, field),
    value: optionsOf(entity, field).find(o => o.key === String(value))?.label ?? String(value ?? ''),
    href: `#/verwaltung/anwendung?line=intent:programm-aufgabe-planen:write:${entity}.${field}`,
  });
  const picks = {
    klassentreffen: { ...searches.klassentreffen, select: { ...searches.klassentreffen.select, create: false as boolean, hint: hintFor('klassentreffen', 'klassentreffen', null as PickWhere | null) } },
    verantwortlicher: { ...searches.verantwortlicher, select: { ...searches.verantwortlicher.select, create: false as boolean, hint: hintFor('verantwortlicher', 'klassenkameraden', {"conditions": [{"field": "kontaktstatus", "op": "ne", "value": "verstorben"}], "mode": "all"} as PickWhere | null) } },
  };

  // Lists — several records of one entity in one run („ein paar Termine“): the
  // editor form takes one entry at a time, `add()` validates it and puts it on
  // the list, the plan creates one record per entry (02.11.2026: the wish said
  // several, the flow made exactly one and nobody reported the difference)
  const lists = {
    programm_und_aufgaben: {
      entries: programm_und_aufgabenEntries,
      count: programm_und_aufgabenEntries.length,
      label: entityLabel('programm_und_aufgaben'),
      /** Validates the editor and takes its values as one more `programm_und_aufgaben`; false when a required field is empty. */
      add: (): boolean => {
        if (!programm_und_aufgaben.validate()) return false;
        const rows = programm_und_aufgaben.summary().filter(r => r.value !== '—');
        const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        setProgrammUndAufgabenEntries(list => [...list, { id, values: programm_und_aufgaben.payload(), labels: { ...programm_und_aufgaben.labels }, rows }]);
        programm_und_aufgaben.reset();
        return true;
      },
      remove: (id: string) => setProgrammUndAufgabenEntries(list => list.filter(e => e.id !== id)),
      /** Takes an entry back into the editor to change it. */
      edit: (id: string) => {
        const e = programm_und_aufgabenEntries.find(x => x.id === id);
        if (!e) return;
        setProgrammUndAufgabenEntries(list => list.filter(x => x.id !== id));
        programm_und_aufgaben.reset(e.values, e.labels);
      },
    },
  };
  const plan: PlanStep[] = [
    ...programm_und_aufgabenEntries.map((entry, i) => ({
      key: `programm_und_aufgaben:${entry.id}`, entity: 'programm_und_aufgaben', label: `${entityLabel('programm_und_aufgaben')} ${i + 1}`,
      values: (): FormValues => ({
        ...entry.values,
        status: policyFixedValue('programm_und_aufgaben', 'status') ?? "offen",
      }),
      // the review lists every entry („1. Termin: …“); „Ändern“ leads back to the list's step
      review: () => entry.rows.map(r => ({ ...r, key: `programm_und_aufgaben:${entry.id}:${r.key}`, label: `${i + 1}. ${r.label}`, step: steps[r.key] })),
    } as PlanStep)),
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'programm-aufgabe-planen' });

  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: ProgrammAufgabePlanenFieldKey) => {
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return {
      selectedId: (typeof owner.get(field) === 'string' ? (owner.get(field) as string) : null) || null,
      // `field as never` collapsed the conditional SetArgs<E, never> to never and
      // no argument was assignable any more (tsc, live 23.09.2026); widen `set`
      // itself instead — the label stays a required third argument.
      onSelect: (id: string) => (owner.set as (k: string, v: unknown, l?: string) => void)(field, id, search?.labelOf(id)),
    };
  };
  /** Props for a multi-record pick step: {...flow.picks.x.select} {...flow.pickMany('x')} */
  const pickMany = (field: ProgrammAufgabePlanenFieldKey) => {
    const owner = allForms.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)))    // the list's step: a filled editor is taken as one more entry; at least one entry is needed
    && (steps['klassentreffen'] !== n || (hasValues(programm_und_aufgaben) ? lists.programm_und_aufgaben.add() : programm_und_aufgabenEntries.length > 0 || programm_und_aufgaben.validate()));
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); programm_und_aufgaben.reset(); setProgrammUndAufgabenEntries([]); };

  return {
    slug: 'programm-aufgabe-planen' as const,
    draftKey: 'programm-aufgabe-planen' as const,
    entity: 'programm_und_aufgaben' as const,
    form: programm_und_aufgaben,
    forms, formList, picks, submit, steps, lists,    reviewStep: PROGRAMMAUFGABEPLANEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,
    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    port: servicePort,
  };
}

export type ProgrammAufgabePlanenFlow = ReturnType<typeof useProgrammAufgabePlanenFlow>;
