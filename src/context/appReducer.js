export const ACTIONS = Object.freeze({
  TOGGLE_THEME: 'TOGGLE_THEME',
  SET_THEME: 'SET_THEME',
  SET_TAB: 'SET_TAB',
  SET_EVIDENCE: 'SET_EVIDENCE',
  SET_FILTER: 'SET_FILTER',
  SET_PAGE: 'SET_PAGE',
  SET_PAGE_SIZE: 'SET_PAGE_SIZE',
  SET_ROOM: 'SET_ROOM',
  SET_MESSAGES: 'SET_MESSAGES',
  APPEND_MESSAGE: 'APPEND_MESSAGE',
});

export const initialState = Object.freeze({
  theme: 'dark',
  activeTab: 'evidence',
  evidenceList: [],
  filterTag: 'all',
  currentPage: 1,
  pageSize: 6,
  roomId: 'appeal-hub',
  messages: [],
});

export function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.TOGGLE_THEME:
      return { ...state, theme: state.theme === 'dark' ? 'light' : 'dark' };
    case ACTIONS.SET_THEME:
      return { ...state, theme: action.payload };
    case ACTIONS.SET_TAB:
      return { ...state, activeTab: action.payload };
    case ACTIONS.SET_EVIDENCE:
      return { ...state, evidenceList: [...action.payload], currentPage: 1 };
    case ACTIONS.SET_FILTER:
      return { ...state, filterTag: action.payload, currentPage: 1 };
    case ACTIONS.SET_PAGE:
      return { ...state, currentPage: Math.max(1, Number(action.payload) || 1) };
    case ACTIONS.SET_PAGE_SIZE:
      return { ...state, pageSize: Math.max(1, Number(action.payload) || 1), currentPage: 1 };
    case ACTIONS.SET_ROOM:
      return state.roomId === action.payload ? state : { ...state, roomId: action.payload, messages: [] };
    case ACTIONS.SET_MESSAGES:
      return { ...state, messages: [...action.payload] };
    case ACTIONS.APPEND_MESSAGE: {
      const msg = action.payload;
      // Bỏ tin khác room hoặc trùng _id (Pusher có thể giao lại)
      if (msg.roomId && msg.roomId !== state.roomId) return state;
      if (state.messages.some((m) => m._id === msg._id)) return state;
      return { ...state, messages: [...state.messages, msg] };
    }
    default:
      return state;
  }
}
