import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, startWith, switchMap, timer } from 'rxjs';
import { EMPTY_FILTERS, FinanceApi, Filters, LedgerResponse, dateShort, signed } from './api';

type SortField = 'date' | 'amount';

@Component({
  template: `
    <div class="transactions">
      <div class="page-heading"><h1>Transactions</h1>
        <p aria-live="polite">{{ data() ? (filtered() ? data()!.items.length + ' of ' : '') + data()!.total + ' bookings' : 'Loading the ledger…' }}</p>
      </div>
      <div class="filters">
        <label class="search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4" stroke-linecap="round"/></svg>
          <input type="search" aria-label="Search bookings" placeholder="Search description or counterparty" [value]="filters().q" (input)="update('q',$event)">
        </label>
        <select aria-label="Category" [value]="filters().category" (change)="update('category',$event)">
          <option value="">All categories</option>
          @for (category of data()?.categories ?? []; track category) { <option [value]="category">{{category}}</option> }
        </select>
        <div class="tabs" role="group" aria-label="Transaction type">
          @for (option of types; track option.id) {
            <button type="button" [attr.aria-pressed]="filters().type === option.id" (click)="setFilter('type', option.id)">{{option.label}}</button>
          }
        </div>
      </div>
      @if (error()) {
        <div class="retry"><p>The bookings could not be loaded.</p><button class="outline" type="button" (click)="reload()">Try again</button></div>
      } @else {
        <section class="card table-card">
          <div class="table-wrap">
            <table aria-label="Transactions">
              <thead><tr>
                <th scope="col" [attr.aria-sort]="ariaSort('date')"><button type="button" class="sort" (click)="sort('date')">Date <span aria-hidden="true">{{sortIcon('date')}}</span></button></th>
                <th scope="col">Description</th><th scope="col" class="wide">Category</th><th scope="col" class="wide">Method</th>
                <th scope="col" class="amount" [attr.aria-sort]="ariaSort('amount')"><button type="button" class="sort" (click)="sort('amount')">Amount <span aria-hidden="true">{{sortIcon('amount')}}</span></button></th>
              </tr></thead>
              <tbody>
              @for (tx of rows(); track tx.id) {
                <tr><td class="muted number">{{dateShort(tx.date)}}</td>
                  <td class="description"><p>{{tx.description}}</p><small>{{tx.counterparty}}</small></td>
                  <td class="wide"><span class="badge">{{tx.category}}</span></td>
                  <td class="wide muted">{{method(tx.method)}}</td>
                  <td class="amount number" [class.income]="tx.amount >= 0" [class.expense]="tx.amount < 0"><strong>{{signed(tx.amount)}}</strong></td></tr>
              } @empty {
                <tr><td class="empty" colspan="5">@if (data()) {
                  <p>No booking matches these filters.</p>
                  <button type="button" class="outline" (click)="clear()">Clear filters</button>
                } @else { <p>Loading the ledger…</p> }</td></tr>
              }
              </tbody>
            </table>
          </div>
        </section>
      }
    </div>`,
})
export class Transactions {
  private readonly api = inject(FinanceApi);
  private readonly destroy = inject(DestroyRef);
  private readonly changes = new Subject<{filters:Filters; wait:number}>();
  readonly filters = signal<Filters>(EMPTY_FILTERS);
  private readonly applied = signal<Filters>(EMPTY_FILTERS);
  readonly filtered = computed(() => Object.values(this.applied()).some(Boolean));
  readonly data = signal<LedgerResponse|null>(null);
  readonly error = signal(false);
  readonly order = signal<{field:SortField; descending:boolean}>({field:'date',descending:true});
  readonly types = [{id:'',label:'All'},{id:'income',label:'Income'},{id:'expense',label:'Expenses'}];
  readonly dateShort = dateShort;
  readonly signed = signed;
  readonly rows = computed(() => {
    const {field,descending} = this.order();
    return [...(this.data()?.items ?? [])].sort((a,b) =>
      (field === 'date' ? a.date.localeCompare(b.date) : a.amount-b.amount) * (descending ? -1 : 1));
  });
  constructor() {
    this.changes.pipe(startWith({filters:EMPTY_FILTERS, wait:0}),
      switchMap(({filters,wait}) => timer(wait).pipe(switchMap(() => this.api.transactions(filters)),
        catchError(() => of(null)), switchMap(result => of({result, filters})))),
      takeUntilDestroyed(this.destroy)).subscribe(({result, filters}) => {
        this.error.set(!result);
        if (result) { this.data.set(result); this.applied.set(filters); }
      });
  }
  method(value:string) { const label = value.replaceAll('_',' '); return label.charAt(0).toUpperCase()+label.slice(1); }
  update(key:keyof Filters, event:Event) { this.setFilter(key,(event.target as HTMLInputElement).value); }
  setFilter(key:keyof Filters,value:string) {
    this.filters.update(filters => ({...filters,[key]:value}));
    this.changes.next({filters:this.filters(),wait:key === 'q' ? 200 : 0});
  }
  clear() { this.filters.set(EMPTY_FILTERS); this.reload(); }
  reload() { this.changes.next({filters:this.filters(),wait:0}); }
  sort(field:SortField) { this.order.update(old => ({field, descending: old.field === field ? !old.descending : true})); }
  ariaSort(field:SortField) { return this.order().field === field ? (this.order().descending ? 'descending' : 'ascending') : null; }
  sortIcon(field:SortField) { return this.order().field === field ? (this.order().descending ? '↓' : '↑') : '↕'; }
}
