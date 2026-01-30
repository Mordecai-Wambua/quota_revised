import {motion} from "framer-motion";

interface ConfirmationModalProps {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function ConfirmationModal({ title, message, onConfirm, onCancel, loading }: ConfirmationModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#1f1f1f] p-6 rounded-xl shadow-lg w-80 text-center"
      >
        <h2 className="text-lg font-semibold mb-4">{title}</h2>
        <p className="text-sm text-gray-200 mb-6">{message}</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-red-600 hover:bg-red-500 text-white text-sm flex items-center gap-2"
            disabled={loading}
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-t-white border-gray-300 rounded-full animate-spin"></span>
            )}
            {loading ? "" : "Delete"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}