import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

export interface LLMResponse {
  response: string;
  done: boolean;
}

export interface StreamChunk {
  content: string;
  done: boolean;
}

export interface ModelStatus {
  isAvailable: boolean;
  isDownloading: boolean;
  downloadProgress: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LlmService {
  private ollamaUrl = 'http://localhost:11434/api/generate';
  private defaultModel = 'tinyllama';

  constructor(private http: HttpClient) {}

  /**
   * Call local Ollama API with streaming support
   */
  async generateWithStreaming(prompt: string, onChunk: (chunk: string) => void): Promise<string> {
    try {
      const response = await fetch(this.ollamaUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.defaultModel,
          prompt: prompt,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';

      if (!reader) {
        throw new Error('No response body reader available');
      }

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const json = JSON.parse(line);
            if (json.response) {
              fullResponse += json.response;
              onChunk(json.response);
            }
          } catch (e) {
            // Skip invalid JSON lines
            console.warn('Failed to parse chunk:', line);
          }
        }
      }

      return fullResponse;
    } catch (error) {
      console.error('Error calling Ollama:', error);
      throw error;
    }
  }

  /**
   * Check if Ollama is running and accessible
   */
  async checkOllamaStatus(): Promise<boolean> {
    try {
      const baseUrl = this.ollamaUrl.replace('/api/generate', '');
      const response = await fetch(`${baseUrl}/api/tags`, {
        method: 'GET',
      });
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get available models from Ollama
   */
  async getAvailableModels(): Promise<string[]> {
    try {
      const baseUrl = this.ollamaUrl.replace('/api/generate', '');
      const response = await fetch(`${baseUrl}/api/tags`);
      if (!response.ok) {
        return [];
      }
      const data = await response.json();
      return data.models?.map((m: any) => m.name) || [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Check if the default model is available
   */
  async isModelAvailable(): Promise<boolean> {
    const models = await this.getAvailableModels();
    return models.some(model => model.includes(this.defaultModel));
  }

  /**
   * Pull a model from Ollama (downloads if not present)
   */
  async pullModel(
    modelName: string, 
    onProgress?: (status: string, percent?: number) => void
  ): Promise<void> {
    const baseUrl = this.ollamaUrl.replace('/api/generate', '');
    const response = await fetch(`${baseUrl}/api/pull`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: modelName,
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to pull model: ${response.status}`);
    }

    // Stream the pull progress
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) return;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n').filter(line => line.trim());
      
      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          if (json.status && onProgress) {
            const percent = json.completed && json.total 
              ? Math.round((json.completed / json.total) * 100)
              : undefined;
            onProgress(json.status, percent);
          }
        } catch (e) {
          // Skip invalid JSON
        }
      }
    }
  }

  /**
   * Ensure model is ready (download if needed)
   */
  async ensureModelReady(onProgress?: (status: string, percent?: number) => void): Promise<boolean> {
    try {
      // Check if Ollama is running
      const isRunning = await this.checkOllamaStatus();
      if (!isRunning) {
        throw new Error('Ollama is not running');
      }

      // Check if model exists
      const modelExists = await this.isModelAvailable();
      if (modelExists) {
        return true;
      }

      // Download the model
      if (onProgress) {
        onProgress('Downloading model...', 0);
      }
      
      await this.pullModel(this.defaultModel, onProgress);
      
      if (onProgress) {
        onProgress('Model ready!', 100);
      }
      
      return true;
    } catch (error) {
      console.error('Error ensuring model ready:', error);
      return false;
    }
  }
}

