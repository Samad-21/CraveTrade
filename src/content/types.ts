import type { ResourceDiagramId } from "./diagram-manifest";

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  phase: string;
  phaseIndex: number;
  definition: string;
  coreConcepts: string;
  insightsAndMistakes: string;
  glossaryTerms: string[];
  contentBlocks: ContentBlock[];
}

export interface Indicator {
  id: string;
  slug: string;
  name: string;
  definition: string;
  coreConcepts: string;
  insightsAndMistakes: string;
  contentBlocks: ContentBlock[];
}

export type ContentBlock =
  | { kind: "text"; label: string; text: string }
  | { kind: "diagram"; variant: ResourceDiagramId };

export interface GlossaryTerm {
  term: string;
  definition: string;
}
