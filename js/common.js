/*
   ONDOT 공통 스크립트 (jQuery 3.7.1)
   1. PC 2뎁스 메뉴      initGnbDropdown
   2. 모바일 드로어      initMobileDrawer
   3. 공통 아코디언      initCommonAccordion
   4. 실행
   */

/* [공통] 1. PC 2뎁스 메뉴 */
function initGnbDropdown() {
  const $items = $(".gnb-item");

  function openMenu($item) {
    $item.find(".gnb-sub").stop(true, true).fadeIn(120);
    $item.find(".gnb-link[aria-expanded]").attr("aria-expanded", "true");
  }

  function closeMenu($item) {
    $item.find(".gnb-sub").stop(true, true).fadeOut(120);
    $item.find(".gnb-link[aria-expanded]").attr("aria-expanded", "false");
  }

  $items.on("mouseenter focusin", function () {
    closeMenu($items.not(this));
    openMenu($(this));
  });

  $items.on("mouseleave", function () {
    closeMenu($(this));
  });

  $items.on("focusout", function (event) {
    if (!this.contains(event.relatedTarget)) {
      closeMenu($(this));
    }
  });

  // ESC: 하위 메뉴에 있던 포커스를 1뎁스로 돌려놓고 닫기
  $items.on("keydown", function (event) {
    if (event.key === "Escape") {
      $(this).find(".gnb-link").trigger("focus");
      closeMenu($(this));
    }
  });

  // 마우스만 올려 둔 상태에서도 ESC로 닫기
  $(document).on("keydown", function (event) {
    if (event.key === "Escape") {
      closeMenu($items);
    }
  });
}

/* [공통] 2. 모바일 드로어 */
function initMobileDrawer() {
  const $drawer = $(".mobile-drawer");
  const $openButton = $(".btn-menu-toggle");
  const $closeButton = $(".btn-menu-close");
  const $behind = $(".portfolio-bar, .site-header, main, .site-footer");

  function openDrawer() {
    $drawer.addClass("is-open");
    $("body").addClass("is-menu-open");
    $openButton.attr("aria-expanded", "true");
    $behind.attr("inert", "");
    $closeButton.trigger("focus");
  }

  function closeDrawer() {
    $drawer.removeClass("is-open");
    $("body").removeClass("is-menu-open");
    $openButton.attr("aria-expanded", "false");
    $behind.removeAttr("inert");
  }

  $openButton.on("click", openDrawer);

  $closeButton.on("click", function () {
    closeDrawer();
    $openButton.trigger("focus");
  });

  $drawer.on("keydown", function (event) {
    if (event.key === "Escape") {
      closeDrawer();
      $openButton.trigger("focus");
    }
  });

  // 같은 페이지 안의 위치로 가는 링크를 눌러도 드로어 닫기
  $drawer.on("click", "a", closeDrawer);

  // 1뎁스 버튼: 2뎁스 목록 펼치기
  $drawer.on("click", "button.drawer-depth1", function () {
    if ($(this).attr("aria-expanded") === "true") {
      $(this).attr("aria-expanded", "false");
    } else {
      $(this).attr("aria-expanded", "true");
    }

    $(this).next(".drawer-sub").stop(true, true).slideToggle(200);
  });

  // 화면을 넓혀 PC 메뉴가 나오면 드로어 닫기
  $(window).on("resize", function () {
    if (window.innerWidth > 1024 && $drawer.hasClass("is-open")) {
      closeDrawer();
    }
  });
}

/* [공통] 3. 공통 아코디언 */
function initCommonAccordion() {
  $(".js-accordion-btn").on("click", function () {
    const $button = $(this);
    const $panel = $("#" + $button.attr("aria-controls"));

    if ($button.attr("aria-expanded") === "true") {
      $button.attr("aria-expanded", "false");
    } else {
      $button.attr("aria-expanded", "true");
    }

    $panel.stop(true, true).slideToggle(200);
  });
}

/* [공통] 4. 실행 */
$(function () {
  $.fx.off = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  initGnbDropdown();
  initMobileDrawer();
  initCommonAccordion();
});
