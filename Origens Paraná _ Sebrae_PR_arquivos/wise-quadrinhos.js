jQuery(document).ready(function () {
    
    jQuery('.radQuadriOnde').change(function () {
        if (jQuery(this).val() == '1') {
            jQuery('.divQuadriSecretaria').hide();
            jQuery('.divQuadriSecretaria').find('input').prop("disabled", true);
        } else {
            jQuery('.divQuadriSecretaria').find('input').prop("disabled", false);
            jQuery('.divQuadriSecretaria').show();
        }
    });

    jQuery('#btnDelProfessor').hide();
    jQuery('.spinnerBtnCadastrarProfessor').hide();
    jQuery('.spinnerBtnQuadriEnviar').hide();
    jQuery('.spinnerBtnCadastrarProfessor').hide();
    jQuery('.spinnerValidaCep').hide();

    jQuery('#btnAddProfessor').click(function () {

        jQuery('#btnAddProfessor').prop("disabled", true);
        jQuery('.spinnerBtnCadastrarProfessor').show();

        var form = jQuery(this).closest('form');
        var hdnQtdProfessor = form.find('#hdnQtdProfessor');

        jQuery.ajax({
            url: ajaxObject.ajaxUrl,
            type: 'POST',
            dataType: 'json',
            data: {
                action: 'get_professor',
                qtdProfessor: parseInt(hdnQtdProfessor.val(), 10)
            },
            success: function (response) {
                if (response.success) {
                    jQuery('#divQuadriProfessores').append(response.data.strHtmlForm)
                    hdnQtdProfessor.val(parseInt(hdnQtdProfessor.val(), 10) + 1);
                    jQuery('#btnDelProfessor').show();
                    bindingQuadriElemments();
                }
            },
            error: function (xhr, status, error) {
                alert('Falha ao adicionar professores!');
            },
            complete: function () {
                jQuery('#btnAddProfessor').prop("disabled", false);
                jQuery('.spinnerBtnCadastrarProfessor').hide();
            }
        });
    });

    jQuery('#btnDelProfessor').click(function () {

        var form = jQuery(this).closest('form');

        form.find('#btnDelProfessor').prop("disabled", true);
        form.find('.spinnerBtnCadastrarProfessor').show();
        form.find('#divProfessor_' + form.find('#hdnQtdProfessor').val()).remove();
        form.find('#hdnQtdProfessor').val(parseInt(form.find('#hdnQtdProfessor').val(), 10) - 1);
        if (form.find('#hdnQtdProfessor').val() == '1') {
            form.find('#btnDelProfessor').hide();
        }
        form.find('#btnDelProfessor').prop("disabled", false);
        form.find('.spinnerBtnCadastrarProfessor').hide();
    });

    jQuery('.btnQuadriEnviar').click(function (e) {

        var form = jQuery(this).closest('form');
        
        form.find('.btnQuadriEnviar').prop("disabled", true);
        form.find('.spinnerBtnQuadriEnviar').show();

        var error = false;
        form.find('input:not(:submit):not(:radio)').each(function () {
            if (jQuery(this).attr('quadri-required') == 'true' && jQuery(this).val() == '') {
                form.find(jQuery('.' + jQuery(this).attr('name'))).show();
                error = true;
            }
            else {
                form.find(jQuery('.' + jQuery(this).attr('name'))).hide();
            }

            if (jQuery(this).hasClass('quadriValidaEmail')) {
                if (!validarEmail(jQuery(this).val())) {
                    form.find('.' + jQuery(this).attr('quadri-valida')).show();
                    error = true;
                } else {
                    form.find('.' + jQuery(this).attr('quadri-valida')).hide();
                }
            }

        });
        
        if (form.find('#txtQuadriInstInep').val() == '' && form.find('#txtQuadriInstCnpj').val() == '') {
            form.find('.txtQuadriInstInep').show();
            form.find('.txtQuadriInstCnpj').show();
            error = true;
        }
        else {
            form.find('.chkQuadriAceiteDados').hide();
        }

        
        
        if (form.find('#chkQuadriAceiteDados').is(':checked') == false) {
            form.find('.chkQuadriAceiteDados').show();
            error = true;
        }
        else {
            form.find('.chkQuadriAceiteDados').hide();
        }

        if (form.find('#chkQuadriAceiteTermo').is(':checked') == false) {
            form.find('.chkQuadriAceiteTermo').show();
            error = true;
        }
        else {
            form.find('.chkQuadriAceiteTermo').hide();
        }

        if (form.find('#chkQuadriAceiteQtd').is(':checked') == false) {
            form.find('.chkQuadriAceiteQtd').show();
            error = true;
        }
        else {
            form.find('.chkQuadriAceiteQtd').hide();
        }

        if (error == true) {
            e.preventDefault();
            form.find('.btnQuadriEnviar').prop("disabled", false);
            form.find('.spinnerBtnQuadriEnviar').hide();
        } else {

            var divForm = jQuery('#divQuadriForm_' + form.find('#hdnQuadriTipo').val());
            var divSucesso = jQuery('#divQuadriSucesso_' + form.find('#hdnQuadriTipo').val());


            if (form.find('#hdnQuadriTipo').val() == 1 && form.find('#radQuadriOnde_1').is(':checked') ) {
                form.find('#txtQuadriEntregaLogradouro').attr('disabled', false);
                form.find('#txtQuadriEntregaBairro').attr('disabled', false);
                form.find('#cmbQuadriEntregaCidade').attr('disabled', false);
            }

            var disabled = form.find('#txtQuadriInstLogradouro').attr('disabled');

            if (disabled == 'disabled') {
                form.find('#txtQuadriInstLogradouro').attr('disabled', false);
                form.find('#txtQuadriInstBairro').attr('disabled', false);
                form.find('#cmbQuadriInstCidade').attr('disabled', false);
            }

            jQuery.ajax({
                url: ajaxObject.ajaxUrl,
                type: 'POST',
                dataType: 'json',
                data: {
                    action: 'post_quadri_enviar',
                    form: form.serialize()
                },
                success: function (response) {
                    if (response.success) {
                        divForm.hide();
                        divSucesso.show();
                        form.trigger('reset');
                    } else {
                        alert(response.data.mensagem);
                    }
                },
                error: function (xhr, status, error) {
                    divForm.show();

                    if (disabled == 'disabled') {
                        form.find('#txtQuadriInstLogradouro').attr('disabled', true);
                        form.find('#txtQuadriInstBairro').attr('disabled', true);
                        form.find('#cmbQuadriInstCidade').attr('disabled', true);
                    }

                    if (form.find('#hdnQuadriTipo').val() == 1 && form.find('#radQuadriOnde_1').is(':checked')) {
                        form.find('#txtQuadriEntregaLogradouro').attr('disabled', true);
                        form.find('#txtQuadriEntregaBairro').attr('disabled', true);
                        form.find('#cmbQuadriEntregaCidade').attr('disabled', true);
                    }

                    alert('Falha ao enviar formulário!');
                },
                complete: function () {
                    form.find('.btnQuadriEnviar').prop("disabled", false);
                    form.find('.spinnerBtnQuadriEnviar').hide();
                }
            });
        }
    });
    //divQuadriLogin
    jQuery('.btnQuadriMostraForm').click(function (e) {
        const token = localStorage.getItem("token");
        if (token == null || token == '') {
            e.preventDefault();
            localStorage.setItem('restrictPage', window.location.href);
            jQuery('.login').click();
        } else {

        }
    });

    const tokenQuadri = localStorage.getItem("token");
    if (tokenQuadri == null || tokenQuadri == '') {
        jQuery('.divQuadriLogin').show();
        jQuery('.divQuadriForm').remove();
    } else {
        jQuery('.divQuadriLogin').remove();
        jQuery('.divQuadriForm').show();
    }

    bindingQuadriElemments();
});

