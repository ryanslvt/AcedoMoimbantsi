/**
 * ACEDO-MOIMBANTSI — script.js
 * Vanilla JS léger, zéro dépendance
 * -------------------------------------------------------
 * 1. Navbar : effet scroll + menu mobile hamburger
 * 2. Intersection Observer : animations fade-in au défilement
 * 3. Formulaire de contact : validation simple + message succès
 * 4. Liens d'ancrage : fermeture du menu mobile au clic
 * -------------------------------------------------------
 */

/* ================================================
   1. NAVBAR — Effet shadow au scroll & menu mobile
================================================ */
(function () {
  'use strict';

  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');

  // Ajoute la classe "scrolled" dès que l'utilisateur a défilé
  function onScroll() {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Appel initial au chargement

  // Gestion du hamburger (menu mobile)
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', function () {
      const ouvert = navMenu.classList.toggle('ouvert');
      hamburger.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      hamburger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');

      // Animation des barres du hamburger → croix
      const barres = hamburger.querySelectorAll('span');
      if (ouvert) {
        barres[0].style.cssText = 'transform: rotate(45deg) translate(5px, 5px);';
        barres[1].style.cssText = 'opacity: 0; transform: scaleX(0);';
        barres[2].style.cssText = 'transform: rotate(-45deg) translate(5px, -5px);';
      } else {
        barres.forEach(function (b) { b.style.cssText = ''; });
      }
    });

    // Fermer le menu mobile en cliquant sur un lien
    navMenu.querySelectorAll('a').forEach(function (lien) {
      lien.addEventListener('click', function () {
        navMenu.classList.remove('ouvert');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-label', 'Ouvrir le menu');
        hamburger.querySelectorAll('span').forEach(function (b) { b.style.cssText = ''; });
      });
    });
  }

  // Fermer le menu mobile si clic en dehors
  document.addEventListener('click', function (e) {
    if (navMenu && navMenu.classList.contains('ouvert')) {
      if (!navbar.contains(e.target)) {
        navMenu.classList.remove('ouvert');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.querySelectorAll('span').forEach(function (b) { b.style.cssText = ''; });
      }
    }
  });

})();


/* ================================================
   2. ANIMATIONS FADE-IN — Intersection Observer
   Déclenche l'animation quand l'élément est visible
================================================ */
(function () {
  'use strict';

  // Si le navigateur ne supporte pas IntersectionObserver (rare en 2024)
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.fade-in').forEach(function (el) {
      el.classList.add('visible');
    });
    return;
  }

  const observateur = new IntersectionObserver(
    function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          entree.target.classList.add('visible');
          // On arrête d'observer une fois l'animation jouée
          observateur.unobserve(entree.target);
        }
      });
    },
    {
      threshold: 0.12, // déclenche quand 12% de l'élément est visible
      rootMargin: '0px 0px -40px 0px' // légèrement avant le bas du viewport
    }
  );

  document.querySelectorAll('.fade-in').forEach(function (el) {
    observateur.observe(el);
  });

})();


/* ================================================
   3. FORMULAIRE DE CONTACT
   Validation légère + affichage du message de succès
================================================ */
(function () {
  'use strict';

  const form    = document.getElementById('formulaireContact');
  const succes  = document.getElementById('messageSucces');

  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Récupération des champs obligatoires
    const nom     = document.getElementById('nom');
    const objet   = document.getElementById('objet');
    const message = document.getElementById('message');

    let valide = true;

    // Réinitialisation des styles d'erreur
    [nom, objet, message].forEach(function (champ) {
      champ.style.borderColor = '';
      champ.style.boxShadow   = '';
    });

    // Validation simple
    if (!nom.value.trim()) {
      marquerErreur(nom);
      valide = false;
    }

    if (!objet.value) {
      marquerErreur(objet);
      valide = false;
    }

    if (!message.value.trim() || message.value.trim().length < 10) {
      marquerErreur(message);
      valide = false;
    }

    if (!valide) return;

    // Simulation d'envoi — dans un vrai projet, remplacer par un fetch() vers un backend
    const bouton = form.querySelector('.btn-submit');
    bouton.textContent = 'Envoi en cours…';
    bouton.disabled = true;

    setTimeout(function () {
      // Afficher le message de succès
      form.style.display = 'none';
      succes.style.display = 'block';

      // Facultatif : réouvrir le formulaire après 8s
      // setTimeout(function () {
      //   form.style.display = 'block';
      //   succes.style.display = 'none';
      //   form.reset();
      //   bouton.textContent = 'Envoyer ma demande →';
      //   bouton.disabled = false;
      // }, 8000);

    }, 900); // délai simulé de 0.9s
  });

  /**
   * Marque un champ comme invalide (bordure rouge + ombre)
   * @param {HTMLElement} champ
   */
  function marquerErreur(champ) {
    champ.style.borderColor = '#ef4444';
    champ.style.boxShadow   = '0 0 0 3px rgba(239, 68, 68, 0.15)';
    champ.focus();
  }

})();


/* ================================================
   4. SCROLL FLUIDE pour les ancres du menu
   (déjà géré par CSS scroll-behavior:smooth,
    mais ce fallback couvre les vieux navigateurs)
================================================ */
(function () {
  'use strict';

  // Uniquement si scroll-behavior n'est pas supporté nativement
  if ('scrollBehavior' in document.documentElement.style) return;

  document.querySelectorAll('a[href^="#"]').forEach(function (lien) {
    lien.addEventListener('click', function (e) {
      const cible = document.querySelector(this.getAttribute('href'));
      if (!cible) return;
      e.preventDefault();
      const offset = 75; // hauteur de la navbar fixe
      const top    = cible.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

})();
