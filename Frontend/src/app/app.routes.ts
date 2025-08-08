import { AdminBookingsComponent } from './admin-bookings.component';
import { AdminSessionsComponent } from './admin-sessions.component';
import { BookingsComponent } from './bookings.component';
import { HomeComponent } from './home.component';
import { LoginComponent } from './login.component';
import { PostContextComponent } from './post-context.component';
import { ProfileComponent } from './profile.component';
import { RegisterComponent } from './register.component';
import { Routes } from '@angular/router';
import { SessionsComponent } from './sessions.component';
import { UsersComponent } from './users.component';
import { CoverageComponent } from './coverage.component';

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
        path: 'coverage',
        component: CoverageComponent
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'posts/:id',
        component: PostContextComponent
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
        path: 'sessions',
        component: SessionsComponent
    },
    {
        path: 'users',
        component: UsersComponent
    }
];
