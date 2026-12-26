---
title: "Test Automation Strategy Interview Questions & Answers"
description: "How to answer senior QA and SDET questions about what to automate, ROI, test pyramid, coverage, flakiness, and release gates."
pubDatetime: 2026-12-26T10:45:00Z
tags: ["strategy", "interview", "sdet", "testing-pyramid"]
faq:
  - question: "What percentage of tests should be automated?"
    answer: "There is no universal percentage. Prioritize by risk, repetition, and stability: automate high-value regression paths and API checks, keep exploratory and one-off checks manual."
  - question: "How do you calculate ROI for test automation?"
    answer: "Compare the time saved on repeated regression plus defects caught early against framework build, maintenance, and CI compute costs — over at least several release cycles."
---

## 1. What should you automate — and what should you not?

**Answer:** Automate tests that are **high-value, repeatable, deterministic, and stable**: core user journeys, API contracts, validation rules, and regressions that get run every release. Keep exploratory testing, usability judgment, visual taste, and one-off investigations manual.

**Strong follow-up:** "I start with a risk map: revenue-critical flows first, then frequent defect areas, then repetitive setup checks."

## 2. Explain the testing pyramid

**Answer:** Many fast, cheap unit tests at the base; a smaller layer of integration and API tests in the middle; a thin top layer of end-to-end browser tests for critical user journeys. E2E tests give the highest confidence per scenario but are slower and more expensive to maintain, so over-investing in them creates a brittle "ice cream cone".

See [Testing Pyramid](/interview/testing-pyramid) for a deeper breakdown.

## 3. How do you decide whether a bug is a test problem or a product problem?

**Answer:** Reproduce in isolation first: check test data, environment, network responses, and browser state. Run the same scenario manually with the same data. Inspect traces and logs. Only then classify — and if it is a flaky test, quarantine it with an owner rather than ignoring the failure.

## 4. How do you handle flaky tests in a release pipeline?

**Answer:** Short term: quarantine known flakes so the pipeline stays trustworthy, and attach traces to a tracked issue. Long term: fix root causes (shared state, arbitrary waits, unstable locators, environment drift), limit retries, and measure flake rate as a quality metric.

## 5. What belongs in a pull-request quality gate?

**Answer:** Fast checks: lint/typecheck, unit tests, relevant API tests, and a small `@smoke` E2E tag. Run the full regression on merge to main or nightly. A PR gate that takes 45 minutes slows developers down and gets bypassed.

## 6. How do you manage test data?

**Answer:** Prefer isolated, created-per-test data through API fixtures with teardown; avoid shared accounts and pre-baked databases. Where seeded baselines are needed, version them and reset them deterministically. Never rely on test execution order.

## 7. How do you measure automation success?

**Answer:** Track signal rather than vanity counts:

- Flake rate and retries per suite
- CI wall-clock time and mean time to diagnose a failure
- Defects caught before release vs escaped defects
- Maintenance effort per sprint
- Coverage of business-critical journeys (not raw line coverage alone)

## 8. How does AI change your automation strategy?

**Answer:** It reduces the cost of drafting test ideas, documentation, and triage, but does not remove the need for deterministic assertions, data isolation, and human review. I would apply it where it speeds up exploration without putting unreviewed, non-deterministic code into CI.

## 9. How would you introduce automation to a team with none?

**Answer:** Start with a narrow pilot on one high-pain regression area, pick a tool that matches the team's language, build a small maintainable framework with CI from day one, pair with developers, and expand based on measured outcomes rather than a big-bang rewrite.

## Where to go next

- [SDET Career Roadmap](/interview/sdet-career-roadmap)
- [Fixing Flaky Playwright Tests](/automation/fixing-flaky-playwright-tests)
- [CI/CD Integration for Playwright](/automation/ci-cd-integration-playwright)
