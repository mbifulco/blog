import Head from 'next/head';
import { useRouter } from 'next/router';

import config from '../config';
import { ogImageUrl } from '../utils/og';

const baseUrl = config.siteUrl;
const siteName = 'mikebifulco.com';

type SEOMeta = {
  name: string;
  content: string;
};

type SEOPagination = {
  currentPage: number;
  totalPages: number;
  basePath: string;
};

type SEOProps = {
  author?: string;
  canonical?: string;
  description?: string;
  image?: string;
  meta?: SEOMeta[];
  ogType?: string;
  keywords?: string[];
  title?: string;
  lang?: string;
  publishedAt?: string | number | Date;
  modifiedAt?: string | number | Date;
  tags?: string[];
  pagination?: SEOPagination;
  standardSiteDocumentUri?: string;
  /** Absolute URL of this page's Markdown twin, advertised to crawlers. */
  markdownUrl?: string;
  standardSitePublicationUri?: string;
};

const SEO: React.FC<SEOProps> = ({
  author: _,
  canonical,
  description,
  meta,
  keywords,
  title,
  ogType,
  image,
  publishedAt,
  modifiedAt,
  tags,
  pagination,
  standardSiteDocumentUri,
  markdownUrl,
  standardSitePublicationUri,
}) => {
  const router = useRouter();

  const {
    title: siteTitle,
    description: siteDescription,
    author: _siteAuthor,
    social,
  } = config;

  const metaTitle = title ?? siteTitle;
  const metaDescription = description ?? siteDescription;

  const fullCanonical = () => {
    let link = canonical ?? router.asPath;
    // Work first published elsewhere points at the original
    if (/^https?:\/\//.test(link ?? '')) return link;
    if (!link) return baseUrl;

    // Pages pass asPath, which carries tracking ?query and #hash on the client
    if (link.startsWith('/')) link = link.split(/[?#]/)[0];

    const slashLink = link.startsWith('/') ? link : `/${link}`;

    const fullUrl = link.startsWith(baseUrl) ? link : `${baseUrl}${slashLink}`;

    return fullUrl;
  };

  const ogImage = image ?? ogImageUrl();

  return (
    <Head>
      {/* webmention enablement */}
      <link
        rel="webmention"
        href="https://webmention.io/mikebifulco.com/webmention"
      />
      <link
        rel="pingback"
        href="https://webmention.io/mikebifulco.com/xmlrpc"
      />
      {/* standard.site AT Protocol links */}
      {standardSitePublicationUri && (
        <link
          rel="site.standard.publication"
          href={standardSitePublicationUri}
        />
      )}
      {standardSiteDocumentUri && (
        <link rel="site.standard.document" href={standardSiteDocumentUri} />
      )}
      {/* favicon */}
      <link
        rel="apple-touch-icon"
        sizes="180x180"
        href="/apple-touch-icon.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
        href="/favicon-32x32.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="16x16"
        href="/favicon-16x16.png"
      />
      <link rel="manifest" href="/site.webmanifest" />
      {/* RSS feed autodiscovery */}
      <link
        rel="alternate"
        type="application/rss+xml"
        title={`${siteName} RSS feed`}
        href={`${baseUrl}/rss.xml`}
      />
      {/* Markdown twin autodiscovery */}
      {markdownUrl && (
        <link
          rel="alternate"
          type="text/markdown"
          title={`${siteName} Markdown version`}
          href={markdownUrl}
        />
      )}
      <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#5bbad5" />
      <meta name="msapplication-TileColor" content="#da532c" />
      <meta name="theme-color" content="#ffffff" />
      {/* end favicon */}

      <link rel="canonical" href={fullCanonical()} />
      <title>{title ? `${title} | ${siteTitle}` : siteTitle}</title>
      <meta name="description" content={description ?? metaDescription} />
      <meta
        name="monetization"
        content="$twitter.xrptipbot.com/irreverentmike"
      />
      {keywords && keywords?.length > 0 && (
        <meta name="keywords" content={keywords.join(', ')} />
      )}
      {/* Twitter Card meta tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={social.twitter} />
      <meta name="twitter:title" content={metaTitle} />
      <meta name="twitter:creator" content={social.twitter} />
      <meta name="twitter:description" content={metaDescription} />

      {/* Open Graph meta tags */}
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content="en_US" />
      <meta
        property="og:title"
        content={title ? `${title} | ${siteTitle}` : siteTitle}
      />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:type" content={ogType ?? `website`} />
      <meta property="og:url" content={fullCanonical()} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:url" content={ogImage} />

      {/* Article-specific meta tags */}
      {ogType === 'article' && (
        <meta property="article:author" content={baseUrl} />
      )}
      {publishedAt && (
        <meta
          property="article:published_time"
          content={new Date(publishedAt).toISOString()}
        />
      )}
      {modifiedAt && (
        <meta
          property="article:modified_time"
          content={new Date(modifiedAt).toISOString()}
        />
      )}
      {tags?.map((tag) => (
        <meta key={`article-tag-${tag}`} property="article:tag" content={tag} />
      ))}

      <meta name="creator" content="Mike Bifulco @irreverentmike" />
      <meta name="publisher" content={siteName} />
      {meta?.map(({ name, content }) => (
        <meta key={name} name={name} content={content} />
      ))}

      {/* Pagination rel prev/next */}
      {pagination && pagination.currentPage > 1 && (
        <link
          rel="prev"
          href={
            pagination.currentPage === 2
              ? `${baseUrl}${pagination.basePath || '/'}`
              : `${baseUrl}${pagination.basePath}/page/${pagination.currentPage - 1}`
          }
        />
      )}
      {pagination && pagination.currentPage < pagination.totalPages && (
        <link
          rel="next"
          href={`${baseUrl}${pagination.basePath}/page/${pagination.currentPage + 1}`}
        />
      )}
    </Head>
  );
};

export default SEO;
