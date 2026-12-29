import { FC } from 'react';
import connectDB from '@/lib/db';
import { ContactMessage } from '@/lib/models';
import MessagesInbox from '@/app/portal/(dashboard)/messages/MessagesInbox';

/**
 * Server wrapper — loads contact messages for the inbox.
 */
const MessagesPage: FC = async () => {
  let messages: import('@/lib/models').IContactMessage[] = [];
  try {
    const dataSource = await connectDB();
    messages = await dataSource.getRepository(ContactMessage).find({
      order: { createdAt: 'DESC' },
      take: 200,
    });
  } catch (e) {
    console.error('Messages page error:', e);
  }
  return <MessagesInbox messages={messages} />;
};

export default MessagesPage;
