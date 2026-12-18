// La imagen se pide al backend: la clave de HuggingFace nunca llega al navegador.
async function generateAvatar(prompt) {
    try {
        const token = JSON.parse(localStorage.getItem("auth-token"))?.state?.token || ""
        const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/ia/imagen`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ prompt }),
        })
        return response.ok ? await response.blob() : null
    } catch (error) {
        console.error(error)
        return null
    }
}

// Un blob (Binary Large OBject) es una forma de guardar archivos, 
// como imágenes o videos, en la memoria del navegador.


const convertBlobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
        // se usa un lector de archivos
        const reader = new FileReader()
        // cuando termine, se devuelve el resultado (base64)
        reader.onloadend = () => resolve(reader.result)
        // si hay error, se rechaza
        reader.onerror = reject
        // se convierte el blob a base64
        reader.readAsDataURL(blob)
    })
}

// Es una forma de representar imágenes como texto, para 
// que se puedan ponerlas directamente en el HTML sin subirlas a un servidor.
// https://www.base64-image.de/

export {
    generateAvatar,
    convertBlobToBase64
}