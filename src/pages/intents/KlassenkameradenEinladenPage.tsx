/**
 * Klassenkameraden einladen — 3-Schritt-Wizard.
 * Steps: 1) Klassentreffen wählen → 2) Mehrere Klassenkameraden auswählen → 3) Prüfen & Anmeldungen anlegen.
 * Reads: klassentreffen, klassenkameraden, anmeldungen (Duplikat-Check). Writes: anmeldungen (status eingeladen, zahlungsstatus offen).
 * Composes: IntentWizardShell, EntitySelectStep, ListEntries, StepNav, SummaryStep, SuccessStep.
 */
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldLookup, fieldRef, refFilter } from '@/lib/journey';
import { useKlassenkameradenEinladenFlow } from '@/lib/journey/flows/KlassenkameradenEinladen';
import { tx } from '@/i18n';
import { useState } from 'react';

export default function KlassenkameradenEinladenPage() {
  const [step, setStep] = useState(1);
  const flow = useKlassenkameradenEinladenFlow({
    steps: { klassentreffen: 1, klassenkamerad: 2 },
    items: {
      klassentreffen: r => ({
        id: r.id,
        title: fieldText(r, 'titel'),
        subtitle: fieldDate(r, 'termin') ?? undefined,
      }),
      klassenkamerad: r => {
        const status = fieldLookup(r, 'kontaktstatus');
        return {
          id: r.id,
          title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
          subtitle: fieldText(r, 'ort') || undefined,
          status: status ?? undefined,
        };
      },
    },
  });

  const list = flow.lists.anmeldungen;
  const treffenId = flow.forms.anmeldungen.get('klassentreffen') as string | null;

  // Duplicate check: the same Klassenkamerad must not be invited twice to one Klassentreffen.
  const checkUnique = async (): Promise<boolean | string> => {
    if (!treffenId) return tx('Bitte zuerst ein Klassentreffen wählen.');
    const message = tx('Dieser Klassenkamerad ist zu diesem Klassentreffen schon angemeldet.');
    const existing = await flow.port.list('anmeldungen', { filter: refFilter('klassentreffen', treffenId) });
    const taken = new Set(existing.map(a => fieldRef(a, 'klassenkamerad')).filter(Boolean) as string[]);
    const current = flow.forms.anmeldungen.get('klassenkamerad') as string | null;
    const chosen = list.entries.map(e => (e as { values?: Record<string, unknown> }).values?.klassenkamerad as string | undefined);
    if (current && taken.has(current)) return message;
    if (chosen.some(id => id && taken.has(id))) return message;
    return true;
  };

  return (
    <IntentWizardShell
      title={tx('Klassenkameraden einladen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Lade mehrere Klassenkameraden auf einmal zu einem Klassentreffen ein.'),
        needs: [tx('Das Klassentreffen'), tx('Die Klassenkameraden, die du einladen willst')],
      }}
    >
      <WizardStep label={tx('Klassentreffen')} description={tx('Zu welchem Klassentreffen möchtest du einladen?')}>
        <EntitySelectStep
          {...flow.picks.klassentreffen.select}
          {...flow.pick('klassentreffen')}
          searchPlaceholder={tx('Titel suchen …')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Klassenkameraden')}
        description={tx('Wähle einen Klassenkameraden und füge ihn hinzu — wiederhole das für alle, die du einladen willst.')}
        needs={['klassentreffen']}
      >
        <ListEntries list={list} addLabel={tx('Klassenkamerad hinzufügen')}>
          <EntitySelectStep
            {...flow.picks.klassenkamerad.select}
            {...flow.pick('klassenkamerad')}
            avatar="initials"
            searchPlaceholder={tx('Name oder Ort suchen …')}
          />
        </ListEntries>
        <StepNav
          onBack={() => setStep(1)}
          onNext={async () => {
            const unique = await checkUnique();
            if (unique !== true) return unique;
            return flow.validateStep(2);
          }}
          nextStepLabel={tx('Prüfen')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Kontrolliere die Einladungen, bevor sie angelegt werden.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[
              { key: 'status', label: tx('Status'), value: tx('Eingeladen') },
              { key: 'zahlungsstatus', label: tx('Zahlungsstatus'), value: tx('Offen') },
            ]}
            whatHappensNext={tx('Für jeden Klassenkameraden wird eine Anmeldung mit Status „Eingeladen“ angelegt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          whatHappensNext={tx('Sobald jemand antwortet, kannst du die Rückmeldung erfassen.')}
          next={[
            { label: tx('Rückmeldung erfassen'), href: '#/intents/rueckmeldung-erfassen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
