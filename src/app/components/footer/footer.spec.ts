import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Footer } from './footer';

describe('Footer', () => {
  let fixture: ComponentFixture<Footer>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();

    fixture = TestBed.createComponent(Footer);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the GitHub link', () => {
    const link = element.querySelector<HTMLAnchorElement>('a[href="https://github.com"]');
    expect(link?.textContent?.trim()).toBe('GitHub');
  });

  it('renders the RS School link with its logo', () => {
    const link = element.querySelector<HTMLAnchorElement>(
      'a[href="https://rs.school/courses/javascript"]',
    );
    const logo = link?.querySelector<HTMLImageElement>('.footer__logo');
    expect(logo?.getAttribute('src')).toBe('rss-logo-new.svg');
    expect(logo?.alt).toBe('RS School');
  });

  it('opens all links in a new tab', () => {
    const links = element.querySelectorAll<HTMLAnchorElement>('.footer__link');
    expect(links.length).toBe(2);
    links.forEach((link) => expect(link.target).toBe('_blank'));
  });

  it('shows the year', () => {
    expect(element.textContent).toContain('2026');
  });
});
