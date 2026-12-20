<template>
  <div
    class="relative flex justify-center selection:bg-wedding-secondary/30 selection:text-wedding-primary overflow-x-hidden min-h-screen bg-[#140D0A]"
    :class="isKhmer ? 'font-khmer-body' : 'font-en-body'"
  >
    <!-- Unified Dynamic Scenic Backdrop (Edge-to-edge for Desktop & Mobile) -->
    <div class="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <!-- Fullscreen Ambient Backdrop (Gives atmospheric color & depth across widescreen monitors) -->
      <div
        ref="ambientBgRef"
        class="w-full h-full bg-cover bg-center will-change-transform filter sm:blur-[6px] sm:scale-105"
        :style="dynamicBackgroundStyle"
      ></div>

      <!-- Subtle dark overlay (15–20% opacity) for cinematic depth and text contrast -->
      <div class="absolute inset-0 bg-black/[0.22] pointer-events-none"></div>

      <!-- Depth vignette that focuses the eyes on the central invitation -->
      <div
        class="absolute inset-0 pointer-events-none"
        style="background: radial-gradient(ellipse at center, rgba(0,0,0,0) 0%, rgba(0,0,0,0.12) 55%, rgba(0,0,0,0.45) 100%);"
      ></div>

      <!-- Admin Configured Dynamic Overlay Tint (if customized in Admin Portal) -->
      <div
        class="absolute inset-0 transition-opacity duration-500 pointer-events-none"
        :style="backgroundOverlayStyle"
      ></div>
    </div>

    <!-- 2. Desktop Side Ambient Backdrop Overlay (Dim & blur side gutters to highlight the central invitation card) -->
    <div class="fixed inset-0 pointer-events-none z-[1] hidden sm:flex justify-center">
      <!-- Left Gutters Overlay -->
      <div class="flex-1 h-full bg-black/50 backdrop-blur-[4px] transition-all duration-500"></div>
      <!-- Center Invitation Slot Placeholder -->
      <div class="w-full max-w-[480px] sm:max-w-[540px] md:max-w-[580px] h-full pointer-events-none"></div>
      <!-- Right Gutters Overlay -->
      <div class="flex-1 h-full bg-black/50 backdrop-blur-[4px] transition-all duration-500"></div>
    </div>

    <!-- 3. Central Invitation Background Layer (Fitted perfectly to the invitation card column, exactly matching the phone preview) -->
    <div class="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] sm:max-w-[540px] md:max-w-[580px] pointer-events-none z-[2] overflow-hidden">
      <!-- Sharp, perfectly framed background image inside the invitation column -->
      <div
        ref="centerBgRef"
        class="w-full h-full bg-cover bg-center will-change-transform"
        :style="dynamicBackgroundStyle"
      ></div>
      <!-- Subtle internal contrast tint -->
      <div class="absolute inset-0 bg-black/[0.08] pointer-events-none"></div>
    </div>

    <!-- Layer 3.5: Falling Particle Animation (above background layers z-[2], below content cards z-10) -->
    <WeddingCanvasBackground
      v-if="appearanceConfig?.animation_config?.enabled !== false && appearanceConfig?.animation_config?.preset !== 'none'"
      :absolute="false"
      :config="appearanceConfig?.animation_config"
      :theme-colors="appearanceConfig?.theme_config"
    />

    <Transition name="page-fade" mode="out-in">
      <!-- Error State: Invitation Not Found or Revoked -->
      <div
        v-if="errorState"
        key="error"
        class="min-h-screen flex items-center justify-center p-6 text-center relative z-10 w-full"
      >
        <div class="max-w-md w-full khmer-card p-8 rounded-3xl border-2 border-wedding-secondary shadow-gold-glow">
          <div class="text-4xl mb-3">⚠️</div>
          <h1 class="text-xl font-bold text-wedding-primary font-khmer-heading mb-2">
            {{ errorState === 410 ? t('invitation.revoked_title') : t('invitation.not_found_title') }}
          </h1>
          <p class="text-sm text-wedding-text/80 font-khmer-body">
            {{ errorState === 410 ? t('invitation.revoked_desc') : t('invitation.not_found_desc') }}
          </p>
          <button
            v-if="errorState !== 410"
            type="button"
            @click="loadInvitationData"
            class="mt-5 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-wedding-primary text-wedding-bg text-xs font-semibold shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span>↻</span>
            <span>{{ isKhmer ? 'ព្យាយាមម្តងទៀត' : 'Try Again' }}</span>
          </button>
        </div>
      </div>

      <!-- Loading State (Rich Royal Burgundy & Gold background, no image) -->
      <div
        v-else-if="loading"
        key="loading"
        class="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center w-full"
        style="background: radial-gradient(circle at 50% 35%, #5A1727 0%, #340B15 58%, #1A050A 100%);"
      >
        <!-- Soft Golden Ambient Halo behind Card -->
        <div
          class="absolute w-72 h-72 rounded-full pointer-events-none opacity-25 blur-3xl"
          style="background: radial-gradient(circle, #E5C77A 0%, transparent 70%);"
        ></div>

        <div class="relative w-full max-w-[290px] rounded-3xl bg-[#FFFDF9]/95 backdrop-blur-md border border-[#C9A24A]/65 shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_30px_rgba(201,162,74,0.2)] px-7 py-7 flex flex-col items-center overflow-hidden">
          <!-- Subtle Inset Gold Frame -->
          <div class="absolute inset-2 rounded-2xl border border-[#C9A24A]/30 pointer-events-none"></div>

          <!-- 4 Delicate Khmer Kbach Corners -->
          <div class="absolute top-2.5 left-2.5 opacity-75 pointer-events-none"><KhmerKbach :size="14" type="corner" position="top-left" /></div>
          <div class="absolute top-2.5 right-2.5 opacity-75 pointer-events-none"><KhmerKbach :size="14" type="corner" position="top-right" /></div>
          <div class="absolute bottom-2.5 left-2.5 opacity-75 pointer-events-none"><KhmerKbach :size="14" type="corner" position="bottom-left" /></div>
          <div class="absolute bottom-2.5 right-2.5 opacity-75 pointer-events-none"><KhmerKbach :size="14" type="corner" position="bottom-right" /></div>

          <!-- Animated Golden Halo + Romdoul Emblem -->
          <div class="relative w-16 h-16 mb-4 flex items-center justify-center">
            <div
              class="absolute inset-0 rounded-full border-2 border-transparent border-t-[#C9A24A] border-r-[#E5C77A]/60 animate-spin"
              style="animation-duration: 2.2s;"
            ></div>
            <div class="absolute inset-1.5 rounded-full bg-gradient-to-br from-[#FFFDF7] to-[#FAF0DC] border border-[#C9A24A]/35 shadow-inner flex items-center justify-center">
              <RomdoulFlower :size="34" :glow="true" custom-class="animate-pulse" />
            </div>
          </div>

          <!-- Bilingual Royal Loading Text -->
          <div class="font-khmer-heading text-base text-[#641D2D] leading-relaxed">
            {{ t('common.loading') }}
          </div>
          <div class="text-[10px] tracking-[0.22em] text-[#8F6B1E] font-semibold uppercase mt-1">
            Preparing Invitation
          </div>

          <!-- Smooth Gold Shimmer Bar -->
          <div class="mt-4 w-36 h-1 rounded-full bg-[#C9A24A]/20 overflow-hidden relative shimmer-skeleton"></div>
        </div>
      </div>

      <!-- Active Valid Invitation -->
      <div
        v-else
        key="active"
        class="relative z-10 w-full flex justify-center py-0 sm:py-8 min-h-screen"
      >
      <!-- 1. Khmer Royal Seal Opening Envelope (Full Screen on Mobile & Desktop) -->
      <WeddingOpeningAnimation
        v-if="appearanceConfig"
        :key="'invite-opening-' + (appearanceConfig?.opening_animation_config?.style || 'default')"
        :guest-name="invitation?.guest_name || ''"
        :wedding="wedding"
        :appearance="appearanceConfig"
        :absolute="false"
        @opening="onEnvelopeOpening"
        @opened="onEnvelopeOpened"
      />

      <!-- Layer 4: Main invitation content with a completely transparent wrapper -->
      <div
        class="w-full max-w-[480px] sm:max-w-[540px] md:max-w-[580px] relative transition-all duration-700 min-h-screen sm:min-h-0 bg-transparent border-0 shadow-none"
      >
        <!-- 2. Main Invitation Content (Unveiled seamlessly behind animation) -->
        <main
          class="pb-28 relative transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style="isolation: isolate;"
          :class="{
            'opacity-100': isOpening || hasOpened,
            'translate-y-0 scale-100': isOpening && !hasOpened,
            'opacity-0 translate-y-3 scale-[0.985] pointer-events-none': !isOpening && !hasOpened
          }"
        >
          <!-- Hero Section -->
          <div id="sec-hero" class="scroll-reveal revealed scroll-mt-24">
            <WeddingHero :wedding="wedding" />
          </div>

          <!-- Couple Introduction -->
          <div id="sec-couple" class="scroll-reveal reveal-scale scroll-mt-24">
            <WeddingCouple :wedding="wedding" />
          </div>

          <!-- Our Story Timeline -->
          <div id="sec-story" class="scroll-reveal scroll-mt-24">
            <WeddingOurStory :story="wedding?.our_story" />
          </div>

          <!-- Warm Invitation Letter -->
          <div id="sec-message" class="scroll-reveal reveal-scale scroll-mt-24">
            <WeddingMessage :wedding="wedding" />
          </div>

          <!-- Ceremony Programme Timeline -->
          <div id="sec-programme" class="scroll-reveal scroll-mt-24">
            <WeddingProgramme :programmes="programmes" />
          </div>

          <!-- Venue Location & Map -->
          <div id="sec-location" class="scroll-reveal scroll-mt-24">
            <WeddingLocation :wedding="wedding" />
          </div>

          <!-- Photo Gallery -->
          <div id="sec-gallery" class="scroll-reveal reveal-fade scroll-mt-24">
            <WeddingGallery :photos="photos" :config="wedding?.gallery_config" :loading="galleryLoading" />
          </div>

          <!-- Digital Wedding Gift / KHQR -->
          <div id="sec-gift" class="scroll-reveal reveal-scale scroll-mt-24">
            <WeddingGift :gift-info="wedding?.gift_info" />
          </div>

          <!-- RSVP Attendance Form -->
          <div id="sec-rsvp" class="scroll-reveal scroll-mt-24">
            <WeddingRSVP
              :token="token"
              :guest-name="invitation?.guest_name || ''"
              :initial-status="invitation?.rsvp?.status"
              @updated="onRSVPUpdated"
            />
          </div>

          <!-- Wedding Wishes & Blessings Wall -->
          <div id="sec-wishes" class="scroll-reveal scroll-mt-24">
            <WeddingWishes
              :token="token"
              :guest-name="invitation?.guest_name || ''"
            />
          </div>

          <!-- Footer -->
          <footer class="mt-16 text-center text-xs text-wedding-text/60 font-en-heading pb-8 px-4">
            <p class="mb-1">With Love & Gratitude</p>
            <p class="font-bold text-wedding-primary">
              {{ wedding?.groom_name_en }} & {{ wedding?.bride_name_en }}
            </p>
          </footer>
        </main>
      </div>
    </div>
    </Transition>

    <!-- Fixed Screen Controls (Scroll Progress, Music Player, Language Switcher & Scroll-to-Top) -->
    <div
      v-if="!loading && !errorState && (hasOpened || isOpening)"
      class="fixed inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] sm:max-w-[540px] md:max-w-[580px] pointer-events-none z-40"
    >
      <!-- Hairline Royal Gold Scroll Progress Bar -->
      <div class="absolute top-0 inset-x-0 h-[3px] bg-black/5 overflow-hidden">
        <div
          class="h-full bg-gradient-to-r from-[#C9A24A] via-[#F2D58B] to-[#C9A24A] origin-left transition-transform duration-150 ease-out shadow-[0_0_8px_rgba(201,162,74,0.75)]"
          :style="{ transform: `scaleX(${scrollProgress})` }"
        ></div>
      </div>
      <!-- Top-Right Controls: Music Toggle + Language Switcher -->
      <div class="pointer-events-auto absolute top-3.5 right-3.5 sm:top-5 sm:right-5 flex items-center gap-2">
        <!-- Background Wedding Music Toggle -->
        <button
          v-if="musicEnabled"
          type="button"
          @click="toggleMusic"
          :aria-label="isMusicPlaying ? 'Pause wedding music' : 'Play wedding music'"
          :title="isKhmer ? (isMusicPlaying ? 'បិទភ្លេង' : 'បើកភ្លេង') : (isMusicPlaying ? 'Pause music' : 'Play music')"
          class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-md border border-wedding-secondary/60 shadow-md text-xs font-semibold text-wedding-primary transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <span v-if="isMusicPlaying" class="flex items-end gap-[2px] h-3 w-3 justify-center">
            <span class="w-[2px] bg-wedding-secondary rounded-full animate-pulse h-2"></span>
            <span class="w-[2px] bg-wedding-primary rounded-full animate-pulse h-3" style="animation-delay: 150ms;"></span>
            <span class="w-[2px] bg-wedding-secondary rounded-full animate-pulse h-1.5" style="animation-delay: 300ms;"></span>
          </span>
          <svg v-else class="w-3.5 h-3.5 text-wedding-text/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18V5l12-2v13" />
            <circle cx="6" cy="18" r="3" />
            <circle cx="18" cy="16" r="3" />
          </svg>
          <span class="hidden sm:inline">{{ isKhmer ? (isMusicPlaying ? 'ភ្លេង' : 'បើកភ្លេង') : (isMusicPlaying ? 'Playing' : 'Music') }}</span>
        </button>

        <!-- Fixed Top-Right Language Switcher -->
        <button
          type="button"
          @click="toggleLocale"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-md border border-wedding-secondary/60 shadow-md text-xs sm:text-sm font-semibold text-wedding-primary transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer"
          :title="t('common.language')"
        >
          <span class="w-2 h-2 rounded-full bg-wedding-secondary animate-pulse"></span>
          <span>{{ isKhmer ? 'English' : 'ភាសាខ្មែរ' }}</span>
        </button>
      </div>

      <!-- Hidden Background Audio Element -->
      <audio ref="bgAudioRef" :src="musicUrl" loop preload="metadata" class="hidden"></audio>

      <!-- Fixed Bottom-Right Scroll to Top Button (above floating nav bar) -->
      <button
        type="button"
        @click="scrollToTop"
        aria-label="Scroll to top"
        class="absolute bottom-20 right-3.5 sm:bottom-20 sm:right-5 w-10 h-10 rounded-full bg-[#FFFDF9]/95 hover:bg-white backdrop-blur-md border border-wedding-secondary/70 shadow-[0_8px_24px_rgba(100,29,45,0.22)] text-wedding-primary flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] interactive-btn cursor-pointer"
        :class="showScrollTop ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-4 scale-90 pointer-events-none'"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 15l-6-6-6 6" />
        </svg>
      </button>

      <!-- Floating Bottom Invitation Map Navigation Bar -->
      <nav
        aria-label="Invitation sections"
        class="pointer-events-auto absolute bottom-3.5 sm:bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-1.25rem)] sm:w-auto max-w-[440px] sm:max-w-[calc(100%-2rem)] pb-[env(safe-area-inset-bottom)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        :class="hasOpened ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'"
      >
        <div class="flex items-center justify-between sm:justify-center gap-0.5 sm:gap-1 px-1.5 py-1.5 rounded-full bg-[#FFFDF9]/95 backdrop-blur-md border border-wedding-secondary/60 shadow-[0_10px_30px_rgba(100,29,45,0.22)]">
          <button
            v-for="item in navSections"
            :key="item.id"
            type="button"
            @click="scrollToSection(item.id)"
            :aria-label="isKhmer ? item.labelKm : item.labelEn"
            :title="isKhmer ? item.labelKm : item.labelEn"
            class="flex items-center justify-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer shrink-0"
            :class="activeSection === item.id
              ? 'gap-1 sm:gap-1.5 bg-wedding-primary text-wedding-bg px-2.5 sm:px-3 py-1.5 shadow-sm font-semibold'
              : 'gap-0 text-wedding-primary/75 hover:text-wedding-primary hover:bg-wedding-secondary/15 px-1.5 sm:px-2.5 py-1.5'"
          >
            <component :is="item.icon" class="w-3.5 h-3.5 shrink-0" />
            <span
              class="text-[10px] sm:text-[11px] whitespace-nowrap overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              :class="[
                isKhmer ? 'font-khmer-body' : 'font-en-body',
                activeSection === item.id ? 'max-w-[76px] sm:max-w-[90px] opacity-100' : 'max-w-0 opacity-0'
              ]"
            >
              {{ isKhmer ? item.labelKm : item.labelEn }}
            </span>
          </button>
        </div>
      </nav>
    </div>

    <!-- Tactile Royal Click / Tap Golden Sparkle Particles -->
    <div
      v-for="s in clickSparkles"
      :key="s.id"
      class="click-sparkle font-serif"
      :style="{
        left: `${s.x}px`,
        top: `${s.y}px`,
        '--dx': s.dx,
        '--dy': s.dy,
        '--rot': s.rot,
        fontSize: `${s.size}px`,
        color: s.color,
        textShadow: `0 0 8px ${s.color}`
      }"
    >
      {{ s.symbol }}
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: false
})

