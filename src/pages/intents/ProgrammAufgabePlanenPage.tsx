/**
 * Programm und Aufgaben planen — 4-Schritt-Wizard.
 * Steps: 1) Klassentreffen wählen → 2) Verantwortlichen wählen → 3) Programmpunkte/Aufgaben erfassen → 4) Prüfen & anlegen.
 * Reads: klassentreffen, klassenkameraden. Writes: programm_und_aufgaben (mehrere pro Durchlauf, Status fix „offen“).
 * Composes: IntentWizardShell, EntitySelectStep, ListEntries, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { ListEntries } from '@/components/blocks/ListEntries';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText } from '@/lib/journey';
import { useProgrammAufgabePlanenFlow } from '@/lib/journey/flows/ProgrammAufgabePlanen';
import { tx } from '@/i18n';

export default function ProgrammAufgabePlanenPage() {
  const [step, setStep] = useState(1);
  const flow = useProgrammAufgabePlanenFlow({
    steps: { klassentreffen: 1, verantwortlicher: 2, titel: 3, art: 3, termin: 3, beschreibung: 3 },
    items: {
      klassentreffen: r => ({ id: r.id, title: fieldText(r, 'titel') }),
      verantwortlicher: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
      }),
    },
  });
  const f = flow.forms.programm_und_aufgaben;

  return (
    <IntentWizardShell
      title={tx('Programm und Aufgaben planen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Programmpunkte und Aufgaben mit Termin und Verantwortlichem anlegen.'),
        needs: [tx('Ein angelegtes Klassentreffen'), tx('Titel und Art der Einträge')],
      }}
    >
      <WizardStep label={tx('Klassentreffen')} description={tx('Für welches Klassentreffen planst du?')}>
        <EntitySelectStep
          {...flow.picks.klassentreffen.select}
          {...flow.pick('klassentreffen')}
          searchPlaceholder={tx('Titel suchen …')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Verantwortlicher')}
        description={tx('Wer kümmert sich um die Einträge des nächsten Schritts? Du kannst das auch offen lassen.')}
        needs={['klassentreffen']}
      >
        <EntitySelectStep
          {...flow.picks.verantwortlicher.select}
          {...flow.pick('verantwortlicher')}
          searchPlaceholder={tx('Name suchen …')}
        />
        <StepNav
          onBack={() => setStep(1)}
          onNext={() => flow.validateStep(2)}
          nextStepLabel={tx('Programm erfassen')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Programm & Aufgaben')}
        description={tx('Titel, Art und Termin erfassen — mit „Hinzufügen“ kommen mehrere Einträge zusammen.')}
        needs={['klassentreffen']}
      >
        <ListEntries list={flow.lists.programm_und_aufgaben}>
          <Bound form={f} name="titel" />
          <Bound form={f} name="art" />
          <Bound form={f} name="termin" />
          <Bound form={f} name="beschreibung" />
        </ListEntries>
        <StepNav
          onBack={() => setStep(2)}
          onNext={() => flow.validateStep(3)}
          nextStepLabel={tx('Prüfen')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')} description={tx('Alles richtig? Dann legen wir die Einträge an.')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'status', label: tx('Status'), value: tx('Offen') }]}
            whatHappensNext={tx('Jeder Eintrag wird mit dem Status „Offen“ angelegt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Budget planen'), href: '#/intents/budget-planen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Als Nächstes kannst du das Budget für das Klassentreffen planen.')}
        />
      )}
    </IntentWizardShell>
  );
}
