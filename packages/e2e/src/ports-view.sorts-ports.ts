import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, Locator, Ports, Workspace }) => {
  await Workspace.setUri('remote-ssh://ports-test/workspace')
  await Ports.open()
  const firstPortRow = Locator('.PortsTableBody > .PortsTableRow[aria-rowindex="2"]')
  const portCell0 = firstPortRow.locator('.PortsColumn').nth(1)
  const secondPortRow = Locator('.PortsTableBody > .PortsTableRow[aria-rowindex="3"]')
  const portCell1 = secondPortRow.locator('.PortsColumn').nth(1)
  const thirdPortRow = Locator('.PortsTableBody > .PortsTableRow[aria-rowindex="4"]')
  const portCell2 = thirdPortRow.locator('.PortsColumn').nth(1)
  await Ports.setPorts([
    { active: true, forwardedAddress: 'localhost:9000', origin: 'User Forwarded', port: 9000, runningProcess: '' },
    { active: true, forwardedAddress: 'localhost:3000', origin: 'User Forwarded', port: 3000, runningProcess: '' },
    { active: true, forwardedAddress: 'localhost:5173', origin: 'User Forwarded', port: 5173, runningProcess: '' },
  ])
  await expect(portCell0).toHaveText('3000')
  await expect(portCell1).toHaveText('5173')
  await expect(portCell2).toHaveText('9000')
}
