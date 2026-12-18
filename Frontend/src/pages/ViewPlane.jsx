import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listarAprobadosPublico } from "../services/carpinteroService";

const AVATAR_RESPALDO = "https://api.dicebear.com/7.x/initials/svg?seed=";

export const ViewPlane = () => {
  const [carpinteros, setCarpinteros] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [fallo, setFallo] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const navigate = useNavigate();

  useEffect(() => {
    async function cargarCarpinteros() {
      try {
        const data = await listarAprobadosPublico();
        setCarpinteros(data);
      } catch (error) {
        console.error("Error cargando carpinteros:", error);
        setFallo(true);
      }
    }
    cargarCarpinteros();
  }, []);

  const nombreCompleto = (c) => `${c.nombre || ""} ${c.apellido || ""}`.trim();

  const filteredList = carpinteros.filter((c) =>
    nombreCompleto(c).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredList.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredList.slice(startIndex, startIndex + itemsPerPage);

  const handlePageClick = (page) => {
    setCurrentPage(page);
  };

  // Ver la información completa de un carpintero requiere una cuenta: en vez de mostrar
  // un detalle aquí, se dirige al registro.
  const irARegistro = () => navigate("/register");

  return (
    <section id="verPlano" className="container mx-auto py-8">

      {/* Título y buscador */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-2">
        <h2 className="font-semibold text-3xl mb-4 sm:mb-0">Carpinteros Disponibles</h2>

        <div className="flex items-center space-x-2">
          <input
            type="text"
            placeholder="Buscar carpintero..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="p-2 border rounded w-64 focus:outline-none focus:ring-2 focus:ring-amber-500 text-black dark:text-white"
          />
          <button type="button" aria-label="Buscar" className="p-2 bg-amber-500 text-white rounded">
            🔍
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Regístrate para ver el perfil completo de cada carpintero y contactarlo.
      </p>

      {/* Resultado vacío */}
      {fallo ? (
        <p role="alert" className="text-lg text-red-700 dark:text-red-400">No se pudo cargar la lista de carpinteros. Revisa tu conexión y vuelve a intentarlo.</p>
      ) : currentItems.length === 0 ? (
        <p className="text-lg text-gray-700 dark:text-gray-300">No se encontraron carpinteros</p>
      ) : (
        <>
          {/* Grid carpinteros */}
          <div className="flex justify-center gap-6 mb-4 flex-wrap">

            {currentItems.map((c) => (
              <div
                key={c._id}
                className="flex flex-col items-center bg-gray-200 dark:bg-[#1e2939] p-4 rounded-lg shadow cursor-pointer w-56 hover:-translate-y-1 transition"
                onClick={irARegistro}
              >
                <img
                  src={c.fotoUrl || `${AVATAR_RESPALDO}${encodeURIComponent(nombreCompleto(c) || "Carpintero")}`}
                  alt={nombreCompleto(c)}
                  className="w-32 h-32 object-cover mb-3 rounded-full bg-white"
                />
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 text-center">
                  {nombreCompleto(c) || "Carpintero"}
                </p>
                {typeof c.anios_experiencia === "number" && (
                  <p className="text-xs text-gray-600 dark:text-gray-400 text-center mt-1">
                    {c.anios_experiencia} {c.anios_experiencia === 1 ? "año" : "años"} de experiencia
                  </p>
                )}
                {c.direccion && (
                  <p className="text-xs text-gray-500 dark:text-gray-500 text-center">{c.direccion}</p>
                )}
                <button
                  type="button"
                  onClick={irARegistro}
                  className="mt-3 text-xs font-semibold px-3 py-1 rounded bg-amber-500 text-white hover:bg-amber-600"
                >
                  Ver información
                </button>
              </div>
            ))}
          </div>

          {/* Paginación */}
          <div className="flex justify-center gap-2 mt-4 py-9">
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => handlePageClick(index + 1)}
                className={`px-4 py-1 rounded ${
                  currentPage === index + 1
                    ? "bg-amber-500 text-white"
                    : "bg-gray-300 text-gray-800 hover:bg-amber-300"
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default ViewPlane;
