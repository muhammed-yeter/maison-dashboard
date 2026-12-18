import {Injectable} from '@angular/core';
import {UserModel} from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class TokenStorage {
  private readonly ACCESS_TOKEN_KEY = 'maison_admin_access_token';
  private readonly EXPIRES_AT_KEY = 'maison_admin_expires_at';
  private readonly USER_KEY = 'maison_admin_user_v2';
  private readonly CURRENCY_KEY = 'maison_admin_currency';
  private readonly STORE_NAME_KEY = 'maison_admin_store_name';

  getAccessToken(): string | null {
    const token = localStorage.getItem(this.ACCESS_TOKEN_KEY);
    if (!token) {
      return null;
    }
    const expires_at = localStorage.getItem(this.EXPIRES_AT_KEY);
    if (expires_at && Date.parse(expires_at) <= Date.now()) {
      this.clear();
      return null;
    }
    return token;
  }

  getUser(): UserModel | null {
    const user = localStorage.getItem(this.USER_KEY);
    if (!user) {
      return null;
    }
    try {
      return JSON.parse(user) as UserModel;
    } catch (e) {
      console.warn('Failed to parse user data:', e);
      return null;
    }
  }

  getUserId(): number | null {
    return this.getUser()?.id ?? null;
  }

  getUserName(): string {
    const user = this.getUser();
    if (!user) {
      return '';
    }
    return `${user.first_name} ${user.last_name}`.trim() || user.email;
  }

  isSignedInAdmin(): boolean {
    return !!this.getAccessToken() && this.getUser()?.role === 'admin';
  }

  getCurrency(): string {
    return localStorage.getItem(this.CURRENCY_KEY) || 'GBP';
  }

  getStoreName(): string {
    return localStorage.getItem(this.STORE_NAME_KEY) || 'Maison';
  }

  saveSession(token: string, expires_at: string, user: UserModel): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, token);
    localStorage.setItem(this.EXPIRES_AT_KEY, expires_at);
    this.saveUser(user);
  }

  saveUser(user: UserModel): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  saveStore(store_name: string, currency: string): void {
    localStorage.setItem(this.STORE_NAME_KEY, store_name);
    localStorage.setItem(this.CURRENCY_KEY, currency);
  }

  clear(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem(this.EXPIRES_AT_KEY);
    localStorage.removeItem(this.USER_KEY);
  }
}
