(function () {
  'use strict';

  var settings = window.themeSettings || { enableScrollAnimations: true, enableTiltEffect: true };
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.remove('no-js');

  /* Mobile nav */
  function initMobileNav() {
    var toggle = document.querySelector('[data-mobile-nav-toggle]');
    var nav = document.querySelector('[data-mobile-nav]');
    var overlay = document.querySelector('[data-mobile-nav-overlay]');
    var closeBtn = document.querySelector('[data-mobile-nav-close]');
    if (!toggle || !nav || !overlay) return;

    function open() {
      nav.classList.add('is-open');
      overlay.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      var firstLink = nav.querySelector('a');
      if (firstLink) firstLink.focus();
    }
    function close() {
      nav.classList.remove('is-open');
      overlay.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
    toggle.addEventListener('click', function () {
      nav.classList.contains('is-open') ? close() : open();
    });
    overlay.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) close();
    });
  }

  /* Scroll reveal animations */
  function initScrollAnimations() {
    var items = document.querySelectorAll('[data-animate]');
    if (!items.length) return;
    if (!settings.enableScrollAnimations || prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.setProperty('--i', i % 6);
      observer.observe(el);
    });
  }

  /* 3D tilt hover effect */
  function initTilt() {
    if (!settings.enableTiltEffect || prefersReducedMotion) return;
    var cards = document.querySelectorAll('[data-tilt]');
    var maxTilt = 8;
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = 'perspective(600px) rotateY(' + (x * maxTilt) + 'deg) rotateX(' + (y * -maxTilt) + 'deg)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = 'perspective(600px) rotateY(0) rotateX(0)';
      });
    });
  }

  /* Sticky mobile add-to-cart bar */
  function initStickyCart() {
    var bar = document.querySelector('[data-sticky-cart-bar]');
    var trigger = document.querySelector('[data-product-form]');
    if (!bar || !trigger || !('IntersectionObserver' in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        bar.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
    }, { threshold: 0 });
    observer.observe(trigger);
  }

  /* Newsletter popup */
  function initNewsletterPopup() {
    var popup = document.querySelector('[data-newsletter-popup]');
    if (!popup) return;
    var closeBtn = popup.querySelector('[data-newsletter-close]');
    var overlay = popup;
    var STORAGE_KEY = 'furglowNewsletterSeen';

    function open() {
      popup.classList.add('is-open');
    }
    function close() {
      popup.classList.remove('is-open');
      try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
    }

    var params = new URLSearchParams(window.location.search);
    if (params.get('customer_posted') === 'true') {
      open();
      var successEl = popup.querySelector('[data-newsletter-success]');
      var formEl = popup.querySelector('#NewsletterPopupForm');
      if (successEl && formEl) {
        formEl.style.display = 'none';
        successEl.style.display = 'block';
      }
      params.delete('customer_posted');
      var newUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
      window.history.replaceState({}, '', newUrl);
    } else {
      var alreadySeen = false;
      try { alreadySeen = sessionStorage.getItem(STORAGE_KEY) === '1'; } catch (e) {}
      if (!alreadySeen) {
        window.setTimeout(open, 8000);
      }
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && popup.classList.contains('is-open')) close();
    });
  }

  /* Money formatting using the shop's configured money_format */
  function formatMoney(cents) {
    var format = (document.body && document.body.dataset.moneyFormat) || '${{amount}}';
    var amount = (cents / 100).toFixed(2);
    var amountNoDecimals = Math.round(cents / 100).toString();
    return format
      .replace(/\{\{\s*amount\s*\}\}/, amount)
      .replace(/\{\{\s*amount_no_decimals\s*\}\}/, amountNoDecimals);
  }

  /* Product gallery thumbnails */
  function initGallery() {
    var main = document.getElementById('ProductMainImage');
    var thumbs = document.querySelectorAll('[data-gallery-thumb]');
    if (!main || !thumbs.length) return;
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        main.src = thumb.dataset.full;
        thumbs.forEach(function (t) { t.classList.remove('is-active'); });
        thumb.classList.add('is-active');
      });
    });
  }

  /* Variant picker: keeps price, availability and hidden variant id in sync */
  function initVariantPicker() {
    var form = document.querySelector('[data-product-form]');
    var jsonEl = document.querySelector('[data-product-json]');
    if (!form || !jsonEl) return;

    var product = JSON.parse(jsonEl.textContent);
    var variantIdInput = form.querySelector('[data-variant-id]');
    var priceWrap = document.querySelector('[data-product-price]');
    var addBtn = form.querySelector('[data-add-to-cart-btn]');
    var stickyPrice = document.querySelector('[data-sticky-price]');

    function getSelectedOptions() {
      var groups = form.querySelectorAll('[data-option-index]');
      var selected = [];
      groups.forEach(function (group) {
        var checked = group.querySelector('input:checked');
        selected.push(checked ? checked.value : null);
      });
      return selected;
    }

    function findVariant(selected) {
      return product.variants.find(function (v) {
        return selected.every(function (val, i) {
          var key = 'option' + (i + 1);
          return val === null || v[key] === val;
        });
      });
    }

    function updateUI(variant) {
      if (!variant) return;
      if (variantIdInput) variantIdInput.value = variant.id;

      if (priceWrap) {
        var compareEl = priceWrap.querySelector('[data-compare-price]');
        var currentEl = priceWrap.querySelector('[data-current-price]');
        if (currentEl) currentEl.textContent = formatMoney(variant.price);
        if (compareEl) {
          if (variant.compare_at_price && variant.compare_at_price > variant.price) {
            compareEl.textContent = formatMoney(variant.compare_at_price);
            compareEl.style.display = '';
          } else {
            compareEl.style.display = 'none';
          }
        }
      }
      if (stickyPrice) stickyPrice.textContent = formatMoney(variant.price);

      if (addBtn) {
        addBtn.disabled = !variant.available;
        addBtn.textContent = variant.available ? addBtn.dataset.addText : addBtn.dataset.soldOutText;
      }

      form.querySelectorAll('[data-option-index]').forEach(function (group) {
        group.querySelectorAll('.variant-swatch').forEach(function (swatch) {
          var input = swatch.querySelector('input');
          swatch.classList.toggle('is-selected', !!(input && input.checked));
        });
      });
    }

    form.addEventListener('change', function (e) {
      if (e.target.matches('[data-option-input]')) {
        updateUI(findVariant(getSelectedOptions()));
      }
    });
  }

  /* Quantity selectors (product page) */
  function initQuantitySelectors() {
    document.querySelectorAll('[data-quantity-selector]').forEach(function (wrap) {
      var input = wrap.querySelector('input');
      var minus = wrap.querySelector('[data-quantity-minus]');
      var plus = wrap.querySelector('[data-quantity-plus]');
      if (!input) return;
      minus && minus.addEventListener('click', function () {
        input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
      });
      plus && plus.addEventListener('click', function () {
        input.value = (parseInt(input.value, 10) || 1) + 1;
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initScrollAnimations();
    initTilt();
    initStickyCart();
    initNewsletterPopup();
    initQuantitySelectors();
    initGallery();
    initVariantPicker();
  });
})();
