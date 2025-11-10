import { Injectable } from '@angular/core';
import * as Diff from 'diff';

export interface DiffResult {
  oldCode: string;
  newCode: string;
  unifiedDiff: string;
  changes: Diff.Change[];
}

@Injectable({
  providedIn: 'root'
})
export class DiffService {
  
  calculateDiff(oldCode: string, newCode: string): DiffResult {
    const changes = Diff.diffLines(oldCode, newCode);
    const unifiedDiff = this.generateUnifiedDiff(oldCode, newCode);
    
    return {
      oldCode,
      newCode,
      unifiedDiff,
      changes
    };
  }

  private generateUnifiedDiff(oldCode: string, newCode: string): string {
    return Diff.createPatch('code', oldCode, newCode, 'Original', 'Modified');
  }

  generateLLMPrompt(diffResult: DiffResult): string {
    const prompt = `As a Senior Software Engineer, please analyze the following code changes and provide insights:

## Original Code:
\`\`\`
${diffResult.oldCode}
\`\`\`

## Modified Code:
\`\`\`
${diffResult.newCode}
\`\`\`

## Unified Diff:
\`\`\`diff
${diffResult.unifiedDiff}
\`\`\`

Please review these changes and provide:
1. A summary of what was changed
2. The purpose/intent of these modifications
3. Any potential issues or improvements you notice
4. Best practices recommendations if applicable`;

    return prompt;
  }
}

