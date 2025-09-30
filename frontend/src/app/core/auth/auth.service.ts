import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { HttpService } from '../http/http.service';

export type User = {
  _id: string;
  name: string;
  email: string;
  role: 'customer' | 'agent' | 'admin';
};

type LoginResponse = { token: string; user: User };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpService);
  private readonly tokenKey = 'im_token';
  private readonly userKey = 'im_user';

  readonly user$ = new BehaviorSubject<User | null>(this.getStoredUser());

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>('/auth/login', { email, password })
      .pipe(tap((res) => this.setSession(res.token, res.user)));
  }

  register(payload: { name: string; email: string; password: string; role: 'customer' | 'agent' }) {
    return this.http.post('/auth/register', payload);
  }

  me() {
    return this.http.get<{ user: User }>('/auth/me');
  }

  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.user$.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private setSession(token: string, user: User) {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.user$.next(user);
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem(this.userKey);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}



