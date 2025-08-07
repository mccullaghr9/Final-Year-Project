import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { WebService } from './web.service';

/**
 * The register component for the application
 * 
 * This is the code for the register screen seen on the web app
 * 
 * The dependencies specified for the component are: 
 * - CommonModule
 * - Component
 * - FormBuilder, ReactiveFormsModule, Validators
 * - Router, RouterModule
 * - WebService
 */
@Component({
  selector: 'register',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  providers: [WebService],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
    /**
     * The register form component
     */
    registerForm: any;

    /**
     * The error message string to be shown, should an error occur value will be set
     */
    errorMessage: string | null = null;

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
     * This is called after the component is initialized, and it sets up the register form.
     */
    ngOnInit() {
        this.registerForm = this.formBuilder.group({
            forename: ['', Validators.required],
            surname: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            password: ['', Validators.required],
            admin: [false],

            // Non-admin required fields
            date_of_birth: [''],
            mobile: [''],
            emergency_forename: [''],
            emergency_surname: [''],
            emergency_mobile: [''],

            // Optional under-18 fields
            parent_forename: [''],
            parent_surname: ['']
        });

        // React to changes
    this.registerForm.get('admin')?.valueChanges.subscribe(() => this.updateValidators());
    this.registerForm.get('date_of_birth')?.valueChanges.subscribe(() => this.updateValidators());
    }

    /**
     * Method for handling the register form submission by invoking the WebService
     * On successful registration user is routed to the login component
     */
    onSubmit() {
        this.errorMessage = null;
        this.webService.register(this.registerForm.value).subscribe({
            next: () => {
                this.router.navigate(['/login']);
            },
            error: (err) => {
                if (err.status === 400) {
                    if (err.error && err.error.error) {
                        this.errorMessage = err.error.error;
                    }
                } else {
                    this.errorMessage = 'An error occurred. Please try again later.';
                }
            }
        });
    }

    /**
     * Dynamically apply validators based on admin/age
     */
    updateValidators() {
        const isAdmin = this.registerForm.get('admin')?.value;
        const under18 = this.isUnder18OnCutoff();

        // Non-admin required fields
        const nonAdminFields = [
        'date_of_birth',
        'mobile',
        'emergency_forename',
        'emergency_surname',
        'emergency_mobile'
        ];

        nonAdminFields.forEach(field => {
            const control = this.registerForm.get(field);
            if (!isAdmin) {
                control?.setValidators(Validators.required);
            }
            else {
                control?.clearValidators();
            }
            control?.updateValueAndValidity();
        });

        // Under-18 required fields
        ['parent_forename', 'parent_surname'].forEach(field => {
            const control = this.registerForm.get(field);
            if (!isAdmin && under18) {
                control?.setValidators(Validators.required);
            }
            else {
                control?.clearValidators();
            }
            control?.updateValueAndValidity();
        });
    }

    /**
     * Returns true if user is under 18 on 17/08/2025
     */
    isUnder18OnCutoff() {
        const dob = this.registerForm.get('date_of_birth')?.value;
        if (!dob) return false;

        const birthDate = new Date(dob);
        const cutoffDate = new Date('2025-08-17');

        const ageAtCutoff =
            cutoffDate.getFullYear() - birthDate.getFullYear() -
            (cutoffDate.getMonth() < birthDate.getMonth() ||
            (cutoffDate.getMonth() === birthDate.getMonth() && cutoffDate.getDate() < birthDate.getDate())
                ? 1 : 0);

        return ageAtCutoff < 18;
    }

        /**
     * Returns true if user is under 16 on 17/08/2025
     */
    isUnder16OnCutoff() {
        const dob = this.registerForm.get('date_of_birth')?.value;
        if (!dob) return false;

        const birthDate = new Date(dob);
        const cutoffDate = new Date('2025-08-17');

        const ageAtCutoff =
            cutoffDate.getFullYear() - birthDate.getFullYear() -
            (cutoffDate.getMonth() < birthDate.getMonth() ||
            (cutoffDate.getMonth() === birthDate.getMonth() && cutoffDate.getDate() < birthDate.getDate())
                ? 1 : 0);

        return ageAtCutoff < 16;
    }

    /**
     * Checks whether a form control is invalid and has been touched by the user
     * @param control The name of the form control
     * @returns A boolean indicating if the control is invalid
     */
    isInvalid(control: any) {
        const field = this.registerForm.get(control);
        return !!(field && field.invalid && (field.dirty || field.touched));
    }

    /**
     * Checks if the form is incomplete
     * @returns A boolean indicating if the form is incomplete
     */
    isIncomplete()  {
        return this.registerForm.invalid;
    }
}
