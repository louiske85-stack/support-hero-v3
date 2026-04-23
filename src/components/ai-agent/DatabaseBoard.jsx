import React, { useMemo, useState, useEffect, useRef } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import UploadSopDialog from "./UploadSopDialog";
import PdfPreview from "./PdfPreview";
import MoveDocDialog from "./MoveDocDialog";
import { Upload, MoreHorizontal, Trash2, Pencil, Save } from "lucide-react";
import { toast } from "sonner";
import { uid } from "@/lib/uid";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from "@/components/ui/tabs";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

function reorder(list, startIndex, endIndex) {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
}

function parsePairs(content = "") {
  const lines = (content || "").split("\n").map(l => l.trim()).filter(Boolean);
  const pairs = [];
  lines.forEach(line => {
    if (line.startsWith("- ")) {
      const noDash = line.slice(2);
      const idx = noDash.indexOf(":");
      if (idx > -1) {
        const q = noDash.slice(0, idx).trim();
        const a = noDash.slice(idx + 1).trim();
        pairs.push({ q, a });
      }
    }
  });
  return pairs;
}

function formatPairs(pairs = []) {
  return pairs
    .filter(p => p.q?.trim() || p.a?.trim())
    .map(p => `- ${p.q?.trim() || "Frage"}: ${p.a?.trim() || ""}`)
    .join("\n");
}

