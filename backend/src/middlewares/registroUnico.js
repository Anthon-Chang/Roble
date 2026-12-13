import { normalizarEmail } from "../helpers/password.js"

// Correos con un registro en curso. El controlador consulta y luego crea (no es atómico), así que
// dos peticiones simultáneas pasarían ambas la validación. Vive en memoria: cubre una sola instancia.
const enCurso = new Set()

export const evitarRegistroDuplicado = (req, res, next) => {
    const email = req.body?.email
    if (typeof email !== "string" || !email.trim()) return next()

    const clave = normalizarEmail(email)
    if (enCurso.has(clave)) {
        return res.status(409).json({ msg: "Ya se está procesando un registro con este correo" })
    }
    enCurso.add(clave)
    res.once("close", () => enCurso.delete(clave))
    next()
}
