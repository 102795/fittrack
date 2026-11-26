import { expect, test } from "@playwright/test";

test.describe("Auth flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("shows the auth landing screen", async ({ page }) => {
    await expect(page.getByTestId("auth-brand-title").first()).toBeVisible();
    await expect(page.getByText("Inloggen")).toBeVisible();
    await expect(page.getByText("Registeren")).toBeVisible();
  });

  test("navigates to login and back to landing", async ({ page }) => {
    await page.getByTestId("auth-start-login-button").click();
    await expect(page.getByText("Wachtwoord vergeten?")).toBeVisible();

    await page.getByLabel("Terug").click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.locator('[data-testid="auth-start-login-button"]:visible'),
    ).toBeVisible();
  });

  test("shows login validation errors", async ({ page }) => {
    await page.getByTestId("auth-start-login-button").click();

    await page.getByTestId("login-submit-button").click();
    await expect(
      page.getByText("Vul je e-mail en wachtwoord in."),
    ).toBeVisible();

    await page.getByPlaceholder("jij@email.com").fill("ongeldig");
    await page.getByPlaceholder("******").fill("123456");
    await page.getByTestId("login-submit-button").click();
    await expect(
      page.getByText("Voer een geldig e-mailadres in."),
    ).toBeVisible();

    await page.getByPlaceholder("jij@email.com").fill("test@example.com");
    await page.getByPlaceholder("******").fill("123");
    await page.getByTestId("login-submit-button").click();
    await expect(
      page.getByText("Wachtwoord moet minimaal 6 tekens zijn."),
    ).toBeVisible();
  });

  test("shows register validation and can switch to login", async ({
    page,
  }) => {
    await page.getByTestId("auth-start-register-button").click();
    await expect(page.getByText("Herhaal wachtwoord")).toBeVisible();

    await page.getByPlaceholder("Jouw naam").fill("Test Gebruiker");
    await page.getByPlaceholder("jij@email.com").fill("test@example.com");
    await page.getByPlaceholder("******").nth(0).fill("geheim123");
    await page.getByPlaceholder("******").nth(1).fill("andere123");

    await page.getByTestId("register-submit-button").click();
    await expect(
      page.getByText("Wachtwoorden komen niet overeen."),
    ).toBeVisible();

    await page.getByTestId("register-switch-to-login-link").click();
    await expect(page.getByText("Wachtwoord vergeten?")).toBeVisible();
  });

  test("validates forgot password form and returns to login", async ({
    page,
  }) => {
    await page.getByTestId("auth-start-login-button").click();
    await page.getByTestId("login-forgot-password-link").click();

    await expect(page.getByTestId("forgot-password-title")).toBeVisible();

    await page.getByTestId("forgot-password-submit-button").click();
    await expect(page.getByText("Vul je e-mailadres in.")).toBeVisible();

    await page.getByTestId("forgot-password-email-input").fill("invalid");
    await page.getByTestId("forgot-password-submit-button").click();
    await expect(
      page.getByText("Voer een geldig e-mailadres in."),
    ).toBeVisible();

    await page.getByTestId("forgot-password-back-to-login-link").click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.locator('[data-testid="login-forgot-password-link"]:visible'),
    ).toBeVisible();
  });
});
