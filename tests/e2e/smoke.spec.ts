import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import manuscript from "../../src/content/generated/manuscript.json";
import { diagramManifest } from "../../src/content/diagram-manifest";

test("home and core routes render", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Read structure/i })).toBeVisible();
  await page.goto("/curriculum/");
  await expect(page.getByRole("heading", { name: /Smart Money Concepts curriculum/i })).toBeVisible();
  await page.goto("/lessons/0-1-what-is-smc/");
  await expect(page.getByRole("heading", { name: /What Is SMC/i })).toBeVisible();
});

test("indicator and glossary routes render", async ({ page }) => {
  await page.goto("/indicators/");
  await expect(page.getByRole("heading", { name: "Indicator resources" })).toBeVisible();
  await page.goto("/glossary/");
  await expect(page.getByRole("heading", { name: "Glossary" })).toBeVisible();
});

test("captures representative review screenshots", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.screenshot({ path: "screenshots/desktop-homepage.png", fullPage: true });
  await page.goto("/curriculum/");
  await page.screenshot({ path: "screenshots/smc-curriculum.png", fullPage: true });
  await page.goto("/lessons/1-2-break-of-structure-bos/");
  await page.screenshot({ path: "screenshots/bos-lesson.png", fullPage: true });
  await page.goto("/lessons/3-1-order-block/");
  await page.screenshot({ path: "screenshots/order-block-lesson.png", fullPage: true });
  await page.goto("/indicators/");
  await page.screenshot({ path: "screenshots/indicator-library.png", fullPage: true });
  await page.goto("/indicators/relative-strength-index/");
  await page.screenshot({ path: "screenshots/rsi-lesson.png", fullPage: true });
  await page.goto("/glossary/");
  await page.screenshot({ path: "screenshots/glossary.png", fullPage: true });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.screenshot({ path: "screenshots/mobile-homepage.png", fullPage: true });
});

test("every phase lesson works from the exported curriculum", async ({ page }, testInfo) => {
  test.setTimeout(300000);
  const expectedPhaseCounts = [4, 7, 5, 7, 4, 5, 2, 3, 1];
  const lessons = manuscript.lessons;
  expect(lessons).toHaveLength(38);
  await page.setViewportSize(testInfo.project.name === "mobile" ? { width: 375, height: 812 } : { width: 1440, height: 900 });

  for (let phaseIndex = 0; phaseIndex < expectedPhaseCounts.length; phaseIndex += 1) {
    await page.goto("/curriculum/");
    const phaseCard = page.locator(`#phase-${phaseIndex}`);
    await phaseCard.locator("summary").click();
    await expect(phaseCard).toHaveAttribute("open", "");
    const phaseLessons = lessons.filter((lesson) => lesson.phaseIndex === phaseIndex);
    const phaseLinks = phaseCard.locator(".phase-lessons a.lesson-link");
    await expect(phaseLinks).toHaveCount(expectedPhaseCounts[phaseIndex]);
    await expect(phaseLinks).toHaveCount(phaseLessons.length);

    for (const lesson of phaseLessons) {
      await page.goto("/curriculum/");
      const expandedCard = page.locator(`#phase-${phaseIndex}`);
      await expandedCard.locator("summary").click();
      const lessonLink = expandedCard.locator(`a[href="/lessons/${lesson.slug}/"]`);
      await expect(lessonLink).toBeVisible();
      await lessonLink.click();

      await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title);
      const content = page.getByTestId("resource-content");
      await expect(content).toContainText(lesson.definition);
      await expect(content).toContainText(lesson.coreConcepts);
      await expect(content).toContainText(lesson.insightsAndMistakes);
      for (const block of lesson.contentBlocks) {
        if (block.kind === "text" && typeof block.text === "string") await expect(content).toContainText(block.text);
      }
      const lessonDiagram = lesson.contentBlocks.find((block) => block.kind === "diagram");
      expect(lessonDiagram?.kind).toBe("diagram");
      const diagramVariant = lessonDiagram?.kind === "diagram" ? lessonDiagram.variant : "";
      expect(diagramVariant).toBe(lesson.id);
      const diagramDefinition = diagramManifest[lesson.id as keyof typeof diagramManifest];
      await expect(page.locator(".diagram")).toHaveCount(1);
      const diagram = page.locator(`.diagram[data-diagram="${diagramVariant}"]`);
      await expect(diagram).toBeVisible();
      await expect(diagram.locator(".diagram-purpose")).toContainText(diagramDefinition.purpose);
      await expect(diagram.locator("svg[role=img]").first()).toBeVisible();
      await expect(page.locator("body")).not.toContainText(/Source and review status|View original manuscript paragraphs|needs-review|SMC_Master_Manuscript_v1_Draft\.docx/i);

      await expect(diagram.locator("svg")).toHaveCount(diagramDefinition.kind === "comparison" ? diagramDefinition.panels.length : diagramDefinition.kind === "time-window-setup" ? 2 : 1);
      await expect(diagram.locator("svg").first()).toHaveAttribute("viewBox");

      const lessonIndex = lessons.findIndex((entry) => entry.slug === lesson.slug);
      const pager = page.locator('nav[aria-label="Lesson navigation"]');
      if (lessonIndex > 0) {
        const previousLink = pager.locator("a").first();
        await expect(previousLink).toHaveAttribute("href", `/lessons/${lessons[lessonIndex - 1].slug}/`);
        await previousLink.click();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(lessons[lessonIndex - 1].title);
        await page.goBack();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title);
      }
      if (lessonIndex < lessons.length - 1) {
        const nextLink = pager.locator("a").filter({ hasText: "Next" });
        await expect(nextLink).toHaveAttribute("href", `/lessons/${lessons[lessonIndex + 1].slug}/`);
        await nextLink.click();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(lessons[lessonIndex + 1].title);
        await page.goBack();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title);
      }

      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      await page.reload();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title);
      await expect(page.getByTestId("resource-content")).toContainText(lesson.definition);
    }
  }
});

