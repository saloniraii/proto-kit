// Stub redux helpers for proto-kit app-shell. Projects wire real store slices.
import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux"

export type AppDispatch = ReturnType<typeof useDispatch>
export type DesignerDispatch = AppDispatch
export type AppThunk<Return = void> = (
  dispatch: AppDispatch,
  getState: () => unknown,
) => Return
export type DesignerAppThunk<Return = void> = AppThunk<Return>

export const useTypedDispatch = () => useDispatch<AppDispatch>()
export const useDesignerDispatch = () => useDispatch<DesignerDispatch>()

export const useCoreSelector: TypedUseSelectorHook<Record<string, unknown>> = useSelector
export const useDesignerSelector: TypedUseSelectorHook<Record<string, unknown>> = useSelector
