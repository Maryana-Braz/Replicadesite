async function storeUserSessionData(login_data) {
    try {
        // Salvando informações no localStorage seguindo o padrão do plugin legado
        localStorage.setItem("codAgente", login_data.data.sas_dados.usuario.codAgente)
        localStorage.setItem("userId", login_data.data.sas_dados.usuario.codAgente)
        localStorage.setItem("sas-dados", JSON.stringify(login_data.data.sas_dados))
        localStorage.setItem("usuario-nome", login_data.data.sas_dados.usuario.nome)
        localStorage.setItem("sexo", login_data.data.user_data.sexo)
        localStorage.setItem("tipo", login_data.data.user_data.tipo)
    } catch (error) {
        console.error("Erro na construção do menu:", error)
        localStorage.clear()
    }
}

function scheduleGuestMenuEventHandlers() {
    // Event: Open Menu Desktop
    jQuery('.open-modal').click(function() {
        jQuery('#loginModal').css('display', 'flex').hide().fadeIn()
    })

    // Event: Open Menu Mobile
    jQuery(document).on('click', '#mobileBtnAcessa', function () {
        jQuery('.login').click()
    })

    // Event: Open Menu Mobile
    jQuery(document).on('click', '#mobileBtnCadastro', function () {
        jQuery('.cadastrar').click()
    })
    return
}

async function processLogin(token = null) {
    try {
        const response = await new Promise((resolve, reject) => jQuery.ajax({
            url: menuScript.ajax_url,
            type: 'POST',
            data: {
                action: 'process_login',
                token
            },
            success: resolve,
            error: reject
        }))
        return response
    } catch(error) {
        return error
    }
}

function menuLoginRender(menu_layout, token = null) {
    // Veriricando se o layout do menu foi retornado
    jQuery('#modal-login-link').find('ul').css("justify-content", 'end')
    jQuery('#modal-login-link').find('ul').html(menu_layout)

    // Adicionar Eventos do menu deslogado
    if (!token) scheduleGuestMenuEventHandlers()
}

jQuery(document).ready(async function() {
    const token = localStorage.getItem("token")
    try {
        const response = await processLogin(token)
        menuLoginRender(response.data.menu_layout)
        
        // Salvando dados da sessãod o usuário no localStorage e construindo menu das empresas com seus eventos de cadastro...
        if(token) {
            storeUserSessionData(response)
            buildCompanyMenu()
        }
    } catch(error) {
        throw new Error('Erro ao montar layout do menu' . error)
    }
})
