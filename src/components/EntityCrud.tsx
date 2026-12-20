/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'klassenkameraden'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.klassenkameraden.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.klassenkameraden.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.klassenkameraden.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.klassenkameraden              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   klassenkameraden: vorname, nachname, geburtsname, strasse, hausnummer, plz, ort, email, …  ·  ← anmeldungen (list + contextual +) · ← programm_und_aufgaben (list + contextual +)
 *   klassentreffen: titel, jubilaeum_jahre, termin, anmeldeschluss, location_name, location_strasse, location_hausnummer, location_plz, …  ·  ← anmeldungen (list + contextual +) · ← programm_und_aufgaben (list + contextual +) · ← budget (list + contextual +)
 *   anmeldungen: klassentreffen, klassenkamerad, status, anzahl_begleitpersonen, uebernachtung, essenswuensche, zahlungsstatus, bemerkung  ·  → klassentreffen · → klassenkameraden
 *   programm_und_aufgaben: klassentreffen, titel, art, termin, verantwortlicher, status, beschreibung  ·  → klassentreffen · → klassenkameraden
 *   budget: klassentreffen, bezeichnung, art, kategorie, geplanter_betrag, tatsaechlicher_betrag, zahlungsdatum  ·  → klassentreffen
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { Klassenkameraden, Klassentreffen, Anmeldungen, ProgrammUndAufgaben, Budget } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichAnmeldungen, enrichProgrammUndAufgaben, enrichBudget } from '@/lib/enrich';
import type { EnrichedAnmeldungen, EnrichedProgrammUndAufgaben, EnrichedBudget } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { KlassenkameradenDialog, type KlassenkameradenDialogDefaults } from '@/components/dialogs/KlassenkameradenDialog';
import { KlassenkameradenDetails } from '@/components/details/KlassenkameradenDetails';
import { KlassentreffenDialog, type KlassentreffenDialogDefaults } from '@/components/dialogs/KlassentreffenDialog';
import { KlassentreffenDetails } from '@/components/details/KlassentreffenDetails';
import { AnmeldungenDialog, type AnmeldungenDialogDefaults } from '@/components/dialogs/AnmeldungenDialog';
import { AnmeldungenDetails } from '@/components/details/AnmeldungenDetails';
import { ProgrammUndAufgabenDialog, type ProgrammUndAufgabenDialogDefaults } from '@/components/dialogs/ProgrammUndAufgabenDialog';
import { ProgrammUndAufgabenDetails } from '@/components/details/ProgrammUndAufgabenDetails';
import { BudgetDialog, type BudgetDialogDefaults } from '@/components/dialogs/BudgetDialog';
import { BudgetDetails } from '@/components/details/BudgetDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'klassenkameraden'; record: Klassenkameraden }
  | { type: 'klassentreffen'; record: Klassentreffen }
  | { type: 'anmeldungen'; record: EnrichedAnmeldungen }
  | { type: 'programmUndAufgaben'; record: EnrichedProgrammUndAufgaben }
  | { type: 'budget'; record: EnrichedBudget };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  klassenkameraden: EntityCrudApi<Klassenkameraden, KlassenkameradenDialogDefaults>;
  klassentreffen: EntityCrudApi<Klassentreffen, KlassentreffenDialogDefaults>;
  anmeldungen: EntityCrudApi<Anmeldungen, AnmeldungenDialogDefaults>;
  programmUndAufgaben: EntityCrudApi<ProgrammUndAufgaben, ProgrammUndAufgabenDialogDefaults>;
  budget: EntityCrudApi<Budget, BudgetDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { klassenkameraden: Klassenkameraden[]; klassentreffen: Klassentreffen[]; anmeldungen: EnrichedAnmeldungen[]; programmUndAufgaben: EnrichedProgrammUndAufgaben[]; budget: EnrichedBudget[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [klassenkameradenDialog, setKlassenkameradenDialog] = useState<{ defaults?: KlassenkameradenDialogDefaults; editing?: Klassenkameraden } | null>(null);
  const [klassentreffenDialog, setKlassentreffenDialog] = useState<{ defaults?: KlassentreffenDialogDefaults; editing?: Klassentreffen } | null>(null);
  const [anmeldungenDialog, setAnmeldungenDialog] = useState<{ defaults?: AnmeldungenDialogDefaults; editing?: Anmeldungen } | null>(null);
  const [programmUndAufgabenDialog, setProgrammUndAufgabenDialog] = useState<{ defaults?: ProgrammUndAufgabenDialogDefaults; editing?: ProgrammUndAufgaben } | null>(null);
  const [budgetDialog, setBudgetDialog] = useState<{ defaults?: BudgetDialogDefaults; editing?: Budget } | null>(null);
  const enrichedAnmeldungen = useMemo(() => enrichAnmeldungen(data.anmeldungen, { klassentreffenMap: data.klassentreffenMap, klassenkameradenMap: data.klassenkameradenMap }), [data.anmeldungen, data.klassentreffenMap, data.klassenkameradenMap]);
  const enrichedProgrammUndAufgaben = useMemo(() => enrichProgrammUndAufgaben(data.programmUndAufgaben, { klassentreffenMap: data.klassentreffenMap, klassenkameradenMap: data.klassenkameradenMap }), [data.programmUndAufgaben, data.klassentreffenMap, data.klassenkameradenMap]);
  const enrichedBudget = useMemo(() => enrichBudget(data.budget, { klassentreffenMap: data.klassentreffenMap }), [data.budget, data.klassentreffenMap]);

  function detailKlassenkameraden(record: Klassenkameraden, push = false) {
    const item: OverlayItem = { type: 'klassenkameraden', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitKlassenkameraden(fields: Klassenkameraden['fields']) {
    const editing = klassenkameradenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setKlassenkameraden(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateKlassenkameradenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('klassenkameraden')} — ${t('crud_updated')}`, async () => {
        data.setKlassenkameraden(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateKlassenkameradenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createKlassenkameradenEntry(fields);
      undoToast(`${appLabel('klassenkameraden')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailKlassentreffen(record: Klassentreffen, push = false) {
    const item: OverlayItem = { type: 'klassentreffen', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitKlassentreffen(fields: Klassentreffen['fields']) {
    const editing = klassentreffenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setKlassentreffen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateKlassentreffenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('klassentreffen')} — ${t('crud_updated')}`, async () => {
        data.setKlassentreffen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateKlassentreffenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createKlassentreffenEntry(fields);
      undoToast(`${appLabel('klassentreffen')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailAnmeldungen(record: Anmeldungen, push = false) {
    const rec = enrichedAnmeldungen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'anmeldungen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitAnmeldungen(fields: Anmeldungen['fields']) {
    const editing = anmeldungenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setAnmeldungen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateAnmeldungenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('anmeldungen')} — ${t('crud_updated')}`, async () => {
        data.setAnmeldungen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateAnmeldungenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createAnmeldungenEntry(fields);
      undoToast(`${appLabel('anmeldungen')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailProgrammUndAufgaben(record: ProgrammUndAufgaben, push = false) {
    const rec = enrichedProgrammUndAufgaben.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'programmUndAufgaben', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitProgrammUndAufgaben(fields: ProgrammUndAufgaben['fields']) {
    const editing = programmUndAufgabenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setProgrammUndAufgaben(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateProgrammUndAufgabenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('programm_und_aufgaben')} — ${t('crud_updated')}`, async () => {
        data.setProgrammUndAufgaben(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateProgrammUndAufgabenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createProgrammUndAufgabenEntry(fields);
      undoToast(`${appLabel('programm_und_aufgaben')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  function detailBudget(record: Budget, push = false) {
    const rec = enrichedBudget.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'budget', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitBudget(fields: Budget['fields']) {
    const editing = budgetDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setBudget(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateBudgetEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('budget')} — ${t('crud_updated')}`, async () => {
        data.setBudget(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateBudgetEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
    } else {
      await LivingAppsService.createBudgetEntry(fields);
      undoToast(`${appLabel('budget')} — ${t('crud_created')}`);
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <KlassenkameradenDialog
        open={klassenkameradenDialog !== null}
        onClose={() => setKlassenkameradenDialog(null)}
        onSubmit={submitKlassenkameraden}
        defaultValues={klassenkameradenDialog?.defaults}
        recordId={klassenkameradenDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Klassenkameraden']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Klassenkameraden']}
      />
      <KlassentreffenDialog
        open={klassentreffenDialog !== null}
        onClose={() => setKlassentreffenDialog(null)}
        onSubmit={submitKlassentreffen}
        defaultValues={klassentreffenDialog?.defaults}
        recordId={klassentreffenDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['Klassentreffen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Klassentreffen']}
      />
      <AnmeldungenDialog
        open={anmeldungenDialog !== null}
        onClose={() => setAnmeldungenDialog(null)}
        onSubmit={submitAnmeldungen}
        defaultValues={anmeldungenDialog?.defaults}
        recordId={anmeldungenDialog?.editing?.record_id}
        klassentreffenList={data.klassentreffen}
        klassenkameradenList={data.klassenkameraden}
        enablePhotoScan={AI_PHOTO_SCAN['Anmeldungen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Anmeldungen']}
      />
      <ProgrammUndAufgabenDialog
        open={programmUndAufgabenDialog !== null}
        onClose={() => setProgrammUndAufgabenDialog(null)}
        onSubmit={submitProgrammUndAufgaben}
        defaultValues={programmUndAufgabenDialog?.defaults}
        recordId={programmUndAufgabenDialog?.editing?.record_id}
        klassentreffenList={data.klassentreffen}
        klassenkameradenList={data.klassenkameraden}
        enablePhotoScan={AI_PHOTO_SCAN['ProgrammUndAufgaben']}
        enablePhotoLocation={AI_PHOTO_LOCATION['ProgrammUndAufgaben']}
      />
      <BudgetDialog
        open={budgetDialog !== null}
        onClose={() => setBudgetDialog(null)}
        onSubmit={submitBudget}
        defaultValues={budgetDialog?.defaults}
        recordId={budgetDialog?.editing?.record_id}
        klassentreffenList={data.klassentreffen}
        enablePhotoScan={AI_PHOTO_SCAN['Budget']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Budget']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'klassenkameraden') {
            return (
              <>
                <RecordHeader title={top.record.fields.vorname ?? appLabel('klassenkameraden')} subtitle={undefined} />
                <KlassenkameradenDetails
                  record={top.record}
                  anmeldungenList={data.anmeldungen}
                  onOpenAnmeldungen={(r) => detailAnmeldungen(r, true)}
                  onAddAnmeldungen={perms.canWrite('anmeldungen') ? () => setAnmeldungenDialog({ defaults: { klassenkamerad: createRecordUrl(APP_IDS.KLASSENKAMERADEN, top.record.record_id) } }) : undefined}
                  programmUndAufgabenList={data.programmUndAufgaben}
                  onOpenProgrammUndAufgaben={(r) => detailProgrammUndAufgaben(r, true)}
                  onAddProgrammUndAufgaben={perms.canWrite('programm_und_aufgaben') ? () => setProgrammUndAufgabenDialog({ defaults: { verantwortlicher: createRecordUrl(APP_IDS.KLASSENKAMERADEN, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'klassentreffen') {
            return (
              <>
                <RecordHeader title={top.record.fields.titel ?? appLabel('klassentreffen')} subtitle={top.record.fields.termin ? formatDate(top.record.fields.termin) : undefined} />
                <KlassentreffenDetails
                  record={top.record}
                  anmeldungenList={data.anmeldungen}
                  onOpenAnmeldungen={(r) => detailAnmeldungen(r, true)}
                  onAddAnmeldungen={perms.canWrite('anmeldungen') ? () => setAnmeldungenDialog({ defaults: { klassentreffen: createRecordUrl(APP_IDS.KLASSENTREFFEN, top.record.record_id) } }) : undefined}
                  programmUndAufgabenList={data.programmUndAufgaben}
                  onOpenProgrammUndAufgaben={(r) => detailProgrammUndAufgaben(r, true)}
                  onAddProgrammUndAufgaben={perms.canWrite('programm_und_aufgaben') ? () => setProgrammUndAufgabenDialog({ defaults: { klassentreffen: createRecordUrl(APP_IDS.KLASSENTREFFEN, top.record.record_id) } }) : undefined}
                  budgetList={data.budget}
                  onOpenBudget={(r) => detailBudget(r, true)}
                  onAddBudget={perms.canWrite('budget') ? () => setBudgetDialog({ defaults: { klassentreffen: createRecordUrl(APP_IDS.KLASSENTREFFEN, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'anmeldungen') {
            return (
              <>
                <RecordHeader title={appLabel('anmeldungen')} subtitle={undefined} />
                <AnmeldungenDetails
                  record={top.record}
                  klassentreffenList={data.klassentreffen}
                  onOpenKlassentreffen={(r) => detailKlassentreffen(r, true)}
                  klassenkameradenList={data.klassenkameraden}
                  onOpenKlassenkameraden={(r) => detailKlassenkameraden(r, true)}
                />
              </>
            );
          }
          if (top.type === 'programmUndAufgaben') {
            return (
              <>
                <RecordHeader title={top.record.fields.titel ?? appLabel('programm_und_aufgaben')} subtitle={top.record.fields.termin ? formatDate(top.record.fields.termin) : undefined} />
                <ProgrammUndAufgabenDetails
                  record={top.record}
                  klassentreffenList={data.klassentreffen}
                  onOpenKlassentreffen={(r) => detailKlassentreffen(r, true)}
                  klassenkameradenList={data.klassenkameraden}
                  onOpenKlassenkameraden={(r) => detailKlassenkameraden(r, true)}
                />
              </>
            );
          }
          if (top.type === 'budget') {
            return (
              <>
                <RecordHeader title={top.record.fields.bezeichnung ?? appLabel('budget')} subtitle={top.record.fields.zahlungsdatum ? formatDate(top.record.fields.zahlungsdatum) : undefined} />
                <BudgetDetails
                  record={top.record}
                  klassentreffenList={data.klassentreffen}
                  onOpenKlassentreffen={(r) => detailKlassentreffen(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'klassenkameraden') return perms.canWrite('klassenkameraden');
          if (top.type === 'klassentreffen') return perms.canWrite('klassentreffen');
          if (top.type === 'anmeldungen') return perms.canWrite('anmeldungen');
          if (top.type === 'programmUndAufgaben') return perms.canWrite('programm_und_aufgaben');
          if (top.type === 'budget') return perms.canWrite('budget');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'klassenkameraden') setKlassenkameradenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'klassentreffen') setKlassentreffenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'anmeldungen') setAnmeldungenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'programmUndAufgaben') setProgrammUndAufgabenDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'budget') setBudgetDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    klassenkameraden: {
      openCreate: (defaults?: KlassenkameradenDialogDefaults) => (perms.canWrite('klassenkameraden') ? setKlassenkameradenDialog({ defaults }) : refuse()),
      openEdit: (record: Klassenkameraden) => (perms.canWrite('klassenkameraden') ? setKlassenkameradenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Klassenkameraden) => detailKlassenkameraden(record, false),
      canWrite: perms.canWrite('klassenkameraden'),
    },
    klassentreffen: {
      openCreate: (defaults?: KlassentreffenDialogDefaults) => (perms.canWrite('klassentreffen') ? setKlassentreffenDialog({ defaults }) : refuse()),
      openEdit: (record: Klassentreffen) => (perms.canWrite('klassentreffen') ? setKlassentreffenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Klassentreffen) => detailKlassentreffen(record, false),
      canWrite: perms.canWrite('klassentreffen'),
    },
    anmeldungen: {
      openCreate: (defaults?: AnmeldungenDialogDefaults) => (perms.canWrite('anmeldungen') ? setAnmeldungenDialog({ defaults }) : refuse()),
      openEdit: (record: Anmeldungen) => (perms.canWrite('anmeldungen') ? setAnmeldungenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Anmeldungen) => detailAnmeldungen(record, false),
      canWrite: perms.canWrite('anmeldungen'),
    },
    programmUndAufgaben: {
      openCreate: (defaults?: ProgrammUndAufgabenDialogDefaults) => (perms.canWrite('programm_und_aufgaben') ? setProgrammUndAufgabenDialog({ defaults }) : refuse()),
      openEdit: (record: ProgrammUndAufgaben) => (perms.canWrite('programm_und_aufgaben') ? setProgrammUndAufgabenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: ProgrammUndAufgaben) => detailProgrammUndAufgaben(record, false),
      canWrite: perms.canWrite('programm_und_aufgaben'),
    },
    budget: {
      openCreate: (defaults?: BudgetDialogDefaults) => (perms.canWrite('budget') ? setBudgetDialog({ defaults }) : refuse()),
      openEdit: (record: Budget) => (perms.canWrite('budget') ? setBudgetDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Budget) => detailBudget(record, false),
      canWrite: perms.canWrite('budget'),
    },
    enriched: { klassenkameraden: data.klassenkameraden, klassentreffen: data.klassentreffen, anmeldungen: enrichedAnmeldungen, programmUndAufgaben: enrichedProgrammUndAufgaben, budget: enrichedBudget },
  };
}
