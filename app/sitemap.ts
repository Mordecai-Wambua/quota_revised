import { MetadataRoute } from 'next'

const API_URL = process.env.NEXT_PUBLIC_API_URL
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://quota.blog'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 1. Static Routes
  const routes = [
    '',
    '/articles',
    '/login',
    '/register',
  ].map((route) => ({
    url: `${APP_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  // 2. Fetch Articles for dynamic routes
  let articles: any[] = []
  try {
    const response = await fetch(`${API_URL}/articles/`, {
      next: { revalidate: 3600 }
    })
    if (response.ok) {
      const data = await response.json()
      articles = Array.isArray(data) ? data : (data.items || data.results || [])
    }
  } catch (error) {
    console.error('Sitemap: Failed to fetch articles', error)
  }

  const articleRoutes = articles.map((article: any) => {
    const dateValue = article.updatedAt || article.createdAt;
    const date = dateValue ? new Date(dateValue) : new Date();
    
    return {
      url: `${APP_URL}/articles/${article.slug}`,
      lastModified: isNaN(date.getTime()) ? new Date() : date,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }
  })

  return [...routes, ...articleRoutes]
}
