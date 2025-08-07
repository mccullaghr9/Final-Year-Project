import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { WebService } from './web.service';

/**
 * The login component for the application
 * 
 * This is the code for the login screen seen on the web app
 * 
 * The dependencies specified for the component are: 
 * - CommonModule
 * - Component
 * - FormBuilder, ReactiveFormsModule, Validators
 * - Router, RouterModule
 * - WebService
 */
@Component({
  selector: 'login',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  providers: [WebService],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
    /**
     * The login form component
     */
    loginForm: any;

    /**
     * Constructor to inject the FormBuilder, WebService and Router
     * @param formBuilder The FormBuilder service to create and manage the forms
     * @param webService  The WebService for accessing the endpoints of the Marshal Portal API
     * @param router The Router for navigation within the application
     */
    constructor(private formBuilder: FormBuilder,
                private webService: WebService,
                private router: Router) { }

    /**
     * This is called after the component is initialized, and it sets up the login form
     * The form has two fields (email and password), both of which are required
     */
    ngOnInit() {
        this.loginForm = this.formBuilder.group({
            email: ["", Validators.required],
            password: ["", Validators.required]
        })
    }

    /**
     * Method for handling the login form submission by invoking the WebService
     * On successful login user is routed to the boardgames component
     */
    onSubmit() {
        this.webService.login(this.loginForm.value)
            .subscribe( (response) => {
                sessionStorage['token'] = response.token;
                this.loginForm.reset();
                this.router.navigate(['/']);
            }
        );
    }

    /**
     * Checks whether a form control is invalid and has been touched by the user
     * @param control The name of the form control
     * @returns A boolean indicating if the control is invalid
     */
    isInvalid(control: any) {
        return this.loginForm.controls[control].invalid && 
               this.loginForm.controls[control].touched; 
    }

    /**
     * Checks if a form control is untouched 
     * @param control The name of the form control
     * @returns A boolean indicating if the control is untouched
     */
    isUntouched(control: any) {
        return this.loginForm.controls[control].pristine;
    }

    /**
     * Checks if the form is incomplete by ckecking if it is either invalid or untouched
     * @returns A boolean indicating if the form is incomplete
     */
    isIncomplete() {
        return this.isInvalid('email') ||
               this.isInvalid('password') ||
               this.isUntouched('email') ||
               this.isUntouched('password');
    }
}
