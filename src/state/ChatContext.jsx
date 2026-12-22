import { createContext, useContext, useEffect, useMemo, useState } from 'react';

// Lets a page tell the website chat what it is showing that the shared state doesn't hold
// (e.g. the day the Flood Replay is on). Plain English text; the chat sends it with each question.
const ChatPageContext = createContext({ info: '', setInfo: () => {} });

export function ChatPageProvider({ children }) {
  const [info, setInfo] = useState('');
  const value = useMemo(() => ({ info, setInfo }), [info]);
  return <ChatPageContext.Provider value={value}>{children}</ChatPageContext.Provider>;
}

/** Call from a page: useChatPage(`Replay day shown: 2026-08-18 ...`). Cleared when the page closes. */
export function useChatPage(text) {
  const { setInfo } = useContext(ChatPageContext);
  useEffect(() => {
    setInfo(text || '');
  }, [text, setInfo]);
  useEffect(() => () => setInfo(''), [setInfo]);
}

export const useChatPageInfo = () => useContext(ChatPageContext).info;
