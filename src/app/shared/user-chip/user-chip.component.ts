import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';

/** Reusable pill-shaped chip with optional edit/delete action icons for the active state. */
@Component({
  selector: 'app-user-chip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-chip.component.html',
  styleUrl: './user-chip.component.css',
})
export class UserChipComponent {
  label = input.required<string>();
  active = input(false);
  disabled = input(false);
  showActions = input(false);
  selected = output<void>();
  edited = output<void>();
  deleted = output<void>();
}
