# Submission checklist

The project has a local implementation, demo, CI definition and a one-session Git history. It is not ready for the employer's automatic screen.

1. Confirm the actual release date and the release-plus-six-days deadline at 11:59 PM IST. Check whether five distinct working dates are still feasible. Preserve the genuine history. Do not change commit dates.
2. Interview three real LLM API payers and replace the field guide in CUSTOMER_CONVERSATIONS.md with permissioned notes. Record resulting changes in actual commits and daily entries. Replace the provisional retrospective with personal reflections.
3. Recheck price and tier links against current model availability. DeepSeek's official page lists two distinct models, so there is no fabricated third SKU. Check new routing assumptions against user workloads.
4. Publish the local main branch to a public GitHub repository. The archive includes a Git bundle. From its extracted directory, run the following with an authenticated GitHub CLI and an available repository name.

```sh
git clone Tokenfold.bundle tokenfold-history
cd tokenfold-history
gh repo create tokenfold --public --source=. --remote=github --push
```

5. Deploy from GitHub using README.md. Configure the persistent disk, HTTPS origin, dedicated DeepSeek key and verified Resend sender. Confirm an actual AI import, email receipt, HTTP preview tags, share link from another device and lead retrieval. Call and alert requests are stored for follow-up. No calendar integration or alert worker is included.
6. Add the deployed URL to README.md, verify that the demo is accessible, push and check the latest Actions run. Test Lighthouse mobile on the deployed page. Minimum scores are 85 performance, 90 accessibility and 90 best practices.
7. Check git log dates against BUILD_LOG.md. Submit the public repository and deployment URLs via the employer's Google Form. The attachment does not supply a form URL. No submission was sent.
