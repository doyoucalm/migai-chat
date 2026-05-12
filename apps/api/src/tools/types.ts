import { z } from 'zod'

export interface ToolContext {
  accountId: string
  conversationId?: string
}

export interface ToolResult {
  success: boolean
  data: Record<string, any>
  error?: string
}

export interface ITool {
  id: string
  name: string
  category: 'sales' | 'logistics' | 'finance' | 'custom'
  getSchema(): { params: z.ZodTypeAny }
  execute(params: unknown, context: ToolContext): Promise<ToolResult>
  formatForWA(result: ToolResult): string
}
