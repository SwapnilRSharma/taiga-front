import { test, expect } from "@playwright/test";

// End-to-end proof of the confirm-message sanitize fix, driven against the LIVE taiga stack (this
// branch built in). We invoke the REAL ConfirmService from the running app's Angular injector —
// the exact code this change touches — and assert the message renders sanitized HTML. This FAILS
// if the fix is reverted (the message would render as escaped literal text, so `strong` is absent),
// which is what makes it a real test rather than a static replica.

const BASE = process.env.E2E_BASE_URL || "http://localhost:9000/";

// A message taiga builds for a delete/confirm dialog: the item name wrapped in <strong>.
const SAFE_MSG = 'Are you sure you want to delete <strong>"Design the homepage"</strong>?';
// A hostile message: ngSanitize must keep <strong> but strip the onerror handler + <script>.
const XSS_MSG = 'Delete <strong>Q4 report</strong>? <img src=x onerror="window.__xss=1"><script>window.__xss=1</script>';

async function drive(page: import("@playwright/test").Page, message: string) {
  return page.evaluate((message) => {
    const ng = (window as any).angular;
    const injector = ng.element(document.body).injector();
    const $rootScope = injector.get("$rootScope");
    const $confirm = injector.get("$tgConfirm");
    // Ensure the generic-ask lightbox exists (taiga renders it app-wide; inject taiga's own markup
    // as a fallback if the current view hasn't). Either way the REAL ask() render logic runs.
    if (!document.querySelector(".lightbox-generic-ask")) {
      document.body.insertAdjacentHTML(
        "beforeend",
        '<div class="lightbox lightbox-generic-ask"><form><h2 class="title"></h2>' +
          '<p><span class="subtitle"></span> <span class="message"></span></p>' +
          '<div class="options"><button class="btn-link btn-cancel js-cancel"><span>Cancel</span></button>' +
          '<button class="btn-small js-confirm"><span>Accept</span></button></div></form></div>',
      );
    }
    delete (window as any).__xss;
    const run = () => $confirm.ask("Confirm", "", message);
    if ($rootScope.$$phase) run();
    else $rootScope.$apply(run);
    const el = document.querySelector(".lightbox-generic-ask") as HTMLElement;
    el.setAttribute(
      "style",
      "display:block;position:fixed;top:90px;left:50%;transform:translateX(-50%);z-index:2147483646;" +
        "width:560px;max-width:90vw;background:#fff;color:#111;border:1px solid #d1d5db;border-radius:10px;" +
        "box-shadow:0 20px 60px rgba(0,0,0,.35);padding:28px 32px;",
    );
    const msg = el.querySelector(".message") as HTMLElement;
    return { html: msg.innerHTML, text: msg.textContent, strongCount: el.querySelectorAll(".message strong").length, xssFired: (window as any).__xss === 1 };
  }, message);
}

test("confirm message renders sanitized HTML (not literal tags, no XSS) on the live stack", async ({ page }) => {
  await page.goto(BASE);
  await page.waitForFunction(() => !!((window as any).angular && (window as any).angular.element(document.body).injector()), { timeout: 60_000 });
  await page.waitForTimeout(1500);

  // Scenario 1 — HTML message renders as a real <strong> element, not escaped literal text.
  const safe = await drive(page, SAFE_MSG);
  await page.waitForTimeout(2500);
  expect(safe.strongCount).toBe(1);
  expect(safe.html).toContain("<strong>");
  expect(safe.html).not.toContain("&lt;strong&gt;");
  expect(safe.text).toContain("Design the homepage");

  // Scenario 2 — hostile payload is sanitized: <strong> kept, onerror/script stripped, nothing ran.
  const xss = await drive(page, XSS_MSG);
  await page.waitForTimeout(2500);
  expect(xss.xssFired).toBe(false);
  expect(xss.strongCount).toBe(1);
  expect(xss.html).not.toMatch(/onerror/i);
  expect(xss.html).not.toMatch(/<script/i);
});