test("all indicator resources, content and navigation work from the export", async ({ page }, testInfo) => {
  test.setTimeout(180000);
  const indicators = manuscript.indicators;
  expect(indicators).toHaveLength(12);
  await page.setViewportSize(testInfo.project.name === "mobile" ? { width: 375, height: 812 } : { width: 1440, height: 900 });

  for (const [index, indicator] of indicators.entries()) {
    await page.goto("/indicators/");
    const indicatorLink = page.locator(`a[href="/indicators/${indicator.slug}/"]`);
    await expect(indicatorLink).toBeVisible();
    await indicatorLink.click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(indicator.name);
    const content = page.getByTestId("resource-content");
    await expect(content).toContainText(indicator.definition);
    await expect(content).toContainText(indicator.coreConcepts);
    await expect(content).toContainText(indicator.insightsAndMistakes);
    for (const block of indicator.contentBlocks) {
      if (block.kind === "text" && typeof block.text === "string") await expect(content).toContainText(block.text);
    }
    await expect(page.locator(".diagram")).toHaveCount(1);
    const diagram = page.locator(`.diagram[data-diagram="${indicator.id}"]`);
    const diagramDefinition = diagramManifest[indicator.id as keyof typeof diagramManifest];
    await expect(diagram).toBeVisible();
    await expect(diagram).toHaveAttribute("data-diagram-kind", "indicator");
    await expect(diagram.locator(".diagram-purpose")).toContainText(diagramDefinition.purpose);
    await expect(diagram.locator("svg[role=img]")).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/Source and review status|View original manuscript paragraphs|needs-review|SMC_Master_Manuscript_v1_Draft\.docx/i);

    const pager = page.locator('nav[aria-label="Indicator navigation"]');
    if (index > 0) {
      const previousLink = pager.locator("a").first();
      await expect(previousLink).toHaveAttribute("href", `/indicators/${indicators[index - 1].slug}/`);
      await previousLink.click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(indicators[index - 1].name);
      await page.goBack();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(indicator.name);
    }
    if (index < indicators.length - 1) {
      const nextLink = pager.locator("a").filter({ hasText: "Next" });
      await expect(nextLink).toHaveAttribute("href", `/indicators/${indicators[index + 1].slug}/`);
      await nextLink.click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(indicators[index + 1].name);
      await page.goBack();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(indicator.name);
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(indicator.name);
    await expect(page.getByTestId("resource-content")).toContainText(indicator.definition);
  }
});

test("captures every lesson and indicator illustration", async ({ page }, testInfo) => {
  test.setTimeout(300000);
  test.skip(testInfo.project.name !== "desktop", "One screenshot set covers every distinct diagram.");
  const screenshotDirectory = join("screenshots", "diagram-captures");
  await mkdir(screenshotDirectory, { recursive: true });

  for (const resource of [...manuscript.lessons, ...manuscript.indicators]) {
    const route = resource.id.startsWith("IND-") ? `/indicators/${resource.slug}/` : `/lessons/${resource.slug}/`;
    await page.goto(route);
    const diagram = page.locator(`figure.diagram[data-diagram="${resource.id}"]`);
    await expect(diagram).toBeVisible();
    await expect(diagram.locator("svg[role=img]").first()).toBeVisible();
    const filename = `${resource.id.toLowerCase().replace(".", "-")}.png`;
    await diagram.screenshot({ path: join(screenshotDirectory, filename) });
  }
});
