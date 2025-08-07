import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';

/**
 * The Web Service provides accesss to the endpoints of
 * the Marshal Portal API
 */
@Injectable()  
export class WebService {
    /**
     * The base URL for the API to be used in methods in the Web Service
     */
    private baseUrl = 'http://localhost:4999/marshalportal';

    /**
     * The default page size for use in the Web Service methods
     */
    pageSize: number = 8;

    /**
    * Constructor for  an instance of the WebService.
    * 
    * Initializes the HTTP client for making API calls to the Marshal Portal API.
    * 
    * @param http The HttpClient instance used for HTTP communication with the backend API.
    */
    constructor(private http:HttpClient) { }

    /**
     * Add a new session in the Marshal Portal API
     * @param booking The booking details to add
     * @param token The authentication token
     * @returns An Observable for the response of the add session request
     */
    addBooking(booking: any, token: any) {
        let addData = new FormData();

        addData.append("session_id", booking.session_id);
        addData.append("post_id", booking.post_id);

        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.post<any>(
            this.baseUrl + '/bookings', addData, { headers }
        );
    }

    /**
     * Add a new session in the Marshal Portal API
     * @param session The session details to add
     * @param token The authentication token
     * @returns An Observable for the response of the add session request
     */
    addSession(session: any, token: any) {
        let addData = new FormData();

        addData.append("type", session.type);
        addData.append("date", session.date);
        addData.append("start_time", session.start_time);
        addData.append("end_time", session.end_time);

        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.post<any>(
            this.baseUrl + '/sessions', addData, { headers }
        );
    }

    /**
     * Check-in an existing booking in the API
     * @param booking_id The ID of the booking to check-in
     * @param token The JWT token for authentication
     * @returns An Observable for the response of the edit request
     */
    checkInBooking(booking_id: any,  token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.put<any>(
            this.baseUrl + '/bookings/' + booking_id + '/checkin', {}, { headers }
        );
    }

    /**
     * Delete a booking by its ID in the API
     * @param booking_id The ID of the booking
     * @param token The authentication token
     */
    deleteBooking(booking_id: string, token: string) {
        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.delete<any>(
            this.baseUrl + '/bookings/' + booking_id, { headers }
        );
    }

    /**
     * Delete a session by its ID in the API
     * @param session_id The ID of the session
     * @param token The authentication token
     */
    deleteSession(session_id: string, token: string) {
        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.delete<any>(
            this.baseUrl + '/sessions/' + session_id, { headers }
        );
    }

    /**
     * Delete an existing user in the API
     * @param user_id The ID of the user to delete
     * @param token The JWT token for authentication
     * @returns An Observable for the response of the delete request
     */
    deleteUser(user_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.delete<any>(
            this.baseUrl + '/users/' + user_id, { headers }
        );
    }

    /**
     * Edit an existing booking in the API
     * @param booking_id The ID of the booking to edit
     * @param post_id The updated post_id of the booking
     * @param token The JWT token for authentication
     * @returns An Observable for the response of the edit request
     */
    editBooking(booking_id: any, post_id: any, token: any) {
        let editData = new FormData();

        editData.append("post_id", post_id);

        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.put<any>(
            this.baseUrl + '/bookings/' + booking_id, editData, { headers }
        );
    }

    /**
     * Edit an existing session in the API
     * @param session_id The ID of the session to edit
     * @param start_time The updated start time of the session
     * @param end_time The updated start time of the session
     * @param token The JWT token for authentication
     * @returns An Observable for the response of the edit request
     */
    editSession(session_id: any, start_time: any, end_time: any, token: any) {
        let editData = new FormData();

        if (start_time) editData.append("start_time", start_time);
        if (end_time) editData.append("end_time", end_time);

        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.put<any>(
            this.baseUrl + '/sessions/' + session_id, editData, { headers }
        );
    }

    /**
     * Edit an existing user in the API
     * @param user_id The ID of the user to edit
     * @param user The updated details of the user
     * @param token The JWT token for authentication
     * @returns An Observable for the response of the edit request
     */
    editUser(user_id: any, user: any, token: any) {
        let editData = new FormData();

        // Append allowed fields only if they exist and are not empty
        const allowedFields = ['forename', 'surname', 'email', 'mobile', 'password'];

        for (let field of allowedFields) {
            if (user[field] && user[field].trim() !== '') {
                editData.append(field, user[field]);
            }
        }

        // Handle nested emergency contact fields
        if (user.emergency_contact) {
            if (user.emergency_contact.emergency_forename && user.emergency_contact.emergency_forename.trim() !== '') {
                editData.append('emergency_forename', user.emergency_contact.emergency_forename);
            }
            if (user.emergency_contact.emergency_surname && user.emergency_contact.emergency_surname.trim() !== '') {
                editData.append('emergency_surname', user.emergency_contact.emergency_surname);
            }
            if (user.emergency_contact.emergency_mobile && user.emergency_contact.emergency_mobile.trim() !== '') {
                editData.append('emergency_mobile', user.emergency_contact.emergency_mobile);
            }
        }

        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.put<any>(
            this.baseUrl + '/users/' + user_id, editData, { headers }
        );
    }

