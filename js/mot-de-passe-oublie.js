document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('forgotForm');
  const emailInput = document.getElementById('forgotEmail');
  const errorEl = document.getElementById('forgotEmailError');
  const successBox = document.getElementById('forgotSuccess');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    successBox.classList.remove('show');
    errorEl.textContent = '';

    const email = emailInput.value.trim();
    if (!email || !emailInput.checkValidity()) {
      errorEl.textContent = 'Veuillez saisir une adresse e-mail valide.';
      emailInput.focus();
      return;
    }

    // Démo : pas de serveur ni d'envoi d'e-mail. Réponse volontairement identique
    // que le compte existe ou non (on ne révèle pas quelles adresses sont inscrites).
    successBox.textContent =
      "Si un compte existe pour cette adresse, un lien de réinitialisation serait envoyé. (Démo : aucun e-mail n'est réellement envoyé.)";
    successBox.classList.add('show');
    form.reset();
  });
});
