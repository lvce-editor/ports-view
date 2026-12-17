import type { Port } from '../Port/Port.ts'
import type { PortsState } from '../PortsState/PortsState.ts'
import * as TogglePortActive from '../TogglePortActive/TogglePortActive.ts'

export const toggleFocusedPort = (state: PortsState): PortsState | Promise<PortsState> => {
  const { editing, focusedIndex, ports } = state
  // focusedIndex is -1 when nothing is focused
  const selected = ports[focusedIndex] as Port | undefined
  if (editing || !selected) {
    return state
  }
  return TogglePortActive.togglePortActive(state, selected.port)
}
