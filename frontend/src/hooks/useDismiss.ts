import { useEffect, type RefObject } from 'react';

/**
 * Calls onDismiss when the user clicks outside the element or presses Escape.
 * Used by dropdown menus, the mobile drawer and search results.
 */
export function useDismiss(
  ref: RefObject<HTMLElement>,
  onDismiss: () => void,
  active = true,
): void {
  useEffect(() => {
    if (!active) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onDismiss();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onDismiss();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, onDismiss, active]);
}
