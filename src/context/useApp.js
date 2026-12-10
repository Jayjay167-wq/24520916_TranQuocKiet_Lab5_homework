import { use } from 'react';
import { AppStateContext, AppDispatchContext } from './AppContexts.js';

export function useAppState() {
  const state = use(AppStateContext);
  if (state === null) throw new Error('useAppState phải nằm trong <AppProvider>');
  return state;
}

export function useAppDispatch() {
  const dispatch = use(AppDispatchContext);
  if (dispatch === null) throw new Error('useAppDispatch phải nằm trong <AppProvider>');
  return dispatch;
}
