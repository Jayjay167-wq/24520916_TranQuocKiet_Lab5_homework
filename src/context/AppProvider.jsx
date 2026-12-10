import { useEffect, useReducer } from 'react';
import { appReducer, initialState } from './appReducer.js';
import { AppStateContext, AppDispatchContext } from './AppContexts.js';
import { MOCK_EVIDENCE } from '../data/evidence.js';

const init = (s) => ({ ...s, evidenceList: MOCK_EVIDENCE });

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState, init);

  // Đồng bộ hệ thống ngoài (DOM), không phải derived state
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext value={state}>
      <AppDispatchContext value={dispatch}>{children}</AppDispatchContext>
    </AppStateContext>
  );
}
