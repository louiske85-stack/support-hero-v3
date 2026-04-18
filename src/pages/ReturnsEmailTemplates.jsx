import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, Save, Mail, RotateCcw, Trash2, Eye, Code, Send, Check, Box } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Template Liste Card
const TemplateListCard = ({ templates, selectedTemplate, onSelect }) => (
  <div className="w-80 flex-shrink-0 bg-white rounded-2xl border border-gray-200 p-4">
    
    {/* Header */}
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <Mail className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-600">{templates.length} Templates</span>
      </div>
      <button className="flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
        <RotateCcw className="w-3.5 h-3.5" />
        Zurücksetzen
      </button>
    </div>
    
    {/* Template Liste */}
    <div className="space-y-2">
      {templates.map((template) => (
        <button
          key={template.id}
          onClick={() => onSelect(template)}
          className={`w-full text-left p-3 rounded-xl border transition-colors ${
            selectedTemplate?.id === template.id
              ? 'bg-violet-50 border-violet-200'
              : 'bg-white border-gray-200 hover:bg-gray-50'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-gray-900 block">
                {template.name}
              </span>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {template.betreff}
              </p>
              <span className="inline-block mt-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded font-medium">
                Aktiv
              </span>
            </div>
            <div className="flex-shrink-0 ml-2">
              {template.aktiv && (
                <span className="w-2.5 h-2.5 bg-green-500 rounded-full block" />
              )}
            </div>
          </div>
        </button>
      ))}
    </div>
    
  </div>
);

// Email Preview Component
const EmailPreview = ({ template }) => (
  <div className="max-w-lg mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    
    {/* Email Header */}
    <div className="p-6 text-center border-b border-gray-100">
      <div className="flex items-center justify-center gap-2 text-gray-400 mb-6">
        <Box className="w-5 h-5" />
        <span className="text-sm font-medium">Retoure Airwell</span>
      </div>
      
      {/* Success Icon */}
      <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4">
        <Check className="w-8 h-8 text-white" />
      </div>
      
      <h2 className="text-xl font-bold text-gray-900 mb-2">
        Retoure erfolgreich angemeldet
      </h2>
      <p className="text-gray-500 text-sm">
        Hallo Max Mustermann, deine Retoure wurde registriert.
      </p>
    </div>
    
    {/* Info Box */}
    <div className="p-4 mx-6 my-6 bg-gray-50 rounded-lg border border-gray-200">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-gray-400 uppercase mb-1">RETOUREN-NR.</p>
          <p className="text-sm font-semibold text-gray-900">#RET-2024-12345</p>
        </div>
        <div>
          <p className="text-xs text-gray-400 uppercase mb-1">BESTELLUNG</p>
          <p className="text-sm font-semibold text-gray-900">#1001</p>
        </div>
      </div>
    </div>
    
  </div>
);

// HTML Editor Component
const HtmlEditor = ({ template }) => (
  <div className="h-full">
    <textarea
      className="w-full h-full min-h-[400px] p-4 font-mono text-sm bg-gray-900 text-green-400 rounded-xl border-none resize-none focus:outline-none focus:ring-2 focus:ring-violet-500"
      defaultValue={`<!DOCTYPE html>
<html>
<head>
  <title>{{ template_name }}</title>
</head>
<body>
  <div class="email-container">
    <div class="header">
      <img src="{{ logo_url }}" alt="Logo" />
    </div>
    
    <div class="content">
      <div class="success-icon">✓</div>
      <h1>Retoure erfolgreich angemeldet</h1>
      <p>Hallo {{ customer_name }}, deine Retoure wurde registriert.</p>
      
      <div class="info-box">
        <div>
          <span>RETOUREN-NR.</span>
          <strong>#{{ return_id }}</strong>
        </div>
        <div>
          <span>BESTELLUNG</span>
          <strong>#{{ order_id }}</strong>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`}
    />
  </div>
);

// Template Editor Card
const TemplateEditorCard = ({ 
  template, 
  selectedSprache, 
  setSelectedSprache,
  viewMode,
  setViewMode,
  testEmail,
  setTestEmail,
  emailProvider,
  setEmailProvider
}) => {
  
  const sprachen = [
    { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
  ];
  
  return (
    <div className="flex-1 bg-white rounded-2xl border border-gray-200 flex flex-col">
      
      {/* Editor Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">{template?.name}</h2>
          
          {/* Sprach-Tabs */}
          <div className="flex items-center gap-2">
            {sprachen.map((sprache) => (
              <button
                key={sprache.code}
                onClick={() => setSelectedSprache(sprache.code)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  selectedSprache === sprache.code
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span className="text-xs">{sprache.flag}</span>
                {sprache.label}
              </button>
            ))}
            <button className="p-2 hover:bg-gray-100 rounded-lg ml-2">
              <Trash2 className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
        
        {/* Betreff Input */}
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={template?.betreff || ''}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            placeholder="E-Mail Betreff..."
            readOnly
          />
          
          {/* View Mode Tabs */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('vorschau')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'vorschau' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'
              }`}
            >
              <Eye className="w-4 h-4" />
              Vorschau
            </button>
            <button
              onClick={() => setViewMode('html')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'html' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'
              }`}
            >
              <Code className="w-4 h-4" />
              HTML
            </button>
          </div>
          
          {/* Dropdown */}
          <Select defaultValue="standard">
            <SelectTrigger className="w-[140px] h-10 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="minimal">Minimal</SelectItem>
              <SelectItem value="modern">Modern</SelectItem>
            </SelectContent>
          </Select>
          
          {/* Platzhalter Button */}
          <button className="flex items-center gap-2 px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
            <span className="text-gray-400">{'{}'}</span>
            Platzhalter
          </button>
        </div>
      </div>
      
      {/* Preview Area */}
      <div className="flex-1 p-6 bg-gray-50 overflow-auto">
        {viewMode === 'vorschau' ? (
          <EmailPreview template={template} />
        ) : (
          <HtmlEditor template={template} />
        )}
      </div>
      
      {/* Footer: Test E-Mail */}
      <div className="p-4 border-t border-gray-200 flex items-center gap-3">
        <Select value={emailProvider} onValueChange={setEmailProvider}>
          <SelectTrigger className="w-[160px] h-10 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="mailgun">Mailgun</SelectItem>
            <SelectItem value="sendgrid">SendGrid</SelectItem>
            <SelectItem value="ses">Amazon SES</SelectItem>
          </SelectContent>
        </Select>
        
        <input
          type="email"
          value={testEmail}
          onChange={(e) => setTestEmail(e.target.value)}
          placeholder="deine@email.de"
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
        
        <button className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-medium transition-colors">
          <Send className="w-4 h-4" />
          Test-E-Mail senden
        </button>
      </div>
      
    </div>
  );
};

// Main Page Component
export default function ReturnsEmailTemplates() {
  const [templates, setTemplates] = useState([
    { id: 1, name: 'Bestätigung', betreff: 'Retoure #{{ return_id }} bestätigt - {{ portal_name }}', aktiv: true },
    { id: 2, name: 'Gutschein', betreff: 'Dein Gutschein ist da! - {{ portal_name }}', aktiv: true },
    { id: 3, name: 'Retoure angekommen', betreff: 'Deine Retoure #{{ return_id }} ist angekommen', aktiv: true },
    { id: 4, name: 'Prüfung abgeschlossen', betreff: 'Deine Retoure #{{ return_id }} wurde geprüft', aktiv: true },
    { id: 5, name: 'Retoure abgeschlossen', betreff: 'Deine Retoure #{{ return_id }} ist abgeschlossen', aktiv: true },
    { id: 6, name: 'Retoure abgelehnt', betreff: 'Deine Retoure #{{ return_id }} wurde abgelehnt', aktiv: true },
  ]);
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);
  const [selectedSprache, setSelectedSprache] = useState('de');
  const [viewMode, setViewMode] = useState('vorschau');
  const [testEmail, setTestEmail] = useState('deine@email.de');
  const [emailProvider, setEmailProvider] = useState('mailgun');

  const handleSave = () => {
    console.log('Saving templates...', templates);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          <div className="flex items-center gap-4">
            <Link 
              to={createPageUrl('ReturnsSettings')}
              className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-gray-50 bg-white"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">E-Mail Templates</h1>
              <p className="text-sm text-gray-500">
                Bestätigungs-E-Mails für Retouren-Anmeldungen
              </p>
            </div>
          </div>
          
          <button 
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            Speichern
          </button>
          
        </div>
      </div>
      
      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-6">
          
          {/* Linke Spalte: Template Liste */}
          <TemplateListCard 
            templates={templates}
            selectedTemplate={selectedTemplate}
            onSelect={setSelectedTemplate}
          />
          
          {/* Rechte Spalte: Template Editor */}
          <TemplateEditorCard 
            template={selectedTemplate}
            selectedSprache={selectedSprache}
            setSelectedSprache={setSelectedSprache}
            viewMode={viewMode}
            setViewMode={setViewMode}
            testEmail={testEmail}
            setTestEmail={setTestEmail}
            emailProvider={emailProvider}
            setEmailProvider={setEmailProvider}
          />
          
        </div>
      </div>
      
    </div>
  );
}