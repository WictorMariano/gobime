import type { ModalTarget } from '../components/crm/actions.ts';
export type OverlayTarget =
  | { type: 'form'; target: ModalTarget }
  | { type: 'detail'; kind: 'company' | 'project'; id: string }
  | { type: 'search' }
  | { type: 'notifications' };
export interface OverlayState {
  current: OverlayTarget | null;
  pending: OverlayTarget | null;
  open: boolean;
  sequence: number;
}
export const initialOverlay: OverlayState = {
  current: null,
  pending: null,
  open: false,
  sequence: 0,
};
export type OverlayAction =
  | { type: 'show'; target: OverlayTarget }
  | { type: 'close'; sequence?: number }
  | { type: 'closed' };
// Keep the outgoing content mounted until Base UI releases its focus trap.
export function overlayReducer(
  state: OverlayState,
  action: OverlayAction,
): OverlayState {
  if (action.type === 'show')
    return state.current
      ? { ...state, open: false, pending: action.target }
      : {
          current: action.target,
          pending: null,
          open: true,
          sequence: state.sequence + 1,
        };
  if (action.type === 'close')
    return action.sequence !== undefined && action.sequence !== state.sequence
      ? state
      : { ...state, open: false, pending: null };
  if (state.open || !state.current) return state;
  return state.pending
    ? {
        current: state.pending,
        pending: null,
        open: true,
        sequence: state.sequence + 1,
      }
    : { ...state, current: null, pending: null, open: false };
}
