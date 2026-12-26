# Implementation retrospective

This is a Codex-authored record of the build session. It does not represent six days of candidate experience. The applicant should review the code and add their personal reflections before submitting.

## 1. The hardest bug

The first cost test run produced a very specific failure. A replacement scenario returned $35.690496 of cache savings where the test expected zero. That looked like the exact error the assignment warns about. If a calculator first applies the original provider's cache discount and then replaces the model, part of the apparent benefit vanishes on the real invoice.

The test assumed any cache credit after replacement was suspicious. Looking at the fixture changed the diagnosis. The sample has 8,000 input tokens with a 60% repeated prefix. That is long enough to qualify under the estimator's rules. The replacement also offered discounted reads. Losing the original model's cache credit did not prevent the new model from earning its own.

The corrected test checks that the chosen model actually changes, compares the attributed cache credit directly with the replacement quote, rejects the original amount and reconciles the final bill independently. A broader sweep now checks nonnegative contributions and conservation across the catalog. The useful lesson was to derive expectations from a named scenario and verify the replacement identity before asserting a dollar amount.

## 2. A decision that changed

The initial catalog treated all Groq traffic as ineligible for batch pricing. This was a conservative choice during research because a hosted model can have different pricing and availability from its original provider. Giving a discount to every hosted model based on another provider's terms could produce a recommendation that a buyer cannot actually purchase.

The Groq batch documentation resolved the question more precisely. It explicitly lists both GPT-OSS sizes and explains how the batch discount interacts with cache hits. Qwen was absent from that list. The calculation changed to allow half-price batch traffic on the two listed models and preserve the conservative treatment on the preview model.

That changed the meaning of a provider selection. Even if two requests land on the same host, availability can vary by model. The catalog still uses a compact conditional for this small set. A stronger next version would put batch eligibility, the effective date and the evidence URL directly on every rate record. A catalog review could then compare those fields against the pricing document automatically whenever a model changes.

## 3. Intake prompt evolution

Consider this design input, “We answer 40k support chats a month and label 200k tickets nightly.” A single object with one task, one monthly count and one batch percentage cannot preserve both jobs. Combining them would make the latency assumptions ambiguous. A summary of 240,000 requests might even look plausible while badly overstating the share of customer conversations that can wait.

The prompt design addresses that failure by asking for one line per distinct job. It distinguishes recurring nightly work from interactive traffic and requires a separate list of inferred fields on every line. A model inferred for the second job should be visible for review even if the first job named its model explicitly.

This failure is a representational counterexample, not a recorded response from a live provider. The actual automated trial injected valid JSON and then an empty object at the HTTP boundary. The first populated a validated result and the second triggered fallback. A useful next trial would repeat the example with a keyed provider and score line count, monthly units and inferred flags separately. Schema validation alone cannot establish the quality of those guesses.

## 4. AI assistance

OpenAI Codex performed the implementation, including the initial plan, source lookup, TypeScript, CSS, SQLite persistence, browser checks, unit tests, documentation and first drafts of the business assumptions. The shipped application has a separate optional DeepSeek integration for translating a description into structured fields. It receives no authority over token prices, recommendations, report identity or the daily counter.

An early AI-generated test treated every nonzero cache saving after a switch as evidence of double-counting. The numeric failure and inspection of the replacement rates exposed that mistake. An additional source check also changed Groq batch support. These are examples of why an internally consistent explanation needs independent verification against executable examples and provider evidence.

No model was used to impersonate paying customers or manufacture dated progress. The mock intake and email tests check our side of an integration. They cannot establish real delivery, provider latency or extraction accuracy. Before submitting, the candidate should repeat those tests against a dedicated account, investigate rate changes and be able to explain the weighted routing formula without relying on generated prose.

## 5. Provisional ratings

These scores assess the delivered project in its current state. They are a starting point for the applicant's own self-assessment.

- **Discipline — 3/10.** The repository contains focused commits and repeatable checks, but only two distinct commit dates are recorded as of December 26. The assignment requires five dates within the window.
- **Code quality — 7/10.** Strict types, validation and separate pricing functions make the central calculation auditable, while the browser module would benefit from smaller render functions and stronger automated interaction coverage.
- **Design sense — 7/10.** The responsive comparison, visible commitment disclosure and screenshot-friendly headline give readers useful context, although the form still asks for estimates that many first-time users will struggle to supply.
- **Problem-solving — 8/10.** The engine compares mutually exclusive migrations, avoids overlapping cache and batch credits, and checks the resulting totals across many input combinations, with quality equivalence still requiring workload-specific trials.
- **Product thinking — 5/10.** The target buyer, trigger event and funnel economics are concrete enough to test, but the absence of real customer feedback leaves the central assumptions about trust and purchase intent unresolved.
