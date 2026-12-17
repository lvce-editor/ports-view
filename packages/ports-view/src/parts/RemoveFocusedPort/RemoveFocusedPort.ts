import type { Port } from '../Port/Port.ts'
import type { PortsState } from '../PortsState/PortsState.ts'
import * as RemovePort from '../RemovePort/RemovePort.ts'

export const removeFocusedPort = (state: PortsState): PortsState | Promise<PortsState> => {
  const { editing, focusedIndex, ports } = state
  // focusedIndex is -1 when nothing is focused
  const selected = ports[focusedIndex] as Port | undefined
  if (editing || !selected) {
    return state
  }
  return RemovePort.removePort(state, selected.port)
}
