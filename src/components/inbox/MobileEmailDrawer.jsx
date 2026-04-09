import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import EmailDetail from './EmailDetail';
import AIDecisionPanel from './AIDecisionPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Mail, Brain } from 'lucide-react';

export default function MobileEmailDrawer({ email, open, onClose, aiDecision }) {
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[90vh] p-0">
        <div className="h-full flex flex-col">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="text-base line-clamp-1">{email?.subject || 'Email'}</SheetTitle>
          </SheetHeader>
          
          <Tabs defaultValue="email" className="flex-1 flex flex-col">
            <TabsList className="w-full rounded-none border-b">
              <TabsTrigger value="email" className="flex-1">
                <Mail className="w-4 h-4 mr-2" />
                Email
              </TabsTrigger>
              <TabsTrigger value="ai" className="flex-1">
                <Brain className="w-4 h-4 mr-2" />
                KI
              </TabsTrigger>
            </TabsList>
            
            <div className="flex-1 overflow-hidden">
              <TabsContent value="email" className="h-full m-0 p-4">
                <EmailDetail email={email} />
              </TabsContent>
              
              <TabsContent value="ai" className="h-full m-0 p-4">
                <AIDecisionPanel emailId={email?.id} decision={aiDecision} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </SheetContent>
    </Sheet>
  );
}