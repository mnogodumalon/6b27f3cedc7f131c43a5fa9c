import type { Anmeldungen, Klassentreffen, Klassenkameraden } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface AnmeldungenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Anmeldungen;
  /** N:1-Ziel „Klassentreffen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  klassentreffenList: Klassentreffen[];
  /** Klick auf die Klassentreffen-Relation → overlay.push auf dessen Detail. */
  onOpenKlassentreffen?: (record: Klassentreffen) => void;
  /** N:1-Ziel „Klassenkameraden": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  klassenkameradenList: Klassenkameraden[];
  /** Klick auf die Klassenkameraden-Relation → overlay.push auf dessen Detail. */
  onOpenKlassenkameraden?: (record: Klassenkameraden) => void;
}

export function AnmeldungenDetails({
  record,
  klassentreffenList,
  onOpenKlassentreffen,
  klassenkameradenList,
  onOpenKlassenkameraden,
}: AnmeldungenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const klassentreffenTarget = klassentreffenList.find(r => r.record_id === extractRecordId(record.fields.klassentreffen));
  const klassenkameradTarget = klassenkameradenList.find(r => r.record_id === extractRecordId(record.fields.klassenkamerad));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('anmeldungen', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('anmeldungen', 'anzahl_begleitpersonen')} value={record.fields.anzahl_begleitpersonen} format="text" />
        <RecordField label={fieldLabel('anmeldungen', 'uebernachtung')} value={record.fields.uebernachtung} format="bool" />
        <RecordField label={fieldLabel('anmeldungen', 'essenswuensche')} value={record.fields.essenswuensche} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('anmeldungen', 'zahlungsstatus')} value={record.fields.zahlungsstatus} format="pill" />
        <RecordField label={fieldLabel('anmeldungen', 'bemerkung')} value={record.fields.bemerkung} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={2}>
        <RecordRelation
          label={fieldLabel('anmeldungen', 'klassentreffen')}
          name={klassentreffenTarget?.fields.titel ?? '—'}
          meta={[klassentreffenTarget?.fields.location_name, klassentreffenTarget?.fields.location_strasse].filter(Boolean).join(' · ') || undefined}
          onClick={klassentreffenTarget && onOpenKlassentreffen ? () => onOpenKlassentreffen!(klassentreffenTarget!) : undefined}
        />
        <RecordRelation
          label={fieldLabel('anmeldungen', 'klassenkamerad')}
          name={klassenkameradTarget?.fields.vorname ?? '—'}
          meta={[klassenkameradTarget?.fields.email, klassenkameradTarget?.fields.telefon].filter(Boolean).join(' · ') || undefined}
          onClick={klassenkameradTarget && onOpenKlassenkameraden ? () => onOpenKlassenkameraden!(klassenkameradTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.ANMELDUNGEN} recordId={record.record_id} readOnly={!perms.canWrite('anmeldungen')} />
    </>
  );
}
