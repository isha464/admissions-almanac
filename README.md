# The Admissions Almanac

An independent, research-led guide to admissions at twelve leading Indian MBA institutions. It covers how each college shortlists and selects, what the published rules reward, and how the colleges compare on fees, salaries and dates. Wherever two figures aren't directly comparable, the guide says so instead of mixing them.

**Colleges covered:** IIM Ahmedabad, IIM Bangalore, IIM Calcutta, IIM Indore, IIM Kozhikode, IIM Mumbai, IIM Shillong, ISB, XLRI Jamshedpur, FMS Delhi, IIT Delhi (DMS) and JBIMS.

## What's on the site

| Page | Purpose |
|---|---|
| Home | The admissions cycle at a glance, an interactive 3D board of the twelve colleges, and a guided path from discovery to comparison to a decision |
| College profiles (12) | Each profile has the same five sections: Snapshot, Admissions, Placements, Reality check and Explore further |
| Colleges | A searchable directory |
| Compare | The admission formulas side by side |
| Head to head | Two colleges compared on fees, placements and rankings |
| Find your fit | Checks a profile against each college's published rules |
| Who got in | Batch profiles, reported cut-offs, and who each formula favours |
| Reviews | Student reviews, hidden in this release (see below) |

## How the data works

- **Every figure carries a label.** *Official* means it was read in the college's own document or on the NIRF site. *Reported* means it comes from education media. *Not available* means the college doesn't publish it.
- **Every label carries a source and a date.** Each fee, cut-off, salary and date shows where it came from and when it was last verified or recorded.
- **Nothing is estimated to fill a gap.** Where a college publishes no figure, the site says so.
- **Comparisons use the same year.** Placement figures, for example, use the same graduating class for every college.
- **The guide is not a source of truth.** Rules and dates change every cycle. Always confirm with the college's official admission page before applying.

The data was compiled between 8 and 13 December 2026. Each page shows the date its figures were checked.

## Technology

- **Pages:** static HTML, CSS and JavaScript. There's no framework and no build step.
- **3D board:** built with [three.js](https://threejs.org) and loaded only when it scrolls into view. Browsers without WebGL get a still image instead.
- **Fonts:** Bodoni Moda and Manrope, hosted with the site.
- **Hosting:** Vercel, with clean URLs and security headers set in `vercel.json`.
- **Serverless functions (`/api`):** a small Node.js service for moderated student reviews.

### Running it locally

Serve the folder with any static file server, for example:

```
npx serve .
```

Pages also open at `/<page>.html`. The `/api` functions need Vercel or a compatible runtime.

## Student reviews: hidden for now

The review service is built but not connected to a database in this release. Without one:

- the API reports that reviews are not configured
- submitting or reporting a review is refused
- the moderation endpoint is locked
- no page links to reviews, and `/reviews` redirects to the home page

The site never shows sample or placeholder reviews.

Turning reviews on requires an Upstash Redis database and the secret settings `ADMIN_TOKEN` and `REVIEW_SALT`. These are set in the hosting dashboard only and never committed to this repository. The page itself is still here as `reviews.html`: to bring it back, remove the `/reviews` redirect from `vercel.json` and restore the menu links.

## Imagery

The chess artwork is illustrative and was created with Canva's AI image tools. No image is a photograph of, or represents, any institution.

## Disclaimer

The Admissions Almanac is independent. It is not affiliated with, endorsed by, or speaking for any of the institutions it describes. Admission decisions rest entirely with each institution.

## Licence

No open-source licence has been granted for this repository. All rights are reserved by the author.

Third-party components keep their own licences: three.js (MIT), and Bodoni Moda and Manrope (SIL Open Font License 1.1).
