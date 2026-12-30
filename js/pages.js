/*
   ONDOT 페이지별 스크립트 (바닐라 JS)
   1. 메인: 업종 탭            initIndustryTabs
   2. 요금: 토글과 계산기      initPricingSimulator
   3. 고객지원: 분류와 검색    initSupportFilter
   4. 도입 상담: 입력 검사     initContactForm
   5. 가이드: 색상값 복사      initGuideColorCopy
   6. 실행
   */

/* [메인] 1. 업종 탭 */
function initIndustryTabs() {
  const tabs = document.querySelectorAll(".industry-tab");
  if (tabs.length === 0) return;

  function selectTab(selectedTab) {
    tabs.forEach(function (tab) {
      const panel = document.querySelector("#" + tab.getAttribute("aria-controls"));

      if (tab === selectedTab) {
        tab.setAttribute("aria-selected", "true");
        tab.tabIndex = 0;
        panel.hidden = false;
      } else {
        tab.setAttribute("aria-selected", "false");
        tab.tabIndex = -1;
        panel.hidden = true;
      }
    });
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectTab(tab);
    });

    tab.addEventListener("keydown", function (event) {
      let nextIndex = index;

      if (event.key === "ArrowRight") {
        nextIndex = index + 1;
      } else if (event.key === "ArrowLeft") {
        nextIndex = index - 1;
      } else {
        return;
      }

      // 끝에서 한 번 더 누르면 반대쪽 끝으로
      if (nextIndex >= tabs.length) nextIndex = 0;
      if (nextIndex < 0) nextIndex = tabs.length - 1;

      event.preventDefault();
      selectTab(tabs[nextIndex]);
      tabs[nextIndex].focus();
    });
  });
}

/* [요금] 2. 월간·연간 토글과 요금 계산기 */

// 요금 정책 (바꿀 때는 pricing.html의 카드와 비교표도 함께 수정)
const PLANS = {
  growth: { monthly: 29000, yearly: 23200, free: 400, extra: 30 },
  pro: { monthly: 59000, yearly: 47200, free: 1500, extra: 15 }
};
const STARTER_MAX_BOOKING = 50;
const STARTER_FREE_TALK = 100;
const TALK_PER_BOOKING = 2;

// 숫자를 금액 글자로 바꾸기 (23200 → "23,200원")
function toWon(number) {
  return number.toLocaleString("ko-KR") + "원";
}

// 넘친 알림톡 요금 (무료 건수 안쪽이면 0원)
function getExtraFee(plan, talkCount) {
  if (talkCount <= plan.free) return 0;
  return (talkCount - plan.free) * plan.extra;
}

function initPricingSimulator() {
  const calculator = document.querySelector("#calculator");
  if (!calculator) return;

  const billingButtons = document.querySelectorAll(".billing-btn");
  const planPrices = document.querySelectorAll(".plan-price");
  const planNotes = document.querySelectorAll(".plan-note");
  const staffRadios = document.querySelectorAll("input[name='calc-staff']");
  const bookingRange = document.querySelector("#calc-booking");

  // 지금 고른 결제 주기: "yearly" 또는 "monthly"
  let billing = "yearly";

  function setText(id, text) {
    document.querySelector(id).textContent = text;
  }

  // 플랜 카드 3개의 가격과 안내 문구 바꾸기
  function updatePlanCards() {
    planPrices.forEach(function (price) {
      const amount = Number(price.dataset[billing]);
      price.textContent = amount.toLocaleString("ko-KR");
    });

    planNotes.forEach(function (note) {
      note.textContent = note.dataset[billing];
    });

    billingButtons.forEach(function (button) {
      if (button.dataset.billing === billing) {
        button.setAttribute("aria-pressed", "true");
      } else {
        button.setAttribute("aria-pressed", "false");
      }
    });
  }

  function updateCalculator() {
    const staff = document.querySelector("input[name='calc-staff']:checked").value;
    const booking = Number(bookingRange.value);
    const talkCount = booking * TALK_PER_BOOKING;

    const growthExtra = getExtraFee(PLANS.growth, talkCount);
    const proExtra = getExtraFee(PLANS.pro, talkCount);
    const growthTotal = PLANS.growth[billing] + growthExtra;
    const proTotal = PLANS.pro[billing] + proExtra;

    const canUseStarter = staff === "1" && booking <= STARTER_MAX_BOOKING;
    const canUseGrowth = staff !== "6";

    let planName = "";
    let reason = "";
    let basePrice = 0;
    let freeTalk = 0;
    let extraFee = 0;

    if (canUseStarter) {
      planName = "Starter";
      reason = "월 50건 이하 1인 매장은 Starter 무료 플랜으로 충분합니다.";
      freeTalk = STARTER_FREE_TALK;
    } else if (!canUseGrowth) {
      planName = "Pro";
      reason = "스태프 6명 이상 또는 다지점 운영 매장은 Pro 플랜이 필요합니다.";
      basePrice = PLANS.pro[billing];
      freeTalk = PLANS.pro.free;
      extraFee = proExtra;
    } else if (growthTotal <= proTotal) {
      planName = "Growth";
      reason = "기본 제공 알림톡과 스태프 구성을 고려할 때 Growth 플랜이 가장 합리적입니다.";
      basePrice = PLANS.growth[billing];
      freeTalk = PLANS.growth.free;
      extraFee = growthExtra;
    } else {
      planName = "Pro";
      reason = "알림톡 발송량이 많아 대량 무료 건수가 포함된 Pro 플랜이 더 경제적입니다.";
      basePrice = PLANS.pro[billing];
      freeTalk = PLANS.pro.free;
      extraFee = proExtra;
    }

    // 슬라이더 옆 숫자
    setText("#calc-booking-text", "월 " + booking.toLocaleString("ko-KR") + "건 예약");
    setText("#calc-talk-text", "예상 알림톡 " + talkCount.toLocaleString("ko-KR") + "건");
    bookingRange.setAttribute("aria-valuetext", "월 " + booking + "건 예약");

    // 추천 결과
    setText("#result-plan", planName);
    setText("#result-reason", reason);
    setText("#result-base", toWon(basePrice));
    setText("#result-free", "월 " + freeTalk.toLocaleString("ko-KR") + "건");
    setText("#result-extra", toWon(extraFee));
    setText("#result-total", toWon(basePrice + extraFee));

    if (billing === "yearly") {
      setText("#result-billing", "연간 결제, 한 달 기준");
    } else {
      setText("#result-billing", "월간 결제 기준");
    }

    // 플랜별 총액 비교
    if (canUseStarter) {
      setText("#total-starter", "0원");
    } else {
      setText("#total-starter", "이용 한도 초과");
    }

    if (canUseGrowth) {
      setText("#total-growth", toWon(growthTotal));
    } else {
      setText("#total-growth", "이용 한도 초과");
    }

    setText("#total-pro", toWon(proTotal));

    // 추천 플랜으로 상담 링크 연결
    document.querySelector("#result-link").href = "contact.html?plan=" + planName.toLowerCase();
  }

  billingButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      billing = button.dataset.billing;
      updatePlanCards();
      updateCalculator();
    });
  });

  staffRadios.forEach(function (radio) {
    radio.addEventListener("change", updateCalculator);
  });

  bookingRange.addEventListener("input", updateCalculator);

  updatePlanCards();
  updateCalculator();
}

