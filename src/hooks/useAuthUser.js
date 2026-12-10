import { useSyncExternalStore } from 'react';
import { auth, subscribeAuth } from '../lib/firebase.js';

// Firebase auth là store bên ngoài → useSyncExternalStore, không cần useEffect + useState
export function useAuthUser() {
  return useSyncExternalStore(subscribeAuth, () => auth.currentUser);
}
