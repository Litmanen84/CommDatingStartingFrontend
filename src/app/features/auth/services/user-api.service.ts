import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ILogin } from '../models/ilogin';
import { Observable } from 'rxjs';
import { IRegister } from '../models/iRegister';
import { ITokenStored } from './token-local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class UserApiService {
  private readonly _http : HttpClient = inject(HttpClient);
  private readonly _apiUrl : string = 'https://localhost:7024/';

  registerUser(register : IRegister) : Observable<ITokenStored> {
    return this._http.post<ITokenStored>(this._apiUrl + 'api/auth/register', register);
  }

  loginUser(login : ILogin) : Observable<ITokenStored> {
    return this._http.post<ITokenStored>(this._apiUrl + 'api/auth/login', login);
  }

  getUser(id : number): Observable<ILogin> {
    return this._http.get<ILogin>(this._apiUrl + 'api/users' + id);
  }
  constructor() { }
}