import WeddingCanvasBackground from '~~/app/components/wedding/WeddingCanvasBackground.vue'
import WeddingOpeningAnimation from '~~/app/components/wedding/WeddingOpeningAnimation.vue'
import WeddingHero from '~~/app/components/wedding/WeddingHero.vue'
import WeddingRSVP from '~~/app/components/wedding/WeddingRSVP.vue'
import WeddingWishes from '~~/app/components/wedding/WeddingWishes.vue'
import RomdoulFlower from '~~/app/components/wedding/RomdoulFlower.vue'
import KhmerKbach from '~~/app/components/wedding/KhmerKbach.vue'

// Lazy-load below-the-fold components to reduce initial page bundle size and speed up FCP/LCP
const WeddingCouple = defineAsyncComponent(() => import('~~/app/components/wedding/WeddingCouple.vue'))
const WeddingOurStory = defineAsyncComponent(() => import('~~/app/components/wedding/WeddingOurStory.vue'))
const WeddingMessage = defineAsyncComponent(() => import('~~/app/components/wedding/WeddingMessage.vue'))
const WeddingProgramme = defineAsyncComponent(() => import('~~/app/components/wedding/WeddingProgramme.vue'))
const WeddingLocation = defineAsyncComponent(() => import('~~/app/components/wedding/WeddingLocation.vue'))
const WeddingGallery = defineAsyncComponent(() => import('~~/app/components/wedding/WeddingGallery.vue'))
const WeddingGift = defineAsyncComponent(() => import('~~/app/components/wedding/WeddingGift.vue'))

