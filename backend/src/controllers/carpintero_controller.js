import Carpintero, { CAMPOS_REGISTRO } from "../models/carpintero.js"
import Mueble from "../models/Mueble.js"
import Model3D from "../models/modelo3D.js"
import {
    sendMailToRecoveryPassword,
    sendMailToRegister,
    sendMailNuevoCV,
} from "../helpers/sendMail.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import {
    crearTokenAleatorio,
    emailValido,
    encryptPassword,
    matchPassword,
    normalizarEmail,
} from "../helpers/password.js"
import { sinSecretos } from "../helpers/firestore.js"
import { carpinteroDisponible, expirarSuspensionSiVencida } from "../helpers/suspensiones.js"
import { subirArchivo, eliminarArchivo } from "../helpers/storage.js"
import { limpiarTemporales, validarImagen, validarPdf } from "../helpers/archivos.js"
import {
    combinar,
    validarAniosExperiencia,
    validarApellido,
    validarCelular,
    validarDireccion,
    validarLongitudEmail,
    validarNombre,
    validarPassword,
} from "../helpers/validaciones.js"

const HORA_MS = 60 * 60 * 1000

// Campos visibles para cualquier usuario autenticado (nunca contraseña, token ni correo).
const camposPublicos = (c) => ({
    _id: c._id,
    nombre: c.nombre,
    apellido: c.apellido,
    direccion: c.direccion,
    celular: c.celular,
    anios_experiencia: c.anios_experiencia,
    cvUrl: c.cvUrl,
})

