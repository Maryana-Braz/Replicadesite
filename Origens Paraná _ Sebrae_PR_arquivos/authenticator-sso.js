const reload = !localStorage.getItem('token')

window.addEventListener('message', async (event) => {
    const { token, sebraeAutenticadorToken } = event.data
    if (sebraeAutenticadorToken) {
        localStorage.setItem('token', token)
        localStorage.setItem('sebraeAutenticadorToken', sebraeAutenticadorToken)
        await processLogin(token) // Salvar a sessão do cliente antes do reload
        if (reload) window.location.reload()
    }
})

/**
 * Remove o parâmetro 'token' da URL atual e atualiza no navegador (sem reload).
 */
function cleanTokenFromBrowserUrl() {
    const url = new URL(window.location.href);
    if (url.searchParams.has('token')) {
        url.searchParams.delete('token');
        window.history.replaceState(null, '', url.toString());
        console.log('Parâmetro token removido da URL com sucesso.');
    } else {
        console.log('Nenhum parâmetro token encontrado na URL.');
    }
}

// TODO: Medida paleativa para SSO pois o SSO do keycloak não está funcionando para dominios diferentes
window.addEventListener("DOMContentLoaded",  async () => {
    const urlParams = new URLSearchParams(window.location.search)
    const token = urlParams.get('token')
    if (typeof token !== 'string') return

    // Verificação JWT
    const base64urlPattern = /^[A-Za-z0-9_-]+$/
    if(token.split('.').length === 3 && token.split('.').every(part => base64urlPattern.test(part))) { 
        const responseLogin = await fetch(
        sso.sso_url + `autenticador-api/api/public/login/validar-token`,
        {
            headers: {
                'Autenticador-Access-Token': `Bearer ${token}`,
                clientId: 'frontend-angular',
                clientSecret: 'frontend',
                'Content-Type': 'application/json',
            },
            method: 'GET',
        })

        if (responseLogin.status === 200 || responseLogin.status === 201) {
            const body = await responseLogin.json()
            localStorage.setItem('token', body.sebraeServicesToken)
            localStorage.setItem('sebraeAutenticadorToken', body.sebraeAutenticadorToken)
            await processLogin(body.sebraeServicesToken) // Salvar a sessão do cliente antes do reload
            cleanTokenFromBrowserUrl()
            if (reload) window.location.reload()
        }
        return
    }

    // Veirificação de token SAS
    const responseLogin = await fetch(
    sso.sso_url + `autenticador-api/api/public/login/sas-token-exchange`,
    {
        headers: {
            'Authorization': `${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            token: token,
            clientId: 'frontend-angular',
            clientSecret: 'frontend',
        }),
        method: 'POST',
    })

    if (responseLogin.status === 200 || responseLogin.status === 201) {
        const body = await responseLogin.json()
        localStorage.setItem('token', body.sebraeServicesToken)
        localStorage.setItem('sebraeAutenticadorToken', body.sebraeAutenticadorToken)
        await processLogin(body.sebraeServicesToken) // Salvar a sessão do cliente antes do reload
        cleanTokenFromBrowserUrl()
        if (reload) window.location.reload()
    }
})
