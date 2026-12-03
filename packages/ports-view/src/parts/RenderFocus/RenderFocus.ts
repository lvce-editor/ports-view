import { ViewletCommand } from '@lvce-editor/constants'
import type { PortsState } from '../PortsState/PortsState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export const renderFocus = (oldState: PortsState, newState: PortsState): RenderCommand | readonly [] => {
  if (oldState.editing === newState.editing) {
    return []
  }
  const selector = newState.editing ? '.AddPortInput' : '.Ports'
  return [ViewletCommand.FocusSelector, newState.uid, selector]
}
