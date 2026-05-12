import type { ITool } from './types'

class ToolRegistry {
  private tools = new Map<string, ITool>()

  register(tool: ITool) {
    this.tools.set(tool.id, tool)
  }

  get(id: string): ITool | undefined {
    return this.tools.get(id)
  }

  list(): ITool[] {
    return Array.from(this.tools.values())
  }
}

export const toolRegistry = new ToolRegistry()
