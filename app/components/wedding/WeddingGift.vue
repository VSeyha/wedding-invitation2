<template>
  <section class="py-14 px-4 max-w-2xl mx-auto" v-if="activeGiftInfo.enabled !== false">
    <!-- Header Title -->
    <div class="text-center mb-8">
      <div class="text-xs uppercase tracking-widest text-wedding-secondary font-bold mb-3 font-en-heading">
        ចំណងដៃមង្គលការ / WEDDING GIFT
      </div>
      <h2 class="font-khmer-heading text-xl sm:text-2xl text-wedding-heading" style="line-height: 2 !important;">
        ចំណងដៃ និងពរជ័យឌីជីថល
      </h2>
      <div class="flex items-center justify-center gap-2 mt-4 text-wedding-secondary">
        <span class="w-12 h-px bg-wedding-secondary/40"></span>
        <RomdoulFlower :size="20" :glow="true" />
        <span class="w-12 h-px bg-wedding-secondary/40"></span>
      </div>
    </div>

    <!-- Outer Khmer Card Frame with Double Gold Border -->
    <div class="rounded-3xl p-1.5 sm:p-2 bg-gradient-to-b from-[#FAF4EB] via-[#FFFDF9] to-[#F5ECE0] border border-[#C9A24A]/30 shadow-gold-glow relative interactive-card">
      <div class="rounded-[22px] p-6 sm:p-8 bg-[#FFFDF9]/95 border border-[#C9A24A]/40 relative overflow-hidden backdrop-blur-sm text-center">
        <!-- Traditional Corner Khmer Kbach Accents -->
        <div class="absolute top-2.5 left-2.5 select-none pointer-events-none">
          <KhmerKbach :size="24" type="corner" position="top-left" />
        </div>
        <div class="absolute top-2.5 right-2.5 select-none pointer-events-none">
          <KhmerKbach :size="24" type="corner" position="top-right" />
        </div>
        <div class="absolute bottom-2.5 left-2.5 select-none pointer-events-none">
          <KhmerKbach :size="24" type="corner" position="bottom-left" />
        </div>
        <div class="absolute bottom-2.5 right-2.5 select-none pointer-events-none">
          <KhmerKbach :size="24" type="corner" position="bottom-right" />
        </div>

      <!-- Intro Envelope Badge & Message -->
      <div class="mb-8 max-w-lg mx-auto">
        <div class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FAF0E6] border border-[#E5C77A]/60 text-xs font-bold text-wedding-primary mb-3">
          <span>💌</span>
          <span>ស្រោមសំបុត្រចំណងដៃ</span>
        </div>
        <p class="font-khmer-body text-xs sm:text-sm text-wedding-text/80 leading-relaxed">
          {{ activeGiftInfo.message_km || 'សម្រាប់ឯកឧត្តម លោកជំទាវ លោក លោកស្រី និងភ្ញៀវកិត្តិយសទាំងអស់ ដែលមានបំណងចូលរួមចំណងដៃតាមរយៈការស្កេន KHQR ឬផ្ទេរប្រាក់តាមគណនីធនាគារ' }}
        </p>
      </div>

      <!-- KHQR Account Switcher (Visible when a Second KHQR is enabled) -->
      <div v-if="hasSecondaryKhqr" class="flex justify-center mb-5">
        <div class="inline-flex items-center p-1 rounded-full bg-[#FAF0E6] border border-[#E5C77A]/60 shadow-inner gap-1">
          <button
            type="button"
            @click="selectKhqr(0)"
            class="px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer font-khmer-body"
            :class="selectedKhqrIndex === 0
              ? 'bg-wedding-primary text-wedding-bg shadow-sm'
              : 'text-wedding-primary/75 hover:text-wedding-primary'"
          >
            {{ activeGiftInfo.primary_label || activeGiftInfo.bank_name || 'KHQR 1' }}
          </button>
          <button
            type="button"
            @click="selectKhqr(1)"
            class="px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer font-khmer-body"
            :class="selectedKhqrIndex === 1
              ? 'bg-wedding-primary text-wedding-bg shadow-sm'
              : 'text-wedding-primary/75 hover:text-wedding-primary'"
          >
            {{ activeGiftInfo.secondary_qr?.label || activeGiftInfo.secondary_qr?.bank_name || 'KHQR 2' }}
          </button>
        </div>
      </div>

      <!-- KHQR Display Card (Uploaded file already contains KHQR header, name, and QR) -->
      <div class="max-w-[320px] mx-auto mb-8 bg-white/95 rounded-3xl border-2 border-[#E5C77A]/40 shadow-lg p-4 sm:p-5 interactive-card cursor-pointer">
        <!-- The uploaded KHQR Card Image -->
        <div class="w-full rounded-2xl overflow-hidden bg-white shadow-inner border border-gray-100 flex items-center justify-center">
          <img
            v-if="currentKhqrAccount.qr_code_url"
            :src="currentKhqrAccount.qr_code_url"
            alt="KHQR Payment"
            loading="lazy"
            decoding="async"
            class="w-full h-auto object-contain block"
          />
          <!-- Fallback decorative placeholder when no custom QR uploaded yet -->
          <div v-else class="text-center py-10 px-4">
            <div class="text-4xl mb-2 text-[#E1251B]">📱</div>
            <div class="text-xs font-bold text-wedding-primary">KHQR Code</div>
            <div class="text-[10px] text-gray-500 mt-1">Upload QR in Admin Settings</div>
          </div>
        </div>

        <!-- KHQR Footer text -->
        <div class="mt-4 text-[11px] font-bold text-[#C9A24A] flex items-center justify-center gap-1.5 font-khmer-body">
          <span>✦</span>
          <span>ស្កេនទូទាត់តាម KHQR</span>
          <span>✦</span>
        </div>
      </div>

      <!-- Bank Account Information -->
      <div class="max-w-md mx-auto space-y-4">
        <!-- Badge -->
        <div class="inline-block px-3 py-1 rounded-full bg-[#FAF0E6] text-[11px] font-bold uppercase tracking-wider text-wedding-secondary border border-wedding-secondary/30">
          គណនីធនាគារ / BANK ACCOUNT
        </div>

        <!-- Bank & Account Name -->
        <div class="font-khmer-heading text-lg sm:text-xl text-wedding-primary">
          {{ currentKhqrAccount.bank_name || 'ABA Bank' }} ({{ currentKhqrAccount.account_name_km || 'វ៉ែត សីហា & ស ណារី' }})
        </div>

        <!-- Account Number -->
        <div class="font-mono text-2xl sm:text-3xl font-bold tracking-widest text-wedding-heading">
          {{ currentKhqrAccount.account_number || '007 342 922' }}
        </div>

        <!-- Copy Account Number Button -->
        <div class="pt-2">
          <button
            type="button"
            @click="copyAccountNumber"
            class="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-wedding-primary hover:bg-wedding-primary/90 text-wedding-bg font-medium shadow-md transition-all text-xs sm:text-sm font-khmer-body interactive-btn cursor-pointer"
            :class="{ 'ring-4 ring-emerald-400/50 !bg-emerald-700': isCopied }"
          >
            <span>{{ isCopied ? '✨' : '📋' }}</span>
            <span>{{ isCopied ? '✓ បានចម្លងលេខគណនីរួចរាល់!' : `ចម្លងលេខគណនី ${currentKhqrAccount.bank_name || 'ABA'}` }}</span>
          </button>
        </div>

        <!-- Footer Gratitude Message -->
        <p class="text-[11px] sm:text-xs text-wedding-text/70 font-khmer-body pt-4 leading-relaxed italic">
          សូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅបំផុត សម្រាប់ការចូលរួម និងទឹកចិត្តដ៏ថ្លៃថ្លារបស់លោកអ្នក!
        </p>
      </div>
    </div>
  </div>
</section>
</template>

<script setup lang="ts">
import RomdoulFlower from './RomdoulFlower.vue'
import KhmerKbach from './KhmerKbach.vue'
import type { WeddingGiftInfo } from '~~/shared/types/wedding'

const props = defineProps<{
  giftInfo?: WeddingGiftInfo | null
}>()

const isCopied = ref(false)
const selectedKhqrIndex = ref<0 | 1>(0)

const DEFAULT_GIFT_INFO: WeddingGiftInfo = {
  enabled: true,
  qr_code_url: '/images/khqr-default.jpg',
  account_name_en: 'SEYHA VET',
  bank_name: 'ABA Bank',
  account_name_km: 'វ៉ែត សីហា & ស ណារី',
  account_number: '007 342 922',
  message_km: 'សម្រាប់ឯកឧត្តម លោកជំទាវ លោក លោកស្រី និងភ្ញៀវកិត្តិយសទាំងអស់ ដែលមានបំណងចូលរួមចំណងដៃតាមរយៈការស្កេន KHQR ឬផ្ទេរប្រាក់តាមគណនីធនាគារ',
  message_en: 'For guests who wish to send wedding blessings and digital gifts via KHQR or bank transfer.'
}

const activeGiftInfo = computed(() => {
  if (props.giftInfo) {
    return {
      ...DEFAULT_GIFT_INFO,
      ...props.giftInfo
    }
  }
  return DEFAULT_GIFT_INFO
})

const hasSecondaryKhqr = computed(() => {
  const sec = activeGiftInfo.value.secondary_qr
  return Boolean(sec?.enabled && (sec?.qr_code_url || sec?.account_number))
})

const currentKhqrAccount = computed(() => {
  if (selectedKhqrIndex.value === 1 && hasSecondaryKhqr.value && activeGiftInfo.value.secondary_qr) {
    const sec = activeGiftInfo.value.secondary_qr
    return {
      qr_code_url: sec.qr_code_url || '',
      account_name_en: sec.account_name_en || '',
      bank_name: sec.bank_name || '',
      account_name_km: sec.account_name_km || '',
      account_number: sec.account_number || ''
    }
  }
  return {
    qr_code_url: activeGiftInfo.value.qr_code_url,
    account_name_en: activeGiftInfo.value.account_name_en,
    bank_name: activeGiftInfo.value.bank_name,
    account_name_km: activeGiftInfo.value.account_name_km,
    account_number: activeGiftInfo.value.account_number
  }
})

const selectKhqr = (index: 0 | 1) => {
  selectedKhqrIndex.value = index
  isCopied.value = false
}

const copyAccountNumber = async () => {
  const num = currentKhqrAccount.value.account_number || '007 342 922'
  const cleanNum = num.replace(/\s+/g, '')
  try {
    await navigator.clipboard.writeText(cleanNum)
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 3000)
  } catch (err) {
    console.error('Failed to copy account number:', err)
  }
}
</script>
