document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    clearErrors(form);

    const name = form.querySelector('[name="name"]');
    const email = form.querySelector('[name="email"]');
    const phone = form.querySelector('[name="phone"]');
    const message = form.querySelector('[name="message"]');

    let valid = true;

    if (!name.value.trim()) {
      showError(name, 'Введите ваше имя');
      valid = false;
    }

    if (!email.value.trim()) {
      showError(email, 'Введите email');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      showError(email, 'Некорректный email');
      valid = false;
    }

    if (!phone.value.trim()) {
      showError(phone, 'Введите номер телефона');
      valid = false;
    } else if (!/^[\d\s+\-()]{7,}$/.test(phone.value)) {
      showError(phone, 'Некорректный номер телефона');
      valid = false;
    }

    if (!message.value.trim()) {
      showError(message, 'Введите сообщение');
      valid = false;
    }

    if (valid) {
      const existing = form.querySelector('.form-success');
      if (existing) existing.remove();

      const success = document.createElement('div');
      success.className = 'form-success';
      success.textContent = 'Спасибо! Ваше сообщение отправлено. Мы свяжемся с вами в ближайшее время.';
      form.appendChild(success);
      form.reset();

      setTimeout(() => success.remove(), 5000);
    }
  });
});

function showError(input, message) {
  const group = input.closest('.form-group');
  group.classList.add('error');

  const error = document.createElement('div');
  error.className = 'form-error';
  error.textContent = message;
  group.appendChild(error);
}

function clearErrors(form) {
  form.querySelectorAll('.form-group').forEach(group => {
    group.classList.remove('error');
    const error = group.querySelector('.form-error');
    if (error) error.remove();
  });
}
