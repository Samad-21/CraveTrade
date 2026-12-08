from pathlib import Path
from collections import Counter
import json
import re

from docx import Document


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "SMC_Master_Manuscript_v1_Draft.docx"
OUT = ROOT / "src" / "content" / "generated" / "manuscript.json"
RESOURCE_DIAGRAMS = {
    "0.1": "0.1", "0.2": "0.2", "0.3": "0.3", "0.4": "0.4",
    "1.1": "1.1", "1.2": "1.2", "1.3": "1.3", "1.4": "1.4",
    "1.5": "1.5", "1.6": "1.6", "1.7": "1.7",
    "2.1": "2.1", "2.2": "2.2", "2.3": "2.3", "2.4": "2.4", "2.5": "2.5",
    "3.1": "3.1", "3.2": "3.2", "3.3": "3.3", "3.4": "3.4", "3.5": "3.5",
    "3.6": "3.6", "3.7": "3.7",
    "4.1": "4.1", "4.2": "4.2", "4.3": "4.3", "4.4": "4.4",
    "5.1": "5.1", "5.2": "5.2", "5.3": "5.3", "5.4": "5.4", "5.5": "5.5",
    "6.1": "6.1", "6.2": "6.2",
    "7.1": "7.1", "7.2": "7.2", "7.3": "7.3", "8.1": "8.1",
    "IND-01": "IND-01", "IND-02": "IND-02", "IND-03": "IND-03", "IND-04": "IND-04",
    "IND-05": "IND-05", "IND-06": "IND-06", "IND-07": "IND-07", "IND-08": "IND-08",
    "IND-09": "IND-09", "IND-10": "IND-10", "IND-11": "IND-11", "IND-12": "IND-12",
}


def slugify(value: str) -> str:
    value = value.lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return re.sub(r"^-|-$", "", value)


def new_resource(kind: str, resource_id: str, title: str, phase: str, phase_index: int) -> dict:
    resource = {
        "id": resource_id,
        "slug": (resource_id.replace(".", "-") + "-" + slugify(title)) if kind == "lesson" else slugify(re.sub(r"\s*\([A-Z]+\)\s*$", "", title)),
        "title": title,
        "phase": phase,
        "phaseIndex": phase_index,
        "definition": "",
        "coreConcepts": "",
        "insightsAndMistakes": "",
        "contentBlocks": [],
        "glossaryTerms": [],
        "_sourceParagraphs": [],
        "_figureCount": 0,
        "_figureCaptionCount": 0,
    }
    if kind == "indicator":
        resource["name"] = title
    return resource


def split_labeled_paragraph(text: str) -> tuple[str, str]:
    match = re.match(r"^([^:]{1,70}):\s*(.*)$", text)
    if not match:
        return "Manuscript note", text
    return match.group(1).strip(), match.group(2).strip()


def parse_glossary(text: str) -> list[dict]:
    terms = []
    for entry in text.split(";"):
        if ":" not in entry:
            continue
        term, definition = entry.split(":", 1)
        term, definition = term.strip(), definition.strip()
        if term and definition:
            terms.append({"term": term, "definition": definition})
    return terms


