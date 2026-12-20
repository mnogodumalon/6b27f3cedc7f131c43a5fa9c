/**
 * Klassentreffen anlegen — 4-Schritt-Wizard plus Prüfen.
 * Steps: 1) Titel & Jubiläum → 2) Termin & Anmeldeschluss → 3) Location → 4) Kosten & Beschreibung → 5) Prüfen & anlegen.
 * Reads: nothing. Writes: klassentreffen (via useKlassentreffenAnlegenFlow).
 * Composes: IntentWizardShell, WizardStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { useKlassentreffenAnlegenFlow } from '@/lib/journey/flows/KlassentreffenAnlegen';
import { tx } from '@/i18n';

export default function KlassentreffenAnlegenPage() {
  const [step, setStep] = useState(1);
  const flow = useKlassentreffenAnlegenFlow({
    steps: {
      titel: 1, jubilaeum_jahre: 1,
      termin: 2, anmeldeschluss: 2,
      location_name: 3, location_strasse: 3, location_hausnummer: 3, location_plz: 3, location_ort: 3,
      kosten_pro_person: 4, beschreibung: 4,
    },
  });
  const f = flow.forms.klassentreffen;

  return (
    <IntentWizardShell
      title={tx('Klassentreffen anlegen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Lege das Klassentreffen mit Termin, Location und Kosten an.'),
        needs: [tx('Titel und Termin'), tx('Adresse der Location'), tx('Kosten pro Person')],
      }}
    >
      <WizardStep label={tx('Titel')} description={tx('Wie heißt das Treffen und welches Jubiläum wird gefeiert?')}>
        <div className="space-y-4">
          <Bound form={f} name="titel" />
          <Bound form={f} name="jubilaeum_jahre" />
          <StepNav onNext={() => flow.validateStep(1)} nextStepLabel={tx('Termin')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Termin')} description={tx('Wann findet das Treffen statt und bis wann können sich alle anmelden?')}>
        <div className="space-y-4">
          <Bound form={f} name="termin" />
          <Bound form={f} name="anmeldeschluss" />
          <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Location')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Location')} description={tx('Wo treffen wir uns?')}>
        <div className="space-y-4">
          <Bound form={f} name="location_name" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2"><Bound form={f} name="location_strasse" /></div>
            <Bound form={f} name="location_hausnummer" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Bound form={f} name="location_plz" />
            <div className="sm:col-span-2"><Bound form={f} name="location_ort" /></div>
          </div>
          <StepNav onBack={() => setStep(2)} onNext={() => flow.validateStep(3)} nextStepLabel={tx('Kosten')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Kosten')} description={tx('Was kostet die Teilnahme und was sollen alle wissen?')}>
        <div className="space-y-4">
          <Bound form={f} name="kosten_pro_person" />
          <Bound form={f} name="beschreibung" rows={4} />
          <StepNav onBack={() => setStep(3)} onNext={() => flow.validateStep(4)} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>
      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Danach kannst du Klassenkameraden zum Treffen einladen.')}
          />
        )}
      </WizardStep>
      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Klassenkameraden einladen'), href: '#/intents/klassenkameraden-einladen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
