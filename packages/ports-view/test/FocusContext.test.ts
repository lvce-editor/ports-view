import { afterEach, expect, test } from '@jest/globals'
import { ViewletCommand } from '@lvce-editor/constants'
import { startAddPort, cancelAddPort } from '../src/parts/AddPortEditor/AddPortEditor.ts'
import { create } from '../src/parts/Create/Create.ts'
import { diff2 } from '../src/parts/Diff2/Diff2.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'
import { handleBlur } from '../src/parts/HandleBlur/HandleBlur.ts'
import { handleFocus } from '../src/parts/HandleFocus/HandleFocus.ts'
import * as PortsStates from '../src/parts/PortsStates/PortsStates.ts'
import { render2 } from '../src/parts/Render2/Render2.ts'
import { renderFocus } from '../src/parts/RenderFocus/RenderFocus.ts'
import { renderFocusContext } from '../src/parts/RenderFocusContext/RenderFocusContext.ts'
import { createTestState } from '../src/parts/TestState/TestState.ts'
import * as WhenExpression from '../src/parts/WhenExpression/WhenExpression.ts'

afterEach(() => {
  for (const uid of [88, 89, 90, 91]) {
    PortsStates.dispose(uid)
  }
})

test('enables ports shortcuts when the table receives focus', () => {
  create(88, '', 0, 0, 800, 160, 1, '')
  const oldState = { ...PortsStates.get(88).newState, loaded: true }
  const newState = handleFocus(oldState)
  PortsStates.set(88, oldState, newState)
  expect(diff2(88)).toStrictEqual([DiffType.RenderFocusContext])
  expect(render2(88, diff2(88))).toStrictEqual([[ViewletCommand.SetFocusContext, 88, WhenExpression.FocusPorts]])
})

test('disables table shortcuts while adding a port', () => {
  const state = createTestState({ focused: true })
  expect(renderFocusContext(state, { ...state, editing: true })).toStrictEqual([ViewletCommand.SetFocusContext, 1, WhenExpression.FocusPortsAddPort])
  expect(renderFocusContext({ ...state, editing: true }, state)).toStrictEqual([ViewletCommand.SetFocusContext, 1, WhenExpression.FocusPorts])
})

test('switches to the add port context when the editor opens while the table is focused', () => {
  create(89, '', 0, 0, 800, 160, 1, '')
  const oldState = { ...PortsStates.get(89).newState, focused: true, loaded: true }
  PortsStates.set(89, oldState, oldState)
  const newState = startAddPort(oldState)
  PortsStates.set(89, oldState, newState)
  expect(diff2(89)).toContain(DiffType.RenderFocusContext)
  expect(render2(89, diff2(89))).toContainEqual([ViewletCommand.SetFocusContext, 89, WhenExpression.FocusPortsAddPort])
})

test('keeps the add port context when focus moves from the table into the editor input', () => {
  create(91, '', 0, 0, 800, 160, 1, '')
  const oldState = { ...PortsStates.get(91).newState, focused: true, loaded: true }
  PortsStates.set(91, oldState, oldState)
  const editingState = startAddPort(oldState)
  PortsStates.set(91, oldState, editingState)
  expect(render2(91, diff2(91))).toContainEqual([ViewletCommand.SetFocusContext, 91, WhenExpression.FocusPortsAddPort])
  // The table blurs as focus moves into the input, then the input reports its own focus.
  const blurredState = handleBlur(editingState)
  PortsStates.set(91, editingState, blurredState)
  expect(render2(91, diff2(91))).toContainEqual(['Viewlet.unsetAdditionalFocus', 91, WhenExpression.FocusPortsAddPort])
  const inputFocusedState = handleFocus(blurredState)
  PortsStates.set(91, blurredState, inputFocusedState)
  expect(render2(91, diff2(91))).toContainEqual([ViewletCommand.SetFocusContext, 91, WhenExpression.FocusPortsAddPort])
})

test('restores the ports context when the editor closes while the table is focused', () => {
  create(90, '', 0, 0, 800, 160, 1, '')
  const oldState = { ...PortsStates.get(90).newState, editing: true, focused: true, loaded: true }
  PortsStates.set(90, oldState, oldState)
  const newState = cancelAddPort(oldState)
  PortsStates.set(90, oldState, newState)
  expect(diff2(90)).toContain(DiffType.RenderFocusContext)
  expect(render2(90, diff2(90))).toContainEqual([ViewletCommand.SetFocusContext, 90, WhenExpression.FocusPorts])
})

test('moves focus to the editor and back to the ports table', () => {
  const state = createTestState()
  expect(renderFocus(state, { ...state, editing: true })).toStrictEqual([ViewletCommand.FocusSelector, 1, '.AddPortInput'])
  expect(renderFocus({ ...state, editing: true }, state)).toStrictEqual([ViewletCommand.FocusSelector, 1, '.Ports'])
})

test('removes only the ports context when the table loses focus', () => {
  const state = createTestState()
  expect(renderFocusContext(state, state)).toStrictEqual(['Viewlet.unsetAdditionalFocus', 1, WhenExpression.FocusPorts])
})

test('clears the editing context when the editor loses focus', () => {
  const state = createTestState({ editing: true })
  expect(renderFocusContext(state, { ...state, focused: false })).toStrictEqual(['Viewlet.unsetAdditionalFocus', 1, WhenExpression.FocusPortsAddPort])
})
