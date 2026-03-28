import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/profile/', '/write/', '/login', '/register'],
    },
    sitemap: `${process.env.NEXT_PUBLIC_APP_URL || 'https://quota.blog'}/sitemap.xml`,
  }
}
