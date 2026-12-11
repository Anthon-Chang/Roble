import { enviar } from "../config/mailer.js"

const escaparHtml = (texto) =>
  String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

// =====================================
// ENVÍO DE CORREO PARA REGISTRO
// =====================================
const sendMailToRegister = async (userMail, token, rol = "carpintero") => {
  const sufijo = rol === "cliente" ? "?rol=cliente" : ""
  return await enviar({
    enviar,
    to: [userMail],
    subject: "Bienvenido a ROBLE 🪚🧰",
    html: `
      <h1>Confirma tu cuenta</h1>
      <p>Hola, haz clic en el siguiente enlace para confirmar tu cuenta:</p>
      <a href="${process.env.URL_FRONTEND}confirm/${token}${sufijo}">
        Confirmar cuenta
      </a>
      <hr>
      <footer>El equipo de ROBLE te da la bienvenida.</footer>
    `,
  })
}

// =====================================
// ENVÍO DE CORREO PARA RECUPERAR PASSWORD
// =====================================
const sendMailToRecoveryPassword = async (userMail, token, rol = "carpintero") => {
  const sufijo = rol === "cliente" ? "?rol=cliente" : ""
  return await enviar({
    enviar,
    to: [userMail],
    subject: "Recupera tu contraseña - ROBLE",
    html: `
      <h1>ROBLE 🪚🧰</h1>
      <p>Has solicitado restablecer tu contraseña. El enlace es válido por 1 hora.</p>
      <a href="${process.env.URL_FRONTEND}reset/${token}${sufijo}">
        Clic para restablecer tu contraseña
      </a>
      <hr>
      <footer>El equipo de ROBLE está para ayudarte.</footer>
    `,
  })
}

// =====================================
// ENVÍO DE CORREO CON CREDENCIALES PARA CLIENTE
// =====================================
const sendMailToOwner = async (userMail, password) => {
  return await enviar({
    enviar,
    to: [userMail],
    subject: "Bienvenido a ROBLE - Tus credenciales de acceso",
    html: `
      <h1>ROBLE 🪚🧰</h1>
      <p>Gracias por unirte a nuestra plataforma.</p>
      <p>A continuación encontrarás tus credenciales de acceso:</p>

      <p><strong>Contraseña temporal:</strong> ${escaparHtml(password)}</p>

      <a href="${process.env.URL_FRONTEND}login">Iniciar sesión</a>

      <hr>
      <footer>El equipo de <strong>ROBLE</strong> está para servirte.</footer>
    `,
  })
}

// =====================================
// RESULTADO DE LA REVISIÓN DEL PERFIL DEL CARPINTERO (HU-002)
// =====================================
const sendMailEstadoPerfil = async (userMail, estado, motivo) => {
  const aprobado = estado === "aprobado"
  return await enviar({
    enviar,
    to: [userMail],
    subject: aprobado ? "Tu perfil fue aprobado - ROBLE" : "Tu perfil fue rechazado - ROBLE",
    html: aprobado
      ? `<h1>ROBLE 🪚🧰</h1>
         <p>Tu perfil fue aprobado. Ya puedes publicar mobiliario, modelos 3D y recibir proyectos.</p>
         <a href="${process.env.URL_FRONTEND}login">Iniciar sesión</a>`
      : `<h1>ROBLE 🪚🧰</h1>
         <p>Tu perfil fue rechazado por el administrador.</p>
         <p><strong>Motivo:</strong> ${escaparHtml(motivo || "No especificado")}</p>
         <p>Puedes corregir tu información, subir nuevamente tu CV y se revisará otra vez.</p>`,
  })
}

// =====================================
// AVISO AL ADMINISTRADOR: NUEVO CV POR REVISAR (HU-004)
// =====================================
const sendMailNuevoCV = async (adminMail, nombreCarpintero) => {
  return await enviar({
    enviar,
    to: [adminMail],
    subject: "Nuevo CV pendiente de revisión - ROBLE",
    html: `
      <h1>ROBLE 🪚🧰</h1>
      <p>El carpintero <strong>${escaparHtml(nombreCarpintero)}</strong> subió su CV y su perfil está pendiente de revisión.</p>
    `,
  })
}

// =====================================
// AVISO AL CLIENTE: SU PROYECTO SE CONGELÓ PORQUE EL CARPINTERO FUE SUSPENDIDO
// =====================================
const sendMailProyectoCongelado = async (clienteMail, nombreProyecto) => {
  return await enviar({
    enviar,
    to: [clienteMail],
    subject: "Tu proyecto está en pausa - ROBLE",
    html: `
      <h1>ROBLE 🪚🧰</h1>
      <p>Tu proyecto <strong>${escaparHtml(nombreProyecto)}</strong> quedó en pausa porque el carpintero asignado fue suspendido.</p>
      <p>No podrás pagar cuotas pendientes mientras dure la pausa. Nuestro equipo revisará tu caso y te contactará para reembolsarte o asignarte otro carpintero.</p>
    `,
  })
}

// =====================================
// AVISO AL CLIENTE: SU PROYECTO FUE REASIGNADO A OTRO CARPINTERO
// =====================================
const sendMailProyectoReasignado = async (clienteMail, nombreProyecto, nombreCarpintero) => {
  return await enviar({
    enviar,
    to: [clienteMail],
    subject: "Tu proyecto fue reasignado - ROBLE",
    html: `
      <h1>ROBLE 🪚🧰</h1>
      <p>Tu proyecto <strong>${escaparHtml(nombreProyecto)}</strong> ya tiene un nuevo carpintero asignado: <strong>${escaparHtml(nombreCarpintero)}</strong>.</p>
      <p>Ya puedes continuar con normalidad, incluyendo el pago de cuotas pendientes.</p>
    `,
  })
}

export { sendMailToRegister, sendMailToRecoveryPassword, sendMailToOwner, sendMailEstadoPerfil, sendMailNuevoCV, sendMailProyectoCongelado, sendMailProyectoReasignado }
