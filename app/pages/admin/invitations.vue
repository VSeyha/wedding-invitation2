<template>
  <div>
    <div class="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold text-[#641D2D] font-en-heading">{{ t('admin.invitations') }}</h1>
        <p class="text-sm text-[#3C2925]/60 mt-1">View, share via Telegram, revoke and regenerate invitation links.</p>
      </div>
      <NuxtLink
        to="/admin/telegram"
        class="btn-secondary text-xs inline-flex items-center gap-1.5 self-start"
      >
        <Send class="w-3.5 h-3.5 text-sky-600" />
        <span>Configure Telegram Message</span>
      </NuxtLink>
    </div>

    <!-- Search, Filter & Share Language -->
    <div class="mb-4 flex flex-col sm:flex-row sm:items-center gap-3 flex-wrap">
      <input v-model="search" type="text" placeholder="Search by guest name..." class="input-field max-w-sm" />
      <select v-model="filterStatus" class="input-field max-w-[160px]">
        <option value="">All Statuses</option>
        <option value="active">Active</option>
        <option value="revoked">Revoked</option>
      </select>
      <select v-model="filterSent" class="input-field max-w-[165px]">
        <option value="">All Share Status</option>
        <option value="unsent">Not Sent Yet</option>
        <option value="sent">Sent ✓</option>
      </select>
      <select v-model="filterRsvp" class="input-field max-w-[165px]">
        <option value="">All RSVP Status</option>
        <option value="attending">✓ Attending</option>
        <option value="not_attending">✗ Declined</option>
        <option value="pending">⏳ Pending</option>
      </select>
      <div class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F0E3] border border-[#C9A24A]/30 text-xs font-medium text-[#641D2D]">
        <span>Sent:</span>
        <span class="font-bold">{{ sentCount }} / {{ invitations.length }}</span>
      </div>
      <div class="flex items-center gap-1.5 sm:ml-auto bg-white px-2.5 py-1.5 rounded-lg border border-[#C9A24A]/30 text-xs">
        <span class="text-[#3C2925]/70 font-medium">Telegram Msg:</span>
        <button
          type="button"
          @click="shareLang = 'km'"
          class="px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer"
          :class="shareLang === 'km' ? 'bg-[#641D2D] text-[#F7F0E3]' : 'text-[#3C2925]/70 hover:bg-[#F7F0E3]'"
        >
          ខ្មែរ
        </button>
        <button
          type="button"
          @click="shareLang = 'en'"
          class="px-2 py-0.5 rounded font-semibold transition-colors cursor-pointer"
          :class="shareLang === 'en' ? 'bg-[#641D2D] text-[#F7F0E3]' : 'text-[#3C2925]/70 hover:bg-[#F7F0E3]'"
        >
          EN
        </button>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-[#C9A24A]/20 overflow-hidden shadow-sm">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-[#641D2D]/5 border-b border-[#C9A24A]/20">
            <tr>
              <th class="text-left px-4 py-3 font-semibold text-[#641D2D]">Guest</th>
              <th class="text-left px-4 py-3 font-semibold text-[#641D2D]">Status</th>
              <th class="text-left px-4 py-3 font-semibold text-[#641D2D]">Sent</th>
              <th class="text-left px-4 py-3 font-semibold text-[#641D2D]">RSVP</th>
              <th class="text-left px-4 py-3 font-semibold text-[#641D2D]">Opened</th>
              <th class="text-left px-4 py-3 font-semibold text-[#641D2D]">Created</th>
              <th class="text-right px-4 py-3 font-semibold text-[#641D2D]">Actions</th>
            </tr>
          </thead>
          <tbody>
            <AdminTableSkeleton
              v-if="loading"
              :rows="6"
              :columns="['text', 'pill', 'pill', 'pill', 'muted', 'muted', 'actions']"
            />
            <tr v-else-if="!filtered.length"><td colspan="7" class="px-4 py-8 text-center text-[#3C2925]/50">No invitations found.</td></tr>
            <template v-else>
              <tr
                v-for="inv in paginatedInvitations"
                :key="inv.id"
                class="border-b border-[#C9A24A]/10 hover:bg-[#F7F0E3]/50 transition-colors"
                :class="{ 'opacity-65': actioningId === inv.id }"
              >
              <td class="px-4 py-3 font-medium text-[#3C2925]">{{ inv.guests?.name }}</td>
              <td class="px-4 py-3">
                <span :class="inv.status === 'active' ? 'badge-success' : 'badge-error'">{{ inv.status }}</span>
              </td>
              <td class="px-4 py-3">
                <button
                  type="button"
                  @click="toggleSent(inv)"
                  :title="isSent(inv) ? 'Click to mark as Not Sent' : 'Click to mark as Sent'"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors cursor-pointer"
                  :class="isSent(inv) ? 'bg-sky-100 text-sky-700 hover:bg-sky-200' : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'"
                >
                  <span>{{ isSent(inv) ? '✓ Sent' : 'Not Sent' }}</span>
                </button>
              </td>
              <td class="px-4 py-3">
                <span v-if="inv.rsvps?.attendance_status === 'attending'" class="badge-success">✓ Attending</span>
                <span v-else-if="inv.rsvps?.attendance_status === 'not_attending'" class="badge-error">✗ Declined</span>
                <span v-else class="badge-neutral">Pending</span>
              </td>
              <td class="px-4 py-3 text-xs text-[#3C2925]/60">
                {{ inv.opened_at ? new Date(inv.opened_at).toLocaleDateString() : '—' }}
              </td>
              <td class="px-4 py-3 text-xs text-[#3C2925]/60">
                {{ new Date(inv.created_at).toLocaleDateString() }}
              </td>
              <td class="px-4 py-3 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button @click="copyLink(inv)" title="Copy invite link" data-tip="Copy invite link" class="btn-icon admin-tip text-neutral-600 hover:text-[#641D2D]" :disabled="inv.status === 'revoked' || actioningId === inv.id">
                    <Copy class="w-4 h-4" />
                  </button>
                  <button @click="copyMessageTemplate(inv)" title="Copy message template" data-tip="Copy message template" class="btn-icon admin-tip text-[#641D2D] hover:text-[#4D1422]" :disabled="inv.status === 'revoked' || actioningId === inv.id">
                    <MessageSquareText class="w-4 h-4" />
                  </button>
                  <button @click="shareTelegram(inv)" title="Share via Telegram" data-tip="Share via Telegram" class="btn-icon admin-tip text-sky-600 hover:text-sky-700" :disabled="inv.status === 'revoked'">
                    <Send class="w-4 h-4" />
                  </button>
                  <button @click="doAction(inv, inv.status === 'revoked' ? 'activate' : 'revoke')" class="btn-icon admin-tip" :title="inv.status === 'revoked' ? 'Activate invitation' : 'Revoke invitation'" :data-tip="inv.status === 'revoked' ? 'Activate invitation' : 'Revoke invitation'" :disabled="actioningId === inv.id">
                    <CheckCircle2 v-if="inv.status === 'revoked'" class="w-4 h-4 text-green-600" />
                    <Ban v-else class="w-4 h-4 text-amber-600" />
                  </button>
                  <button @click="doAction(inv, 'regenerate')" title="Regenerate new link" data-tip="Regenerate new link" class="btn-icon admin-tip admin-tip-right text-blue-600 hover:text-blue-800" :disabled="actioningId === inv.id">
                    <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': actioningId === inv.id && actioningType === 'regenerate' }" />
                  </button>
                </div>
              </td>
            </tr>
            </template>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <AdminPagination
        :total-items="filtered.length"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        item-name="invitations"
      />
    </div>

    <!-- Export -->
    <div class="mt-4 flex justify-end">
      <button @click="exportCSV" class="btn-secondary text-xs inline-flex items-center gap-1.5">
        <Download class="w-3.5 h-3.5" />
        <span>Export CSV</span>
      </button>
    </div>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
import { Copy, MessageSquareText, Send, CheckCircle2, Ban, RefreshCw, Download } from 'lucide-vue-next'
import { openTelegramShare } from '~~/app/utils/telegram'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
const { t } = useLocale()
const supabase = useSupabase()
const config = useRuntimeConfig()
const siteUrl = config.public.siteUrl as string

const invitations = ref<any[]>([])
const loading = ref(true)
const search = ref('')
const filterStatus = ref('')
const filterSent = ref('')
const filterRsvp = ref('')
const currentPage = ref(1)
const pageSize = ref(15)
const toast = ref('')
const submitting = ref(false)
const actioningId = ref('')
const actioningType = ref('')
const localSentMap = ref<Record<string, string>>({})
const SENT_MAP_STORAGE_KEY = 'wedding_invitations_sent_map'

const STORAGE_KEY_KM = 'wedding_telegram_share_template_km'
const STORAGE_KEY_EN = 'wedding_telegram_share_template_en'
const DEFAULT_KM = 'សូមគោរពអញ្ជើញ {guest} ចូលរួមក្នុងពិធីមង្គលការរបស់យើងខ្ញុំ 💐💍 សូមចុចលើតំណភ្ជាប់ខាងក្រោមដើម្បីបើកសំបុត្រអញ្ជើញ៖'
const DEFAULT_EN = 'Dear {guest}, we are delighted to invite you to celebrate our wedding day! 💍✨ Please tap the link below to open your personal invitation:'

const shareLang = ref<'km' | 'en'>('km')
const telegramTemplateKm = ref(DEFAULT_KM)
const telegramTemplateEn = ref(DEFAULT_EN)

const formatTelegramMessage = (guestName?: string) => {
  const defaultName = shareLang.value === 'km' ? 'ភ្ញៀវកិត្តិយស' : 'Honored Guest'
  const name = guestName?.trim() || defaultName
  const tpl = shareLang.value === 'km'
    ? (telegramTemplateKm.value || DEFAULT_KM)
    : (telegramTemplateEn.value || DEFAULT_EN)
  return tpl.replaceAll('{guest}', name)
}

const isSent = (inv: any) => Boolean(inv?.sent_at || localSentMap.value[inv?.id])

const sentCount = computed(() => invitations.value.filter(i => isSent(i)).length)

const filtered = computed(() =>
  invitations.value.filter(i => {
    const nameMatch = i.guests?.name?.toLowerCase().includes(search.value.toLowerCase())
    const statusMatch = !filterStatus.value || i.status === filterStatus.value
    const sentMatch =
      !filterSent.value ||
      (filterSent.value === 'sent' && isSent(i)) ||
      (filterSent.value === 'unsent' && !isSent(i))
    const rsvpStatus = i.rsvps?.attendance_status || 'pending'
    const rsvpMatch = !filterRsvp.value || rsvpStatus === filterRsvp.value
    return nameMatch && statusMatch && sentMatch && rsvpMatch
  })
)

const paginatedInvitations = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filtered.value.slice(start, start + pageSize.value)
})

watch([search, filterStatus, filterSent, filterRsvp], () => {
  currentPage.value = 1
})

const getToken = async () => {
  if (!supabase) return ''
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token || ''
}

const fetch = async () => {
  loading.value = true
  const token = await getToken()
  const [invRes, wedRes] = await Promise.all([
    $fetch<any>('/api/admin/invitations', { headers: { authorization: `Bearer ${token}` } }).catch(() => ({ data: [] })),
    $fetch<any>(`/api/wedding?t=${Date.now()}`).catch(() => null)
  ])
  invitations.value = invRes?.data || []
  if (wedRes?.data) {
    if (wedRes.data.telegram_message_km) {
      telegramTemplateKm.value = wedRes.data.telegram_message_km
      if (import.meta.client) localStorage.setItem(STORAGE_KEY_KM, wedRes.data.telegram_message_km)
    }
    if (wedRes.data.telegram_message_en) {
      telegramTemplateEn.value = wedRes.data.telegram_message_en
      if (import.meta.client) localStorage.setItem(STORAGE_KEY_EN, wedRes.data.telegram_message_en)
    }
  }
  loading.value = false
}

const showToast = (msg: string) => { toast.value = msg; setTimeout(() => { toast.value = '' }, 3000) }
const inviteUrl = (inv: any) => `${siteUrl}/invite/${inv.token}`

const setSentState = async (inv: any, sent: boolean) => {
  const nowIso = new Date().toISOString()
  inv.sent_at = sent ? nowIso : null

  if (import.meta.client) {
    if (sent) {
      localSentMap.value[inv.id] = nowIso
    } else {
      delete localSentMap.value[inv.id]
    }
    localStorage.setItem(SENT_MAP_STORAGE_KEY, JSON.stringify(localSentMap.value))
  }

  try {
    const token = await getToken()
    await $fetch(`/api/admin/invitations/${inv.id}`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${token}` },
      body: { action: sent ? 'mark_sent' : 'mark_unsent' }
    })
  } catch {
    // Keep optimistic/local state if network fails
  }
}

const toggleSent = async (inv: any) => {
  const next = !isSent(inv)
  await setSentState(inv, next)
  showToast(next ? 'Marked as Sent ✓' : 'Marked as Not Sent')
}

const copyLink = async (inv: any) => {
  await navigator.clipboard.writeText(inviteUrl(inv))
  await setSentState(inv, true)
  showToast('Link copied & marked Sent ✓')
}

const copyMessageTemplate = async (inv: any) => {
  const fullMessage = `${formatTelegramMessage(inv.guests?.name)}\n\n${inviteUrl(inv)}`
  await navigator.clipboard.writeText(fullMessage)
  await setSentState(inv, true)
  showToast('Message & link copied & marked Sent ✓')
}

const shareTelegram = async (inv: any) => {
  const { copiedFallback } = openTelegramShare(inviteUrl(inv), formatTelegramMessage(inv.guests?.name))
  if (copiedFallback) {
    showToast('Message copied to clipboard! Paste in Telegram.')
  }
  await setSentState(inv, true)
}

const doAction = async (inv: any, action: string) => {
  actioningId.value = inv.id
  actioningType.value = action
  const token = await getToken()
  try {
    const res = await $fetch<any>(`/api/admin/invitations/${inv.id}`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${token}` },
      body: { action }
    })
    const updated = res?.data
    if (updated) {
      if (updated.token) inv.token = updated.token
      if (updated.status) inv.status = updated.status
      if ('opened_at' in updated) inv.opened_at = updated.opened_at
      if ('sent_at' in updated) inv.sent_at = updated.sent_at
    }
    if (action === 'regenerate' && import.meta.client) {
      delete localSentMap.value[inv.id]
      localStorage.setItem(SENT_MAP_STORAGE_KEY, JSON.stringify(localSentMap.value))
    }
    showToast(action === 'revoke' ? 'Invitation revoked.' : action === 'activate' ? 'Invitation activated.' : 'New link generated.')
  } catch {
    showToast('Action failed.')
  } finally {
    actioningId.value = ''
    actioningType.value = ''
  }
}

