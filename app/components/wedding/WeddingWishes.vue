<template>
  <section class="py-12 px-4 max-w-xl mx-auto" id="wishes">
    <!-- Section Heading -->
    <div class="text-center mb-6">
      <div class="text-2xl text-wedding-secondary mb-1">🌸</div>
      <h2 class="font-khmer-heading text-xl sm:text-2xl text-wedding-heading">
        {{ t('wishes.title') }}
      </h2>
      <div class="w-24 h-0.5 bg-wedding-secondary mx-auto mt-2 mb-3"></div>
      <p class="text-xs sm:text-sm text-wedding-text/75 font-khmer-body">
        {{ t('wishes.subtitle') }}
      </p>
    </div>

    <!-- Solid Luxury Card (no backdrop-filter to stay crisp on Android Chrome & iOS) -->
    <div class="bg-[#FFFDF9]/95 rounded-3xl p-5 sm:p-7 border-2 border-wedding-secondary/50 shadow-gold-glow space-y-6">
      <!-- 1. Quick-Tap Blessing Presets -->
      <div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-wedding-secondary mb-2">
          {{ t('wishes.quick_presets') }}
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="(preset, idx) in activePresets"
            :key="idx"
            type="button"
            @click="applyPreset(preset)"
            class="px-2.5 py-1 rounded-full bg-[#F7F0E3] hover:bg-wedding-secondary/20 border border-wedding-secondary/35 text-[11px] text-wedding-primary transition-colors cursor-pointer text-left"
          >
            {{ preset }}
          </button>
        </div>
      </div>

      <!-- 2. Write a Wish Form -->
      <form @submit.prevent="submitWish" class="space-y-3 pb-5 border-b border-wedding-secondary/25">
        <div>
          <label class="block text-xs font-semibold text-wedding-primary mb-1">
            {{ t('wishes.your_name') }}
          </label>
          <input
            v-model="senderName"
            type="text"
            maxlength="120"
            required
            :placeholder="t('wishes.name_placeholder')"
            class="w-full px-3.5 py-2 rounded-xl border border-wedding-secondary/45 bg-white text-sm text-wedding-text focus:outline-none focus:ring-2 focus:ring-wedding-secondary/40"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1">
            <label class="text-xs font-semibold text-wedding-primary">
              {{ t('wishes.your_message') }}
            </label>
            <span class="text-[10px] text-wedding-text/50 font-mono">
              {{ message.length }} / 500
            </span>
          </div>
          <textarea
            v-model="message"
            rows="3"
            maxlength="500"
            required
            :placeholder="t('wishes.message_placeholder')"
            class="w-full px-3.5 py-2.5 rounded-xl border border-wedding-secondary/45 bg-white text-sm text-wedding-text leading-relaxed focus:outline-none focus:ring-2 focus:ring-wedding-secondary/40 resize-none"
          ></textarea>
        </div>

        <div class="flex items-center justify-between gap-3 pt-1">
          <p v-if="feedback" class="text-xs font-medium" :class="isError ? 'text-red-600' : 'text-green-700'">
            {{ feedback }}
          </p>
          <span v-else class="text-[11px] text-wedding-text/50">
            {{ t('wishes.public_note') }}
          </span>
          <button
            type="submit"
            :disabled="submitting || !message.trim() || !senderName.trim()"
            class="px-5 py-2.5 rounded-xl bg-wedding-primary text-wedding-bg text-xs sm:text-sm font-bold shadow-md hover:opacity-95 active:scale-95 transition-all cursor-pointer disabled:opacity-45 shrink-0 inline-flex items-center gap-1.5"
          >
            <Send class="w-3.5 h-3.5" />
            <span>{{ submitting ? t('wishes.sending') : t('wishes.send_btn') }}</span>
          </button>
        </div>
      </form>

      <!-- 3. Scrollable Wishes Wall Header -->
      <div>
        <div class="flex items-center justify-between mb-3">
          <div class="flex items-center gap-2">
            <Heart class="w-4 h-4 text-wedding-primary fill-wedding-primary/20" />
            <h3 class="font-khmer-heading text-sm sm:text-base text-wedding-heading">
              {{ t('wishes.wall_title') }}
            </h3>
          </div>
          <span class="px-2.5 py-0.5 rounded-full bg-wedding-primary/10 text-wedding-primary text-[11px] font-bold border border-wedding-secondary/30">
            {{ total }} {{ t('wishes.count_label') }}
          </span>
        </div>

        <!-- Scrollable Box -->
        <div
          ref="wishListRef"
          class="max-h-[360px] overflow-y-auto pr-1 space-y-2.5 wishes-scroll"
        >
          <!-- Loading Skeletons -->
          <template v-if="loading">
            <div
              v-for="n in 3"
              :key="`wish-skel-${n}`"
              class="p-3.5 rounded-2xl border border-wedding-secondary/20 bg-white space-y-2"
            >
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-full shimmer-skeleton"></div>
                <div class="h-3.5 w-28 rounded shimmer-skeleton"></div>
              </div>
              <div class="h-3 w-full rounded shimmer-skeleton"></div>
              <div class="h-3 w-3/4 rounded shimmer-skeleton"></div>
            </div>
          </template>

          <!-- Empty State -->
          <div
            v-else-if="!wishes.length"
            class="py-10 text-center text-xs text-wedding-text/55 bg-[#F7F0E3]/40 rounded-2xl border border-dashed border-wedding-secondary/35"
          >
            <div class="text-2xl mb-1.5">💌</div>
            <p>{{ t('wishes.empty') }}</p>
          </div>

          <!-- Wishes Cards -->
          <template v-else>
            <div
              v-for="w in wishes"
              :key="w.id"
              class="p-3.5 rounded-2xl bg-white border border-wedding-secondary/25 shadow-sm transition-colors hover:border-wedding-secondary/55"
            >
              <div class="flex items-start gap-2.5">
                <div class="w-8 h-8 rounded-full bg-gradient-to-br from-[#641D2D] to-[#8C2B40] text-[#F7F0E3] flex items-center justify-center text-xs font-bold shrink-0 shadow-sm">
                  {{ getInitial(w.guest_name) }}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-bold text-xs sm:text-sm text-wedding-primary truncate">
                      {{ w.guest_name }}
                    </span>
                    <span class="text-[10px] text-wedding-text/45 shrink-0">
                      {{ formatWishDate(w.created_at) }}
                    </span>
                  </div>
                  <p class="text-xs sm:text-[13px] text-wedding-text/85 mt-1 leading-relaxed whitespace-pre-line break-words">
                    {{ w.message }}
                  </p>
                </div>
              </div>
            </div>
          </template>
        </div>

        <!-- 4. Fast Server-Side Pagination Bar -->
        <div
          v-if="totalPages > 1"
          class="mt-4 pt-3 border-t border-wedding-secondary/20 flex items-center justify-between gap-2"
        >
          <button
            type="button"
            @click="goToPage(page - 1)"
            :disabled="page <= 1 || loading"
            class="px-3 py-1.5 rounded-lg border border-wedding-secondary/40 bg-white text-xs font-semibold text-wedding-primary hover:bg-[#F7F0E3] disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>{{ t('wishes.prev') }}</span>
          </button>

          <div class="flex items-center gap-1">
            <button
              v-for="p in visiblePages"
              :key="p"
              type="button"
              @click="goToPage(p)"
              :disabled="loading"
              class="w-7 h-7 rounded-lg text-xs font-bold transition-colors cursor-pointer"
              :class="p === page
                ? 'bg-wedding-primary text-wedding-bg shadow-sm'
                : 'bg-white border border-wedding-secondary/30 text-wedding-primary hover:bg-[#F7F0E3]'"
            >
              {{ p }}
            </button>
          </div>

          <button
            type="button"
            @click="goToPage(page + 1)"
            :disabled="page >= totalPages || loading"
            class="px-3 py-1.5 rounded-lg border border-wedding-secondary/40 bg-white text-xs font-semibold text-wedding-primary hover:bg-[#F7F0E3] disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
          >
            <span>{{ t('wishes.next') }}</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Send, Heart, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import confetti from 'canvas-confetti'

