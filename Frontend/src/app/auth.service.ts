import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { Router } from '@angular/router';
import { WebService } from './web.service';

/**
 * The Authentication Service provides methods to check login status, log out users, determine administrative 
 * privileges, and verify ownership of resources
 */
@Injectable({
    providedIn: 'root'
})
export class AuthService {
    constructor(private router: Router, private webService: WebService) {}

    /**
     * Checks if a user is logged in
     */
    isLoggedIn(): boolean {
        return sessionStorage.getItem('token') !== null;
    }

    /**
     * Logs out the user and clears session
     */
    logout() {
        const token = sessionStorage.getItem('token');
        if (token) {
            this.webService.logout(token).subscribe({
                next: () => {
                    sessionStorage.removeItem('token');
                    sessionStorage['page'] = 1;
                    sessionStorage['userpage'] = 1;
                    this.router.navigate(['/']);
                },
                error: (err: any) => {
                    console.error("Error during logout:", err);
                    sessionStorage.removeItem('token');
                    this.router.navigate(['/']);
                }
            });
        } else {
            this.router.navigate(['/']);
        }
    }

    /**
     * Checks if the current user is an admin
     */
    isAdmin(): boolean {
        const token = sessionStorage.getItem('token');
        if (!token) return false;
        try {
            const decoded: any = jwtDecode(token);
            return !!decoded.admin;
        } catch (err) {
            console.error("Invalid token:", err);
            return false;
        }
    }

    /**
     * Gets the current user ID from the token
     */
    getUserId(): string | null {
        const token = sessionStorage.getItem('token');
        if (!token) return null;
        try {
            const decoded: any = jwtDecode(token);
            return decoded.user_id || null;
        } catch (err) {
            console.error("Invalid token:", err);
            return null;
        }
    }

    /**
     * Checks whether the current user matches the given user ID
     * @param userId - The user_id to compare to the logged-in user
     */
    isCurrentUser(userId: string): boolean {
        const currentUserId = this.getUserId();
        return currentUserId === userId;
    }

    /**
     * Checks whether the current user is owner of the booking
     * Use this in combination with backend verification
     */
    isBookingOwner(bookingUserId: string): boolean {
        return this.isCurrentUser(bookingUserId);
    }
}