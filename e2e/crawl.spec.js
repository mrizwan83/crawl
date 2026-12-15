const { PASSWORD, card, expect, makeCrawl, signUp, stayLocal, test } = require("./helpers");

test("a visitor can search, filter and open a crawl", { tag: "@smoke" }, async ({ page }) => {
  await page.goto("/");
  await expect(card(page, "Houston Run")).toBeVisible();

  await page.getByLabel("Search crawls").fill("flushing");
  await expect(card(page, "Flushing Crawl")).toBeVisible();
  await expect(card(page, "Houston Run")).toHaveCount(0);

  await page.getByLabel("Search crawls").fill("no such place");
  await page.getByRole("button", { name: "Show all crawls" }).click();
  await page.getByRole("button", { name: "Night Life" }).click();
  await expect(card(page, "Houston Run")).toBeVisible();
  await expect(card(page, "Flushing Crawl")).toHaveCount(0);

  await page.getByRole("link", { name: "Houston Run" }).last().click();
  await expect(page.getByRole("heading", { name: "Houston Run", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "4 stops" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Map of Houston Run" }).locator(".pin")).toHaveCount(4);
});

test("sign up, make a crawl, edit it and delete it", { tag: "@smoke" }, async ({ page }) => {
  await signUp(page, "ana");
  const title = `Snack walk ${Date.now()}`;
  await makeCrawl(page, title);
  await expect(page.getByRole("region", { name: "Map of your stops" }).locator(".pin")).toHaveCount(2);
  await page.getByRole("button", { name: "Move JoJu up" }).click();
  await page.getByRole("button", { name: "Create crawl" }).click();

  await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
  await expect(page.locator(".stop h3")).toHaveText(["JoJu", "Bee Cafe"]);

  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Title").fill(`${title} again`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: `${title} again`, level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: `${title} again`, level: 1 })).toBeVisible();

  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete crawl" }).click();
  await expect(page.getByRole("heading", { name: "Plan your next outing" })).toBeVisible();
  await expect(card(page, `${title} again`)).toHaveCount(0);
});

test("the demo account can vote and take it back", { tag: "@smoke" }, async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Sunday in Queens" }).last().click();
  await page.getByRole("link", { name: "Log in to vote" }).click();
  await page.getByRole("button", { name: "Look around with the demo account" }).click();

  const votes = page.locator(".fact-row div", { hasText: "Votes" }).locator("dd");
  await expect(page.getByRole("heading", { name: "Sunday in Queens", level: 1 })).toBeVisible();
  await expect(votes).toHaveText("0");
  await page.getByRole("button", { name: "Vote for this crawl" }).click();
  await expect(votes).toHaveText("1");
  await page.reload();
  await expect(votes).toHaveText("1");
  await page.getByRole("button", { name: "Voted. Take it back" }).click();
  await expect(votes).toHaveText("0");
});

test("write, edit and delete a comment", async ({ page }) => {
  const { username } = await signUp(page, "ben");
  await page.getByRole("link", { name: "Crawls", exact: true }).click();
  await page.getByRole("link", { name: "Good Eating Crawl" }).last().click();
  await page.getByLabel("Add a comment").fill("Best pastrami in town");
  await page.getByRole("button", { name: "Post comment" }).click();
  const mine = page.getByRole("listitem").filter({ hasText: username });
  await expect(mine).toContainText("Best pastrami in town");

  await mine.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Edit your comment").fill("Second best pastrami");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(mine).toContainText("Second best pastrami");
  await mine.getByRole("button", { name: "Delete" }).click();
  await expect(mine).toHaveCount(0);
});

test("only the person who made a crawl can change it", async ({ page, browser }) => {
  await signUp(page, "cara");
  const title = `Cara's crawl ${Date.now()}`;
  await makeCrawl(page, title);
  await page.getByRole("button", { name: "Create crawl" }).click();
  await expect(page.getByRole("link", { name: "Edit" })).toBeVisible();
  const id = page.url().split("/").pop();

  const context = await browser.newContext();
  await stayLocal(context);
  const other = await context.newPage();
  await signUp(other, "dan");
  await other.goto(`/#/crawl/${id}`);
  await expect(other.getByRole("heading", { name: title, level: 1 })).toBeVisible();
  await expect(other.getByRole("link", { name: "Edit" })).toHaveCount(0);
  await other.goto(`/#/crawlEdit/${id}`);
  await expect(other.getByRole("heading", { name: "We can't find that crawl" })).toBeVisible();
  await context.close();
});

test("logging in takes you back to where you were going", async ({ page }) => {
  const { email } = await signUp(page, "eve");
  await page.getByRole("button", { name: "Log out" }).click();
  await page.getByRole("link", { name: "New crawl" }).first().click();
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByRole("alert")).toHaveText("Incorrect password");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "New crawl" })).toBeVisible();
});

test("a crawl with missing details says what to fix", async ({ page }) => {
  await signUp(page, "finn");
  await page.getByRole("link", { name: "New crawl" }).first().click();
  await page.getByRole("button", { name: "Create crawl" }).click();
  await expect(page.getByText("Add at least one stop.")).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveAttribute("aria-invalid", "true");
});
