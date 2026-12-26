# Development log

This engineering record complements [BUILD_LOG.md](BUILD_LOG.md). Dates follow the actual work in IST. The original assignment release date is unconfirmed.

## 2026-12-22

- Built the catalog and deterministic comparison engine in 0f737d4. The intake schema restricts model names, numeric ranges and inference flags.
- Corrected the replacement test in 48854fe. A cheaper model may earn its own cache discount. The old provider's savings must disappear.
- Added public snapshots, separate private leads and quota reservations in 645da08. Documented pricing and the business assumptions in 5d3c6ec and cdf72f6.

## 2026-12-26

- Reproduced an off-by-one case with 100 requests and 80 percent batch traffic. Subtracting the whole percentages before dividing preserves all 20 live requests. Added mobile improvements and restart checks in f01e345.
- Updated Actions in a5b9cec. The [Linux CI run](https://github.com/Swagswayam/Tokenfold/actions/runs/51978170332) passed with a named Docker volume.
- Verified HTTPS report creation and preview cards on a temporary Railway VM. Its access restriction and expiry made it unsuitable for submission.
- Separated HTTP handling from storage to support Netlify Functions. The local PostgreSQL test applies the migration, checks report and lead separation and submits eight reservations for three available slots. It does not certify a live hosted database.

## Release checks

The [Netlify site](https://tokenfold-swagswayam.netlify.app/) passed signed-out browser checks on December 26. The managed PostgreSQL migration applied successfully. Review the saved report again after the next deploy. Real intake and inbox delivery still need verification.
