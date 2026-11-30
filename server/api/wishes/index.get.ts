// GET /api/wishes - Public: paginated wedding wishes list
import { useServerSupabase } from '~~/server/utils/supabase'
import { getStoredGalleryConfig } from '~~/server/utils/galleryConfig'

export default defineEventHandler(async (event) => {
  const supabase = useServerSupabase()
  if (!supabase) {
    throw createError({ statusCode: 503, statusMessage: 'Database not configured' })
  }

  const query = getQuery(event)
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(20, Math.max(1, Number(query.limit) || 6))
  const from = (page - 1) * limit
  const to = from + limit - 1

  const { data, count, error } = await supabase
    .from('wedding_wishes')
    .select('id, guest_name, message, created_at', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to)

  // Graceful fallback if wedding_wishes table hasn't been migrated yet
  if (error && (error.message?.includes('wedding_wishes') || error.code === '42P01' || error.code === 'PGRST205')) {
    const { data: settings } = await supabase
      .from('wedding_settings')
      .select('gallery_config')
      .limit(1)
      .maybeSingle()
    const gc = (settings?.gallery_config as any) || getStoredGalleryConfig()
    const allWishes: any[] = Array.isArray(gc?.wishes) ? gc.wishes : []
    const total = allWishes.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    return {
      data: allWishes.slice(from, to + 1),
      total,
      page,
      limit,
      totalPages
    }
  }

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message })
  }

  const total = count || 0
  const totalPages = Math.max(1, Math.ceil(total / limit))

  return {
    data: data || [],
    total,
    page,
    limit,
    totalPages
  }
})
