// Every modal in the app is registered here, keyed by name. Dialogs and sheets portal into #modal-root.
export const modals = {} as const

export type ModalName = keyof typeof modals
