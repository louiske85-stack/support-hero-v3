import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";

import InboxSidebar from './InboxSidebar';
import TicketList from './TicketList';
import TicketDetail from './TicketDetail';
import CustomerPanel from './CustomerPanel';

export default function InboxApp() {
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [activeFilter, setActiveFilter] = useState('alle');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [activeTag, setActiveTag] = useState(null);
  const queryClient = useQueryClient();
  
  // Load user and workspace
  useEffect(() => {
    const loadUserAndWorkspace = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        
        // First try to find workspace by owner_email
        let workspaces = await base44.entities.Workspace.filter(
          { owner_email: userData.email },
          '-created_date',
          1
        );
        
        // If no workspace found, get any workspace (for testing)
        if (!workspaces?.length) {
          workspaces = await base44.entities.Workspace.list('-created_date', 1);
        }
        
        if (workspaces?.length > 0) {
          setWorkspace(workspaces[0]);
        }
      } catch (e) {
        console.error('Error loading user:', e);
      }
    };
    loadUserAndWorkspace();
  }, []);
  
  // Build filter query
  const buildQuery = () => {
    // For "alle" filter, just filter by workspace
    const query = { workspace_id: workspace?.id };
    
    if (activeFilter === 'unassigned') {
      query.state = 'Unassigned';
    } else if (activeFilter === 'offen') {
      query.status = 'open';
    } else if (activeFilter === 'wartend') {
      query.status = 'pending';
    } else if (activeFilter === 'geschlossen') {
      query.status = 'closed';
    } else if (activeFilter === 'ungelesen') {
      query.read_status = 'unread';
    } else if (activeFilter === 'gelesen') {
      query.read_status = 'read';
    }
    
    console.log('Built query:', query, 'for filter:', activeFilter);
    return query;
  };
  
  // Fetch emails
  const { data: tickets = [], isLoading, refetch } = useQuery({
    queryKey: ['inbox-tickets', activeFilter],
    queryFn: async () => {
      try {
        console.log('Fetching all emails...');
        
        // Load all emails (no workspace filter for now)
        let results = await base44.entities.EmailMessage.list('-received_at', 100);
        
        // Apply local filters
        if (activeFilter === 'unassigned') {
          results = results.filter(t => t.state === 'Unassigned');
        } else if (activeFilter === 'offen') {
          results = results.filter(t => t.status === 'open');
        } else if (activeFilter === 'wartend') {
          results = results.filter(t => t.status === 'pending');
        } else if (activeFilter === 'geschlossen') {
          results = results.filter(t => t.status === 'closed');
        } else if (activeFilter === 'ungelesen') {
          results = results.filter(t => t.read_status === 'unread');
        } else if (activeFilter === 'gelesen') {
          results = results.filter(t => t.read_status === 'read');
        } else if (activeFilter === 'eskaliert') {
          results = results.filter(t => t.status === 'escalated');
        }
        
        console.log('Fetched emails:', results?.length);
        
        // Auto-select first ticket
        if (results.length > 0 && !selectedTicket) {
          setSelectedTicket(results[0]);
        }
        
        return results;
      } catch (e) {
        console.error('Error fetching emails:', e);
        return [];
      }
    },
    staleTime: 5000,
    refetchOnWindowFocus: true,
  });
  
  // Fetch AI decision for selected ticket
  const { data: aiDecision } = useQuery({
    queryKey: ['ai-decision', selectedTicket?.last_ai_decision_id],
    queryFn: async () => {
      if (!selectedTicket?.last_ai_decision_id) return null;
      try {
        const results = await base44.entities.AIDecisionLog.filter(
          { id: selectedTicket.last_ai_decision_id },
          null,
          1
        );
        return results?.[0];
      } catch (e) {
        console.error('Error fetching AI decision:', e);
        return null;
      }
    },
    enabled: !!selectedTicket?.last_ai_decision_id,
  });
  
  // Calculate counts
  const counts = {
    alle: tickets.length,
    unassigned: tickets.filter(t => t.state === 'Unassigned').length,
    offen: tickets.filter(t => t.status === 'open').length,
    wartend: tickets.filter(t => t.status === 'pending').length,
    geschlossen: tickets.filter(t => t.status === 'closed').length,
    eskaliert: tickets.filter(t => t.status === 'escalated').length,
    ungelesen: tickets.filter(t => t.read_status === 'unread').length,
    gelesen: tickets.filter(t => t.read_status === 'read').length,
  };
  
  const handleStatusChange = async (ticket, newStatus) => {
    const targetTicket = ticket || selectedTicket;
    if (!targetTicket) return;
    try {
      await base44.entities.EmailMessage.update(targetTicket.id, { status: newStatus });
      if (selectedTicket?.id === targetTicket.id) {
        setSelectedTicket({ ...selectedTicket, status: newStatus });
      }
      queryClient.invalidateQueries({ queryKey: ['inbox-tickets'] });
    } catch (e) {
      console.error('Error updating status:', e);
    }
  };

  const handleImportEmails = async (importedEmails) => {
    if (!workspace) return;
    
    for (const email of importedEmails) {
      try {
        await base44.entities.EmailMessage.create({
          workspace_id: workspace.id,
          integration_account_id: 'import',
          source: 'manual',
          from_email: email.senderEmail,
          from_name: email.sender,
          to_email: user?.email || 'support@shop.de',
          subject: email.subject,
          body_plain: email.body || email.preview,
          received_at: email.date || new Date().toISOString(),
          state: 'Unassigned',
          status: 'open',
          read_status: 'unread',
          priority: 'medium',
          labels: ['import'],
        });
      } catch (e) {
        console.error('Error creating email:', e);
      }
    }
    
    queryClient.invalidateQueries({ queryKey: ['inbox-tickets'] });
  };

  const handleDeleteTicket = async (ticket) => {
    try {
      await base44.entities.EmailMessage.delete(ticket.id);
      if (selectedTicket?.id === ticket.id) {
        setSelectedTicket(null);
      }
      queryClient.invalidateQueries({ queryKey: ['inbox-tickets'] });
    } catch (e) {
      console.error('Error deleting ticket:', e);
    }
  };
  
  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-white overflow-hidden">
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Sidebar - fixed width */}
        <InboxSidebar 
          activeFilter={activeFilter}
          onFilterChange={(filter) => {
            setActiveFilter(filter);
            if (!filter.startsWith('tag-')) {
              setActiveTag(null);
            }
          }}
          counts={counts}
          tickets={tickets}
          onSelectTicket={setSelectedTicket}
          activeTag={activeTag}
          onTagChange={setActiveTag}
        />
        
        {/* Resizable panels for list, detail and customer */}
        <ResizablePanelGroup direction="horizontal" className="flex-1 min-h-0">
          
          {/* Ticket List */}
          <ResizablePanel defaultSize={25} minSize={18} maxSize={35}>
            <TicketList 
              tickets={tickets}
              selectedId={selectedTicket?.id}
              onSelect={setSelectedTicket}
              isLoading={isLoading}
              onRefresh={refetch}
              onImport={handleImportEmails}
              onDelete={handleDeleteTicket}
              onStatusChange={handleStatusChange}
            />
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          {/* Ticket Detail */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <TicketDetail 
              ticket={selectedTicket}
              aiDecision={aiDecision}
              onStatusChange={handleStatusChange}
              onUpdate={(updatedTicket) => {
                setSelectedTicket(updatedTicket);
              }}
            />
          </ResizablePanel>
          
          <ResizableHandle withHandle />
          
          {/* Customer Panel */}
          <ResizablePanel defaultSize={25} minSize={15} maxSize={35}>
            <CustomerPanel ticket={selectedTicket} />
          </ResizablePanel>
          
        </ResizablePanelGroup>
        
      </div>
      
    </div>
  );
}