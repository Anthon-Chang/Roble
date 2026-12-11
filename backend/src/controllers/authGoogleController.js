import { OAuth2Client } from "google-auth-library"
import Carpintero from "../models/carpintero.js"
import Cliente from "../models/Cliente.js"
import { crearTokenJWT } from "../middlewares/JWT.js"
import { crearTokenAleatorio, encryptPassword } from "../helpers/password.js"

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

const ROLES_VALIDOS = ["cliente", "carpintero"]

export const loginGoogle = async (req, res) => {
  try {
    const { credential, rol } = req.body

    if (!credential) {
      return res.status(400).json({ msg: "Falta el token de Google" })
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })

    const { email, given_name, family_name, email_verified } = ticket.getPayload()

    if (!email || !email_verified) {
      return res.status(401).json({ msg: "La cuenta de Google no tiene el correo verificado" })
    }

    // La cuenta puede ya existir como carpintero o como cliente: en ese caso se respeta
    // el rol con el que ya está registrada (el rol elegido en el botón solo aplica a cuentas nuevas).
    const carpinteroExistente = await Carpintero.porEmail(email)
    if (carpinteroExistente) {
      if (carpinteroExistente.status === false) {
        return res.status(403).json({ msg: "Tu cuenta está desactivada" })
      }
      let carpintero = carpinteroExistente
      if (!carpintero.confirmEmail || carpintero.provider !== "google") {
        carpintero = await Carpintero.actualizar(carpintero._id, { confirmEmail: true, provider: "google" })
      }
      return res.json({
        token: crearTokenJWT(carpintero._id, carpintero.rol, carpintero.tokenVersion),
        rol: carpintero.rol,
        estadoAprobacion: carpintero.estadoAprobacion,
      })
    }

    const clienteExistente = await Cliente.porEmail(email)
    if (clienteExistente) {
      if (clienteExistente.status === false) {
        return res.status(403).json({ msg: "Tu cuenta está desactivada" })
      }
      let cliente = clienteExistente
      if (cliente.provider !== "google" || cliente.confirmEmail === false) {
        cliente = await Cliente.actualizar(cliente._id, { provider: "google", confirmEmail: true })
      }
      return res.json({
        token: crearTokenJWT(cliente._id, cliente.rol, cliente.tokenVersion),
        rol: cliente.rol,
      })
    }

    // Cuenta nueva: se crea en la colección que el usuario eligió en el botón (cliente o carpintero)
    if (!ROLES_VALIDOS.includes(rol)) {
      return res.status(400).json({ msg: "Debes indicar si eres cliente o carpintero" })
    }

    if (rol === "carpintero") {
      // Igual que el registro normal de carpintero: queda pendiente de aprobación hasta que el admin revise su CV
      const nuevo = await Carpintero.crear({
        nombre: given_name || "Usuario",
        apellido: family_name || "",
        email,
        password: await encryptPassword(crearTokenAleatorio()),
        confirmEmail: true,
        provider: "google",
      })
      return res.json({
        token: crearTokenJWT(nuevo._id, nuevo.rol, nuevo.tokenVersion),
        rol: nuevo.rol,
        estadoAprobacion: nuevo.estadoAprobacion,
      })
    }

    const nuevo = await Cliente.crear({
      nombre: given_name || "Usuario",
      apellido: family_name || "",
      email,
      password: await encryptPassword(crearTokenAleatorio()),
      confirmEmail: true,
      provider: "google",
    })
    res.json({
      token: crearTokenJWT(nuevo._id, nuevo.rol, nuevo.tokenVersion),
      rol: nuevo.rol,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ msg: "Error al iniciar sesión con Google" })
  }
}