import { formatKhmerDate, formatEnglishDate, formatKhmerTime } from '~~/app/utils/date'
import { PRESET_BACKGROUNDS } from '~~/shared/types/appearance'
import { Home, Heart, CalendarClock, MapPin, Images, Gift, MailCheck, MessageSquareHeart } from 'lucide-vue-next'

import type { WeddingSettings } from '~~/shared/types/wedding'
import type { WeddingProgramme as ProgrammeType, WeddingPhoto } from '~~/shared/types/programme'
import type { PublicInvitationData } from '~~/shared/types/invitation'
import type { WeddingAppearance } from '~~/shared/types/appearance'

const route = useRoute()
const runtimeConfig = useRuntimeConfig()
const requestUrl = useRequestURL()
const { isKhmer, toggleLocale, t } = useLocale()
const { applyThemeColors } = useWeddingAppearance()

const token = computed(() => (route.params.uuid as string) || '')
const loading = ref(true)
const galleryLoading = ref(true)
const errorState = ref<number | null>(null)
const isOpening = ref(false)
const hasOpened = ref(false)

// SSR-friendly prefetch so Telegram / Facebook / Messenger link previews receive dynamic guest & wedding metadata
const { data: ssrMetaData } = await useAsyncData(
  () => `invite-meta-${token.value}`,
  async () => {
    if (!token.value) return { invitation: null, wedding: null }
    const [invRes, wedRes] = await Promise.all([
      $fetch<any>(`/api/invitations/${token.value}?preview=1`).catch(() => null),
      $fetch<any>('/api/wedding').catch(() => null)
    ])
    return {
      invitation: invRes?.data || null,
      wedding: wedRes?.data || null
    }
  }
)

