import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { User } from '../models/user.model';
import { Order } from '../models/order.model';
import { MOCK_USERS, MOCK_ORDERS } from './mock-data';

/** Simulates a backend API for user and order data using mock data with artificial delays. */
@Injectable({ providedIn: 'root' })
export class UserService {
  /** Returns all users after a simulated network delay. */
  getUsers(): Observable<User[]> {
    return of([...MOCK_USERS]).pipe(delay(500));
  }

  /** Returns a user with their orders, or throws if the user doesn't exist in mock data. */
  getUserDetails(userId: number): Observable<{ user: User; orders: Order[] }> {
    const user = MOCK_USERS.find((u) => u.id === userId);
    if (!user) {
      return throwError(() => new Error(`User ${userId} not found`));
    }
    const orders = MOCK_ORDERS.filter((o) => o.userId === userId);
    return of({ user, orders: [...orders] }).pipe(delay(800));
  }
}
