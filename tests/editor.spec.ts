import { test, expect, Page } from "@playwright/test";
import { readFile, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import JSZip from "jszip";
const canvas = (p: Page) => p.locator(".canvas-frame");
const side = (p: Page) => p.locator(".left-sidebar");
const inspector = (p: Page) => p.locator(".inspector");
const load = async (p: Page) => {
  await p.goto("/admin");
  await expect(p.getByText("Portfolio Studio", { exact: true })).toBeVisible();
  await expect(
    canvas(p).getByRole("heading", { name: "Malik Hamza Shahid" }),
  ).toBeVisible();
};
const select = async (p: Page, type: string) => {
  await canvas(p)
    .locator('[data-section-type="' + type + '"]')
    .first()
    .click();
  await expect(
    inspector(p).getByText("Content", { exact: true }).first(),
  ).toBeVisible();
};
const confirm = async (p: Page) => {
  await p
    .getByRole("dialog")
    .getByRole("button", { name: "Confirm", exact: true })
    .click();
};
test("public routes preserve original photo and CV; mobile is responsive", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Malik Hamza Shahid" }),
  ).toBeVisible();
  await expect(page.locator(".p-portrait img")).toHaveAttribute(
    "src",
    "/assets/Hamza.jpg",
  );
  await expect(page.getByRole("link", { name: "Download CV" })).toHaveAttribute(
    "href",
    "/assets/Malik_Hamza_Shahid_CV.pdf",
  );
  await page.screenshot({
    path: "test-results/public-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Projects" })
    .click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(
    page.getByRole("heading", { name: "Food Ordering App" }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".portfolio")).toHaveClass(/device-mobile/);
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "About" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.screenshot({
    path: "test-results/public-mobile.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
test("section CRUD, drag ordering, undo redo, text and responsive style, drafts isolated", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await load(page);
  await page.screenshot({ path: "test-results/editor-desktop.png" });
  await page
    .getByRole("button", { name: "Add section", exact: true })
    .first()
    .click();
  await side(page)
    .getByRole("button", { name: "Custom text", exact: true })
    .click();
  await expect(canvas(page).locator("[data-section-type=text]")).toHaveCount(1);
  await inspector(page)
    .getByLabel("Heading", { exact: true })
    .fill("Test draft heading");
  await inspector(page)
    .getByLabel("Description", { exact: true })
    .fill("Visual content edited");
  await expect(
    canvas(page).getByRole("heading", { name: "Test draft heading" }),
  ).toBeVisible();
  await inspector(page)
    .getByRole("button", { name: "Duplicate section" })
    .click();
  await expect(canvas(page).locator("[data-section-type=text]")).toHaveCount(2);
  await inspector(page).getByRole("button", { name: "Delete section" }).click();
  await confirm(page);
  await expect(canvas(page).locator("[data-section-type=text]")).toHaveCount(1);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(canvas(page).locator("[data-section-type=text]")).toHaveCount(2);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(canvas(page).locator("[data-section-type=text]")).toHaveCount(1);
  const textRow = side(page)
      .locator(".layer-row")
      .filter({ hasText: "Custom text" })
      .first(),
    heroRow = side(page)
      .locator(".layer-row")
      .filter({ hasText: "Hero" })
      .first();
  await textRow.dragTo(heroRow);
  await expect(
    canvas(page).locator("[data-section-id]").first(),
  ).toHaveAttribute("data-section-type", "text");
  await select(page, "text");
  await inspector(page).getByRole("button", { name: "Design" }).click();
  await inspector(page)
    .getByLabel("Font family", { exact: true })
    .selectOption("Georgia");
  await inspector(page).getByLabel("Heading (px)", { exact: true }).fill("42");
  await inspector(page)
    .getByLabel("Heading color", { exact: true })
    .fill("#1a56a0");
  await expect(canvas(page).locator("[data-section-type=text] h2")).toHaveCSS(
    "font-size",
    "42px",
  );
  await page.getByRole("button", { name: "Mobile preview" }).click();
  await inspector(page).getByLabel("Heading (px)", { exact: true }).fill("28");
  await expect(canvas(page).locator("[data-section-type=text] h2")).toHaveCSS(
    "font-size",
    "28px",
  );
  await page.screenshot({ path: "test-results/editor-mobile-preview.png" });
  await page.getByRole("button", { name: "Desktop preview" }).click();
  await expect(canvas(page).locator("[data-section-type=text] h2")).toHaveCSS(
    "font-size",
    "42px",
  );
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Saved locally", { exact: true })).toBeVisible();
  await page.reload();
  await expect(
    canvas(page).getByRole("heading", { name: "Test draft heading" }),
  ).toBeVisible();
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Test draft heading" }),
  ).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("original photo replacement, media persistence, project CRUD, invalid upload", async ({
  page,
}) => {
  await load(page);
  await select(page, "hero");
  const hero = canvas(page).locator("[data-section-type=hero]");
  const chooser = inspector(page).locator("input[type=file]").first();
  await chooser.setInputFiles("Hamza.jpg");
  await expect(hero.locator("img")).toHaveAttribute("src", /^blob:/);
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.reload();
  await expect(hero.locator("img")).toHaveAttribute("src", /^blob:/);
  await select(page, "projects");
  await inspector(page).getByRole("button", { name: "Add project" }).click();
  const card = inspector(page).locator(".item-editor").last();
  await card.getByLabel("Title", { exact: true }).fill("Edited project");
  await card
    .getByLabel("Description", { exact: true })
    .fill("Project description");
  await card
    .getByLabel("Technologies (comma separated)")
    .fill("React, TypeScript");
  await card
    .getByLabel("GitHub / project link")
    .fill("https://github.com/Hamza54523");
  await expect(
    canvas(page).getByRole("heading", { name: "Edited project" }),
  ).toBeVisible();
  await inspector(page)
    .locator(".item-editor")
    .filter({ hasText: "Edited project" })
    .getByRole("button", { name: "Delete item" })
    .click();
  await confirm(page);
  await expect(
    canvas(page).getByRole("heading", { name: "Edited project" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Assets", exact: true }).click();
  await side(page)
    .locator("input[type=file]")
    .setInputFiles({
      name: "bad.png",
      mimeType: "image/png",
      buffer: Buffer.from("not an image"),
    });
  await expect(page.getByRole("status")).toContainText("Upload failed");
});
test("page CRUD, global styles, checkpoint restore, backup import and publication package", async ({
  page,
}) => {
  await load(page);
  await page.getByRole("button", { name: "Pages", exact: true }).click();
  await side(page).getByRole("button", { name: "Add page" }).click();
  await side(page).getByLabel("Page name").fill("My new page");
  await side(page).getByLabel("URL slug").fill("new-portfolio");
  await expect(
    canvas(page).getByText("This page has no sections."),
  ).toBeVisible();
  await side(page).getByRole("button", { name: "Duplicate page" }).click();
  await expect(
    side(page).getByRole("button", { name: "My new page copy" }),
  ).toBeVisible();
  await side(page).getByRole("button", { name: "Delete page" }).click();
  await confirm(page);
  await expect(
    side(page).getByRole("button", { name: "My new page copy" }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Global styles", exact: true })
    .click();
  await side(page).getByRole("button", { name: "Professional Dark" }).click();
  await expect(canvas(page).locator(".portfolio")).toHaveCSS(
    "background-color",
    "rgb(16, 24, 21)",
  );
  await page.getByRole("button", { name: "Save draft" }).click();
  await page
    .getByRole("button", { name: "Settings", exact: true })
    .last()
    .click();
  const download = page.waitForEvent("download");
  await side(page).getByRole("button", { name: "Export JSON backup" }).click();
  const backup = await download;
  const folder = await mkdtemp(join(tmpdir(), "portfolio-test-"));
  const path = join(folder, "backup.json");
  await backup.saveAs(path);
  const data = JSON.parse(await readFile(path, "utf8"));
  expect(
    data.site.pages.some((p: any) => p.slug === "new-portfolio"),
  ).toBeTruthy();
  expect(data.media.length).toBe(2);
  await side(page)
    .getByRole("button", { name: "Restore default website" })
    .click();
  await confirm(page);
  await expect(canvas(page).locator(".portfolio")).toHaveCSS(
    "background-color",
    "rgb(248, 250, 247)",
  );
  await page
    .locator('input[accept=".json,application/json"]')
    .setInputFiles(path);
  await confirm(page);
  await expect(canvas(page).locator(".portfolio")).toHaveCSS(
    "background-color",
    "rgb(16, 24, 21)",
  );
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  const packageWait = page.waitForEvent("download");
  await confirm(page);
  const packageDownload = await packageWait;
  const zip = await JSZip.loadAsync(
    await readFile(await packageDownload.path()),
  );
  const published = JSON.parse(
    await zip.file("public/content.json")!.async("string"),
  );
  expect(
    published.pages.some((p: any) => p.slug === "new-portfolio"),
  ).toBeTruthy();
  for (const a of published.assets)
    expect(zip.file("public/" + a.path)).toBeTruthy();
  await side(page)
    .getByRole("button", { name: "Restore default website" })
    .click();
  await confirm(page);
  await side(page)
    .getByRole("button", { name: /Restore Manual save/ })
    .first()
    .click();
  await confirm(page);
  await expect(canvas(page).locator(".portfolio")).toHaveCSS(
    "background-color",
    "rgb(16, 24, 21)",
  );
});
test("mobile admin panels reachable and draft preview toggles", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await load(page);
  await page.getByRole("button", { name: "Layers", exact: true }).click();
  await side(page).locator(".layer-name").first().click();
  await expect(inspector(page)).toBeVisible();
  await page.getByRole("button", { name: "Toggle inspector" }).click();
  await page.getByRole("button", { name: "Mobile preview" }).click();
  await page.getByRole("button", { name: "Toggle draft preview" }).click();
  await expect(canvas(page).locator(".portfolio")).not.toHaveClass(/editing/);
  await page.screenshot({ path: "test-results/admin-mobile.png" });
});
test("autosave, page visibility/homepage, section visibility, keyboard shortcuts, tablet preview", async ({
  page,
}) => {
  await load(page);
  await select(page, "hero");
  await inspector(page)
    .getByLabel("Heading", { exact: true })
    .fill("Keyboard test");
  await page.keyboard.press("Control+z");
  await expect(
    canvas(page).getByRole("heading", { name: "Malik Hamza Shahid" }),
  ).toBeVisible();
  await page.keyboard.press("Control+Shift+z");
  await expect(
    canvas(page).getByRole("heading", { name: "Keyboard test" }),
  ).toBeVisible();
  await expect(page.getByText("Saved locally", { exact: true })).toBeVisible();
  await page.reload();
  await expect(
    canvas(page).getByRole("heading", { name: "Keyboard test" }),
  ).toBeVisible();
  await select(page, "hero");
  await inspector(page)
    .getByRole("button", { name: "Hide section", exact: true })
    .click();
  await expect(canvas(page).locator("[data-section-type=hero]")).toHaveClass(
    /is-hidden/,
  );
  await page.getByRole("button", { name: "Toggle draft preview" }).click();
  await expect(canvas(page).locator("[data-section-type=hero]")).toHaveCount(0);
  await page.getByRole("button", { name: "Toggle draft preview" }).click();
  await inspector(page).getByRole("button", { name: "Show section" }).click();
  await expect(
    canvas(page).locator("[data-section-type=hero]"),
  ).not.toHaveClass(/is-hidden/);
  await page.getByRole("button", { name: "Tablet preview" }).click();
  await expect(canvas(page).locator(".portfolio")).toHaveClass(/device-tablet/);
  await page.getByRole("button", { name: "Pages", exact: true }).click();
  await side(page)
    .getByRole("button", { name: "Projects", exact: true })
    .click();
  await side(page).getByRole("button", { name: "Set homepage" }).click();
  await expect(
    side(page).getByRole("button", { name: "Set homepage" }),
  ).toBeDisabled();
  await side(page).getByRole("button", { name: "About", exact: true }).click();
  await side(page).getByRole("button", { name: "Hide page" }).click();
  await expect(
    canvas(page).getByRole("navigation").getByRole("link", { name: "About" }),
  ).toHaveCount(0);
  await side(page).getByRole("button", { name: "Show page" }).click();
  await expect(
    canvas(page).getByRole("navigation").getByRole("link", { name: "About" }),
  ).toBeVisible();
});
