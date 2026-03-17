import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { UsersStore } from '../../store/users.store';
import { UserEditorComponent } from '../user-editor/user-editor.component';
import { SelectedUserNameComponent } from '../selected-user-name/selected-user-name.component';

/** Container component displaying loading state, user editor, stat card, and the orders list. */
@Component({
  selector: 'app-user-orders',
  standalone: true,
  imports: [CurrencyPipe, UserEditorComponent, SelectedUserNameComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-orders.component.html',
  styleUrl: './user-orders.component.css',
})
export class UserOrdersComponent {
  readonly store = inject(UsersStore);
}