def main():
    if not SOURCE.exists():
        raise FileNotFoundError(f"Manuscript source not found: {SOURCE}")

    doc = Document(SOURCE)
    lessons, indicators, glossary = [], [], []
    phase = ""
    phase_index = -1
    current = None
    reading_glossary = False
    embedded_figure_count = 0

    for paragraph_index, paragraph in enumerate(doc.paragraphs):
        text = paragraph.text.strip()
        style = paragraph.style.name if paragraph.style else ""

        if style == "Heading 1":
            current = None
            reading_glossary = False
            phase_match = re.match(r"^Phase\s+(\d+)\s+[—-]\s+(.+)$", text)
            if phase_match:
                phase_index = int(phase_match.group(1))
                phase = phase_match.group(2).strip()
            continue

        if style == "Heading 2":
            current = None
            reading_glossary = False

            lesson_match = re.match(r"^(\d+\.\d+)\s+[—-]\s+(.+)$", text)
            if lesson_match:
                lesson_id, title = lesson_match.groups()
                current = new_resource("lesson", lesson_id, title, phase, phase_index)
                if lesson_id == "0.1":
                    current["slug"] = "0-1-what-is-smc"
                lessons.append(current)
                continue

            indicator_match = re.match(r"^(IND-\d+)\s+[—-]\s+(.+)$", text)
            if indicator_match:
                indicator_id, name = indicator_match.groups()
                current = new_resource("indicator", indicator_id, name, "", -1)
                indicators.append(current)
                continue

            if text.casefold() == "glossary":
                reading_glossary = True
            continue

        if reading_glossary and text:
            glossary.extend(parse_glossary(text))
            continue

        if current is None:
            continue

        if text:
            current["_sourceParagraphs"].append({
                "paragraph": paragraph_index + 1,
                "style": style,
                "text": text,
            })

        embedded_images = paragraph._element.xpath(".//a:blip")
        for _ in embedded_images:
            variant = RESOURCE_DIAGRAMS.get(current["id"])
            if not variant:
                raise ValueError(f"No dark-theme illustration mapping for resource {current['id']}")
            current["contentBlocks"].append({"kind": "diagram", "variant": variant})
            current["_figureCount"] += 1
            embedded_figure_count += 1

        if not text:
            continue

        figure_match = re.match(r"^Figure\s+([\d.]+)\s+[—-]\s*(.*)$", text)
        if figure_match:
            figure_number, _caption = figure_match.groups()
            if figure_number != current["id"] or current["_figureCount"] == 0:
                raise ValueError(f"Unmatched source figure caption at paragraph {paragraph_index + 1}")
            current["_figureCaptionCount"] += 1
            continue

        label, body = split_labeled_paragraph(text)
        current["contentBlocks"].append({
            "kind": "text",
            "label": label,
            "text": body,
        })

        normalized_label = label.casefold()
        if normalized_label == "definition":
            current["definition"] = body
        elif normalized_label == "core concepts":
            current["coreConcepts"] = body
        elif normalized_label == "professional insight / common mistakes":
            current["insightsAndMistakes"] = body

    verified_source_paragraphs = 0
    for resource in lessons + indicators:
        if not resource["contentBlocks"]:
            raise ValueError(f"No extracted source content for {resource['id']}")
        if resource["_figureCount"] != resource["_figureCaptionCount"]:
            raise ValueError(f"Source figure/caption mismatch for {resource['id']}")
        source_text = []
        for paragraph in resource["_sourceParagraphs"]:
            figure_match = re.match(r"^Figure\s+([\d.]+)\s+[—-]\s*", paragraph["text"])
            if figure_match:
                if figure_match.group(1) != resource["id"] or resource["_figureCount"] == 0:
                    raise ValueError(f"Unrendered source figure in {resource['id']}")
                continue
            label, body = split_labeled_paragraph(paragraph["text"])
            source_text.append((label, body))
        rendered_text = [
            (block["label"], block["text"])
            for block in resource["contentBlocks"]
            if block["kind"] == "text"
        ]
        if Counter(source_text) != Counter(rendered_text):
            raise ValueError(f"Source text was lost or duplicated in {resource['id']}")
        verified_source_paragraphs += len(source_text)
        if resource["id"] not in RESOURCE_DIAGRAMS:
            raise ValueError(f"No explicit educational diagram assignment for {resource['id']}")
        source_blocks = resource["contentBlocks"]
        first_source_figure = next((index for index, block in enumerate(source_blocks) if block["kind"] == "diagram"), None)
        text_blocks = [block for block in source_blocks if block["kind"] == "text"]
        if first_source_figure is None:
            definition_index = next((index for index, block in enumerate(text_blocks) if block["label"].casefold() == "definition"), 0)
            diagram_index = min(definition_index + 1, len(text_blocks))
        else:
            diagram_index = min(
                sum(1 for block in source_blocks[:first_source_figure] if block["kind"] == "text"),
                len(text_blocks),
            )
        text_blocks.insert(diagram_index, {"kind": "diagram", "variant": RESOURCE_DIAGRAMS[resource["id"]]})
        resource["contentBlocks"] = text_blocks
        resource.pop("_sourceParagraphs")
        resource.pop("_figureCount")
        resource.pop("_figureCaptionCount")

    if embedded_figure_count != len(doc.inline_shapes):
        raise ValueError(f"Expected {len(doc.inline_shapes)} source illustrations, mapped {embedded_figure_count}")

    report = {"lessons": lessons, "indicators": indicators, "glossary": glossary}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"Verified and integrated {verified_source_paragraphs} educational paragraphs; "
        f"generated {len(lessons)} lessons, {len(indicators)} indicators, "
        f"{len(glossary)} glossary entries, {len(RESOURCE_DIAGRAMS)} explicit diagrams, "
        f"and mapped {embedded_figure_count} embedded source illustrations."
    )


if __name__ == "__main__":
    main()
