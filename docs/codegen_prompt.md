# GitHub Copilot Prompt — INN-89: Top Contributors List on Project Details Page

---

## 1. Role & Context

You are a **senior frontend engineer** tasked with implementing a feature for JIRA issue **INN-89**:

> _"As a user viewing a repository's Project Details page, I want to see a ranked list of top Contributor(s) based on commit count."_

---

## 2. Objective

Implement a ranked Top Contributors list on the repository's Project Details page within an InnerSource platform. The list must rank contributors by their commit count in descending order, providing visibility into contributor ownership and activity. All contributor and commit data is sourced exclusively from the static file `assets/data/repos.json`. The work involves reviewing the data schema, identifying the correct data flow, and building the corresponding UI layout component.

---

## 3. User Goal & Business Value

- **User Goal:** As a user on the Project Details page, I want to see contributors ranked by commit count so I can quickly understand who the key contributors are and how active they have been.
- **Business Value:** This feature supports transparency, ownership recognition, and collaboration across teams by making the most active repository contributors immediately visible within the InnerSource program.

---

## 4. Technical Context

- **Domain:** frontend-ui
- **Languages:** TypeScript, JavaScript

> No frameworks or runtime/platform details were specified — do not infer or introduce any that are not already present in the existing codebase.

- Analyse the codebase and refer technical document at `./clientx/FRONTEND_TECHNICAL_OVERVIEW.md`
- Frontend codebase `./clientx`

---

## 5. Functional Requirements

1. Display a ranked list of top contributors on the repository's Project Details page.
2. Rank contributors by commit count in descending order.
3. Source all contributor and commit data from `assets/data/repos.json` (static file — no API calls).
4. Review and understand the `repos.json` schema to identify the relevant contributor and commit fields before implementing.
5. Identify and implement the correct data flow to populate the contributor list from the static data file into the UI.
6. Create a dedicated UI layout component for the ranked contributor list.

---

## 6. Non-Functional Requirements & Constraints

**Non-Functional Requirements:**

- The UI must be consistent with the existing frontend technical architecture as described in `FRONTEND_TECHNICAL_OVERVIEW.md`.

**Constraints:**

- Data must be sourced exclusively from `assets/data/repos.json`; no API calls or external data fetching should be introduced.
- Implementation must align with the frontend architecture documented in `FRONTEND_TECHNICAL_OVERVIEW.md`.

---

## 7. Inputs & Outputs

**Inputs:**

- `assets/data/repos.json` — contains contributor and commit records scoped per repository.
- A repository identifier used to scope the contributor list to the correct project.

**Outputs:**

- A ranked contributor list UI component rendered on the Project Details page.
- Each contributor entry displays the contributor's name and commit count, ordered by commit count descending.

---

## 8. Dependencies

**Related Issue Keys:**

- INN-90, INN-91, INN-92, INN-93, INN-94

> No external services are declared as dependencies.

---

## 9. Enterprise Guardrails

Adhere strictly to all of the following:

- **No hardcoded secrets or credentials** — none are expected here, but ensure no sensitive values appear anywhere in the code.
- **No PII logging** — do not log contributor names, emails, or any personally identifiable information to the console or any output stream.
- **Validate and sanitize all external input** — treat the contents of `repos.json` as untrusted; validate shape and types before use.
- **Secure defaults and least privilege** — only read the fields required; do not expose unnecessary data to the component.
- **Meaningful error handling** — handle missing, malformed, or empty data in `repos.json` gracefully; never silently swallow errors or render a broken UI state without user feedback.
- **Observability hooks** — include appropriate error boundary or fallback UI patterns; do not expose sensitive data in any error messages rendered to the user.
- **Clean, maintainable, production-ready code** — follow consistent naming conventions, add JSDoc/TSDoc comments where appropriate, and keep components focused and single-responsibility.
- **Frontend domain standards:**
  - Enforce a clear **component / hook / service separation**:
    - `service` — responsible for loading and parsing `repos.json`, filtering by repository, and sorting contributors.
    - `hook` — responsible for consuming the service and exposing clean, typed state to the component.
    - `component` — responsible only for rendering; contains no business logic.

---

## 10. What Should Be Generated

Checkout new branch as `INN-89`

### Components

```
TopContributorsList.tsx
TopContributorsList.module.css
ContributorItem.tsx
index.ts
```

### Hooks

```
/src/hooks/useTopContributors.ts
```

### Services

```
/src/services/contributorsService.ts
```

### Types

```
/src/types/contributor.types.ts
```

### README

```
/README.md
```

The README must include:

- **Overview** — feature description and scope.
- **Assumed `repos.json` Schema** — document the contributor/commit fields assumed from the static file.
- **Setup** — how to integrate the component into the Project Details page.
- **Usage** — code example showing how to use `TopContributorsList` and `useTopContributors`.
- **Data Flow** — diagram or written description of the full flow from `repos.json` → service → hook → component.
- **Testing** — how to run the test suite.
- **Dependencies** — list any libraries used (e.g., testing utilities).
- **Assumptions & TODOs** — document all assumptions made due to unresolved risks (see Section 11).

---

## 11. Open Questions / Risks

Be aware of the following unresolved items. Where a decision must be made to generate working code, make a reasonable assumption and document it clearly as a `// TODO:` comment in the relevant file, and also record it in the README under "Assumptions & TODOs".

- **`repos.json` schema is unconfirmed** — the exact field names for contributor identity and commit count are not yet validated (INN-93 subtask pending). Assume a reasonable schema (e.g., `contributors: [{ name: string, commitCount: number }]`) and mark it as a `TODO` to verify against the real file.
- **No explicit acceptance criteria defined** — ranking logic edge cases such as tie-breaking are unspecified. Choose a deterministic tie-breaking strategy (e.g., alphabetical by name) and document it.
- **Maximum number of contributors to display is not defined** — default to showing the top 10 contributors; expose this as a configurable prop with a `TODO` to confirm the product requirement.
- **No UI design mockup or style guide reference provided** — implement a clean, accessible list layout consistent with common InnerSource dashboard patterns; note in the README that final styling should be reviewed against the design system.
- **It is unclear whether `repos.json` is periodically updated or fully static** — implement as fully static for now; add a `TODO` comment in the service layer to revisit if a dynamic data source is introduced in the future.