const props = defineProps<{
  token?: string
  guestName?: string
}>()

const { isKhmer, t } = useLocale()

interface WishItem {
  id: string
  guest_name: string
  message: string
  created_at: string
}

const senderName = ref(props.guestName || '')
const message = ref('')
const submitting = ref(false)
const feedback = ref('')
const isError = ref(false)

const wishes = ref<WishItem[]>([])
const loading = ref(true)
const page = ref(1)
const limit = 6
const total = ref(0)
const totalPages = ref(1)
const wishListRef = ref<HTMLElement | null>(null)

watch(() => props.guestName, (val) => {
  if (val && !senderName.value) {
    senderName.value = val
  }
})

const KM_PRESETS = [
  'សូមជូនពរគូស្វាមីភរិយាថ្មី មានសុភមង្គលជារៀងរហូត 💕',
  'សិរីសួស្តី ជ័យមង្គល វិបុលសុខ 🌸✨',
  'សូមឲ្យស្នេហារបស់អ្នកទាំងពីរស្ថិតស្ថេរជាអមតៈ 💍'
]

const EN_PRESETS = [
  'Wishing you a lifetime of love & happiness! 💕',
  'May your marriage be blessed with endless joy! ✨',
  'Congratulations on your beautiful wedding day! 💍'
]

