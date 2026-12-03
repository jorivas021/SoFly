document.addEventListener('DOMContentLoaded', () => {
  // Déjà connecté : inutile de ressaisir ses identifiants
  if (getCurrentUser()) {
    window.location.replace('./compte.html');
    return;
  }

  const form = document.getElementById('loginForm');
  const alertBox = document.getElementById('loginAlert');
  const emailInput = document.getElementById('loginEmail');
  const passwordInput = document.getElementById('loginPassword');
  const rememberMeInput = document.getElementById('rememberMe');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Pré-remplit l'e-mail mémorisé si présent
  const rememberedEmail = localStorage.getItem(SOFLY_KEYS.REMEMBERED_EMAIL);
  if (rememberedEmail) {
    emailInput.value = rememberedEmail;
    rememberMeInput.checked = true;
  }

  document.querySelectorAll('.eye-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      target.type = target.type === 'password' ? 'text' : 'password';
    });
  });

  function showAlert(message) {
    alertBox.textContent = message;
    alertBox.classList.add('show');
  }

  async function checkCredentials(user, password) {
    if (!user) return false;

    // Compte récent : mot de passe haché
    if (user.passwordHash && user.salt) {
      return (await hashPassword(password, user.salt)) === user.passwordHash;
    }

    // Ancien compte (mot de passe en clair) : on vérifie puis on le migre vers un hash
    if (typeof user.password === 'string' && user.password === password) {
      user.salt = generateSalt();
      user.passwordHash = await hashPassword(password, user.salt);
      delete user.password;
      updateUser(user);
      return true;
    }
    return false;
  }

  form.addEventListener('submit', async (e) => {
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
      emailErr.textContent = 'Veuillez saisir votre adresse e-mail.';
      valid = false;
    }
    if (!password) {
      passErr.textContent = 'Veuillez saisir votre mot de passe.';
      valid = false;
    }
    if (!valid) return;

    submitBtn.disabled = true;
    try {
      const user = getSoFlyUsers().find((u) => u.email.toLowerCase() === email);
      const ok = await checkCredentials(user, password);

      if (!ok) {
        showAlert('E-mail ou mot de passe incorrect. Les comptes sont enregistrés sur cet appareil uniquement : créez un compte si besoin.');
        return;
      }

      if (rememberMeInput.checked) {
        localStorage.setItem(SOFLY_KEYS.REMEMBERED_EMAIL, email);
      } else {
        localStorage.removeItem(SOFLY_KEYS.REMEMBERED_EMAIL);
      }

      if (!Array.isArray(user.watchlist)) {
        user.watchlist = [...DEFAULT_WATCHLIST];
        updateUser(user);
      }

      startSession(user, rememberMeInput.checked);
      window.location.href = './compte.html';
    } catch (error) {
      showAlert('Connexion impossible pour le moment. Ouvrez le site en HTTPS ou en local (localhost) puis réessayez.');
      console.error(error);
    } finally {
      submitBtn.disabled = false;
    }
  });
});
