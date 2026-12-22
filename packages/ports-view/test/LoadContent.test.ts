import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'
import * as PortsStates from '../src/parts/PortsStates/PortsStates.ts'
import { createTestState } from '../src/parts/TestState/TestState.ts'

test('loads port 3000 and its Codespaces forwarded URL from the workspace provider', async () => {
  using rpc = RendererWorker.registerMockRpc({
    'Application.executeForView': async () => [
      {
        active: true,
        forwardedAddress: 'https://test-space-3000.app.github.dev/',
        origin: 'devcontainer.json',
        port: 3000,
        runningProcess: '',
      },
    ],
  })
  const result = await loadContent(createTestState(), 'codespaces://test-space/workspaces/app')
  expect(result.ports).toStrictEqual([expect.objectContaining({ forwardedAddress: 'https://test-space-3000.app.github.dev/', port: 3000 })])
  expect(rpc.invocations).toStrictEqual([['Application.executeForView', 1, 'PortProvider.getPorts', 'codespaces://test-space/workspaces/app']])
})

test('clears remote ports when changing to a workspace without providers', async () => {
  using rpc = RendererWorker.registerMockRpc({ 'Application.executeForView': async () => [] })
  const state = createTestState({
    ports: [{ active: true, forwardedAddress: 'https://test-space-3000.app.github.dev/', origin: '', port: 3000, runningProcess: '' }],
  })
  const local = await loadContent(state, 'file:///app')
  const closed = await loadContent(state, '')
  expect(local.ports).toStrictEqual([])
  expect(closed.ports).toStrictEqual([])
  expect(rpc.invocations).toHaveLength(1)
})

test('reports provider failures', async () => {
  using rpc = RendererWorker.registerMockRpc({
    'Application.executeForView': async () => {
      throw new Error('disconnected')
    },
  })
  await expect(loadContent(createTestState(), 'codespaces://test-space/app')).rejects.toThrow('disconnected')
  expect(rpc.invocations).toHaveLength(1)
})

test('late remote results cannot restore ports after a workspace change', async () => {
  const { promise, resolve } =
    Promise.withResolvers<readonly { active: boolean; forwardedAddress: string; origin: string; port: number; runningProcess: string }[]>()
  using rpc = RendererWorker.registerMockRpc({ 'Application.executeForView': () => promise })
  const state = createTestState()
  const { uid } = state
  PortsStates.set(uid, state, state)
  try {
    const pending = loadContent(state, 'codespaces://old/app')
    const closed = await loadContent(state, '')
    PortsStates.set(uid, state, closed)
    resolve([{ active: true, forwardedAddress: 'https://old-3000.app.github.dev/', origin: 'devcontainer.json', port: 3000, runningProcess: '' }])
    expect(await pending).toBe(closed)
    expect(rpc.invocations).toHaveLength(1)
  } finally {
    PortsStates.dispose(uid)
  }
})
