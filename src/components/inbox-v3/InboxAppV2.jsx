import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Search, Plus, Filter, ArrowUpDown, RotateCw, Upload } from 'lucide-react';
import InboxSidebar from '@/components/inbox/InboxSidebar';
import InboxMainList from './InboxMainList';
import EmailDetail from './EmailDetail';
import CustomerPanel from './CustomerPanel';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";

export default function InboxAppV2() {
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const handleOpenUploadModal = () => setShowUploadModal(true);
  const handleOpenComposeModal = () => setShowComposeModal(true);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setUploadedFiles(files);
    console.log('Hochgeladene Dateien:', files);
  };

  const handleConfirmUpload = () => {
    console.log('Importiere Dateien:', uploadedFiles);
    setShowUploadModal(false);
    setUploadedFiles([]);
  };

  const handleSendEmail = () => {
    console.log('Sende Email');
    setShowComposeModal(false);
  };

  // Load user
  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);

        let workspaces = await base44.entities.Workspace.filter(
          { owner_email: userData.email },
          '-created_date',
          1
        );
        if (workspaces?.length > 0) {
          setWorkspace(workspaces[0]);
        }
      } catch (e) {
        console.log('Not authenticated');
      }
    };
    loadUser();
  }, []);

  // Build filter query - NO workspace filter, show all emails
  const buildEmailQuery = () => {
    const query = {};

    switch (activeFilter) {
      case 'my':
        query.assigned_to = user?.email;
        break;
      case 'unassigned':
        query.state = 'Unassigned';
        break;
      case 'open':
        query.status = 'open';
        break;
      case 'pending':
        query.status = 'pending';
        break;
      case 'closed':
        query.status = 'closed';
        break;
      case 'unread':
        query.read_status = 'unread';
        break;
      case 'read':
        query.read_status = 'read';
        break;
      default:
        break;
    }

    return query;
  };

  // Fetch emails
  const { data: emails = [], isLoading, refetch, isFetching } = useQuery({
  queryKey: ['inbox-emails', workspace?.id, activeFilter, searchQuery, sortOrder],
  queryFn: async () => {
  if (!workspace) return [];
  try {
  const query = buildEmailQuery();
  let results = await base44.entities.EmailMessage.filter(
    query,
    sortOrder === 'desc' ? '-received_at' : 'received_at',
    100
  );

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          results = results.filter((e) =>
            e.subject?.toLowerCase().includes(q) ||
            e.from_name?.toLowerCase().includes(q) ||
            e.from_email?.toLowerCase().includes(q) ||
            e.body_plain?.toLowerCase().includes(q)
          );
        }

        if (results.length > 0 && (!selectedEmail || !results.find(e => e.id === selectedEmail.id))) {
          setSelectedEmail(results[0]);
        }

        return results;
      } catch (e) {
        console.error('Error fetching emails:', e);
        return [];
      }
    },
    enabled: true,
    staleTime: 15000,
  });

  // Calculate counts
  const getCounts = () => {
    if (!workspace) return {};

    return {
      total: emails.length,
      all: emails.length,
      my: emails.filter(e => e.assigned_to === user?.email).length,
      unassigned: emails.filter(e => e.state === 'Unassigned').length,
      open: emails.filter(e => e.status === 'open').length,
      pending: emails.filter(e => e.status === 'pending').length,
      closed: emails.filter(e => e.status === 'closed').length,
      unread: emails.filter(e => e.read_status === 'unread').length,
      read: emails.filter(e => e.read_status === 'read').length,
    };
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden">


      {/* MAIN CONTENT */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {/* TOP BAR WITH TABS */}
        <div className="hidden">
          <div className="flex items-center justify-between w-72 pr-2">
                            <h1 className="text-[14px] font-bold text-slate-900 m-0">Posteingang</h1>
                          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/60" />
              <input
                type="text"
                placeholder="Suchen..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-[12px] border border-slate-300 rounded-md h-8 w-52 bg-white focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="flex items-center gap-2">


              <button 
                onClick={handleOpenComposeModal}
                className="h-8 px-3 rounded-md bg-primary text-white font-semibold inline-flex items-center gap-1.5 shadow-sm hover:bg-primary/90 text-[12px]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path 
                    d="M12 5v14M5 12h14" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round"
                  />
                </svg>
                <span>Neue Email</span>
              </button>
            </div>
          </div>
        </div>



        {/* CONTENT AREA */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Sidebar - ONLY THIS SCROLLS */}
          <div className="w-[260px] min-w-[260px] max-w-[260px] flex flex-col border-r border-slate-200 bg-white/60 backdrop-blur-sm flex-shrink-0">
            <div className="flex-1 overflow-y-auto thin-scrollbar pr-2">
              <InboxSidebar activeFilter={activeFilter} onFilterChange={setActiveFilter} counts={getCounts()} />
            </div>
          </div>

          {/* Resizable main sections - NO SCROLL on these panels */}
          <ResizablePanelGroup direction="horizontal" className="flex-1 min-h-0 h-full">
            {/* Middle: List - SCROLLBAR */}
            <ResizablePanel defaultSize={34} minSize={24} maxSize={46} className="min-w-[280px] border-r border-slate-200 flex flex-col h-full" order={1}>
              <div className="flex-shrink-0 px-2 py-1 border-b border-slate-200 bg-white/70 backdrop-blur-sm flex items-center justify-end">
                <div className="flex items-center gap-1.5">
                  <button onClick={() => refetch()} className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50" title="Aktualisieren">
                    <RotateCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                  </button>
                  <button onClick={handleOpenUploadModal} className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50" title="Import">
                    <Upload className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')} className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50" title={sortOrder === 'desc' ? 'Neueste zuerst' : 'Älteste zuerst'}>
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <InboxMainList emails={emails} selectedEmail={selectedEmail} onSelectEmail={setSelectedEmail} isLoading={isLoading} />
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle className="bg-slate-200" />

            {/* Center: Detail - fixed, no scroll */}
            <ResizablePanel defaultSize={46} minSize={30} className="min-w-0 flex flex-col h-full overflow-hidden" order={2}>
              {selectedEmail ? (
                <EmailDetail email={selectedEmail} />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-500">Wähle eine E-Mail</div>
              )}
            </ResizablePanel>
            <ResizableHandle withHandle className="bg-slate-200" />

            {/* Right: Customer - fixed, no scroll */}
            <ResizablePanel defaultSize={20} minSize={12} maxSize={26} className="min-w-[220px] flex flex-col h-full overflow-hidden" order={3}>
              {selectedEmail && <CustomerPanel email={selectedEmail} />}
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ 
                fontSize: '24px', 
                fontWeight: '700',
                marginBottom: '8px',
                color: '#1d1d1f'
              }}>
                Emails importieren
              </h2>
              <p style={{ 
                fontSize: '14px', 
                color: '#86868b',
                margin: 0
              }}>
                Laden Sie .eml Dateien oder .zip Archive hoch
              </p>
            </div>

            <div style={{
              border: '2px dashed #d1d1d6',
              borderRadius: '12px',
              padding: '40px 20px',
              textAlign: 'center',
              background: '#f5f5f7',
              marginBottom: '24px',
              cursor: 'pointer'
            }}
            onClick={() => document.getElementById('fileInput').click()}
            >
              <svg 
                width="48" 
                height="48" 
                viewBox="0 0 24 24" 
                fill="none"
                style={{ margin: '0 auto 16px' }}
              >
                <path 
                  d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" 
                  stroke="#86868b" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
              
              <div style={{ 
                fontSize: '16px', 
                fontWeight: '600',
                color: '#1d1d1f',
                marginBottom: '8px'
              }}>
                Dateien hier ablegen
              </div>
              <div style={{ 
                fontSize: '13px', 
                color: '#86868b'
              }}>
                oder klicken zum Auswählen
              </div>
              <div style={{ 
                fontSize: '12px', 
                color: '#86868b',
                marginTop: '12px'
              }}>
                Unterstützt: .eml, .zip (max 50MB)
              </div>
            </div>

            <input 
              id="fileInput"
              type="file" 
              accept=".eml,.zip"
              multiple
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />

            <div style={{ 
              display: 'flex', 
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <button 
                onClick={() => setShowUploadModal(false)}
                style={{
                  padding: '12px 24px',
                  background: 'white',
                  color: '#1d1d1f',
                  border: '1px solid #e5e5e7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Abbrechen
              </button>
              <button 
                onClick={handleConfirmUpload}
                style={{
                  padding: '12px 24px',
                  background: '#7c3aed',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Importieren
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPOSE MODAL */}
      {showComposeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '700px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <h2 style={{ 
              fontSize: '24px', 
              fontWeight: '700',
              marginBottom: '24px',
              color: '#1d1d1f'
            }}>
              Neue Email verfassen
            </h2>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                fontSize: '12px', 
                fontWeight: '600',
                color: '#86868b',
                display: 'block',
                marginBottom: '8px'
              }}>
                An
              </label>
              <input 
                type="email"
                placeholder="empfaenger@email.com"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                fontSize: '12px', 
                fontWeight: '600',
                color: '#86868b',
                display: 'block',
                marginBottom: '8px'
              }}>
                Betreff
              </label>
              <input 
                type="text"
                placeholder="Betreff eingeben..."
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ 
                fontSize: '12px', 
                fontWeight: '600',
                color: '#86868b',
                display: 'block',
                marginBottom: '8px'
              }}>
                Nachricht
              </label>
              <textarea 
                placeholder="Ihre Nachricht..."
                rows={8}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e5e5e7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  resize: 'vertical',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ 
              display: 'flex', 
              gap: '12px',
              justifyContent: 'flex-end'
            }}>
              <button 
                onClick={() => setShowComposeModal(false)}
                style={{
                  padding: '12px 24px',
                  background: 'white',
                  color: '#1d1d1f',
                  border: '1px solid #e5e5e7',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Abbrechen
              </button>
              <button 
                onClick={handleSendEmail}
                style={{
                  padding: '12px 24px',
                  background: '#7c3aed',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Senden
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}