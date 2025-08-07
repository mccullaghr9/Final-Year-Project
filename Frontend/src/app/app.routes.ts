import { AdminBookingsComponent } from './admin-bookings.component';
import { AdminSessionsComponent } from './admin-sessions.component';
import { BookingsComponent } from './bookings.component';
import { HomeComponent } from './home.component';
import { LoginComponent } from './login.component';
import { ProfileComponent } from './profile.component';
import { RegisterComponent } from './register.component';
import { Routes } from '@angular/router';
import { UsersComponent } from './users.component';

export const routes: Routes = [
    {
        path: '',
        component: HomeComponent
    },
    {
        path: 'admin/bookings',
        component: AdminBookingsComponent
    },
    {
        path: 'admin/sessions',
        component: AdminSessionsComponent
    },
    {
        path: 'bookings',
        component: BookingsComponent
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'profile',
        component: ProfileComponent
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    {
        path: 'users',
        component: UsersComponent
    }
];
