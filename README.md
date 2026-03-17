# Reactive User Orders Management

Angular 19 application demonstrating reactive state management with NgRx SignalStore.

## Architecture

```
AppComponent
  └── UserOrdersComponent (display: loading, errors, stat card, orders list)
        ├── UserEditorComponent (CRUD: user chips, accordion editor, confirm modal)
        └── SelectedUserNameComponent (selected user stat card)
```

**State flows through a centralized `UsersStore`** — components read computed signals and dispatch actions via store methods. No component calls the API directly.

## Key Patterns

- **NgRx SignalStore** with named entity collections (`user`, `order`)
- **Computed signals** for derived state (`selectedUser`, `selectedUserOrders`, `selectedUserSummary`)
- **`rxMethod`** with `switchMap` for reactive API cancellation on user selection change
- **Standalone components** with `OnPush` change detection throughout
- **Shared components**: `UserChipComponent`, `ConfirmModalComponent`

## Data Flow

1. Store `onInit` calls `loadUsers()` and subscribes `loadUserDetails` to `selectedUserId` signal
2. User clicks a chip → `setSelectedUserId()` → `loadUserDetails` fetches orders via `switchMap`
3. Rapid selection changes cancel previous in-flight requests automatically
4. Local users (added via UI) skip API calls — identified by `localUserIds` tracking
5. All UI updates reactively through signal reads — no manual subscriptions

## CRUD Operations

| Action | Store Method | Behavior |
|--------|-------------|----------|
| Add | `addUser(name)` | Auto-increments ID, tracks as local |
| Edit | `updateUser(id, changes)` | Partial update via `updateEntity` |
| Delete | `deleteUser(id)` | Removes user + associated orders |
| Upsert | `addUser` uses `upsertEntity` | Prevents duplicates by ID |

## Run

```bash
npm start
```

Open http://localhost:4200

## Build

```bash
npm run build
```
