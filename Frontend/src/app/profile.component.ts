import { AuthService } from './auth.service';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { WebService } from './web.service';

/**
 * The profile component for the application
 * 
 * This is the code for the profile screen seen on the web app
 * 
 * The dependencies specified for the component are: 
 * - CommonModule
 * - Component
 * - FormBuilder, ReactiveFormsModule, Validators
 * - Router, RouterModule
 * - WebService
 */
@Component({
  selector: 'profile',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  providers: [AuthService, WebService],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent {
    /**
     * Holds the original user's profile information
     */
    original_user: any = null;

    /**
     * Holds the string for the new password
     */
    password: string = '';

    /**
     * Holds the current token
     */
    token: string = '';

    /**
     * Holds the current user's profile information
     */
    user: any = null;

    /**
     * Holds the current user_id
     */
    user_id: string = '';  

    /**
     * Constructor to inject required services
     * @param authService The AuthService for managing user sessions
     * @param webService  The WebService for accessing the endpoints of the Marshal Portal API
     */
    constructor(public authService: AuthService, public router: Router, public webService: WebService) {}

    /**
     * This is called after the component is initialized, and it fetches the 
     * user's profile from the backend
     */
    ngOnInit() {
        if (!this.authService.isLoggedIn()) {
            this.router.navigate(['/login']);
            return;
        }
        this.user_id = this.authService.getUserId() || '';
        this.token = sessionStorage.getItem('token') || '';
        if (this.user_id && this.token) {
            this.webService.getUser(this.user_id, this.token).subscribe({
                next: (data) => {
                    this.user = data;
                    this.original_user = JSON.parse(JSON.stringify(data));
                },
                error: (err) => console.error('Failed to fetch user profile:', err)
            });
        }
    }

    /**
     * Determines if the currently logged-in user is an admin
     * @returns True if admin, false otherwise
     */
    get isAdmin(): boolean {
        return this.user?.admin || false;
    }

    /**
     * Checks if the user is under 18 by cutoff date
     * @param dob Date of birth in string format YYYY-MM-DD
     * @returns True if user is under 18 years old
     */
    isUserUnder18(dob: string) {
        if (!dob) return false;
        const birthDate = new Date(dob);
        const cutoffDate = new Date('2025-08-17');
        const ageAtCutoff =
            cutoffDate.getFullYear() - birthDate.getFullYear() -
            (cutoffDate.getMonth() < birthDate.getMonth() ||
            (cutoffDate.getMonth() === birthDate.getMonth() && cutoffDate.getDate() < birthDate.getDate())? 1 : 0);
        return ageAtCutoff < 18;
    }

    /**
     * Determines if the user has updated any details
     * @returns True if changes made, false otherwise
     */
    hasChanges() {
        const userClone = { ...this.user };
        const originalClone = { ...this.original_user };
        delete userClone.password;
        delete originalClone.password;
        return JSON.stringify(userClone) !== JSON.stringify(originalClone) || !!this.password;
    }

    /**
     * Saves updated profile by invoking the WebService
    */
    onSubmit() {
        if (!this.user) return;
        if (!this.user.forename?.trim() || !this.user.surname?.trim() || !this.user.email?.trim()) {
            alert('Please fill in all required fields.');
            return;
        }
        if (this.user.emergency_contact) {
            if (!this.user.mobile?.trim()) {
                alert('Please fill in your mobile number.');
                return;
            }
            const ec = this.user.emergency_contact;
            if (!ec.emergency_forename?.trim() || !ec.emergency_surname?.trim() || !ec.emergency_mobile?.trim()) {
                alert('Please fill in all required emergency contact fields.');
                return;
            }
        }
        const updated_user = { ...this.user };
        if (this.password.trim()) {
            updated_user.password = this.password.trim();
        } 
        else {
            delete updated_user.password;
        }
        this.webService.editUser(this.user_id, updated_user, this.token).subscribe({
            next: () => {
                alert('Profile updated successfully!');
                this.password = '';
                this.ngOnInit();
            },
            error: (err) => {
                console.error('Failed to update profile:', err);
                alert('Failed to update profile.');
            }
        });
    }
}