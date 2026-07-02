/**
 * Auto Scroll Directive - Automatically scroll to bottom when content changes
 */

import { Directive, ElementRef, AfterViewChecked, inject } from '@angular/core';

@Directive({
  selector: '[appAutoScroll]',
  standalone: true,
})
export class AutoScrollDirective implements AfterViewChecked {
  private readonly el = inject(ElementRef);
  private lastScrollHeight = 0;

  ngAfterViewChecked(): void {
    const element = this.el.nativeElement as HTMLElement;
    const currentScrollHeight = element.scrollHeight;

    // Only auto-scroll if content has changed
    if (currentScrollHeight !== this.lastScrollHeight) {
      this.scrollToBottom();
      this.lastScrollHeight = currentScrollHeight;
    }
  }

  private scrollToBottom(): void {
    const element = this.el.nativeElement as HTMLElement;
    element.scrollTop = element.scrollHeight;
  }
}
