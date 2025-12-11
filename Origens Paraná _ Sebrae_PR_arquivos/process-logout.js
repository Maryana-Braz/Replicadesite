function clearCredentials() {
    // 1. Remover itens específicos antes de limpar tudo
    localStorage.removeItem('token')
    localStorage.removeItem('sebraeServicesToken')

    // 2. Remover todos os dados do localStorage e sessionStorage
    localStorage.clear()
    sessionStorage.clear()

    // 3. Remover todos os cookies do domínio atual
    document.cookie.split(";").forEach(function (c) {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/")
    })

    // 4. Enviar uma mensagem para **todas as abas** removerem os dados
    const logoutChannel = new BroadcastChannel('logout_channel')
    logoutChannel.postMessage({ action: "clear_local_storage" })

    // 5. Enviar mensagem para o iframe (caso necessário)
    const iframe = document.getElementById('authenticator-iframe')
    if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage({ logout: true }, '*')
    }
}

jQuery(document).ready(function ($) {
    // Escuta mensagens de logout enviadas por outras abas
    const logoutChannel = new BroadcastChannel('logout_channel')
    logoutChannel.onmessage = (event) => {
        if (event.data.action === "clear_local_storage") {
            clearCredentials()
        }
    }

    // Verifica se a URL contém ?action=logout e inicia o processo
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.has('action') && urlParams.get('action') === 'logout') {
        clearCredentials()

        // Faz a requisição AJAX para deslogar no WordPress
        $.ajax({
            url: sebraeLogout.ajax_url,
            type: "POST",
            data: {
                action: "sebrae_logout",
                nonce: sebraeLogout.nonce
            },
            success: async (response) => {
                if (response.success) {
                    // Remover o parâmetro ?action=logout antes do reload
                    const newUrl = window.location.origin + window.location.pathname
                    window.history.replaceState({}, document.title, newUrl)
                    const response = await processLogin()
                    menuLoginRender(response.data.menu_layout)
                    window.location.reload()
                }
            },
            error: (xhr, status, error) => {
                console.error("Erro na requisição AJAX:", error);
            }
        })
    }
})
