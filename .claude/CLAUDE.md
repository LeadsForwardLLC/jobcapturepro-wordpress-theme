# JobCapturePro WordPress theme: rules for Claude

This repo is the theme for jobcapturepro.com. Read this before changing anything.

## Deploys

- **Pushing or merging to `main` deploys the live site** (SiteGround, `.github/workflows/deploy-main.yml`). Treat every merge as a production release.
- Trevor (CMO) approves theme merges to `main`. Work on a branch, then merge once the work is checked.
- After a deploy: flush SiteGround's Dynamic Cache (Site Tools → Speed → Caching), then check each changed page logged out, on desktop and on a phone.

## Scope

- Change only files in this theme. Never WP Admin settings, `wp-config.php`, plugins, other repos, DNS, or anything outside this folder. If a task needs one of those, stop and list it as "Needs a human".
- Don't change existing pages or funnels unless the task names them. New work is added beside what exists.
- Unlisted or test pages stay `noindex,nofollow` and out of the sitemap.

## Shared knowledge (read first)

Strategy, copy rules and decisions live in the private repo **`LeadsForwardLLC/jcp-knowledge`**. Before designing or building a page, read:

1. `briefs/11_WEBSITE_DESIGN_LANGUAGE.md`: the site's look, components, copy rules and past mistakes.
2. `strategy/07_CURRENT_STATE_AND_DECISIONS.md`: what's decided and what isn't.
3. `briefs/LIVING_DOCS.md`: links to design canvases and briefs.

If you can't open that repo, say so and ask for the file. Don't guess the strategy.

## Design before code

- New pages and redesigns are designed first on a Claude design canvas and signed off by Trevor. Build what was approved.
- Match the homepage and `/proof-sprint/`: Inter 800 headlines, coral `#FF5036`, navy `#0B0F19`, white cards with soft borders, real job photos from `assets/campaign/`. Tokens are in `css/base.css`.
- Muted text on light backgrounds is `#6B7280` or darker, never `#9CA3AF`.
- Pages that trim global CSS (the proof-sprint and two-path pages) lose `components.css`, so `.btn` has no size there. Use `ps-btn-xl` or style buttons in the page's own CSS.

## Copy and claims

- Trial CTA: "Start My Free 14-Day Trial →" with "No credit card required".
- No ranking guarantees, invented numbers, fake testimonials, or stock photos presented as customers. Sample data is labeled as sample.
- CompanyCam is a partner: complementary wording, never "an alternative to".

## Tracking

Event names and properties follow `docs/JCP_TRACKING_CONTRACT.md`. Add to it; don't rename existing events.
