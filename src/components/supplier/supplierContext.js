import { createContext, useContext } from 'react';

export const SupplierContext = createContext({
  persona: 'brand', // 'brand' | 'dropship'
  setPersona: () => {},
  settings: { requirePhotoEvidence: true },
  setSettings: () => {},
});

export const useSupplier = () => useContext(SupplierContext);
