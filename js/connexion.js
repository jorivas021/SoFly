document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const alertBox = document.getElementById('loginAlert');
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const rememberMeInput = document.getElementById('rememberMe');

  // Pré-remplit l'e-mail mémorisé si présent
  const rememberedEmail = localStorage.getItem(SOFLY_KEYS.REMEMBERED_EMAIL);
  if (rememberedEmail && emailInput) {
    emailInput.value = rememberedEmail;
    if (rememberMeInput) rememberMeInput.checked = true;
  }

  document.querySelectorAll('.eye-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      target.type = target.type === 'password' ? 'text' : 'password';
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertBox.classList.remove('show');
    alertBox.textContent = '';

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    const emailErr = document.getElementById('loginEmailError');
    const passErr = document.getElementById('loginPasswordError');
    emailErr.textContent = '';
    passErr.textContent = '';

    let valid = true;
    if (!email) {
      emailErr.textContent = "Veuillez saisir votre adresse e-mail.";
      valid = false;
    }
    if (!password) {
      passErr.textContent = 'Veuillez saisir votre mot de passe.';
      valid = false;
    }
    if (!valid) return;

    const users = getSoFlyUsers();
    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === email && u.password === password
    );

    if (!matchedUser) {
      alertBox.textContent = 'Identifiants incorrects ou compte inexistant sur cet appareil. Vérifiez vos champs ou créez un compte.';
      alertBox.classList.add('show');
      return;
    }

    if (rememberMeInput && rememberMeInput.checked) {
      localStorage.setItem(SOFLY_KEYS.REMEMBERED_EMAIL, email);
    } else {
      localStorage.removeItem(SOFLY_KEYS.REMEMBERED_EMAIL);
    }

    if (!Array.isArray(matchedUser.watchlist)) {
      matchedUser.watchlist = [...DEFAULT_WATCHLIST];
    }

    setCurrentUserSession(matchedUser);
    window.location.href = './compte.html';
  });
});