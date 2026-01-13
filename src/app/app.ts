// app.ts - Versión corregida
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Importar así si chat.ts está en la misma carpeta
import { ChatComponent } from './chat';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ChatComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  title = 'Chat Angular';
  version = '1.0.0';
}