const invitation = ref<PublicInvitationData | null>(ssrMetaData.value?.invitation || null)
const wedding = ref<WeddingSettings | null>(ssrMetaData.value?.wedding || null)
const programmes = ref<ProgrammeType[]>([])
const photos = ref<WeddingPhoto[]>([])
const appearanceConfig = ref<WeddingAppearance | null>(null)

const siteOrigin = computed(() => {
  const configured = ((runtimeConfig.public.siteUrl as string) || '').replace(/\/+$/, '')
  if (configured && !configured.includes('localhost')) return configured
  return requestUrl.origin || configured || ''
})

const seoCoupleEn = computed(() => {
  const w = wedding.value || ssrMetaData.value?.wedding
  if (w?.groom_name_en && w?.bride_name_en) return `${w.groom_name_en} & ${w.bride_name_en}`
  return 'Vet Seyha & Sar Nary'
})

const seoCoupleKm = computed(() => {
  const w = wedding.value || ssrMetaData.value?.wedding
  if (w?.groom_name_km && w?.bride_name_km) return `${w.groom_name_km} & ${w.bride_name_km}`
  return 'វ៉េត សីហា & ស ណារី'
})

const seoGuestName = computed(() => invitation.value?.guest_name || ssrMetaData.value?.invitation?.guest_name || '')

