window.addEventListener("DOMContentLoaded", () => {

    const token = localStorage.getItem("token");

    // Botão de baixar arquivos
    document.getElementById('btnBaixarArquivo')?.addEventListener('click', (e) => {
        let strHref = null;
        if (document.querySelector('#btnBaixarArquivo a')) {
            strHref = document.querySelector('#btnBaixarArquivo a').getAttribute('href');
        }else if (document.querySelector('#btnBaixarArquivo')) {
            strHref = document.querySelector('#btnBaixarArquivo').getAttribute('href');
        }
        if (strHref && strHref.indexOf("?tipo=") !== -1) {
            if (token == null || token == '') {
                e.preventDefault();
                localStorage.setItem('restrictPage', strHref);
                jQuery('.login').click();
            }
        }
    }, true);

    jQuery('#btnBaixarLink').on('click', function (e) {
        //if (jQuery$(this).attr('contabiliza') == 'true') {
            if (token == null) {
                e.preventDefault();
                jQuery('.login').click();
            } else {
                if (contabilizado == false) {
                    contabilizado = true;
                    jQuery.ajax({
                        type: "POST",
                        dataType: "json",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        url: "/url/" + elementorFrontendConfig.post.id,
                        async: true
                    });
                }
            }
        //}
    });
    if (token == null || token == 'undefined') {
        jQuery('.overlay-div').show();
    } else {
        jQuery('.overlay-div').hide();
    }
}, false);

var player;
var contabilizado = false;
// Função chamada pela API do YouTube quando está pronta
function onYouTubeIframeAPIReady() {
    // Observa o corpo do documento para detectar adição de iframes
    var observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
            mutation.addedNodes.forEach(function (node) {
                if (node.tagName === 'IFRAME' && node.id === 'widget2') {
                    initializeYouTubePlayer(node);
                }
            });
        });
    });
    
    if (document.getElementById('btnBaixarLink') != null) {
        observer.observe(document.getElementById('btnBaixarLink'), { childList: true, subtree: true });
    }
}

// Função para inicializar o player do YouTube e adicionar eventos
function initializeYouTubePlayer(iframe) {
    player = new YT.Player(iframe.id, {
        events: {
            'onStateChange': onPlayerStateChange
        }
    });
}

// Função chamada quando o estado do player muda
function onPlayerStateChange(event) {
    var token = localStorage.getItem("token");
    var elemento = document.getElementById('btnBaixarLink');
    if (elemento != null && elemento.getAttribute('contabiliza') == 'true') {
        if (token == null) {
            location.reload();
        }
    }
    if (contabilizado == false && token != null) {
        contabilizado = true;
        jQuery.ajax({
            type: "POST",
            dataType: "json",
            headers: {
                "Content-Type": "application/json"
            },
            url: "/url/" + elementorFrontendConfig.post.id,
            async: true
        });
    }
}