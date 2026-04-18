import { useGame } from '../../context/GameContext';

export default function EventToast() {
  const { state, actions } = useGame();

  if (state.toasts.length === 0) return null;

  return (
    <div className="fixed top-12 right-[336px] z-50 flex flex-col gap-1.5 max-w-xs">
      {state.toasts.slice(-5).map(toast => (
        <div
          key={toast.id}
          className="animate-toast-in bg-navy-900 border border-navy-700 px-3 py-2 flex items-start gap-2 cursor-pointer"
          onClick={() => actions.dismissToast(toast.id)}
          style={{ borderLeftColor: toast.color, borderLeftWidth: 3 }}
        >
          <span className="text-[11px] font-mono text-navy-300 leading-snug flex-1">
            {toast.message}
          </span>
          <span className="text-navy-600 text-[9px] shrink-0">x</span>
        </div>
      ))}
    </div>
  );
}
