import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DiffService, DiffResult } from '../../services/diff.service';
import { LlmService } from '../../services/llm.service';
import { PromptModalComponent } from '../prompt-modal/prompt-modal.component';

@Component({
  selector: 'app-code-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, PromptModalComponent],
  templateUrl: './code-editor.component.html',
  styleUrl: './code-editor.component.css'
})
export class CodeEditorComponent implements OnInit {
  originalCode = signal(`function calculateSum(a, b) {
  return a + b;
}

function greet(name) {
  console.log("Hello, " + name);
}

const numbers = [1, 2, 3, 4, 5];
let total = 0;
for (let i = 0; i < numbers.length; i++) {
  total += numbers[i];
}
console.log(total);`);

  currentCode = signal(this.originalCode());
  showPrompt = signal(false);
  generatedPrompt = signal('');
  diffResult = signal<DiffResult | null>(null);
  llmResponse = signal('');
  isAnalyzing = signal(false);
  ollamaAvailable = signal(false);
  errorMessage = signal('');
  modelStatus = signal('');
  isPreparingModel = signal(false);

  constructor(
    private diffService: DiffService,
    private llmService: LlmService
  ) {}

  async ngOnInit() {
    // Check if Ollama is running and prepare model
    await this.prepareModel();
  }

  async prepareModel() {
    this.isPreparingModel.set(true);
    this.modelStatus.set('Checking Ollama...');
    
    try {
      const isRunning = await this.llmService.checkOllamaStatus();
      
      if (!isRunning) {
        this.ollamaAvailable.set(false);
        this.modelStatus.set('Ollama not running');
        return;
      }

      // Check and download model if needed
      const ready = await this.llmService.ensureModelReady(
        (status: string, percent?: number) => {
          if (percent !== undefined) {
            this.modelStatus.set(`${status} ${percent}%`);
          } else {
            this.modelStatus.set(status);
          }
        }
      );

      this.ollamaAvailable.set(ready);
      this.modelStatus.set(ready ? 'Ready' : 'Setup failed');
    } catch (error) {
      this.ollamaAvailable.set(false);
      this.modelStatus.set('Setup failed');
    } finally {
      this.isPreparingModel.set(false);
    }
  }

  onCodeChange(newCode: string) {
    this.currentCode.set(newCode);
  }

  async analyzeWithLLM() {
    const diff = this.diffService.calculateDiff(
      this.originalCode(),
      this.currentCode()
    );
    
    this.diffResult.set(diff);
    const prompt = this.diffService.generateLLMPrompt(diff);
    this.generatedPrompt.set(prompt);
    this.llmResponse.set('');
    this.errorMessage.set('');
    this.isAnalyzing.set(true);
    this.showPrompt.set(true);

    try {
      let currentResponse = '';
      await this.llmService.generateWithStreaming(
        prompt,
        (chunk: string) => {
          currentResponse += chunk;
          this.llmResponse.set(currentResponse);
        }
      );
    } catch (error: any) {
      console.error('Error analyzing with LLM:', error);
      this.errorMessage.set(
        'Failed to connect to local LLM. Make sure Ollama is running on port 11434.'
      );
    } finally {
      this.isAnalyzing.set(false);
    }
  }

  showPromptOnly() {
    const diff = this.diffService.calculateDiff(
      this.originalCode(),
      this.currentCode()
    );
    
    this.diffResult.set(diff);
    const prompt = this.diffService.generateLLMPrompt(diff);
    this.generatedPrompt.set(prompt);
    this.llmResponse.set('');
    this.showPrompt.set(true);
  }

  closePrompt() {
    this.showPrompt.set(false);
    this.llmResponse.set('');
    this.errorMessage.set('');
  }

  resetCode() {
    this.currentCode.set(this.originalCode());
  }

  hasChanges(): boolean {
    return this.originalCode() !== this.currentCode();
  }
}