/* [고객지원] 3. 분류 + 검색어 필터 */
function initSupportFilter() {
  const searchInput = document.querySelector("#board-search");
  if (!searchInput) return;

  const clearButton = document.querySelector("#board-search-clear");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".board-item");
  const status = document.querySelector("#board-status");
  const emptyBox = document.querySelector("#board-empty");

  let category = "all";

  // 숨기는 항목은 펼쳐진 답변도 닫아 두기
  function closeItem(item) {
    item.querySelector(".js-accordion-btn").setAttribute("aria-expanded", "false");
    item.querySelector(".accordion-panel").style.display = "none";
  }

  function updateBoard() {
    const keyword = searchInput.value.trim().toLowerCase();
    let count = 0;

    items.forEach(function (item) {
      const title = item.querySelector(".board-title").textContent;
      const answer = item.querySelector(".board-panel").textContent;
      const text = (title + " " + answer).toLowerCase();
      const isCategoryMatch = category === "all" || item.dataset.category === category;
      const isKeywordMatch = text.includes(keyword);

      if (isCategoryMatch && isKeywordMatch) {
        item.hidden = false;
        count = count + 1;
      } else {
        item.hidden = true;
        closeItem(item);
      }
    });

    status.textContent = "총 " + count + "건의 안내 항목이 있습니다.";
    emptyBox.hidden = count > 0;
    clearButton.hidden = searchInput.value === "";
  }

  function selectCategory(newCategory) {
    category = newCategory;
    filterButtons.forEach(function (button) {
      if (button.dataset.filter === category) {
        button.setAttribute("aria-pressed", "true");
      } else {
        button.setAttribute("aria-pressed", "false");
      }
    });
    updateBoard();
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      selectCategory(button.dataset.filter);
    });
  });

  searchInput.addEventListener("input", updateBoard);

  clearButton.addEventListener("click", function () {
    searchInput.value = "";
    updateBoard();
    searchInput.focus();
  });

  // 메뉴에서 support.html?cat=notice로 들어오면 그 분류를 먼저 고르기
  const startCategory = new URLSearchParams(window.location.search).get("cat");
  filterButtons.forEach(function (button) {
    if (button.dataset.filter === startCategory) {
      selectCategory(startCategory);
    }
  });
}

