import React, { useState, useEffect } from 'react';
import { Globe, ChevronDown } from 'lucide-react';

const LANGUAGES = [
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹' },
];

const AUTH_TEXTS = {
  de: {
    createAccount: 'Konto erstellen',
    subtitle: 'Starten Sie noch heute mit SupportHero',
    name: 'Name',
    namePlaceholder: 'Max Mustermann',
    email: 'E-Mail-Adresse',
    emailPlaceholder: 'max@beispiel.de',
    password: 'Passwort',
    passwordPlaceholder: 'Mindestens 8 Zeichen',
    confirmPassword: 'Passwort bestätigen',
    confirmPasswordPlaceholder: 'Passwort wiederholen',
    terms: 'Ich akzeptiere die',
    termsLink: 'Nutzungsbedingungen',
    and: 'und',
    privacyLink: 'Datenschutzrichtlinie',
    submitRegister: 'Konto erstellen',
    alreadyAccount: 'Bereits ein Konto?',
    login: 'Anmelden',
    googleRegister: 'Mit Google registrieren',
    googleLogin: 'Mit Google anmelden',
    or: 'oder',
    loginTitle: 'Willkommen zurück',
    loginSubtitle: 'Melden Sie sich bei SupportHero an',
    forgotPassword: 'Passwort vergessen?',
    submitLogin: 'Anmelden',
    noAccount: 'Noch kein Konto?',
    register: 'Registrieren',
    passwordMismatch: 'Passwörter stimmen nicht überein.',
    passwordTooShort: 'Passwort muss mindestens 8 Zeichen lang sein.',
    acceptTerms: 'Bitte akzeptieren Sie die Nutzungsbedingungen.',
    genericError: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.',
  },
  en: {
    createAccount: 'Create Account',
    subtitle: 'Get started with SupportHero today',
    name: 'Name',
    namePlaceholder: 'John Doe',
    email: 'Email Address',
    emailPlaceholder: 'john@example.com',
    password: 'Password',
    passwordPlaceholder: 'At least 8 characters',
    confirmPassword: 'Confirm Password',
    confirmPasswordPlaceholder: 'Repeat password',
    terms: 'I accept the',
    termsLink: 'Terms of Service',
    and: 'and',
    privacyLink: 'Privacy Policy',
    submitRegister: 'Create Account',
    alreadyAccount: 'Already have an account?',
    login: 'Sign In',
    googleRegister: 'Sign up with Google',
    googleLogin: 'Sign in with Google',
    or: 'or',
    loginTitle: 'Welcome Back',
    loginSubtitle: 'Sign in to SupportHero',
    forgotPassword: 'Forgot password?',
    submitLogin: 'Sign In',
    noAccount: "Don't have an account?",
    register: 'Sign Up',
    passwordMismatch: 'Passwords do not match.',
    passwordTooShort: 'Password must be at least 8 characters.',
    acceptTerms: 'Please accept the terms of service.',
    genericError: 'An error occurred. Please try again.',
  },
  fr: {
    createAccount: 'Créer un compte',
    subtitle: 'Commencez avec SupportHero dès aujourd\'hui',
    name: 'Nom',
    namePlaceholder: 'Jean Dupont',
    email: 'Adresse e-mail',
    emailPlaceholder: 'jean@exemple.fr',
    password: 'Mot de passe',
    passwordPlaceholder: 'Au moins 8 caractères',
    confirmPassword: 'Confirmer le mot de passe',
    confirmPasswordPlaceholder: 'Répéter le mot de passe',
    terms: 'J\'accepte les',
    termsLink: 'Conditions d\'utilisation',
    and: 'et la',
    privacyLink: 'Politique de confidentialité',
    submitRegister: 'Créer un compte',
    alreadyAccount: 'Vous avez déjà un compte ?',
    login: 'Se connecter',
    googleRegister: 'S\'inscrire avec Google',
    googleLogin: 'Se connecter avec Google',
    or: 'ou',
    loginTitle: 'Bienvenue',
    loginSubtitle: 'Connectez-vous à SupportHero',
    forgotPassword: 'Mot de passe oublié ?',
    submitLogin: 'Se connecter',
    noAccount: 'Pas encore de compte ?',
    register: 'S\'inscrire',
    passwordMismatch: 'Les mots de passe ne correspondent pas.',
    passwordTooShort: 'Le mot de passe doit contenir au moins 8 caractères.',
    acceptTerms: 'Veuillez accepter les conditions d\'utilisation.',
    genericError: 'Une erreur est survenue. Veuillez réessayer.',
  },
  es: {
    createAccount: 'Crear cuenta',
    subtitle: 'Comience con SupportHero hoy',
    name: 'Nombre',
    namePlaceholder: 'Juan Pérez',
    email: 'Dirección de correo',
    emailPlaceholder: 'juan@ejemplo.es',
    password: 'Contraseña',
    passwordPlaceholder: 'Al menos 8 caracteres',
    confirmPassword: 'Confirmar contraseña',
    confirmPasswordPlaceholder: 'Repetir contraseña',
    terms: 'Acepto los',
    termsLink: 'Términos de servicio',
    and: 'y la',
    privacyLink: 'Política de privacidad',
    submitRegister: 'Crear cuenta',
    alreadyAccount: '¿Ya tienes cuenta?',
    login: 'Iniciar sesión',
    googleRegister: 'Registrarse con Google',
    googleLogin: 'Iniciar sesión con Google',
    or: 'o',
    loginTitle: 'Bienvenido',
    loginSubtitle: 'Inicia sesión en SupportHero',
    forgotPassword: '¿Olvidaste tu contraseña?',
    submitLogin: 'Iniciar sesión',
    noAccount: '¿No tienes cuenta?',
    register: 'Registrarse',
    passwordMismatch: 'Las contraseñas no coinciden.',
    passwordTooShort: 'La contraseña debe tener al menos 8 caracteres.',
    acceptTerms: 'Por favor acepta los términos de servicio.',
    genericError: 'Ocurrió un error. Por favor intente de nuevo.',
  },
  it: {
    createAccount: 'Crea account',
    subtitle: 'Inizia con SupportHero oggi',
    name: 'Nome',
    namePlaceholder: 'Mario Rossi',
    email: 'Indirizzo email',
    emailPlaceholder: 'mario@esempio.it',
    password: 'Password',
    passwordPlaceholder: 'Almeno 8 caratteri',
    confirmPassword: 'Conferma password',
    confirmPasswordPlaceholder: 'Ripeti password',
    terms: 'Accetto i',
    termsLink: 'Termini di servizio',
    and: 'e la',
    privacyLink: 'Informativa sulla privacy',
    submitRegister: 'Crea account',
    alreadyAccount: 'Hai già un account?',
    login: 'Accedi',
    googleRegister: 'Registrati con Google',
    googleLogin: 'Accedi con Google',
    or: 'o',
    loginTitle: 'Bentornato',
    loginSubtitle: 'Accedi a SupportHero',
    forgotPassword: 'Password dimenticata?',
    submitLogin: 'Accedi',
    noAccount: 'Non hai un account?',
    register: 'Registrati',
    passwordMismatch: 'Le password non corrispondono.',
    passwordTooShort: 'La password deve essere di almeno 8 caratteri.',
    acceptTerms: 'Accetta i termini di servizio.',
    genericError: 'Si è verificato un errore. Riprova.',
  },
};

export function useAuthLanguage() {
  const [lang, setLang] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_language') || 'de';
    }
    return 'de';
  });

  const changeLang = (code) => {
    setLang(code);
    localStorage.setItem('auth_language', code);
  };

  const t = AUTH_TEXTS[lang] || AUTH_TEXTS.de;

  return { lang, changeLang, t };
}

export default function AuthLanguageSelector({ lang, onChange }) {
  const [open, setOpen] = useState(false);
  const current = LANGUAGES.find(l => l.code === lang) || LANGUAGES[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white/80 backdrop-blur-sm text-sm text-gray-600 hover:bg-gray-50 transition-colors"
      >
        <Globe className="w-4 h-4 text-gray-400" />
        <span>{current.flag} {current.label}</span>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-40 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden min-w-[160px]">
            {LANGUAGES.map(l => (
              <button
                key={l.code}
                type="button"
                onClick={() => { onChange(l.code); setOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2.5 hover:bg-gray-50 transition-colors"
                style={{
                  color: lang === l.code ? '#7c3aed' : '#374151',
                  fontWeight: lang === l.code ? 600 : 400,
                  backgroundColor: lang === l.code ? '#f5f3ff' : undefined,
                }}
              >
                <span>{l.flag}</span>
                <span>{l.label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}