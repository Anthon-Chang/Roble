import { useState } from "react";
import { toast } from "react-toastify";
import storeProfile from "../../context/storeProfile";
import storeAuth from "../../context/storeAuth";
import { subirFotoAdmin } from "../../services/adminService";
import { subirFotoCarpintero } from "../../services/carpinteroService";
import { subirFotoCliente, mensajeError } from "../../services/clienteService";

// Subida de foto de perfil (HU-020): cada rol tiene su propio endpoint PUT .../foto.
const SUBIR_FOTO_POR_ROL = {
  administrador: subirFotoAdmin,
  carpintero: subirFotoCarpintero,
  cliente: subirFotoCliente,
};

const ETIQUETA_ROL = {
  administrador: "Administrador",
  carpintero: "Carpintero",
  cliente: "Cliente",
};

export const CardProfile = () => {
  const { user } = storeProfile();
  const rol = storeAuth((s) => s.rol);
  const [subiendo, setSubiendo] = useState(false);
  const [dragging, setDragging] = useState(false);

  const validarYSubir = async (archivo) => {
    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      toast.error("Debes seleccionar un archivo de imagen");
      return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      toast.error("La imagen no puede superar los 5 MB");
      return;
    }

    const subirFoto = SUBIR_FOTO_POR_ROL[rol];
    if (!subirFoto) return;

    setSubiendo(true);
    try {
      const data = await subirFoto(archivo);
      storeProfile.setState({ user: { ...storeProfile.getState().user, fotoUrl: data.fotoUrl } });
      toast.success(data.msg || "¡Foto de perfil actualizada correctamente!");
    } catch (error) {
      toast.error(mensajeError(error, "No se pudo actualizar la foto de perfil"));
    } finally {
      setSubiendo(false);
    }
  };

  const elegirFoto = (e) => {
    const archivo = e.target.files[0];
    e.target.value = "";
    validarYSubir(archivo);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (subiendo) return;
    validarYSubir(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700
                    rounded-xl shadow-sm p-6 flex flex-col items-center gap-4
                    text-gray-800 dark:text-gray-200 lg:self-start">

      {/* Imagen del usuario (clic, "lupa" o arrastrar y soltar para cambiarla) */}
      <div
        className={`relative rounded-full transition-all ${dragging ? "ring-4 ring-amber-400" : ""}`}
        onDragOver={(e) => { e.preventDefault(); if (!subiendo) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        title="Haz clic, usa la lupa o arrastra una imagen aquí"
      >
        <img
          src={user?.fotoUrl || "https://cdn-icons-png.flaticon.com/512/4715/4715329.png"}
          alt="img-client"
          className={`m-auto rounded-full border-2 border-amber-700 object-cover ${subiendo ? "opacity-60" : ""}`}
          width={96}
          height={96}
        />

        {subiendo && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/30">
            <span className="text-white text-xl animate-pulse" aria-hidden="true">⏳</span>
          </div>
        )}

        <label
          className={`absolute bottom-0 right-0 bg-amber-700 text-white rounded-full p-2 cursor-pointer hover:bg-amber-500 transition-colors ${subiendo ? "opacity-50 pointer-events-none" : ""}`}
          title="Buscar imagen en el dispositivo"
        >
          🔍
          <input type="file" accept="image/*" className="hidden" onChange={elegirFoto} disabled={subiendo} />
        </label>
      </div>

      {/* Identidad: nombre + rol */}
      <div className="text-center">
        <p className="font-bold text-lg leading-tight">
          {user?.nombre || "--"} {user?.apellido || ""}
        </p>
        <span className="inline-block mt-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
          {ETIQUETA_ROL[rol] || rol}
        </span>
      </div>

      {/* Datos de contacto (resumen; se editan en el formulario) */}
      <div className="w-full border-t border-gray-200 dark:border-gray-700 pt-3 space-y-2 text-sm">
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
          <span aria-hidden="true">📱</span><span>{user?.celular || "--"}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300 break-all">
          <span aria-hidden="true">✉️</span><span>{user?.email || "--"}</span>
        </div>
      </div>
    </div>
  );
};
