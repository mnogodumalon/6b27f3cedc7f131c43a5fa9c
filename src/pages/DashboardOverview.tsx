import { useMemo } from 'react';
import { differenceInCalendarDays, format, isValid, parseISO } from 'date-fns';
import { IconAlertTriangle, IconCalendarEvent, IconChecklist, IconPlus, IconUsers, IconWallet, IconCalendarHeart } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
// @ts-ignore — opens the flow that owns a change
import { flowActionFor } from '@/config/plan';
import type { EnrichedProgrammUndAufgaben } from '@/types/enriched';
import { lookupOption } from '@/types/app';
import { LivingAppsService, extractRecordId } from '@/services/livingAppsService';
import { formatDate, formatCurrency, lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatCard, StatCardRow } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';

function parse(s?: string): Date | null {
  if (!s) return null;
  const d = parseISO(s);
  return isValid(d) ? d : null;
}

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const {
    klassentreffen, anmeldungen, programmUndAufgaben, budget,
    setProgrammUndAufgaben, fetchAll,
  } = data;
  const clock = useClock();
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'programmUndAufgaben') return undefined;
      const key = lookupKey(top.record.fields.status) ?? 'offen';
      if (key === 'erledigt') return undefined;
      return { label: key === 'offen' ? tx('Starten') : tx('Als erledigt markieren'), onClick: () => advance(top.record) };
    },
  });
  const enrichedAnmeldungen = crud.enriched.anmeldungen;
  const enrichedAufgaben = crud.enriched.programmUndAufgaben;
  const enrichedBudget = crud.enriched.budget;

  const todayKey = format(clock, 'yyyy-MM-dd');

  // Fokus-Treffen: das nächste anstehende, sonst das jüngste
  const focus = useMemo(() => {
    const withDate = klassentreffen
      .map(k => ({ k, d: parse(k.fields.termin) }))
      .sort((a, b) => (a.d?.getTime() ?? 0) - (b.d?.getTime() ?? 0));
    const upcoming = withDate.find(x => x.d && format(x.d, 'yyyy-MM-dd') >= todayKey);
    return upcoming?.k ?? withDate[withDate.length - 1]?.k;
  }, [klassentreffen, todayKey]);
  const fid = focus?.record_id;

  const anm = useMemo(() => enrichedAnmeldungen.filter(a => extractRecordId(a.fields.klassentreffen) === fid), [enrichedAnmeldungen, fid]);
  const tasks = useMemo(() => enrichedAufgaben.filter(a => extractRecordId(a.fields.klassentreffen) === fid), [enrichedAufgaben, fid]);
  const bud = useMemo(() => enrichedBudget.filter(b => extractRecordId(b.fields.klassentreffen) === fid), [enrichedBudget, fid]);

  const advance = (r: EnrichedProgrammUndAufgaben | (typeof programmUndAufgaben)[number]) => {
    const prev = r.fields.status;
    const prevKey = lookupKey(prev) ?? 'offen';
    const next = prevKey === 'offen' ? 'in_arbeit' : 'erledigt';
    const nextVal = lookupOption('programm_und_aufgaben', 'status', next);
    const title = r.fields.titel ?? '';
    const patch = (value: typeof nextVal | undefined) =>
      setProgrammUndAufgaben(list => list.map(x => x.record_id === r.record_id ? { ...x, fields: { ...x.fields, status: value } } : x));
    patch(nextVal);
    LivingAppsService.updateProgrammUndAufgabenEntry(r.record_id, { status: next }).catch(() => fetchAll());
    undoToast(tx`${title} — ${nextVal.label}`, () => {
      patch(prev);
      LivingAppsService.updateProgrammUndAufgabenEntry(r.record_id, { status: prevKey }).catch(() => fetchAll());
    });
  };

  const zugesagt = anm.filter(a => lookupKey(a.fields.status) === 'zugesagt');
  const abgesagt = anm.filter(a => lookupKey(a.fields.status) === 'abgesagt');
  const offenAnm = anm.filter(a => ['offen', 'eingeladen', undefined].includes(lookupKey(a.fields.status)));
  const personen = zugesagt.reduce((s, a) => s + 1 + (a.fields.anzahl_begleitpersonen ?? 0), 0);
  const kosten = focus?.fields.kosten_pro_person ?? 0;

  const offeneZahlungen = zugesagt.filter(a => lookupKey(a.fields.zahlungsstatus) !== 'bezahlt');

  const openTasks = tasks
    .filter(t => lookupKey(t.fields.status) !== 'erledigt')
    .sort((a, b) => (a.fields.termin ?? '9999').localeCompare(b.fields.termin ?? '9999'));
  const overdue = openTasks.filter(t => { const d = parse(t.fields.termin); return d && format(d, 'yyyy-MM-dd') < todayKey; });

  const sumBy = (art: string, f: 'geplanter_betrag' | 'tatsaechlicher_betrag') =>
    bud.filter(b => lookupKey(b.fields.art) === art).reduce((s, b) => s + (b.fields[f] ?? 0), 0);
  const einPlan = sumBy('einnahme', 'geplanter_betrag');
  const einIst = sumBy('einnahme', 'tatsaechlicher_betrag');
  const ausPlan = sumBy('ausgabe', 'geplanter_betrag');
  const ausIst = sumBy('ausgabe', 'tatsaechlicher_betrag');
  const saldoPlan = einPlan - ausPlan;
  const saldoIst = einIst - ausIst;

  const termin = parse(focus?.fields.termin);
  const schluss = parse(focus?.fields.anmeldeschluss);
  const tageTermin = termin ? differenceInCalendarDays(termin, clock) : null;
  const tageSchluss = schluss ? differenceInCalendarDays(schluss, clock) : null;

  const anmRows = useMemo<ChartRow<(typeof anm)[number]>[]>(() => anm.map(a => ({ id: `anmeldungen:${a.record_id}`, data: a })), [anm]);
  const budRows = useMemo<ChartRow<(typeof bud)[number]>[]>(
    () => bud.filter(b => lookupKey(b.fields.art) === 'ausgabe').map(b => ({ id: `budget:${b.record_id}`, data: b })), [bud]);

  const openFirst = (ids: string[]) => {
    const id = ids[0]?.split(':')[1];
    return id;
  };

  // Kontextzeile
  let context: string;
  if (!focus) context = tx('Lege dein erstes Klassentreffen an und lade die Klassenkameraden ein.');
  else if (zugesagt.length > 0) {
    const n = namen(zugesagt.map(a => a.klassenkameradName));
    context = zugesagt.length === 1 ? tx`${n} hat zugesagt.` : tx`${n} haben zugesagt.`;
  } else if (offenAnm.length > 0) {
    context = tx`Noch keine Zusagen — ${namen(offenAnm.map(a => a.klassenkameradName))} warten auf Antwort.`;
  } else {
    context = tx`Für ${focus.fields.titel ?? ''} sind noch keine Anmeldungen erfasst.`;
  }
  if (tageTermin !== null && tageTermin >= 0) context += ' ' + tx`Noch ${tageTermin} Tage bis zum Treffen.`;

  const progressBar = (ist: number, plan: number, color: string) => (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${plan > 0 ? Math.min(100, (ist / plan) * 100) : 0}%` }} />
    </div>
  );

  const hero = overdue.length > 0 ? (
    <HeroBanner
      icon={<IconAlertTriangle size={18} />}
      action={{ label: tx('Weiter'), onClick: () => advance(overdue[0]) }}
    >
      <b>{namen(overdue.map(t => t.fields.titel ?? ''))}</b>{' '}
      {tx`überfällig — fällig war`} {formatDate(overdue[0].fields.termin)}
      {overdue[0].verantwortlicherName ? ` · ${overdue[0].verantwortlicherName}` : ''}.
    </HeroBanner>
  ) : undefined;

  const empty = !focus;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        {focus && crud.anmeldungen.canWrite && (
          <Button onClick={() => crud.anmeldungen.openCreate({ klassentreffen: focus.record_id })}>
            <IconPlus size={16} className="shrink-0" />
            <span>{tx('Anmeldung erfassen')}</span>
          </Button>
        )}
      </div>

      {empty ? (
        <div className="flex flex-col items-center gap-3 rounded-[27px] bg-card p-10 text-center shadow-lg">
          <IconCalendarHeart size={48} className="text-muted-foreground" />
          <p className="max-w-md text-sm text-muted-foreground">{tx('Noch kein Klassentreffen angelegt. Starte mit Termin, Location und Kosten.')}</p>
          {crud.klassentreffen.canWrite && (
            <Button onClick={() => crud.klassentreffen.openCreate({ jubilaeum_jahre: 45 })}>{tx('Klassentreffen anlegen')}</Button>
          )}
        </div>
      ) : (
        <DashboardGrid
          variant="split"
          hero={hero}
          kpis={
            <StatCardRow>
              <StatCard
                title={tx('Zusagen')}
                value={zugesagt.length}
                description={tx`${personen} Personen inkl. Begleitung · ${abgesagt.length} Absagen`}
                icon={<IconUsers size={18} className="text-muted-foreground" />}
                tone={zugesagt.length > 0 ? 'success' : 'default'}
                footer={<span className="text-xs text-muted-foreground">{tx`von ${anm.length} Eingeladenen`}</span>}
              />
              <StatCard
                title={tx('Offene Aufgaben')}
                value={openTasks.length}
                description={openTasks.length === 0 ? tx('Alles erledigt') : tx`von ${tasks.length} Aufgaben und Programmpunkten`}
                icon={<IconChecklist size={18} className="text-muted-foreground" />}
              />
              <StatCard
                title={tx('Budget-Saldo')}
                value={formatCurrency(saldoIst)}
                description={tx`geplant ${formatCurrency(saldoPlan)}`}
                icon={<IconWallet size={18} className="text-muted-foreground" />}
                tone={saldoIst < 0 ? 'warning' : 'default'}
              />
              <StatCard
                title={tx('Tage bis Anmeldeschluss')}
                value={tageSchluss === null ? '–' : tageSchluss < 0 ? tx('Vorbei') : tageSchluss}
                description={tageTermin !== null && tageTermin >= 0 ? tx`Treffen am ${formatDate(focus?.fields.termin)} (in ${tageTermin} Tagen)` : tx`Treffen am ${formatDate(focus?.fields.termin)}`}
                icon={<IconCalendarEvent size={18} className="text-muted-foreground" />}
                tone={tageSchluss !== null && tageSchluss >= 0 && tageSchluss <= 14 ? 'warning' : 'default'}
              />
            </StatCardRow>
          }
          aside={
            <>
              <WorkList
                title={tx('Offene Aufgaben')}
                items={openTasks.map(t => ({
                  id: t.record_id,
                  title: t.fields.titel ?? '',
                  secondLine: (
                    <>
                      <span className={`font-medium ${overdue.includes(t) ? 'text-destructive' : 'text-foreground'}`}>{t.fields.status?.label ?? tx('Offen')}</span>
                      <span className="text-muted-foreground"> · {t.verantwortlicherName || tx('Ohne Verantwortlichen')} · {formatDate(t.fields.termin)}</span>
                    </>
                  ),
                  action: { label: lookupKey(t.fields.status) === 'in_arbeit' ? tx('✓ Erledigt') : tx('▶ Starten'), onClick: () => advance(t) },
                }))}
                onItemClick={id => { const r = programmUndAufgaben.find(x => x.record_id === id); if (r) crud.programmUndAufgaben.openDetail(r); }}
                empty={{ text: tx('Alle Aufgaben erledigt.'), action: crud.programmUndAufgaben.canWrite ? { label: tx('Aufgabe anlegen'), onClick: () => crud.programmUndAufgaben.openCreate({ klassentreffen: focus.record_id }) } : undefined }}
              />
              <WorkList
                title={tx('Offene Zahlungen')}
                items={offeneZahlungen.map(a => {
                  const betrag = kosten * (1 + (a.fields.anzahl_begleitpersonen ?? 0));
                  const go = flowActionFor('anmeldungen', 'zahlungsstatus', a.record_id, 'bezahlt');
                  return {
                    id: a.record_id,
                    title: a.klassenkameradName,
                    secondLine: (
                      <>
                        <span className="font-medium text-amber-600">{a.fields.zahlungsstatus?.label ?? tx('Offen')}</span>
                        <span className="text-muted-foreground"> · {formatCurrency(betrag)}</span>
                      </>
                    ),
                    action: go ? { label: tx('Zahlung erfassen'), onClick: go } : undefined,
                  };
                })}
                onItemClick={id => { const r = anmeldungen.find(x => x.record_id === id); if (r) crud.anmeldungen.openDetail(r); }}
                empty={{ text: tx('Alle Zusagen sind bezahlt.') }}
              />
            </>
          }
          primary={
            <div className="space-y-6">
              <div className="overflow-hidden rounded-[27px] bg-card p-6 shadow-lg">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{appLabel('budget')}</h2>
                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium">{tx('Einnahmen')}</span>
                      <span className="truncate text-sm text-muted-foreground">{formatCurrency(einIst)} / {formatCurrency(einPlan)}</span>
                    </div>
                    {progressBar(einIst, einPlan, 'bg-emerald-500')}
                  </div>
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium">{tx('Ausgaben')}</span>
                      <span className="truncate text-sm text-muted-foreground">{formatCurrency(ausIst)} / {formatCurrency(ausPlan)}</span>
                    </div>
                    {progressBar(ausIst, ausPlan, ausIst > ausPlan ? 'bg-destructive' : 'bg-primary')}
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{tx('tatsächlich / geplant')}</p>
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                <ChartWidget
                  title={tx('Anmeldungen nach Status')}
                  rows={anmRows}
                  dimension={{ kind: 'category', accessor: r => r.data.fields.status, label: tx('Status') }}
                  tone={seg => (seg.key === 'offen' ? 'warning' : 'default')}
                  interaction={{
                    mode: 'drill',
                    onSegmentClick: seg => {
                      const id = openFirst(seg.rowIds);
                      const r = anmeldungen.find(x => x.record_id === id);
                      if (r) crud.anmeldungen.openDetail(r);
                    },
                  }}
                />
                <ChartWidget
                  title={tx('Ausgaben nach Kategorie')}
                  rows={budRows}
                  dimension={{ kind: 'category', accessor: r => r.data.fields.kategorie, label: tx('Kategorie') }}
                  measure={{ aggregate: 'sum', label: tx('Tatsächlich'), value: r => r.data.fields.tatsaechlicher_betrag ?? null, format: 'currency' }}
                  interaction={{
                    mode: 'drill',
                    onSegmentClick: seg => {
                      const id = openFirst(seg.rowIds);
                      const r = budget.find(x => x.record_id === id);
                      if (r) crud.budget.openDetail(r);
                    },
                  }}
                />
              </div>
            </div>
          }
        />
      )}
      {crud.surfaces}
    </div>
  );
}
