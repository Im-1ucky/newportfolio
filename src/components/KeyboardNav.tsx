'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';

export type KeyScope = 'global' | 'projects' | 'resume' | 'modal';

type KeyHandler = (e: KeyboardEvent) => boolean | void;

interface KeyboardNavContextValue {
  register: (scope: KeyScope, handler: KeyHandler) => () => void;
}

const SCOPE_PRIORITY: KeyScope[] = ['modal', 'resume', 'projects', 'global'];

const KeyboardNavContext = createContext<KeyboardNavContextValue | null>(null);

export function KeyboardNavProvider({ children }: { children: ReactNode }) {
  const handlersRef = useRef<Record<KeyScope, KeyHandler[]>>({
    modal: [],
    resume: [],
    projects: [],
    global: [],
  });

  const register = useCallback((scope: KeyScope, handler: KeyHandler) => {
    handlersRef.current[scope].push(handler);
    return () => {
      handlersRef.current[scope] = handlersRef.current[scope].filter(
        (fn) => fn !== handler
      );
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      // Ignore keystrokes when typing (except Escape) or holding modifiers
      if ((isTyping && e.key !== 'Escape') || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      // Dispatch from highest priority scope down; stop if handler returns true
      for (const scope of SCOPE_PRIORITY) {
        const list = handlersRef.current[scope];
        for (let i = list.length - 1; i >= 0; i--) {
          if (list[i](e) === true) return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <KeyboardNavContext.Provider value={{ register }}>
      {children}
    </KeyboardNavContext.Provider>
  );
}

/**
 * Register a keyboard handler for a scope.
 * Return `true` from the handler to consume the event and stop lower-priority scopes.
 */
export function useKeyHandler(
  scope: KeyScope,
  handler: KeyHandler,
  enabled = true
) {
  const ctx = useContext(KeyboardNavContext);
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!ctx || !enabled) return;
    return ctx.register(scope, (e) => handlerRef.current(e));
  }, [ctx, scope, enabled]);
}
