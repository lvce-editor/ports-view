import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ Command, expect, Locator, Ports, Workspace }) => {
  await Workspace.setUri('remote-ssh://ports-test/workspace')
  await Ports.open()
  // Preserve the local row-edit fixture; SSH forwarding is covered separately.
  await Command.execute('Ports.loadContent', '')
  const firstPortRow = Locator('.PortsTableBody > .PortsTableRow').nth(0)
  const portCell0 = firstPortRow.locator('.PortsColumn').nth(1)
  await Ports.setPorts([])
  await Ports.addPort('5173')
  await expect(portCell0).toHaveText('5173')
  await expect(Ports.addressLink(0)).toHaveText('localhost:5173')
}
