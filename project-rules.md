# project-rules.md — Lab 5 (MSSV 24520916)

## Stack (cố định version)
- Frontend: React 19 + Vite. Không class component, không thư viện deprecated (react-ticker, MUI v4, styled-components, phosphor-react).
- Backend: Express 5 (async handler, không cần try/catch bọc `next`), Mongoose 8 (không `useNewUrlParser`, `useUnifiedTopology`, callback API).
- Firebase v10+ **modular** (`import { getAuth } from 'firebase/auth'`), không `firebase/compat`.

## State & React
- Global state: `useReducer` + reducer **thuần** (không mutate, không side effect), tách `StateContext` / `DispatchContext`.
- **Không dùng `useEffect` cho derived state** (filter, pagination, count…) → tính trong render / `useMemo`.
- `useEffect` chỉ cho đồng bộ hệ thống ngoài (socket, observer, DOM) và **luôn có cleanup**.
- List: `key={item._id}`, không dùng index.

## Bảo mật
- Mọi secret (Mongo URI, Pusher secret, Firebase admin key…) để trong `.env`, chỉ commit `.env.example`.
- Biến client phải có prefix `VITE_` và không chứa secret server.

## Quy trình
- Mỗi task trong `TASK_DECOMPOSITION.md` = 1 commit: `feat(exN-tM): ...`.
- Lỗi AI sinh ra → ghi ngay vào `AI_FAILURE_AUDIT.md`.
