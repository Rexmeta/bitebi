import Script from 'next/script'

export function HomeJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Bitebi",
    "url": "https://bitebi.com",
    "description": "비트코인 시세, 이더리움 가격, 암호화폐 뉴스, 고래 거래 추적을 실시간으로 제공하는 한국어 암호화폐 정보 플랫폼",
    "inLanguage": "ko",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://bitebi.com/search?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  }

  return (
    <Script id="json-ld" type="application/ld+json">
      {JSON.stringify(jsonLd)}
    </Script>
  )
}

export function NewsArticleJsonLd({ title, description, url, datePublished, source }: {
  title: string
  description?: string
  url: string
  datePublished: string
  source: string
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": title,
    "description": description || title,
    "url": url,
    "datePublished": datePublished,
    "author": {
      "@type": "Organization",
      "name": source
    },
    "publisher": {
      "@type": "Organization",
      "name": "Bitebi",
      "url": "https://bitebi.com"
    },
    "isPartOf": {
      "@type": "WebSite",
      "name": "Bitebi",
      "url": "https://bitebi.com"
    }
  }

  return (
    <Script id="json-ld-news-article" type="application/ld+json">
      {JSON.stringify(jsonLd)}
    </Script>
  )
}

export function FearGreedJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "암호화폐 공포·탐욕 지수 - bitebi",
    "description": "실시간 암호화폐 공포·탐욕 지수로 시장 심리를 확인하세요. 변동성, 거래량, SNS 심리 등 6개 지표로 산출됩니다.",
    "url": "https://bitebi.com/fear-greed",
    "isPartOf": {
      "@type": "WebSite",
      "name": "bitebi",
      "url": "https://bitebi.com"
    }
  }

  return (
    <Script id="json-ld-fear-greed" type="application/ld+json">
      {JSON.stringify(jsonLd)}
    </Script>
  )
}

export function SocialFeedJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "암호화폐 소셜 피드 — Bitebi",
    "description": "Twitter, Reddit, Medium의 실시간 암호화폐 관련 소셜 미디어 게시물을 모아서 보여줍니다.",
    "url": "https://bitebi.com/social",
    "inLanguage": "ko",
    "isPartOf": {
      "@type": "WebSite",
      "name": "Bitebi",
      "url": "https://bitebi.com"
    }
  }

  return (
    <Script id="json-ld" type="application/ld+json">
      {JSON.stringify(jsonLd)}
    </Script>
  )
}

// Server-rendered JSON-LD. A plain <script> is used (not next/script) so the markup
// is present in the initial HTML that crawlers read without running JavaScript.
function JsonLdScript({ id, data }: { id: string; data: unknown }) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export function OrganizationJsonLd() {
  return (
    <JsonLdScript
      id="json-ld-organization"
      data={{
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Bitebi',
        url: 'https://bitebi.com',
        logo: 'https://bitebi.com/icon-512x512.png',
        description:
          'Bitebi is a global macro liquidity (M2), stablecoin supply, crypto ETF flow, and Kimchi Premium analytics platform.',
      }}
    />
  )
}

export function DatasetJsonLd({ id, name, description, url }: { id: string; name: string; description: string; url: string }) {
  return (
    <JsonLdScript
      id={id}
      data={{
        '@context': 'https://schema.org',
        '@type': 'Dataset',
        name,
        description,
        url,
        creator: { '@type': 'Organization', name: 'Bitebi', url: 'https://bitebi.com' },
        isAccessibleForFree: true,
        dateModified: new Date().toISOString(),
      }}
    />
  )
}

export function FaqJsonLd({ id, faqs }: { id: string; faqs: { q: string; a: string }[] }) {
  return (
    <JsonLdScript
      id={id}
      data={{
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      }}
    />
  )
}
