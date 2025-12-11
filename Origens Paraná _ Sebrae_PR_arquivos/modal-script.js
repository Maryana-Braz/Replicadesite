jQuery(document).ready(function($) {
    $('.close').click(function() {
        $('#loginModal').fadeOut()
    })

    $(window).click(function(event) {
        if ($(event.target).is('#loginModal')) {
            $('#loginModal').fadeOut()
        }
    })
})
