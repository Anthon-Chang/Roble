import Administrador from "../models/Administrador.js"
import Carpintero from "../models/carpintero.js"
import Cliente from "../models/Cliente.js"
import Proyecto from "../models/Proyecto.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import { matchPassword, emailValido, normalizarEmail } from "../helpers/password.js"
import { masRecientesPrimero, sinSecretos } from "../helpers/firestore.js"
import { sendMailEstadoPerfil } from "../helpers/sendMail.js"
import { subirArchivo } from "../helpers/storage.js"
import { limpiarTemporales, validarImagen } from "../helpers/archivos.js"
import { combinar, validarCelular, validarLongitudEmail, validarNombre } from "../helpers/validaciones.js"
import { carpinteroDisponible } from "../helpers/suspensiones.js"
import { sendMailProyectoReasignado } from "../helpers/sendMail.js"

const OCULTOS_ADMIN = ["cvPath"]
const ROLES_GESTIONABLES = { carpintero: Carpintero, cliente: Cliente }

// =============================
// LOGIN DEL ADMINISTRADOR
// =============================
export const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).json({ msg: "Debes llenar todos los campos" })
        }

        const admin = await Administrador.porEmail(email)
        if (!admin || admin.status === false || !(await matchPassword(password, admin.password))) {
            return res.status(401).json({ msg: "Credenciales incorrectas" })
        }

        res.status(200).json({
            token: crearTokenJWT(admin._id, "administrador", admin.tokenVersion),
            rol: "administrador",
            nombre: admin.nombre,
            _id: admin._id,
            email: admin.email,
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// PERFIL DEL ADMINISTRADOR (HU-020)
// =============================
export const perfilAdmin = (req, res) => {
    res.status(200).json(sinSecretos(req.user))
}

// =============================
// ACTUALIZAR PERFIL DEL ADMINISTRADOR (HU-020)
// Campos editables: nombre, celular y correo.
// =============================
export const actualizarPerfilAdmin = async (req, res) => {
    try {
        const body = req.body || {}
        const validadores = {
            nombre: validarNombre,
            celular: validarCelular,
            email: (valor) =>
                emailValido(valor)
                    ? { valor: normalizarEmail(valor), ...validarLongitudEmail(valor) }
                    : { error: "El formato del correo electrónico no es válido" },
        }
        const enviados = Object.fromEntries(
            Object.entries(validadores).filter(([campo]) => body[campo] !== undefined).map(([campo, validar]) => [campo, validar(body[campo])])
        )
        const { valores: cambios, error: errorCampos } = combinar(enviados)
        if (errorCampos) return res.status(400).json({ msg: errorCampos })

        if (cambios.email !== undefined && cambios.email !== req.user.email) {
            const existente = await Administrador.porEmail(cambios.email)
            if (existente) return res.status(400).json({ msg: "El email ya se encuentra registrado" })
        }
        if (Object.keys(cambios).length === 0) return res.status(400).json({ msg: "No se enviaron cambios" })

        const actualizado = await Administrador.actualizar(req.user._id, cambios)
        res.status(200).json(sinSecretos(actualizado))
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// CARGAR / ACTUALIZAR FOTO DE PERFIL DEL ADMINISTRADOR (HU-020)
// =============================
export const subirFotoAdmin = async (req, res) => {
    try {
        const archivo = req.files?.foto
        if (!archivo || Array.isArray(archivo)) {
            return res.status(400).json({ msg: "Debes enviar un único archivo de imagen en el campo 'foto'" })
        }

        const error = await validarImagen(archivo)
        if (error) return res.status(400).json({ msg: error })

        const { url, path } = await subirArchivo(archivo, "fotos", { rutaFija: `fotos/administrador/${req.user._id}/foto` })
        const actualizado = await Administrador.actualizar(req.user._id, { fotoUrl: url, fotoPath: path })

        res.status(200).json({ msg: "Foto de perfil actualizada correctamente", fotoUrl: actualizado.fotoUrl })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    } finally {
        await limpiarTemporales(req.files)
    }
}

// =============================
// LISTAR USUARIOS REGISTRADOS (HU-001)
// GET /api/admin/usuarios?rol=carpintero|cliente&estadoAprobacion=pendiente|aprobado|rechazado
// =============================
export const listarUsuarios = async (req, res) => {
    try {
        const { rol, estadoAprobacion } = req.query

        if (rol && !ROLES_GESTIONABLES[rol]) {
            return res.status(400).json({ msg: "El rol debe ser 'carpintero' o 'cliente'" })
        }
        if (estadoAprobacion && !["pendiente", "aprobado", "rechazado"].includes(estadoAprobacion)) {
            return res.status(400).json({ msg: "estadoAprobacion no válido" })
        }

        let carpinteros = []
        let clientes = []
        if (!rol || rol === "carpintero") {
            carpinteros = await Carpintero.listar(estadoAprobacion ? { estadoAprobacion } : {})
        }
        // El estado de aprobación solo aplica a carpinteros
        if ((!rol || rol === "cliente") && !estadoAprobacion) {
            clientes = await Cliente.listar()
        }

        const usuarios = masRecientesPrimero([...carpinteros, ...clientes]).map((u) => sinSecretos(u, OCULTOS_ADMIN))
        res.status(200).json(usuarios)
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// DETALLE DE UN USUARIO (HU-001)
// =============================
export const detalleUsuario = async (req, res) => {
    try {
        const Modelo = ROLES_GESTIONABLES[req.params.rol]
        if (!Modelo) return res.status(400).json({ msg: "El rol debe ser 'carpintero' o 'cliente'" })

        const usuario = await Modelo.porId(req.params.id)
        if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado" })

        res.status(200).json(sinSecretos(usuario, OCULTOS_ADMIN))
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

const cambiarAprobacion = async (req, res, estado) => {
    try {
        const carpintero = await Carpintero.porId(req.params.id)
        if (!carpintero) return res.status(404).json({ msg: "Carpintero no encontrado" })

        const motivo = typeof req.body?.motivo === "string" ? req.body.motivo.trim() : ""
        if (estado === "rechazado" && !motivo) {
            return res.status(400).json({ msg: "Debes indicar el motivo del rechazo" })
        }
        if (estado === "aprobado" && !carpintero.cvUrl) {
            return res.status(400).json({ msg: "El carpintero aún no ha cargado su CV" })
        }

        const actualizado = await Carpintero.actualizar(carpintero._id, {
            estadoAprobacion: estado,
            motivoRechazo: estado === "rechazado" ? motivo : null,
        })

        sendMailEstadoPerfil(carpintero.email, estado, motivo).catch((e) =>
            console.error("⚠️ No se pudo notificar al carpintero:", e.message)
        )

        res.status(200).json({
            msg: estado === "aprobado" ? "Perfil aprobado correctamente" : "Perfil rechazado correctamente",
            carpintero: sinSecretos(actualizado, OCULTOS_ADMIN),
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// APROBAR / RECHAZAR PERFIL DEL CARPINTERO (HU-002)
// =============================
export const aprobarCarpintero = (req, res) => cambiarAprobacion(req, res, "aprobado")
export const rechazarCarpintero = (req, res) => cambiarAprobacion(req, res, "rechazado")

// =============================
// REASIGNAR PROYECTO A OTRO CARPINTERO (caso: el carpintero original fue suspendido)
// Solo administrador. Desbloquea el proyecto si estaba congelado por la suspensión.
// =============================
export const reasignarProyecto = async (req, res) => {
    try {
        const proyecto = await Proyecto.porId(req.params.id)
        if (!proyecto) return res.status(404).json({ msg: "Proyecto no encontrado" })

        const nuevoCarpinteroId = typeof req.body?.carpintero === "string" ? req.body.carpintero.trim() : ""
        if (!nuevoCarpinteroId) return res.status(400).json({ msg: "Debes indicar el nuevo carpintero" })
        if (nuevoCarpinteroId === proyecto.carpintero) {
            return res.status(400).json({ msg: "El proyecto ya pertenece a ese carpintero" })
        }

        const nuevoCarpintero = await Carpintero.porId(nuevoCarpinteroId)
        if (!carpinteroDisponible(nuevoCarpintero)) {
            return res.status(400).json({ msg: "El carpintero indicado no existe, no está aprobado o no está disponible" })
        }

        const actualizado = await Proyecto.actualizar(proyecto._id, {
            carpintero: nuevoCarpintero._id,
            bloqueadoPorSuspension: false,
        })

        if (proyecto.emailCliente) {
            sendMailProyectoReasignado(
                proyecto.emailCliente,
                proyecto.nombreProyecto,
                `${nuevoCarpintero.nombre} ${nuevoCarpintero.apellido}`
            ).catch((e) => console.error("⚠️ No se pudo avisar al cliente de la reasignación:", e.message))
        }

        res.status(200).json({ msg: "Proyecto reasignado correctamente", proyecto: actualizado })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}
