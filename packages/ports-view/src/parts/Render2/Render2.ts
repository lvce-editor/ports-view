import { ViewletCommand } from '@lvce-editor/constants'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { PortsState } from '../PortsState/PortsState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as Diff2 from '../Diff2/Diff2.ts'
import * as DiffType from '../DiffType/DiffType.ts'
import * as PortsStates from '../PortsStates/PortsStates.ts'
import * as RenderCss from '../RenderCss/RenderCss.ts'
import * as RenderDom from '../RenderDom/RenderDom.ts'
import * as RenderFocus from '../RenderFocus/RenderFocus.ts'
import * as RenderFocusContext from '../RenderFocusContext/RenderFocusContext.ts'
import * as RenderIncremental from '../RenderIncremental/RenderIncremental.ts'

type Renderer = (oldState: PortsState, newState: PortsState) => RenderCommand | readonly []

const getRenderer = (diffType: number): Renderer => {
  switch (diffType) {
    case DiffType.RenderCss:
      return RenderCss.renderCss
    case DiffType.RenderDom:
      return RenderDom.renderDom
    case DiffType.RenderFocus:
      return RenderFocus.renderFocus
    case DiffType.RenderFocusContext:
      return RenderFocusContext.renderFocusContext
    case DiffType.RenderIncremental:
      return RenderIncremental.renderIncremental
    default:
      throw new Error(`Unknown diff type ${diffType}`)
  }
}

export const render2 = (uid: number, diffResult: readonly number[]): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  // An event may arrive between diff and render; include its changes in this snapshot.
  const pendingDiffs = [...new Set([...diffResult, ...Diff2.diff2(uid)])]
  const { oldState, scheduledState } = PortsStates.get(uid)
  const commands = pendingDiffs
    .map((diffType) => getRenderer(diffType)(oldState, scheduledState))
    .filter((command): command is RenderCommand => command.length > 0)
  PortsStates.set(uid, scheduledState, scheduledState)
  if (!RendererProcess.isConnected() || commands.length === 0) {
    return commands
  }
  return renderDirect(uid, commands, oldState, scheduledState)
}

const isWorkerCommand = (command: RenderCommand): boolean =>
  command[0] === ViewletCommand.SetFocusContext || command[0] === 'Viewlet.unsetAdditionalFocus'

const renderDirect = async (
  uid: number,
  commands: readonly RenderCommand[],
  oldState: PortsState,
  renderedState: PortsState,
): Promise<readonly RenderCommand[]> => {
  const workerCommands = commands.filter(isWorkerCommand)
  const processCommands = commands.filter((command) => !isWorkerCommand(command))
  try {
    const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, [...processCommands, ['Viewlet.setUid', uid, uid]])
    return [...workerCommands, ['Viewlet.commitPending', uid, transactionId]]
  } catch (error) {
    const current = PortsStates.get(uid)
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the view can be disposed while Viewlet.queueCommands is pending, so get() can return undefined here
    if (current?.oldState === renderedState) {
      PortsStates.set(uid, oldState, current.newState, current.scheduledState)
    }
    throw error
  }
}
