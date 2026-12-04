(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Открыть меню' : 'Закрыть меню');
    mobileNav.hidden = expanded;
  });
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mobileNav.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
  }));

  const images = window.PROJECT_IMAGES || [];
  const dialog = document.querySelector('.lightbox');
  const lightboxImage = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  let current = 0;
  const showImage = index => {
    if (!images.length) return;
    current = (index + images.length) % images.length;
    lightboxImage.src = images[current].src;
    lightboxImage.alt = images[current].alt;
    caption.textContent = images[current].title;
  };
  document.querySelectorAll('[data-lightbox]').forEach(card => card.addEventListener('click', () => {
    showImage(Number(card.dataset.lightbox));
    dialog.showModal();
  }));
  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox-prev').addEventListener('click', () => showImage(current - 1));
  dialog.querySelector('.lightbox-next').addEventListener('click', () => showImage(current + 1));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showImage(current + 1);
    if (event.key === 'ArrowLeft') showImage(current - 1);
  });

  const phone = document.querySelector('[name="phone"]');
  phone.addEventListener('input', () => {
    let digits = phone.value.replace(/\D/g, '');
    if (digits.startsWith('8')) digits = `7${digits.slice(1)}`;
    if (digits.startsWith('7')) digits = digits.slice(1);
    digits = digits.slice(0, 10);
    let formatted = '+7';
    if (digits.length) formatted += ` (${digits.slice(0, 3)}`;
    if (digits.length >= 3) formatted += ')';
    if (digits.length > 3) formatted += ` ${digits.slice(3, 6)}`;
    if (digits.length > 6) formatted += `-${digits.slice(6, 8)}`;
    if (digits.length > 8) formatted += `-${digits.slice(8, 10)}`;
    phone.value = formatted;
    phone.setCustomValidity(digits.length === 10 ? '' : 'Введите 10 цифр российского номера после +7.');
  });
  const form = document.querySelector('#request-form');
  const status = document.querySelector('#form-status');
  form.addEventListener('submit', event => {
    event.preventDefault();
    status.textContent = '';
    if (!form.checkValidity()) {
      form.reportValidity();
      status.textContent = 'Проверьте имя, номер телефона, направление и согласие.';
      return;
    }
    if (!window.FORM_DEMO_MODE) {
      status.textContent = 'Форма ещё не подключена. Данные не отправлялись.';
      return;
    }
    status.textContent = window.FORM_SUCCESS_MESSAGE || 'Демо подтверждение: данные не отправлялись и не сохранялись.';
    form.reset();
    phone.setCustomValidity('Введите 10 цифр российского номера после +7.');
  });
})();
