---
title: "Playwright vs Selenium Interview Questions & Answers"
description: "How to answer framework-comparison, architecture, auto-waiting, and migration questions in SDET interviews with confidence."
pubDatetime: 2026-12-26T10:35:00Z
tags: ["playwright", "selenium", "interview", "sdet"]
faq:
  - question: "Which tool should I say I prefer in an interview?"
    answer: "Say 'it depends on context' and justify with criteria: browser matrix, language stack, existing infrastructure, CI speed, and team skills. Then state which you would choose for a new project and why."
  - question: "What is the biggest technical difference between Playwright and Selenium?"
    answer: "Selenium talks to browsers over the WebDriver HTTP protocol; Playwright uses a persistent browser automation protocol (CDP / WebDriver BiDi). That gives Playwright richer capabilities like network interception, browser contexts, and tracing with less overhead."
---

## 1. How do Playwright and Selenium differ architecturally?

**Answer:** Selenium uses the WebDriver protocol: your test sends HTTP commands to a driver, which controls the browser. Playwright communicates with the browser over a persistent WebSocket using CDP (Chromium) and WebDriver BiDi (Firefox/WebKit support progressing). The result is lower latency and access to browser-level features such as request interception, multiple isolated contexts, downloads, and trace recording.

**Follow-up:** "Does that mean Selenium is obsolete?" No — WebDriver is a mature standard with broad language bindings and enterprise grid support, and many organizations have large, working Selenium estates.

## 2. Why do Playwright tests need fewer explicit waits?

**Answer:** Playwright's locators auto-wait for the element to be present, visible, stable, enabled, and editable before acting, and assertions retry until the expected condition holds. Selenium (especially in Java/Python) often relies on explicit `WebDriverWait` + `ExpectedConditions`, so teams have to manage waits manually.

## 3. How would you migrate a Selenium suite to Playwright?

**Answer:** Incrementally:

1. Run both suites in parallel for a period.
2. Start with the slowest or most flaky specs, not the entire suite.
3. Map Selenium page objects to Playwright page objects and replace `findElement` chains with role/label locators.
4. Replace explicit waits with web-first assertions.
5. Add API fixtures for setup/teardown.
6. Migrate CI jobs and compare flake rate, runtime, and maintenance effort before expanding.

## 4. How do you handle authentication in Playwright vs Selenium?

**Answer:** In Playwright, log in once with `request.post` or a UI flow, then save `storageState` (cookies + localStorage) and reuse it across tests or projects, avoiding repeated login flows. In Selenium, teams typically implement a login helper or session cookie injection into each driver session — possible, but more boilerplate.

## 5. Which one supports API testing natively?

**Answer:** Playwright includes `APIRequestContext` (`playwright.request`), so you can test endpoints and seed UI data with the same config, auth, and reporting. Selenium has no built-in API client; teams usually use RestAssured, requests, or axios separately.

## 6. How do you debug failures in each?

**Answer:** Playwright records traces (DOM snapshots, screenshots, actions, network, console) that can be replayed in Trace Viewer. Selenium relies on logs, screenshots, video, and grid artifacts, which are less time-travel oriented unless extra tooling is added.

## 7. When would you still choose Selenium?

**Answer:** When the organization has a large existing Selenium Grid, needs older browser/version combinations, requires Java/C#/Python bindings with established enterprise support, or has significant investment in WebDriver-based tooling that would be costly to replace.

## 8. When would you choose Playwright for a new project?

**Answer:** For a modern web app with TypeScript/JS (or Python/Java/.NET) where CI speed, auto-waiting, tracing, and combined API + UI testing matter. Browser contexts also make parallel, isolated tests straightforward.

## How to structure your answer in the interview

Use a consistent 4-part pattern: **architecture → reliability → speed/debugging → business fit**. End with a concrete recommendation instead of a vague "both are good".

## Where to go next

- [Playwright Interview Questions](/interview/playwright-interview-questions)
- [Playwright vs Cypress vs Selenium](/automation/playwright-vs-cypress-vs-selenium)
- [Testing Pyramid](/interview/testing-pyramid)
