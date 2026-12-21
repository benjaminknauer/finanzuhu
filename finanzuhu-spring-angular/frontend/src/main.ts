import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Overview } from './overview';
import { Transactions } from './transactions';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="shell">
      <nav aria-label="Main">
        <a routerLink="/" routerLinkActive="active" ariaCurrentWhenActive="page" [routerLinkActiveOptions]="{exact:true}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
          Overview
        </a>
        <a routerLink="/transactions" routerLinkActive="active" ariaCurrentWhenActive="page">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3l2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2v18l-2-2-2 2-2-2-2 2-2-2-2 2-2-2-2 2zM8 9h8m-8 4h8m-8 4h4"/></svg>
          Transactions
        </a>
      </nav>
      <div class="workspace">
        <header class="header">
          <a class="brand" routerLink="/" aria-label="Finanzuhu overview"><img src="/finanzuhu-logo.png" alt="Finanzuhu"></a>
          <div class="account">
            <div class="account-text"><strong>Girokonto</strong><small>DE12 3456 ···· 7890</small></div>
            <button type="button" class="theme-button" (click)="toggleTheme()" [attr.aria-label]="dark() ? 'Switch to light mode' : 'Switch to dark mode'">
              @if (dark()) {
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/></svg>
              } @else {
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.003.803.401z"/></svg>
              }
            </button>
          </div>
        </header>
        <main><router-outlet /></main>
      </div>
    </div>`,
})
class App {
  readonly dark = signal(localStorage.getItem('theme') !== 'light');
  constructor() { document.documentElement.classList.toggle('dark', this.dark()); }
  toggleTheme() {
    this.dark.update(value => !value);
    document.documentElement.classList.toggle('dark', this.dark());
    localStorage.setItem('theme', this.dark() ? 'dark' : 'light');
  }
}

bootstrapApplication(App, {
  providers: [provideHttpClient(), provideRouter([
    {path:'', component:Overview, title:'Finanzuhu'},
    {path:'transactions', component:Transactions, title:'Transactions · Finanzuhu'},
    {path:'**', redirectTo:''},
  ])]
}).catch(console.error);
