'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';

export type KeyScope = 'global' | 'skills' | 'projects' | 'resume' | 'modal';

const SECTION_SCOPES: KeyScope[] = ['skills', 'projects', 'resume'];

type KeyHandler = (e: KeyboardEvent) => boolean | void;

interface KeyboardNavContextValue {
  register: (scope: KeyScope, handler: KeyHandler) => () => void;
}

const KeyboardNavContext = createContext<KeyboardNavContextValue | null>(null);

export function KeyboardNavProvider({ children }: { children: ReactNode }) {
  const handlersRef = useRef<Record<KeyScope, KeyHandler[]>>({
    modal: [],
    resume: [],
    projects: [],
    skills: [],
    global: [],
  });
  const activeSectionRef = useRef<KeyScope | null>(null);

  const register = useCallback((scope: KeyScope, handler: KeyHandler) => {
    handlersRef.current[scope].push(handler);
    return () => {
      handlersRef.current[scope] = handlersRef.current[scope].filter(
        (fn) => fn !== handler
      );
    };
  }, []);

  // Track which section is currently most visible in the viewport
  useEffect(() => {
    const sections = SECTION_SCOPES.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible) {
          activeSectionRef.current = visible.target.id as KeyScope;
        }
      },
      { threshold: [0.2, 0.4, 0.6, 0.8] }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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

      // Dispatch: modal -> currently visible section -> global
      const order: KeyScope[] = activeSectionRef.current
        ? ['modal', activeSectionRef.current, 'global']
        : ['modal', 'global'];

      for (const scope of order) {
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
