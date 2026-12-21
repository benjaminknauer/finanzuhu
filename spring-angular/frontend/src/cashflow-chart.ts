import { AfterViewInit, Component, DestroyRef, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { Point, day, money } from './api';

@Component({
  selector:'app-cashflow-chart',
  template:`
    <div class="chart" #chart>
      @if (series().length) {
        <svg [attr.viewBox]="'0 0 ' + width() + ' 256'" role="img" aria-label="Cashflow: income, expenses and running balance" (pointerleave)="active.set(null)">
          @for (tick of flowTicks(); track tick) {
            <line x1="40" [attr.y1]="flowY(tick)" [attr.x2]="right()" [attr.y2]="flowY(tick)" class="gridline"/>
            <text x="34" [attr.y]="flowY(tick)+4" text-anchor="end">{{axis(tick)}}</text>
          }
          @for (tick of balanceTicks(); track tick) {
            <text [attr.x]="right()+8" [attr.y]="balanceY(tick)+4" class="balance-axis">{{axis(tick)}}</text>
          }
          @for (point of series(); track point.date; let i = $index) {
            <rect [attr.x]="x(i)-bar()-1" [attr.y]="flowY(point.income)" [attr.width]="bar()" [attr.height]="226-flowY(point.income)" rx="2" class="chart-in"/>
            <rect [attr.x]="x(i)+1" [attr.y]="flowY(point.expenses)" [attr.width]="bar()" [attr.height]="226-flowY(point.expenses)" rx="2" class="chart-out"/>
            @if ((series().length - 1 - i) % dateStep() === 0) {
              <text [attr.x]="x(i)" y="242" text-anchor="middle" class="date-axis">{{label(point.date)}}</text>
            }
          }
          <polyline [attr.points]="line()" fill="none" class="chart-balance" vector-effect="non-scaling-stroke"/>
          @for (point of series(); track point.date; let i = $index) {
            <rect [attr.x]="x(i)-slot()/2" y="0" [attr.width]="slot()" height="224" fill="transparent"
              (pointerenter)="active.set(i)" (click)="active.set(i)"/>
          }
        </svg>
        @if (highlight(); as point) {
          <div class="chart-tip" [style.left.%]="tipLeft()"><strong>{{day(point.date)}}</strong>
            <div>Balance <span>{{money(point.balance)}}</span></div>
            <div>In <span class="income">{{money(point.income)}}</span></div>
            <div>Out <span class="expense">{{money(point.expenses)}}</span></div>
          </div>
        }
      } @else { <div class="chart-loading" aria-label="Loading chart"></div> }
    </div>`,
})
export class CashflowChart implements AfterViewInit {
  private readonly chart = viewChild.required<ElementRef<HTMLDivElement>>('chart');
  private readonly destroy = inject(DestroyRef);
  readonly width = signal(612);
  readonly right = computed(() => this.width()-52);

  ngAfterViewInit() {
    const observer = new ResizeObserver(([entry]) => this.width.set(Math.max(160, Math.round(entry.contentRect.width))));
    observer.observe(this.chart().nativeElement);
    this.destroy.onDestroy(() => observer.disconnect());
  }

  readonly series = input.required<Point[]>();
  readonly active = signal<number|null>(null);
  readonly highlight = computed(() => this.series()[this.active() ?? -1]);
  private readonly axisFormat = new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
  readonly slot = computed(() => (this.right()-40) / Math.max(1,this.series().length));
  readonly bar = computed(() => Math.max(1,Math.min(18,this.slot()*.35-1)));
  readonly dateStep = computed(() => Math.max(1,Math.ceil(56/this.slot())));
  readonly flowTop = computed(() => {
    const max = Math.max(1,...this.series().flatMap(p=>[p.income,p.expenses]));
    const scale = 10 ** Math.floor(Math.log10(max));
    return Math.ceil(max / scale) * scale;
  });
  readonly balanceRange = computed(() => {
    const s = this.series();
    return s.length ? [Math.floor((Math.min(...s.map(p=>p.balance))-100)/500)*500,
      Math.ceil((Math.max(...s.map(p=>p.balance))+100)/500)*500] : [0,500];
  });
  readonly flowTicks = computed(() => [0,.25,.5,.75,1].map(n=>n*this.flowTop()));
  readonly balanceTicks = computed(() => {
    const [min,max] = this.balanceRange();
    const step = Math.round((max-min)/400)*100;
    return [min,min+step,min+2*step,min+3*step,max];
  });
  readonly line = computed(() => this.series().map((p,i)=>`${this.x(i)},${this.balanceY(p.balance)}`).join(' '));
  readonly tipLeft = computed(() => Math.min(70,Math.max(3, (this.x(this.active() ?? 0)/this.width())*100)));
  readonly day = day;
  readonly money = money;
  x(i:number) { return 40 + (i+.5)*this.slot(); }
  flowY(amount:number) { return 226-(amount/this.flowTop())*222; }
  balanceY(amount:number) { const [min,max]=this.balanceRange(); return 226-((amount-min)/(max-min))*222; }
  label(iso:string) { const [,month,day]=iso.split('-'); return `${day}.${month}.`; }
  axis(value:number) { return this.axisFormat.format(value); }
}
