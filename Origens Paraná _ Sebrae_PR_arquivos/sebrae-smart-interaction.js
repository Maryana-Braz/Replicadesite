// localStorage.setItem('token', '') // Test
// localStorage.setItem('codAgente', '') // Test

function closeMessageFeedback() {
    const element = document.getElementById('feedback-message-smart-interaction')
    if(element) {
        element.parentNode.removeChild(element)
    }
}

function openMessageFeedback(message, backgroundColor = '#bd1f36', color = '#fff', exitHoverColor = '#6e1423') {
    document.body.innerHTML += `
    <div class="feedback-message-smart-interaction" id="feedback-message-smart-interaction">
        <p>${message}</p>
        <div onclick="closeMessageFeedback()">×</div>
    </div>

    <style>
        .feedback-message-smart-interaction {
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: ${backgroundColor};
            color: ${color};
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
            display: flex;
            align-items: center;
            z-index: 1000;
        }

        .feedback-message-smart-interaction p {
            margin: 0;
            padding-right: 10px;
        }

        .feedback-message-smart-interaction div {
            background: none;
            border: none;
            font-size: 18px;
            padding-right: 8px;
            padding-left: 7px;
            border-radius: 5px;
            color: ${color};
            cursor: pointer;
        }

        .feedback-message-smart-interaction div:hover {
            background-color: ${exitHoverColor};
        }
    </style>
    `
}

const showLoadingSmartInteraction = (settings) =>  {
    if(settings.component_type == 'video') return 
    const button = jQuery('.action-smart-interaction')
    const spinner = jQuery('.loading-spinner')
    button.hide()
    spinner.show()
}

const hideLoadingSmartInteraction = (settings) => {
    if(settings.component_type == 'video') return
    const button = jQuery('.action-smart-interaction')
    const spinner = jQuery('.loading-spinner')
    button.show()
    spinner.hide()
}

const sendInteraction = async (settings) => {
    await jQuery.ajax({
        url: customWidgetAjax.ajax_url,
        type: 'POST',
        data: {
            action: 'gera_interacao',
            settings: settings,
        },
        success: function(response) {
            hideLoadingSmartInteraction(settings)
            if(settings.component_type === 'button') {
                // console.log('Success:', response);
                window.location = settings.href_button.url
            }
        },
        error: function(error) {
            hideLoadingSmartInteraction(settings)
            console.error('Erro ao enviar interação.', error)
            openMessageFeedback('Erro ao se comunicar com o servidor. Tente Novamente mais tarde')
            setTimeout(() => closeMessageFeedback(), 5000)
        }
    })
}

async function handlerTypeContabilization($) {
    const rawSettings = $('.settings-smart-interaction').attr('data-settings')
    if(!rawSettings) return
    const settings = JSON.parse(rawSettings)

    switch(settings.component_type) {
        case 'button':
                const urlRedirection = localStorage.getItem('smart-interaction-redirect-url')
                if(urlRedirection && !localStorage.getItem('token') && !localStorage.getItem('codAgente')) {
                    localStorage.removeItem('smart-interaction-redirect-url')
                }

                if(urlRedirection && localStorage.getItem('token') && localStorage.getItem('codAgente')) {
                    // Desabilitar o botão e mostrar o spinner
                    showLoadingSmartInteraction(settings)
                    localStorage.removeItem('smart-interaction-redirect-url')
                    await sendInteraction(settings)
                }
            break
        case 'content':
            await sendInteraction(settings)
            break
        case 'video':
            // O vídeo é chamado diretamente do template
            break
        default:
            break
    }
}

jQuery(document).ready(async ($) => {
    handlerTypeContabilization($)
    $('.action-smart-interaction').on('click', async (e) => {
        e.preventDefault()
        e.stopPropagation()

        const $element = $(e.currentTarget)
        const settings = $element.data('settings')
        
        // Desabilitar o botão e mostrar o spinner
        showLoadingSmartInteraction(settings)

        if(!localStorage.getItem('token') && !localStorage.getItem('codAgente')) {
            document.getElementById("loginModal").style.display = "block"

            // Lógica para manter compatibilidade com o login LEGADO
            if(document.getElementsByClassName("esqueci-minhasenha")[0]) {
                document.getElementsByClassName("esqueci-minhasenha")[0].style.display = "none"
            }
            
            // Guardar url para redirecionamento após o login
            if(settings.href_button && settings.component_type === 'button') {
                localStorage.setItem('smart-interaction-redirect-url', settings.href_button.url)
            }
            // Reabilitar o botão e esconder o spinner se o usuário não estiver logado
            hideLoadingSmartInteraction(settings)
            return
        }
        
        try {
            await sendInteraction(settings)
        } catch (error) {
            console.error('Erro ao enviar interação.', error)
        } finally {
            // Reabilitar o botão e esconder o spinner após a requisição
            hideLoadingSmartInteraction(settings)
        }
    })
})