/* [도입 상담] 4. 입력 검사와 접수 팝업 */
function initContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const shopName = document.querySelector("#shop-name");
  const shopCategory = document.querySelector("#shop-category");
  const shopPlan = document.querySelector("#shop-plan");
  const userName = document.querySelector("#user-name");
  const userPhone = document.querySelector("#user-phone");
  const userEmail = document.querySelector("#user-email");
  const userMemo = document.querySelector("#user-memo");
  const memoCount = document.querySelector("#memo-count");
  const agreePrivacy = document.querySelector("#agree-privacy");
  const submitButton = document.querySelector("#contact-submit");
  const modal = document.querySelector("#contact-modal");

  // 요금 페이지에서 ?plan=growth로 넘어오면 플랜 미리 고르기
  const plan = new URLSearchParams(window.location.search).get("plan");
  if (plan === "starter" || plan === "growth" || plan === "pro") {
    shopPlan.value = plan;
  }

  // 휴대폰 번호에 하이픈 넣기
  function formatPhone(value) {
    const numbers = value.replace(/[^0-9]/g, "").slice(0, 11);

    if (numbers.length < 4) return numbers;
    if (numbers.length < 8) return numbers.slice(0, 3) + "-" + numbers.slice(3);
    return numbers.slice(0, 3) + "-" + numbers.slice(3, 7) + "-" + numbers.slice(7);
  }

  function updateMemoCount() {
    memoCount.textContent = userMemo.value.length + " / 500자";
  }

  function showError(field) {
    field.setAttribute("aria-invalid", "true");
    document.querySelector("#err-" + field.id).hidden = false;
  }

  function clearError(field) {
    field.removeAttribute("aria-invalid");
    document.querySelector("#err-" + field.id).hidden = true;
  }

  // 칸마다 값이 맞는지 확인 (맞으면 true)
  function isValid(field) {
    const value = field.value.trim();

    if (field === shopName) return value.length >= 2;
    if (field === userPhone) return /^010-\d{4}-\d{4}$/.test(value);
    if (field === userEmail) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (field === agreePrivacy) return field.checked;
    return value !== "";
  }

  // 화면에 나오는 순서대로 적기 (첫 번째 오류로 이동할 때 이 순서를 씀)
  const requiredFields = [shopName, shopCategory, userName, userPhone, userEmail, agreePrivacy];

  userPhone.addEventListener("input", function () {
    userPhone.value = formatPhone(userPhone.value);
  });

  userMemo.addEventListener("input", updateMemoCount);

  // 다시 입력하면 에러 표시 지우기
  requiredFields.forEach(function (field) {
    field.addEventListener("input", function () {
      clearError(field);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    let firstError = null;

    requiredFields.forEach(function (field) {
      if (isValid(field)) {
        clearError(field);
      } else {
        showError(field);
        if (!firstError) firstError = field;
      }
    });

    if (firstError) {
      firstError.focus();
      return;
    }

    openModal();
  });

  // 입력한 내용을 팝업에 옮겨 적고 열기
  function openModal() {
    document.querySelector("#sum-shop").textContent = shopName.value.trim();
    document.querySelector("#sum-category").textContent = shopCategory.options[shopCategory.selectedIndex].textContent;
    document.querySelector("#sum-name").textContent = userName.value.trim();
    document.querySelector("#sum-phone").textContent = userPhone.value;
    document.querySelector("#sum-plan").textContent = shopPlan.options[shopPlan.selectedIndex].textContent;
    modal.showModal();
  }

  // 닫기: 입력한 내용은 그대로 두고 제출 버튼으로 포커스 돌려놓기
  document.querySelector("#modal-close").addEventListener("click", function () {
    modal.close();
    submitButton.focus();
  });

  // 새로 작성하기: 폼을 비우고 첫 칸으로 이동
  document.querySelector("#modal-reset").addEventListener("click", function () {
    modal.close();
    form.reset();
    updateMemoCount();
    shopName.focus();
  });

  updateMemoCount();
}

/* [가이드] 5. 색상값 복사 */
function initGuideColorCopy() {
  const chips = document.querySelectorAll(".color-chip");
  if (chips.length === 0) return;

  const status = document.querySelector("#copy-status");

  // 예전 방식 복사 (navigator.clipboard를 못 쓰는 환경용)
  function copyWithTextarea(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const isCopied = document.execCommand("copy");
    textarea.remove();
    return isCopied;
  }

  // 버튼 글자를 1.5초 동안 바꿨다가 되돌리기
  function showResult(chip, isCopied) {
    const label = chip.querySelector(".chip-hex");
    let message = "복사 실패";

    if (isCopied) {
      message = "복사됨!";
    }

    label.textContent = message;
    status.textContent = chip.dataset.hex + " " + message;

    setTimeout(function () {
      label.textContent = chip.dataset.hex;
      status.textContent = "";
    }, 1500);
  }

  function useFallback(chip) {
    const isCopied = copyWithTextarea(chip.dataset.hex);
    chip.focus();
    showResult(chip, isCopied);
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      if (!navigator.clipboard) {
        useFallback(chip);
        return;
      }

      navigator.clipboard.writeText(chip.dataset.hex).then(function () {
        showResult(chip, true);
      }).catch(function () {
        useFallback(chip);
      });
    });
  });
}

/* [공통] 6. 실행 */
initIndustryTabs();
initPricingSimulator();
initSupportFilter();
initContactForm();
initGuideColorCopy();
