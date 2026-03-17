import { User } from '../models/user.model';
import { Order } from '../models/order.model';

export const MOCK_USERS: readonly User[] = [
  { id: 1, name: 'Alice' },
  { id: 2, name: 'Bob' },
  { id: 3, name: 'Charlie' },
  { id: 4, name: 'Diana' },
  { id: 5, name: 'Ethan' },
];

export const MOCK_ORDERS: readonly Order[] = [
  { id: 101, userId: 1, total: 250 },
  { id: 102, userId: 1, total: 130 },
  { id: 103, userId: 2, total: 400 },
  { id: 104, userId: 3, total: 75 },
  { id: 105, userId: 3, total: 320 },
  { id: 106, userId: 4, total: 89 },
  { id: 107, userId: 4, total: 540 },
  { id: 108, userId: 4, total: 215 },
  { id: 109, userId: 4, total: 62 },
  { id: 110, userId: 4, total: 178 },
  { id: 111, userId: 4, total: 330 },
  { id: 112, userId: 4, total: 95 },
  { id: 113, userId: 5, total: 410 },
  { id: 114, userId: 5, total: 155 },
  { id: 115, userId: 5, total: 720 },
];
