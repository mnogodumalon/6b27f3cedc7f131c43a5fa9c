/**
 * Budget planen — 3-Schritt-Wizard.
 * Steps: 1) Klassentreffen wählen → 2) Budgetposten (Bezeichnung, Art, Kategorie, geplanter Betrag) erfassen → 3) Prüfen & anlegen.
 * Reads: klassentreffen. Writes: budget (mehrere Datensätze pro Durchlauf, via useBudgetPlanenFlow).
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
import { fieldText, fieldDate } from '@/lib/journey';
import { useBudgetPlanenFlow } from '@/lib/journey/flows/BudgetPlanen';
import { tx } from '@/i18n';

export default function BudgetPlanenPage() {
  const [step, setStep] = useState(1);
  const flow = useBudgetPlanenFlow({
    steps: { klassentreffen: 1, bezeichnung: 2, art: 2, kategorie: 2, geplanter_betrag: 2 },
    items: {
      klassentreffen: r => ({
        id: r.id,
        title: fieldText(r, 'titel'),
        subtitle: fieldDate(r, 'termin') ?? undefined,
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Budget planen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Einnahmen und Ausgaben mit geplanten Beträgen für ein Klassentreffen erfassen.'),
        needs: [tx('Das Klassentreffen'), tx('Bezeichnung und geplanter Betrag je Posten')],
      }}
    >
      <WizardStep label={tx('Klassentreffen')} description={tx('Für welches Klassentreffen planst du das Budget?')}>
        <EntitySelectStep
          {...flow.picks.klassentreffen.select}
          {...flow.pick('klassentreffen')}
          searchPlaceholder={tx('Titel suchen …')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Budgetposten')}
        description={tx('Erfasse nacheinander Einnahmen und Ausgaben mit Art, Kategorie und geplantem Betrag.')}
        needs={['klassentreffen']}
      >
        <div className="space-y-4">
          <ListEntries list={flow.lists.budget}>
            <Bound form={flow.forms.budget} name="bezeichnung" />
            <Bound form={flow.forms.budget} name="art" />
            <Bound form={flow.forms.budget} name="kategorie" />
            <Bound form={flow.forms.budget} name="geplanter_betrag" hint={tx('In Euro, z. B. 250')} />
          </ListEntries>
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Für jeden Posten wird ein Budgeteintrag zum Klassentreffen angelegt.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          next={[
            { label: tx('Programm und Aufgaben planen'), href: '#/intents/programm-aufgabe-planen' },
            { label: tx('Klassenkameraden einladen'), href: '#/intents/klassenkameraden-einladen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
