import { Component, inject, Signal } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserApiService } from './services/user-api.service';
import { ITokenStored, TokenLocalStorageService } from './services/token-local-storage.service';
import { ILogin } from './models/ilogin';
import { IRegister } from './models/iRegister';
import { Router } from '@angular/router';

@Component({
  selector: 'app-auth',
  imports: [ReactiveFormsModule, FormsModule],
  templateUrl: './auth.html',
  styleUrls: ['./auth.css']
})
export class Auth {
  private readonly _fb : FormBuilder = inject(FormBuilder);
  private readonly _userApi : UserApiService = inject(UserApiService);
  private readonly _tokenStorage : TokenLocalStorageService = inject(TokenLocalStorageService);
  private readonly _router : Router = inject(Router);

  isLoginMode = true;
  token : Signal<ITokenStored | null> = this._tokenStorage.token;
  user? : ILogin;

  registerForm : FormGroup = this._fb.group({
    username: [null, [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
    email: [null, [Validators.required, Validators.email]],
    password: [null, [Validators.required, Validators.minLength(6)]],
    confirmPassword: [null, [Validators.required, Validators.minLength(6)]],
    birthDate: [null, [Validators.required]],
    communismLevel: [0, [Validators.min(0), Validators.max(5)]],
    communismType: [null, [Validators.maxLength(20)]]
  });

  loginForm: FormGroup = this._fb.group({
    username: [null, [Validators.required, Validators.minLength(3), Validators.maxLength(20)]],
    password: [null, [Validators.required, Validators.minLength(6)]]
  });

  onSwitchMode(event: Event) {
    event.preventDefault();
    this.isLoginMode = !this.isLoginMode;
  }

  onSubmit() {
    if (this.isLoginMode) {
      if (this.loginForm.invalid) {
        throw new Error("Form is invalid");
      } else {
          this._userApi.loginUser(this.loginForm.value).subscribe({
            next: (response) => {
              // L'API restituisce un oggetto { token: '...' }
              this._tokenStorage.setToken(response);
              console.log("User logged in successfully", response);
              alert("Login effettuato con successo!");
              this._router.navigate(['/home']);
           },
            error: (err) => {
              if (err.status === 401 && err.error) {
                alert(err.error); 
              } else {
                console.error("Unexpected error logging in user", err);
                alert("Unexpected error during login.");
              }
            },
          });
      }
    } else {
      if (this.registerForm.invalid) {
        throw new Error("Form is invalid");
      } else {
        const password = this.registerForm.controls['password'].value;
        const confirmPassword = this.registerForm.controls['confirmPassword'].value;

        if (password !== confirmPassword) {
          alert("Passwords do not match!");
          return;
        }

        const payload: IRegister = {
          username: this.registerForm.controls['username'].value,
          email: this.registerForm.controls['email'].value,
          password: password,
          birthDate: this.registerForm.controls['birthDate'].value,
          communismLevel: this.registerForm.controls['communismLevel'].value,
          communismType: this.registerForm.controls['communismType'].value,
        };

        this._userApi.registerUser(payload)
          .subscribe({
            next: (token) => {
              console.log("User registered successfully", token);
              this._tokenStorage.setToken(token);

              alert("User registered successfully!");
              this.isLoginMode = !this.isLoginMode;
              this._router.navigate(['/auth']); // go to login page
            },
            error: (err) => {
              if (err.status === 400 && err.error) {
                alert(err.error);
              } else {
                console.error("Unexpected error registering user", err);
                alert("Unexpected error during registration.");
              }
            },
          });
      }
    }
  }
}

