# Crawl

[![Tests](https://github.com/mrizwan83/crawl/actions/workflows/tests.yml/badge.svg)](https://mrizwan83.github.io/crawl/)

Plan your next outing, stop by stop. Find food, bar and city crawls other people have mapped out, or string together your own favorite places.

**[Open Crawl](https://crawl-qfz8.onrender.com)** (it runs on free hosting, so the first visit can take up to a minute to load)

![The Crawl home page, with a map of the top-voted crawl](docs/home.jpg)

## What you can do

* Browse crawls by category, or search by name, place or area
* See every stop in order on a map
* Vote for crawls and leave comments
* Make your own crawl: pick venues, put them in order, and watch the route appear
* Add venues with a photo, website and address
* Look around without signing up, using the demo account

| A crawl | Making a crawl | On a phone |
| --- | --- | --- |
| ![A crawl page](docs/crawl.jpg) | ![The new crawl form](docs/form.jpg) | ![Crawl on a phone](docs/phone.jpg) |

## Built with

MongoDB, Express, React, Redux and Node. Maps and address search come from [OpenStreetMap](https://www.openstreetmap.org/copyright) through Leaflet. Photos are stored on Cloudinary.

## Run it yourself

You need Node 18 or newer and a MongoDB database.

1. Run `npm install`, then `npm install --prefix frontend`
2. Create `config/keys_dev.js`:

   ```js
   module.exports = {
     mongoURI: "your MongoDB address",
     secretOrKey: "any long random text"
   };
   ```
3. Run `npm run dev` and open http://localhost:3000

## Tests

`npm test` starts the API on a throwaway database and checks who can see and change what. The first run downloads MongoDB.

The browser tests use [Playwright](https://playwright.dev/) to go through the site as a visitor would, on a computer and a phone, and check accessibility with axe. They also use a throwaway database:

```
npx playwright install chromium
npm run build --prefix frontend
npm run test:smoke   # the quick, most important checks
npm run test:e2e     # every browser test
npm run test:watch   # pick tests and watch them run, step by step
```

Everything runs on GitHub for every change, and the site only updates after the tests pass. **[See the latest test report](https://mrizwan83.github.io/crawl/)**: pick a test to see its steps, watch the recording, or open the full replay with the test code beside it.

## Made by

[Mohammad Rizwan](https://github.com/mrizwan83), [Victor Cheng](https://github.com/vstoic), [Tara Oliver](https://github.com/Tara-Oliver) and [Tom Léger](https://github.com/legertom)
