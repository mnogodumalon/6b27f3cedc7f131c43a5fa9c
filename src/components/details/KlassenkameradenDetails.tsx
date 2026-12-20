import type { Klassenkameraden, Anmeldungen, ProgrammUndAufgaben } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';

export interface KlassenkameradenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Klassenkameraden;
  /** 1:N „Anmeldungen" (klassenkamerad): VOLLE Liste — der Block filtert auf diesen Record. */
  anmeldungenList: Anmeldungen[];
  /** Zeilen-Klick → overlay.push auf das Anmeldungen-Detail (nie der Edit-Dialog). */
  onOpenAnmeldungen: (record: Anmeldungen) => void;
  /** Kontextuelles „+": öffnet den Anmeldungen-Dialog mit diesem Record vorgesetzt. */
  onAddAnmeldungen?: () => void;
  /** 1:N „Programm und Aufgaben" (verantwortlicher): VOLLE Liste — der Block filtert auf diesen Record. */
  programmUndAufgabenList: ProgrammUndAufgaben[];
  /** Zeilen-Klick → overlay.push auf das ProgrammUndAufgaben-Detail (nie der Edit-Dialog). */
  onOpenProgrammUndAufgaben: (record: ProgrammUndAufgaben) => void;
  /** Kontextuelles „+": öffnet den ProgrammUndAufgaben-Dialog mit diesem Record vorgesetzt. */
  onAddProgrammUndAufgaben?: () => void;
}

export function KlassenkameradenDetails({
  record,
  anmeldungenList,
  onOpenAnmeldungen,
  onAddAnmeldungen,
  programmUndAufgabenList,
  onOpenProgrammUndAufgaben,
  onAddProgrammUndAufgaben,
}: KlassenkameradenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('klassenkameraden', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'geburtsname')} value={record.fields.geburtsname} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'strasse')} value={record.fields.strasse} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'hausnummer')} value={record.fields.hausnummer} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'plz')} value={record.fields.plz} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'ort')} value={record.fields.ort} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('klassenkameraden', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('klassenkameraden', 'kontaktstatus')} value={record.fields.kontaktstatus} format="pill" />
        <RecordField label={fieldLabel('klassenkameraden', 'bemerkungen')} value={record.fields.bemerkungen} format="longtext" className="md:col-span-2" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('anmeldungen')}
        items={anmeldungenList.filter(r => extractRecordId(r.fields.klassenkamerad) === record.record_id)}
        map={() => ({ name: appLabel('anmeldungen'), meta: undefined })}
        onOpen={onOpenAnmeldungen}
        onAdd={onAddAnmeldungen}
        getKey={r => r.record_id}
      />

      <SatelliteSection
        title={appLabel('programm_und_aufgaben')}
        items={programmUndAufgabenList.filter(r => extractRecordId(r.fields.verantwortlicher) === record.record_id)}
        map={r => ({ name: r.fields.titel ?? appLabel('programm_und_aufgaben'), meta: r.fields.termin })}
        onOpen={onOpenProgrammUndAufgaben}
        onAdd={onAddProgrammUndAufgaben}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.KLASSENKAMERADEN} recordId={record.record_id} readOnly={!perms.canWrite('klassenkameraden')} />
    </>
  );
}