const seoTitle = computed(() => {
  if (seoGuestName.value) {
    return `សូមគោរពអញ្ជើញ ${seoGuestName.value} | ${seoCoupleEn.value}`
  }
  return `សិរីមង្គលអាពាហ៍ពិពាហ៍ — ${seoCoupleEn.value}`
})

const seoDescription = computed(() => {
  const w = wedding.value || ssrMetaData.value?.wedding
  const guest = seoGuestName.value || 'ភ្ញៀវកិត្តិយស'
  const dateKm = formatKhmerDate(w?.wedding_date)
  const timeKm = formatKhmerTime(w?.wedding_date)
  const venue = w?.venue_name_km || w?.venue_name_en || 'The Premier Centre Sen Sok'
  return `សូមគោរពអញ្ជើញ ${guest} ចូលរួមក្នុងពិធីមង្គលការរបស់ ${seoCoupleKm.value} (${seoCoupleEn.value}) នា${dateKm} ${timeKm} នៅ ${venue}។`
})

const seoImage = computed(() => {
  const w = wedding.value || ssrMetaData.value?.wedding
  const raw = w?.og_image_url || w?.groom_photo_url || w?.bride_photo_url || '/images/backgrounds/royal-floral-arch.jpg'
  if (/^https?:\/\//i.test(raw)) return raw
  return siteOrigin.value ? `${siteOrigin.value}${raw.startsWith('/') ? '' : '/'}${raw}` : raw
})

const seoUrl = computed(() => {
  return siteOrigin.value ? `${siteOrigin.value}/invite/${token.value}` : `/invite/${token.value}`
})

useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogType: 'website',
  ogSiteName: 'Khmer Wedding Invitation',
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogImage: seoImage,
  ogUrl: seoUrl,
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription,
  twitterImage: seoImage
})

// Apply theme CSS variables directly to :root
watch(
  () => appearanceConfig.value?.theme_config,
  (c) => {
    if (c) applyThemeColors(c)
  },
  { immediate: true }
)

// Direct DOM style lock for foolproof cross-browser scroll prevention (iOS Safari / Mobile Chrome)
watch(
  hasOpened,
  (opened) => {
    if (!import.meta.client) return
    if (opened) {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
      document.body.style.height = ''
      document.documentElement.style.height = ''
      document.body.style.touchAction = ''
      document.body.classList.remove('overflow-hidden', 'h-screen', 'touch-none', 'select-none')
      document.documentElement.classList.remove('overflow-hidden', 'h-screen')
    } else {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
      document.body.style.height = '100%'
      document.documentElement.style.height = '100%'
      document.body.style.touchAction = 'none'
    }
  },
  { immediate: true }
)

