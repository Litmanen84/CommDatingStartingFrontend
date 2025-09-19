import { Injectable, signal } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

export interface ITokenStored {
  token: string;
}

interface JwtPayloadGeneric {
  // exp è standard (seconds since epoch)
  exp?: number;
  // vari nomi possibili per il username a seconda di come il token è serializzato
  name?: string;
  unique_name?: string;
  // "nameid" o claim microsoft possono essere sotto questo o sotto l'uri completo
  nameid?: string;
  sub?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class TokenLocalStorageService {
  private readonly _key: string = 'token';

  token = signal<ITokenStored | null>(this.getToken());

  constructor() { }

  setToken(token: ITokenStored): void {
    localStorage.setItem(this._key, JSON.stringify(token));
    this.token.set(token);
  }

  getToken(): ITokenStored | null {
    const raw = localStorage.getItem(this._key);
    return raw ? JSON.parse(raw) as ITokenStored: null;
  }

  clearToken(): void {
    localStorage.removeItem(this._key);
    this.token.set(this.getToken());
  }

  private decode(): JwtPayloadGeneric | null {
    const t = this.getToken();
    if (!t) return null;
    try {
      return jwtDecode<JwtPayloadGeneric>(t.token);
    } catch {
      return null;
    }
  }

  getUsername(): string | null {
    const d = this.decode();
    if (!d) return null;
    // Cerca i nomi claim più comuni (adatta se il claim ha nomi diversi)
    return (d.name as string) ?? (d.unique_name as string) ?? (d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] as string) ?? null;
  }

  getUserId(): number | null {
    const d = this.decode();
    if (!d) return null;
    // prova più chiavi possibili
    const id = d.nameid ?? d.sub ?? d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    return id ? Number(id) : null;
  }

  isTokenValid(): boolean {
    const d = this.decode();
    if (!d || !d.exp) return false;
    const nowSec = Date.now() / 1000;
    return d.exp > nowSec;
  }
}
