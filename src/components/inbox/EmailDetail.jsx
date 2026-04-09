import React, { useState } from 'react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import CustomerInsights from './CustomerInsights';
import AttachmentUploader from './AttachmentUploader';
import {
  Mail,
  User,
  Calendar,
  Package,
  Paperclip,
  ShoppingBag,
  Truck,
  CreditCard,
  Brain
} from 'lucide-react';

export default function EmailDetail({ email }) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('email');
  
  if (!email) {
    return (
      <Card className="h-full flex items-center justify-center">
        <div className="text-center p-8">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-1">{t.inbox.emailDetail.noSelection}</h3>
          <p className="text-slate-500">{t.inbox.emailDetail.noSelectionDesc}</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full" role="article" aria-label="Email details">
      <CardHeader className="pb-3">
        <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base lg:text-lg break-words">{email.subject}</CardTitle>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1">
                <User className="w-4 h-4" aria-hidden="true" />
                <span className="truncate">{email.from_name || email.from_email}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span className="text-xs lg:text-sm">
                  {email.received_at && format(new Date(email.received_at), "dd.MM.yyyy HH:mm", { locale: de })}
                </span>
              </div>
            </div>
          </div>
          <Badge variant="outline" className="text-xs flex-shrink-0">
            {email.source}
          </Badge>
        </div>
        
        {(email.order_id || email.customer_id) && (
          <div className="flex gap-2 mt-3">
            {email.order_id && (
              <Badge variant="secondary" className="gap-1">
                <Package className="w-3 h-3" />
                {t.inbox.emailDetail.order} #{email.order_id}
              </Badge>
            )}
            {email.customer_id && (
              <Badge variant="secondary" className="gap-1">
                <User className="w-3 h-3" />
                {t.inbox.emailDetail.customer} #{email.customer_id}
              </Badge>
            )}
          </div>
        )}
      </CardHeader>
      
      <Separator />
      
      <CardContent className="pt-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="email">
              <Mail className="w-4 h-4 mr-2" />
              E-Mail
            </TabsTrigger>
            <TabsTrigger value="insights">
              <Brain className="w-4 h-4 mr-2" />
              KI-Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="mt-0">
            <ScrollArea className="h-[300px] lg:h-[400px]">
              {email.body_html ? (
                <div
                  className="prose prose-sm max-w-none dark:prose-invert"
                  dangerouslySetInnerHTML={{ __html: email.body_html }}
                />
              ) : (
                <div className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                  {email.body_plain}
                </div>
              )}
            </ScrollArea>

            {/* Attachments */}
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 mb-3">
                <Paperclip className="w-4 h-4 text-slate-600" />
                <h3 className="font-semibold text-slate-900 text-sm">{t.inbox.emailDetail.attachments}</h3>
              </div>
              <AttachmentUploader 
                emailId={email.id}
                workspaceId={email.workspace_id}
                existingAttachments={email.attachments || []}
              />
            </div>

            {/* Shopify Order Context */}
            {email.order_context && (
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 mb-3">
                  <ShoppingBag className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium text-slate-700">{t.inbox.emailDetail.shopifyContext}</span>
                </div>
                <div className="bg-green-50 rounded-lg p-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {email.order_context.order_number && (
                      <div>
                        <span className="text-slate-500">{t.inbox.emailDetail.orderNumber}:</span>
                        <span className="ml-2 font-medium">#{email.order_context.order_number}</span>
                      </div>
                    )}
                    {email.order_context.order_status && (
                      <div>
                        <span className="text-slate-500">{t.inbox.emailDetail.status}:</span>
                        <Badge variant="outline" className="ml-2 text-xs">{email.order_context.order_status}</Badge>
                      </div>
                    )}
                    {email.order_context.fulfillment_status && (
                      <div className="flex items-center gap-1">
                        <Truck className="w-3 h-3 text-slate-400" />
                        <span className="text-slate-500">{t.inbox.emailDetail.shipping}:</span>
                        <span className="ml-1 font-medium">{email.order_context.fulfillment_status}</span>
                      </div>
                    )}
                    {email.order_context.financial_status && (
                      <div className="flex items-center gap-1">
                        <CreditCard className="w-3 h-3 text-slate-400" />
                        <span className="text-slate-500">{t.inbox.emailDetail.payment}:</span>
                        <span className="ml-1 font-medium">{email.order_context.financial_status}</span>
                      </div>
                    )}
                    {email.order_context.total_price && (
                      <div>
                        <span className="text-slate-500">{t.inbox.emailDetail.amount}:</span>
                        <span className="ml-2 font-medium">
                          {email.order_context.total_price} {email.order_context.currency || '€'}
                        </span>
                      </div>
                    )}
                  </div>
                  {email.order_context.tracking_info && (
                    <div className="pt-2 border-t border-green-200">
                      <span className="text-xs text-slate-500">{t.inbox.emailDetail.tracking}:</span>
                      <span className="ml-2 text-xs font-mono">{email.order_context.tracking_info.number || 'N/A'}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Gmail metadata */}
            {(email.gmail_message_id || email.thread_id) && (
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-red-500" />
                  <span className="text-sm font-medium text-slate-700">{t.inbox.emailDetail.gmailMetadata}</span>
                </div>
                <div className="text-xs text-slate-500 space-y-1">
                  {email.thread_id && <div>Thread: <span className="font-mono">{email.thread_id}</span></div>}
                  {email.gmail_message_id && <div>Message: <span className="font-mono">{email.gmail_message_id}</span></div>}
                  {email.label_ids?.length > 0 && (
                    <div className="flex gap-1 flex-wrap">
                      Labels: {email.label_ids.map((l, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{l}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="insights" className="mt-0">
            <ScrollArea className="h-[500px] pr-4">
              <CustomerInsights email={email} />
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}