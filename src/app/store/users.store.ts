import { computed, inject } from '@angular/core';
import {
  signalStore,
  withState,
  withComputed,
  withMethods,
  withHooks,
  patchState,
  type,
} from '@ngrx/signals';
import {
  withEntities,
  entityConfig,
  setAllEntities,
  updateEntity,
  removeEntity,
  removeEntities,
  upsertEntity,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, filter, pipe, switchMap, tap, catchError } from 'rxjs';
import { User } from '../models/user.model';
import { Order } from '../models/order.model';
import { UserService } from '../services/user.service';

const userConfig = entityConfig({ entity: type<User>(), collection: 'user' });
const orderConfig = entityConfig({ entity: type<Order>(), collection: 'order' });

/** Safely extracts an error message from an unknown thrown value. */
const toErrorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : 'An unexpected error occurred';

/**
 * Central state store managing users, orders, selection, and async loading.
 * Uses NgRx SignalStore with named entity collections and reactive API flows.
 */
export const UsersStore = signalStore(
  { providedIn: 'root' },

  withEntities(userConfig),
  withEntities(orderConfig),

  withState({
    selectedUserId: null as number | null,
    loading: false,
    error: null as string | null,
    localUserIds: [] as number[],
  }),

  withComputed((store) => ({
    /** Whether any user is currently selected. */
    hasSelection: computed(() => store.selectedUserId() !== null),
    /** The currently selected user entity, or null if none selected. */
    selectedUser: computed(() => {
      const id = store.selectedUserId();
      return id !== null ? store.userEntityMap()[id] ?? null : null;
    }),
    /** All orders belonging to the currently selected user. */
    selectedUserOrders: computed(() => {
      const id = store.selectedUserId();
      return id !== null ? store.orderEntities().filter((o) => o.userId === id) : [];
    }),
  })),

  withComputed((store) => ({
    /** Aggregated summary: selected user's name and total order amount. */
    selectedUserSummary: computed(() => ({
      userName: store.selectedUser()?.name ?? '',
      totalOrdersAmount: store.selectedUserOrders().reduce((sum, o) => sum + o.total, 0),
    })),
  })),

  withMethods((store, userService = inject(UserService)) => ({
    /** Updates the selected user and clears any stale error. */
    setSelectedUserId: (userId: number | null) => patchState(store, { selectedUserId: userId, error: null }),

    /** Creates a new user with an auto-incremented ID. Returns the new ID. */
    addUser: (name: string) => {
      const ids = store.userIds() as number[];
      const id = ids.reduce((max, i) => (i > max ? i : max), 0) + 1;
      patchState(store, upsertEntity({ id, name }, userConfig), { localUserIds: [...store.localUserIds(), id] });
      return id;
    },

    /** Partially updates an existing user by ID. */
    updateUser: (id: number, changes: Partial<User>) => patchState(store, updateEntity({ id, changes }, userConfig)),

    /** Removes a user and all their associated orders from the store. */
    deleteUser: (id: number) => patchState(
      store,
      removeEntity(id, userConfig),
      removeEntities((o: Order) => o.userId === id, orderConfig),
      {
        error: null,
        localUserIds: store.localUserIds().filter((lid) => lid !== id),
      }
    ),

    /**
     * Fetches all users from the API and replaces the user entity collection.
     * Uses rxMethod to keep async logic in the store layer (not components),
     * with automatic subscription management tied to the store's lifecycle.
     */
    loadUsers: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() =>
          userService.getUsers().pipe(
            tap((users) => patchState(store, setAllEntities(users, userConfig), { loading: false })),
            catchError((err: unknown) => (patchState(store, { loading: false, error: toErrorMessage(err) }), EMPTY))
          )
        )
      )
    ),

    /**
     * Reactively fetches user details + orders when selectedUserId changes.
     * Skips the API call for locally-added users or users with cached orders.
     * Uses rxMethod because it accepts a Signal directly — enabling automatic
     * reactive subscription without manual toObservable/takeUntilDestroyed.
     * switchMap ensures in-flight requests are cancelled on rapid selection changes.
     */
    loadUserDetails: rxMethod<number | null>(
      pipe(
        filter((id): id is number => id !== null),
        switchMap((userId) => {
          const isLocal = store.localUserIds().includes(userId);
          const hasOrders = store.orderEntities().some((o) => o.userId === userId);
          if (isLocal || hasOrders) return EMPTY;
          patchState(store, { loading: true, error: null });
          return userService.getUserDetails(userId).pipe(
            tap(({ user, orders }) =>
              patchState(
                store,
                upsertEntity(user, userConfig),
                setAllEntities(
                  [...store.orderEntities().filter((o) => o.userId !== user.id), ...orders],
                  orderConfig
                ),
                { loading: false }
              )
            ),
            catchError((err: unknown) => (patchState(store, { loading: false, error: toErrorMessage(err) }), EMPTY))
          );
        })
      )
    ),
  })),

  withHooks({
    onInit: (store) => {
      store.loadUsers();
      // Passing the signal directly lets rxMethod subscribe reactively
      // to all future selectedUserId changes, triggering detail fetches.
      store.loadUserDetails(store.selectedUserId);
    },
  })
);
