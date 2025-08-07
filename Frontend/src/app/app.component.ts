import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavComponent } from "./nav.component";

/**
 * Root component of the application that acts as the entry point 
 * for the Angular application
 */
@Component({
    selector: 'app-root',
  	imports: [RouterOutlet, NavComponent],
  	templateUrl: './app.component.html',
  	styleUrl: './app.component.css'
})
export class AppComponent {
    /**
	 * The title of the application
     */
  	title = "Isle of Man Marshal Portal";
}
