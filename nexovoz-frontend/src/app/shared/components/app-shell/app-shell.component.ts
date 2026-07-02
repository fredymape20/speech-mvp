/**
 * App Shell - Main layout component with navigation and router-outlet
 */

import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="app-shell">
      <header class="header">
        <div class="container">
          <nav class="nav">
            <div class="logo">
              <h1>NexoVoz</h1>
            </div>
            <ul class="nav-links">
              <li>
                <a routerLink="/assistant" routerLinkActive="active">Asistente</a>
              </li>
              <li>
                <a routerLink="/history" routerLinkActive="active">Historial</a>
              </li>
              <li>
                <a routerLink="/settings" routerLinkActive="active">Configuración</a>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main class="main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styleUrls: ['./app-shell.component.scss'],
})
export class AppShellComponent {}
