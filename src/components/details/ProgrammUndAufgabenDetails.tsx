import type { ProgrammUndAufgaben, Klassentreffen, Klassenkameraden } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface ProgrammUndAufgabenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: ProgrammUndAufgaben;
  /** N:1-Ziel „Klassentreffen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  klassentreffenList: Klassentreffen[];
  /** Klick auf die Klassentreffen-Relation → overlay.push auf dessen Detail. */
  onOpenKlassentreffen?: (record: Klassentreffen) => void;
  /** N:1-Ziel „Klassenkameraden": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  klassenkameradenList: Klassenkameraden[];
  /** Klick auf die Klassenkameraden-Relation → overlay.push auf dessen Detail. */
  onOpenKlassenkameraden?: (record: Klassenkameraden) => void;
}

export function ProgrammUndAufgabenDetails({
  record,
  klassentreffenList,
  onOpenKlassentreffen,
  klassenkameradenList,
  onOpenKlassenkameraden,
}: ProgrammUndAufgabenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const klassentreffenTarget = klassentreffenList.find(r => r.record_id === extractRecordId(record.fields.klassentreffen));
  const verantwortlicherTarget = klassenkameradenList.find(r => r.record_id === extractRecordId(record.fields.verantwortlicher));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('programm_und_aufgaben', 'titel')} value={record.fields.titel} format="text" />
        <RecordField label={fieldLabel('programm_und_aufgaben', 'art')} value={record.fields.art} format="pill" />
        <RecordField label={fieldLabel('programm_und_aufgaben', 'termin')} value={record.fields.termin} format="datetime" />
        <RecordField label={fieldLabel('programm_und_aufgaben', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('programm_und_aufgaben', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('programm_und_aufgaben', 'klassentreffen')}
          name={klassentreffenTarget?.fields.titel ?? '—'}
          meta={[klassentreffenTarget?.fields.location_name, klassentreffenTarget?.fields.location_strasse].filter(Boolean).join(' · ') || undefined}
          onClick={klassentreffenTarget && onOpenKlassentreffen ? () => onOpenKlassentreffen!(klassentreffenTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('programm_und_aufgaben', 'verantwortlicher')}
          name={verantwortlicherTarget?.fields.vorname ?? '—'}
          meta={[verantwortlicherTarget?.fields.email, verantwortlicherTarget?.fields.telefon].filter(Boolean).join(' · ') || undefined}
          onClick={verantwortlicherTarget && onOpenKlassenkameraden ? () => onOpenKlassenkameraden!(verantwortlicherTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.PROGRAMM_UND_AUFGABEN} recordId={record.record_id} readOnly={!perms.canWrite('programm_und_aufgaben')} />
    </>
  );
}
