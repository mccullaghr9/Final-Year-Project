import { AuthService } from './auth.service';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { WebService } from './web.service';

/**
 * The bookings component for the application
 * 
 * This is the code for the my bookings screen on the web app
 * 
 * The dependencies specified for the component are:
 * - AuthService
 * - CommonModule
 * - Components
 * - FormsModule, ReactiveFormsModule
 * - RouterModule
 * - WebService
 */
@Component({
    selector: 'bookings',
    imports: [FormsModule, ReactiveFormsModule, RouterModule, CommonModule],
    providers: [AuthService, WebService],
    templateUrl: './bookings.component.html',
    styleUrl: './bookings.component.css'
})
export class BookingsComponent {
    /** 
     * The list of bookings retrieved from the backend service
     */
    bookings_list: any[] = [];

    /** 
     * The id of the booking being edited
     */
    edit_id: any;

    /** 
     * The list of posts retrieved from the backend service
     */
    posts_list: any[] = [];

    /** 
     * The authentication token used for API requests
     */
    token: any;

    /** 
     * The user_id of the current user
     */
    user_id: any;

    /**
     * Constructor to inject the AuthService and WebService
     * @param authService The AuthService for managing user sessions
     * @param webService The WebService for accessing the endpoints of the Marshal Portal API
     */
    constructor(private authService: AuthService, private webService: WebService) {}

    /**
     * This is called after the component is initialized and fetches the list of bookings 
     * belonging to a user
     */
    ngOnInit() {
        this.token = sessionStorage.getItem('token');
        this.user_id = this.authService.getUserId();
        this.fetchBookings();
        this.fetchPosts();
    }

    /**
     * Exits edit mode
     */
    cancelEdit() {
        const booking = this.bookings_list.find(b => b._id === this.edit_id);
        if (booking && booking.original_post_id) {
            booking.post_id = booking.original_post_id;
        }
        this.edit_id = null;
    }

    /**
     * Checks in a booking by its ID by invoking the WebService
     * @param booking_id The ID of the booking to check-in
     */
    checkIn(booking: any) {
        if (!booking._id || !this.token) return;
        this.webService.checkInBooking(booking._id, this.token).subscribe({
            next: (response) => {
                booking.status = 'checked-in';
            },
            error: (err) => {
                console.error('Error during check-in', err);
                alert('Failed to check in. Please try again.');
            }
        });
    }

    /**
     * Deletes a booking by its ID by invoking the WebService
     * @param booking_id The ID of the booking to delete
     */
    deleteBooking(booking_id: string) {
        if (!this.token) return;
        if (!confirm('Are you sure you want to delete this session?')) return;
        this.webService.deleteBooking(booking_id, this.token).subscribe({
            next: () => this.ngOnInit(),
            error: (err) => alert(err.error?.error || 'Error deleting session')
        });
    }

    /**
     * Edits booking by invoking the webService
     * @param booking_id The booking_id of the booking to be edited
     */
    editBooking(booking_id: string) {
        const booking = this.bookings_list.find(b => b._id === booking_id);
        if (!booking || !this.token) return;
        this.webService.editBooking(booking._id, booking.post_id, this.token).subscribe({
            next: () => {
                alert("Booking updated successfully.");
                this.edit_id = null;
                this.fetchBookings();
            },
            error: (err) => {
                console.error("Error updating booking", err);
                alert("Failed to update booking.");
            }
        });
    }

    /**
     * Enters edit mode
     * @param booking The details of the booking to be edited
     */
    enterEditMode(booking: any) {
        booking.original_post_id = booking.post_id;
        this.edit_id = booking._id;
    }

    /**
     * Fetches the list of bookings by invoking the WebService
     */
    fetchBookings() {
        this.webService.getBookingsByUser(this.user_id, this.token).subscribe({
            next: (response) => {
                this.bookings_list = response.bookings;

                for (let booking of this.bookings_list) {
                    this.fetchSession(booking);
                    this.fetchPost(booking);
                }
            },
            error: (err) => {
                console.error("Error fetching sessions", err);
            }
        });
    }

    /**
     * Fetches the post details for the booking by invoking the WebService
     * @param booking The booking that post details are being fetched for
     */
    fetchPost(booking: any) {
        this.webService.getPost(booking.post_id, this.token).subscribe({
            next: (post) => {
                booking.post_name = post.name;
            },
            error: (err) => {
                console.error('Error fetching post', err);
            }
        });
    }

    /**
     * Fetches all the post details by invoking the WebService
     */
    fetchPosts() {
        this.webService.getPosts(this.token).subscribe({
            next: (post) => {
                this.posts_list = post.posts;
            },
            error: (err) => {
                console.error('Error fetching post', err);
            }
        });
    }

    /**
     * Fetches the session details for the booking by invoking the WebService
     * @param booking The booking that session details are being fetched for
     */
    fetchSession(booking: any) {
        this.webService.getSession(booking.session_id, this.token).subscribe({
            next: (session) => {
                booking.session_date = new Date(session.start_time);
                booking.start_time = new Date(session.start_time);
                booking.end_time = new Date(session.end_time);
                this.sortBookingsByDate();
            },
            error: (err) => {
                console.error('Error fetching session', err);
            }
        });
    }

    /**
     * Sort the list of bookings by session date
     */
    sortBookingsByDate() {
        this.bookings_list.sort((a: any, b: any) => {
            const aDate = a.session_date ? new Date(a.session_date).getTime() : 0;
            const bDate = b.session_date ? new Date(b.session_date).getTime() : 0;
            return aDate - bDate;
        });
    }
}