const activePresets = computed(() => (isKhmer.value ? KM_PRESETS : EN_PRESETS))

const applyPreset = (text: string) => {
  message.value = text
}

const visiblePages = computed(() => {
  const maxVisible = 5
  const tp = totalPages.value
  let start = Math.max(1, page.value - Math.floor(maxVisible / 2))
  const end = Math.min(tp, start + maxVisible - 1)
  start = Math.max(1, end - maxVisible + 1)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

const getInitial = (name: string) => {
  const trimmed = (name || '').trim()
  return trimmed ? trimmed.charAt(0).toUpperCase() : '♥'
}

const formatWishDate = (iso: string) => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(isKhmer.value ? 'km-KH' : 'en-US', {
    timeZone: 'Asia/Phnom_Penh',
    month: 'short',
    day: 'numeric'
  })
}

const fetchWishes = async (targetPage = page.value) => {
  loading.value = true
  try {
    const res = await $fetch<any>(`/api/wishes?page=${targetPage}&limit=${limit}`)
    wishes.value = res?.data || []
    total.value = res?.total || 0
    totalPages.value = res?.totalPages || 1
    page.value = res?.page || targetPage
  } catch {
    wishes.value = []
  } finally {
    loading.value = false
  }
}

const goToPage = async (targetPage: number) => {
  if (targetPage < 1 || targetPage > totalPages.value || targetPage === page.value) return
  await fetchWishes(targetPage)
  nextTick(() => {
    wishListRef.value?.scrollTo({ top: 0, behavior: 'smooth' })
  })
}

const submitWish = async () => {
  if (!senderName.value.trim() || !message.value.trim()) return
  submitting.value = true
  feedback.value = ''
  isError.value = false

  try {
    await $fetch('/api/wishes', {
      method: 'POST',
      body: {
        token: props.token || undefined,
        guest_name: senderName.value.trim(),
        message: message.value.trim()
      }
    })
    message.value = ''
    feedback.value = t('wishes.sent_success')
    try {
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.75 },
        colors: ['#E5C77A', '#C9A24A', '#641D2D']
      })
    } catch {
      // Ignore confetti errors
    }
    await fetchWishes(1)
    nextTick(() => {
      wishListRef.value?.scrollTo({ top: 0, behavior: 'smooth' })
    })
  } catch (err: any) {
    isError.value = true
    feedback.value = err?.data?.statusMessage || t('wishes.send_error')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchWishes(1)
})
</script>

<style scoped>
.wishes-scroll::-webkit-scrollbar {
  width: 5px;
}
.wishes-scroll::-webkit-scrollbar-track {
  background: rgba(201, 162, 74, 0.08);
  border-radius: 9999px;
}
.wishes-scroll::-webkit-scrollbar-thumb {
  background: rgba(201, 162, 74, 0.45);
  border-radius: 9999px;
}
</style>
