import { useRef, useState } from "react";
import PropTypes from 'prop-types'

const formatBytes = (bytes) => {
  if (bytes === null || bytes === undefined) return "";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let i = -1;
  let n = bytes;
  do {
    n /= 1024;
    i++;
  } while (n >= 1024 && i < units.length - 1);
  return `${n.toFixed(1)} ${units[i]}`;
};

const getExtension = (name = "") => {
  const i = name.lastIndexOf(".");
  return i >= 0 ? name.slice(i + 1).toUpperCase() : "";
};

/**
 * Campo de carga de archivos reutilizable.
 *
 * Mejora SOLO la interacción/feedback visual de un <input type="file">:
 * clic o drag & drop, ícono de lupa, info del archivo (nombre, formato, tamaño)
 * y estados visuales (idle / dragging / uploading / success / error).
 *
 * No decide validaciones ni el envío: el componente padre sigue siendo dueño
 * de esa lógica (como ya ocurría antes) y solo le pasa el estado a mostrar.
 *
 * Props:
 * - id, label, hint, accept: igual que un input file normal.
 * - file: File | null, controlado por el padre.
 * - onFileSelected(file): se llama al elegir o soltar un archivo (el padre valida).
 * - onClear(): opcional, limpia la selección.
 * - status: "idle" | "uploading" | "success" | "error".
 * - progress: 0-100, opcional (si no hay %, se muestra un estado de carga indeterminado).
 * - successMessage / errorMessage: textos de confirmación/fallo.
 * - disabled, compact.
 */
const FileUploadField = ({
  id,
  label,
  hint,
  accept,
  file,
  onFileSelected,
  onClear,
  status = "idle",
  progress,
  successMessage = "¡Archivo subido correctamente!",
  errorMessage,
  disabled = false,
  compact = false,
}) => {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const abrirSelector = () => {
    if (!disabled) inputRef.current?.click();
  };

  const manejarArchivos = (fileList) => {
    const f = fileList?.[0];
    if (f) onFileSelected(f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    manejarArchivos(e.dataTransfer.files);
  };

  const borderByStatus = {
    idle: dragging
      ? "border-amber-500 bg-amber-50 dark:bg-amber-950/20"
      : "border-gray-300 dark:border-gray-600",
    uploading: "border-amber-500",
    success: "border-green-500",
    error: "border-red-500",
  }[status] || "border-gray-300 dark:border-gray-600";

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={abrirSelector}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && abrirSelector()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        aria-disabled={disabled}
        className={`relative flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed
          ${borderByStatus} ${compact ? "p-4" : "p-6"}
          ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:border-amber-500 hover:bg-amber-50/60 dark:hover:bg-amber-950/10"}
          bg-white dark:bg-gray-800 transition-colors text-center`}
      >
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept}
          className="hidden"
          disabled={disabled}
          onChange={(e) => {
            manejarArchivos(e.target.files);
            e.target.value = ""; // permite volver a elegir el mismo archivo si lo quitan y lo suben de nuevo
          }}
        />

        {status === "uploading" ? (
          <>
            <span className="text-2xl animate-pulse" aria-hidden="true">⏳</span>
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
              Subiendo{typeof progress === "number" ? `... ${progress}%` : "..."}
            </p>
            {typeof progress === "number" && (
              <div className="w-full max-w-xs bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-amber-600 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </>
        ) : file ? (
          <>
            <span className="text-2xl" aria-hidden="true">
              {status === "error" ? "⚠️" : "✅"}
            </span>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 break-all">{file.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {getExtension(file.name)}
              {file.size != null ? ` · ${formatBytes(file.size)}` : ""}
            </p>
            {status === "success" && (
              <p className="text-xs font-semibold text-green-700 dark:text-green-400">{successMessage}</p>
            )}
            {status === "error" && errorMessage && (
              <p className="text-xs font-semibold text-red-700 dark:text-red-400">{errorMessage}</p>
            )}
            <div className="flex gap-3 mt-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  abrirSelector();
                }}
                disabled={disabled}
                className="text-xs underline text-amber-700 dark:text-amber-400 hover:text-amber-900"
              >
                Cambiar archivo
              </button>
              {onClear && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClear();
                  }}
                  disabled={disabled}
                  className="text-xs underline text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Quitar
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <span className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 text-lg" aria-hidden="true">
              🔍
            </span>
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
              Haz clic para buscar un archivo o arrástralo aquí
            </p>
            {hint && <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
          </>
        )}
      </div>
    </div>
  );
};

export default FileUploadField;

FileUploadField.propTypes = {
    accept: PropTypes.string,
    compact: PropTypes.bool,
    disabled: PropTypes.bool,
    errorMessage: PropTypes.string,
    file: PropTypes.shape({ name: PropTypes.string, size: PropTypes.number }),
    hint: PropTypes.string,
    id: PropTypes.string,
    label: PropTypes.node,
    onClear: PropTypes.func,
    onFileSelected: PropTypes.func,
    progress: PropTypes.number,
    status: PropTypes.string,
    successMessage: PropTypes.string,
}
