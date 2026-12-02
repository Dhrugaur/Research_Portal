import { createContext, useContext, useState, useCallback } from 'react';

const STORAGE_KEY = 'rp_selected_role';
const VALID_ROLES = new Set(['student', 'evaluator', 'admin']);

function readStoredRole() {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY);
    return VALID_ROLES.has(value) ? value : null;
  } catch {
    return null;
  }
}

export function getRoleHomePath(role) {
  switch (role) {
    case 'student':
      return '/student';
    case 'evaluator':
      return '/evaluator';
    case 'admin':
      return '/admin';
    default:
      return '/';
  }
}

const RoleContext = createContext(null);

export function RoleProvider({ children }) {
  const [role, setRole] = useState(readStoredRole);

  const selectRole = useCallback(nextRole => {
    if (!VALID_ROLES.has(nextRole)) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, nextRole);
    } catch {
      // Ignore storage failures and keep in-memory state
    }
    setRole(nextRole);
  }, []);

  const clearRole = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
    setRole(null);
  }, []);

  return (
    <RoleContext.Provider value={{ role, selectRole, clearRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return ctx;
}
