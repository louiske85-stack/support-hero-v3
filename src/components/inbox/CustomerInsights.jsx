import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  Clock,
  ShoppingBag,
  Star,
  RefreshCw,
  Package,
  Truck,
  Calendar,
  Target,
  Zap,
  Activity
} from 'lucide-react';
import { useLanguage } from '@/components/i18n/LanguageProvider';

export default function CustomerInsights({ email }) {
  const { t } = useLanguage();
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeEmail = async () => {
    if (!email) return;
    
    setLoading(true);
    try {
      const { data } = await base44.functions.invoke('analyzeCustomerIntent', {
        email_id: email.id,
        email_content: email.body_plain,
        from_email: email.from_email,
        order_id: email.order_id
      });
      
      if (data.success) {
        setInsights(data);
      }
    } catch (error) {
      console.error('Error analyzing email:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (email) {
      analyzeEmail();
    }
  }, [email?.id]);

  if (!email) return null;

  const getUrgencyColor = (level) => {
    const colors = {
      niedrig: 'bg-green-100 text-green-800',
      mittel: 'bg-yellow-100 text-yellow-800',
      hoch: 'bg-orange-100 text-orange-800',
      kritisch: 'bg-red-100 text-red-800'
    };
    return colors[level] || 'bg-gray-100 text-gray-800';
  };

  const getSentimentColor = (sentiment) => {
    const colors = {
      positiv: 'text-green-600',
      neutral: 'text-gray-600',
      negativ: 'text-red-600'
    };
    return colors[sentiment] || 'text-gray-600';
  };

  return (
    <div className="space-y-4">
      {/* Header with Refresh */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold">KI-Insights</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={analyzeEmail}
          disabled={loading}
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {loading && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          </CardContent>
        </Card>
      )}

      {insights && !loading && (
        <>
          {/* Intent Analysis */}
          {insights.analysis?.intent && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-600" />
                  Absichtserkennung
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">
                        {insights.analysis.intent.category}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(insights.analysis.intent.confidence * 100)}% Konfidenz
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">
                      {insights.analysis.intent.description}
                    </p>
                  </div>
                  {insights.analysis.intent.subcategory && (
                    <Badge variant="secondary" className="text-xs">
                      {insights.analysis.intent.subcategory}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Urgency & Sentiment */}
          <div className="grid grid-cols-2 gap-4">
            {insights.analysis?.urgency && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-orange-600" />
                    <span className="text-xs font-medium">Dringlichkeit</span>
                  </div>
                  <Badge className={getUrgencyColor(insights.analysis.urgency.level)}>
                    {insights.analysis.urgency.level}
                  </Badge>
                  <p className="text-xs text-slate-600 mt-2">
                    {insights.analysis.urgency.reason}
                  </p>
                </CardContent>
              </Card>
            )}

            {insights.analysis?.customer_sentiment && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-4 h-4 text-purple-600" />
                    <span className="text-xs font-medium">Stimmung</span>
                  </div>
                  <div className={`text-sm font-medium ${getSentimentColor(insights.analysis.customer_sentiment.sentiment)}`}>
                    {insights.analysis.customer_sentiment.sentiment}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    {insights.analysis.customer_sentiment.emotion}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Current Order Info */}
          {insights.current_order && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Package className="w-4 h-4 text-green-600" />
                  Aktuelle Bestellung
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-slate-500">Bestellung:</span>
                      <span className="ml-2 font-medium">#{insights.current_order.order_number}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Status:</span>
                      <Badge variant="outline" className="ml-2 text-xs">
                        {insights.current_order.status}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm bg-blue-50 p-2 rounded">
                    <Truck className="w-4 h-4 text-blue-600" />
                    <div>
                      <div className="font-medium">{insights.current_order.shipping_status}</div>
                      <div className="text-xs text-slate-600">
                        Tracking: {insights.current_order.tracking_number}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    Lieferung: {new Date(insights.current_order.estimated_delivery).toLocaleDateString('de-DE')}
                  </div>

                  <Separator />

                  <div className="space-y-1">
                    {insights.current_order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="font-medium">{item.price.toFixed(2)} €</span>
                      </div>
                    ))}
                    <div className="flex justify-between text-sm font-bold pt-1 border-t">
                      <span>Gesamt:</span>
                      <span>{insights.current_order.total.toFixed(2)} €</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Customer Metrics */}
          {insights.customer_metrics && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Kundenmetriken
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 bg-slate-50 rounded">
                    <div className="text-2xl font-bold text-indigo-600">
                      {insights.customer_metrics.total_interactions}
                    </div>
                    <div className="text-xs text-slate-600">Interaktionen</div>
                  </div>
                  <div className="text-center p-2 bg-slate-50 rounded">
                    <div className="text-2xl font-bold text-green-600">
                      {insights.customer_metrics.total_orders}
                    </div>
                    <div className="text-xs text-slate-600">Bestellungen</div>
                  </div>
                  <div className="col-span-2 flex items-center justify-between p-2 bg-slate-50 rounded">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-500" />
                      <span className="text-xs">Ø Reaktionszeit</span>
                    </div>
                    <span className="text-sm font-medium">{insights.customer_metrics.avg_response_time}</span>
                  </div>
                  {insights.customer_metrics.is_vip && (
                    <div className="col-span-2 flex items-center justify-center gap-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                      <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
                      <span className="text-xs font-medium text-yellow-800">VIP Kunde</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Predicted Issues */}
          {insights.analysis?.predicted_issues && insights.analysis.predicted_issues.length > 0 && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="w-4 h-4 text-orange-600" />
                  Vorhergesagte Probleme
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-48">
                  <div className="space-y-3">
                    {insights.analysis.predicted_issues.map((issue, idx) => (
                      <div key={idx} className="bg-white p-3 rounded border border-orange-200">
                        <div className="flex items-start justify-between mb-1">
                          <span className="text-sm font-medium">{issue.issue}</span>
                          <Badge variant="outline" className="text-xs">
                            {Math.round(issue.probability * 100)}%
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 mb-2">
                          <strong>Präventivmaßnahme:</strong> {issue.preventive_action}
                        </p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}

          {/* Recommended Actions */}
          {insights.analysis?.recommended_actions && insights.analysis.recommended_actions.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-green-600" />
                  Empfohlene Aktionen
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {insights.analysis.recommended_actions.map((action, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-green-600 mt-0.5">•</span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Past Interactions */}
          {insights.past_interactions && insights.past_interactions.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-600" />
                  Frühere Interaktionen
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="max-h-40">
                  <div className="space-y-2">
                    {insights.past_interactions.map((interaction, idx) => (
                      <div key={idx} className="text-xs p-2 bg-slate-50 rounded">
                        <div className="font-medium truncate">{interaction.subject}</div>
                        <div className="flex items-center justify-between text-slate-500 mt-1">
                          <span>{new Date(interaction.date).toLocaleDateString('de-DE')}</span>
                          <Badge variant="outline" className="text-xs">
                            {interaction.state}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}