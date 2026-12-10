import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserModel, UserRole } from '../../../models/user.model';

type RoleFilter = 'all' | UserRole;

const INITIAL_USERS: UserModel[] = [
  {
    id: 1,
    fullName: 'Samit Koyom',
    email: 'admin@email.com',
    role: 'Admin',
    department: 'Operations',
    active: true,
  },
  {
    id: 2,
    fullName: 'Nattapong Srisuk',
    email: 'nattapong@ministock.local',
    role: 'Manager',
    department: 'Warehouse',
    active: true,
  },
  {
    id: 3,
    fullName: 'Pimchanok Wattana',
    email: 'pimchanok@ministock.local',
    role: 'Staff',
    department: 'Receiving',
    active: true,
  },
  {
    id: 4,
    fullName: 'Kittisak Chaiyo',
    email: 'kittisak@ministock.local',
    role: 'Staff',
    department: 'Dispatch',
    active: false,
  },
];

@Component({
  selector: 'app-users',
  imports: [RouterLink, FormsModule],
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
})
export class UsersComponent {
  protected readonly users = signal<UserModel[]>(INITIAL_USERS);
  protected readonly searchTerm = signal('');
  protected readonly roleFilter = signal<RoleFilter>('all');
  protected readonly showAddForm = signal(false);

  protected readonly newFullName = signal('');
  protected readonly newEmail = signal('');
  protected readonly newRole = signal<UserRole>('Staff');
  protected readonly newDepartment = signal('Warehouse');
  protected readonly formError = signal('');

  protected readonly roleOptions: readonly RoleFilter[] = ['all', 'Admin', 'Manager', 'Staff'];

  protected readonly filteredUsers = computed<UserModel[]>(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const role = this.roleFilter();

    return this.users().filter((user) => {
      const matchesQuery =
        query.length === 0 ||
        user.fullName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.department.toLowerCase().includes(query);

      const matchesRole = role === 'all' || user.role === role;

      return matchesQuery && matchesRole;
    });
  });

  protected readonly totalUsers = computed(() => this.users().length);
  protected readonly activeUsers = computed(() => this.users().filter((u) => u.active).length);
  protected readonly adminCount = computed(
    () => this.users().filter((u) => u.role === 'Admin').length,
  );

  protected setRoleFilter(role: RoleFilter): void {
    this.roleFilter.set(role);
  }

  protected toggleAddForm(): void {
    this.showAddForm.update((open) => !open);
    this.formError.set('');
  }

  protected addUser(): void {
    const fullName = this.newFullName().trim();
    const email = this.newEmail().trim();

    if (!fullName || !email || !email.includes('@')) {
      this.formError.set('Please provide a valid full name and email address.');
      return;
    }

    const maxId = this.users().reduce((max, u) => Math.max(max, u.id), 0);
    const created: UserModel = {
      id: maxId + 1,
      fullName,
      email,
      role: this.newRole(),
      department: this.newDepartment().trim() || 'General',
      active: true,
    };

    this.users.update((list) => [...list, created]);
    this.newFullName.set('');
    this.newEmail.set('');
    this.newRole.set('Staff');
    this.newDepartment.set('Warehouse');
    this.formError.set('');
    this.showAddForm.set(false);
  }

  protected toggleStatus(id: number): void {
    this.users.update((list) =>
      list.map((user) => (user.id === id ? { ...user, active: !user.active } : user)),
    );
  }

  protected removeUser(id: number): void {
    this.users.update((list) => list.filter((user) => user.id !== id));
  }
}
