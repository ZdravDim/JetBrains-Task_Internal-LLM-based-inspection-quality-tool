import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DiffResult } from '../../services/diff.service';

@Component({
  selector: 'app-prompt-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './prompt-modal.component.html',
  styleUrl: './prompt-modal.component.css'
})
export class PromptModalComponent {
  @Input() prompt: string = '';
  @Input() diffResult: DiffResult | null = null;
  @Input() llmResponse: string = '';
  @Input() isAnalyzing: boolean = false;
  @Input() errorMessage: string = '';
  @Output() close = new EventEmitter<void>();

  activeTab = signal<'response' | 'prompt' | 'diff'>('response');
  copied = signal(false);

  closeModal() {
    this.close.emit();
  }

  stopPropagation(event: Event) {
    event.stopPropagation();
  }

  switchTab(tab: 'response' | 'prompt' | 'diff') {
    this.activeTab.set(tab);
  }

  async copyToClipboard() {
    try {
      await navigator.clipboard.writeText(this.prompt);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  getDiffLineClass(change: any): string {
    if (change.added) return 'line-added';
    if (change.removed) return 'line-removed';
    return 'line-unchanged';
  }
}

