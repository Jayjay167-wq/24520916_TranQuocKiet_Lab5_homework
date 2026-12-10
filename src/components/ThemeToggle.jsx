import { memo } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAppDispatch } from '../context/useApp.js';
import { ACTIONS } from '../context/appReducer.js';

// Chỉ dùng dispatch → không re-render khi state đổi. Icon đổi bằng CSS theo [data-theme].
function ThemeToggle() {
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Đổi giao diện sáng / tối"
      onClick={() => dispatch({ type: ACTIONS.TOGGLE_THEME })}
    >
      <Moon className="icon-dark" aria-hidden="true" size={20} />
      <Sun className="icon-light" aria-hidden="true" size={20} />
    </button>
  );
}

export default memo(ThemeToggle);
