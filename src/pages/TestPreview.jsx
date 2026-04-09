import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  TestTube2,
  Play,
  FileText,
  Zap,
  Shield,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Mail,
  Package,
  Sparkles,
  Upload,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import JSZip from 'jszip';
import TestLogHistory from '../components/test/TestLogHistory';
import MissingSOPsDisplay from '@/components/analytics/MissingSOPsDisplay';

const exampleEmails = [
  {
    id: '1',
    name: 'Bestellstatus-Anfrage',
    subject: 'Wo ist meine Bestellung?',
    body: 'Hallo, ich habe vor 5 Tagen eine Bestellung aufgegeben (Bestellnummer #12345) und sie ist noch nicht angekommen. Können Sie mir sagen, wo sie ist? Vielen Dank.',
    order_id: '12345'
  },
  {
    id: '2',
    name: 'Rückgabe-Anfrage',
    subject: 'Ich möchte mein Produkt zurückgeben',
    body: 'Guten Tag, ich habe letzte Woche ein blaues T-Shirt bestellt (Bestellung #67890), aber es passt mir nicht. Kann ich es zurückgeben und eine Rückerstattung erhalten?',
    order_id: '67890'
  },
  {
    id: '3',
    name: 'Defektes Produkt',
    subject: 'Produkt ist kaputt angekommen',
    body: 'Mein Paket ist heute angekommen, aber das Glasprodukt war zerbrochen. Bestellnummer #11111. Können Sie mir bitte einen Ersatz schicken?',
    order_id: '11111'
  },
  {
    id: '4',
    name: 'Adressänderung',
    subject: 'Bitte Lieferadresse ändern',
    body: 'Hallo, ich habe gerade eine Bestellung aufgegeben (#22222), aber meine Lieferadresse ist falsch. Können Sie sie bitte auf Musterstraße 123, 12345 Berlin ändern?',
    order_id: '22222'
  },
  {
    id: '5',
    name: 'Falsche Lieferung',
    subject: 'Falsches Produkt erhalten',
    body: 'Ich habe heute mein Paket erhalten (Bestellung #33333), aber anstatt des roten Kleids habe ich eine grüne Hose bekommen. Das ist nicht was ich bestellt habe!',
    order_id: '33333'
  }
];