// Damped scroll tracking for silky smooth GPU-only zoom (zero Vue re-render overhead)
const ambientBgRef = ref<HTMLElement | null>(null)
const centerBgRef = ref<HTMLElement | null>(null)
const targetScrollProgress = ref(0)
const scrollProgress = ref(0)
const showScrollTop = ref(false)
const activeSection = ref('sec-hero')
let lockScrollSpyUntil = 0

const navSections = computed(() => {
  const items = [
    { id: 'sec-hero', labelKm: 'ដើម', labelEn: 'Top', icon: Home },
    { id: 'sec-couple', labelKm: 'គូស្វាមី', labelEn: 'Couple', icon: Heart }
  ]
  if (programmes.value.length > 0) {
    items.push({ id: 'sec-programme', labelKm: 'កម្មវិធី', labelEn: 'Schedule', icon: CalendarClock })
  }
  items.push({ id: 'sec-location', labelKm: 'ទីតាំង', labelEn: 'Map', icon: MapPin })
  if (photos.value.length > 0) {
    items.push({ id: 'sec-gallery', labelKm: 'រូបភាព', labelEn: 'Gallery', icon: Images })
  }
  if (wedding.value?.gift_info?.enabled !== false) {
    items.push({ id: 'sec-gift', labelKm: 'ចំណងដៃ', labelEn: 'Gift', icon: Gift })
  }
  items.push({ id: 'sec-rsvp', labelKm: 'បញ្ជាក់', labelEn: 'RSVP', icon: MailCheck })
  items.push({ id: 'sec-wishes', labelKm: 'ជូនពរ', labelEn: 'Wishes', icon: MessageSquareHeart })
  return items
})

const scrollToSection = (id: string) => {
  if (!import.meta.client) return
  const el = document.getElementById(id)
  if (!el) return
  activeSection.value = id
  lockScrollSpyUntil = performance.now() + 700
  const topOffset = window.innerWidth < 640 ? 96 : 80
  const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - topOffset)
  window.scrollTo({ top: targetY, behavior: 'smooth' })
  setTimeout(() => revealVisibleSections(), 350)
}

const updateActiveSection = () => {
  if (!import.meta.client || performance.now() < lockScrollSpyUntil) return
  const anchorY = window.innerHeight * 0.35
  let current = navSections.value[0]?.id || 'sec-hero'
  for (const item of navSections.value) {
    const el = document.getElementById(item.id)
    if (!el) continue
    const rect = el.getBoundingClientRect()
    if (rect.top <= anchorY) {
      current = item.id
    }
  }
  activeSection.value = current
}
let smoothProgress = 0
let lastRafTime = 0
let dampingRafId: number | null = null
let observer: IntersectionObserver | null = null

const computeZoomScale = (progress: number): number => {
  const bg = appearanceConfig.value?.background_config
  if (bg && bg.type !== 'preset' && bg.type !== 'image') return 1
  if (bg?.scroll_zoom === false) return 1.02

  const effect = bg?.zoom_effect || 'zoom-in'
  if (effect === 'zoom-out') {
    return 1.10 - progress * 0.10
  }
  if (effect === 'breathe') {
    return 1.02 + (1 - Math.cos(progress * Math.PI * 2)) * 0.04
  }
  // Default: 'zoom-in'
  return 1.0 + progress * 0.10
}

const applyBackgroundZoomTransform = (progress: number) => {
  const scale = computeZoomScale(progress)
  const s = scale.toFixed(6)
  const transform = `scale3d(${s}, ${s}, 1)`
  if (ambientBgRef.value) ambientBgRef.value.style.transform = transform
  if (centerBgRef.value) centerBgRef.value.style.transform = transform
}

const updateSmoothScroll = (now: number) => {
  const dt = lastRafTime ? Math.min((now - lastRafTime) / 1000, 0.05) : 0.016
  lastRafTime = now

  // Frame-rate-independent exponential smoothing (silky across 60Hz / 90Hz / 120Hz)
  const alpha = 1 - Math.exp(-5.5 * dt)
  const dProgress = targetScrollProgress.value - smoothProgress
  smoothProgress += dProgress * alpha

  applyBackgroundZoomTransform(smoothProgress)

  if (Math.abs(dProgress) < 0.00005) {
    smoothProgress = targetScrollProgress.value
    applyBackgroundZoomTransform(smoothProgress)
    dampingRafId = null
    lastRafTime = 0
    return
  }

  dampingRafId = requestAnimationFrame(updateSmoothScroll)
}

const revealVisibleSections = () => {
  if (!import.meta.client) return
  const triggerBottom = window.innerHeight * 0.96
  document.querySelectorAll('.scroll-reveal:not(.revealed)').forEach((el) => {
    const rect = el.getBoundingClientRect()
    if (rect.top <= triggerBottom) {
      el.classList.add('revealed')
      observer?.unobserve(el)
    }
  })
}

