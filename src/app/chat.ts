import { Component, OnInit, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css'
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  
  // Señales reactivas
  messages = signal<ChatMessage[]>([]);
  newMessage = '';
  isTyping = signal(false);
  onlineUsers = signal(1);
  
  // Estado del chat
  private messageIdCounter = 0;
  private botResponses = [
    "¡Hola! ¿En qué puedo ayudarte?",
    "Interesante, cuéntame más.",
    "Entiendo tu punto. ¿Qué opinas?",
    "Gracias por compartir eso conmigo.",
    "¿Has considerado otra perspectiva?",
    "Eso suena genial. ¿Cómo te sientes al respecto?",
    "Continúa, te escucho atentamente.",
    "Comprendo. ¿Hay algo más que quieras agregar?",
    "¡Excelente observación!",
    "¿Qué te llevó a esa conclusión?"
  ];
  
  ngOnInit() {
    this.loadMessages();
    this.simulateUserJoin();
  }
  
  ngAfterViewChecked() {
    this.scrollToBottom();
  }
  
  // Enviar mensaje
  sendMessage() {
    const message = this.newMessage.trim();
    if (!message) return;
    
    // Crear mensaje del usuario
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-${++this.messageIdCounter}`,
      content: message,
      sender: 'user',
      timestamp: new Date(),
      status: 'sent'
    };
    
    // Agregar al historial
    this.messages.update(prev => [...prev, userMessage]);
    this.newMessage = '';
    
    // Guardar en localStorage
    this.saveMessages();
    
    // Simular que el bot está escribiendo
    this.simulateBotResponse(message);
  }
  
  // Simular respuesta del bot
  private simulateBotResponse(userMessage: string) {
    this.isTyping.set(true);
    
    // Tiempo aleatorio entre 1 y 2 segundos
    const delay = 1000 + Math.random() * 1000;
    
    setTimeout(() => {
      const randomResponse = this.botResponses[
        Math.floor(Math.random() * this.botResponses.length)
      ];
      
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}-${++this.messageIdCounter}`,
        content: randomResponse,
        sender: 'bot',
        timestamp: new Date(),
        status: 'read'
      };
      
      this.messages.update(prev => [...prev, botMessage]);
      this.isTyping.set(false);
      this.saveMessages();
    }, delay);
  }
  
  // Simular usuarios uniéndose
  private simulateUserJoin() {
    setInterval(() => {
      const shouldAddUser = Math.random() > 0.7;
      if (shouldAddUser) {
        const newCount = this.onlineUsers() + 1;
        this.onlineUsers.set(newCount);
        
        // Volver a 1 después de un tiempo
        setTimeout(() => {
          if (this.onlineUsers() > 1) {
            this.onlineUsers.set(this.onlineUsers() - 1);
          }
        }, 5000);
      }
    }, 10000);
  }
  
  // Limpiar chat
  clearChat() {
    if (confirm('¿Estás seguro de que quieres borrar todo el historial del chat?')) {
      this.messages.set([]);
      localStorage.removeItem('chat_messages');
      localStorage.removeItem('chat_message_id');
    }
  }
  
  // Formatear hora
  formatTime(date: Date): string {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  // Formatear fecha
  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  // Auto-resize para textarea
  autoResize(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }
  
  // Manejar tecla Enter
  handleKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
  
  // Scroll al final
  private scrollToBottom() {
    try {
      this.messagesContainer.nativeElement.scrollTop = 
        this.messagesContainer.nativeElement.scrollHeight;
    } catch (err) {
      console.error('Error al hacer scroll:', err);
    }
  }
  
  // Persistencia
  private saveMessages() {
    localStorage.setItem('chat_messages', JSON.stringify(this.messages()));
    localStorage.setItem('chat_message_id', this.messageIdCounter.toString());
  }
  
  private loadMessages() {
    const saved = localStorage.getItem('chat_messages');
    const savedId = localStorage.getItem('chat_message_id');
    
    if (saved) {
      const messages = JSON.parse(saved);
      // Convertir string dates a Date objects
      const parsedMessages = messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
      this.messages.set(parsedMessages);
    }
    
    if (savedId) {
      this.messageIdCounter = parseInt(savedId, 10);
    }
  }
}