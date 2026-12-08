import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';

// Dialogs render in a portal, so the admin theme is re-applied here.
export default function Modal({ title, onClose, children }) {
  return (
    <Dialog open onClose={onClose} className="relative z-50">
      <div data-role="admin">
        <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
        <div className="fixed inset-0 overflow-y-auto p-4">
          <DialogPanel className="mx-auto w-full max-w-2xl rounded-card bg-surface p-6 shadow-xl">
            <DialogTitle className="mb-5 text-lg font-semibold text-ink">{title}</DialogTitle>
            {children}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
