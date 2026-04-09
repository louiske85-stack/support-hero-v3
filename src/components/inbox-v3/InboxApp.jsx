import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import InboxSidebar from './InboxSidebar';
import InboxMainList from './InboxMainList';
import EmailDetail from './EmailDetail';
import CustomerPanel from './CustomerPanel';
import { cn } from '@/lib/utils';

export default function InboxApp() {
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [activeFilter, setActiveFilter] = useState('Alle');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();

  // Load current user
  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        console.error('Error loading user:', e);
      }
    };
    loadUser();
  }, []);

  // Load workspace (first one for tenant)
  useEffect(() => {
    const loadWorkspace = async () => {
      if (!user) return;
      try {
        const workspaces = await base44.entities.Workspace.filter(
          { owner_email: user.email },
          '-created_date',
          1
        );
        if (workspaces?.length > 0) {
          setWorkspace(workspaces[0]);
        }
      } catch (e) {
        console.error('Error loading workspace:', e);
      }
    };
    loadWorkspace();
  }, [user]);

  // Fetch emails based on active filter
  const { data: emails = [], isLoading } = useQuery({
    queryKey: ['inbox-emails', workspace?.id, activeFilter, searchQuery],
    queryFn: async () => {
      if (!workspace) return [];
      try {
        const query = { workspace_id: workspace.id };
        
        if (activeFilter === 'Meine Inbox') {
          query.assigned_to = user?.email;
        } else if (activeFilter === 'Nicht zugewiesen') {
          query.state = 'Unassigned';
        }
        // 'Alle' has no additional filter
        
        let results = await base44.entities.EmailMessage.filter(
          query,
          '-received_at',
          100
        );

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          results = results.filter(e =>
            e.subject?.toLowerCase().includes(q) ||
            e.from_name?.toLowerCase().includes(q) ||
            e.from_email?.toLowerCase().includes(q) ||
            e.body_plain?.toLowerCase().includes(q)
          );
        }

        return results;
      } catch (e) {
        console.error('Error fetching emails:', e);
        return [];
      }
    },
    enabled: !!workspace,
    staleTime: 10000,
  });

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* LEFT SIDEBAR - not scrollable */}
      <div className="flex-shrink-0 h-full">
        <InboxSidebar
          activeFilter={activeFilter}
          onFilterChange={(filter) => {
            setActiveFilter(filter);
            setSelectedEmail(null);
          }}
          emailCount={emails.length}
        />
      </div>

      {/* CENTER COLUMN - email list scrolls independently */}
      <div className="w-[280px] flex-shrink-0 h-full overflow-hidden">
        <InboxMainList
          emails={emails}
          isLoading={isLoading}
          selectedEmail={selectedEmail}
          onSelectEmail={setSelectedEmail}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      </div>

      {/* RIGHT PANEL - fixed height, internal scroll only for email body */}
      {selectedEmail && (
        <div className="flex flex-1 border-l border-slate-200 h-full overflow-hidden">
          <div className="flex-1 h-full flex flex-col overflow-hidden">
            <EmailDetail
              email={selectedEmail}
              onStateChange={(newState) => {
                setSelectedEmail({ ...selectedEmail, state: newState });
                queryClient.invalidateQueries({ queryKey: ['inbox-emails'] });
              }}
            />
          </div>
          
          <div className="w-[280px] flex-shrink-0 h-full flex flex-col overflow-hidden border-l border-slate-200">
            <CustomerPanel email={selectedEmail} workspace={workspace} />
          </div>
        </div>
      )}
    </div>
  );
}