import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { UsersStore } from '../../store/users.store';

/** Displays the selected user's name in a styled card, reading directly from the store. */
@Component({
  selector: 'app-selected-user-name',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './selected-user-name.component.html',
  styleUrl: './selected-user-name.component.css',
})
export class SelectedUserNameComponent {
  readonly store = inject(UsersStore);
}
