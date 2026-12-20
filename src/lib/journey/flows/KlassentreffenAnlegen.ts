/**
 * useKlassentreffenAnlegenFlow — the plumbing of the flow « Klassentreffen anlegen », generated from the plan.
 *
 * Writes `klassentreffen`: asks `titel`, `jubilaeum_jahre`, `termin`, `anmeldeschluss`, `location_name`, `location_strasse`, `location_hausnummer`, `location_plz`, `location_ort`, `kosten_pro_person`, `beschreibung`.
 * The hook OWNS: the form(s) with exactly these fields and the plan's required
 * ingredients, one record search per picked field (columns and filter from
 * the plan), and the submit plan with its fixed and derived values. A page
 * that only calls `flow.submit.run()` cannot write a field the plan does not
 * know — there is no way to spell it.
 *
 * YOU decide what a person notices, through the options:
 *   steps     which wizard step asks which field (default: one step per pick,
 *             then one for the typed fields, then "Prüfen" = step 2)
 *   items     how a search hit is displayed per pick (title, subtitle, status …)
 *   initial   prefills for typed fields
 *   messages  the sentence for an empty required field, per field
 *
 *   const flow = useKlassentreffenAnlegenFlow({
 *     steps: { titel: 1, jubilaeum_jahre: 1, termin: 1, anmeldeschluss: 1, location_name: 1, location_strasse: 1, location_hausnummer: 1, location_plz: 1, location_ort: 1, kosten_pro_person: 1, beschreibung: 1 },
 *   });
 *   <IntentWizardShell forms={flow.forms} draftKey={flow.draftKey} …>
 *     <Bound form={flow.forms.klassentreffen} name="titel" />
 *     <Bound form={flow.forms.klassentreffen} name="jubilaeum_jahre" />
 *     <Bound form={flow.forms.klassentreffen} name="termin" />
 *     <Bound form={flow.forms.klassentreffen} name="anmeldeschluss" />
 *     <Bound form={flow.forms.klassentreffen} name="location_name" />
 *     <Bound form={flow.forms.klassentreffen} name="location_strasse" />
 *     <Bound form={flow.forms.klassentreffen} name="location_hausnummer" />
 *     <Bound form={flow.forms.klassentreffen} name="location_plz" />
 *     <Bound form={flow.forms.klassentreffen} name="location_ort" />
 *     <Bound form={flow.forms.klassentreffen} name="kosten_pro_person" />
 *     <Bound form={flow.forms.klassentreffen} name="beschreibung" />
 *     <StepNav onNext={() => flow.validateStep(n)} />
 *     {!flow.submit.done && <SummaryStep forms={flow.formList} submit={flow.submit} />}
 *     {flow.submit.result && <SuccessStep result={flow.submit.result} forms={flow.formList} submit={flow.submit} />}
 *   </IntentWizardShell>
 */
import {
  useStepForm, useJourneySubmit, useRecordSearch,
  fieldText, fieldLookup, fieldLookups, fieldNumber, fieldDate, fieldRef,
  todayIso, nowIso, isEmptyValue, policyFixedValue, withPickPolicy, usePolicyVersion,
  type StepForm, type JourneyRecord, type RefContext, type SelectItemLike, type FormValues, type PlanStep,} from '@/lib/journey';
import { servicePort } from '@/services/journeyPort';
export type KlassentreffenAnlegenFieldKey = 'anmeldeschluss' | 'beschreibung' | 'jubilaeum_jahre' | 'kosten_pro_person' | 'location_hausnummer' | 'location_name' | 'location_ort' | 'location_plz' | 'location_strasse' | 'termin' | 'titel';

export interface KlassentreffenAnlegenForms {
  klassentreffen: StepForm<'klassentreffen'>;
}

// Alias so the option generics stay readable.
type Key = KlassentreffenAnlegenFieldKey;

export interface KlassentreffenAnlegenFlowOptions {
  /** field → wizard step that asks it; drives „Ändern“ links and answer chips. */
  steps?: Partial<Record<Key, number>>;
  initial?: Partial<Record<Key, unknown>>;
  messages?: Partial<Record<Key, string>>;
}

