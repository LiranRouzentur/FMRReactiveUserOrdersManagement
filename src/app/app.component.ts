import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { UserOrdersComponent } from './components/user-orders/user-orders.component';
import { UsersStore } from './store/users.store';

/** Root shell component. Toggles layout between centered (no selection) and top-aligned. */
@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  imports: [UserOrdersComponent],
})
export class AppComponent {
  readonly store = inject(UsersStore);
}
