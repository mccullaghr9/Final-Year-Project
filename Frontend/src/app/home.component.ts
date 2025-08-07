import { AuthService } from './auth.service';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { WebService } from './web.service';

/**
 * The home component for the application
 * 
 * This is the code for the home screen seen on the web app
 * 
 * The dependencies specified for the component are:
 * - AuthService
 * - CommonModule
 * - Components
 * - RouterModule
 * - WebService
 */
@Component({
    selector: 'home',
    imports: [RouterModule, CommonModule],
    providers: [AuthService, WebService],
    templateUrl: './home.component.html',
    styleUrl: './home.component.css'
})
export class HomeComponent {
    /**
     * Constructor to inject the AuthService
     * @param authService The AuthService for managing user sessions
     */
    constructor(private authService: AuthService) {}

    /**
     * Getter to determine if the user is logged in invoking the AuthService
     * @returns Boolean value of True if the user is logged in, false otherwise
     */
    get isLoggedIn(): boolean {
        return this.authService.isLoggedIn();
    }

    /**
     * Logs out the current user by invoking the AuthService
     */
    logout() {
        this.authService.logout();
    }
}