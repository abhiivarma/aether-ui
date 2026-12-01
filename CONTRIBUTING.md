# Contributing locally

Use Node 22.12+ and `npm ci`. Keep changes focused and original. Add source/notice evidence for any reused work. Do not add paid assets or copied skill text without redistribution rights.

Run `npm run check`, then `npx playwright install chromium` and `npm run test:browser` for interface changes. Installer changes should exercise dry-run, conflicts, idempotence and linked destinations. Add tests for behavior, not snapshots of implementation details. Changes to skills should include realistic acceptance scenarios and valid reference links.

Describe the problem, final behavior, checks run and remaining limitations. No contribution or local build authorizes a release. Choose a cleared identity and obtain explicit publication instructions before creating public artifacts or deployments.
