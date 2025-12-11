async function apiSebraeRequest(method, endpoint, data = null, cacheId = undefined) {
    if (!localStorage.getItem('token')) throw new Error('Token inválido')

    // Verifica cache
    if (cacheId && localStorage.getItem(cacheId)) {
        return JSON.parse(localStorage.getItem(cacheId))
    }

    try {
        const response = await new Promise((resolve, reject) => {
            jQuery.ajax({
                type: method,
                url: `https://${window.API_URL}.pr.sebrae.com.br/${endpoint}`,
                dataType: "json",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": localStorage.getItem('token'),
                    "APP_KEY": appKey
                },
                data: data ? JSON.stringify(data) : null,
                success: resolve,
                error: reject
            })
        })

        // Salva no cache se necessário
        if (cacheId) localStorage.setItem(cacheId, JSON.stringify(response))

        return response
    } catch (error) {
        return error
    }
}

function maskCNPJ(value) {
    if (typeof value !== "string" && typeof value !== "number") return "" // Retorna string vazia se não for string ou número
    let v = value.toString().replace(/\D/g, "") // Remove tudo que não for número
    if (v.length !== 14) return v // Retorna sem máscara se não for um CNPJ válido (14 dígitos)
    return v.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
}