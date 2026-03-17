import { Component, ChangeDetectionStrategy, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UsersStore } from '../../store/users.store';
import { ConfirmModalComponent } from '../../shared/confirm-modal/confirm-modal.component';
import { UserChipComponent } from '../../shared/user-chip/user-chip.component';

/**
 * Manages user CRUD interactions: selection, add, edit, delete.
 * Owns the editor accordion, confirmation modal, and user chip list.
 */
@Component({
  selector: 'app-user-editor',
  standalone: true,
  imports: [FormsModule, ConfirmModalComponent, UserChipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-editor.component.html',
  styleUrl: './user-editor.component.css',
})
export class UserEditorComponent {
  readonly store = inject(UsersStore);
  readonly editMode = signal<'add' | 'edit' | null>(null);
  readonly editName = signal('');
  readonly confirmVisible = signal(false);
  readonly confirmMessage = signal('');
  /** Memoized flag indicating whether the editor accordion is open. */
  readonly isEditing = computed(() => this.editMode() !== null);

  @ViewChild('editInput') private editInputRef?: ElementRef<HTMLInputElement>;

  private pendingAction: (() => void) | null = null;
  private originalName = '';
  private prevSelectedUserId: number | null = null;

  /** Selects a user and tracks the previous selection for potential restore on delete. */
  selectUser(userId: number): void {
    if (this.isEditing()) return;
    this.prevSelectedUserId = this.store.selectedUserId();
    this.resetEditor();
    this.store.setSelectedUserId(userId);
  }

  /** Opens the editor in add mode, preserving the current selection for restore on cancel. */
  openAdd(): void {
    if (this.isEditing()) return;
    this.prevSelectedUserId = this.store.selectedUserId();
    this.store.setSelectedUserId(null);
    this.editMode.set('add');
    this.editName.set('');
    this.originalName = '';
    this.focusInput();
  }

  /** Opens the editor in edit mode, pre-filling the input with the selected user's name. */
  openEdit(): void {
    if (this.isEditing()) return;
    const user = this.store.selectedUser();
    if (!user) return;
    this.editMode.set('edit');
    this.editName.set(user.name);
    this.originalName = user.name;
    this.focusInput();
  }

  /** Prompts for confirmation, then deletes the selected user and restores the previous selection. */
  deleteUser(): void {
    if (this.isEditing()) return;
    const id = this.store.selectedUserId();
    if (id === null) return;

    const restoreId = this.prevSelectedUserId !== id ? this.prevSelectedUserId : null;
    this.confirmAndExecute('Are you sure you would like to delete this user?', () => {
      this.store.deleteUser(id);
      this.store.setSelectedUserId(restoreId);
      this.prevSelectedUserId = null;
      this.resetEditor();
    });
  }

  /** Validates input, skips if unchanged in edit mode, then confirms and persists the add/update. */
  save(): void {
    const name = this.editName().trim().slice(0, 50);
    if (!name) return;

    if (this.editMode() !== 'add' && name === this.originalName) {
      this.resetEditor();
      return;
    }

    this.confirmAndExecute('Are you sure you would like to save this user?', () => {
      if (this.editMode() === 'add') {
        const newId = this.store.addUser(name);
        this.store.setSelectedUserId(newId);
      } else {
        const id = this.store.selectedUserId();
        if (id !== null) this.store.updateUser(id, { name });
      }
      this.resetEditor();
    });
  }

  /** Closes the editor immediately if unchanged, or prompts for discard confirmation. */
  cancel(): void {
    const name = this.editName().trim();
    const hasChanged = this.editMode() === 'add' ? name.length > 0 : name !== this.originalName;

    if (hasChanged) {
      this.confirmAndExecute('Are you sure you would like to discard changes?', () => this.restoreAndClose());
    } else {
      this.restoreAndClose();
    }
  }

  /** Executes the deferred action after the user confirms in the modal. */
  onConfirm(): void {
    this.confirmVisible.set(false);
    this.pendingAction?.();
    this.pendingAction = null;
  }

  /** Dismisses the modal without executing any action. */
  onCancel(): void {
    this.confirmVisible.set(false);
    this.pendingAction = null;
  }

  /** Defers an action behind a confirmation modal with the given message. */
  private confirmAndExecute(message: string, action: () => void): void {
    this.pendingAction = action;
    this.confirmMessage.set(message);
    this.confirmVisible.set(true);
  }

  /** Restores the previous user selection (if cancelling add mode) and closes the editor. */
  private restoreAndClose(): void {
    if (this.editMode() === 'add' && this.prevSelectedUserId !== null) {
      this.store.setSelectedUserId(this.prevSelectedUserId);
    }
    this.prevSelectedUserId = null;
    this.resetEditor();
  }

  /** Clears all editor state: mode, input text, and original name reference. */
  private resetEditor(): void {
    this.editMode.set(null);
    this.editName.set('');
    this.originalName = '';
  }

  /** Focuses the name input field after Angular completes the current render cycle. */
  private focusInput(): void {
    setTimeout(() => this.editInputRef?.nativeElement.focus());
  }
}
