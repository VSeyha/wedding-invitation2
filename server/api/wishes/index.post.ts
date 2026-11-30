// POST /api/wishes - Public: submit a wedding wish / blessing
import { useServerSupabase } from '~~/server/utils/supabase'
import { validateBody, uuidSchema } from '~~/server/utils/validation'
import { getStoredGalleryConfig } from '~~/server/utils/galleryConfig'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'

const wishCreateSchema = z.object({
  token: uuidSchema.optional(),
  guest_name: z.string().trim().min(1, 'Name is required').max(120),
  message: z.string().trim().min(2, 'Please write a short wish').max(500, 'Wish is too long (max 500 characters)')
})

export default defineEventHandler(async (event) => {
  const supabase = useServerSupabase()
  if (!supabase) {
    throw createError({ statusCode: 503, statusMessage: 'Database not configured' })
  }

  const body = await readBody(event)
  const payload = validateBody(wishCreateSchema, body)

  let invitationId: string | null = null
  let resolvedGuestName = payload.guest_name

  if (payload.token) {
    const { data: inv } = await supabase
      .from('invitations')
      .select('id, status, guests ( name )')
      .eq('token', payload.token)
      .maybeSingle()

    if (inv && inv.status === 'active') {
      invitationId = inv.id
      if (!resolvedGuestName) {
        resolvedGuestName = (inv.guests as any)?.name || 'Honored Guest'
      }
    }
  }

  const { data, error } = await supabase
    .from('wedding_wishes')
    .insert({
      invitation_id: invitationId,
      guest_name: resolvedGuestName,
      message: payload.message
    })
    .select('id, guest_name, message, created_at')
    .single()

  // Graceful fallback if wedding_wishes table hasn't been migrated yet
  if (error && (error.message?.includes('wedding_wishes') || error.code === '42P01' || error.code === 'PGRST205')) {
    const { data: settings } = await supabase
      .from('wedding_settings')
      .select('id, gallery_config')
      .limit(1)
      .maybeSingle()

    const newWish = {
      id: randomUUID(),
      guest_name: resolvedGuestName,
      message: payload.message,
      created_at: new Date().toISOString()
    }

    if (settings) {
      const gc = (settings.gallery_config as any) || getStoredGalleryConfig()
      const existingWishes = Array.isArray(gc.wishes) ? gc.wishes : []
      const updatedGc = {
        ...gc,
        wishes: [newWish, ...existingWishes].slice(0, 200)
      }
      await supabase
        .from('wedding_settings')
        .update({ gallery_config: updatedGc })
        .eq('id', settings.id)
    }

    return { data: newWish }
  }

  if (error) {
    throw createError({ statusCode: 500, statusMessage: error.message })
  }

  return { data }
})
