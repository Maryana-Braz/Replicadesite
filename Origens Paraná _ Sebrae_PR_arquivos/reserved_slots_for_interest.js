jQuery(document).ready(function ($) {
  const addProductButton = document.getElementById('addProductToCartButton');
  if (!addProductButton) return

  addProductButton.addEventListener('click', () => {
    const sasData = localStorage.getItem("sas-dados")
    if (!sasData) return

    const post_id = document.getElementById('reserved_slots_for_interest_post_id').value
    
    $.ajax({
      url: ajax_object.ajax_url,
      type: "POST",
      data: {
        action: "reserved_slots_for_interest",
        post_id: post_id
      },
      success: function (response) {
        if (response.success) {
          // console.log(response.data.content)
        }
      },
      error: function (xhr, status, error) {
        console.error("Erro na requisição AJAX:", error);
        console.log("Resposta recebida:", xhr.responseText);
      },
    });
  });
});
