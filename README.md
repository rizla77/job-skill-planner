# Job Skill Planner

A dependency-free local web app that searches selected job websites for a target role and turns the user's experience profile into a detailed study plan.

## Run

For the full version with the private RapidAPI backend:

```powershell
npm.cmd run start
```

Then open `http://127.0.0.1:4181`.

For static-only preview without the RapidAPI backend, open `index.html` in a browser.

The app always creates direct search links for LinkedIn, CareerBuilder, Indeed.com, Indeed.ca, Glassdoor.com, Glassdoor.ca, Google Jobs, Remote OK, Himalayas, Remotive, and Arbeitnow. It also loads public job APIs from Himalayas, Remotive, and Arbeitnow when available, and can load RapidAPI JSearch results through `/api/jobs` when `RAPIDAPI_KEY` is configured.

## Monetization

- `index.html` is the free planner.
- `job-search-kit.html` is the public $7 offer and secure checkout page.
- `/api/checkout` creates a Stripe Checkout session fixed at 700 cents.
- `success.html` receives Stripe's real Checkout Session ID.
- `/api/download` retrieves that session from Stripe and releases the offline workbook only when the product matches and `payment_status` is `paid`.
- `paid/job-skill-planner-full-kit.html` is never copied into the public site directory.
- Keep the free planner useful; sell the kit as the done-for-you worksheets and templates.

## Deploy

On Netlify, set these environment variables before deploying. Never commit their values:

```text
RAPIDAPI_KEY=your_rapidapi_key_here
RAPIDAPI_JSEARCH_HOST=jsearch27.p.rapidapi.com
SITE_URL=https://your-domain.example
STRIPE_SECRET_KEY=sk_live_or_test_key_from_stripe
```

Do not put the RapidAPI key inside `app.js` or any browser file.

Run `npm test`, `npm run build`, and deploy with Netlify. The included `netlify.toml` publishes only `dist/`, maps the three `/api/*` routes to functions, and bundles the paid workbook only with the verified download function. GitHub Pages remains a free static fallback and cannot process checkout.

## What it asks the user

- Target role or skill
- Location and job type
- Country code for country-specific job feeds
- Keywords to prioritize
- Years in the target skill
- Years of related experience
- Weekly study hours
- Current experience summary

## Output

- Job-result cards and direct job-search links
- Experience-level classification
- Common job signals to prepare for
- Week-by-week study phases
- Portfolio and interview-readiness checklist
- YouTube tutorial recommendations or targeted YouTube searches for the role
