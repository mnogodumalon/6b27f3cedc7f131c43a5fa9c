import type { Budget, Klassentreffen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface BudgetDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Budget;
  /** N:1-Ziel „Klassentreffen": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  klassentreffenList: Klassentreffen[];
  /** Klick auf die Klassentreffen-Relation → overlay.push auf dessen Detail. */
  onOpenKlassentreffen?: (record: Klassentreffen) => void;
}

export function BudgetDetails({
  record,
  klassentreffenList,
  onOpenKlassentreffen,
}: BudgetDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const klassentreffenTarget = klassentreffenList.find(r => r.record_id === extractRecordId(record.fields.klassentreffen));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('budget', 'bezeichnung')} value={record.fields.bezeichnung} format="text" />
        <RecordField label={fieldLabel('budget', 'art')} value={record.fields.art} format="pill" />
        <RecordField label={fieldLabel('budget', 'kategorie')} value={record.fields.kategorie} format="pill" />
        <RecordField label={fieldLabel('budget', 'geplanter_betrag')} value={record.fields.geplanter_betrag} format="text" />
        <RecordField label={fieldLabel('budget', 'tatsaechlicher_betrag')} value={record.fields.tatsaechlicher_betrag} format="text" />
        <RecordField label={fieldLabel('budget', 'zahlungsdatum')} value={record.fields.zahlungsdatum} format="date" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('budget', 'klassentreffen')}
          name={klassentreffenTarget?.fields.titel ?? '—'}
          meta={[klassentreffenTarget?.fields.location_name, klassentreffenTarget?.fields.location_strasse].filter(Boolean).join(' · ') || undefined}
          onClick={klassentreffenTarget && onOpenKlassentreffen ? () => onOpenKlassentreffen!(klassentreffenTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.BUDGET} recordId={record.record_id} readOnly={!perms.canWrite('budget')} />
    </>
  );
}
