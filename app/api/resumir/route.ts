function getVideoId(url: string) {
    const match = url.match(/(?:v=|youtu\.be\/)([^&]+)/);
    return match ? match[1] : null;
}

export async function POST(req: Request) {
    const { texto, tipo } = await req.json();

    if (!texto) {
        return Response.json({ resumen: "Escribe algo primero" });
    }

    let instruccion = "";

    if (tipo === "corto") instruccion = "Haz un resumen corto.";
    if (tipo === "largo") instruccion = "Haz un resumen detallado.";
    if (tipo === "puntos") instruccion = "Resume en puntos clave.";

    let contenido = texto;

    if (texto.includes("youtube.com") || texto.includes("youtu.be")) {
        const id = getVideoId(texto);

        if (id) {
            try {
                const res = await fetch(
                    `https://api.socialkit.dev/youtube/transcript?url=https://youtube.com/watch?v=${id}`
                );

                const data = await res.json();

                if (data.transcript) {
                    contenido = data.transcript;
                } else {
                    contenido = "No se pudo obtener el transcript del video.";
                }

            } catch {
                contenido = "Error al obtener transcript del video.";
            }
        }
    }

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    {
                        role: "user",
                        content: `${instruccion}\n\n${contenido}`,
                    },
                ],
            }),
        });

        const text = await response.text();
        console.log("Respuesta GROQ:", text);

        if (!response.ok) {
            return Response.json({
                resumen: "Error en la API",
            });
        }

        const data = JSON.parse(text);

        const resumen =
            data.choices?.[0]?.message?.content || "Error generando resumen";

        return Response.json({ resumen });

    } catch (error) {
        console.error(error);

        return Response.json({
            resumen: "Error interno",
        });
    }
}