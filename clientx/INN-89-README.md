# INN-89 — Top Contributors List on Project Details Page

## Overview

This feature adds a ranked **Top Contributors** section to the repository Project Details page in the InnerSource Portal (`clientx` frontend).

Contributors are ranked by their commit count in **descending order**. All data is sourced exclusively from the static file `assets/data/repos.json` — no API calls are made.

---

## Assumed `repos.json` Schema

> **TODO (INN-93):** The schema below was derived by inspecting the live `repos.json` file. Confirm all field names with the data team once INN-93 is resolved.

Each repository entry in `repos.json` is expected to contain the following contributor-relevant fields:

```jsonc
{
  "name": "domino-jnx", // string — repository name (lookup key)
  "_InnerSourceMetadata": {
    "title": "DominoJNX", // string — display title
  },
  "top_contributor": [
    // array of [commitCount, username] tuples
    [1108, "jesse-gallagher"],
    [407, "klehmann"],
    [79, "Stwissel"],
  ],
}
```

| Field                   | Type                 | Description                               |
| ----------------------- | -------------------- | ----------------------------------------- |
| `name`                  | `string`             | Repository name used as the lookup key    |
| `top_contributor`       | `[number, string][]` | Array of `[commitCount, username]` tuples |
| `top_contributor[n][0]` | `number`             | Commit count (≥ 0)                        |
| `top_contributor[n][1]` | `string`             | GitHub username                           |

---

## File Structure

```
clientx/src/
├── types/
│   └── contributor.types.ts          # Shared TypeScript interfaces & types
├── services/
│   └── contributorsService.ts        # Loads, validates and sorts repos.json data
├── hooks/
│   └── useTopContributors.ts         # React hook — consumes service, exposes state
└── features/ProjectPage/
    └── components/
        └── TopContributorsList/
            ├── index.ts                    # Barrel export
            ├── TopContributorsList.tsx     # Container component
            ├── ContributorItem.tsx         # Single row component
            └── TopContributorsList.module.css
```

---

## Data Flow

```
assets/data/repos.json
        │
        ▼ (static import)
contributorsService.ts
  ├── parseRepos()         — validates JSON shape
  ├── isValidContributorTuple() — guards each entry
  ├── filter by repoName   — scopes to the current project
  └── sort + slice         — descending commit count, capped at limit
        │
        ▼ (pure function call)
useTopContributors.ts
  ├── useMemo wraps service call
  └── returns { contributors, isEmpty, error }
        │
        ▼ (props)
TopContributorsList.tsx
  ├── handles error / empty / populated states
  └── renders list of ContributorItem components
        │
        ▼
ContributorItem.tsx
  └── displays rank badge, username, commit count
```

---

## Setup — Integrating into the Project Details Page

The component is already wired into `ProjectDetails.js`. No further setup is required.

If you need to add it to another page:

```jsx
import { TopContributorsList } from "./components/TopContributorsList";

// Inside your JSX — pass the repo `name` field from repos.json:
<TopContributorsList repoName={selectedRepo.name} />;
```

To limit the number of displayed contributors (e.g. top 5):

```jsx
<TopContributorsList repoName={selectedRepo.name} limit={5} />
```

---

## Usage

### `TopContributorsList` (component)

| Prop       | Type     | Required | Default | Description                                        |
| ---------- | -------- | -------- | ------- | -------------------------------------------------- |
| `repoName` | `string` | ✅       | —       | The `name` field of the repository in `repos.json` |
| `limit`    | `number` | ❌       | `10`    | Max number of contributors to display              |

```tsx
import { TopContributorsList } from "./components/TopContributorsList";

<TopContributorsList repoName="domino-jnx" limit={10} />;
```

### `useTopContributors` (hook)

```ts
import { useTopContributors } from "../../hooks/useTopContributors";

const { contributors, isEmpty, error } = useTopContributors("domino-jnx", 10);
```

Returns:

| Field          | Type             | Description               |
| -------------- | ---------------- | ------------------------- |
| `contributors` | `Contributor[]`  | Sorted contributor list   |
| `isEmpty`      | `boolean`        | `true` when list is empty |
| `error`        | `string \| null` | Error message, or `null`  |

### `getTopContributors` (service)

```ts
import { getTopContributors } from "../../services/contributorsService";

const contributors = getTopContributors("domino-jnx", 10);
```

---

## Testing

Tests are not yet included in this branch. Refer to the project's standard test setup.

When tests are added they should cover:

- Correct sorting of contributors by commit count descending.
- Correct filtering by `repoName` (case-insensitive).
- Handling of empty `top_contributor` arrays.
- Handling of malformed or missing fields in `repos.json`.
- Tie-breaking (equal commit counts → alphabetical by username ascending).
- Component rendering with valid data, empty data, and error states.

To run tests (once authored):

```bash
cd clientx
npm test
```

---

## Dependencies

All libraries used are already present in the existing `clientx` codebase:

| Library         | Purpose                                               |
| --------------- | ----------------------------------------------------- |
| `react`         | Component and hook infrastructure                     |
| `framer-motion` | Entry animation and hover effects on contributor rows |
| `react-icons`   | `FaMedal`, `FaGithub`, `FaCodeBranch` icons           |
| TypeScript      | Type safety for service, hook and components          |

---

## Assumptions & TODOs

| #   | Item                                                                                                 | TODO tag                                                                             |
| --- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | `repos.json` schema (field names, tuple format) was inferred from file inspection.                   | `TODO (INN-93): Verify schema once INN-93 subtask is resolved.`                      |
| 2   | Tie-breaking strategy: equal commit counts are sorted alphabetically by username ascending.          | `TODO: Confirm tie-breaking strategy with product team.`                             |
| 3   | Default display limit is 10 contributors.                                                            | `TODO: Confirm the required limit with the product team.`                            |
| 4   | No UI design mockup was provided. Styling mirrors existing `ProjectDetails.css` tokens and patterns. | Final styling should be reviewed against the design system.                          |
| 5   | `repos.json` is treated as fully static.                                                             | `TODO: Refactor service to support async loading if a dynamic source is introduced.` |

---

## Related Issues

- INN-89 (this issue)
- INN-90, INN-91, INN-92, INN-93, INN-94
