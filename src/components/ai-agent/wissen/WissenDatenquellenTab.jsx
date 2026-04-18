import React, { useState } from 'react';
import DatenquellenTable from './DatenquellenTable';
import DatenquellenDetailView from './DatenquellenDetailView';

export default function WissenDatenquellenTab({ onAdd, refreshKey }) {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return <DatenquellenDetailView source={selected} onBack={() => setSelected(null)} />;
  }

  return <DatenquellenTable onSelect={setSelected} onAdd={onAdd} refreshKey={refreshKey} />;
}