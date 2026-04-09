import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import GradientBackground from '@/components/auth/GradientBackground';
import AuthFooter from '@/components/auth/AuthFooter';
import GoogleButton from '@/components/auth/GoogleButton';
import AuthLanguageSelector, { useAuthLanguage } from '@/components/auth/AuthLanguageSelector';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function RegisterPage() {
  const { lang, changeLang, t } = useAuthLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError(t.passwordMismatch);
      return;
    }
    
    if (formData.password.length < 8) {
      setError(t.passwordTooShort);
      return;
    }
    
    if (!agreeTerms) {
      setError(t.acceptTerms);
      return;
    }
    
    setIsLoading(true);
    
    try {
      await new Promise(r => setTimeout(r, 1000));
      window.location.href = '/dashboard';
    } catch (err) {
      setError(t.genericError);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleGoogleRegister = () => {
    window.location.href = '/auth/google';
  };

  return (
    <div className="min-h-screen flex">
      
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-16 bg-white border-r border-gray-200 p-4 flex-col">
        <a href="/" className="block">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">S</span>
          </div>
        </a>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex">
        
        {/* Form Section */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white relative">
          
          {/* Language Selector - top right */}
          <div className="absolute top-5 right-5">
            <AuthLanguageSelector lang={lang} onChange={changeLang} />
          </div>

          <div className="w-full max-w-md pb-16">
            
            {/* Logo */}
            <div className="mb-6 flex justify-center">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/6968c54b17675e01a417ffd8/a69934adc_DesignohneTitel5.png" 
                alt="SupportHero" 
                className="w-24 h-auto object-contain"
              />
            </div>
            
            {/* Header */}
            <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">
              {t.createAccount}
            </h1>
            <p className="text-gray-500 mb-8">
              {t.subtitle}
            </p>
            
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
            
            {/* Google Register Button */}
            <GoogleButton onClick={handleGoogleRegister} label={t.googleRegister} />
            
            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-4 text-gray-400">{t.or}</span>
              </div>
            </div>
            
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.name}
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t.namePlaceholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
                  required
                />
              </div>
              
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.email}
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t.emailPlaceholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
                  required
                />
              </div>
              
              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.password}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t.passwordPlaceholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
                  required
                />
              </div>
              
              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t.confirmPassword}
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t.confirmPasswordPlaceholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
                  required
                />
              </div>
              
              {/* Terms */}
              <div className="flex items-start gap-2 pt-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  {t.terms}{' '}
                  <a href="/agb" className="text-violet-600 hover:underline">{t.termsLink}</a>
                  {' '}{t.and}{' '}
                  <a href="/datenschutz" className="text-violet-600 hover:underline">{t.privacyLink}</a>
                </label>
              </div>
              
              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2 mt-6"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {t.submitRegister}
              </button>
              
            </form>
            
            {/* Login Link */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm text-gray-600">
                {t.alreadyAccount}{' '}
                <Link to={createPageUrl('Login')} className="text-violet-600 hover:text-violet-700 font-medium">
                  {t.login}
                </Link>
              </p>
            </div>
            
          </div>
        </div>
        
        {/* Gradient Background Section */}
        <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
          <GradientBackground />
        </div>
        
      </div>
      
      <AuthFooter />
      
    </div>
  );
}