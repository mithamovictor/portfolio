'use client';

import { FC, useCallback, useEffect, useState } from 'react';
import MessagesInbox from '@/pages/portal/MessagesInbox';
import { get } from '@/lib/api';
import type { IContactMessage } from '@/lib/types';

/**
 * Messages admin page — loads contact messages via GET /api/messages.
 */
const MessagesPage: FC = () => {
  const [messages, setMessages] = useState<IContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    get<{ messages: IContactMessage[] }>('/messages')
      .then((d) => setMessages(d.messages))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  if (loading) return null;
  return <MessagesInbox messages={messages} onChanged={load} />;
};

export default MessagesPage;
