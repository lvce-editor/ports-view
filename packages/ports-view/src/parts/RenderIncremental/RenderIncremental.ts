import { ViewletCommand } from '@lvce-editor/constants'
import { diffTree } from '@lvce-editor/virtual-dom-worker'
import type { PortsState } from '../PortsState/PortsState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as GetPortsVirtualDom from '../GetPortsVirtualDom/GetPortsVirtualDom.ts'

export const renderIncremental = (oldState: PortsState, newState: PortsState): RenderCommand => {
  const oldDom = GetPortsVirtualDom.getPortsVirtualDom(oldState)
  const newDom = GetPortsVirtualDom.getPortsVirtualDom(newState)
  return [ViewletCommand.SetPatches, newState.uid, diffTree(oldDom, newDom)]
}
