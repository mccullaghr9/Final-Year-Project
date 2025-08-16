import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { WebService } from './web.service';

/**
 * The admin sessions component for the application
 * 
 * This is the code for the admin sessions screen,
 * which shows details of all session in a table,
 * seen on the web app
 * 
 * The dependencies specified for the component are:
 * - CommonModule
 * - Components
 * - FormsModule, ReactiveFormsModule
 * - RouterModule
 * - WebService
 */
@Component({
    selector: 'admin-sessions',
    imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
    providers: [WebService],
    templateUrl: './admin-sessions.component.html',
    styleUrl: './admin-sessions.component.css'
})
export class AdminSessionsComponent {
    /** 
     * The session_id for editing
     */
    edit_id: any;

    /** 
     * The model for a new session
     */
    edit_session: any = {
        start_time: '',
        end_time: ''
    };

    /** 
     * The model for a new session
     */
    new_session: any = {
        type: '',
        date: '',
        start_time: '',
        end_time: ''
    };

    /** 
     * The list of sessions retrieved from the backend service
     */
    session_list: any;

    /** 
     * The authentication token used for API requests
     */
    token: any;

    /**
     * Constructor to inject the WebService
     * @param webService The WebService for accessing the endpoints of the Marshal Portal API
     */
    constructor(private webService: WebService) {}

    /**
     * This is called after the component is initialized and fetches the list of sessions
     */
    ngOnInit() {
        this.fetchSessions();
    }

    /**
     * Adds a new session by invoking the WebService
     */
    addSession() {
        if (!this.token) return;
        const sessionPayload = {
            type: this.new_session.type,
            date: this.new_session.date,
            start_time: this.new_session.start_time.replace(':', ''),
            end_time: this.new_session.end_time.replace(':', '')
        };
        this.webService.addSession(sessionPayload, this.token).subscribe({
            next: () => {
                this.fetchSessions();
                this.new_session = { type: '', date: '', start_time: '', end_time: '' };
            },
            error: (err) => alert(err.error?.error || 'Error adding session')
        });
    }

    /**
     * Exits edit mode
     */
    cancelEdit() {
        this.edit_id = null;
    }

    /**
     * Deletes a session by its ID by invoking the WebService
     * @param session_id The ID of the session to delete
     */
    deleteSession(session_id: string) {
        if (!this.token) return;
        if (!confirm('Are you sure you want to delete this session?')) return;
        this.webService.deleteSession(session_id, this.token).subscribe({
            next: () => this.fetchSessions(),
            error: (err) => alert(err.error?.error || 'Error deleting session')
        });
    }

    /**
     * Edits a session by its ID
     * @param session_id The ID of the session to edit
     */
    editSession(session_id: string) {
        const start = this.edit_session.start_time ? this.edit_session.start_time.replace(':', '') : '';
        const end = this.edit_session.end_time ? this.edit_session.end_time.replace(':', '') : '';
        this.webService.editSession(session_id, start, end, this.token).subscribe({
            next: () => {
                this.fetchSessions();
                this.edit_id = null;
            },
            error: (err) => alert(err.error?.error || 'Error updating session!')
        });
    }

    /**
     * Enters edit mode
     * @param session The details of the session to be edited
     */
    enterEditMode(session: any) {
        this.edit_id = session._id;
        this.edit_session = {
            start_time: new Date(session.start_time).toTimeString().slice(0, 5),
            end_time: new Date(session.end_time).toTimeString().slice(0, 5)
        };
    }

    /**
     * Fetches the list of sessions by invoking the WebService
     */
    fetchSessions() {
        this.token = sessionStorage.getItem('token'); 
        this.webService.getSessions(this.token).subscribe({
            next: (response) => {
                this.session_list = Array.isArray(response.sessions) ? response.sessions : [];
                this.sortByDate();
            },
            error: (err) => {
                console.error("Error fetching sessions", err);
            }
        });
    }

    /**
     * Sort the list of sessions by date
     */
    sortByDate() {
        this.session_list.sort((a: any, b: any) => {
            const aDate = a.start_time ? new Date(a.start_time).getTime() : 0;
            const bDate = b.start_time ? new Date(b.start_time).getTime() : 0;
            return aDate - bDate;
        });
    }
}