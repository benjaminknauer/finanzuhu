import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export type Range = 'week' | 'month' | '3m';
export interface Transaction {
  id:string; date:string; amount:number; description:string;
  counterparty:string; category:string; type:'income'|'expense'; method:string; recurring:boolean;
}
export interface Filters {q:string; category:string; type:string}
export const EMPTY_FILTERS: Filters = {q:'',category:'',type:''};
export interface LedgerResponse {items: Transaction[]; total:number; categories:string[]}
export interface Point { date:string; income:number; expenses:number; balance:number }
export interface Summary {
  balance:number; freeToSpend:number; asOf:string; range:Range; income:number; expenses:number; net:number;
  series:Point[]; categories:{category:string;total:number;share:number}[];
}

@Injectable({providedIn:'root'})
export class FinanceApi {
  private readonly http = inject(HttpClient);
  summary(range: Range) { return this.http.get<Summary>('/api/summary', {params:{range}}); }
  transactions(filters: Filters = EMPTY_FILTERS) {
    const params = new HttpParams({fromObject:Object.fromEntries(Object.entries(filters).filter(([, value]) => value))});
    return this.http.get<LedgerResponse>('/api/transactions', {params});
  }
}

const eur = new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'});
const longDay = new Intl.DateTimeFormat('de-DE',{day:'2-digit', month:'short',year:'numeric',timeZone:'UTC'});
const shortDay = new Intl.DateTimeFormat('de-DE',{day:'2-digit', month:'2-digit',year:'2-digit',timeZone:'UTC'});
export const money = (x:number) => eur.format(x);
export const signed = (x:number) => (x > 0 ? '+' : '') + money(x);
export const day = (date:string) => longDay.format(new Date(date));
export const dateShort = (date:string) => shortDay.format(new Date(date));
