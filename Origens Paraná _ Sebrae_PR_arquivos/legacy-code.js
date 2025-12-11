jQuery(document).ready(function () {
	// Verificando se o cliente tem permissão
	if (document.getElementById("isAuthenticated") !== null) {
		isLogged()
	}
	// Verificando se o cliente tem permissão
	if (document.getElementById("isAuthenticatedDisp") !== null) {
		isLoggedInDisp()
	}
})

function isLogged() {
	if (document.getElementById("isAuthenticated") !== null) {
		var value = localStorage.getItem("token")
		var actualPage = window.location.href
		if (actualPage !== 'https://www.sebraepr.com.br/conteudo-restrito/' && actualPage !== 'https://www.sebraepr.com.br/sem-permissao/') {
			localStorage.setItem('restrictPage', actualPage)
		}
		if (value) {
			console.log('entrou autenticado')
			var loadingContent = document.getElementById("loading-content")
			var spinnerContent = document.getElementById("spinner-content")
			loadingContent.remove()
			spinnerContent.remove()
			jQuery("#protected-content").addClass("row-container")
			jQuery("#protected-content").removeClass("hidden").addClass("shown")
		} else {
			window.location.replace("https://www.sebraepr.com.br/conteudo-restrito/")
		}
	}
}

function isLoggedInDisp(disp) {
	var actualPage = window.location.href
	if (actualPage !== 'https://www.sebraepr.com.br/conteudo-restrito/' && actualPage !== 'https://www.sebraepr.com.br/sem-permissao/') {
		localStorage.setItem('restrictPage', actualPage)
	}
    var value = localStorage.getItem("token")
    if (value) {
        let disponibilizacoes = []
        disponibilizacoes.push(disp)
        let obj = {
            "disponibilizacoes": disponibilizacoes
        }

        jQuery.ajax({
            type: "POST",
            dataType: "json",
            headers: {
                'Content-Type': "application/json",
                'Authorization': value,
                'APP_KEY': appKey
            },
            url: "https://"+window.API_URL+".pr.sebrae.com.br/nova-loja-spring-api/loja/sebrae/participante/verifica-usuario-inscrito",
            async: true,
            data: JSON.stringify(obj),
            success: function (data) {
                console.log(data)
                if (!data || data.content == false) {
                    window.location.replace("https://www.sebraepr.com.br/sem-permissao/")
                }

                if (data && data.content == true) {
                    console.log('entrou')
                    var loadingContent = document.getElementById("loading-content")
                    var spinnerContent = document.getElementById("spinner-content")
                    if (loadingContent) {
                        loadingContent.remove()
                    }
                    if (spinnerContent) {
                        spinnerContent.remove()
                    }
                    jQuery("#protected-content").removeClass("hidden").addClass("shown")
                }
            },
            error: function (data) {
                window.location.replace("https://www.sebraepr.com.br/sem-permissao/")
            },
        })
    } else {
        window.location.replace("https://www.sebraepr.com.br/conteudo-restrito/")
    }
}

const getUrlParameter = function getUrlParameter(sParam) {
	var sPageURL = window.location.search.substring(1),
		sURLVariables = sPageURL.split('&'),
		sParameterName,
		i

	for (i = 0; i < sURLVariables.length; i++) {
		sParameterName = sURLVariables[i].split('=')

		if (sParameterName[0] === sParam) {
			return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1])
		}
	}
}
