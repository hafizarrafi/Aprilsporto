<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
    ArrowLeft,
    Check,
    ChevronLeft,
    ChevronRight,
    Moon,
    Printer,
    Sun,
    X,
} from '@lucide/vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { useAppearance } from '@/composables/useAppearance';
import type { Lang } from '@/data/portfolio';
import { thesisData, type ThesisFigure } from '@/data/thesis';

const { appearance, updateAppearance } = useAppearance();

const getInitialLang = (): Lang => {
    if (typeof window === 'undefined') return 'id';
    const saved = window.localStorage.getItem('aprilsporto-lang');
    return saved === 'en' ? 'en' : 'id';
};

const lang = ref<Lang>(getInitialLang());
const setLang = (next: Lang) => {
    lang.value = next;
    if (typeof window !== 'undefined') {
        window.localStorage.setItem('aprilsporto-lang', next);
    }
};

const t = computed(() => thesisData[lang.value]);
const isDark = computed(() => {
    if (appearance.value === 'dark') return true;
    if (appearance.value === 'light') return false;
    return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
});

const toggleTheme = () => updateAppearance(isDark.value ? 'light' : 'dark');
const printPage = () => window.print();

const lightboxItems = ref<ThesisFigure[]>([]);
const lightboxIndex = ref<number | null>(null);
const activeFigure = computed(() =>
    lightboxIndex.value !== null ? lightboxItems.value[lightboxIndex.value] ?? null : null,
);

const openLightbox = (items: ThesisFigure[], index: number) => {
    lightboxItems.value = items;
    lightboxIndex.value = index;
};
const closeLightbox = () => {
    lightboxIndex.value = null;
};
const prevFigure = () => {
    if (lightboxIndex.value === null || lightboxItems.value.length === 0) return;
    lightboxIndex.value = (lightboxIndex.value - 1 + lightboxItems.value.length) % lightboxItems.value.length;
};
const nextFigure = () => {
    if (lightboxIndex.value === null || lightboxItems.value.length === 0) return;
    lightboxIndex.value = (lightboxIndex.value + 1) % lightboxItems.value.length;
};

let revealObserver: IntersectionObserver | null = null;
const setupRevealObserver = () => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
        document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
        return;
    }
    revealObserver?.disconnect();
    revealObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver?.unobserve(entry.target);
                }
            }
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );
    document.querySelectorAll('[data-reveal]').forEach((el) => {
        if (!el.classList.contains('is-visible')) revealObserver?.observe(el);
    });
};

const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeLightbox();
    if (lightboxIndex.value !== null && e.key === 'ArrowLeft') prevFigure();
    if (lightboxIndex.value !== null && e.key === 'ArrowRight') nextFigure();
};

onMounted(() => {
    window.addEventListener('keydown', onKeyDown);
    nextTick(setupRevealObserver);
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeyDown);
    revealObserver?.disconnect();
});
</script>

