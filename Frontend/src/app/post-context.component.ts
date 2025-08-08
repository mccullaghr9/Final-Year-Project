import { ActivatedRoute, RouterModule } from '@angular/router'
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { WebService } from './web.service';

/**
 * The post context for the application
 * 
 * This is the code for the post context screen seen on the web app
 * 
 * The dependencies specified for the component are:
 * - ActivatedRoute, RouterModule
 * - CommonModule
 * - Components
 * - WebService
 */
@Component({
    selector: 'post-context',
    imports: [RouterModule, CommonModule],
    providers: [WebService],
    templateUrl: './post-context.component.html',
    styleUrl: './post-context.component.css'
})
export class PostContextComponent {
    /** 
     * The post context from the backend service
     */
    context: any;

    /**
     * Constructor to inject the and ActivatedRoute WebService
     * @param route The Activated route for managing ids in url
     * @param webService The WebService for accessing the endpoints of the Marshal Portal API
     */
    constructor(private route: ActivatedRoute, private webService: WebService) {}

    /**
     * This is called after the component is initialized and fetches the post context
     */
    ngOnInit() {
        this.webService.getPostContext(this.route.snapshot.paramMap.get('id')).subscribe({
            next: (response) => {
                this.context = response.context || [];
            },
            error: (err) => {
                console.error('Error fetching post context', err);
            }
        });
    }
}