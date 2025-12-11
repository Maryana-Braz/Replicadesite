jQuery(document).ready(function ($) {
  // Adiciona os parâmetros na URL atual
  function addParamsToCurrentUrl(params) {
    // Obtém a URL atual
    let currentUrl = new URL(window.location.href)
    let searchParams = new URLSearchParams(currentUrl.search)

    // Itera sobre os parâmetros e adiciona ou remove conforme necessário
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          if (value.length > 0) {
            // Converte arrays para strings separadas por vírgulas sem codificar as vírgulas
            searchParams.set(key, value.join(","))
          } else {
            // Remove o parâmetro se o array estiver vazio
            searchParams.delete(key)
          }
        } else {
          if (value !== "") {
            // Define o novo valor do parâmetro
            searchParams.set(key, value)
          } else {
            // Remove o parâmetro se o valor for uma string vazia
            searchParams.delete(key)
          }
        }
      } else {
        // Remove o parâmetro se o valor for undefined ou null
        searchParams.delete(key)
      }
    })

    // Converte searchParams em string, substituindo '%2C' por ','
    let searchString = searchParams.toString().replace(/%2C/g, ',')

    // Atualiza a propriedade 'search' da URL com os novos parâmetros
    currentUrl.search = '?' + searchString

    // Atualiza a URL no navegador sem recarregar a página
    window.history.pushState({}, "", currentUrl.toString())
  }

  // Atribui valores do filtro furmulário com base nos query params
  function setFormFieldsFromUrl() {
    let urlParams = new URLSearchParams(window.location.search)

    // Converte os parâmetros da URL em um objeto
    let params = {}
    for (let [key, value] of urlParams.entries()) {
      params[key] = value
    }

    // Campo de busca
    if (params.search_term) {
      document.querySelector('input[name="search"]').value = params.search_term
    }

    // Categorias de produtos (Formato)
    if (params.product_cats) {
      let productCats = params.product_cats.split(',')
      productCats.forEach(cat => {
        let checkbox = document.querySelector(`input[type="checkbox"][name^="format-checkbox"][value="${cat}"]`)
        if (checkbox) {
          checkbox.checked = true
        }
      })
    }

    // Tags de produtos (Temática)
    if (params.product_tags) {
      let productTags = params.product_tags.split(',')
      productTags.forEach(tag => {
        let checkbox = document.querySelector(`input[type="checkbox"][name^="thema-checkbox"][value="${tag}"]`)
        if (checkbox) {
          checkbox.checked = true
        }
      })
    }

    // Recomendado para
    if (params.recommendeds_for) {
      let recommendedsFor = params.recommendeds_for.split(',')
      recommendedsFor.forEach(rec => {
        let checkbox = document.querySelector(`input[type="checkbox"][name^="recommended-for-checkbox"][value="${rec}"]`)
        if (checkbox) {
          checkbox.checked = true
        }
      })
    }

    // Modalidade
    if (params.modality) {
      let modality = params.modality.toLowerCase() // 'all', 'online', 'presencial'
      document.querySelectorAll('.filter-button').forEach(button => {
        if (button.name === modality) {
          button.classList.add('selected')
        } else {
          button.classList.remove('selected')
        }
      })
    }

    // Cidade
    if (params.city) {
      let citySelect = document.querySelector('select[name="city"]');
      if (citySelect) {
        citySelect.value = params.city
      }
    }

    // Preço
    if (params.price) {
      let prices = params.price.split(',')
      prices.forEach(priceValue => {
        let checkbox = document.querySelector(`input[type="checkbox"][name^="price-"][value="${priceValue}"]`)
        if (checkbox) {
          checkbox.checked = true
        }
      })
    }

    // Data
    if (params.date) {
      let dateValue = params.date
      let radio = document.querySelector(`input[name="date"][value="${dateValue}"]`)
      if (radio) {
        radio.checked = true
      }
      if (dateValue === 'selected-data') {
        document.getElementById("date-inputs").style.display = "grid"
      }
    }

    // Data de início e fim
    if (params.start_at) {
      document.querySelector('input[name="start_at"]').value = params.start_at
    }
    if (params.end_at) {
      document.querySelector('input[name="end_at"]').value = params.end_at
    }
  }

  setFormFieldsFromUrl()

  // Função de debounce
  function debounce(func, wait, immediate) {
    var timeout
    return function () {
      var context = this,
        args = arguments
      var later = function () {
        timeout = null
        if (!immediate) func.apply(context, args)
      }
      var callNow = immediate && !timeout
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
      if (callNow) func.apply(context, args)
    }
  }

  function getSettingsLoopWidget() {
    // Pega os valores do settings decodificando o JSON
    let settingsValue = $("#widget-settings").val()
    let settings
    try {
      settings = JSON.parse(settingsValue)
    } catch (e) {
      console.error("Erro ao parsear as configurações do widget:", e)
      const urlWithoutParams = window.location.origin + window.location.pathname
      window.location.href = urlWithoutParams
      return
    }
    return settings
  }

  $(document).on('click', '#ajax-pagination a', function (e) {
    e.preventDefault()
    const settings = getSettingsLoopWidget()

    // Captura a URL completa do link clicado
    const href = $(this).attr('href')

    // Criar um objeto URL para extrair os parâmetros corretamente
    const url = new URL(href, window.location.origin) // Garante que funciona mesmo com URLs relativas
    const searchParams = new URLSearchParams(url.search)

    // Pega dinamicamente o nome do parâmetro da paginação
    const queryParamPaginationName = settings.query_param_pagination_name || 'list-page'

    // Obtém o número da página corretamente
    const page = searchParams.get(queryParamPaginationName) || 1

    handleFormUpdate(e, page)
  })

  // Add events in buttons when exists in view
  const filterStoreForm = document.getElementById('filter-store-form')
  const filterButtons = document.getElementById('filter-buttons')
  const clearFilters = document.getElementById('clear-filters')
  if (filterStoreForm) {
      filterStoreForm.addEventListener('change', debounce(handleFormUpdate))
      filterStoreForm.addEventListener('input', debounce(handleFormUpdate))
  }
  if (filterButtons) {
    filterButtons.addEventListener('click', debounce(handleFormUpdate, 300, true))
  }
  if (clearFilters) {
    clearFilters.addEventListener('click', (event) => {
      const newUrl = window.location.origin + window.location.pathname
      window.history.replaceState({}, document.title, newUrl)
      handleFormUpdate(event)
    })
  }

  async function handleFormUpdate(event, page = 1) {
      event.preventDefault()
      // Garantir que você está lidando com o formulário inteiro
      const form = document.getElementById('filter-store-form')
      // Capturar todos os valores do formulário
      const data = Object.fromEntries(new FormData(form))

      if(data.date === 'selected-data' && !data.start_at && !data.end_at) return;

      let city = data.city ? data.city : ''
      let productCats = [] // Formato
      let productTags = [] // Temática
      let recommendedsFor = [] // Recomendado para
      let price = [] // Preço
      let date = ''
      for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
          if(key.includes('format-checkbox')){
            productCats.push(data[key])
            continue
          }
          if(key.includes('thema-checkbox') ) {
            productTags.push(data[key])
            continue
          }
          if(key.includes('recommended-for') ) {
            recommendedsFor.push(data[key])
            continue
          }
          if(key.includes('price')) {
            price.push(data[key])
            continue
          }
          if(key.includes('date')) {
            if(data[key] !== 'all')
              date = data[key]
            continue
          }
        }
      }

      const urlParams = new URLSearchParams(window.location.search)
      let modality = urlParams.get('modality') ? urlParams.get('modality') : ''
      if(event.target.innerText) {
        switch(event.target.innerText) {
          case 'TODAS':
            modality = 'ALL'
            break
          case 'ONLINE':
            modality = 'ONLINE'
            break
          case 'PRESENCIAL':
            modality = 'PRESENCIAL'
            break
          default:
            break
        }
      }

      let startAt =  ''
      let endAt = ''
      if(data.start_at)
        startAt = data.start_at
      if(data.end_at)
        endAt = data.end_at

      let searchTerm = data.search

      // Pega os valores do settings decodificando o JSON
      const settings = getSettingsLoopWidget()
      let select_template = settings.select_template
      let postType = settings.post_type
      let queryParamPaginationName = settings.query_param_pagination_name
      let offset = settings.offset
      let postQueryOrderby = settings.post_query_orderby
      let postQueryOrder = settings.post_query_order
      let columns = settings.columns
      let rows = settings.rows
      let postsPerPage = columns * rows
      
      const dataPost = {
        search_term: searchTerm,
        product_cats: productCats,
        product_tags: productTags,
        recommendeds_for: recommendedsFor,
        modality: modality,
        city: city,
        price: price,
        date: date,
        start_at: startAt,
        end_at: endAt,
        [queryParamPaginationName]: page === 1 ? undefined : page
      }

      // Executa a função com o objeto de parâmetros
      addParamsToCurrentUrl(dataPost)
      $.ajax({
        url: ajax_object.ajax_url,
        type: "POST",
        data: {
          action: "filter_loop_grid_products",
          current_url: window.location.href,
          query_param_pagination_name: queryParamPaginationName,
          post_type: postType,
          offset: offset,
          posts_per_page: postsPerPage,
          post_query_orderby: postQueryOrderby,
          post_query_order: postQueryOrder,
          select_template,
          ...dataPost
        },
        beforeSend: function () {
          const grid = $(".custom-loop-grid")

          // Pega a altura e largura da div antes de limpar
          var gridHeight = grid.outerHeight()
          var gridWidth = grid.outerWidth()
      
          // Define altura fixa para evitar que a div encolha
          grid.css({
              "min-height": gridHeight + "px",
              "display": "flex",
              "align-items": "center",
              "justify-content": "center",
              "text-align": "center",
              "position": "relative",
              "width": gridWidth + "px"
          })
          grid.html('<div class="loader-loop-item"></div>')
      },
        success: function (response) {
          if (response.success) {
            $(".custom-loop-grid").html(response.data.content)
            $(".custom-pagination").html(response.data.pagination)
          } else {
            $(".custom-loop-grid").html('<p>Nenhum resultado encontrado</p>')
            $(".custom-pagination").html('')
          }
        },
        complete: function () {
          // Remove o CSS extra quando o conteúdo for carregado
          $(".custom-loop-grid").css({
              "min-height": "",
              "display": "",
              "align-items": "",
              "justify-content": "",
              "text-align": "",
              "position": "",
              "width": ""
          })
        },
        error: function (xhr, status, error) {
          console.error("Erro na requisição AJAX:", error)
          console.log("Resposta recebida:", xhr.responseText)
        },
    })
  }
})