// =============================
// REGISTRO (HU-003)
// =============================
const registro = async (req, res) => {
    try {
        // Solo se toman los campos permitidos: el cliente no puede enviar rol, estadoAprobacion, etc.
        const datos = {}
        for (const campo of CAMPOS_REGISTRO) {
            if (req.body[campo] !== undefined) datos[campo] = req.body[campo]
        }

        // Se valida todo el formulario (en el orden del formulario) antes de tocar la base de datos
        const { valores, error } = combinar({
            nombre: validarNombre(datos.nombre),
            apellido: validarApellido(datos.apellido),
            direccion: validarDireccion(datos.direccion),
            celular: validarCelular(datos.celular),
            anios_experiencia: validarAniosExperiencia(datos.anios_experiencia),
            email: emailValido(datos.email)
                ? validarLongitudEmail(datos.email)
                : { error: "El formato del correo electrónico no es válido" },
            password: validarPassword(datos.password),
        })
        if (error) return res.status(400).json({ msg: error })

        const email = normalizarEmail(datos.email)
        if (await Carpintero.porEmail(email)) {
            return res.status(400).json({ msg: "Lo sentimos, el email ya se encuentra registrado" })
        }

        const token = crearTokenAleatorio()
        await Carpintero.crear({
            nombre: valores.nombre,
            apellido: valores.apellido,
            direccion: valores.direccion,
            celular: valores.celular,
            anios_experiencia: valores.anios_experiencia,
            email,
            password: await encryptPassword(datos.password),
            token,
        })

        try {
            await sendMailToRegister(email, token)
        } catch (error) {
            console.error("❌ No se pudo enviar el correo de confirmación:", error.message)
            return res.status(201).json({ msg: "Cuenta creada, pero no se pudo enviar el correo de confirmación" })
        }

        res.status(201).json({ msg: "Revisa tu correo electrónico para confirmar tu cuenta" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// CONFIRMAR CORREO
// =============================
const confirmarMail = async (req, res) => {
    try {
        const carpinteroBDD = await Carpintero.porToken(req.params.token)
        if (!carpinteroBDD || carpinteroBDD.tokenExpira) {
            return res.status(404).json({ msg: "Token inválido o cuenta ya confirmada" })
        }

        await Carpintero.actualizar(carpinteroBDD._id, { token: null, confirmEmail: true })
        res.status(200).json({ msg: "Cuenta confirmada, ya puedes iniciar sesión" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// RECUPERAR PASSWORD
// =============================
const recuperarPassword = async (req, res) => {
    try {
        const { email } = req.body
        if (!email) {
            return res.status(400).json({ msg: "Debes ingresar un correo electrónico" })
        }

        const carpinteroBDD = await Carpintero.porEmail(email)
        if (!carpinteroBDD) {
            return res.status(404).json({ msg: "El usuario no se encuentra registrado" })
        }

        const token = crearTokenAleatorio()
        await Carpintero.actualizar(carpinteroBDD._id, { token, tokenExpira: new Date(Date.now() + HORA_MS) })
        await sendMailToRecoveryPassword(carpinteroBDD.email, token)

        res.status(200).json({ msg: "Revisa tu correo electrónico para reestablecer tu password" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

const tokenRecuperacionVigente = (carpintero) =>
    carpintero && carpintero.tokenExpira && new Date(carpintero.tokenExpira) > new Date()

// =============================
// COMPROBAR TOKEN DE PASSWORD
// =============================
const comprobarTokenPassword = async (req, res) => {
    try {
        const carpinteroBDD = await Carpintero.porToken(req.params.token)
        if (!tokenRecuperacionVigente(carpinteroBDD)) {
            return res.status(404).json({ msg: "Lo sentimos, no se puede validar el token" })
        }
        res.status(200).json({ msg: "Token confirmado, ya puedes crear tu nuevo password" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// CREAR NUEVO PASSWORD
// =============================
const crearNuevoPassword = async (req, res) => {
    try {
        const { password, confirmpassword } = req.body

        if (!password || !confirmpassword) {
            return res.status(400).json({ msg: "Debes llenar todos los campos" })
        }
        if (password !== confirmpassword) {
            return res.status(400).json({ msg: "Los passwords no coinciden" })
        }
        const errorPassword = validarPassword(password).error
        if (errorPassword) return res.status(400).json({ msg: errorPassword })

        const carpinteroBDD = await Carpintero.porToken(req.params.token)
        if (!tokenRecuperacionVigente(carpinteroBDD)) {
            return res.status(404).json({ msg: "No se puede validar la cuenta" })
        }

        await Carpintero.actualizar(carpinteroBDD._id, {
            token: null,
            tokenExpira: null,
            password: await encryptPassword(password),
            // Restablecer la contraseña cierra todas las sesiones abiertas
            tokenVersion: (carpinteroBDD.tokenVersion || 0) + 1,
        })
        res.status(200).json({ msg: "Felicitaciones, ya puedes iniciar sesión con tu nuevo password" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// LOGIN
// =============================
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ msg: "Debes llenar todos los campos" })
        }

        let carpinteroBDD = await Carpintero.porEmail(email)
        if (!carpinteroBDD) {
            return res.status(404).json({ msg: "El usuario no se encuentra registrado" })
        }
        // No hay un cron en este proyecto: una suspensión TEMPORAL vencida se cierra aquí mismo.
        if (carpinteroBDD.status === false) carpinteroBDD = await expirarSuspensionSiVencida(carpinteroBDD)
        if (carpinteroBDD.status === false) {
            return res.status(403).json({ msg: "Tu cuenta está desactivada" })
        }
        if (!carpinteroBDD.confirmEmail) {
            return res.status(403).json({ msg: "Debes verificar tu cuenta antes de iniciar sesión" })
        }
        if (!(await matchPassword(password, carpinteroBDD.password))) {
            return res.status(401).json({ msg: "El password no es correcto" })
        }

        const token = crearTokenJWT(carpinteroBDD._id, carpinteroBDD.rol, carpinteroBDD.tokenVersion)

        res.status(200).json({
            token,
            rol: carpinteroBDD.rol,
            nombre: carpinteroBDD.nombre,
            apellido: carpinteroBDD.apellido,
            direccion: carpinteroBDD.direccion,
            celular: carpinteroBDD.celular,
            telefono: carpinteroBDD.celular,
            _id: carpinteroBDD._id,
            email: carpinteroBDD.email,
            estadoAprobacion: carpinteroBDD.estadoAprobacion,
            cvUrl: carpinteroBDD.cvUrl,
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// PERFIL
// =============================
const perfil = (req, res) => {
    const { token, confirmEmail, createdAt, updatedAt, __v, cvPath, ...datosPerfil } = req.user
    res.status(200).json(datosPerfil)
}

// =============================
// ACTUALIZAR PERFIL
// =============================
const actualizarPerfil = async (req, res) => {
    try {
        const { id } = req.params
        // Cada carpintero solo puede editar su propio perfil
        if (id !== req.user._id) {
            return res.status(403).json({ msg: "Acción no permitida" })
        }

        // Los campos enviados se validan con las mismas reglas que el registro
        const body = req.body || {}
        const validadores = {
            nombre: validarNombre,
            apellido: validarApellido,
            direccion: validarDireccion,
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

        if (cambios.email !== undefined) {
            if (cambios.email !== req.user.email) {
                const existente = await Carpintero.porEmail(cambios.email)
                if (existente) return res.status(400).json({ msg: "El email ya se encuentra registrado" })
            }
        }

        const actualizado = await Carpintero.actualizar(id, cambios)
        res.status(200).json(sinSecretos(actualizado, ["cvPath"]))
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// ACTUALIZAR PASSWORD
// =============================
const actualizarPassword = async (req, res) => {
    try {
        if (req.params.id !== req.user._id) {
            return res.status(403).json({ msg: "Acción no permitida" })
        }
        const { passwordactual, passwordnuevo } = req.body
        if (!passwordactual || !passwordnuevo) {
            return res.status(400).json({ msg: "Debes llenar todos los campos" })
        }
        const errorPassword = validarPassword(passwordnuevo).error
        if (errorPassword) return res.status(400).json({ msg: errorPassword })

        const carpinteroBDD = await Carpintero.porId(req.user._id)
        if (!carpinteroBDD) {
            return res.status(404).json({ msg: "Lo sentimos, no existe el carpintero" })
        }
        if (!(await matchPassword(passwordactual, carpinteroBDD.password))) {
            return res.status(400).json({ msg: "Lo sentimos, el password actual no es el correcto" })
        }

        // Cambiar la contraseña invalida las demás sesiones; se devuelve un token nuevo para esta
        const tokenVersion = (carpinteroBDD.tokenVersion || 0) + 1
        await Carpintero.actualizar(carpinteroBDD._id, { password: await encryptPassword(passwordnuevo), tokenVersion })
        res.status(200).json({
            msg: "Password actualizado correctamente",
            token: crearTokenJWT(carpinteroBDD._id, carpinteroBDD.rol, tokenVersion),
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// =============================
// CARGAR / ACTUALIZAR CV EN PDF (HU-004)
// =============================
const subirCV = async (req, res) => {
    try {
        const archivo = req.files?.cv
        if (!archivo || Array.isArray(archivo)) {
            return res.status(400).json({ msg: "Debes enviar un único archivo PDF en el campo 'cv'" })
        }

        const error = await validarPdf(archivo)
        if (error) return res.status(400).json({ msg: error })

        // Sin extensión en el public_id: Cloudinary ya añade ".pdf" al servir el archivo
        const { url, path } = await subirArchivo(archivo, "cvs", { rutaFija: `cvs/${req.user._id}/cv` })
        // CV subido antes con public_id "cv.pdf" (URL con doble .pdf): se elimina para no dejarlo huérfano
        if (req.user.cvPath && req.user.cvPath !== path) await eliminarArchivo(req.user.cvPath)

        const cambios = { cvUrl: url, cvPath: path, cvActualizado: new Date() }
        // Un perfil rechazado vuelve a revisión al subir un CV nuevo
        if (req.user.estadoAprobacion === "rechazado") {
            cambios.estadoAprobacion = "pendiente"
            cambios.motivoRechazo = null
        }
        const actualizado = await Carpintero.actualizar(req.user._id, cambios)

        // Aviso al administrador (no bloquea la respuesta si falla)
        if (process.env.ADMIN_NOTIFY_EMAIL) {
            sendMailNuevoCV(process.env.ADMIN_NOTIFY_EMAIL, `${actualizado.nombre} ${actualizado.apellido}`).catch((e) =>
                console.error("⚠️ No se pudo avisar al administrador:", e.message)
            )
        }

        res.status(200).json({
            msg: "CV cargado correctamente. Tu perfil será revisado por el administrador",
            cvUrl: actualizado.cvUrl,
            estadoAprobacion: actualizado.estadoAprobacion,
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    } finally {
        await limpiarTemporales(req.files)
    }
}

// =============================
// CARGAR / ACTUALIZAR FOTO DE PERFIL (HU-020)
// =============================
const subirFoto = async (req, res) => {
    try {
        const archivo = req.files?.foto
        if (!archivo || Array.isArray(archivo)) {
            return res.status(400).json({ msg: "Debes enviar un único archivo de imagen en el campo 'foto'" })
        }

        const error = await validarImagen(archivo)
        if (error) return res.status(400).json({ msg: error })

        const { url, path } = await subirArchivo(archivo, "fotos", { rutaFija: `fotos/carpintero/${req.user._id}/foto` })
        const actualizado = await Carpintero.actualizar(req.user._id, { fotoUrl: url, fotoPath: path })

        res.status(200).json({ msg: "Foto de perfil actualizada correctamente", fotoUrl: actualizado.fotoUrl })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    } finally {
        await limpiarTemporales(req.files)
    }
}

const verMiCV = (req, res) => {
    if (!req.user.cvUrl) return res.status(404).json({ msg: "Aún no has cargado tu CV" })
    res.status(200).json({ cvUrl: req.user.cvUrl, cvActualizado: req.user.cvActualizado, estadoAprobacion: req.user.estadoAprobacion })
}

// =============================
// PERFILES PROFESIONALES APROBADOS (HU-009)
// =============================
const listarAprobados = async (req, res) => {
    try {
        const aprobados = await Carpintero.listar({ estadoAprobacion: "aprobado" })
        res.status(200).json(aprobados.filter(carpinteroDisponible).map(camposPublicos))
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

// Campos visibles para CUALQUIER visitante, sin haber iniciado sesión (nunca celular ni cvUrl,
// a diferencia de camposPublicos, que es para usuarios ya autenticados).
const camposPublicosVisitante = (c) => ({
    _id: c._id,
    nombre: c.nombre,
    apellido: c.apellido,
    direccion: c.direccion,
    anios_experiencia: c.anios_experiencia,
    fotoUrl: c.fotoUrl,
})

// Listado público de carpinteros disponibles, para la página "/verPlano" (sin autenticación).
// Ver el perfil completo de un carpintero sigue requiriendo cuenta (listarAprobados/detalleAprobado).
const listarAprobadosPublico = async (req, res) => {
    try {
        const aprobados = await Carpintero.listar({ estadoAprobacion: "aprobado" })
        res.status(200).json(aprobados.filter(carpinteroDisponible).map(camposPublicosVisitante))
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

const detalleAprobado = async (req, res) => {
    try {
        const carpintero = await Carpintero.porId(req.params.id)
        if (!carpinteroDisponible(carpintero)) {
            return res.status(404).json({ msg: "Carpintero no encontrado" })
        }
        const [muebles, modelos3D] = await Promise.all([
            Mueble.listar({ carpintero: carpintero._id }),
            Model3D.listar({ carpintero: carpintero._id }),
        ])
        res.status(200).json({ ...camposPublicos(carpintero), muebles, modelos3D })
    } catch (error) {
        console.error(error)
        res.status(500).json({ msg: "❌ Error en el servidor" })
    }
}

export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword,
    login,
    perfil,
    actualizarPerfil,
    actualizarPassword,
    subirCV,
    subirFoto,
    verMiCV,
    listarAprobados,
    listarAprobadosPublico,
    detalleAprobado,
}
