import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { WebService } from './web.service';

/**
 * The users component for the application
 * 
 * This is the code for the users screen that admins can access on the web app
 * 
 * The dependencies specified for the component are:
 * - CommonModule
 * - Component
 * - WebService
 */
@Component({
    selector: 'users',
    imports: [CommonModule],
    providers: [WebService],
    templateUrl: './users.component.html',
    styleUrl: './users.component.css'
  })
export class UsersComponent {
    /** 
     * The current page number for pagination, originally set to 1
     */
    page: number = 1;

    /** 
     * The authentication token used for API requests
     */
    token: any;

    /** 
     * The total number of users, used for pagination
     */
    total_count: number = 0;

    /** 
     * The list of users retrieved from the backend service
     */
    user_list: any;

    /**
     * Constructor to inject the WebService
     * @param webService  The WebService for accessing the endpoints of the Marshal Portal API
     */
    constructor(public webService: WebService) {}

    /**
     * This is called after the component is initialized, and it sets the session storage value of the page number
     * and fetches the list of users
     */
    ngOnInit() {
        if (sessionStorage['userpage']) {
            this.page = Number(sessionStorage['userpage']);
        }
        this.fetchUsers();
    }

    /**
     * Fetches the list of users for the current page by invoking the WebService
     */
    fetchUsers() {
        this.token = sessionStorage.getItem('token'); 
        this.webService.getUsers(this.token, this.page).subscribe({
            next: (response) => {
                this.total_count = response.total_count || 0;
                this.user_list = Array.isArray(response.users) ? response.users : [];
            },
            error: (err) => {
                console.error("Error fetching users", err);
            }
        });
    }

    /**
     * Navigates to the next page of users and increases the stored page number by 1
     * if page number is less than the value of the last page
     */
    nextPage() {
        const lastPage = this.webService.getLastPageNumber(this.total_count);
        if (this.page < lastPage) {
            this.page++;
            sessionStorage['userpage'] = this.page;
            this.fetchUsers();
        }
    }

    /**
     * Delete user by ID by invoking the webService
     * @param user_id The ID of the user to delete
     */
    onSubmit(user_id: string) {
        const confirmed = confirm('Are you sure you want to delete this user? This cannot be undone.');
        if (!confirmed) return;

        this.token = sessionStorage.getItem('token');
        this.webService.deleteUser(user_id, this.token).subscribe({
            next: () => {
                alert('User deleted successfully.');
                this.fetchUsers();
            },
            error: (err) => {
                console.error('Failed to delete user:', err);
                alert('Failed to delete user.');
            }
        });
    }

    /**
     * Navigates to the previous page of users and decreases the stored page number by 1
     * if page number is greater than 1
     */
    previousPage() {
        if (this.page > 1) {
            this.page--;
            sessionStorage['userpage'] = this.page;
            this.fetchUsers();
        }
    }
}