export default function DatabaseBoard({ categories, sops, setSops, pendingQuestion }) {
  const [activeCat, setActiveCat] = useState(categories?.[0]?.key || "allgemein");
  const [selected, setSelected] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editPairs, setEditPairs] = useState([]);
  const [editContent, setEditContent] = useState(""); // legacy fallback
  const [uploadOpen, setUploadOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState("inhalt");
  const [showMove, setShowMove] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [renameId, setRenameId] = useState(null);
  const qRefs = useRef({});
  const lastProcessedRef = useRef(null);

  const docsByCat = useMemo(() => {
    const map = {};
    (sops || []).forEach((s) => {
      map[s.categoryKey] = map[s.categoryKey] || [];
      map[s.categoryKey].push(s);
    });
    return map;
  }, [sops]);

  const counts = useMemo(() => {
    const c = {};
    categories.forEach((cat) => { c[cat.key] = docsByCat[cat.key]?.length || 0; });
    return c;
  }, [categories, docsByCat]);

  const activeDocs = docsByCat[activeCat] || [];

  // Handle deep-link editing from Optimierung-Tab
  useEffect(() => {
    const key = pendingQuestion ? JSON.stringify(pendingQuestion) : null;
    if (!pendingQuestion || lastProcessedRef.current === key) return;
    const { docId, question } = pendingQuestion;
    const doc = (sops || []).find(d => d.id === docId);
    if (!doc) return;
    lastProcessedRef.current = key;
    // Focus category and open editor
    setActiveCat(doc.categoryKey);
    setSelected(doc);
    // Ensure edit state with pairs
    setTimeout(() => {
      startEdit(doc);
      // Insert question if missing (only for DatabaseSetup type)
      setTimeout(() => {
        if (doc?.source === "DatabaseSetup") {
          setEditPairs(prev => {
            const existsIdx = prev.findIndex(p => (p.q || "").trim() === (question || "").trim());
            if (existsIdx > -1) {
              setHighlightIdx(existsIdx);
              // Scroll into view
              const el = qRefs.current?.[existsIdx];
              if (el?.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
              return prev;
            }
            const next = [...prev, { q: question, a: "" }];
            const idx = next.length - 1;
            setHighlightIdx(idx);
            // Scroll to the newly added item after render
            setTimeout(() => {
              const el = qRefs.current?.[idx];
              if (el?.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 50);
            return next;
          });
        }
      }, 30);
    }, 0);
  }, [pendingQuestion, sops]);

  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result || {};
    if (!destination) return;

    // Drop to a category in the left list
    if (destination.droppableId.startsWith("cat:")) {
      const destCat = destination.droppableId.split(":")[1];
      if (!destCat) return;
      const next = (sops || []).map((d) => d.id === draggableId ? { ...d, categoryKey: destCat } : d);
      setSops(next);
      setActiveCat(destCat);
      return;
    }

    // Reorder within the active list
    if (destination.droppableId.startsWith("list:") && source.droppableId.startsWith("list:")) {
      const srcCat = source.droppableId.split(":")[1];
      const destCat = destination.droppableId.split(":")[1];

      // If moved to another list via middle column (not typical), also switch category
      if (srcCat !== destCat) {
        const next = (sops || []).map((d) => d.id === draggableId ? { ...d, categoryKey: destCat } : d);
        setSops(next);
        setActiveCat(destCat);
        return;
      }

      const currentList = (sops || []).filter((d) => d.categoryKey === srcCat);
      const reordered = reorder(currentList, source.index, destination.index);
      // Merge back with other categories preserving order
      const other = (sops || []).filter((d) => d.categoryKey !== srcCat);
      const merged = [...other, ...reordered];
      setSops(merged);
      return;
    }
  };

  const handleDuplicate = (doc) => {
    const now = new Date().toISOString();
    const copy = {
      ...doc,
      id: uid("doc"),
      title: `${doc.title} – Kopie`,
      createdAt: now,
      updatedAt: now,
    };
    setSops([...(sops || []), copy]);
    setSelected(copy);
    setIsEditing(false);
  };

  const handleToggleActive = (doc) => {
    const next = (sops || []).map((d) =>
      d.id === doc.id ? { ...d, status: d.status === "active" ? "inactive" : "active" } : d
    );
    setSops(next);
    const updated = next.find((d) => d.id === doc.id);
    setSelected(updated || null);
  };

  const startEdit = (doc) => {
    setIsEditing(true);
    setInspectorTab("inhalt");
    if (doc?.source === "DatabaseSetup") {
      const pairs = parsePairs(doc?.content || "");
      if (pairs.length === 0) {
        setEditPairs([{ q: "Inhalt", a: doc?.content || "" }]);
      } else {
        setEditPairs(pairs);
      }
    } else {
      setEditContent(doc?.content || "");
      setEditPairs([]);
    }
  };

  const saveEdit = (doc) => {
    const newContent = doc?.source === "DatabaseSetup" ? formatPairs(editPairs) : editContent;
    const next = (sops || []).map((d) =>
      d.id === doc.id ? { ...d, content: newContent, updatedAt: new Date().toISOString() } : d
    );
    setSops(next);
    const updated = next.find((d) => d.id === doc.id);
    setSelected(updated || null);
    setIsEditing(false);
    toast.success('Dokument gespeichert');
  };

  const createNewDoc = () => {
    const untitled = `Neues Dokument`;
    const now = new Date().toISOString();
    const doc = {
      id: uid("doc"),
      title: untitled,
      type: "SOP",
      status: "active",
      source: "Manual",
      categoryKey: activeCat,
      content: "",
      createdAt: now,
      updatedAt: now,
    };
    setSops([...(sops || []), doc]);
    setSelected(doc);
    setIsEditing(false);
    setInspectorTab("inhalt");
  };

  const updateDoc = (id, patch) => {
    const next = (sops || []).map((d) => d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d);
    setSops(next);
    const updated = next.find(d => d.id === id);
    setSelected(updated || null);
  };

  const commitRename = (id) => {
    const name = (titleDraft || '').trim();
    if (name) updateDoc(id, { title: name });
    setRenameId(null);
  };

  const handleDelete = (doc) => {
    if (!doc) return;
    if (window.confirm("Dieses Dokument endgültig löschen?")) {
      const next = (sops || []).filter(d => d.id !== doc.id);
      setSops(next);
      setSelected(null);
      setIsEditing(false);
    }
  };

  const handleMove = (doc, newCategory) => {
    if (!doc || !newCategory) return;
    updateDoc(doc.id, { categoryKey: newCategory });
    setActiveCat(newCategory);
    setShowMove(false);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)_24rem] gap-0 border border-slate-200 rounded-xl">
        {/* Left: Categories */}
        <div className="bg-slate-50/60 border-r p-3">
          <div className="text-xs font-medium text-slate-500 mb-2 px-2">Kategorien</div>
          <div className="space-y-1">
            {categories.map((cat) => (
              <Droppable key={cat.key} droppableId={`cat:${cat.key}`} type="DOC" ignoreContainerClipping>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                      "rounded-md border-2 border-dashed border-transparent p-1 min-h-10 transition-colors",
                      snapshot.isDraggingOver ? "border-violet-500 bg-violet-50" : "hover:border-slate-300"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveCat(cat.key)}
                      className={cn(
                        "w-full flex items-center justify-between text-left px-3 py-2 rounded-md text-sm",
                        activeCat === cat.key
                          ? "bg-white border border-slate-200 shadow-sm text-slate-900"
                          : "hover:bg-white text-slate-700"
                      )}
                    >
                      <span>{cat.label}</span>
                      <span className={cn(
                        "text-[11px] px-1.5 py-0.5 rounded",
                        (counts[cat.key] || 0) > 0 ? "bg-violet-100 text-violet-700" : "bg-slate-200 text-slate-600"
                      )}>
                        {counts[cat.key] || 0}
                      </span>
                    </button>
                    {/* Placeholder keeps droppable active */}
                    <div className="h-1" />
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </div>

        {/* Middle: Working Area */}
        <Droppable droppableId={`list:${activeCat}`} direction="vertical" type="DOC" ignoreContainerClipping>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn(
                "relative p-4 lg:p-6 min-h-[60vh] w-full max-w-[560px] mx-auto rounded-lg",
                snapshot.isDraggingOver ? "border-2 border-dashed border-violet-500 bg-violet-50/50" : "border border-transparent bg-white"
              )}
            >
              {snapshot.isDraggingOver && (
                <div className="absolute inset-0 pointer-events-none grid place-items-center z-10">
                  <div className="text-violet-700 text-sm font-medium bg-violet-100/90 px-3 py-1.5 rounded-md border border-violet-300 shadow-sm">
                    Hier ablegen, um zu verschieben
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-sm font-medium text-slate-900">Dokumente in „{categories.find(c=>c.key===activeCat)?.label}“</div>
                  <div className="text-xs text-slate-500">Ziehe Dokumente, um sie zu sortieren oder Kategorien zu wechseln</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={createNewDoc}>+ Dokument</Button>
                  <Button variant="outline" size="sm" onClick={() => setUploadOpen(true)} className="gap-2">
                    <Upload className="w-4 h-4" /> PDF importieren
                  </Button>
                </div>
              </div>
              <div className="space-y-3">
                {activeDocs.map((doc, index) => (
                  <Draggable key={doc.id} draggableId={doc.id} index={index}>
                    {(prov, snap) => (
                      <div
                        ref={prov.innerRef}
                        {...prov.draggableProps}
                        {...prov.dragHandleProps}
                        style={prov.draggableProps.style}
                        className={cn(snap.isDragging && "rotate-[0.5deg]", "cursor-grab active:cursor-grabbing")}
                      >
                        <Card
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSelected(doc); setIsEditing(false); }}
                          className={cn(
                            "relative border-slate-200 hover:shadow-sm transition-shadow",
                            selected?.id === doc.id && "ring-2 ring-violet-500"
                          )}
                        >
                          <button
                            type="button"
                            aria-label="SOP löschen"
                            onClick={(e) => { e.stopPropagation(); handleDelete(doc); }}
                            className="absolute top-2 right-2 rounded-md p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <div className="p-3">
                            {renameId === doc.id ? (
                              <input
                                className="font-medium text-slate-900 w-full border rounded-md px-2 py-1 text-sm"
                                value={titleDraft}
                                onChange={(e) => setTitleDraft(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') { e.preventDefault(); commitRename(doc.id); }
                                  if (e.key === 'Escape') { e.preventDefault(); setRenameId(null); }
                                }}
                                onBlur={() => commitRename(doc.id)}
                              />
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="font-medium text-slate-900 line-clamp-2">{doc.title}</div>
                                <button
                                  type="button"
                                  aria-label="SOP umbenennen"
                                  onClick={(e) => { e.stopPropagation(); setRenameId(doc.id); setTitleDraft(doc.title || ''); }}
                                  className="text-slate-500 hover:text-slate-700"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              <Badge variant="secondary">{doc.type || "SOP"}</Badge>
                              <Badge className={cn(
                                doc.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                              )}>{doc.status === "inactive" ? "Inaktiv" : "Aktiv"}</Badge>
                              {doc.source === "DatabaseSetup" && (
                                <Badge className="bg-violet-100 text-violet-700">Aus Setup</Badge>
                              )}
                            </div>
                          </div>
                        </Card>
                      </div>
                    )}
                  </Draggable>
                ))}
              </div>
              {activeDocs.length === 0 && (
                <div className="text-sm text-slate-500 border border-dashed rounded-lg p-6 text-center mt-2">
                  Noch keine Dokumente in dieser Kategorie. Ziehe Karten hierher oder erstelle sie im Setup.
                </div>
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>

        {/* Right: Inspector / Editor */}
        <div className="bg-slate-50/50 p-4 lg:p-6">
          {!selected ? (
            <div className="text-sm text-slate-500 border rounded-lg bg-white p-6">
              Wähle links eine Karte aus, um Details zu sehen.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  {!isRenaming ? (
                    <>
                      <h2 className="text-xl font-semibold text-slate-900 truncate">{selected.title}</h2>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                        <Badge variant="secondary">{categories.find(c=>c.key===selected.categoryKey)?.label || "Unbekannt"}</Badge>
                        <Badge className={cn(selected.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600")}>{selected.status === "inactive" ? "Inaktiv" : "Aktiv"}</Badge>
                        <Badge className="bg-slate-200 text-slate-700">Quelle: {selected.source || "Unbekannt"}</Badge>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        className="w-full max-w-xs border rounded-md px-3 py-1.5 text-sm"
                        value={titleDraft}
                        onChange={(e) => setTitleDraft(e.target.value)}
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => { updateDoc(selected.id, { title: (titleDraft || "").trim() || selected.title }); setIsRenaming(false); }}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          height: 32, padding: '0 12px',
                          fontSize: 12, fontWeight: 500,
                          color: '#FFFFFF',
                          background: '#6366F1',
                          border: 'none', borderRadius: 6,
                          cursor: 'pointer',
                          boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
                          transition: 'background 120ms ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
                      >
                        <Save size={14} strokeWidth={1.8} /> Speichern
                      </button>
                      <Button size="sm" variant="outline" onClick={() => { setIsRenaming(false); setTitleDraft(selected.title || ""); }}>
                        Abbrechen
                      </Button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!selected?.file_url?.toLowerCase().includes(".pdf") && (
                    <Button onClick={() => startEdit(selected)} disabled={isEditing}>Bearbeiten</Button>
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleDuplicate(selected)}>Duplizieren</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setShowMove(true)}>Verschieben</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleToggleActive(selected)}>{selected.status === "inactive" ? "Aktivieren" : "Deaktivieren"}</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(selected)} className="text-red-600">Löschen</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Tabs */}
              <Tabs value={inspectorTab} onValueChange={setInspectorTab}>
                <TabsList>
                  <TabsTrigger value="inhalt">Inhalt</TabsTrigger>
                  <TabsTrigger value="meta">Metadaten</TabsTrigger>
                  <TabsTrigger value="versionen">Versionen</TabsTrigger>
                </TabsList>

                <TabsContent value="inhalt">
                  {selected?.file_url?.toLowerCase().includes(".pdf") ? (
                    <div className="space-y-2">
                      <PdfPreview fileUrl={selected.file_url} height={160} />
                    </div>
                  ) : !isEditing ? (
                    selected?.source === "DatabaseSetup" && parsePairs(selected.content || "").length > 0 ? (
                      <div className="space-y-3">
                        {parsePairs(selected.content || "").map((p, idx) => (
                          <Card key={idx} className="p-4">
                            <div className="text-sm font-medium text-slate-900">{p.q}</div>
                            {p.a ? (
                              <div className="text-sm text-slate-700 mt-1">{p.a}</div>
                            ) : (
                              <div className="text-sm text-slate-500 mt-1 flex items-center justify-between">
                                <span>Nicht ausgefüllt</span>
                                <Button size="sm" variant="outline" onClick={() => startEdit(selected)}>Jetzt ergänzen</Button>
                              </div>
                            )}
                          </Card>
                        ))}
                      </div>
                    ) : (
                      <Card className="p-4">
                        <div className="text-sm text-slate-700 whitespace-pre-wrap">{selected.content || "(Kein Inhalt)"}</div>
                      </Card>
                    )
                  ) : (
                    selected?.source === "DatabaseSetup" ? (
                      <div className="space-y-3 pb-16">
                        {editPairs.map((p, idx) => (
                          <Card key={idx} className="p-4 space-y-2" ref={(el) => { qRefs.current[idx] = el; }}>
                            <Label>Frage</Label>
                            <input
                              className="w-full border rounded-md px-3 py-2 text-sm"
                              value={p.q}
                              onChange={(e) => {
                                const copy = [...editPairs];
                                copy[idx] = { ...copy[idx], q: e.target.value };
                                setEditPairs(copy);
                              }}
                            />
                            {highlightIdx === idx && (
                            <div className="text-[12px] text-slate-500 bg-slate-50 border border-slate-200 rounded-md p-2">
                              Diese Frage wurde aus den Optimierungsvorschlägen ergänzt.
                            </div>
                            )}
                            <Label>Antwort</Label>
                            <textarea
                              className="w-full min-h-[100px] border rounded-md p-3 text-sm"
                              value={p.a}
                              onChange={(e) => {
                                const copy = [...editPairs];
                                copy[idx] = { ...copy[idx], a: e.target.value };
                                setEditPairs(copy);
                              }}
                            />
                          </Card>
                        ))}
                        <div className="flex">
                          <Button variant="outline" size="sm" onClick={() => setEditPairs([...editPairs, { q: "Neue Frage", a: "" }])}>+ Feld hinzufügen</Button>
                        </div>
                        <div className="sticky bottom-0 mt-2 py-2 bg-slate-50/50 border-t flex justify-end gap-2">
                          <Button variant="outline" onClick={() => { setIsEditing(false); setEditPairs([]); }}>Abbrechen</Button>
                          <button
                            type="button"
                            onClick={() => saveEdit(selected)}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: 6,
                              height: 32, padding: '0 12px',
                              fontSize: 12, fontWeight: 500,
                              color: '#FFFFFF',
                              background: '#6366F1',
                              border: 'none', borderRadius: 6,
                              cursor: 'pointer',
                              boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
                              transition: 'background 120ms ease',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
                          >
                            <Save size={14} strokeWidth={1.8} /> Speichern
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 pb-16">
                        <textarea
                          className="w-full min-h-[240px] border rounded-md p-3 text-sm"
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                        />
                        <div className="sticky bottom-0 mt-2 py-2 bg-slate-50/50 border-t flex justify-end gap-2">
                          <Button variant="outline" onClick={() => { setIsEditing(false); setEditContent(selected.content || ""); }}>Abbrechen</Button>
                          <button
                            type="button"
                            onClick={() => saveEdit(selected)}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: 6,
                              height: 32, padding: '0 12px',
                              fontSize: 12, fontWeight: 500,
                              color: '#FFFFFF',
                              background: '#6366F1',
                              border: 'none', borderRadius: 6,
                              cursor: 'pointer',
                              boxShadow: '0 1px 2px rgba(99,102,241,0.25)',
                              transition: 'background 120ms ease',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#4F46E5')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = '#6366F1')}
                          >
                            <Save size={14} strokeWidth={1.8} /> Speichern
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </TabsContent>

                <TabsContent value="meta">
                  <Card className="p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label>Kategorie</Label>
                        <Select value={selected.categoryKey} onValueChange={(v) => updateDoc(selected.id, { categoryKey: v })}>
                          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {categories.map(c => (
                              <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Status</Label>
                        <Select value={selected.status || "active"} onValueChange={(v) => updateDoc(selected.id, { status: v })}>
                          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Aktiv</SelectItem>
                            <SelectItem value="inactive">Inaktiv</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600">
                      <div><span className="text-slate-500">Quelle:</span> {selected.source || "-"}</div>
                      <div><span className="text-slate-500">Erstellt:</span> {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : "-"}</div>
                      <div><span className="text-slate-500">Aktualisiert:</span> {selected.updatedAt ? new Date(selected.updatedAt).toLocaleString() : "-"}</div>
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="versionen">
                  <Card className="p-6 text-sm text-slate-600">Versionsverlauf folgt</Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </div>
      <UploadSopDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        defaultCategory={activeCat}
        onAdd={(newDoc) => {
          setSops([...(sops || []), newDoc]);
          setSelected(newDoc);
        }}
      />
      <MoveDocDialog
        open={showMove}
        onOpenChange={setShowMove}
        categories={categories}
        currentCategory={selected?.categoryKey}
        onConfirm={(cat) => handleMove(selected, cat)}
      />
    </DragDropContext>
  );
}