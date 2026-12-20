import type { Klassentreffen, Anmeldungen, ProgrammUndAufgaben, Budget } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';

export interface KlassentreffenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Klassentreffen;
  /** 1:N „Anmeldungen" (klassentreffen): VOLLE Liste — der Block filtert auf diesen Record. */
  anmeldungenList: Anmeldungen[];
  /** Zeilen-Klick → overlay.push auf das Anmeldungen-Detail (nie der Edit-Dialog). */
  onOpenAnmeldungen: (record: Anmeldungen) => void;
  /** Kontextuelles „+": öffnet den Anmeldungen-Dialog mit diesem Record vorgesetzt. */
  onAddAnmeldungen?: () => void;
  /** 1:N „Programm und Aufgaben" (klassentreffen): VOLLE Liste — der Block filtert auf diesen Record. */
  programmUndAufgabenList: ProgrammUndAufgaben[];
  /** Zeilen-Klick → overlay.push auf das ProgrammUndAufgaben-Detail (nie der Edit-Dialog). */
  onOpenProgrammUndAufgaben: (record: ProgrammUndAufgaben) => void;
  /** Kontextuelles „+": öffnet den ProgrammUndAufgaben-Dialog mit diesem Record vorgesetzt. */
  onAddProgrammUndAufgaben?: () => void;
  /** 1:N „Budget" (klassentreffen): VOLLE Liste — der Block filtert auf diesen Record. */
  budgetList: Budget[];
  /** Zeilen-Klick → overlay.push auf das Budget-Detail (nie der Edit-Dialog). */
  onOpenBudget: (record: Budget) => void;
  /** Kontextuelles „+": öffnet den Budget-Dialog mit diesem Record vorgesetzt. */
  onAddBudget?: () => void;
}

export function KlassentreffenDetails({
  record,
  anmeldungenList,
  onOpenAnmeldungen,
  onAddAnmeldungen,
  programmUndAufgabenList,
  onOpenProgrammUndAufgaben,
  onAddProgrammUndAufgaben,
  budgetList,
  onOpenBudget,
  onAddBudget,
}: KlassentreffenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('klassentreffen', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'jubilaeum_jahre')} value={record.fields.jubilaeum_jahre} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'termin')} value={record.fields.termin} format="datetime" />
        <RecordField label={fieldLabel('klassentreffen', 'anmeldeschluss')} value={record.fields.anmeldeschluss} format="date" />
        <RecordField label={fieldLabel('klassentreffen', 'location_name')} value={record.fields.location_name} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'location_strasse')} value={record.fields.location_strasse} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'location_hausnummer')} value={record.fields.location_hausnummer} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'location_plz')} value={record.fields.location_plz} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'location_ort')} value={record.fields.location_ort} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'kosten_pro_person')} value={record.fields.kosten_pro_person} format="text" />
        <RecordField label={fieldLabel('klassentreffen', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('anmeldungen')}
        items={anmeldungenList.filter(r => extractRecordId(r.fields.klassentreffen) === record.record_id)}
        map={() => ({ name: appLabel('anmeldungen'), meta: undefined })}
        onOpen={onOpenAnmeldungen}
        onAdd={onAddAnmeldungen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('programm_und_aufgaben')}
        items={programmUndAufgabenList.filter(r => extractRecordId(r.fields.klassentreffen) === record.record_id)}
        map={r => ({ name: r.fields.titel ?? appLabel('programm_und_aufgaben'), meta: r.fields.termin })}
        onOpen={onOpenProgrammUndAufgaben}
        onAdd={onAddProgrammUndAufgaben}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('budget')}
        items={budgetList.filter(r => extractRecordId(r.fields.klassentreffen) === record.record_id)}
        map={r => ({ name: r.fields.bezeichnung ?? appLabel('budget'), meta: r.fields.zahlungsdatum })}
        onOpen={onOpenBudget}
        onAdd={onAddBudget}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.KLASSENTREFFEN} recordId={record.record_id} readOnly={!perms.canWrite('klassentreffen')} />
    </>
  );
}
