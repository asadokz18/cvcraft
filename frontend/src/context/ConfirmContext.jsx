import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from '../components/common/Modal';

const ConfirmContext = createContext(null);

/** Promise-based confirmation dialog: `if (await confirm({ title, message })) ...` */
export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((opts) => new Promise((resolve) => {
    resolver.current = resolve;
    setState({ title: 'Are you sure?', confirmLabel: 'Confirm', cancelLabel: 'Cancel', danger: false, ...opts });
  }), []);

  const close = (result) => {
    resolver.current?.(result);
    resolver.current = null;
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={Boolean(state)} onClose={() => close(false)} size="sm">
        {state && (
          <div className="p-6">
            <div className="flex gap-4">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${state.danger ? 'bg-red-100 text-red-600 dark:bg-red-500/15' : 'bg-cobalt-100 text-cobalt-600 dark:bg-cobalt-500/15'}`}>
                <AlertTriangle size={20} />
              </span>
              <div>
                <h3 className="text-lg font-bold">{state.title}</h3>
                {state.message && <p className="mt-1 text-sm text-ink-500 dark:text-ink-300">{state.message}</p>}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-outline" onClick={() => close(false)}>{state.cancelLabel}</button>
              <button type="button" autoFocus className={state.danger ? 'btn-danger' : 'btn-primary'} onClick={() => close(true)}>{state.confirmLabel}</button>
            </div>
          </div>
        )}
      </Modal>
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
