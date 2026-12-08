import { EducationalDiagram } from "@/components/EducationalDiagram";
import type { ContentBlock } from "@/content/types";

type ResourceKind = "lesson" | "indicator";

interface Props {
  blocks: ContentBlock[];
  title: string;
  resourceKind: ResourceKind;
}

function contentId(label: string, resourceKind: ResourceKind) {
  if (label === "Definition") return "definition";
  if (label === "Core concepts") return resourceKind === "indicator" ? "formula" : "concepts";
  if (label.toLowerCase().startsWith("professional insight")) {
    return resourceKind === "indicator" ? "limits" : "practice";
  }
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function ResourceContent({ blocks, title, resourceKind }: Props) {
  return (
    <div className="lesson-body" data-testid="resource-content">
      {blocks.map((block, index) => block.kind === "diagram"
        ? <EducationalDiagram key={`${block.variant}-${index}`} title={title} variant={block.variant} />
        : <section id={contentId(block.label, resourceKind)} key={`content-${index}`}>
            <h2>{resourceKind === "indicator" && block.label === "Core concepts" ? "Core concepts and calculation" : block.label}</h2>
            <p>{block.text}</p>
          </section>)}
    </div>
  );
}