<template>
    <Head :title="`${t.nav.overview} — Aprilia Dwi Nadiana, S.Tr.Kes`" />

    <div class="font-apple min-h-screen bg-white text-[#1d1d1f] antialiased selection:bg-[#0071e3]/15 selection:text-[#0071e3] dark:bg-black dark:text-[#f5f5f7] dark:selection:bg-[#0a84ff]/25">
        <!-- Sticky 52px Topbar -->
        <header class="no-print sticky top-0 z-40 border-b border-black/[0.08] bg-white/85 backdrop-blur-md dark:border-white/[0.1] dark:bg-black/80">
            <div class="mx-auto flex h-[52px] max-w-[980px] items-center justify-between gap-4 px-5 sm:px-8">
                <Link
                    href="/"
                    class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-[#0071e3] transition hover:opacity-80 dark:text-[#0a84ff]"
                >
                    <ArrowLeft class="h-4 w-4" />
                    <span>{{ t.backLabel }}</span>
                </Link>

                <nav class="hidden items-center gap-6 md:flex">
                    <a
                        v-for="(label, key) in t.nav"
                        :key="key"
                        :href="`#${key}`"
                        class="whitespace-nowrap text-[12px] font-medium text-[#6e6e73] transition hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white"
                    >
                        {{ label }}
                    </a>
                </nav>

                <div class="flex shrink-0 items-center gap-2">
                    <div class="inline-flex rounded-lg bg-[#f5f5f7] p-0.5 text-[11px] font-semibold dark:bg-[#1c1c1e]">
                        <button
                            type="button"
                            class="rounded-md px-2 py-1 transition"
                            :class="lang === 'id' ? 'bg-white text-[#1d1d1f] shadow-xs dark:bg-[#3a3a3c] dark:text-white' : 'text-[#6e6e73] dark:text-[#98989d]'"
                            @click="setLang('id')"
                        >
                            ID
                        </button>
                        <button
                            type="button"
                            class="rounded-md px-2 py-1 transition"
                            :class="lang === 'en' ? 'bg-white text-[#1d1d1f] shadow-xs dark:bg-[#3a3a3c] dark:text-white' : 'text-[#6e6e73] dark:text-[#98989d]'"
                            @click="setLang('en')"
                        >
                            EN
                        </button>
                    </div>

                    <button
                        type="button"
                        class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#f5f5f7] text-[#1d1d1f] transition hover:bg-[#e8e8ed] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:hover:bg-[#2c2c2e]"
                        aria-label="Toggle theme"
                        @click="toggleTheme"
                    >
                        <Sun v-if="isDark" class="h-3.5 w-3.5" />
                        <Moon v-else class="h-3.5 w-3.5" />
                    </button>

                    <button
                        type="button"
                        class="inline-flex h-7 items-center gap-1.5 rounded-lg bg-[#1d1d1f] px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#333336] dark:bg-[#f5f5f7] dark:text-[#1d1d1f] dark:hover:bg-white"
                        @click="printPage"
                    >
                        <Printer class="h-3 w-3" />
                        <span>PDF</span>
                    </button>
                </div>
            </div>
        </header>

        <main class="mx-auto max-w-[980px] space-y-20 px-5 py-12 sm:px-8 sm:py-16">
            <!-- 1. HERO & EXECUTIVE OUTLINE -->
            <section id="overview" class="scroll-mt-20">
                <div data-reveal class="reveal">
                    <div class="text-[12px] font-semibold text-[#0071e3] dark:text-[#0a84ff]">
                        {{ t.eyebrow }}
                    </div>
                    <h1 class="mt-2.5 max-w-4xl text-3xl font-bold tracking-[-0.025em] sm:text-[40px] sm:leading-[1.12]">
                        {{ t.title }}
                    </h1>
                    <div class="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
                        <span>{{ t.meta.author }}</span>
                        <span>· {{ t.meta.institution }}</span>
                        <span>· {{ t.meta.period }}</span>
                        <span>· {{ t.meta.lab }}</span>
                    </div>
                    <div class="mt-1.5 text-[12px] text-[#86868b]">
                        {{ t.meta.advisors }} · {{ t.meta.ethics }}
                    </div>
                </div>

                <!-- 4-KPI Hairline Strip -->
                <div class="mt-10 grid grid-cols-2 gap-6 border-y border-black/[0.08] py-6 sm:grid-cols-4 dark:border-white/[0.1]">
                    <div
                        v-for="(kpi, idx) in t.kpis"
                        :key="kpi.label"
                        data-reveal
                        :class="`reveal reveal-delay-${idx + 1}`"
                    >
                        <div class="tabular-nums text-[22px] font-bold tracking-tight text-[#1d1d1f] dark:text-white">
                            {{ kpi.value }}
                        </div>
                        <div class="mt-1 text-[13px] font-semibold">{{ kpi.label }}</div>
                        <div class="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#98989d]">{{ kpi.sub }}</div>
                    </div>
                </div>

                <!-- Executive Outline -->
                <div data-reveal class="reveal mt-10 grid gap-6 md:grid-cols-[0.36fr_1fr]">
                    <h2 class="text-[18px] font-bold tracking-tight">{{ t.overviewTitle }}</h2>
                    <div class="space-y-4 text-[15px] leading-relaxed text-[#424245] dark:text-[#d2d2d7]">
                        <p v-for="(para, i) in t.overviewParagraphs" :key="i">{{ para }}</p>
                    </div>
                </div>

                <!-- 5-Step Methodology Pipeline -->
                <div data-reveal class="reveal-pop mt-12 rounded-xl border border-black/[0.08] bg-[#f5f5f7] p-6 sm:p-7 dark:border-white/[0.1] dark:bg-[#1c1c1e]">
                    <h2 class="text-[16px] font-bold tracking-tight">{{ t.methodTitle }}</h2>
                    <p class="mt-1 text-[13.5px] text-[#6e6e73] dark:text-[#a1a1a6]">{{ t.methodDesc }}</p>
                    <div class="mt-6 grid gap-5 border-t border-black/[0.08] pt-5 sm:grid-cols-2 lg:grid-cols-5 dark:border-white/[0.1]">
                        <div v-for="step in t.methods" :key="step.num">
                            <div class="tabular-nums text-[12px] font-bold text-[#0071e3] dark:text-[#0a84ff]">{{ step.num }}</div>
                            <h3 class="mt-1 text-[13.5px] font-semibold">{{ step.title }}</h3>
                            <p class="mt-1 text-[12.5px] leading-relaxed text-[#6e6e73] dark:text-[#98989d]">{{ step.desc }}</p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- 2. QUANTITATIVE RESULTS & CHARACTERIZATION -->
            <section id="results" class="scroll-mt-20">
                <div data-reveal class="reveal mb-8 max-w-2xl">
                    <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">{{ t.resultsTitle }}</h2>
                    <p class="mt-2 text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">{{ t.resultsDesc }}</p>
                </div>

                <!-- Abundance Bar + Table + Kruskal-Wallis -->
                <div class="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
                    <div data-reveal class="reveal-pop rounded-xl border border-black/[0.08] bg-[#f5f5f7] p-6 dark:border-white/[0.1] dark:bg-[#1c1c1e]">
                        <div class="flex items-baseline justify-between gap-2">
                            <h3 class="text-[16px] font-semibold">{{ t.abundanceTitle }}</h3>
                            <span class="text-[12px] text-[#6e6e73] dark:text-[#98989d]">{{ t.abundanceUnit }}</span>
                        </div>

                        <!-- Visual Mean Bars -->
                        <div class="mt-5 space-y-3.5">
                            <div v-for="row in t.abundanceRows" :key="row.landUse">
                                <div class="flex items-baseline justify-between text-[13px]">
                                    <span class="font-medium">{{ row.landUse }}</span>
                                    <span class="tabular-nums font-semibold">{{ row.mean.toFixed(2) }} ± {{ row.sd.toFixed(2) }}</span>
                                </div>
                                <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.1]">
                                    <div
                                        class="h-full rounded-full bg-[#0071e3] transition-all duration-700 dark:bg-[#0a84ff]"
                                        :style="{ width: `${Math.round((row.mean / 140) * 100)}%` }"
                                    />
                                </div>
                            </div>
                        </div>

                        <!-- Compact Table 5.1 -->
                        <div class="mt-6 overflow-x-auto border-t border-black/[0.08] pt-4 dark:border-white/[0.1]">
                            <table class="w-full text-left text-[12.5px]">
                                <thead>
                                    <tr class="text-[#6e6e73] dark:text-[#98989d]">
                                        <th class="pb-2 font-medium">{{ t.abundanceHeaders.landUse }}</th>
                                        <th class="pb-2 text-right font-medium">{{ t.abundanceHeaders.n }}</th>
                                        <th class="pb-2 text-right font-medium">{{ t.abundanceHeaders.mean }}</th>
                                        <th class="pb-2 text-right font-medium">{{ t.abundanceHeaders.range }}</th>
                                        <th class="pb-2 text-right font-medium">{{ t.abundanceHeaders.total }}</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-black/[0.06] tabular-nums dark:divide-white/[0.08]">
                                    <tr v-for="row in t.abundanceRows" :key="row.landUse">
                                        <td class="py-2 font-medium">{{ row.landUse }}</td>
                                        <td class="py-2 text-right text-[#6e6e73] dark:text-[#98989d]">{{ row.n }}</td>
                                        <td class="py-2 text-right font-semibold">{{ row.mean.toFixed(2) }}</td>
                                        <td class="py-2 text-right text-[#6e6e73] dark:text-[#98989d]">{{ row.min }} – {{ row.max }}</td>
                                        <td class="py-2 text-right font-medium">{{ row.total }}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Kruskal-Wallis & Pairwise -->
                    <div data-reveal class="reveal-pop reveal-delay-1 rounded-xl border border-black/[0.08] bg-[#f5f5f7] p-6 dark:border-white/[0.1] dark:bg-[#1c1c1e]">
                        <h3 class="text-[16px] font-semibold">{{ t.statsTitle }}</h3>
                        <div class="mt-3 rounded-lg border border-black/[0.08] bg-white px-4 py-3 tabular-nums text-[13.5px] font-semibold text-[#0071e3] dark:border-white/[0.1] dark:bg-[#2c2c2e] dark:text-[#0a84ff]">
                            {{ t.kruskalSummary }}
                        </div>
                        <p class="mt-4 text-[13px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                            {{ t.pairwiseNote }}
                        </p>
                        <div class="mt-4 divide-y divide-black/[0.06] border-t border-black/[0.08] text-[13px] dark:divide-white/[0.08] dark:border-white/[0.1]">
                            <div
                                v-for="pair in t.pairwiseRows"
                                :key="pair.pair"
                                class="flex items-center justify-between py-2.5"
                            >
                                <span :class="pair.significant ? 'font-semibold text-[#1d1d1f] dark:text-white' : 'text-[#6e6e73] dark:text-[#98989d]'">
                                    {{ pair.pair }}
                                </span>
                                <span
                                    class="tabular-nums font-semibold"
                                    :class="pair.significant ? 'text-[#0071e3] dark:text-[#0a84ff]' : 'text-[#6e6e73] dark:text-[#98989d]'"
                                >
                                    Adj. p = {{ pair.adjP }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2x2 Characterization Grid -->
                <h3 data-reveal class="reveal mt-12 mb-5 text-[18px] font-bold tracking-tight">{{ t.charTitle }}</h3>
                <div class="grid gap-5 sm:grid-cols-2">
                    <div
                        v-for="(group, idx) in t.charGroups"
                        :key="group.title"
                        data-reveal
                        :class="`reveal-pop reveal-delay-${(idx % 2) + 1}`"
                        class="rounded-xl border border-black/[0.08] bg-[#f5f5f7] p-6 dark:border-white/[0.1] dark:bg-[#1c1c1e]"
                    >
                        <div class="flex items-baseline justify-between gap-2">
                            <h4 class="text-[15px] font-semibold">{{ group.title }}</h4>
                            <span class="text-[12px] text-[#6e6e73] dark:text-[#98989d]">{{ group.subtitle }}</span>
                        </div>
                        <div class="mt-4 space-y-3">
                            <div v-for="item in group.items" :key="item.label">
                                <div class="flex items-baseline justify-between text-[12.5px]">
                                    <span class="text-[#1d1d1f]/90 dark:text-[#f5f5f7]/90">{{ item.label }}</span>
                                    <span class="tabular-nums font-semibold">
                                        {{ item.percent.toFixed(1) }}%
                                        <span v-if="!item.unit" class="font-normal text-[#6e6e73] dark:text-[#98989d]">({{ item.count }})</span>
                                    </span>
                                </div>
                                <div class="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.1]">
                                    <div
                                        class="h-full rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]"
                                        :style="{ width: `${item.percent}%` }"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <!-- 3. SPATIAL MAPPING GALLERY (ArcGIS) -->
            <section id="maps" class="scroll-mt-20">
                <div data-reveal class="reveal mb-7 max-w-2xl">
                    <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">{{ t.mapsTitle }}</h2>
                    <p class="mt-2 text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">{{ t.mapsDesc }}</p>
                </div>

                <!-- Featured Map (Abundance) -->
                <button
                    v-if="t.maps[0]"
                    type="button"
                    data-reveal
                    class="reveal-pop group block w-full overflow-hidden rounded-xl border border-black/[0.08] bg-[#f5f5f7] text-left transition hover:border-black/[0.2] dark:border-white/[0.1] dark:bg-[#1c1c1e] dark:hover:border-white/[0.25]"
                    @click="openLightbox(t.maps, 0)"
                >
                    <div class="overflow-hidden bg-white">
                        <img
                            :src="t.maps[0].src"
                            :alt="t.maps[0].title"
                            loading="lazy"
                            decoding="async"
                            class="aspect-[16/10] w-full object-contain transition duration-500 group-hover:scale-[1.01]"
                        />
                    </div>
                    <div class="p-5">
                        <h3 class="text-[16px] font-semibold">{{ t.maps[0].title }}</h3>
                        <p class="mt-1 text-[13.5px] text-[#6e6e73] dark:text-[#a1a1a6]">{{ t.maps[0].caption }}</p>
                    </div>
                </button>

                <!-- Remaining 5 Maps -->
                <div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <button
                        v-for="(mapItem, idx) in t.maps.slice(1)"
                        :key="mapItem.src"
                        type="button"
                        data-reveal
                        :class="`reveal-pop reveal-delay-${(idx % 3) + 1}`"
                        class="group overflow-hidden rounded-xl border border-black/[0.08] bg-[#f5f5f7] text-left transition hover:border-black/[0.2] dark:border-white/[0.1] dark:bg-[#1c1c1e] dark:hover:border-white/[0.25]"
                        @click="openLightbox(t.maps, idx + 1)"
                    >
                        <div class="overflow-hidden bg-white">
                            <img
                                :src="mapItem.src"
                                :alt="mapItem.title"
                                loading="lazy"
                                decoding="async"
                                class="aspect-[4/3] w-full object-contain transition duration-500 group-hover:scale-[1.02]"
                            />
                        </div>
                        <div class="p-4">
                            <h3 class="text-[14px] font-semibold">{{ mapItem.title }}</h3>
                            <p class="mt-1 text-[12.5px] leading-relaxed text-[#6e6e73] dark:text-[#98989d]">{{ mapItem.caption }}</p>
                        </div>
                    </button>
                </div>
            </section>

            <!-- 4. MICROSCOPE & FIELD DOCUMENTATION -->
            <section id="lab" class="scroll-mt-20">
                <div data-reveal class="reveal mb-7 max-w-2xl">
                    <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">{{ t.labTitle }}</h2>
                    <p class="mt-2 text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">{{ t.labDesc }}</p>
                </div>

                <!-- Microscope Grid -->
                <h3 data-reveal class="reveal mb-4 text-[16px] font-semibold">{{ t.microTitle }}</h3>
                <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <button
                        v-for="(photo, idx) in t.microPhotos"
                        :key="photo.src"
                        type="button"
                        data-reveal
                        :class="`reveal-pop reveal-delay-${(idx % 3) + 1}`"
                        class="group overflow-hidden rounded-xl border border-black/[0.08] bg-[#f5f5f7] text-left transition hover:border-black/[0.2] dark:border-white/[0.1] dark:bg-[#1c1c1e] dark:hover:border-white/[0.25]"
                        @click="openLightbox(t.microPhotos, idx)"
                    >
                        <div class="aspect-square overflow-hidden bg-black/5">
                            <img
                                :src="photo.src"
                                :alt="photo.title"
                                loading="lazy"
                                decoding="async"
                                class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        </div>
                        <div class="p-3.5">
                            <div class="text-[13px] font-semibold">{{ photo.title }}</div>
                            <p class="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#98989d]">{{ photo.caption }}</p>
                        </div>
                    </button>
                </div>

                <!-- Field Sampling Grid -->
                <h3 data-reveal class="reveal mt-10 mb-4 text-[16px] font-semibold">{{ t.fieldTitle }}</h3>
                <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <button
                        v-for="(photo, idx) in t.fieldPhotos"
                        :key="photo.src"
                        type="button"
                        data-reveal
                        :class="`reveal-pop reveal-delay-${idx + 1}`"
                        class="group overflow-hidden rounded-xl border border-black/[0.08] bg-[#f5f5f7] text-left transition hover:border-black/[0.2] dark:border-white/[0.1] dark:bg-[#1c1c1e] dark:hover:border-white/[0.25]"
                        @click="openLightbox(t.fieldPhotos, idx)"
                    >
                        <div class="aspect-square overflow-hidden bg-black/5">
                            <img
                                :src="photo.src"
                                :alt="photo.title"
                                loading="lazy"
                                decoding="async"
                                class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                        </div>
                        <div class="p-3">
                            <div class="text-[12.5px] font-semibold">{{ photo.title }}</div>
                        </div>
                    </button>
                </div>
            </section>

            <!-- 5. CONCLUSIONS & RECOMMENDATIONS -->
            <section id="summary" class="scroll-mt-20">
                <div data-reveal class="reveal mb-7">
                    <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">{{ t.summaryTitle }}</h2>
                </div>

                <div class="grid gap-8 border-t border-black/[0.08] pt-8 sm:grid-cols-2 dark:border-white/[0.1]">
                    <div data-reveal class="reveal">
                        <h3 class="text-[16px] font-semibold">{{ t.conclusionsTitle }}</h3>
                        <ul class="mt-4 space-y-3">
                            <li
                                v-for="item in t.conclusions"
                                :key="item"
                                class="flex items-start gap-2.5 text-[14px] leading-relaxed text-[#424245] dark:text-[#d2d2d7]"
                            >
                                <Check class="mt-1 h-4 w-4 shrink-0 text-[#0071e3] dark:text-[#0a84ff]" />
                                <span>{{ item }}</span>
                            </li>
                        </ul>
                    </div>

                    <div data-reveal class="reveal reveal-delay-1">
                        <h3 class="text-[16px] font-semibold">{{ t.recommendationsTitle }}</h3>
                        <ul class="mt-4 space-y-3">
                            <li
                                v-for="item in t.recommendations"
                                :key="item"
                                class="flex items-start gap-2.5 text-[14px] leading-relaxed text-[#424245] dark:text-[#d2d2d7]"
                            >
                                <Check class="mt-1 h-4 w-4 shrink-0 text-[#0071e3] dark:text-[#0a84ff]" />
                                <span>{{ item }}</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div class="no-print mt-12 border-t border-black/[0.08] pt-8 dark:border-white/[0.1]">
                    <Link
                        href="/"
                        class="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#333336] dark:bg-[#f5f5f7] dark:text-[#1d1d1f] dark:hover:bg-white"
                    >
                        <ArrowLeft class="h-4 w-4" />
                        <span>{{ t.backCta }}</span>
                    </Link>
                </div>
            </section>
        </main>

        <!-- Quick Look Lightbox -->
        <Transition name="sheet">
            <div
                v-if="activeFigure"
                class="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
                @click.self="closeLightbox"
            >
                <div class="relative w-full max-w-4xl">
                    <button
                        type="button"
                        class="absolute -top-11 right-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                        aria-label="Close"
                        @click="closeLightbox"
                    >
                        <X class="h-4 w-4" />
                    </button>

                    <div class="overflow-hidden rounded-xl bg-white dark:bg-[#1c1c1e]">
                        <img
                            :src="activeFigure.src"
                            :alt="activeFigure.title"
                            class="max-h-[72vh] w-full object-contain bg-white"
                        />
                        <div class="flex items-center justify-between gap-4 border-t border-black/[0.08] p-4 dark:border-white/[0.1]">
                            <div>
                                <div class="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">{{ activeFigure.title }}</div>
                                <p class="mt-0.5 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1a6]">{{ activeFigure.caption }}</p>
                            </div>
                            <div v-if="lightboxItems.length > 1" class="flex shrink-0 items-center gap-1.5">
                                <button
                                    type="button"
                                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5f5f7] text-[#1d1d1f] transition hover:bg-[#e5e5ea] dark:bg-[#2c2c2e] dark:text-white"
                                    @click="prevFigure"
                                >
                                    <ChevronLeft class="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5f5f7] text-[#1d1d1f] transition hover:bg-[#e5e5ea] dark:bg-[#2c2c2e] dark:text-white"
                                    @click="nextFigure"
                                >
                                    <ChevronRight class="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>
