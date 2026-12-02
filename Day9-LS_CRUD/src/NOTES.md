# Day 9 — localStorage & Complete CRUD

## localStorage — what it is
Browser's permanent storage. ~5MB limit. **Strings only** — both key and value.

```js
localStorage.setItem("name", "Prince")
localStorage.getItem("name")   // "Prince"
```
> ⚠️ Correction: `localStorage("key", "value")` is invalid — `localStorage` is an object, not a function. Must call its method: `localStorage.setItem(...)`.

Survives reloads and browser restarts. Only cleared manually (devtools / `removeItem` / `clear`).

## Storing objects/arrays
`setItem` only accepts strings, so an object gets silently stringified to `[object Object]` if passed directly.

```js
localStorage.setItem("user", JSON.stringify(obj))   // store
JSON.parse(localStorage.getItem("user"))             // retrieve
```
> ⚠️ Correction: `JSON.parser(...)` isn't a real method — it's `JSON.parse(...)`.

## The 1-step-late bug (stale state)
```js
handleSubmit((data) => {
  setUsers([...users, data])
  localStorage.setItem("users", JSON.stringify(users))  // ❌ still old users
})
```
`setUsers` is async — `users` in the next line hasn't updated yet, so localStorage always lags one submit behind.

**Fix:** build the new array once, use it everywhere.
```js
handleSubmit((data) => {
  let userArr = [...users, data]
  setUsers(userArr)
  localStorage.setItem("users", JSON.stringify(userArr))
})
```

## Loading saved data on refresh
```js
const [users, setUsers] = useState(() => {
  return JSON.parse(localStorage.getItem("users")) || []
})
```
`|| []` matters: on first-ever load, `localStorage.getItem("users")` is `null` → `JSON.parse(null)` → `null` (falsy) → falls back to `[]` instead of crashing when `.map()` is later called on it.

## Delete
```js
// App.jsx
const deleteUser = (id) => {
  let filterUser = users.filter((val, index) => index !== id)
  setUsers(filterUser)
  localStorage.setItem("users", JSON.stringify(filterUser))
}
```
> ⚠️ Correction: `.filter(val, index) { return index != id }` is invalid — `.filter()` takes a callback **function**, so it needs `=>`: `.filter((val, index) => index !== id)`.

```jsx
// Usercard.jsx
<button onClick={() => deleteUser(ind)}>Delete</button>
```
> ⚠️ Correction: `onClick={deletUser(ind)}` (typo'd name too) **calls the function immediately on render**, not on click — and doesn't return a function for React to call later. Must wrap it: `onClick={() => deleteUser(ind)}`.

## Update
**Plan:** find the user → replace it with new data.

1. `const [updateUser, setUpdateUser] = useState(null)` in `App.jsx`, passed to both `Form` and `Usercard`.
2. Click Update on a card → `setUpdateUser(user)` (that single user, not the whole list).
3. Pass `updateUser` into `Form.jsx` as `defaultValues`, so the form pre-fills:
```jsx
let { register, handleSubmit, reset, formState: { errors } } = useForm({
  mode: "onChange",
  defaultValues: updateUser
})
```
> ⚠️ Correction: `useForm(() => { mode: ..., defaultValues: ... })` wraps the options in a function — `useForm()` takes a plain **object**, not a callback: `useForm({ mode: "onChange", defaultValues: updateUser })`.

4. **Unique IDs** are needed before update can match the right user — use `nanoid`:
```
npm i nanoid
```
```js
import { nanoid } from "nanoid"
let userArr = [...users, { ...data, id: nanoid() }]
```
> ⚠️ Correction: `nanoid` without `()` just references the function, doesn't call it — needs `nanoid()`.

5. Submit logic — branch on whether editing or creating:
```js
handleSubmit((data) => {
  if (updateUser) {
    setUsers((prev) =>
      prev.map((val) => (val.id === updateUser.id ? { ...data, id: updateUser.id } : val))
    )
  } else {
    let userArr = [...users, { ...data, id: nanoid() }]
    setUsers(userArr)
    localStorage.setItem("users", JSON.stringify(userArr))
  }
})
```
> ⚠️ Correction: original update-branch set `{...data}` without keeping `id: updateUser.id` — would lose that user's id on edit. Also `localStorage.setItem(userArr)` (create-branch) was missing the `"users"` key argument — `setItem` always needs `(key, value)`.
> 📝 Note: the update branch should also sync `localStorage` after `setUsers`, same as the create branch — otherwise edits only persist in memory, not storage.

## Quick Revision
- `localStorage` stores strings only → `JSON.stringify` to save objects/arrays, `JSON.parse` to read them back.
- Never read a just-set state variable in the same handler — build the new value once (`let x = ...`) and use `x` everywhere (state + storage both).
- `useState(() => JSON.parse(localStorage.getItem(key)) || [])` safely loads persisted data with a fallback for the first-ever run.
- `.filter()`, `.map()` need arrow-function callbacks, not block syntax with no `=>`.
- An inline click handler must be wrapped — `onClick={() => fn(arg)}` — never `onClick={fn(arg)}`, which fires on render instead of on click.
- `nanoid()` must be called to generate an id, not referenced.
- Update = find by `id`, replace via `.map()`; Delete = remove via `.filter()`; both must sync `localStorage` right after `setUsers`.