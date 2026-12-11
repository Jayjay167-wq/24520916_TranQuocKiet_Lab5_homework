import { describe, it, expect } from 'vitest';
import { appReducer, initialState, ACTIONS } from './appReducer.js';

const deepFreeze = (o) => {
  Object.values(o).forEach((v) => v && typeof v === 'object' && deepFreeze(v));
  return Object.freeze(o);
};

const base = () =>
  deepFreeze({
    ...initialState,
    evidenceList: [{ _id: 'e1', tag: 'aimbot', player: 'p1' }],
    currentPage: 3,
  });

describe('appReducer', () => {
  it('không mutate state cũ (frozen) với mọi action', () => {
    const s = base();
    const snap = JSON.stringify(s);
    const actions = [
      { type: ACTIONS.TOGGLE_THEME },
      { type: ACTIONS.SET_THEME, payload: 'light' },
      { type: ACTIONS.SET_TAB, payload: 'reels' },
      { type: ACTIONS.SET_EVIDENCE, payload: [{ _id: 'e2' }] },
      { type: ACTIONS.SET_FILTER, payload: 'wallhack' },
      { type: ACTIONS.SET_PAGE, payload: 2 },
      { type: ACTIONS.SET_PAGE_SIZE, payload: 12 },
    ];
    actions.forEach((a) => {
      const next = appReducer(s, a);
      expect(next).not.toBe(s);
    });
    expect(JSON.stringify(s)).toBe(snap);
  });

  it('SET_EVIDENCE copy mảng, không giữ reference payload', () => {
    const list = [{ _id: 'e9' }];
    const next = appReducer(base(), { type: ACTIONS.SET_EVIDENCE, payload: list });
    expect(next.evidenceList).toEqual(list);
    expect(next.evidenceList).not.toBe(list);
  });

  it('TOGGLE_THEME đảo đúng chiều', () => {
    const s = appReducer(base(), { type: ACTIONS.TOGGLE_THEME });
    expect(s.theme).toBe('light');
    expect(appReducer(s, { type: ACTIONS.TOGGLE_THEME }).theme).toBe('dark');
  });

  it('SET_FILTER reset về trang 1', () => {
    const s = appReducer(base(), { type: ACTIONS.SET_FILTER, payload: 'wallhack' });
    expect(s).toMatchObject({ filterTag: 'wallhack', currentPage: 1 });
  });

  it('SET_PAGE không cho < 1', () => {
    expect(appReducer(base(), { type: ACTIONS.SET_PAGE, payload: 0 }).currentPage).toBe(1);
  });

  it('action lạ trả về đúng state cũ', () => {
    const s = base();
    expect(appReducer(s, { type: 'UNKNOWN' })).toBe(s);
  });

  it('APPEND_MESSAGE thêm tin mới, bỏ qua trùng _id', () => {
    const s0 = deepFreeze({ ...initialState, messages: [{ _id: 'm1', text: 'a' }] });
    const s1 = appReducer(s0, { type: ACTIONS.APPEND_MESSAGE, payload: { _id: 'm2', text: 'b' } });
    expect(s1.messages.map((m) => m._id)).toEqual(['m1', 'm2']);
    expect(s0.messages).toHaveLength(1);
    expect(appReducer(s1, { type: ACTIONS.APPEND_MESSAGE, payload: { _id: 'm2' } })).toBe(s1);
  });

  it('APPEND_MESSAGE bỏ tin của room khác', () => {
    const s0 = deepFreeze({ ...initialState });
    const next = appReducer(s0, { type: ACTIONS.APPEND_MESSAGE, payload: { _id: 'x', roomId: 'other' } });
    expect(next).toBe(s0);
  });

  it('SET_ROOM đổi room thì xoá messages cũ', () => {
    const s0 = deepFreeze({ ...initialState, messages: [{ _id: 'm1' }] });
    const next = appReducer(s0, { type: ACTIONS.SET_ROOM, payload: 'hen-ho-nhung-khong-yeu' });
    expect(next).toMatchObject({ roomId: 'hen-ho-nhung-khong-yeu', messages: [] });
  });
});
