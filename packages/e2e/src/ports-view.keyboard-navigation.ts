import type { Test } from '@lvce-editor/test-with-playwright'

// Requires the Ports.getKeyBindings worker configuration and a focus-capable Ports page-object action in the test app. The current test-worker Locator.click() dispatches a click but leaves document.body active, and it does not expose Locator.focus().
export const skip = 1
export const test: Test = async ({ Command, expect, KeyBoard, Locator, Ports, Workspace }) => {
  await Workspace.setUri('remote-ssh://ports-test/workspace')
  await Ports.open()
  // Preserve the local row-edit fixture; SSH forwarding is covered separately.
  await Command.execute('Ports.loadContent', '')
  const firstPortRow = Locator('.PortsTableBody > .PortsTableRow').nth(0)
  const portCell0 = firstPortRow.locator('.PortsColumn').nth(1)
  await Ports.setPorts([
    { active: true, forwardedAddress: 'localhost:3000', origin: 'User Forwarded', port: 3000, runningProcess: '' },
    { active: true, forwardedAddress: 'localhost:5173', origin: 'User Forwarded', port: 5173, runningProcess: '' },
  ])
  const ports = Ports.root()
  // eslint-disable-next-line e2e/no-direct-click -- Focus the table through the Ports page object locator.
  await ports.click()
  await expect(ports).toBeFocused()
  const focused = Locator('.PortsTableRow.Focused > .PortsColumn').nth(1)
  await KeyBoard.press('ArrowDown')
  await expect(focused).toHaveText('3000')
  await KeyBoard.press('ArrowDown')
  await expect(focused).toHaveText('5173')
  await KeyBoard.press('ArrowUp')
  await expect(focused).toHaveText('3000')
  await KeyBoard.press('End')
  await expect(focused).toHaveText('5173')
  await KeyBoard.press('Home')
  await expect(focused).toHaveText('3000')
  await KeyBoard.press('Space')
  await expect(Ports.statusButton(0)).toHaveAttribute('aria-label', 'Port 3000 is inactive')
  await KeyBoard.press('Delete')
  const portColumn = portCell0
  await expect(portColumn).toHaveText('5173')
  await KeyBoard.press('Backspace')
  const rows = Ports.rows()
  await expect(rows).toHaveCount(0)
  await KeyBoard.press('a')
  const input = Ports.addInput()
  await expect(input).toBeVisible()
  // eslint-disable-next-line e2e/no-direct-click -- Focus the input through the Ports page object locator.
  await input.click()
  await input.type('3000')
  await KeyBoard.press('Backspace')
  await expect(input).toHaveValue('300')
  await KeyBoard.press('Escape')
  await expect(input).toBeHidden()
  // eslint-disable-next-line e2e/no-direct-click -- Focus the table through the Ports page object locator.
  await ports.click()
  await KeyBoard.press('Shift+A')
  await expect(input).toBeVisible()
}
