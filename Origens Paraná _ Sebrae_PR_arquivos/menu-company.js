let appKey = "c5a76ae8-1d94-45d2-ab49-298fa893bbed"
let listaEmpresa = null
var empresaPrincipal = null

jQuery(document).on('mousemove', function (e) {
	jQuerydescription = jQuery(".description")
	jQuery('.map-svg').hover(function () {
		jQuery(this).attr("class", "map-svg hover-effect")
		jQuerydescription.addClass('active')
		jQuerydescription.html(jQuery(this).attr('id'))
	}, function () {
		jQuerydescription.removeClass('active')
	})
	jQuerydescription.css({
		left: e.pageX,
		top: e.pageY - 70
	})
})

function popupEventHandler() {
	jQuery(document).on('elementor/popup/show', (event, id, instance) => {
		console.log('TODO: Modal ID' + id) // TODO: Descobrir qual o ID do Modal que está abrindo
		if (id == 37340 || id == 680) {
			mostraEmpresas()
		}
	})
}

async function buildCompanyMenu() {
	if (localStorage.getItem("token") && localStorage.getItem("codAgente")) {
        try {
            var codAgente = localStorage.getItem("codAgente")
            listaEmpresa = await apiSebraeRequest('GET', 'crm-api/agente/' + codAgente + '/vinculo', null, 'agente-vinculo')
            empresaPrincipal = await apiSebraeRequest('GET', 'crm-api/agente/' + codAgente + '/vinculo/empresaPrincipal', null, 'agente-vinculo-empresaPrincipal')
            empresaPrincipal = empresaPrincipal.codigo
			popupEventHandler()

			// Get the button that opens the modal
			var btnCadastrar = jQuery('li.cadastrar, li.cadastrar a')
			btnCadastrar.click(function () {
				if (jQuery(window).width() < 960) {
					if (jQuery('.mobmenu-overlay').is(':visible')) {
						jQuery('.mobmenu-right-alignment').removeClass('show-panel')
						jQuery('body').removeClass('show-nav-right')
						jQuery('.mob-menu-header-holder').css('display', 'none')
					}
				}
				jQuery('.modal#loginModal').css('display', 'none')
				jQuery('.modal#signupModal').css('display', 'block')
				jQuery('#cadastro-response').empty()
			})
			
        } catch(err) {
			popupEventHandler()
        }
	}
}

