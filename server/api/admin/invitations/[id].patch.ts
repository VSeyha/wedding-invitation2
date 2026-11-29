// PATCH /api/admin/invitations/[id] - Admin: revoke or regenerate invitation
import { useServerSupabase } from '~~/server/utils/supabase'
import { requireAdmin } from '~~/server/utils/auth'
import { uuidSchema } from '~~/server/utils/validation'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'

const schema = z.object({
  action: z.enum(['revoke', 'regenerate', 'activate', 'mark_sent', 'mark_unsent'])
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const supabase = useServerSupabase()!

  const id = getRouterParam(event, 'id') || ''
  const parsed = uuidSchema.safeParse(id)
  if (!parsed.success) throw createError({ statusCode: 400, statusMessage: 'Invalid invitation ID' })

  const body = await readBody(event)
  const { action } = schema.parse(body)

  let updatePayload: any = {}

  if (action === 'revoke') {
    updatePayload = { status: 'revoked' }
  } else if (action === 'activate') {
    updatePayload = { status: 'active' }
  } else if (action === 'mark_sent') {
    updatePayload = { sent_at: new Date().toISOString() }
  } else if (action === 'mark_unsent') {
    updatePayload = { sent_at: null }
  } else if (action === 'regenerate') {
    const newToken = randomUUID()
    let regenRes = await supabase
      .from('invitations')
      .update({
        token: newToken,
        status: 'active',
        opened_at: null,
        sent_at: null
      })
      .eq('id', id)
      .select()
      .single()

    if (regenRes.error && regenRes.error.message?.includes('sent_at')) {
      regenRes = await supabase
        .from('invitations')
        .update({
          token: newToken,
          status: 'active',
          opened_at: null
        })
        .eq('id', id)
        .select()
        .single()
    }

    if (regenRes.error) throw createError({ statusCode: 500, statusMessage: regenRes.error.message })
    return { data: regenRes.data }
  }

  const { data, error } = await supabase
    .from('invitations')
    .update(updatePayload)
    .eq('id', id)
    .select()
    .single()

  // Graceful fallback if sent_at migration hasn't been applied in Supabase yet
  if (error && error.message?.includes('sent_at') && (action === 'mark_sent' || action === 'mark_unsent')) {
    return {
      data: {
        id,
        sent_at: updatePayload.sent_at,
        _localFallback: true
      }
    }
  }

  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return { data }
})
