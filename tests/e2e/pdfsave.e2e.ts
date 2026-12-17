import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { jsPDF } from "jspdf";
import { openPage, startApp, type App } from "./harness.ts";

let app: App;
before(async () => {
  app = await startApp();
});
after(async () => {
  await app?.close();
});

test("PDF бичвэрийг анхны нэрээр хадгална", async () => {
  const pdf = new jsPDF();
  pdf.text("PDF source text", 20, 20);
  const context = await app.context();
  try {
    const page = await openPage(app, context);
    await page.locator("#openFile").setInputFiles({
      name: "туршилт.PDF",
      mimeType: "application/pdf",
      buffer: Buffer.from(pdf.output("arraybuffer")),
    });
    await page.waitForFunction(() =>
      document
        .querySelector<HTMLTextAreaElement>("#editor")
        ?.value.includes("PDF source text"),
    );
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page.locator("#saveBtn").click(),
    ]);
    assert.equal(download.suggestedFilename(), "туршилт-zassan.txt");
  } finally {
    await context.close();
  }
});
