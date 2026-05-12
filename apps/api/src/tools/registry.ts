import { toolRegistry } from './tool-registry'
import { OngkirTool } from './ongkir-tool'
import { ResiTool } from './resi-tool'

toolRegistry.register(new OngkirTool())
toolRegistry.register(new ResiTool())

export { toolRegistry }
