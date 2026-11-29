// POST /api/admin/gallery/reorder - Admin: persist gallery photo display_order
import { useServerSupabase } from '~~/server/utils/supabase'
import { requireAdmin } from '~~/server/utils/auth'
import { uuidSchema } from '~~/server/utils/validation'
import { z } from 'zod'

const schema = z.object({
  ids: z.array(uuidSchema).min(1)
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const supabase = useServerSupabase()!

  const body = await readBody(event)
  const { ids } = schema.parse(body)

  const updates = ids.map((id, index) =>
    supabase
      .from('wedding_photos')
      .update({ display_order: index })
      .eq('id', id)
  )

  const results = await Promise.all(updates)
  const failed = results.find((r) => r.error)
  if (failed?.error) {
    throw createError({ statusCode: 500, statusMessage: failed.error.message })
  }

  return { success: true }
})
