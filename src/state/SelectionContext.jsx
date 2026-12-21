import { createContext, useContext, useMemo, useState } from 'react';

// District selected on the Dashboard (shared with Farmer Alert), forecast issue (shared by every forecast page),
// and the client list loaded on Partners. All of it is in memory only: a refresh clears it.
const SelectionContext = createContext(null);

export function SelectionProvider({ children }) {
  const [selectedId, setSelectedId] = useState(null);
  const [issue, setIssue] = useState(null); // forecast issue date (YYYY-MM-DD); null = the latest one
  const [portfolio, setPortfolio] = useState(null); // { name, sample, ...readPortfolio() }
  const [role, setRole] = useState('lender'); // 'lender' | 'insurer'
  const value = useMemo(
    () => ({ selectedId, setSelectedId, issue, setIssue, portfolio, setPortfolio, role, setRole }),
    [selectedId, issue, portfolio, role]
  );
  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>;
}

export function useSelection() {
  const ctx = useContext(SelectionContext);
  if (!ctx) throw new Error('useSelection must be used inside <SelectionProvider>');
  return ctx;
}