const exportCSV = () => {
  const rows = [['Guest Name', 'Status', 'Sent At', 'RSVP', 'Opened At', 'Token URL']]
  invitations.value.forEach(i => rows.push([
    i.guests?.name || '', i.status,
    i.sent_at || localSentMap.value[i.id] || '',
    i.rsvps?.attendance_status || 'pending',
    i.opened_at || '',
    inviteUrl(i)
  ]))
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n')
  const a = document.createElement('a'); a.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
  a.download = 'invitations.csv'; a.click()
}

onMounted(() => {
  if (import.meta.client) {
    const savedKm = localStorage.getItem(STORAGE_KEY_KM)
    const savedEn = localStorage.getItem(STORAGE_KEY_EN)
    const savedSentMap = localStorage.getItem(SENT_MAP_STORAGE_KEY)
    if (savedKm !== null) telegramTemplateKm.value = savedKm
    if (savedEn !== null) telegramTemplateEn.value = savedEn
    if (savedSentMap) {
      try {
        localSentMap.value = JSON.parse(savedSentMap)
      } catch {
        localSentMap.value = {}
      }
    }
  }
  fetch()
})
</script>

<style scoped>
.input-field { @apply w-full px-3 py-2 rounded-lg border border-[#C9A24A]/40 bg-white focus:outline-none focus:ring-2 focus:ring-[#641D2D]/30 text-sm; }
.btn-secondary { @apply px-4 py-2 rounded-lg bg-[#F7F0E3] text-[#641D2D] font-medium border border-[#C9A24A]/40 hover:bg-[#EDE5D4] transition-colors text-sm; }
.btn-icon { @apply w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F7F0E3] transition-colors text-base disabled:opacity-30; }
.badge-success { @apply inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700; }
.badge-error { @apply inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700; }
.badge-neutral { @apply inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600; }
.toast { @apply fixed bottom-6 right-6 bg-[#641D2D] text-[#F7F0E3] px-4 py-2 rounded-xl shadow-lg text-sm z-50; }
</style>
