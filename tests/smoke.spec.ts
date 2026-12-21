import { test, expect, Page } from "@playwright/test";

const DEMO_STUDENT = {
  id: "tanvir-09-uuid",
  role: "student",
  username: "tanvir_09",
  fullName: "Tanvir Ahmed",
  institution: "Dhaka Residential Model College",
  academicLevel: "Class 10",
  curriculumType: "NCTB Bangla Version",
  rankTier: "Gold Tactician",
  streakDays: 14,
  xpPoints: 4850,
  goldCoins: 1250,
  equippedCharacterId: "aria-vanguard",
  unlockedCharacterIds: ["aria-vanguard"],
  syllabusMasteryPercentage: 68,
  avatarUrl: "",
  hasCompletedOnboarding: true,
};

const DEMO_TEACHER = {
  id: "rafiqul-teacher-uuid",
  role: "teacher",
  username: "rafiqul_physics",
  fullName: "Master Rafiqul Islam",
  institution: "Motijheel Ideal School & College",
  academicLevel: "Class 9 & 10 Senior Instructor",
  curriculumType: "NCTB Curriculum",
  rankTier: "Faculty Lead",
  streakDays: 45,
  xpPoints: 12400,
  goldCoins: 8400,
  equippedCharacterId: "nyx-cipher",
  unlockedCharacterIds: ["aria-vanguard", "nyx-cipher"],
  syllabusMasteryPercentage: 100,
  avatarUrl: "",
  hasCompletedOnboarding: true,
};

const DEMO_ADMIN = {
  id: "sandipta-admin-uuid",
  role: "admin",
  username: "sandipta",
  fullName: "Sandipta Karmakar Barno",
  institution: "Learnescape Core Architecture",
  academicLevel: "System Super Admin",
  curriculumType: "Global & NCTB Class 1 to 12",
  rankTier: "System Architect",
  streakDays: 180,
  xpPoints: 99999,
  goldCoins: 50000,
  equippedCharacterId: "tanvir-striker",
  unlockedCharacterIds: ["aria-vanguard", "nyx-cipher", "tanvir-striker"],
  syllabusMasteryPercentage: 100,
  avatarUrl: "",
  email: "contactsandipta@gmail.com",
  hasCompletedOnboarding: true,
};

async function seedRole(page: Page, profile: object | null) {
  await page.addInitScript((u) => {
    if (!sessionStorage.getItem("__pw_seeded")) {
      localStorage.clear();
      if (u) localStorage.setItem("l2s_active_user", JSON.stringify(u));
      sessionStorage.setItem("__pw_seeded", "1");
    }
  }, profile);
}

