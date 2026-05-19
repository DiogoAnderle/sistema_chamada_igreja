export default function ConfirmModal({ open, onClose, onConfirm, text }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl shadow w-full max-w-sm">
        <h2 className="text-lg font-semibold mb-4">Confirmação</h2>

        <p className="mb-6 text-gray-600">{text}</p>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded"
          >
            Cancelar
          </button>

          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
