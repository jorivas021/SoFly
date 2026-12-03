document.addEventListener('DOMContentLoaded', () => {
  // Déjà connecté : pas besoin de créer un nouveau compte
  if (getCurrentUser()) {
    window.location.replace('./compte.html');
    return;
  }

  const form = document.getElementById('signupForm');
  const alertBox = document.getElementById('signupAlert');

  const nomInput = document.getElementById('nom');
  const prenomInput = document.getElementById('prenom');
  const emailInput = document.getElementById('email');
  const dateInput = document.getElementById('dateNaissance');
  const passwordInput = document.getElementById('motDePasse');
  const confirmInput = document.getElementById('confirmerMotDePasse');
  const cguInput = document.getElementById('acceptCgu');

  const strengthFill = document.getElementById('passwordStrengthFill');
  const strengthLabel = document.getElementById('passwordStrengthLabel');

  // Regex lettres (avec accents latins), apostrophes droites/courbes, tirets et espaces
  const NAME_ALLOWED_CHAR_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ'’\- ]+$/;
  const NAME_STRIP_FORBIDDEN_REGEX = /[^A-Za-zÀ-ÖØ-öø-ÿ'’\- ]/g;

  // Email strict :
  // - Partie locale : lettres, chiffres, ., _, %, +, - (sans point en début/fin ni double point)
  // - Domaine : labels séparés par des points, sans tiret en début/fin de label
  // - Extension finale (TLD) : UNIQUEMENT des lettres alphabétiques (2 lettres min., ex. .com, .fr, .io -> rejette .2i ou .123)
  const STRICT_EMAIL_REGEX =
    /^(?!.*\.\.)[A-Za-z0-9_%+-]+(?:\.[A-Za-z0-9_%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

  // Pré-remplissage éventuel via URL (?email=... ou ?plan=...)
  const params = new URLSearchParams(window.location.search);
  const prefillEmail = params.get('email');
  const prefillPlan = params.get('plan');

  if (prefillEmail && emailInput) {
    emailInput.value = prefillEmail.trim();
  }
  if (prefillPlan) {
    const radio = [...document.querySelectorAll('input[name="forfait"]')].find((r) => r.value === prefillPlan);
    if (radio) radio.checked = true;
  }

  // Bornes du sélecteur de date (aujourd'hui en heure locale)
  const now = new Date();
  dateInput.min = '1900-01-01';
  dateInput.max = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  // Affichage / masquage mots de passe
  document.querySelectorAll('.eye-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      target.type = target.type === 'password' ? 'text' : 'password';
    });
  });

  function setFieldState(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (message) {
      input.classList.remove('is-valid');
      input.classList.add('is-invalid');
      if (errorEl) errorEl.textContent = message;
      return false;
    }
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
    if (errorEl) errorEl.textContent = '';
    return true;
  }

  function sanitizeNameInput(input, forceUppercase = false) {
    const hadForbidden = NAME_STRIP_FORBIDDEN_REGEX.test(input.value);
    let cleaned = input.value.replace(NAME_STRIP_FORBIDDEN_REGEX, '');
    if (forceUppercase) {
      cleaned = cleaned.toUpperCase();
    }
    if (input.value !== cleaned) {
      input.value = cleaned;
    }
    return hadForbidden;
  }

  function validateNom(fromTyping = false) {
    const hadForbidden = sanitizeNameInput(nomInput, true);
    const val = nomInput.value.trim();

    if (!val) {
      return setFieldState(
        nomInput,
        'nomError',
        hadForbidden
          ? 'Caractère interdit supprimé. Le nom est obligatoire (majuscules uniquement).'
          : 'Le nom est obligatoire.'
      );
    }
    if (!NAME_ALLOWED_CHAR_REGEX.test(val) || val !== val.toUpperCase()) {
      return setFieldState(
        nomInput,
        'nomError',
        'Le nom doit être en majuscules et ne contenir que des lettres, apostrophes ou tirets (-).'
      );
    }
    if (val.length < 2) {
      return setFieldState(nomInput, 'nomError', 'Le nom doit contenir au moins 2 lettres.');
    }
    if (/^[-'’]|[-'’]$/.test(val)) {
      return setFieldState(nomInput, 'nomError', 'Le nom ne peut pas commencer ou finir par un tiret ou une apostrophe.');
    }
    if (hadForbidden && fromTyping) {
      return setFieldState(
        nomInput,
        'nomError',
        'Seules les lettres majuscules, apostrophes et tirets (-) sont autorisés.'
      );
    }
    return setFieldState(nomInput, 'nomError', '');
  }

  function validatePrenom(fromTyping = false) {
    const hadForbidden = sanitizeNameInput(prenomInput, false);
    const val = prenomInput.value.trim();

    if (!val) {
      return setFieldState(
        prenomInput,
        'prenomError',
        hadForbidden
          ? 'Caractère interdit supprimé. Le(s) prénom(s) sont obligatoires.'
          : 'Le(s) prénom(s) sont obligatoires.'
      );
    }
    if (!NAME_ALLOWED_CHAR_REGEX.test(val)) {
      return setFieldState(
        prenomInput,
        'prenomError',
        "Le(s) prénom(s) ne doivent contenir que des lettres, espaces, apostrophes (') ou tirets (-)."
      );
    }
    if (val.length < 2) {
      return setFieldState(prenomInput, 'prenomError', 'Le(s) prénom(s) doivent contenir au moins 2 caractères.');
    }
    if (/^[-'’]|[-'’]$/.test(val)) {
      return setFieldState(prenomInput, 'prenomError', 'Le prénom ne peut pas commencer ou finir par un tiret ou une apostrophe.');
    }
    if (hadForbidden && fromTyping) {
      return setFieldState(
        prenomInput,
        'prenomError',
        "Seules les lettres, espaces, apostrophes (') et tirets (-) sont autorisés."
      );
    }
    return setFieldState(prenomInput, 'prenomError', '');
  }

  function validateEmail() {
    const val = emailInput.value.trim();
    if (!val) {
      return setFieldState(emailInput, 'emailError', "L'adresse e-mail est obligatoire.");
    }
    if (!val.includes('@') || val.startsWith('@')) {
      return setFieldState(emailInput, 'emailError', 'Adresse e-mail invalide : vérifiez la partie avant et après @.');
    }
    const parts = val.split('@');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return setFieldState(emailInput, 'emailError', 'Format d’adresse e-mail invalide (ex. nom@domaine.com).');
    }
    const domainParts = parts[1].split('.');
    if (domainParts.length < 2) {
      return setFieldState(emailInput, 'emailError', 'Le nom de domaine doit comporter une extension (ex. .com, .fr).');
    }
    const tld = domainParts[domainParts.length - 1];
    if (!/^[A-Za-z]{2,}$/.test(tld)) {
      return setFieldState(
        emailInput,
        'emailError',
        'Extension invalide : seuls des caractères alphabétiques sont autorisés après le dernier point (ex. .com, .org).'
      );
    }
    if (!STRICT_EMAIL_REGEX.test(val)) {
      return setFieldState(emailInput, 'emailError', 'Adresse e-mail invalide (évitez les points consécutifs ou caractères spéciaux).');
    }
    return setFieldState(emailInput, 'emailError', '');
  }

  function validateDateNaissance() {
    const val = dateInput.value;
    if (!val) {
      return setFieldState(dateInput, 'dateNaissanceError', 'La date de naissance est obligatoire.');
    }

    const birth = new Date(`${val}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const minDate = new Date('1900-01-01T00:00:00');

    if (Number.isNaN(birth.getTime()) || birth > today) {
      return setFieldState(dateInput, 'dateNaissanceError', 'La date de naissance ne peut pas être dans le futur.');
    }
    if (birth < minDate) {
      return setFieldState(dateInput, 'dateNaissanceError', 'Veuillez saisir une année de naissance valide (à partir de 1900).');
    }

    const age =
      today.getFullYear() -
      birth.getFullYear() -
      (today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
        ? 1
        : 0);

    if (age < 13) {
      return setFieldState(dateInput, 'dateNaissanceError', 'Vous devez avoir au moins 13 ans pour créer un compte SoFly.');
    }

    return setFieldState(dateInput, 'dateNaissanceError', '');
  }

  function updatePasswordMeter(val) {
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[a-z]/.test(val)) score++;
    if (/\d/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    const configs = [
      { width: '0%', color: 'transparent', text: '8 car. min., 1 majuscule, 1 minuscule, 1 chiffre et 1 caractère spécial.' },
      { width: '25%', color: '#ff4d5e', text: 'Sécurité : Très faible' },
      { width: '50%', color: '#f97316', text: 'Sécurité : Faible' },
      { width: '75%', color: '#eab308', text: 'Sécurité : Moyenne' },
      { width: '90%', color: '#38bdf8', text: 'Sécurité : Bonne' },
      { width: '100%', color: '#22c55e', text: 'Sécurité : Robuste' }
    ];

    const current = val ? configs[score] : configs[0];
    if (strengthFill) {
      strengthFill.style.width = current.width;
      strengthFill.style.backgroundColor = current.color;
    }
    if (strengthLabel) {
      strengthLabel.textContent = current.text;
    }
  }

  function validatePassword() {
    const val = passwordInput.value;
    updatePasswordMeter(val);

    if (!val) {
      return setFieldState(passwordInput, 'motDePasseError', 'Le mot de passe est obligatoire.');
    }
    if (/\s/.test(val)) {
      return setFieldState(passwordInput, 'motDePasseError', "Le mot de passe ne doit pas contenir d'espaces.");
    }
    if (val.length < 8) {
      return setFieldState(passwordInput, 'motDePasseError', 'Le mot de passe doit contenir au moins 8 caractères.');
    }
    if (!/[A-Z]/.test(val)) {
      return setFieldState(passwordInput, 'motDePasseError', 'Ajoutez au moins une lettre majuscule (A-Z).');
    }
    if (!/[a-z]/.test(val)) {
      return setFieldState(passwordInput, 'motDePasseError', 'Ajoutez au moins une lettre minuscule (a-z).');
    }
    if (!/\d/.test(val)) {
      return setFieldState(passwordInput, 'motDePasseError', 'Ajoutez au moins un chiffre (0-9).');
    }
    if (!/[^A-Za-z0-9]/.test(val)) {
      return setFieldState(passwordInput, 'motDePasseError', 'Ajoutez au moins un caractère spécial (ex. !, @, #, $).');
    }

    return setFieldState(passwordInput, 'motDePasseError', '');
  }

  function validateConfirmPassword() {
    const val = confirmInput.value;
    if (!val) {
      return setFieldState(confirmInput, 'confirmerMotDePasseError', 'Veuillez confirmer votre mot de passe.');
    }
    if (val !== passwordInput.value) {
      return setFieldState(confirmInput, 'confirmerMotDePasseError', 'Les mots de passe ne correspondent pas.');
    }
    return setFieldState(confirmInput, 'confirmerMotDePasseError', '');
  }

  function validateForfait() {
    const selectedPlanEl = document.querySelector('input[name="forfait"]:checked');
    const forfaitError = document.getElementById('forfaitError');
    if (!selectedPlanEl) {
      if (forfaitError) forfaitError.textContent = 'Veuillez sélectionner un forfait.';
      return null;
    }
    if (forfaitError) forfaitError.textContent = '';
    return selectedPlanEl.value;
  }

  function validateCgu() {
    const cguError = document.getElementById('acceptCguError');
    if (!cguInput.checked) {
      if (cguError) {
        cguError.textContent = "Vous devez accepter les Conditions Générales d'Utilisation et la politique de confidentialité.";
      }
      return false;
    }
    if (cguError) cguError.textContent = '';
    return true;
  }

  // Écouteurs temps réel
  nomInput.addEventListener('input', () => validateNom(true));
  nomInput.addEventListener('blur', () => validateNom(false));

  prenomInput.addEventListener('input', () => validatePrenom(true));
  prenomInput.addEventListener('blur', () => validatePrenom(false));

  emailInput.addEventListener('input', validateEmail);
  emailInput.addEventListener('blur', validateEmail);

  dateInput.addEventListener('change', validateDateNaissance);
  dateInput.addEventListener('blur', validateDateNaissance);

  passwordInput.addEventListener('input', () => {
    validatePassword();
    if (confirmInput.value) validateConfirmPassword();
  });
  passwordInput.addEventListener('blur', validatePassword);

  confirmInput.addEventListener('input', validateConfirmPassword);
  confirmInput.addEventListener('blur', validateConfirmPassword);

  document.querySelectorAll('input[name="forfait"]').forEach((radio) => {
    radio.addEventListener('change', validateForfait);
  });

  cguInput.addEventListener('change', validateCgu);

  // Soumission complète
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertBox.classList.remove('show');
    alertBox.textContent = '';

    const nomOk = validateNom(false);
    const prenomOk = validatePrenom(false);
    const emailOk = validateEmail();
    const dateOk = validateDateNaissance();
    const passOk = validatePassword();
    const confirmOk = validateConfirmPassword();
    const selectedPlan = validateForfait();
    const cguOk = validateCgu();

    const allValid = nomOk && prenomOk && emailOk && dateOk && passOk && confirmOk && Boolean(selectedPlan) && cguOk;

    if (!allValid) {
      alertBox.textContent = 'Certains champs obligatoires sont invalides ou incomplets. Veuillez corriger les indications en rouge.';
      alertBox.classList.add('show');

      const firstInvalid = form.querySelector('.is-invalid') || (!cguInput.checked ? cguInput : null);
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid.focus();
      }
      return;
    }

    const emailNormalized = emailInput.value.trim().toLowerCase();
    const users = getSoFlyUsers();
    const alreadyExists = users.some((u) => u.email.toLowerCase() === emailNormalized);

    if (alreadyExists) {
      setFieldState(emailInput, 'emailError', 'Cette adresse e-mail est déjà associée à un compte.');
      alertBox.textContent = 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous ou utilisez une autre adresse.';
      alertBox.classList.add('show');
      emailInput.focus();
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const salt = generateSalt();
      const newUser = {
        id: Date.now(),
        nom: nomInput.value.trim().toUpperCase(),
        prenom: prenomInput.value.trim(),
        email: emailNormalized,
        dateNaissance: dateInput.value,
        salt,
        passwordHash: await hashPassword(passwordInput.value, salt),
        forfait: selectedPlan,
        watchlist: [...DEFAULT_WATCHLIST]
      };

      users.push(newUser);
      if (!saveSoFlyUsers(users)) throw new Error('Stockage local indisponible');
      startSession(newUser, false);
    } catch (error) {
      console.error(error);
      alertBox.textContent = "Impossible d'enregistrer le compte (stockage local ou HTTPS indisponible). Réessayez depuis un navigateur standard.";
      alertBox.classList.add('show');
      submitBtn.disabled = false;
      return;
    }

    window.location.href = './compte.html';
  });
});