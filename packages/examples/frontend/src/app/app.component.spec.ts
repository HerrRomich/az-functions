import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideScopedTranslateService } from '@fleet/shared/scoped-translations/scoped-translate.providers';
import { RouterSupportService } from '@fleet/shared/services';
import { provideTranslateService } from '@ngx-translate/core';
import { mock, MockProxy } from 'vitest-mock-extended';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let mockRouterSupportService: MockProxy<RouterSupportService>;

  beforeEach(async () => {
    mockRouterSupportService = mock<RouterSupportService>();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideTranslateService(),
        provideScopedTranslateService(),
      ],
    }).compileComponents();
    TestBed.overrideComponent(AppComponent, {
      set: {
        providers: [{ provide: RouterSupportService, useValue: mockRouterSupportService }],
      },
    });
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1.title')?.textContent).toContain('app.title');
  });
});
