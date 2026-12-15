const { default: AxeBuilder } = require("@axe-core/playwright");
const { expect, signUp, test } = require("./helpers");

async function check(page, name) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra, `${name} scrolls sideways`).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => `${name}: ${id} ${nodes[0].html.slice(0, 120)}`)).toEqual([]);
}

test("every page fits the screen and passes the accessibility checks", async ({ page }) => {
  for (const path of ["/", "/#/venues", "/#/login", "/#/signup", "/#/nowhere"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await check(page, path);
  }
  await page.goto("/");
  await page.getByRole("link", { name: "Houston Run" }).last().click();
  await expect(page.getByRole("heading", { name: "Houston Run", level: 1 })).toBeVisible();
  await check(page, "crawl");

  await signUp(page, "gia");
  for (const path of ["/#/crawlCreate", "/#/venueCreate"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await check(page, path);
  }
});
