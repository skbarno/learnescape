import { test, expect } from "@playwright/test";

test.describe("Learnescape v2 Full E2E Verification", () => {
  test("1. Public home page, Bangla default, 3D upright characters, zero dev slop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page).toHaveTitle(/Learnescape/);
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).toContain("যেকোনো অধ্যায়কে");
    for (const banned of ["Step 1 Active", "Development Roadmap", "Teacher Portal", "For Teachers"]) {
      expect(bodyText).not.toContain(banned);
    }

    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(200);
    expect(box?.height).toBeGreaterThan(200);
  });

  test("2. Removed teacher routes return 404 cleanly", async ({ page }) => {
    const r1 = await page.goto("/teacher");
    expect(r1?.status()).toBe(404);
    const r2 = await page.goto("/for-teachers");
    expect(r2?.status()).toBe(404);
  });

  test("3. Guest can play Class 9 Physics Ch 1 Science Lab + KaTeX + 4-part CQ + Variant retry", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/app/escape/phy-c9-ch01");
    await page.waitForTimeout(1800);

    const guestText = await page.locator("body").innerText();
    expect(guestText).toContain("অতিথি মোড");

    // Expand compact world objective list and verify 7 stations
    await page.locator('button:has-text("লক্ষ্য (0/৭ সম্পন্ন)")').first().click();

    // Open Station 1: Whiteboard SI Match
    await page.getByTestId("objective-item-1").click();
    await expect(page.getByTestId("station-task-panel-1")).toBeVisible();
    await expect(page.locator("span.katex").first()).toBeVisible();

    // Open Station 4: Computer Terminal MCQ + test variant retry
    await page.locator('button[aria-label="Close station panel"]').first().click();
    await page.getByTestId("objective-item-4").click();
    await expect(page.getByTestId("station-task-panel-4")).toBeVisible();
    await page.locator('button:has-text("i ও iii")').first().click();
    await page.locator('button:has-text("লক মেলান")').first().click();
    const variantBtn = page.locator('button:has-text("নতুন প্রশ্ন চেষ্টা করো")').first();
    await expect(variantBtn).toBeVisible();
    await variantBtn.click();
    await expect(page.locator("body")).toContainText("বিকল্প যাচাই");

    // Open Station 5: Professor's Desk CQ (4 parts ক-ঘ)
    await page.locator('button[aria-label="Close station panel"]').first().click();
    await page.getByTestId("objective-item-5").click();
    const cqText = await page.locator("body").innerText();
    expect(cqText).toContain("ক (জ্ঞানমূলক");
    expect(cqText).toContain("ঘ (উচ্চতর দক্ষতামূলক");
  });

  test("4. Demo student login, Sathi Voice Guide tour, Class 5 empty state, Wardrobe & Season 1", async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/demo-user");
    await page.waitForURL("**/app");

    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await expect(dialog).toContainText("সাথী");
    await page.locator('button:has-text("গাইড স্কিপ করুন")').first().click();

    await page.locator('button:has-text("শ্রেণি বদল")').first().click();
    await page.locator("select").first().selectOption({ index: 4 });
    await page.locator('button:has-text("নিশ্চিত করো")').first().click();
    await expect(page.locator("body")).toContainText("যুক্ত করা হয়নি");

    await page.goto("/app/leaderboard");
    const lbText = await page.locator("body").innerText();
    expect(lbText).toContain("@tanvir_09");
    expect(lbText).not.toContain("Tanvir Ahmed");

    await page.goto("/app/my-games");
    await page.locator('button:has-text("আলোর প্রতিসরণ")').first().click();
    await page.locator('button:has-text("পরিকল্পনা দেখো")').first().click();
    await page.locator('button:has-text("গেম তৈরি ও সেভ করো")').first().click();
    await expect(page.locator("body")).toContainText("দ্বিতীয় ধাপের উত্তর-যাচাই সম্পন্ন", {
      timeout: 45000,
    });

    await page.goto("/app/progress");
    await expect(page.locator("body")).toContainText("সিজন ১");
  });

  test("5. Full-index RAG retrieval returns right chapter with page citation + KaTeX + Judge routes", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/demo-user");
    await page.waitForURL("**/app");
    await page.goto("/app/tutor");
    await page.waitForTimeout(800);

    // Retrieval must cite NCTB Physics chapter & page from public/data/nctb-physics-index.json and render KaTeX
    const ragInput = page.locator('input[placeholder*="গতিশক্তি"], input[placeholder*="kinetic"]').first();
    await ragInput.fill("ভার্নিয়ার ধ্রুবক VC স্ক্রু গেইজ");
    await page.locator('button:has-text("জিজ্ঞাসা"), button:has-text("Ask")').first().click();
    await page.waitForTimeout(2500);
    await expect(page.locator("span.katex").first()).toBeVisible();
    const tutorBody = await page.locator("body").innerText();
    expect(tutorBody).toContain("অধ্যায় 1");
    expect(tutorBody).toContain("পৃষ্ঠা");

    for (const route of ["/demo", "/requirements", "/architecture", "/data", "/security", "/presentation"]) {
      const resp = await page.goto(route);
      expect(resp?.status()).toBe(200);
    }
    const presText = await page.locator("body").innerText();
    expect(presText).toContain("Team Roster");
    expect(presText).toContain("Nexment Global");
    expect(presText).toContain("Sandipta Karmakar");
  });

  test("8. Docs hub, YC pitch deck, SVG diagrams, Admin CMS toggle & AI crawler endpoints", async ({ page }) => {
    const resp = await page.goto("/docs");
    expect(resp?.status()).toBe(200);
    const body = await page.locator("body").innerText();
    expect(body).toContain("YC-Style Pitch Deck");
    expect(body).toContain("$100.1M Modeled Annual Revenue Capacity");
    expect(body).toContain("Sandipta Karmakar");
    expect(body).toContain("Challenge 3.1");
    await expect(page.locator('svg[aria-label="Learnescape System Architecture Diagram"]')).toBeVisible();

    const searchBox = page.getByLabel("Search documentation sections");
    await searchBox.fill("Team Nexment Global");
    await expect(page.locator("#team-roster")).toBeVisible();
    await expect(page.locator("#team-roster")).toContainText("contactsandipta@gmail.com");
    await page.getByRole("button", { name: "Clear" }).click();

    for (const staticPath of ["/llms.txt", "/llms-full.txt", "/robots.txt", "/sitemap.xml"]) {
      const staticResp = await page.request.get(staticPath);
      expect(staticResp.status()).toBe(200);
    }

    // Verify Admin Docs CMS Drag-and-Drop + Section Editor controls exist for authorized admins
    await page.goto("/demo-admin");
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
    await page.goto("/admin?tab=docs-cms");
    await expect(page.locator('[draggable="true"]').first()).toBeVisible({ timeout: 10000 });
    await page.getByRole("button", { name: /Edit /i }).first().click();
    await expect(page.getByRole("button", { name: "Save Section Content" })).toBeVisible();
  });

  test("6. Mobile 390px responsiveness without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(4);
  });

  test("7. Two-browser cross-context Firestore multiplayer room & friend invite", async ({ browser }) => {
    const ctxA = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const ctxB = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const pageA = await ctxA.newPage();
    const pageB = await ctxB.newPage();

    try {
      await pageA.goto("/demo-user");
      await pageA.waitForURL("**/app");
      await pageA.goto("/app/friends");
      await pageA.locator('button:has-text("লাইভ আমন্ত্রণ তৈরি"), button:has-text("Create Live Invite")').first().click();
      await expect(pageA.locator("body")).toContainText(/inv_\d{6}_[a-z0-9]+/, { timeout: 12000 });

      const bodyA = await pageA.locator("body").innerText();
      const invMatch = bodyA.match(/inv_\d{6}_[a-z0-9]+/);
      expect(invMatch).toBeTruthy();
      const inviteId = invMatch![0];

      // Browser A enters the room
      await pageA.locator('button:has-text("সরাসরি খেলো"), button:has-text("Instant AI")').first().click();
      await pageA.waitForURL("**/app/escape/**");

      // Browser B logs in as a second distinct student (@sadia_peer) and opens invite link
      await pageB.goto("/demo-user");
      await pageB.waitForURL("**/app");
      await pageB.evaluate(() => {
        const raw = localStorage.getItem("l2s_active_user");
        if (raw) {
          const u = JSON.parse(raw);
          u.id = "sadia-peer-uuid";
          u.username = "sadia_peer";
          u.name = "Sadia Peer";
          localStorage.setItem("l2s_active_user", JSON.stringify(u));
        }
      });
      await pageB.goto(`/app/friends?invite=${inviteId}`);
      await pageB.waitForTimeout(2500);
      await expect(pageB.locator("body")).toContainText(/আমন্ত্রণ জানিয়েছেন|invited you/);
      await pageB.locator('button:has-text("আমন্ত্রণ গ্রহণ"), button:has-text("Accept")').first().click();
      await pageB.waitForURL("**/app/escape/**");
      await pageB.waitForTimeout(2500);

      // Both separate browser contexts sync live over Firestore
      await expect(pageB.locator("body")).toContainText("LIVE SYNC", { timeout: 12000 });
      await expect(pageA.locator("body")).toContainText("@sadia_peer (Live Peer)", { timeout: 12000 });
      await expect(pageB.locator("body")).toContainText("@tanvir_09 (Live Peer)", { timeout: 12000 });
    } finally {
      await ctxA.close();
      await ctxB.close();
    }
  });

  test("9. Auth/RBAC route guards & 12h session expiration enforcement", async ({ page }) => {
    // 1. Unauthenticated access to /admin blocked by RouteGuard
    await page.goto("/admin");
    await expect(page.locator("body")).toContainText(/সাইন ইন|Log in/);

    // 2. Student role cannot access /admin
    await page.goto("/demo-user");
    await page.waitForURL("**/app");
    await page.goto("/admin");
    await expect(page.locator("body")).toContainText(/প্রবেশাধিকার সীমিত|Access Denied/);

    // 3. Expired session auto-logs out on reload
    await page.evaluate(() => {
      const raw = localStorage.getItem("l2s_active_user");
      if (raw) {
        const u = JSON.parse(raw);
        u.sessionExpiresAt = Date.now() - 60_000;
        localStorage.setItem("l2s_active_user", JSON.stringify(u));
      }
    });
    await page.reload();
    await expect(page.locator("body")).toContainText(/সাইন ইন|Log in/);
  });

  test("10. Pilot evidence dashboard, printable report, CSV export & consent-moderated feedback", async ({ page }) => {
    const resDash = await page.goto("/pilot-evidence");
    expect(resDash?.status()).toBe(200);
    const body = await page.locator("body").innerText();
    expect(body).toContain("40");
    expect(body).toContain("92.5%");
    expect(body).toContain("77.5%");
    expect(body).toContain("75%");
    expect(body).toContain("85%");
    expect(body).toContain("67.5%");
    expect(body).toContain("Learning Score Improvement Has Not Yet Been Verified");
    expect(body).toContain("No Published Testimonials Yet");
    await expect(page.locator("body")).toContainText("user_engaged", { timeout: 12000 });

    // Submit authentic consented feedback with embedded accidental PII to verify Guardrail redaction + moderation
    await page.fill("#fb-written", "Adaptive hints helped me understand velocity. Contact test@mail.com");
    await page.getByLabel(/Privacy Notice \(Required\)/i).check();
    await page.getByLabel(/Optional Public Showcase Consent/i).check();
    await page.getByRole("button", { name: "Submit Authentic Feedback" }).click();
    await expect(page.locator("body")).toContainText("Feedback recorded cleanly");

    // Visit /admin Feedback & Pilot Review tab, approve showcase quote, confirm unedited redacted text publishes cleanly
    await page.goto("/demo-admin");
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
    await page.goto("/admin?tab=pilot-feedback");
    await expect(page.locator("body")).toContainText("Adaptive hints helped me understand velocity");
    await expect(page.locator("body")).toContainText("[REDACTED_EMAIL]");
    await page.getByRole("button", { name: "Approve Public Showcase" }).first().click();

    await page.goto("/pilot-evidence");
    await expect(page.locator("body")).toContainText("Consented Showcase");
    await expect(page.locator("body")).toContainText("Adaptive hints helped me understand velocity");

    // Visit formal printable report & verify CSV download + all report sections
    const resReport = await page.goto("/pilot-evidence/report");
    expect(resReport?.status()).toBe(200);
    const reportBody = await page.locator("body").innerText();
    expect(reportBody).toContain("1. Executive Summary");
    expect(reportBody).toContain("12–13. Methodological Limitations");

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export CSV" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("learnescape-pilot-validation-report.csv");
  });

  test("11. Teacher validation workflow: privacy summary, A-J review, untested-feature gate, admin fix & re-validation", async ({ page }) => {
    // Isolate E2E browser workflow from live production Firestore so test records never pollute or get overridden by remote data.
    await page.addInitScript(() => {
      window.localStorage.setItem("learnescape_e2e_local_only", "1");
    });
    const res = await page.goto("/teacher-validation");
    expect(res?.status()).toBe(200);
    await expect(page.locator("body")).toContainText("Zero Fake Reviews");
    await expect(page.locator("body")).toContainText("Participating Reviewers");

    // Open Reviewer Workbench tab and register pseudonymous reviewer with private name (no public attribution)
    await page.getByRole("tab", { name: /Teacher Reviewer Workbench/i }).click();
    await page.fill("#tv-name", "Confidential Teacher Name");
    await page.getByLabel(/Required Privacy Consent/i).check();
    await page.getByRole("button", { name: "Register Pseudonymous Reviewer Slot" }).click();
    await expect(page.locator("body")).toContainText(/Reviewer slot ready: tchr_/);

    // Log a Critical error under Criterion D -> Critical MUST block Approved status
    await page.getByLabel("Rating for D. Answer-key correctness").selectOption("1");
    await page.getByLabel("Severity for D. Answer-key correctness").selectOption("Critical");
    await page.getByLabel("Comment for D. Answer-key correctness").fill("Answer unit says km instead of m");
    await page.getByLabel("Reviewer Determination").selectOption("Approved by Reviewer");
    await page.getByRole("button", { name: /Submit Content Review/i }).click();
    await expect(page.locator("body")).toContainText("Critical educational error detected");

    // Switch to Needs Revision and submit -> spawns immutable ISS-... issue
    await page.getByLabel("Reviewer Determination").selectOption("Needs Revision");
    await page.getByRole("button", { name: /Submit Content Review/i }).click();
    await expect(page.locator("body")).toContainText("1 tracked issue(s) generated");

    // Admin logs fix & marks Awaiting re-validation (original comment stays intact)
    await page.goto("/demo-admin");
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
    await page.goto("/admin?tab=teacher-validation");
    await expect(page.locator("body")).toContainText("Answer unit says km instead of m");
    await expect(page.locator("body")).toContainText("Confidential Teacher Name");
    const devInput = page.getByLabel(/Developer action for ISS-/i).first();
    await devInput.fill("Corrected SI unit to m in answer key");
    await page.getByRole("button", { name: "Awaiting re-validation" }).first().click();

    // Teacher returns to Workbench -> Re-Validates issue -> Verified after correction
    await page.goto("/teacher-validation");
    await page.getByRole("tab", { name: /Teacher Reviewer Workbench/i }).click();
    await expect(page.locator("body")).toContainText("Corrected SI unit to m in answer key");
    await page.getByRole("button", { name: "Verify Fix After Correction" }).first().click();

    // Confirm Public Verification Summary displays verified count WITHOUT leaking non-consented name
    await page.getByRole("tab", { name: "Public Verification Summary" }).click();
    const publicText = await page.locator("body").innerText();
    expect(publicText).not.toContain("Confidential Teacher Name");
    expect(publicText).toContain("1 / 1");
  });
});