const handleScroll = () => {
  if (!import.meta.client) return

  const y = window.scrollY || document.documentElement.scrollTop
  showScrollTop.value = y > 280
  const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
  const progress = Math.min(Math.max(y / max, 0), 1)
  targetScrollProgress.value = progress
  scrollProgress.value = progress

  revealVisibleSections()
  updateActiveSection()

  if (!dampingRafId) {
    lastRafTime = performance.now()
    dampingRafId = requestAnimationFrame(updateSmoothScroll)
  }
}

const scrollToTop = () => {
  if (!import.meta.client) return
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const setupScrollReveal = () => {
  if (!import.meta.client || typeof IntersectionObserver === 'undefined') return

  if (observer) observer.disconnect()

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed')
          observer?.unobserve(entry.target)
        }
      })
    },
    {
      threshold: 0.04,
      rootMargin: '0px 0px -24px 0px'
    }
  )

  nextTick(() => {
    revealVisibleSections()
    document.querySelectorAll('.scroll-reveal:not(.revealed)').forEach((el) => {
      observer?.observe(el)
    })
  })
}

const onEnvelopeOpening = () => {
  isOpening.value = true
  hasOpened.value = true
  nextTick(() => {
    setupScrollReveal()
    startBackgroundMusic()
  })
}

const onEnvelopeOpened = () => {
  isOpening.value = false
  hasOpened.value = true
  nextTick(() => {
    setupScrollReveal()
    startBackgroundMusic()
  })
}

// Background Wedding Music Player state & controls
const bgAudioRef = ref<HTMLAudioElement | null>(null)
const isMusicPlaying = ref(false)
const isMusicMuted = ref(false)
let wasPlayingBeforeHide = false

const musicEnabled = computed(() => (appearanceConfig.value?.opening_animation_config as any)?.music_enabled !== false)
const musicUrl = computed(() => (appearanceConfig.value?.opening_animation_config as any)?.music_url || '/audio/nissai.m4a')

const startBackgroundMusic = () => {
  if (!import.meta.client || !musicEnabled.value || isMusicMuted.value) return
  const audio = bgAudioRef.value
  if (!audio || isMusicPlaying.value) return

  audio.volume = 0.35
  audio.loop = true
  audio.play()
    .then(() => {
      isMusicPlaying.value = true
    })
    .catch(() => {
      // Browser blocked autoplay before user gesture; guest can tap Music button
      isMusicPlaying.value = false
    })
}

const toggleMusic = () => {
  if (!import.meta.client) return
  const audio = bgAudioRef.value
  if (!audio) return

  if (isMusicPlaying.value) {
    audio.pause()
    isMusicPlaying.value = false
    isMusicMuted.value = true
  } else {
    isMusicMuted.value = false
    startBackgroundMusic()
  }
}

const handleVisibilityChange = () => {
  const audio = bgAudioRef.value
  if (!audio) return
  if (document.hidden) {
    wasPlayingBeforeHide = isMusicPlaying.value
    if (isMusicPlaying.value) {
      audio.pause()
      isMusicPlaying.value = false
    }
  } else if (wasPlayingBeforeHide && !isMusicMuted.value) {
    wasPlayingBeforeHide = false
    startBackgroundMusic()
  }
}

const bgImageUrl = computed(() => {
  const bg = appearanceConfig.value?.background_config
  if (!bg) return '/images/backgrounds/angkor-wat.png'
  if (bg.type === 'none') return ''
  if (bg.type === 'image' && bg.image_url) return bg.image_url
  if (bg.preset_name && PRESET_BACKGROUNDS[bg.preset_name]?.image_url) {
    return PRESET_BACKGROUNDS[bg.preset_name].image_url
  }
  if (bg.type === 'preset') {
    return PRESET_BACKGROUNDS['angkor-wat']?.image_url || '/images/backgrounds/angkor-wat.png'
  }
  return '/images/backgrounds/angkor-wat.png'
})