function mostraEmpresas() {
	jQuery('#wise-login-list-menu').find('li').each(function (i) {
		if (i == 1) {
			jQuery(this).addClass('semborda')
			
			// withCompany FIX Gambiarras wise
			let htmlEmpresas = '<div style="display:none;" id="divSasEmpresas">'
            htmlEmpresas += '<li class="elementor-icon-list-item" style="flex-direction: column;align-items: baseline;padding-left: 20px;padding-right: 10px;">'
            if (listaEmpresa) {
                listaEmpresa.forEach(function (item) {
					const documentId = item.docId ? item.docId : item.documentId
                    const name = item.descricao ? item.descricao : item.nome
					htmlEmpresas += '<div class="sasEmpresa">' +
                        '<input type="radio" name="sasEmpresaRd" value="' + item.codigo + '" class="sasEmpresaRd" ' + (empresaPrincipal == item.codigo ? 'checked' : '') + ' />' +
                        '<div class="sasEmpresaNome">' +
                        '<span>' + name + '</span> <span class="sasEmpresaDocId">' + maskCNPJ(documentId) + '</span>' +
                        '</div>' +
                        '</div> '
                })
            }
            htmlEmpresas += '<div class="sasEmpresaLink">Cadastrar nova empresa</div>'
            htmlEmpresas += '</li></div>'
    
            jQuery('#divSasEmpresas').remove()
            jQuery('body').append(htmlEmpresas)
			jQuery(this).after(jQuery('#divSasEmpresas').html())

			// Evento para adicionar a empresa principal
			jQuery('.sasEmpresaRd').unbind('change').on('change', async function () {
				localStorage.removeItem('agente-vinculo-empresaPrincipal')
				empresaPrincipal = jQuery(this).attr('value')
				let codAgente = localStorage.getItem("codAgente")
				await apiSebraeRequest('PUT', 'crm-api/agente/' + codAgente + '/vinculo/' + empresaPrincipal)
			})

			// Evento para adicionar formulário de cadastro de empresas no layout
			jQuery('.sasEmpresaLink').unbind('click').on('click', function () {
				var htmlForm = '<label class="sasEmpresaLabel">' +
					'CNPJ' +
					'</label>' +
					'<input type="text" class="sasEmpresaInput" value="" name="txtEmpresaCnpj" id="txtEmpresaCnpj"/>' +
					'<span class="erroCadastroEmpresa txtEmpresaCnpj"><strong>Ops! Parece que algo deu errado.</strong> Verifique se o CNPJ informado está correto e tente novamente</span>'
				htmlForm += '<label class="sasEmpresaLabel">' +
					'RAZÃO SOCIAL' +
					'</label>' +
					'<input type="text" class="sasEmpresaInput" value="" name="txtEmpresaRazao" id="txtEmpresaRazao"/>'+
					'<span class="erroCadastroEmpresa txtEmpresaRazao">Digite a razão social da sua empresa</span>'
				htmlForm += '<div class="sasEmpresaBotoes">' +
					'<input type="button" class="sasEmpresaCancelar" value="CANCELAR" name="sasBtnEmpresaCancelar" id="sasBtnEmpresaCancelar" />' +
					'<button type="button" class="sasEmpresaSalvar" value="CADASTRAR" name="sasBtnEmpresaSalvar" id="sasBtnEmpresaSalvar">' +
					'<span class="sasTxtEmpresaSalvar">CADASTRAR</span>' +
					'<div class="spinnerBtnSasEmpresaSalvar"></div>'+
					'</button>'+
					'</div>'

				htmlForm += '<span class="erroCadastroEmpresa retornoCadastroEmpresa">Erro</span>'
				jQuery(this).parent().html(htmlForm)
				jQuery('input[name="txtEmpresaCnpj"]').mask('00.000.000/0000-00', { reverse: true })
				jQuery('.sasTxtEmpresaSalvar').show()
				jQuery('.spinnerBtnSasEmpresaSalvar').hide()

				// Evento para salvar a empresa
				jQuery('.sasEmpresaSalvar').unbind('click').on('click', async function () {
					jQuery(this).prop('disabled', true)
					jQuery('.sasTxtEmpresaSalvar').hide()
					jQuery('.retornoCadastroEmpresa').hide()
					jQuery('.spinnerBtnSasEmpresaSalvar').show()
					let codAgente = localStorage.getItem("codAgente")
					let token = localStorage.getItem("token")
					let cnpj = jQuery('.sasEmpresaInput[name="txtEmpresaCnpj"]').val().replaceAll('.', '').replaceAll('-', '').replaceAll('/', '')
					let razao = jQuery('.sasEmpresaInput[name="txtEmpresaRazao"]').val()
					var objAgentePj = null

					// Validação de erros no formulário
					if (cnpj == null || razao == null || cnpj == '' || razao == '') {
						if (razao == null || razao == '') {
							jQuery('#txtEmpresaRazao').addClass('errorBorderCadastroEmpresa')
							jQuery('.txtEmpresaRazao').show()
						} else {
							jQuery('#txtEmpresaRazao').removeClass('errorBorderCadastroEmpresa')
							jQuery('.txtEmpresaRazao').hide()
						}
						if (cnpj == null || cnpj == '') {
							jQuery('#txtEmpresaCnpj').addClass('errorBorderCadastroEmpresa')
							jQuery('.txtEmpresaCnpj').show()
						} else {
							jQuery('#txtEmpresaCnpj').removeClass('errorBorderCadastroEmpresa')
							jQuery('.txtEmpresaCnpj').hide()
						}
						jQuery('.spinnerBtnSasEmpresaSalvar').hide()
						jQuery('.sasTxtEmpresaSalvar').show()
						jQuery('.sasEmpresaSalvar').prop('disabled', false)
						return
					}
					// Limpando cache
					localStorage.removeItem('agente-vinculo')
					
					jQuery('.txtEmpresaRazao').hide()
					jQuery('#txtEmpresaRazao').removeClass('errorBorderCadastroEmpresa')
					jQuery('.txtEmpresaCnpj').hide()
					jQuery('#txtEmpresaCnpj').removeClass('errorBorderCadastroEmpresa')
					
					// Buscando informações da empresa no SMART
					let responseAgentSearch = null
					try {
						responseAgentSearch = await apiSebraeRequest('GET', 'crm-api/agente-pesquisa?docId=' + cnpj)
					} catch {
						jQuery('.sasTxtEmpresaSalvar').show()
						jQuery('.spinnerBtnSasEmpresaSalvar').hide()
						jQuery('.sasEmpresaSalvar').prop('disabled', false)
					}

					// Utlizando dados da empresa já cadastrada no smart para o vinculo com PF
					if (responseAgentSearch.length > 0 && responseAgentSearch != null) {
						objAgentePj = responseAgentSearch[0]
					}
					else { // Caso a empresa não exista cadastramos ela no SMART antes de atribuir o vinculo
						let obj = {
							"cnpj": cnpj,
							"razaoSocial": razao
						}
						try {
							objAgentePj = await apiSebraeRequest('POST', 'crm-api/pj', obj)
						} catch {
							jQuery('.retornoCadastroEmpresa').show()
							jQuery('.retornoCadastroEmpresa').html(response.responseJSON.message)
							jQuery('.txtEmpresaRazao').hide()
							jQuery('#txtEmpresaRazao').removeClass('errorBorderCadastroEmpresa')
							jQuery('.txtEmpresaCnpj').hide()
							jQuery('#txtEmpresaCnpj').removeClass('errorBorderCadastroEmpresa')

							objAgentePj = null
							jQuery('.sasTxtEmpresaSalvar').show()
							jQuery('.spinnerBtnSasEmpresaSalvar').hide()
							jQuery('.sasEmpresaSalvar').prop('disabled', false)
						}
					}

					if (objAgentePj != null) {
						var valida = true
						listaEmpresa.forEach(function (item) {
							if (item.codigo == objAgentePj.codigo) {
								jQuery('.retornoCadastroEmpresa').show()
								jQuery('.retornoCadastroEmpresa').html('Empresa já esta na sua lista!')
								valida = false
								jQuery('.sasTxtEmpresaSalvar').show()
								jQuery('.spinnerBtnSasEmpresaSalvar').hide()
								jQuery('.sasEmpresaSalvar').prop('disabled', false)
							}
						})

						if (valida) {
							try {
								await apiSebraeRequest('DELETE', 'crm-api/agente/' + codAgente + '/vinculo/' + objAgentePj.codigo)
							} catch { }
							
							// Vinculando cliente a empresa cadastrada
							let objVinculo = {
								"codigoEmpresa": objAgentePj.codigo,
								"codigoPessoa": codAgente,
								"codigoVinculo": 733
							}
							
							// TODO: Não sei porque não consigo remover o ajax daqui 
							jQuery.ajax({
								type: "POST",
								async: false,
								headers: {
									"Content-Type": "application/json",
									'Authorization': token,
									'APP_KEY': appKey
								},
								url: 'https://'+window.API_URL+'.pr.sebrae.com.br/crm-api/agente/' + codAgente + '/vinculo/' + objAgentePj.codigo,
								data: JSON.stringify(objVinculo),
								success: function () {
									listaEmpresa.push(objAgentePj)
									jQuery('.sasEmpresaCancelar').parent().parent().remove()
									jQuery('.sasTxtEmpresaSalvar').show()
									jQuery('.spinnerBtnSasEmpresaSalvar').hide()
									jQuery('.sasEmpresaSalvar').prop('disabled', false)
									mostraEmpresas()
								},
								error: function () {
									jQuery('.sasTxtEmpresaSalvar').show()
									jQuery('.spinnerBtnSasEmpresaSalvar').hide()
									jQuery('.sasEmpresaSalvar').prop('disabled', false)
									jQuery('.retornoCadastroEmpresa').show()
									jQuery('.retornoCadastroEmpresa').html('Erro ao cadastrar empresa!')
								}
							})
						}
					}
				})

				jQuery('.sasEmpresaCancelar').unbind('click').on('click', function () {
					jQuery('.sasTxtEmpresaSalvar').show()
					jQuery('.spinnerBtnSasEmpresaSalvar').hide()
					jQuery('.sasEmpresaSalvar').prop('disabled', false)
					jQuery(this).parent().parent().remove()
					mostraEmpresas()
				})
			})
		}
	})
}
