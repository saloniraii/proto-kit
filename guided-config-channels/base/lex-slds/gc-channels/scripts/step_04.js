if (typeof initLookups === 'function') initLookups()

;(function () {
  var REQUIRED_STEPS = 3
  var confirmedSteps = new Set()

  var continueBtn = document.getElementById('footer-continue-btn')
  var radioCards = document.querySelectorAll('#step-1-content .radio-card[data-value]')
  var configCards = document.querySelectorAll('.volume-config-card[data-config]')
  var confirmButtons = document.querySelectorAll('[data-step] .slds-button_brand')

  var step1Content = document.getElementById('step-1-content')
  var step1Banner = document.getElementById('step-1-banner')
  var step2Content = document.getElementById('step-2-content')
  var step2Banner = document.getElementById('step-2-banner')
  var step3Content = document.getElementById('step-3-content')
  var step3Banner = document.getElementById('step-3-banner')
  var step1EditBtn = step1Banner ? step1Banner.querySelector('.slds-button:not(.slds-button_brand)') : null
  var step2EditBtn = step2Banner ? step2Banner.querySelector('.slds-button:not(.slds-button_brand)') : null
  var step3EditBtn = step3Banner ? step3Banner.querySelector('.slds-button:not(.slds-button_brand)') : null
  var routingCards = document.querySelectorAll('.radio-card-full')
  var step3ConfirmBtn = document.querySelector('[data-step="3"] .slds-button_brand')
  var step3RadioCards = step3Content ? step3Content.querySelectorAll('.radio-card[data-value]') : []
  var step3Lookup = step3Content ? step3Content.querySelector('[data-lookup-multi="true"]') : null

  document.addEventListener('lookup-selection-change', function (e) {
    if (!step3ConfirmBtn || !e.detail.multi) return
    if (e.detail.el !== step3Lookup) return
    if (e.detail.count > 0) {
      step3ConfirmBtn.removeAttribute('disabled')
    } else {
      step3ConfirmBtn.setAttribute('disabled', '')
    }
  })

  function checkSaveContinue() {
    if (!continueBtn) return
    if (confirmedSteps.size >= REQUIRED_STEPS) {
      continueBtn.removeAttribute('disabled')
    } else {
      continueBtn.setAttribute('disabled', '')
    }
  }

  function showStep1Confirmed() {
    if (step1Content) step1Content.style.display = 'none'
    if (step1Banner) step1Banner.style.display = ''
    if (step2Content) step2Content.style.display = ''
  }

  function showStep1Edit() {
    if (step1Content) step1Content.style.display = ''
    if (step1Banner) step1Banner.style.display = 'none'
    if (step2Content) step2Content.style.display = 'none'
    if (step2Banner) step2Banner.style.display = 'none'
    if (step3Content) step3Content.style.display = 'none'
    if (step3Banner) step3Banner.style.display = 'none'
    confirmedSteps.delete('2')
    confirmedSteps.delete('3')
    checkSaveContinue()
  }

  function showStep2Confirmed() {
    if (step2Content) step2Content.style.display = 'none'
    if (step2Banner) step2Banner.style.display = ''
    if (step3Content) step3Content.style.display = ''
  }

  function showStep2Edit() {
    if (step2Content) step2Content.style.display = ''
    if (step2Banner) step2Banner.style.display = 'none'
    if (step3Content) step3Content.style.display = 'none'
    if (step3Banner) step3Banner.style.display = 'none'
    confirmedSteps.delete('3')
    checkSaveContinue()
  }

  function showStep3Confirmed() {
    if (step3Content) step3Content.style.display = 'none'
    if (step3Banner) step3Banner.style.display = ''
  }

  function showStep3Edit() {
    if (step3Content) step3Content.style.display = ''
    if (step3Banner) step3Banner.style.display = 'none'
  }

  function resetStep(stepId) {
    confirmedSteps.delete(stepId)
    document.querySelectorAll('[data-step="' + stepId + '"]').forEach(function (wrapper) {
      var btn = wrapper.querySelector('.slds-button_brand')
      if (btn) {
        btn.textContent = 'Confirm'
        btn.removeAttribute('disabled')
      }
    })
    if (stepId === '3' && step3ConfirmBtn) {
      var pillCount = step3Lookup ? step3Lookup.querySelectorAll('.slds-pill').length : 0
      if (pillCount === 0) step3ConfirmBtn.setAttribute('disabled', '')
    }
    checkSaveContinue()
  }

  function selectRadioCard(card) {
    var value = card.dataset.value

    radioCards.forEach(function (rc) {
      rc.dataset.selected = 'false'
      rc.querySelector('input[type="radio"]').checked = false
      rc.classList.remove('radio-card--selected')
    })

    card.dataset.selected = 'true'
    card.querySelector('input[type="radio"]').checked = true
    card.classList.add('radio-card--selected')

    configCards.forEach(function (cc) {
      cc.parentElement.style.display = cc.dataset.config === value ? '' : 'none'
    })

    resetStep('1')
  }

  radioCards.forEach(function (card) {
    card.addEventListener('click', function () {
      selectRadioCard(card)
    })
  })

  step3RadioCards.forEach(function (card) {
    card.addEventListener('click', function () {
      step3RadioCards.forEach(function (rc) {
        rc.dataset.selected = 'false'
        rc.querySelector('input[type="radio"]').checked = false
        rc.classList.remove('radio-card--selected')
      })
      card.dataset.selected = 'true'
      card.querySelector('input[type="radio"]').checked = true
      card.classList.add('radio-card--selected')
    })
  })

  confirmButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wrapper = btn.closest('[data-step]')
      if (!wrapper) return
      var stepId = wrapper.dataset.step
      confirmedSteps.add(stepId)
      btn.textContent = 'Confirmed'
      btn.setAttribute('disabled', '')
      checkSaveContinue()
      if (stepId === '1') showStep1Confirmed()
      else if (stepId === '3') showStep3Confirmed()
    })
  })

  routingCards.forEach(function (card) {
    card.addEventListener('click', function () {
      card.dataset.selected = 'true'
      card.querySelector('input[type="radio"]').checked = true
      confirmedSteps.add('2')
      checkSaveContinue()
      showStep2Confirmed()
    })
  })

  if (step1EditBtn) {
    step1EditBtn.addEventListener('click', function () {
      resetStep('1')
      showStep1Edit()
    })
  }

  if (step2EditBtn) {
    step2EditBtn.addEventListener('click', function () {
      resetStep('2')
      showStep2Edit()
    })
  }

  if (step3EditBtn) {
    step3EditBtn.addEventListener('click', function () {
      resetStep('3')
      showStep3Edit()
    })
  }
})()