const dynamicBackgroundStyle = computed(() => {
  const bg = appearanceConfig.value?.background_config
  const c = appearanceConfig.value?.theme_config

  if (!bg || bg.type === 'preset' || bg.type === 'image') {
    let imgUrl = bg?.image_url
    if (!imgUrl && bg?.preset_name && PRESET_BACKGROUNDS[bg.preset_name]) {
      imgUrl = PRESET_BACKGROUNDS[bg.preset_name].image_url
    }
    if (!imgUrl) {
      imgUrl = PRESET_BACKGROUNDS['angkor-wat']?.image_url || '/images/backgrounds/angkor-wat.png'
    }

    const opacity = bg?.opacity ?? 1
    const initialScale = computeZoomScale(smoothProgress).toFixed(6)

    return {
      backgroundImage: `url(${imgUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      opacity,
      transform: `scale3d(${initialScale}, ${initialScale}, 1)`
    }
  }

  if (bg.type === 'solid') {
    return {
      backgroundColor: bg.overlay_color || c?.bg || 'var(--wedding-bg, #F7F0E3)'
    }
  }

  if (bg.type === 'gradient') {
    const dir = bg.gradient_direction || 'to bottom'
    const from = bg.gradient_from || c?.bg || '#F7F0E3'
    const to = bg.gradient_to || c?.primary || '#641D2D'
    return {
      background: `linear-gradient(${dir}, ${from}, ${to})`,
      opacity: bg.opacity ?? 0.85
    }
  }

  return {
    backgroundColor: c?.bg || 'var(--wedding-bg, #F7F0E3)'
  }
})

const backgroundOverlayStyle = computed(() => {
  const bg = appearanceConfig.value?.background_config
  const color = bg?.overlay_color || '#000000'
  const opacity = bg?.overlay_opacity ?? 0
  return {
    backgroundColor: color,
    opacity
  }
})


const loadInvitationData = async () => {
  loading.value = true
  galleryLoading.value = true
  errorState.value = null

  // Fetch below-the-fold data in parallel without blocking the opening screen
  $fetch<any>('/api/programmes')
    .then((progRes) => {
      if (progRes?.data) programmes.value = progRes.data
    })
    .catch(() => null)

  $fetch<any>(`/api/gallery?t=${Date.now()}`)
    .then((galRes) => {
      if (galRes?.data) photos.value = galRes.data
    })
    .catch(() => null)
    .finally(() => {
      galleryLoading.value = false
    })

  try {
    const [invRes, wedRes, appRes] = await Promise.all([
      $fetch<any>(`/api/invitations/${token.value}`).catch((e) => {
        errorState.value = e.statusCode || 404
        return null
      }),
      $fetch<any>(`/api/wedding?t=${Date.now()}`).catch(() => null),
      $fetch<any>(`/api/appearance?t=${Date.now()}`).catch(() => null)
    ])

    if (invRes?.data) invitation.value = invRes.data
    if (wedRes?.data) wedding.value = wedRes.data
    if (appRes?.data) {
      appearanceConfig.value = appRes.data
      if (appRes.data.theme_config) {
        applyThemeColors(appRes.data.theme_config)
      }
      const animStyle = appRes.data.opening_animation_config?.style
      if (animStyle === 'none' || animStyle === 'direct') {
        hasOpened.value = true
        isOpening.value = false
      }
    }
  } catch (err: any) {
    console.error('Failed to load invitation:', err)
    errorState.value = 500
  } finally {
    loading.value = false
    nextTick(() => {
      setupScrollReveal()
    })
  }
}

const onRSVPUpdated = (status: 'attending' | 'not_attending') => {
  if (invitation.value) {
    invitation.value.rsvp = {
      status,
      submitted_at: new Date().toISOString()
    }
  }
}

// Tactile Royal Click / Tap Sparkle Burst Logic
interface ClickSparkle {
  id: number
  x: number
  y: number
  dx: string
  dy: string
  rot: string
  size: number
  color: string
  symbol: string
}

const clickSparkles = ref<ClickSparkle[]>([])
let sparkleIdCounter = 0
let lastSparkleTime = 0

const triggerSparkleBurst = (x: number, y: number) => {
  const nowTime = performance.now()
  if (nowTime - lastSparkleTime < 90) return
  lastSparkleTime = nowTime

  const colors = ['#E5C77A', '#C9A24A', '#FFFDF9', '#FFD700', '#F687B3']
  const symbols = ['✦', '✨', '•', '✧', '🌸', '❖']
  const count = 6

  const newParticles: ClickSparkle[] = []
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6
    const distance = 22 + Math.random() * 32
    const dx = `${Math.cos(angle) * distance}px`
    const dy = `${Math.sin(angle) * distance}px`
    const rot = `${Math.floor((Math.random() - 0.5) * 180)}deg`
    const size = Math.floor(10 + Math.random() * 7)
    const color = colors[Math.floor(Math.random() * colors.length)]
    const symbol = symbols[Math.floor(Math.random() * symbols.length)]
    const id = ++sparkleIdCounter

    newParticles.push({ id, x, y, dx, dy, rot, size, color, symbol })
  }

  clickSparkles.value.push(...newParticles)

  setTimeout(() => {
    const ids = new Set(newParticles.map((p) => p.id))
    clickSparkles.value = clickSparkles.value.filter((p) => !ids.has(p.id))
  }, 680)
}

const onGlobalClick = (e: MouseEvent) => {
  const target = e.target as HTMLElement | null
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
    return
  }
  triggerSparkleBurst(e.clientX, e.clientY)
}

onMounted(() => {
  loadInvitationData()
  if (import.meta.client) {
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('click', onGlobalClick, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)
    dampingRafId = requestAnimationFrame(updateSmoothScroll)
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.body.style.overflow = ''
    document.documentElement.style.overflow = ''
    document.body.style.height = ''
    document.documentElement.style.height = ''
    document.body.style.touchAction = ''
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('click', onGlobalClick)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    if (bgAudioRef.value) {
      bgAudioRef.value.pause()
      isMusicPlaying.value = false
    }
    if (observer) observer.disconnect()
    if (dampingRafId) cancelAnimationFrame(dampingRafId)
  }
})
</script>
