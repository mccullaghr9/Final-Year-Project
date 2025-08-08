import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WebService } from './web.service';
/**
 * The coverage component for the application
 * 
 * This is the code for the coverage screen that admins can access on the web app
 * 
 * The dependencies specified for the component are:
 * - CommonModule
 * - Component
 * - FormsModule
 * - WebService
 */
@Component({
    selector: 'coverage',
    imports: [CommonModule, FormsModule],
    providers: [WebService],
    templateUrl: './coverage.component.html',
    styleUrl: './coverage.component.css'
  })
export class CoverageComponent {
    /** 
     * The coverage report retrieved from the backend service
     */
    coverage_report: any = {};

    /** 
     * The coverage type selected defaulting to booking
     */
    coverage_type:  'booking'| 'checkedin' = 'booking';

    /** 
     * The index of the session shown on screen
     */
    current_session_index = 0;

    /** 
     * The list of posts retrieved for a sector from the backend service
     */
    posts_list: any[] = [];

    /** 
     * The list of sectors retrieved from the backend service
     */
    sectors_list: any[] = [];

    /** 
     * The id of the post selected on screen
     */
    selected_post_id:  any;

    /** 
     * The id of the sector selected on screen
     */
    selected_sector_id:  any;

    /** 
     * The list of sessions retrieved from the backend service
     */
    sessions_list: any[] = [];

    /** 
     * The authentication token used for API requests
     */
    token: any;

    /**
     * Constructor to inject the WebService
     * @param webService  The WebService for accessing the endpoints of the Marshal Portal API
     */
    constructor(public webService: WebService) {}

    /**
     * This is called after the component is initialized, and it fetches the list of sessions 
     * and gets coverage for the first session
     */
    ngOnInit() {
        this.token = sessionStorage.getItem('token');
        this.selected_sector_id = null;
        this.selected_post_id = null;
        this.webService.getSessions(this.token).subscribe({
            next: (response) => {
                this.sessions_list = response.sessions;
                this.getCoverage();
            },
            error: (err) => {
                console.error('Error fetching sessions', err);
            }
        });
    }

    /**
     * Gets the details of the current session
     */
    get currentSession() {
        return this.sessions_list[this.current_session_index];
    }

    /**
     * Gets the coverage report for the session by invoking the webService
     */
    getCoverage() {
        const session_id = this.currentSession._id;
        this.coverage_report = null;
        if (this.coverage_type === 'checkedin') {
            this.webService.getCheckedInCoverage(session_id, this.token).subscribe((response: any) => {
                this.coverage_report = response
            });
        }
        else {
            this.webService.getBookingCoverage(session_id, this.token).subscribe((response: any) => {
                this.coverage_report = response
            });
        }
    }

    /**
     * Gets the coverage for a post
     */
    getPostCoverage(post_id: any) {
        for (const sector of Object.values(this.coverage_report) as any[]) {
            if (sector.posts) {
                const post = sector.posts.find((p: any) => p.post_id === post_id);
                if (post) {
                    const count = this.coverage_type === 'checkedin' ? post.checkedin : post.booked;
                    const ratio = count / post.required;
                    if (ratio >= 1) return 'full';
                    if (ratio > 0) return 'partial';
                    return 'none';
                }
            }
        }
        return 'none';
    }

    /**
     * Returns a tooltip string with coverage info for a post
     */
    getPostCoverageTooltip(post_id: any) {
        for (const sector of Object.values(this.coverage_report) as any[]) {
            if (sector.posts) {
                const post = sector.posts.find((p: any) => p.post_id === post_id);
                if (post) {                    
                    const count = this.coverage_type === 'checkedin' ? post.checkedin ?? 0 : post.booked ?? 0;
                    return `Coverage: ${count} / ${post.required} volunteers`;
                }
            }
        }
        return 'No coverage data';
    }

    /**
     * Fetches posts based on a sector_id by invoking the webService
     * @param sector_id The sector_id to get list of posts for
     */
    getPosts(sector_id: any) {
        this.selected_sector_id = sector_id;
        this.selected_post_id = null;
        this.webService.getPostsBySector(sector_id, this.token).subscribe({
            next: (response) => {
                this.posts_list = response.posts;
            },
            error: (err) => {
                console.error('Error fetching posts', err);
            }
        });
    }

    /**
     * Gets the coverage for a sector
     */
    getSectorCoverage(sector_id: any) {
        const sector = this.coverage_report.find((s: any) => s._id === sector_id);
        if (!sector || sector.required === 0) return 'none';
        const count = this.coverage_type === 'checkedin' ? sector.checkedin : sector.booked;
        const ratio = count / sector.required;
        if (ratio >= 1) return 'full';
        if (ratio > 0) return 'partial';
        return 'none';
    }

    /**
     * Returns a tooltip string with coverage info for a sector
     */
    getSectorCoverageTooltip(sector_id: any) {
        const sector = this.coverage_report.find((s: any) => s._id === sector_id);
        if (!sector) {
            return 'No coverage data';
        }
        const count = this.coverage_type === 'checkedin' ? sector.checkedin ?? 0 : sector.booked ?? 0; 
        return `Coverage: ${count} / ${sector.required} volunteers`;
    }

    /**
     * Gets the list of sectors by invoking the webService
     */
    getSectors() {
        this.webService.getSectors(this.token).subscribe({
            next: (response) => {
                this.sectors_list = response.sectors;
            },
            error: (err) => {
                console.error('Error fetching sectors', err);
            }
        });
    }

    /**
     * Sets the session index to the next session
     */
    nextSession() {
        if (this.current_session_index < this.sessions_list.length - 1) {
            this.current_session_index++;
            this.selected_post_id = null;
            this.selected_sector_id = null;
            this.posts_list = [];
            this.coverage_report = {}
            this.getCoverage();
        }
    }

    /**
     * Changes the coverage report type and then fetcheds the coverage
     */
    onCoverageTypeChange() {
        this.selected_post_id = null;
        this.posts_list = [];
        this.getCoverage();
    }

    /**
     * Sets the session index to the previous session
     */
    prevSession() {
        if (this.current_session_index > 0) {
            this.current_session_index--;
            this.selected_post_id = null;
            this.selected_sector_id = null;
            this.posts_list = [];
            this.coverage_report = {}
            this.getCoverage();
        }
    }

    /**
     * Sets the selected post id
     */
    selectPost(post_id: any) {
        this.selected_post_id = post_id;
    }
}