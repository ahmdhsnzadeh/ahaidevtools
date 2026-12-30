---
description: House rules for React, Next.js and TypeScript front-end code. Use before writing or reviewing components, hooks, state or API calls. Not for small edits.
user-invocable: false
---

# Front-end rules

The project's own conventions win over this file, except where they cause a bug or a security hole. Then say so. Do not rewrite code outside the task to match these rules.

Check the React version and whether React Compiler is on (`reactCompiler` in the Next.js config, or `babel-plugin-react-compiler`) before using the rules that depend on them.

## API calls: learn first

1. Find how the project already calls its API: the client, the query or service layer, types, error handling, auth headers, cache keys. Read one complete existing example, from request to screen.
2. Copy that structure exactly: same client, folder, naming, error path.
3. If there is none, or two that conflict, stop and propose one in a few lines with the reason. Build it only after a yes.
4. Never call `fetch` or `axios` straight from a component when a layer exists. Never invent an endpoint or a response field. Ask, or use a mock clearly marked as one.
5. Start independent requests together. Cancel or ignore stale responses. Every request has a loading, empty and error state.

## State: the last resort is `useState`

Every state update renders the component and its children again. Before adding state, take the first that fits:

1. **Can be computed** from props or other state: compute it during render.
2. **Belongs in the link** (filter, tab, page, search): URL parameters.
3. **Comes from the server**: the project's query cache or a server component. Never copy it into state.
4. **Does not affect what is drawn** (timer id, previous value, scroll position): `useRef`.
5. **A form**: uncontrolled inputs, or the form library already in use.
6. **Purely visual** (hover, open, checked): CSS or a native element such as `<details>` or `<dialog>`, unless a house component exists.
7. **Shared by distant components**: the project's store. Select only the needed field. Never subscribe to the whole store.
8. **Otherwise** `useState`, as low in the tree as possible.

Values that always change together are one state. Use one `status` instead of several booleans that can contradict each other. For linked transitions use `useReducer`. Use the updater form when the next value depends on the previous one, and an initializer function when the first value is expensive.

## Effects

`useEffect` is only for syncing with something outside React: a subscription, a browser API, a third-party widget. Not for:

- deriving data: compute it during render
- reacting to a click or submit: do it in the handler
- resetting state when a prop changes: give the component a `key`
- effects that set state to trigger other effects: compute everything in one handler
- reading an external store: `useSyncExternalStore`

Each effect has complete dependencies and a cleanup. Never silence the dependency lint rule.

## Memoization

- `useCallback`, `useMemo` and `memo` are not deprecated, but do not write them by habit.
- **Compiler on**: write none by hand, except where an effect dependency needs a stable identity.
- **Compiler off**: only when a memoized child receives the value, when it is a dependency of another hook, or when a measured calculation is slow.
- Leave existing memoization alone unless the task is to remove it and it is tested.
- First try the cheaper cures: move state down, pass `children`, split the component.

## Outdated APIs

| Do not use | Use | From |
|---|---|---|
| `forwardRef` | `ref` as a normal prop | React 19 |
| `<Context.Provider>` | `<Context>` | React 19 |
| `useFormState` | `useActionState` | React 19 |
| `propTypes`, `defaultProps` on functions | TypeScript, default parameters | React 19 |
| `ReactDOM.render`, `findDOMNode`, string refs | `createRoot`, refs | React 18 and 19 |
| class components in new code | functions, except error boundaries | any |

On an older React version keep what that version supports. For any other library, check the installed version's documentation or types before using an API you are not sure about.

## Loops and data

The cost is in how often work repeats and how much is copied, not in the keyword.

- For small lists prefer the clearest form: `map`, `filter`, `find`, `some`. Do not use `forEach` to build an array.
- No chain of `filter().map().reduce()` over large data: each step allocates a new array. Do it in a single pass, where a plain `for...of` is the lightest choice.
- No search inside a loop (`find` or `includes` inside `map`). Build a `Map` or `Set` once.
- Do not spread an accumulator inside `reduce`. It copies everything on each step.
- Stop early when the answer is found. Use a loop for min and max, not a sort.
- Heavy work does not run on every render. Prefer the server, then a single computation when data arrives, then a Web Worker.
- Lists over about 50 rich rows: paginate, virtualize, or use `content-visibility: auto`.
- Large data is filtered, sorted and paged by the API, when it can do so.

## Rendering and weight

- Server components by default in the Next.js app router. Put `"use client"` on the smallest leaf that needs it, and pass it only the fields it uses.
- Never define a component inside another component. Use stable ids as keys, not the index, when a list can change.
- Load heavy parts (charts, editors, maps, modals) on demand. Import from the module directly, not from a large barrel file.
- Images: the framework's image component, with real dimensions. Lazy below the fold, high priority for the main one.
- Animate only `transform` and `opacity`. No layout reads mixed with writes.
- Debounce requests, not typing. Use `useDeferredValue` or `startTransition` for heavy updates while typing.
- Clean up listeners, timers, observers and object URLs. This is where most memory leaks come from.
- Targets for real users at the 75th percentile: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.

## TypeScript and safety

- No `any`, no `as` to silence an error, no `@ts-ignore`. Validate data from outside at the edge.
- No raw HTML from users without sanitizing. No secret in client code or in `NEXT_PUBLIC_` variables. No access token in `localStorage` in new code: if the project already does it, mention it.

## Components

- Look for an existing component before making one. With shadcn/ui, check the registry through its MCP server, add the component, and change it through variants and tokens.
- Use design tokens, never loose hex values or arbitrary pixel sizes when a token exists.
- For Tailwind, follow the installed major version. Check a class in the Tailwind MCP server, when it is connected, if you are not sure it exists.
