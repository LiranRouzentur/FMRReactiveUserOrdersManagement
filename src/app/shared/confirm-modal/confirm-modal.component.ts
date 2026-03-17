import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';

/** Reusable confirmation dialog with a message and Confirm/Cancel actions. */
@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.css',
})
export class ConfirmModalComponent {
  visible = input(false);
  message = input('Are you sure?');
  confirmed = output<void>();
  cancelled = output<void>();
}
