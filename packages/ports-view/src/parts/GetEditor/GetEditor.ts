import { text, type VirtualDomNode, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { PortsState } from '../PortsState/PortsState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as GetErrorDom from '../GetErrorDom/GetErrorDom.ts'
import * as PortsStrings from '../PortsStrings/PortsStrings.ts'

const cancelButton: VirtualDomNode = {
  childCount: 1,
  className: 'CancelAddPortButton',
  onClick: DomEventListenerFunctions.HandleCancelAddPort,
  type: VirtualDomElements.Button,
}

const getPortInputDom = (addPortValue: string): readonly VirtualDomNode[] => {
  return [
    {
      ariaLabel: PortsStrings.portNumber(),
      childCount: 0,
      className: ClassNames.AddPortInput,
      inputMode: 'numeric',
      // Focus moving from the table into this input blurs the table, which clears the table's focus context.
      // Reporting the input's own focus restores the add-port context so Enter reaches submitAddPort.
      onBlur: DomEventListenerFunctions.HandleBlur,
      onFocus: DomEventListenerFunctions.HandleFocus,
      onInput: DomEventListenerFunctions.HandleAddPortInput,
      placeholder: PortsStrings.portNumber(),
      type: VirtualDomElements.Input,
      value: addPortValue,
    },
  ]
}

const getButtonsDom = (addPortValue: string): readonly VirtualDomNode[] => {
  return [
    {
      childCount: 1,
      className: ClassNames.AddPortButton,
      disabled: addPortValue.length === 0,
      onClick: DomEventListenerFunctions.HandleSubmitAddPort,
      type: VirtualDomElements.Button,
    },
    text(PortsStrings.add()),
    cancelButton,
    text(PortsStrings.cancel()),
  ]
}

export const getEditor = (state: PortsState): readonly VirtualDomNode[] => {
  const { addPortError, addPortValue } = state
  return [
    {
      childCount: addPortError ? 4 : 3,
      className: ClassNames.AddPortEditor,
      type: VirtualDomElements.Div,
    },
    ...getPortInputDom(addPortValue),
    ...getButtonsDom(addPortValue),
    ...GetErrorDom.getErrorDom(addPortError),
  ]
}
