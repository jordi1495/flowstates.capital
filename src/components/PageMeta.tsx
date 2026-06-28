import { Helmet } from 'react-helmet-async';
import { siteMetadata } from '../data/siteContent';

interface PageMetaProps {
  title?: string;
  description?: string;
  path?: string;
}

export default function PageMeta({ title, description, path }: PageMetaProps) {
  const fullTitle = title
    ? `${title} — Flowstate Capital`
    : siteMetadata.title;
  const fullDescription = description || siteMetadata.description;
  const url = path ? `${siteMetadata.url}${path}` : siteMetadata.url;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={fullDescription} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={fullDescription} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
    </Helmet>
  );
}