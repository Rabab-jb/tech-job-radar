import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarListComponent } from './bar-list';

describe('BarListComponent', () => {
  let fixture: ComponentFixture<BarListComponent>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(BarListComponent);
    fixture.componentRef.setInput('items', [
      { label: 'Angular', display: '60%', percent: 60 },
      { label: 'React', display: '30%', percent: 30 },
    ]);
    fixture.detectChanges();
  });

  it('renders one row per item with its label and value', () => {
    const rows = el().querySelectorAll('.row');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Angular');
    expect(rows[0].textContent).toContain('60%');
  });

  it('scales bars to the longest one', () => {
    const fills = el().querySelectorAll<HTMLElement>('.fill');
    expect(fills[0].style.width).toBe('100%');
    expect(fills[1].style.width).toBe('50%');
  });

  it('emits the label when a row is clicked', () => {
    const picked: string[] = [];
    fixture.componentInstance.pick.subscribe((label) => picked.push(label));
    el().querySelectorAll<HTMLButtonElement>('.row')[1].click();
    expect(picked).toEqual(['React']);
  });

  it('marks the selected row', () => {
    fixture.componentRef.setInput('selected', 'React');
    fixture.detectChanges();
    expect(el().querySelectorAll('.row')[1].classList).toContain('selected');
  });

  it('shows an empty message when there is no data', () => {
    fixture.componentRef.setInput('items', []);
    fixture.detectChanges();
    expect(el().querySelector('.empty')?.textContent).toContain('Sin datos');
  });
});
