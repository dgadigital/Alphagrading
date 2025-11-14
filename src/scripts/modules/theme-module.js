AppName.Modules.ThemeModule = (function () {
  //Dependencies
  var core = AppName.Core;

  //////////////////////
  // Private Methods //
  ////////////////////
  const _privateMethod = () => {



     

    // $('.xzoom3').each(function () {
    //   $(this).xzoom({
    //     position: 'lens',
    //     lensShape: 'square', 
    //     lensSize: 50,
    //     tint: '#333',
    //     Xoffset: 15,
    //     scroll: false
    //   });
    // });

    //  $('.xzoom3, .xzoom-gallery3').xzoom({position: 'lens', lensShape: 'circle', bg:true, sourceClass: 'xzoom-hidden'});


  // function initXZoom() {
  //   $('.xzoom3').each(function () {
  //     const $img = $(this);

  //     // Destroy existing instance if any
  //     if ($img.data('xzoom')) {
  //       $img.data('xzoom').destroy();
  //       $img.removeData('xzoom');
  //     }

  //     // Initialize xZoom with lens mode
  //     $img.xzoom({
  //       position: 'lens',
  //       lensShape: 'square',
  //       bg: true
  //     });

  //     // Touch support
  //     if ('ontouchstart' in window) {
  //       const xzoom = $img.data('xzoom');
  //       xzoom.eventunbind();

  //       $img.hammer().on('tap', function (event) {
  //         event.pageX = event.gesture.center.pageX;
  //         event.pageY = event.gesture.center.pageY;

  //         xzoom.eventmove = function (el) {
  //           el.hammer().on('drag', function (event) {
  //             event.pageX = event.gesture.center.pageX;
  //             event.pageY = event.gesture.center.pageY;
  //             xzoom.movezoom(event);
  //             event.gesture.preventDefault();
  //           });
  //         };

  //         xzoom.eventleave = function (el) {
  //           el.hammer().on('tap', function () {
  //             xzoom.closezoom();
  //           });
  //         };

  //         xzoom.openzoom(event);
  //       });
  //     }
  //   });
  // }

  // initXZoom();

  //   // Optional: reinit on tab change, slider init, modal show, etc.
  // $(window).on('resize orientationchange', function () {
  //   initXZoom();
  // });
















  };

  const _navToggler = () => {
    $('.custom-toggler').on('click', function () {
      $('.navbar-collapse').toggleClass('open');
      $('.center-menu').toggleClass('open');
      $(this).toggleClass('open');
    });

    $('.search-icon').on('click', function () {
      $('.search-bar-wrapper').toggleClass('open');
    });

    // $('.footer-menu .dropdown').on('click', function () {
    //   const $menu = $(this).closest('.footer-menu').find('ul');
    //   $menu.toggleClass('show');
    // });
  };

  var _stickynav = function () {
    $(window).on("load scroll", function () {
      if ($(this).scrollTop() > 0) {
        $('header').addClass('sticky');
      } else {
        $('header').removeClass('sticky');
      }
    });
  };


  var _cardslider = function () {
      





    var $cards = $('.cards-wrapper');

function initSlider() {
  if ($cards.hasClass('slick-initialized')) {
    $cards.slick('unslick');
  }

  if (window.matchMedia('(max-width: 767px)').matches) {
    $cards.slick({
      slidesToShow: 1,
      slidesToScroll: 1,
      arrows: true,
      dots: false,
      infinite: true
    });
  }
}

function elevateZoomX() {
  // Remove existing zoom
  $('.zoomContainer').remove();
  $('.xzoom3').removeData('elevateZoom');

  $('.xzoom3').each(function () {
    const isSmallScreen = window.matchMedia('(max-width: 991px)').matches;

    const options = isSmallScreen
      ? {
          zoomType: "inner",
          cursor: "crosshair"
        }
      : {
          zoomType: "lens",
          lensShape: "square",
          lensSize: 200,
          borderSize: 1,
          borderColour: "#888",
          tint: false,
          tintColour: '#333',
          tintOpacity: 0.4,
          containLensZoom: true,
          scrollZoom: true
        };

    $(this).elevateZoom(options);
  });
}

initSlider();
elevateZoomX();

$(window).on('resize orientationchange', function () {
  initSlider();
  elevateZoomX();
});

$(document).on('mouseenter touchstart', '.xzoom3', function () {
  elevateZoomX();
});



  }

  /////////////////////
  // Public Methods //
  ///////////////////
  const init = function () {
    _privateMethod();
    _navToggler();
    _stickynav();
    _cardslider();
  };

  return {
    init: init,
  };
})();