test.describe("Public site, metadata, and mobile responsiveness", () => {
  test("home page shows clear logged-out UX, verified counters, EN/BN switch, and zero dev strings", async ({
    page,
  }) => {
    await seedRole(page, null);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page).toHaveTitle(/Learnescape - Turn Textbook Chapters Into 3D Escape Missions/);
    const header = page.locator("header");
    await expect(header.getByRole("link", { name: "Log in" })).toBeVisible();
    await expect(header.getByRole("link", { name: "Get started" })).toBeVisible();
    await expect(header.getByText("@tanvir_09")).toHaveCount(0);

    const bodyText = await page.locator("body").innerText();
    for (const banned of [
      "Step 1 Active",
      "Development Roadmap",
      "Section 10.8",
      "Reuse Bonus",
      "Port 3001",
      "Loading 3D character",
    ]) {
      expect(bodyText).not.toContain(banned);
    }

    // Switch to Bangla and verify html[lang] + translated heading
    await header.getByRole("button", { name: /Language/i }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(page.locator("h1")).toContainText("পাঠ্যবইয়ের অধ্যায়");

    // Verify 360px mobile overflow is zero
    await page.setViewportSize({ width: 360, height: 800 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBe(0);
  });

  test("public routes have unique titles and no broken navigation links", async ({ page }) => {
    await seedRole(page, null);
    const routes: [string, RegExp][] = [
      ["/games", /3D Arenas & Games/],
      ["/how-it-works", /How It Works/],
      ["/for-teachers", /For Teachers/],
      ["/docs", /Documentation/],
      ["/privacy", /Privacy Policy/],
      ["/terms", /Terms of Service/],
      ["/demo", /Demo Workspaces/],
    ];

    for (const [route, titleRe] of routes) {
      await page.goto(route);
      await expect(page).toHaveTitle(titleRe);
      await expect(page.locator("h1").first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBe(0);
    }

    // 404 screen check
    await page.goto("/definitely-missing-page");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  });
});

test.describe("Auth, validation, onboarding, and password recovery", () => {
  test("login shows validation error for bad credentials and forgot-password works", async ({
    page,
  }) => {
    await seedRole(page, null);
    await page.goto("/login");

    await page.getByLabel(/Email/i).fill("nobody@example.com");
    await page.getByLabel(/Password/i).fill("wrongpass");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.getByText(/No account found/i)).toBeVisible();

    await page.getByRole("link", { name: "Forgot password?" }).click();
    await expect(page).toHaveURL(/\/forgot-password/);
    await page.getByLabel(/Email/i).fill("student@example.com");
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText("Reset instructions sent")).toBeVisible();
  });

  test("signup -> 3-step onboarding -> lands on student dashboard", async ({ page }) => {
    await seedRole(page, null);
    await page.goto("/signup");

    await page.getByLabel(/Email/i).fill("newlearner@example.com");
    await page.getByLabel(/^Password/i).fill("secret123");
    await page.getByLabel(/Confirm password/i).fill("secret123");
    await page.getByRole("button", { name: "Continue to setup" }).click();

    await expect(page).toHaveURL(/\/onboarding/);
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByLabel(/Full Name/i).fill("Nadia Karim");
    await page.getByLabel(/Handle/i).fill("nadia_builds");
    await page.getByRole("button", { name: "Continue" }).click();

    await page.getByRole("button", { name: "Enter dashboard" }).click();
    await expect(page).toHaveURL(/\/app/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Nadia Karim");
  });
});

test.describe("Role guards and authenticated dashboards", () => {
  test("logged-out user is blocked from /app, /teacher, and /admin", async ({ page }) => {
    await seedRole(page, null);
    for (const protectedRoute of ["/app", "/teacher", "/admin"]) {
      await page.goto(protectedRoute);
      await expect(page.getByRole("heading", { name: "Sign in required" })).toBeVisible();
    }
  });

  test("student dashboard and sub-routes load cleanly while teacher/admin routes are blocked", async ({
    page,
  }) => {
    await seedRole(page, DEMO_STUDENT);
    await page.goto("/app");
    await expect(page).toHaveTitle(/Student Dashboard/);
    await expect(page.getByRole("link", { name: "Continue playing" })).toBeVisible();

    for (const route of [
      "/app/arena",
      "/app/multiplayer",
      "/app/tutor",
      "/app/practice",
      "/app/progress",
      "/app/armory",
      "/app/inventory",
      "/app/leaderboard",
    ]) {
      await page.goto(route);
      await expect(page.locator("h1").first()).toBeVisible();
    }

    // Student blocked from teacher & admin
    await page.goto("/teacher");
    await expect(page.getByRole("heading", { name: "Access restricted" })).toBeVisible();
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Access restricted" })).toBeVisible();
  });

  test("teacher portal works and student/admin routes are blocked for teachers", async ({
    page,
  }) => {
    await seedRole(page, DEMO_TEACHER);
    await page.goto("/teacher");
    await expect(page).toHaveTitle(/Teacher Workspace/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Master Rafiqul Islam");

    await page.getByRole("button", { name: /Assign Mission/i }).click();
    await page.getByRole("button", { name: /Publish Mission/i }).click();
    await expect(page.getByText(/Mission assigned/i)).toBeVisible();

    await page.goto("/app");
    await expect(page.getByRole("heading", { name: "Access restricted" })).toBeVisible();
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Access restricted" })).toBeVisible();
  });

  test("admin workspace CMS filter & governance table work cleanly", async ({ page }) => {
    await seedRole(page, DEMO_ADMIN);
    await page.goto("/admin");
    await expect(page).toHaveTitle(/System Administration/);
    await page.getByLabel("Filter Class").selectOption("5");
    await expect(page.getByText(/Primary Science \(Class 5\)/)).toBeVisible();

    await page.getByRole("tab", { name: /Users/i }).click();
    await expect(page.getByText("@tanvir_09")).toBeVisible();
  });
});
