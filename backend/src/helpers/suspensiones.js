import Sancion from "../models/Sancion.js"
import Carpintero from "../models/carpintero.js"
import Proyecto from "../models/Proyecto.js"
import { sendMailProyectoCongelado } from "./sendMail.js"

// Niveles de sanción que afectan el acceso a la cuenta (coincide con `aplicarEfecto` en sancion_controller.js)
const NIVELES_SUSPENSION = ["suspension_temporal", "suspension_permanente"]

// ¿Este carpintero puede verse como "disponible" (listado público, contratación, catálogo)?
// Aprobado por el administrador Y sin una sanción de suspensión activa sobre su cuenta.
export const carpinteroDisponible = (carpintero) =>
    !!carpintero && carpintero.estadoAprobacion === "aprobado" && carpintero.status !== false

// ¿Quedan sanciones de suspensión activas para este carpintero? Se usa antes de reactivar una
// cuenta (al revocar una sanción, o al expirar una suspensión temporal) para no reactivarla si
// todavía existe otra suspensión vigente.
export const quedanSuspensionesActivas = async (carpinteroId) => {
    const sanciones = await Sancion.listar({ carpintero: carpinteroId, activa: true })
    return sanciones.some((s) => NIVELES_SUSPENSION.includes(s.nivel))
}

// Congela o libera los proyectos activos de un carpintero cuando su cuenta se suspende o se
// reactiva. "Congelado" (bloqueadoPorSuspension=true) bloquea nuevas cuotas, pagos de cuotas
// pendientes y nuevas propuestas 3D sobre ese proyecto, pero no oculta su historial.
export const sincronizarProyectosCarpintero = async (carpinteroId, bloquear) => {
    const proyectos = await Proyecto.listar({ carpintero: carpinteroId, estadoProyecto: true })
    await Promise.all(
        proyectos
            .filter((p) => !!p.bloqueadoPorSuspension !== bloquear)
            .map(async (p) => {
                await Proyecto.actualizar(p._id, { bloqueadoPorSuspension: bloquear })
                if (bloquear && p.emailCliente) {
                    sendMailProyectoCongelado(p.emailCliente, p.nombreProyecto).catch((e) =>
                        console.error("⚠️ No se pudo avisar al cliente del proyecto congelado:", e.message)
                    )
                }
            })
    )
}

// Revisa si una suspensión TEMPORAL ya venció (finSuspension <= ahora). Si venció, la cierra
// (activa=false) y, si no queda ninguna otra suspensión activa, reactiva la cuenta y descongela
// sus proyectos. No hay un cron en este proyecto: se llama de forma perezosa al autenticar, y solo
// hace trabajo cuando la cuenta está actualmente suspendida.
export const expirarSuspensionSiVencida = async (carpintero) => {
    if (!carpintero || carpintero.status !== false) return carpintero

    const ahora = new Date()
    const vencidas = (
        await Sancion.listar({ carpintero: carpintero._id, activa: true, nivel: "suspension_temporal" })
    ).filter((s) => s.finSuspension && new Date(s.finSuspension) <= ahora)

    if (vencidas.length === 0) return carpintero

    await Promise.all(vencidas.map((s) => Sancion.actualizar(s._id, { activa: false })))

    if (await quedanSuspensionesActivas(carpintero._id)) return carpintero

    await sincronizarProyectosCarpintero(carpintero._id, false)
    return Carpintero.actualizar(carpintero._id, { status: true })
}
