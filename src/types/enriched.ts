import type { Anmeldungen, Budget, ProgrammUndAufgaben } from './app';

export type EnrichedAnmeldungen = Anmeldungen & {
  klassentreffenName: string;
  klassenkameradName: string;
};

export type EnrichedProgrammUndAufgaben = ProgrammUndAufgaben & {
  klassentreffenName: string;
  verantwortlicherName: string;
};

export type EnrichedBudget = Budget & {
  klassentreffenName: string;
};