    /**
     * Retrieve details of a booking
     * @param token The JWT token for authentication
     * @param booking_id The booking_id to fetch details for
     * @returns An Observable for the session
     */
    getBooking(booking_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/bookings/' + booking_id, { headers }
        );
    }

    /**
     * Retrieve details of coverage for a session
     * @param token The JWT token for authentication
     * @param session_id The session_id to fetch coverage for
     * @returns An Observable for the posts
     */
    getBookingCoverage(session_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/coverage/'+ session_id, { headers }
        );
    }

    /**
     * Retrieve details of all bookings
     * @param token The JWT token for authentication
     * @returns An Observable for the session
     */
    getBookings(token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/bookings', { headers }
        );
    }

    /**
     * Retrieve details of a bookings for a specified user
     * @param token The JWT token for authentication
     * @param user_id The user_id to fetch bookings for
     * @returns An Observable for the session
     */
    getBookingsByUser(user_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/bookings/user/' + user_id, { headers }
        );
    }

    /**
     * Retrieve details of checked in coverage for a session
     * @param token The JWT token for authentication
     * @param session_id The session_id to fetch coverage for
     * @returns An Observable for the posts
     */
    getCheckedInCoverage(session_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/coverage/checkedin'+ session_id, { headers }
        );
    }

    /**
     * Calculate the last page number for pagination
     * @param totalCount The total number of items
     * @returns The last page number
     */
    getLastPageNumber(totalCount: number): number {
        return Math.ceil(totalCount / this.pageSize);
    }

    /**
     * Retrieve details of a post
     * @param token The JWT token for authentication
     * @param post_id The post_id to fetch
     * @returns An Observable for the post
     */
    getPost(post_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/posts/'+ post_id, { headers }
        );
    }

    /**
     * Retrieve context of a post
     * @param token The JWT token for authentication
     * @param post_id The post_id to fetch
     * @returns An Observable for the post context
     */
    getPostContext(post_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/posts/'+ post_id + '/context', { headers }
        );
    }

    /**
     * Retrieve details of all posts
     * @param token The JWT token for authentication
     * @returns An Observable for the posts
     */
    getPosts(token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/posts', { headers }
        );
    }

    /**
     * Retrieve details of posts in a sector
     * @param token The JWT token for authentication
     * @param sector_id The sector_id to fetch
     * @returns An Observable for the posts
     */
    getPostsBySector(sector_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/sectors/'+ sector_id + '/posts', { headers }
        );
    }

    /**
     * Retrieve details a sector
     * @param token The JWT token for authentication
     * @param sector_id The sector_id to fetch
     * @returns An Observable for the sector
     */
    getSector(sector_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/sectors/' + sector_id, { headers }
        );
    }

    /**
     * Retrieve details the sector of a post
     * @param token The JWT token for authentication
     * @param post_id The post_id to fetch
     * @returns An Observable for the sector
     */
    getSectorByPost(post_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/posts/'+ post_id +'/sector', { headers }
        );
    }

    /**
     * Retrieve details all the sectors
     * @param token The JWT token for authentication
     * @returns An Observable for the sectors
     */
    getSectors(token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/sectors', { headers }
        );
    }

    /**
     * Retrieve details of a session
     * @param token The JWT token for authentication
     * @param session_id The session_id to fetch
     * @returns An Observable for the session
     */
    getSession(session_id: any, token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/sessions/' + session_id, { headers }
        );
    }

    /**
     * Retrieve a list of sessions
     * @param token The JWT token for authentication
     * @returns An Observable for the list of sessions
     */
    getSessions(token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/sessions', { headers }
        );
    }

    /**
     * Gets the details of the currently logged-in user
     * @returns An Observable of the user's profile data
     */
    getUser(user_id: string, token : any) {
        const headers = new HttpHeaders({
            'x-access-token': token || ''
        });

        return this.http.get<any>(this.baseUrl + '/users/' + user_id, { headers });
    }

    /**
     * Retrieve a list of users
     * @param token The JWT token for authentication
     * @param page The page number to fetch
     * @returns An Observable for the list of users
     */
    getUsers(token: any, page: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        return this.http.get<any>(
            this.baseUrl + '/users?pn=' + page + '&ps=' + this.pageSize, { headers }
        );
    }

    /**
     * Logs in a user to the Board Game Directory API
     * @param credentials The credentials entered
     * @returns AN Observable for the response of the login
     */
    login(credentials: any): Observable<any> {
        const encodedCredentials = btoa(credentials.email + ':' + credentials.password);
        const headers = new HttpHeaders({
            'Authorization': 'Basic ' + encodedCredentials
        });
        return this.http.get<any>(
            this.baseUrl + '/login', { headers } 
        );
    }

    /**
     * Logs out the current user
     * @param token The JWT token for the user
     * @returns An Observable for the response of the logout
     */
    logout(token: any) {
        const headers = new HttpHeaders({
            'x-access-token': token
        });

        sessionStorage['userpage'] = 1;

        return this.http.get<any>(
            this.baseUrl + '/logout', { headers } 
        );
    }

    /**
     * Register a new user in the Marshal Portal API
     * @param user The user details to register
     * @returns An Observable for the response of the registration
     */
    register(user: any): Observable<any> {
        let registerData = new FormData();

        // Required fields for all users
        registerData.append("forename", user.forename);
        registerData.append("surname", user.surname);
        registerData.append("email", user.email);
        registerData.append("password", user.password);
        registerData.append("admin", user.admin ? "true" : "false");

        // Non-admin required fields
        if (!user.admin) {
            registerData.append("date_of_birth", user.date_of_birth);
            registerData.append("mobile", user.mobile);
            registerData.append("emergency_forename", user.emergency_forename);
            registerData.append("emergency_surname", user.emergency_surname);
            registerData.append("emergency_mobile", user.emergency_mobile);

            // Under-18 required fields
            if (user.parent_forename && user.parent_surname) {
                registerData.append("parent_forename", user.parent_forename || "");
                registerData.append("parent_surname", user.parent_surname || "");
            }
        }

        return this.http.post<any>(this.baseUrl + '/register', registerData);
    }
}