export default function TestPreview() {
  const { t } = useLanguage();
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedSopId = urlParams.get('sop_id');

  const [testInput, setTestInput] = useState({
    from_email: 'kunde@beispiel.de',
    from_name: 'Max Mustermann',
    subject: '',
    body: '',
    order_id: ''
  });
  const [selectedExample, setSelectedExample] = useState('');
  const [selectedSopFilter, setSelectedSopFilter] = useState(preselectedSopId || 'all');
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [importedEmails, setImportedEmails] = useState([]);
  const [selectedImportedEmail, setSelectedImportedEmail] = useState('');
  const [batchTesting, setBatchTesting] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);
  const [batchResults, setBatchResults] = useState(null);
  const [resultSort, setResultSort] = useState('all'); // 'all', 'good', 'bad'

  const { data: sops = [] } = useQuery({
    queryKey: ['sops'],
    queryFn: () => base44.entities.SOP.list(),
  });

  const { data: globalSettings = [] } = useQuery({
    queryKey: ['globalSettings'],
    queryFn: () => base44.entities.GlobalSettings.list(),
  });

  const settings = globalSettings[0] || {};



  // Load example email
  useEffect(() => {
    if (selectedExample) {
      const example = exampleEmails.find(e => e.id === selectedExample);
      if (example) {
        setTestInput({
          ...testInput,
          subject: example.subject,
          body: example.body,
          order_id: example.order_id
        });
      }
    }
  }, [selectedExample]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(file => 
        base44.integrations.Core.UploadFile({ file })
      );
      const results = await Promise.all(uploadPromises);
      const imageUrls = results.map(r => r.file_url);
      setUploadedImages(prev => [...prev, ...imageUrls]);
      toast.success(`${files.length} Bild(er) hochgeladen`);
    } catch (error) {
      toast.error('Fehler beim Hochladen der Bilder');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url) => {
    setUploadedImages(prev => prev.filter(img => img !== url));
  };

  const parseEmailContent = (content) => {
    const subjectMatch = content.match(/Subject:\s*(.+)/i);
    const fromMatch = content.match(/From:\s*(.+?)\s*<(.+?)>/i);
    const bodyMatch = content.match(/\n\n([\s\S]+)$/);

    return {
      subject: subjectMatch?.[1]?.trim() || '',
      from_name: fromMatch?.[1]?.trim() || '',
      from_email: fromMatch?.[2]?.trim() || '',
      body: bodyMatch?.[1]?.trim() || content
    };
  };

  const handleEmailImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Check if it's a ZIP file
      if (file.name.endsWith('.zip')) {
        const zip = new JSZip();
        const zipContent = await zip.loadAsync(file);
        const emails = [];

        // Extract all email files from ZIP
        for (const [filename, fileData] of Object.entries(zipContent.files)) {
          if (!fileData.dir && (filename.endsWith('.txt') || filename.endsWith('.eml') || filename.endsWith('.msg'))) {
            const content = await fileData.async('text');
            const parsed = parseEmailContent(content);
            emails.push({
              id: filename,
              name: filename,
              ...parsed
            });
          }
        }

        if (emails.length === 0) {
          toast.error('Keine Email-Dateien in der ZIP gefunden');
          return;
        }

        setImportedEmails(emails);
        setSelectedImportedEmail(emails[0].id);
        
        // Load first email
        setTestInput({
          ...testInput,
          subject: emails[0].subject,
          from_name: emails[0].from_name || testInput.from_name,
          from_email: emails[0].from_email || testInput.from_email,
          body: emails[0].body
        });

        toast.success(`${emails.length} Email(s) aus ZIP importiert`);
      } else {
        // Single file import
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const content = event.target.result;
            const parsed = parseEmailContent(content);

            setTestInput({
              ...testInput,
              subject: parsed.subject,
              from_name: parsed.from_name || testInput.from_name,
              from_email: parsed.from_email || testInput.from_email,
              body: parsed.body
            });

            setImportedEmails([]);
            toast.success('Email importiert');
          } catch (error) {
            toast.error('Fehler beim Importieren der Email');
            console.error(error);
          }
        };
        reader.readAsText(file);
      }
    } catch (error) {
      toast.error('Fehler beim Importieren');
      console.error(error);
    }
  };

  // Load selected imported email
  useEffect(() => {
    if (selectedImportedEmail && importedEmails.length > 0) {
      const email = importedEmails.find(e => e.id === selectedImportedEmail);
      if (email) {
        setTestInput({
          ...testInput,
          subject: email.subject,
          from_name: email.from_name || testInput.from_name,
          from_email: email.from_email || testInput.from_email,
          body: email.body
        });
      }
    }
  }, [selectedImportedEmail]);

  const runBatchTest = async () => {
    if (importedEmails.length === 0) {
      toast.error('Bitte lade zuerst eine ZIP-Datei mit Emails hoch');
      return;
    }

    setBatchTesting(true);
    setBatchProgress(0);
    setBatchResults(null);

    try {
      toast.success('Batch-Test läuft im Hintergrund - du kannst die Seite wechseln');
      
      const response = await base44.functions.invoke('runBatchTest', {
        emails: importedEmails,
        selectedSopFilter: selectedSopFilter
      });

      setBatchResults(response.data);
      toast.success(`Batch-Test abgeschlossen: ${response.data.total} Emails getestet`);
    } catch (error) {
      console.error('Batch test error:', error);
      toast.error('Fehler beim Batch-Test');
    } finally {
      setBatchTesting(false);
      setBatchProgress(100);
    }
  };

  const runTest = async () => {
    if (!testInput.subject || !testInput.body) {
      toast.error(t.testPreview.fillSubjectContent);
      return;
    }

    setTesting(true);
    setTestResult(null);
    setBatchResults(null);

    try {
      // Filter SOPs based on selection (include Draft and Testing for test mode)
      const availableSOPs = selectedSopFilter === 'all'
        ? sops.filter(s => ['Draft', 'Testing', 'Approved'].includes(s.status))
        : sops.filter(s => s.id === selectedSopFilter);

      const prompt = `
Du bist ein Support-Entscheidungs-Agent im TEST-MODUS. Analysiere diese simulierte Kunden-E-Mail und triff eine Entscheidung.

E-MAIL:
Von: ${testInput.from_email} (${testInput.from_name})
Betreff: ${testInput.subject}
Inhalt: ${testInput.body}
${testInput.order_id ? `Bestellnummer: ${testInput.order_id}` : ''}

VERFÜGBARE SOPs (für Test auch Draft/Testing erlaubt):
${availableSOPs.map(sop => `
ID: ${sop.id}
Titel: ${sop.title}
Beschreibung: ${sop.description}
Coverage: ${JSON.stringify(sop.coverage_criteria)}
Erlaubte Aktionen: ${sop.allowed_actions?.join(', ')}
Constraints: ${JSON.stringify(sop.constraints)}
Auto-Send erlaubt: ${sop.auto_send_allowed}
Auto-Send Schwelle: ${sop.auto_send_confidence_threshold}
Status: ${sop.status}
Version: ${sop.version}
`).join('\n---\n')}

GLOBALE SETTINGS:
Max Refund %: ${settings.global_max_refund_percent || 100}
Max Refund Betrag: ${settings.global_max_refund_amount || 500}€
Min Konfidenz für Auto-Send: ${settings.global_auto_send_min_confidence || 0.85}

MODE: Test

Antworte AUSSCHLIESSLICH mit einem validen JSON-Objekt:
{
  "sop_selection": { "sop_id": "string oder null", "sop_version": number oder null, "reason": "string" },
  "classification": { "labels": ["array"], "summary": "string" },
  "extracted_fields": { "order_id": "falls vorhanden", "reason": "string", "product_info": "falls genannt" },
  "action": { "type": "InfoOnly|Replacement|PartialRefund|FullRefund|RequestMoreInfo|EscalateHuman|NoAction", "payload": {}, "compliance_notes": "string" },
  "confidence": 0.0-1.0,
  "send_decision": "Draft|AutoSendAllowed|AutoSendBlocked|NeedsSOP|NeedsHuman",
  "draft_email": { "subject": "string", "body_text": "string", "body_html": "string" },
  "safety_checks": { "used_only_sop_rules": true/false, "action_allowed_by_sop": true/false, "within_sop_constraints": true/false, "within_global_constraints": true/false, "has_required_fields": true/false, "auto_send_allowed": true/false }
}
`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        file_urls: uploadedImages.length > 0 ? uploadedImages : undefined,
        response_json_schema: {
          type: "object",
          properties: {
            sop_selection: { type: "object" },
            classification: { type: "object" },
            extracted_fields: { type: "object" },
            action: { type: "object" },
            confidence: { type: "number" },
            send_decision: { type: "string" },
            draft_email: { type: "object" },
            safety_checks: { type: "object" }
          }
        }
      });

      // Find selected SOP details
      const selectedSOP = response.sop_selection?.sop_id
        ? sops.find(s => s.id === response.sop_selection.sop_id)
        : null;

      setTestResult({
        ...response,
        sop_details: selectedSOP
      });

      // Log the test
      await base44.entities.AIDecisionLog.create({
        mode: 'Test',
        input_snapshot: {
          subject: testInput.subject,
          body: testInput.body,
          from_email: testInput.from_email,
          order_context: testInput.order_id ? { order_id: testInput.order_id } : null
        },
        sop_selected_id: response.sop_selection?.sop_id || null,
        sop_selected_version: response.sop_selection?.sop_version || null,
        sop_selection_reason: response.sop_selection?.reason || '',
        classification_labels: response.classification?.labels || [],
        classification_summary: response.classification?.summary || '',
        extracted_fields: response.extracted_fields || {},
        action_selected: response.action?.type || 'NoAction',
        action_payload: response.action?.payload || {},
        compliance_notes: response.action?.compliance_notes || '',
        confidence: response.confidence || 0,
        send_decision: response.send_decision || 'Draft',
        response_subject: response.draft_email?.subject || '',
        response_body_text: response.draft_email?.body_text || '',
        response_body_html: response.draft_email?.body_html || '',
        safety_checks: response.safety_checks || {},
        execution_status: 'NotExecuted'
      });

      toast.success(t.testPreview.testCompleted);
    } catch (error) {
      console.error('Test error:', error);
      toast.error(t.testPreview.errorTest);
    } finally {
      setTesting(false);
    }
  };

  const confidenceColor = (confidence) => {
    if (confidence >= 0.85) return 'text-green-600';
    if (confidence >= 0.7) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Test Input (always visible) + Detailed Results (when batch results exist) */}
        <div className="space-y-6">
        {/* Test Input - ALWAYS VISIBLE */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube2 className="w-5 h-5" />
              {t.testPreview.loading}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Example Selector */}
             <div>
               <Label>{t.testPreview.exampleEmail}</Label>
               <Select value={selectedExample} onValueChange={setSelectedExample}>
                 <SelectTrigger>
                   <SelectValue placeholder={t.testPreview.selectExample} />
                 </SelectTrigger>
                <SelectContent>
                  {exampleEmails.map(ex => (
                    <SelectItem key={ex.id} value={ex.id}>{ex.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* SOP Filter */}
             <div>
               <Label>{t.testPreview.sopFilter}</Label>
               <Select value={selectedSopFilter} onValueChange={setSelectedSopFilter}>
                 <SelectTrigger>
                   <SelectValue placeholder={t.testPreview.selectedSOP} />
                 </SelectTrigger>
                 <SelectContent>
                   <SelectItem value="all">{t.testPreview.selectedSOP} (Draft/Testing/Approved)</SelectItem>
                  {sops.map(sop => (
                    <SelectItem key={sop.id} value={sop.id}>
                      {sop.title} ({sop.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Email Fields */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t.testPreview.senderEmail}</Label>
                <Input
                  value={testInput.from_email}
                  onChange={(e) => setTestInput({ ...testInput, from_email: e.target.value })}
                />
              </div>
              <div>
                <Label>{t.testPreview.senderName}</Label>
                <Input
                  value={testInput.from_name}
                  onChange={(e) => setTestInput({ ...testInput, from_name: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>{t.testPreview.orderNumber}</Label>
              <div className="relative">
                <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={testInput.order_id}
                  onChange={(e) => setTestInput({ ...testInput, order_id: e.target.value })}
                  placeholder={t.testPreview.orderNumberPlaceholder}
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label>{t.testPreview.subject}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={testInput.subject}
                  onChange={(e) => setTestInput({ ...testInput, subject: e.target.value })}
                  placeholder={t.testPreview.subjectPlaceholder}
                  className="pl-9"
                />
              </div>
            </div>

            <div>
              <Label>{t.testPreview.emailContent}</Label>
              <Textarea
                value={testInput.body}
                onChange={(e) => setTestInput({ ...testInput, body: e.target.value })}
                placeholder={t.testPreview.contentPlaceholder}
                rows={8}
              />
            </div>

            {/* Image Upload */}
            <div>
              <Label>Bilder anhängen (optional)</Label>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => document.getElementById('image-upload').click()}
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Lädt hoch...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Bilder hochladen
                    </>
                  )}
                </Button>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                />
                
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {uploadedImages.map((url, idx) => (
                      <div key={idx} className="relative group">
                        <img
                          src={url}
                          alt={`Upload ${idx + 1}`}
                          className="w-full h-20 object-cover rounded-lg border"
                        />
                        <button
                          onClick={() => removeImage(url)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Button
                onClick={runTest}
                disabled={testing || batchTesting}
                className="w-full bg-slate-900 hover:bg-slate-800"
              >
                {testing ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    {t.testPreview.generating}
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Einzeltest
                  </>
                )}
              </Button>

              {importedEmails.length > 1 && (
                <Button
                  onClick={runBatchTest}
                  disabled={testing || batchTesting}
                  variant="outline"
                  className="w-full"
                >
                  {batchTesting ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Teste {Math.round(batchProgress)}%
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Batch-Test ({importedEmails.length} Emails)
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Detailed Batch Results - shown below input when available */}
        {batchResults && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-500" />
                  Detaillierte Email-Ergebnisse ({batchResults.results.filter(r => {
                    if (resultSort === 'good') return r.confidence >= 0.85 && r.sop;
                    if (resultSort === 'bad') return r.confidence < 0.85 || !r.sop;
                    return true;
                  }).length})
                </CardTitle>
                <Select value={resultSort} onValueChange={setResultSort}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle anzeigen</SelectItem>
                    <SelectItem value="good">✅ Nur gute (≥85%)</SelectItem>
                    <SelectItem value="bad">⚠️ Nur schlechte (&lt;85%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[800px] pr-4">
                <div className="space-y-4">
                  {batchResults.results
                    .filter(result => {
                      if (resultSort === 'good') return result.confidence >= 0.85 && result.sop;
                      if (resultSort === 'bad') return result.confidence < 0.85 || !result.sop;
                      return true;
                    })
                    .map((result, idx) => (
                    <div key={idx} className="border-2 border-slate-200 rounded-lg p-4 hover:border-violet-300 transition-colors">
                      {/* Email Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-slate-900">#{idx + 1}</span>
                            <span className="text-sm text-slate-600">{result.email}</span>
                          </div>
                          <div className="text-sm font-medium text-slate-700">{result.subject}</div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className={cn(
                            "text-lg font-bold",
                            confidenceColor(result.confidence)
                          )}>
                            {Math.round(result.confidence * 100)}%
                          </div>
                          <Badge variant="outline" className="text-xs">{result.send_decision}</Badge>
                        </div>
                      </div>

                      {/* Original Email */}
                      <div className="mb-3 p-3 bg-slate-50 rounded border border-slate-200">
                        <div className="text-xs font-semibold text-slate-700 mb-2">📨 Kunden-Anfrage:</div>
                        <div className="text-xs text-slate-600 max-h-[100px] overflow-y-auto">
                          {result.body}
                        </div>
                      </div>

                      {/* SOP & Action */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div className="bg-slate-50 p-2 rounded">
                          <div className="text-xs text-slate-500 mb-1">SOP</div>
                          {result.sop ? (
                            <div>
                              <div className="text-sm font-medium">{result.sop.title}</div>
                              {result.sopReason && (
                                <div className="text-xs text-slate-600 mt-1">{result.sopReason}</div>
                              )}
                            </div>
                          ) : (
                            <div className="text-sm text-amber-600 flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              Keine SOP gefunden
                            </div>
                          )}
                        </div>
                        <div className="bg-slate-50 p-2 rounded">
                          <div className="text-xs text-slate-500 mb-1">Aktion</div>
                          <Badge className="text-xs">{result.action}</Badge>
                          {result.complianceNotes && (
                            <div className="text-xs text-slate-600 mt-1">{result.complianceNotes}</div>
                          )}
                        </div>
                      </div>

                      {/* Classification */}
                      {result.classification?.summary && (
                        <div className="mb-3 p-2 bg-blue-50 rounded text-xs text-blue-900">
                          <strong>Klassifizierung:</strong> {result.classification.summary}
                          {result.classification.labels?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {result.classification.labels.map((label, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">{label}</Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* KI Draft Response */}
                      {result.draftEmail?.body_text && (
                       <div className="mt-3">
                         <div className="text-xs font-semibold text-slate-700 mb-2 flex items-center gap-1">
                           <Sparkles className="w-3 h-3" />
                           KI-Antwort:
                         </div>
                         {result.draftEmail.subject && (
                           <div className="mb-2 p-2 bg-slate-50 rounded border border-slate-200">
                             <span className="text-xs text-slate-600 font-medium">Betreff:</span>
                             <p className="text-xs text-slate-900 mt-1">{result.draftEmail.subject}</p>
                           </div>
                         )}
                         <div className="bg-white border-2 border-slate-200 rounded p-3 max-h-[300px] overflow-y-auto">
                            <pre className="text-xs whitespace-pre-wrap font-sans text-slate-700">
{result.draftEmail.body_text}
                            </pre>
                          </div>
                        </div>
                      )}

                      {/* Safety Checks */}
                      {result.safetyChecks && (
                        <div className="mt-3 p-2 bg-slate-50 rounded">
                          <div className="text-xs font-semibold text-slate-700 mb-2">Safety Checks:</div>
                          <div className="grid grid-cols-2 gap-2">
                            {Object.entries(result.safetyChecks).map(([key, value]) => (
                              <div key={key} className="flex items-center gap-1 text-xs">
                                {value ? (
                                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                                ) : (
                                  <AlertCircle className="w-3 h-3 text-red-500" />
                                )}
                                <span className="text-slate-600 truncate">{key.replace(/_/g, ' ')}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right: Email Importer + Results + Logs */}
      <div className="space-y-6">
        {/* Email Import Widget - ALWAYS VISIBLE AT TOP */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Upload className="w-4 h-4 text-violet-600" />
              Email importieren
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-slate-500 mb-3">
              Lade eine .txt, .eml, .msg Datei oder ein ZIP-Archiv mit mehreren Emails hoch
            </p>
            <Button
              type="button"
              variant="outline"
              className="w-full mb-3"
              onClick={() => document.getElementById('email-import').click()}
            >
              <Upload className="w-4 h-4 mr-2" />
              Email-Datei hochladen
            </Button>
            <input
              id="email-import"
              type="file"
              accept=".txt,.eml,.msg,.zip"
              className="hidden"
              onChange={handleEmailImport}
            />

            {importedEmails.length > 0 && (
              <div>
                <Label className="text-xs mb-2 block">Importierte Emails ({importedEmails.length})</Label>
                <Select value={selectedImportedEmail} onValueChange={setSelectedImportedEmail}>
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {importedEmails.map(email => (
                      <SelectItem key={email.id} value={email.id}>
                        {email.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {!testResult && !testing && !batchResults && !batchTesting && (
          <Card className="h-[600px] flex items-center justify-center">
            <div className="text-center p-8">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">{t.testPreview.readyToTest}</h3>
                <p className="text-slate-500 max-w-sm">
                  {t.testPreview.readyToTestDesc}
                </p>
            </div>
          </Card>
        )}

        {testing && (
          <Card className="h-[600px] flex items-center justify-center">
            <div className="text-center p-8">
              <RefreshCw className="w-16 h-16 text-slate-500 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">{t.testPreview.analyzing}</h3>
                <p className="text-slate-500">{t.testPreview.analyzingDesc}</p>
            </div>
          </Card>
        )}

        {batchTesting && (
          <Card className="h-[600px] flex items-center justify-center">
            <div className="text-center p-8 w-full max-w-md">
              <RefreshCw className="w-16 h-16 text-slate-500 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Batch-Test läuft...</h3>
              <p className="text-slate-500 mb-4">Teste {importedEmails.length} Emails</p>
              <Progress value={batchProgress} className="h-2" />
              <p className="text-sm text-slate-500 mt-2">{Math.round(batchProgress)}%</p>
            </div>
          </Card>
        )}

        {batchResults && !batchTesting && (
          <div className="space-y-4">
            {/* Batch Summary */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Batch-Test Auswertung
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-slate-50 rounded-lg border-2 border-slate-200">
                    <div className="text-3xl font-bold text-slate-900">{batchResults.total}</div>
                    <div className="text-sm text-slate-500 mt-1">Emails getestet</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg border-2 border-green-200">
                    <div className="text-3xl font-bold text-green-600">{Math.round(batchResults.coverage)}%</div>
                    <div className="text-sm text-slate-500 mt-1">SOP Abdeckung</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                    <div className="text-3xl font-bold text-blue-600">{Math.round(batchResults.avgConfidence * 100)}%</div>
                    <div className="text-sm text-slate-500 mt-1">Ø Konfidenz</div>
                  </div>
                </div>

                {/* Empfehlungen */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <h4 className="font-semibold text-slate-900 mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Handlungsempfehlungen
                  </h4>
                  <div className="space-y-2 text-sm text-slate-700">
                    {batchResults.coverage < 80 && (
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <p><strong>SOP-Abdeckung erhöhen:</strong> {batchResults.missingSOPs.length} Emails haben keine passende SOP. Erstelle neue SOPs für diese Anfrage-Typen.</p>
                      </div>
                    )}
                    {batchResults.avgConfidence < 0.85 && (
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <p><strong>Konfidenz steigern:</strong> Ø Konfidenz liegt bei {Math.round(batchResults.avgConfidence * 100)}%. Präzisiere bestehende SOPs mit klareren Coverage-Kriterien und detaillierteren Constraints.</p>
                      </div>
                    )}
                    {batchResults.coverage >= 80 && batchResults.avgConfidence >= 0.85 && (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-green-600" />
                        <p className="text-green-700"><strong>Sehr gut!</strong> Hohe Abdeckung und Konfidenz. System ist produktionsbereit.</p>
                      </div>
                    )}
                  </div>
                  </div>

                  {/* Missing SOPs Display */}
                  {batchResults.missingSOPs && batchResults.missingSOPs.length > 0 && (
                  <div className="mt-4">
                    <MissingSOPsDisplay missingSOPs={batchResults.missingSOPs} />
                  </div>
                  )}
                  </CardContent>
                  </Card>

            {/* SOP Usage */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-500" />
                  SOP Nutzung & Verteilung
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(batchResults.sopUsage).length > 0 ? (
                    Object.entries(batchResults.sopUsage).map(([sopId, count]) => {
                      const sop = sops.find(s => s.id === sopId);
                      const percentage = (count / batchResults.total) * 100;
                      return (
                        <div key={sopId} className="p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">{sop?.title || sopId}</span>
                            <Badge>{count}x ({Math.round(percentage)}%)</Badge>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2">
                            <div 
                              className="bg-slate-900 h-2 rounded-full transition-all" 
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center text-slate-500 py-4">
                      Keine SOPs wurden verwendet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Missing SOPs */}
            {batchResults.missingSOPs.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Fehlende SOPs ({batchResults.missingSOPs.length}) - Neue SOPs empfohlen
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {batchResults.missingSOPs.map((item, idx) => (
                      <div key={idx} className="p-4 bg-amber-50 border-l-4 border-amber-400 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div className="font-medium text-sm text-amber-900">{item.email}</div>
                          <Badge variant="outline" className="text-xs">Keine SOP</Badge>
                        </div>
                        <div className="text-xs text-amber-700 font-medium mb-1">📧 {item.subject}</div>
                        
                        {/* Email Body */}
                        <div className="text-xs text-slate-700 bg-white border border-amber-200 p-3 rounded mt-2 max-h-[120px] overflow-y-auto">
                          <strong className="text-amber-900">Email-Inhalt:</strong>
                          <div className="mt-1 whitespace-pre-wrap">{item.body}</div>
                        </div>
                        
                        <div className="text-xs text-slate-700 bg-white/50 p-2 rounded mt-2">
                          <strong>Klassifizierung:</strong> {item.classification}
                        </div>
                        <div className="mt-3 text-xs text-amber-800 bg-amber-100 p-2 rounded">
                          💡 <strong>Empfehlung:</strong> Erstelle eine neue SOP für "{item.classification}" Anfragen
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            </div>
        )}

        {testResult && !testing && (
          <div className="space-y-4">
            {/* SOP Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-500" />
                  {t.testPreview.sopMapping}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {testResult.sop_details ? (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">{testResult.sop_details.title}</span>
                      <Badge variant="outline">v{testResult.sop_selection?.sop_version}</Badge>
                      <Badge className={cn(
                        testResult.sop_details.status === 'Approved' && 'bg-green-100 text-green-700',
                        testResult.sop_details.status === 'Testing' && 'bg-amber-100 text-amber-700',
                        testResult.sop_details.status === 'Draft' && 'bg-slate-100 text-slate-700'
                      )}>
                        {testResult.sop_details.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600">{testResult.sop_selection?.reason}</p>
                  </div>
                ) : (
                  <div className="text-amber-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{t.testPreview.noSOPFound}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Confidence & Action */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Zap className="w-4 h-4 text-slate-500" />
                  {t.testPreview.decision}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Konfidenz</span>
                    <span className={cn("font-bold text-lg", confidenceColor(testResult.confidence))}>
                      {Math.round(testResult.confidence * 100)}%
                    </span>
                  </div>
                  <Progress value={testResult.confidence * 100} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-slate-500 block mb-1">Aktion</span>
                    <Badge className="text-sm">{testResult.action?.type}</Badge>
                  </div>
                  <div>
                    <span className="text-sm text-slate-500 block mb-1">Send-Entscheidung</span>
                    <Badge variant="outline">{testResult.send_decision}</Badge>
                  </div>
                </div>

                {testResult.action?.compliance_notes && (
                  <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
                    {testResult.action.compliance_notes}
                  </p>
                )}

                {testResult.classification?.labels?.length > 0 && (
                  <div>
                    <span className="text-sm text-slate-500 block mb-2">{t.testPreview.classifications}</span>
                    <div className="flex flex-wrap gap-1">
                      {testResult.classification.labels.map((label, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">{label}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Safety Checks */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="w-4 h-4 text-slate-500" />
                    {t.testPreview.safetyChecks}
                  </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {testResult.safety_checks && Object.entries(testResult.safety_checks).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between py-1 px-2 bg-slate-50 rounded">
                      <span className="text-xs text-slate-600">{key.replace(/_/g, ' ')}</span>
                      {value ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Draft Response */}
            {testResult.draft_email?.body_text && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-500" />
                    {t.testPreview.draftResponse}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {testResult.draft_email.subject && (
                    <div className="mb-3 p-2 bg-slate-50 rounded">
                      <span className="text-xs text-slate-500">{t.testPreview.subject}:</span>
                      <p className="font-medium">{testResult.draft_email.subject}</p>
                    </div>
                  )}
                  <ScrollArea className="h-[200px]">
                    <div className="whitespace-pre-wrap text-sm">
                      {testResult.draft_email.body_text}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Test Logs - ALWAYS VISIBLE - Full Width at Bottom */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-500" />
            Test-Verlauf
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TestLogHistory />
        </CardContent>
      </Card>
    </div>
  );
}