const DEFAULT_STEPS: Record<string, number> = {"anmeldeschluss": 1, "beschreibung": 1, "jubilaeum_jahre": 1, "kosten_pro_person": 1, "location_hausnummer": 1, "location_name": 1, "location_ort": 1, "location_plz": 1, "location_strasse": 1, "termin": 1, "titel": 1};
export const KLASSENTREFFENANLEGEN_REVIEW_STEP = 2;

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

export function useKlassentreffenAnlegenFlow(options: KlassentreffenAnlegenFlowOptions = {}) {
  const steps = { ...DEFAULT_STEPS, ...(options.steps ?? {}) } as Record<string, number>;
  const klassentreffen = useStepForm('klassentreffen', {
    fields: ["titel", "jubilaeum_jahre", "termin", "anmeldeschluss", "location_name", "location_strasse", "location_hausnummer", "location_plz", "location_ort", "kosten_pro_person", "beschreibung"],
    steps: only(steps, ["titel", "jubilaeum_jahre", "termin", "anmeldeschluss", "location_name", "location_strasse", "location_hausnummer", "location_plz", "location_ort", "kosten_pro_person", "beschreibung"]) as Record<string, number>,
    initial: only(options.initial as FormValues | undefined, ["titel", "jubilaeum_jahre", "termin", "anmeldeschluss", "location_name", "location_strasse", "location_hausnummer", "location_plz", "location_ort", "kosten_pro_person", "beschreibung"]),
    messages: only(options.messages as Record<string, string> | undefined, ["titel", "jubilaeum_jahre", "termin", "anmeldeschluss", "location_name", "location_strasse", "location_hausnummer", "location_plz", "location_ort", "kosten_pro_person", "beschreibung"]),
  });
  const forms: KlassentreffenAnlegenForms = { klassentreffen };
  // the editor of a list is not a record of its own: the review and the success
  // page read the entries (PlanStep.review), never the half-filled editor
  const formList: StepForm[] = [klassentreffen];
  // The owner's rules after the build (intent-policies.json): a fixed value
  // for a field this flow sets itself, a narrower or wider pick — read at
  // render time, so a change works on the running application.
  usePolicyVersion();
  const searches = {
  };
  // Whether a pick offers „Neu anlegen“ is the plan's call: off for the record
  // this flow changes, for multi picks, for a catalogue entity and for an
  // entity with its own flow. The page spreads `.select` and writes no `create=`.
  const picks = {
  };

  const plan: PlanStep[] = [
    {
      key: 'klassentreffen', entity: 'klassentreffen', form: klassentreffen, primary: true,    },
  ];

  const submit = useJourneySubmit(servicePort, plan, { draftKey: 'klassentreffen-anlegen' });

  /** Props for a single-record pick step: {...flow.picks.x.select} {...flow.pick('x')} */
  const pick = (field: KlassentreffenAnlegenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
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
  const pickMany = (field: KlassentreffenAnlegenFieldKey) => {
    const owner = formList.find(f => f.keys.includes(field)) ?? formList[0];
    const search = (picks as Record<string, { labelOf(id: string): string | undefined }>)[field];
    return owner.records(field, id => search?.labelOf(id));
  };
  /** Validate every field the wizard asks in step `n` — for StepNav.onNext. */
  const validateStep = (n: number): boolean =>
    formList.every(f => f.validate(f.keys.filter(k => steps[k] === n)));
  const reset = () => { submit.reset(); formList.forEach(f => f.reset()); };

  return {
    slug: 'klassentreffen-anlegen' as const,
    draftKey: 'klassentreffen-anlegen' as const,
    entity: 'klassentreffen' as const,
    form: klassentreffen,
    forms, formList, picks, submit, steps,    reviewStep: KLASSENTREFFENANLEGEN_REVIEW_STEP,
    pick, pickMany, validateStep, reset,
    // the door the hook reads through — for what it does not own: availability
    // (useOccupancy(flow.port, …)), a count (useRecordCount(flow.port, …)). A page
    // importing servicePort next to the hook fails gate 3 (fewo 05.10.2026: the
    // gate taught useOccupancy(servicePort, …) and forbade servicePort at once)
    port: servicePort,
  };
}

export type KlassentreffenAnlegenFlow = ReturnType<typeof useKlassentreffenAnlegenFlow>;
