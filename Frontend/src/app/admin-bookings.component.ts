import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { WebService } from './web.service';

/**
 * The admin bookings component for the application
 * 
 * This is the code for the admin bookings screen,
 * which shows details of all bookings made in a paginated table,
 * seen on the web app
 * 
 * The dependencies specified for the component are:
 * - CommonModule
 * - Components
 * - RouterModule
 * - WebService
 */
@Component({
    selector: 'admin-bookings',
    imports: [RouterModule, CommonModule],
    providers: [WebService],
    templateUrl: './admin-bookings.component.html',
    styleUrl: './admin-bookings.component.css'
})
export class AdminBookingsComponent {
    /** 
     * The list of bookings retrieved from the backend service
     */
    bookings_list: any[] = [];

    /** 
     * The current page number of the pagination of booking
     */
    page: number = 1;

    /** 
     * The size of the page shown on screen
     */
    page_size: number = 10;

    /** 
     * The list of bookings retrieved from the backend service
     */
    paginated_bookings: any[] = [];

    /** 
     * The authentication token used for API requests
     */
    token: any;

    /** 
     * The total number of pages of bookings
     */
    total_pages: number = 1;

    /**
     * Constructor to inject the WebService
     * @param webService The WebService for accessing the endpoints of the Marshal Portal API
     */
    constructor(private webService: WebService) {}

    /**
     * This is called after the component is initialized and fetches the list of bookings
     */
    ngOnInit() {
        this.token = sessionStorage.getItem('token');
        this.fetchBookings();
    }

    /**
     * Fetches the list of bookings by invoking the WebService
     */
    fetchBookings() {
        this.webService.getBookings(this.token).subscribe({
            next: (response) => {
                this.bookings_list = response.bookings;
                this.total_pages = Math.ceil(this.bookings_list.length / this.page_size);
                this.setPage(1);
            },
            error: (err) => {
                console.error("Error fetching sessions", err);
            }
        });
    }

    /**
     * Gets session and post details for the booking
     * @param booking The booking to get details about
     */
    getDetails(booking: any) {
        this.webService.getSession(booking.session_id, this.token).subscribe({
            next: (session) => {
                booking.session_date = new Date(session.start_time);
                booking.start_time = new Date(session.start_time);
                booking.end_time = new Date(session.end_time);
            },
            error: (err) => {
                console.error("Error fetching session", err);
            }
        });
        this.webService.getPost(booking.post_id, this.token).subscribe({
            next: (post) => {
                booking.post_name = post.name;
            },
            error: (err) => {
                console.error("Error fetching post", err);
            }
        });
    }

    /**
     * Sets the page number to the next page
     */
    nextPage() {
        if (this.page < this.total_pages) this.setPage(this.page + 1);
    }

    /**
     * Sets the page number to the previous page
     */
    prevPage() {
        if (this.page > 1) this.setPage(this.page - 1);
    }

    /**
     * Sets the page number and gets details for bookings on the page
     * @param page The page number to show bookings for
     */
    setPage(page: number) {
        this.page = page;
        const start = (page - 1) * this.page_size;
        const end = start + this.page_size;
        this.paginated_bookings = this.bookings_list.slice(start, end);
        for (let booking of this.paginated_bookings) {
            this.getDetails(booking);
        }
    }
}