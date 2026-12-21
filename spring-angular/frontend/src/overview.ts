import { Component, DestroyRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, startWith, switchMap } from 'rxjs';
import { FinanceApi, Range, Summary, Transaction, day, money, signed } from './api';
import { CashflowChart } from './cashflow-chart';

@Component({
  imports:[RouterLink,CashflowChart],
  template:`
    @if (error()) {
      <div class="retry"><p>The summary could not be loaded.</p><button class="outline" type="button" (click)="select(range())">Try again</button></div>
    } @else {
      <div class="overview">
        <section class="card hero">
          <div class="eyebrow">Balance</div>
          <div class="balance number">{{ data() ? money(data()!.balance) : '…' }}</div>
          @if (data(); as summary) {
            <div class="balance-detail"><span>Free to spend <strong class="number">{{money(summary.freeToSpend)}}</strong></span>
              <span aria-hidden="true">·</span><span>as of {{day(summary.asOf)}}</span></div>
          }
        </section>
        <div class="range-chooser">
          <div class="tabs" role="group" aria-label="Time range">
            @for (option of ranges; track option.id) {
              <button type="button" [attr.aria-pressed]="range() === option.id" (click)="select(option.id)">{{option.label}}</button>
            }
          </div>
        </div>
        <div class="summary-grid">
          <section class="card chart-card"><h2>Cashflow</h2><app-cashflow-chart [series]="data()?.series ?? []" /></section>
          <div class="tiles">
            <section class="card metric"><div class="eyebrow"><span class="income metric-icon">↗</span> In</div><div class="metric-value number income">{{data() ? money(data()!.income) : '…'}}</div></section>
            <section class="card metric"><div class="eyebrow"><span class="expense metric-icon">↙</span> Out</div><div class="metric-value number expense">{{data() ? money(data()!.expenses) : '…'}}</div></section>
            <section class="card metric"><div class="eyebrow">Net</div><div class="metric-value number" [class]="(data()?.net ?? 0) >= 0 ? 'income' : 'expense'">{{data() ? signed(data()!.net) : '…'}}</div></section>
          </div>
        </div>
        <div class="detail-grid">
          <section class="card"><h2>Top categories</h2>
            <ul class="categories">
              @for (c of (data()?.categories ?? []).slice(0,6); track c.category) {
                <li><div><span>{{c.category}}</span><span class="muted number"><strong>{{money(c.total)}}</strong> {{percent(c.share)}}%</span></div>
                  <div class="category-track"><i [style.width.%]="c.share * 100 < 1 ? 1 : c.share * 100"></i></div></li>
              } @empty { @if (data()) { <li>No expenses in this range.</li> } }
            </ul>
          </section>
          <section class="card">
            <div class="section-head"><h2>Recent activity</h2><a routerLink="/transactions">View all</a></div>
            @if (ledgerError()) { <p class="muted">The bookings could not be loaded.</p> }
            <ul class="recent">
              @for (tx of recent(); track tx.id) {
                <li><div><div>{{tx.description}}</div><small>{{tx.counterparty}} · {{day(tx.date)}}</small></div>
                  <strong class="number" [class.income]="tx.amount >= 0" [class.expense]="tx.amount < 0">{{signed(tx.amount)}}</strong></li>
              }
            </ul>
          </section>
        </div>
      </div>
    }`,
})
export class Overview {
  private readonly api = inject(FinanceApi);
  private readonly destroy = inject(DestroyRef);
  private readonly selection = new Subject<Range>();
  readonly range = signal<Range>('month');
  readonly data = signal<Summary|null>(null);
  readonly error = signal(false);
  readonly ledgerError = signal(false);
  readonly recent = signal<Transaction[]>([]);
  readonly ranges: {id: Range; label:string}[] = [{id:'week',label:'Week'},{id:'month',label:'Month'},{id:'3m',label:'3 Months'}];
  readonly money = money;
  readonly day = day;
  readonly signed = signed;
  percent(value:number) { return Math.round(value * 100); }
  constructor() {
    this.selection.pipe(startWith<Range>('month'), switchMap(range =>
      this.api.summary(range).pipe(catchError(() => of(null)))), takeUntilDestroyed(this.destroy))
      .subscribe(result => { this.error.set(!result); if (result) this.data.set(result); });
    this.api.transactions().pipe(takeUntilDestroyed(this.destroy)).subscribe({
      next: data => this.recent.set(data.items.slice(-8).reverse()),
      error: () => this.ledgerError.set(true),
    });
  }
  select(range:Range) { this.error.set(false); this.range.set(range); this.selection.next(range); }
}
