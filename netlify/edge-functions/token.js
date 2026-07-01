export default async function(request, context) {
    // CORS заголовки для вашего калькулятора
    const headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS"
    };

    // Одобряем предварительный запрос браузера
    if (request.method === "OPTIONS") {
        return new Response("", { status: 200, headers });
    }

    if (request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405, headers });
    }

    try {
        const body = await request.json();

        const googleParams = new URLSearchParams({
            client_id: body.client_id,
            client_secret: Deno.env.get("GOOGLE_CLIENT_SECRET"), // Чтение переменной в Edge-функциях
            grant_type: body.grant_type,
            redirect_uri: body.redirect_uri
        });

        if (body.code) googleParams.append('code', body.code);
        if (body.refresh_token) googleParams.append('refresh_token', body.refresh_token);

        const googleResponse = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: googleParams.toString()
        });

        const data = await googleResponse.json();

        return new Response(JSON.stringify(data), {
            status: googleResponse.status,
            headers: { ...headers, "Content-Type": "application/json" }
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: "Internal Server Error", details: error.message }), {
            status: 500,
            headers: { ...headers, "Content-Type": "application/json" }
        });
    }
}

// Настройка пути: говорим Netlify слушать именно этот адрес
export const config = { path: "/api/token" };