function validarEmail(email) {
    var re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
}

function bindingQuadriElemments() {
    jQuery('.quadriValidaEmail').unbind("keyup").on('keyup', function (e) {

        var form = jQuery(this).closest('form');

        jQuery(this).val(jQuery(this).val().replace(/\s+/g, ''));
        if (!validarEmail(jQuery(this).val())) {
            form.find('.' + jQuery(this).attr('quadri-valida')).show();
        } else {
            form.find('.' + jQuery(this).attr('quadri-valida')).hide();
        }
    });

    jQuery('.maskCPF').mask('000.000.000-00', { reverse: true });
    jQuery('.maskTelefone').mask('(00) 00000-0000');
    jQuery('.maskQtd').mask('000000');

    jQuery('.quadriValidaCep').unbind("keyup").on('keyup', function (event) {

        var key = event.keyCode || event.charCode;
        if (key == 8 || key == 46)
            return false;

        if (jQuery(this).val().replace('-', '').length == 8) {

            var form = jQuery(this).closest('form');

            var strName = jQuery(this).attr('name');
            if (strName == 'txtQuadriInstCep') {
                strName = 'Inst';
            } else {
                strName = 'Entrega';
            }

            form.find('.spinnerValidaCep').show();
            form.find('#txtQuadri' + strName + 'Logradouro').attr('disabled', true);
            form.find('#txtQuadri' + strName + 'Bairro').attr('disabled', true);
            form.find('#cmbQuadri' + strName + 'Cidade').attr('disabled', true);

            jQuery.ajax({
                url: ajaxObject.ajaxUrl,
                type: 'POST',
                dataType: 'json',
                data: {
                    action: 'get_quadri_cep',
                    cep: jQuery(this).val().replace('-', '')
                },
                success: function (response) {

                    if (response.success) {
                        var data = response.data.cep;
                        if (data.uf == 'PR') {

                            if (data.logradouro.descricao == null) {
                                form.find('#txtQuadri' +strName+'Logradouro').val(null);
                                form.find('#txtQuadri' + strName +'Bairro').val(null);

                                form.find('#txtQuadri' + strName + 'Logradouro').attr('disabled', false);
                                form.find('#txtQuadri' + strName +'Bairro').attr('disabled', false);
                                form.find('#cmbQuadri' + strName +'Cidade').attr('disabled', false);

                            } else {
                                form.find('#txtQuadri' + strName +'Logradouro').val(data.logradouro.descricao);
                                form.find('#txtQuadri' + strName +'Bairro').val(data.bairro.descricao);
                                form.find('#cmbQuadri' + strName +'Cidade').val(data.localidade.codigo);

                                form.find('#txtQuadri' + strName +'Logradouro').attr('disabled', true);
                                form.find('#txtQuadri' + strName +'Bairro').attr('disabled', true);
                                form.find('#cmbQuadri' + strName +'Cidade').attr('disabled', true);
                            }

                        } else {
                            jQuery(this).val(null);
                            form.find('#txtQuadri' + strName + 'Logradouro').val(null);
                            form.find('#txtQuadri' + strName + 'Bairro').val(null);
                            form.find('#txtQuadri' + strName + 'Logradouro').attr('disabled', false);
                            form.find('#txtQuadri' + strName + 'Bairro').attr('disabled', false);
                            form.find('#cmbQuadri' + strName + 'Cidade').attr('disabled', false);
                            alert('Formulário exclusivo para solicitantes do estado do Paraná.');
                        }
                    } else {
                        alert(response.data.mensagem);
                    }
                },
                error: function (xhr, status, error) {
                    alert('Falha ao consultar cep!');
                }, 
                complete: function () {
                    form.find('.spinnerValidaCep').hide();
                }
            });
        }
    });
    
}