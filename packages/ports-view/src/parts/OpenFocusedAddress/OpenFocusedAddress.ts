import type { Port } from '../Port/Port.ts'
import type { PortsState } from '../PortsState/PortsState.ts'
import * as OpenAddress from '../OpenAddress/OpenAddress.ts'

export const openFocusedAddress = async (state: PortsState): Promise<PortsState> => {
  const { editing, focusedIndex, ports } = state
  // focusedIndex is -1 when nothing is focused
  const selected = ports[focusedIndex] as Port | undefined
  if (editing || !selected) {
    return state
  }
  return OpenAddress.openAddress(state, selected.port)
}
