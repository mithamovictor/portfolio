import { FC } from 'react';
import connectDB from '@/lib/db';
import { SiteContent } from '@/lib/models';
import ContentEditor from '@/app/portal/(dashboard)/content/ContentEditor';

/**
 * Server wrapper — loads the current SiteContent document and hands it
 * to the client-side editor.
 */
const ContentPage: FC = async () => {
  let content = null;
  try {
    const dataSource = await connectDB();
    content = await dataSource.getRepository(SiteContent).findOne({ where: { key: 'main' } });
  } catch (e) {
    console.error('Content page error:', e);
  }
  return <ContentEditor initial={content} />;
};

export default ContentPage;
