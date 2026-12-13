import { TestBed } from '@angular/core/testing';
import { SparklineComponent, sparklinePoints } from './sparkline';

describe('sparklinePoints', () => {
  it('returns nothing for no values', () => {
    expect(sparklinePoints([], 100, 50)).toEqual([]);
  });

  it('centres a single value horizontally', () => {
    expect(sparklinePoints([5], 100, 50)[0].x).toBe(50);
  });

  it('puts the maximum at the top and zero at the bottom, within padding', () => {
    const [low, high] = sparklinePoints([0, 10], 100, 50, 4);
    expect(high.y).toBe(4);
    expect(low.y).toBe(46);
    expect(low.x).toBe(4);
    expect(high.x).toBe(96);
  });
});

describe('SparklineComponent', () => {
  it('draws a polyline with one point per value', () => {
    const fixture = TestBed.createComponent(SparklineComponent);
    fixture.componentRef.setInput('values', [1, 3, 2]);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('circle').length).toBe(3);
    expect(root.querySelector('polyline')?.getAttribute('points')?.split(' ').length).toBe(3);
  });

  it('shows a message when there are no values', () => {
    const fixture = TestBed.createComponent(SparklineComponent);
    fixture.componentRef.setInput('values', []);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Sin datos');
  });
});
