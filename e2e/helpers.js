const path = require("node:path");
const { test: base, expect } = require("@playwright/test");

const PASSWORD = "secret-123";
const PHOTO = path.join(__dirname, "../frontend/public/hidden-lane.jpg");
const TILE = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mO8+vTzfwAI4APs7pFNGQAAAABJRU5ErkJggg==", "base64");

// Photos and maps come from other sites. Tests use stand-ins, so they never depend on those sites or load them.
async function stayLocal(context) {
  await context.route((url) => url.hostname !== "localhost", (route) => {
    if (route.request().resourceType() !== "image") return route.abort();
    return route.request().url().includes("tile.openstreetmap.org")
      ? route.fulfill({ contentType: "image/png", body: TILE })
      : route.fulfill({ path: PHOTO });
  });
}

// Every test fails if the page crashes or the server breaks.
const test = base.extend({
  page: async ({ context, page }, use) => {
    await stayLocal(context);
    const problems = [];
    page.on("pageerror", (error) => problems.push(`page error: ${error.message}`));
    page.on("response", (res) => res.status() >= 500 && res.url().includes("localhost") && problems.push(`${res.status()} ${res.url()}`));
    await use(page);
    expect(problems).toEqual([]);
  },
});

let count = 0;
async function signUp(page, name) {
  const username = `${name}${Date.now().toString(36)}${process.pid}${count++}`;
  const email = `${username}@example.com`.toLowerCase();
  await page.goto("/#/signup");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("Password again").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  return { username, email };
}

const card = (page, title) => page.getByRole("article").filter({ has: page.getByRole("heading", { name: title }) });

async function makeCrawl(page, title) {
  await page.getByRole("link", { name: "New crawl" }).first().click();
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("What's it about?").fill("Snacks first, then a long walk");
  await page.getByLabel("Category").selectOption("Food and Drinks");
  await page.getByLabel("Cost").selectOption("$$");
  await page.getByLabel("How long does it take?").fill("3 hours");
  await page.getByLabel("How far is it?").fill("1 mile");
  for (const venue of ["Bee Cafe", "JoJu"]) {
    await page.getByLabel("Search venues to add").fill(venue);
    await page.getByRole("button", { name: venue }).filter({ hasText: "Add" }).click();
  }
}

module.exports = { PASSWORD, card, expect, makeCrawl, signUp, stayLocal, test };
