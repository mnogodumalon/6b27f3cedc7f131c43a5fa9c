/**
 * Rückmeldung erfassen — 5-Schritt-Wizard.
 * Steps: 1) Anmeldung wählen → 2) Zusage/Absage → 3) Begleitung, Übernachtung, Essen → 4) Zahlung & Bemerkung → 5) Prüfen & speichern.
 * Reads: anmeldungen (offen/eingeladen). Writes: anmeldungen (update, via useRueckmeldungErfassenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldLookup } from '@/lib/journey';
import { useRueckmeldungErfassenFlow } from '@/lib/journey/flows/RueckmeldungErfassen';
import { tx } from '@/i18n';

export default function RueckmeldungErfassenPage() {
  const [step, setStep] = useState(1);
  const flow = useRueckmeldungErfassenFlow({
    steps: {
      anmeldungen: 1,
      status: 2,
      anzahl_begleitpersonen: 3,
      uebernachtung: 3,
      essenswuensche: 3,
      zahlungsstatus: 4,
      bemerkung: 4,
    },
    items: {
      anmeldungen: (r, ctx) => ({
        id: r.id,
        title: ctx.ref('klassenkamerad') ?? tx('Ohne Namen'),
        subtitle: ctx.ref('klassentreffen'),
        status: fieldLookup(r, 'status') ?? undefined,
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Rückmeldung erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Zusage oder Absage einer Anmeldung samt Details festhalten.'),
        needs: [tx('Name des Klassenkameraden'), tx('Seine Rückmeldung')],
      }}
    >
      <WizardStep label={tx('Anmeldung')} description={tx('Welche offene oder eingeladene Anmeldung möchtest du bearbeiten?')}>
        <EntitySelectStep
          {...flow.picks.anmeldungen.select}
          {...flow.pick('anmeldungen')}
          avatar="initials"
          searchPlaceholder={tx('Anmeldung suchen …')}
          emptyText={tx('Keine offene oder eingeladene Anmeldung vorhanden.')}
        />
      </WizardStep>
      <WizardStep label={tx('Rückmeldung')} description={tx('Hat die Person zu- oder abgesagt?')}>
        <div className="space-y-4">
          <Bound form={flow.forms.anmeldungen} name="status" />
          <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Details')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Details')} description={tx('Begleitpersonen, Übernachtung und Essenswünsche eintragen.')}>
        <div className="space-y-4">
          <Bound form={flow.forms.anmeldungen} name="anzahl_begleitpersonen" />
          <Bound form={flow.forms.anmeldungen} name="uebernachtung" />
          <Bound form={flow.forms.anmeldungen} name="essenswuensche" rows={3} />
          <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Zahlung')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Zahlung')} description={tx('Zahlungsstand festhalten und bei Bedarf eine Bemerkung ergänzen.')}>
        <div className="space-y-4">
          <Bound form={flow.forms.anmeldungen} name="zahlungsstatus" />
          <Bound form={flow.forms.anmeldungen} name="bemerkung" rows={3} />
          <StepNav onBack={() => setStep(3)} onNext={() => flow.validateStep(4)} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Die Anmeldung wird mit der Rückmeldung aktualisiert.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Weitere Rückmeldung'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Budget planen'), href: '#/intents/budget-planen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
