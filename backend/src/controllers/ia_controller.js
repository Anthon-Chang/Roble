// Generación de imágenes con HuggingFace. La clave vive solo en el servidor.
const MODELO_URL = "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0"
const MAX_PROMPT = 500

export const generarImagen = async (req, res) => {
    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : ""
    if (!prompt || prompt.length > MAX_PROMPT) {
        return res.status(400).json({ msg: `El prompt es obligatorio (máximo ${MAX_PROMPT} caracteres)` })
    }
    if (!process.env.HUGGINGFACE_API_KEY) {
        return res.status(503).json({ msg: "La generación de imágenes no está configurada" })
    }
    try {
        const respuesta = await fetch(MODELO_URL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ inputs: prompt }),
            signal: AbortSignal.timeout(60000),
        })
        const tipo = respuesta.headers.get("content-type") || ""
        if (!respuesta.ok || !tipo.startsWith("image/")) {
            console.error("HuggingFace respondió", respuesta.status)
            return res.status(502).json({ msg: "No se pudo generar la imagen" })
        }
        res.type(tipo).send(Buffer.from(await respuesta.arrayBuffer()))
    } catch (error) {
        console.error(error)
        res.status(502).json({ msg: "No se pudo generar la imagen" })
    }
}
