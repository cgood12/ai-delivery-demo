# The Phantom Tax

An interactive, mobile-first landing page making the case against California's proposed
**2026 Billionaire Tax** — a 5% levy on net worth over $1B that reaches **unrealized gains
on illiquid assets** (founder equity, private companies, farmland, real estate).

The centerpiece is a **forced-sale simulator**: move the sliders and watch a founder pushed
to sell real ownership — and control — just to pay a tax on gains they never cashed in. The
page then walks the downstream fallout (forced fire-sales, rigged valuations, capital flight,
the startup chill, and threshold creep).

> This is an advocacy page — it argues one side on purpose. The description of the initiative
> is drawn from public reporting (see the Sources section in the footer). Simulator outputs
> and ripple counters are **illustrative projections** to dramatize the mechanics, not
> official fiscal estimates.

## Stack

Zero-build, dependency-free static site for maximum performance and reliability:

- `index.html` — semantic markup + social share tags
- `styles.css` — mobile-first design system (fluid type, dark "alarm" aesthetic, reduced-motion support)
- `app.js` — simulator math, animated counters, scroll reveals (vanilla JS)
- `vercel.json` — clean URLs, long-cache asset headers, security headers
- `favicon.svg`, `og-image.svg` — icon + social card

No frameworks, no build step, no runtime dependencies.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Vercel (GitHub import)

1. Go to **vercel.com → Add New… → Project**.
2. **Import** the `cgood12/ai-delivery-demo` repository.
3. Framework preset: **Other** (it's static — no build command, output is the repo root).
4. Click **Deploy**. `vercel.json` is already configured.

Every push to the connected branch redeploys automatically.
