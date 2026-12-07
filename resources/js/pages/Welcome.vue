<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
    Check,
    ChevronRight,
    Copy,
    ExternalLink,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    Moon,
    Printer,
    Sun,
    X,
} from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useAppearance } from '@/composables/useAppearance';
import {
    PORTFOLIO_CONTENT,
    PORTFOLIO_META,
    type ExperienceCategory,
    type ExperienceItem,
    type GalleryItem,
    type Lang,
} from '@/data/portfolio';

const { resolvedAppearance, updateAppearance } = useAppearance();

const lang = ref<Lang>(
    typeof window !== 'undefined' && window.localStorage.getItem('aprilsporto-lang') === 'en' ? 'en' : 'id',
);
watch(lang, (next) => {
    if (typeof window !== 'undefined') {
        window.localStorage.setItem('aprilsporto-lang', next);
    }
});
const photoMode = ref<'grad' | 'formal'>('grad');
const activeFilter = ref<'all' | ExperienceCategory>('all');
const mobileNavOpen = ref(false);
const activeSection = ref('overview');
const selectedExperience = ref<ExperienceItem | null>(null);
const selectedPhoto = ref<GalleryItem | null>(null);
const emailCopied = ref(false);

const t = computed(() => PORTFOLIO_CONTENT[lang.value]);

const navItems = computed(() =>
    t.value.sidebar.groups.flatMap((group) => group.items).filter((item) => item.id !== 'graduation'),
);

const primaryCompetencies = computed(() => t.value.competencies.slice(0, 2));
const secondaryCompetencies = computed(() => t.value.competencies.slice(2, 4));

const filteredExperiences = computed(() => {
    if (activeFilter.value === 'all') return t.value.experiences;
    return t.value.experiences.filter((exp) => exp.category === activeFilter.value);
});

const heroPhotoSrc = computed(() =>
    photoMode.value === 'grad' ? PORTFOLIO_META.photos.gradPortrait : PORTFOLIO_META.photos.formal,
);

const setLang = (next: Lang) => {
    lang.value = next;
    if (typeof window !== 'undefined') {
        localStorage.setItem('aprilsporto_lang', next);
    }
};

const toggleTheme = () => {
    updateAppearance(resolvedAppearance.value === 'dark' ? 'light' : 'dark');
};

const copyEmail = async () => {
    try {
        await navigator.clipboard.writeText(PORTFOLIO_META.email);
        emailCopied.value = true;
        setTimeout(() => {
            emailCopied.value = false;
        }, 2200);
    } catch {
        window.location.href = `mailto:${PORTFOLIO_META.email}`;
    }
};

const triggerPrint = () => {
    window.print();
};

const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
        selectedExperience.value = null;
        selectedPhoto.value = null;
        mobileNavOpen.value = false;
    }
};

const navigateTo = (id: string) => {
    activeSection.value = id;
    mobileNavOpen.value = false;
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
};

let observer: IntersectionObserver | null = null;
let revealObserver: IntersectionObserver | null = null;

onMounted(() => {
    const savedLang = localStorage.getItem('aprilsporto_lang');
    if (savedLang === 'id' || savedLang === 'en') {
        lang.value = savedLang;
    }

    window.addEventListener('keydown', handleKeydown);

    const sectionIds = ['overview', 'competencies', 'experience', 'research', 'education', 'leadership', 'contact'];
    observer = new IntersectionObserver(
        (entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
            if (visible[0]?.target.id) {
                activeSection.value = visible[0].target.id;
            }
        },
        { rootMargin: '-20% 0px -60% 0px', threshold: [0.1, 0.35] },
    );

    sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer?.observe(el);
    });

    revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver?.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08, rootMargin: '0px 0px -36px 0px' },
    );

    document.querySelectorAll('[data-reveal]').forEach((el) => {
        revealObserver?.observe(el);
    });
});

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown);
    observer?.disconnect();
    revealObserver?.disconnect();
});
</script>

<template>
    <Head :title="t.pageTitle" />

    <div class="font-apple min-h-screen bg-white text-[#1d1d1f] selection:bg-[#0071e3]/20 dark:bg-[#000000] dark:text-[#f5f5f7]">
        <!-- Sticky 52px Apple HIG Topbar (Glass surface #1) -->
        <header
            class="no-print sticky top-0 z-40 h-[52px] border-b border-black/[0.08] bg-white/85 backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#161618]/85"
        >
            <div class="mx-auto flex h-full max-w-[1040px] items-center justify-between gap-4 px-5 sm:px-8">
                <div class="flex shrink-0 items-center gap-3">
                    <button
                        type="button"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#1d1d1f]/75 transition hover:bg-black/[0.05] lg:hidden dark:text-white/80 dark:hover:bg-white/[0.08]"
                        aria-label="Toggle navigation"
                        @click="mobileNavOpen = !mobileNavOpen"
                    >
                        <Menu class="h-4 w-4" />
                    </button>
                    <a href="#overview" class="flex items-center gap-2.5 whitespace-nowrap">
                        <img
                            :src="PORTFOLIO_META.photos.formal"
                            :alt="PORTFOLIO_META.fullName"
                            class="h-7 w-7 shrink-0 rounded-full border border-black/10 object-cover object-top dark:border-white/15"
                        />
                        <span class="text-[13px] font-semibold tracking-tight whitespace-nowrap">
                            {{ PORTFOLIO_META.name }}
                        </span>
                    </a>
                </div>

                <!-- Plain-text Apple HIG Section Links -->
                <nav class="hidden items-center gap-6 lg:flex" aria-label="Portfolio sections">
                    <button
                        v-for="item in navItems"
                        :key="item.id"
                        type="button"
                        class="border-b-2 py-1 text-[12.5px] font-medium whitespace-nowrap transition"
                        :class="
                            activeSection === item.id
                                ? 'border-[#0071e3] text-[#0071e3] dark:border-[#0a84ff] dark:text-[#0a84ff]'
                                : 'border-transparent text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#98989d] dark:hover:text-white'
                        "
                        @click="navigateTo(item.id)"
                    >
                        {{ item.label }}
                    </button>
                </nav>

                <div class="flex shrink-0 items-center gap-2">
                    <div
                        class="inline-flex rounded-lg bg-black/[0.05] p-0.5 dark:bg-white/[0.08]"
                        role="group"
                        aria-label="Language switch"
                    >
                        <button
                            type="button"
                            class="rounded-md px-2.5 py-1 text-[12px] font-semibold transition"
                            :class="
                                lang === 'id'
                                    ? 'bg-white text-[#1d1d1f] shadow-xs dark:bg-[#3a3a3c] dark:text-white'
                                    : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#98989d] dark:hover:text-white'
                            "
                            @click="setLang('id')"
                        >
                            ID
                        </button>
                        <button
                            type="button"
                            class="rounded-md px-2.5 py-1 text-[12px] font-semibold transition"
                            :class="
                                lang === 'en'
                                    ? 'bg-white text-[#1d1d1f] shadow-xs dark:bg-[#3a3a3c] dark:text-white'
                                    : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#98989d] dark:hover:text-white'
                            "
                            @click="setLang('en')"
                        >
                            EN
                        </button>
                    </div>

                    <button
                        type="button"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/[0.08] bg-white text-[#1d1d1f] transition hover:bg-[#f5f5f7] dark:border-white/[0.12] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:hover:bg-[#2c2c2e]"
                        :title="resolvedAppearance === 'dark' ? t.topbar.lightMode : t.topbar.darkMode"
                        @click="toggleTheme"
                    >
                        <Sun v-if="resolvedAppearance === 'dark'" class="h-4 w-4" />
                        <Moon v-else class="h-4 w-4" />
                    </button>

                    <button
                        type="button"
                        class="inline-flex items-center gap-1.5 rounded-lg border border-black/[0.08] bg-white px-3 py-1.5 text-[12px] font-medium whitespace-nowrap text-[#1d1d1f] transition hover:bg-[#f5f5f7] dark:border-white/[0.12] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:hover:bg-[#2c2c2e]"
                        @click="triggerPrint"
                    >
                        <Printer class="h-3.5 w-3.5 shrink-0" />
                        <span class="hidden sm:inline">{{ t.topbar.print }}</span>
                    </button>
                </div>
            </div>

            <!-- Mobile Nav Dropdown -->
            <Transition name="dropdown">
                <div
                    v-if="mobileNavOpen"
                    class="border-t border-black/[0.08] bg-white px-5 py-3 lg:hidden dark:border-white/[0.1] dark:bg-[#161618]"
                >
                    <div class="flex flex-wrap gap-2">
                        <button
                            v-for="item in navItems"
                            :key="item.id"
                            type="button"
                            class="rounded-lg px-3 py-1.5 text-[12px] font-medium transition active:scale-[0.98]"
                            :class="
                                activeSection === item.id
                                    ? 'bg-[#0071e3] text-white dark:bg-[#0a84ff]'
                                    : 'bg-[#f5f5f7] text-[#1d1d1f] dark:bg-[#1c1c1e] dark:text-[#f5f5f7]'
                            "
                            @click="navigateTo(item.id)"
                        >
                            {{ item.label }}
                        </button>
                    </div>
                </div>
            </Transition>
        </header>

        <!-- Centered Editorial Canvas -->
        <main class="mx-auto max-w-[1040px] px-5 py-12 sm:px-8 lg:py-16">
            <div class="space-y-24">
                <!-- 1. HERO / OVERVIEW -->
                <section id="overview" class="scroll-mt-20">
                    <div class="grid items-center gap-10 lg:grid-cols-[1.25fr_0.85fr]">
                        <div data-reveal class="reveal">
                            <h1 class="text-3xl font-bold tracking-[-0.025em] text-[#1d1d1f] sm:text-[44px] sm:leading-[1.1] dark:text-white">
                                {{ PORTFOLIO_META.name }}, {{ PORTFOLIO_META.degree }}
                            </h1>
                            <p class="mt-3 text-[19px] font-semibold tracking-tight text-[#0071e3] dark:text-[#0a84ff]">
                                {{ t.hero.headline }}
                            </p>
                            <p class="mt-4 max-w-xl text-[15.5px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                                {{ t.hero.subheadline }}
                            </p>

                            <div class="mt-7 flex flex-wrap items-center gap-4">
                                <a
                                    href="#experience"
                                    class="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#0077ed] dark:bg-[#0a84ff] dark:hover:bg-[#389bff]"
                                >
                                    <span>{{ t.hero.ctaPrimary }}</span>
                                    <ChevronRight class="h-4 w-4" />
                                </a>
                                <a
                                    href="#contact"
                                    class="text-[14px] font-medium text-[#1d1d1f] underline-offset-4 hover:underline dark:text-[#f5f5f7]"
                                >
                                    {{ t.hero.ctaSecondary }}
                                </a>
                                <a
                                    :href="PORTFOLIO_META.linkedin"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex items-center gap-1 text-[14px] font-medium text-[#0071e3] hover:underline dark:text-[#0a84ff]"
                                >
                                    <span>LinkedIn</span>
                                    <ExternalLink class="h-3.5 w-3.5" />
                                </a>
                            </div>
                        </div>

                        <!-- Clean Unobstructed Portrait Frame -->
                        <div data-reveal class="reveal-pop reveal-delay-1 mx-auto w-full max-w-[320px]">
                            <div class="overflow-hidden rounded-xl border border-black/[0.08] bg-[#f5f5f7] dark:border-white/[0.1] dark:bg-[#1c1c1e]">
                                <div class="aspect-[4/5] w-full overflow-hidden">
                                    <Transition name="photo-fade" mode="out-in">
                                        <img
                                            :key="heroPhotoSrc"
                                            :src="heroPhotoSrc"
                                            :alt="PORTFOLIO_META.fullName"
                                            class="h-full w-full object-cover object-top"
                                        />
                                    </Transition>
                                </div>
                            </div>
                            <div class="no-print mt-3 flex items-center justify-between text-[12px] text-[#6e6e73] dark:text-[#98989d]">
                                <span>{{ PORTFOLIO_META.location }}</span>
                                <div class="inline-flex rounded-lg bg-black/[0.05] p-0.5 dark:bg-white/[0.08]">
                                    <button
                                        type="button"
                                        class="rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition"
                                        :class="
                                            photoMode === 'grad'
                                                ? 'bg-white text-[#1d1d1f] shadow-xs dark:bg-[#3a3a3c] dark:text-white'
                                                : 'text-[#6e6e73] dark:text-[#98989d]'
                                        "
                                        @click="photoMode = 'grad'"
                                    >
                                        {{ t.hero.photoModeGrad }}
                                    </button>
                                    <button
                                        type="button"
                                        class="rounded-md px-2.5 py-0.5 text-[11px] font-semibold transition"
                                        :class="
                                            photoMode === 'formal'
                                                ? 'bg-white text-[#1d1d1f] shadow-xs dark:bg-[#3a3a3c] dark:text-white'
                                                : 'text-[#6e6e73] dark:text-[#98989d]'
                                        "
                                        @click="photoMode = 'formal'"
                                    >
                                        {{ t.hero.photoModeFormal }}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Flat Hairline Specification Strip -->
                    <div class="mt-12 grid grid-cols-2 gap-6 border-y border-black/[0.08] py-6 sm:grid-cols-4 dark:border-white/[0.1]">
                        <div
                            v-for="(kpi, idx) in t.kpis"
                            :key="kpi.label"
                            data-reveal
                            :class="`reveal reveal-delay-${idx + 1}`"
                        >
                            <div class="tabular-nums text-[20px] font-bold tracking-tight text-[#1d1d1f] dark:text-white">
                                {{ kpi.value }}
                            </div>
                            <div class="mt-1 text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                                {{ kpi.label }}
                            </div>
                            <div class="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#98989d]">
                                {{ kpi.sub }}
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 2. CORE COMPETENCIES (Hierarchical Split) -->
                <section id="competencies" class="scroll-mt-20">
                    <div data-reveal class="reveal mb-8 max-w-2xl">
                        <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                            {{ t.competenciesSection.title }}
                        </h2>
                        <p class="mt-2 text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">
                            {{ t.competenciesSection.desc }}
                        </p>
                    </div>

                    <!-- Primary Industrial Pillars -->
                    <div class="grid gap-5 sm:grid-cols-2">
                        <article
                            v-for="(comp, idx) in primaryCompetencies"
                            :key="comp.id"
                            data-reveal
                            :class="`reveal-pop reveal-delay-${idx + 1}`"
                            class="rounded-xl border border-black/[0.08] bg-[#f5f5f7] p-6 dark:border-white/[0.1] dark:bg-[#1c1c1e]"
                        >
                            <div class="text-[12px] font-semibold text-[#0071e3] dark:text-[#0a84ff]">{{ comp.tag }}</div>
                            <h3 class="mt-1.5 text-[18px] font-semibold tracking-tight">{{ comp.title }}</h3>
                            <p class="mt-1.5 text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                                {{ comp.desc }}
                            </p>
                            <ul class="mt-4 space-y-1.5">
                                <li
                                    v-for="item in comp.items"
                                    :key="item"
                                    class="flex items-start gap-2 text-[13.5px] text-[#1d1d1f]/90 dark:text-[#f5f5f7]/90"
                                >
                                    <Check class="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0071e3] dark:text-[#0a84ff]" />
                                    <span>{{ item }}</span>
                                </li>
                            </ul>
                        </article>
                    </div>

                    <!-- Supporting Pillars (Flat Hairline Specification Rows) -->
                    <div class="mt-8 grid gap-8 border-t border-black/[0.08] pt-8 sm:grid-cols-2 dark:border-white/[0.1]">
                        <div
                            v-for="(comp, idx) in secondaryCompetencies"
                            :key="comp.id"
                            data-reveal
                            :class="`reveal reveal-delay-${idx + 1}`"
                        >
                            <div class="text-[12px] font-semibold text-[#6e6e73] dark:text-[#98989d]">{{ comp.tag }}</div>
                            <h3 class="mt-1 text-[16px] font-semibold tracking-tight">{{ comp.title }}</h3>
                            <p class="mt-1 text-[13.5px] text-[#6e6e73] dark:text-[#a1a1a6]">{{ comp.desc }}</p>
                            <ul class="mt-3 space-y-1 text-[13px] text-[#1d1d1f]/85 dark:text-[#f5f5f7]/85">
                                <li v-for="item in comp.items" :key="item">· {{ item }}</li>
                            </ul>
                        </div>
                    </div>
                </section>

                <!-- 3. EXPERIENCE (Editorial Vertical List) -->
                <section id="experience" class="scroll-mt-20">
                    <div data-reveal class="reveal mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div class="max-w-xl">
                            <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                                {{ t.experienceSection.title }}
                            </h2>
                            <p class="mt-2 text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">
                                {{ t.experienceSection.desc }}
                            </p>
                        </div>

                        <div class="no-print inline-flex flex-wrap gap-1 rounded-lg bg-[#f5f5f7] p-1 dark:bg-[#1c1c1e]">
                            <button
                                v-for="(label, key) in t.experienceSection.filters"
                                :key="key"
                                type="button"
                                class="rounded-md px-3 py-1.5 text-[12px] font-semibold transition"
                                :class="
                                    activeFilter === key
                                        ? 'bg-white text-[#1d1d1f] shadow-xs dark:bg-[#3a3a3c] dark:text-white'
                                        : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#98989d] dark:hover:text-white'
                                "
                                @click="activeFilter = key as 'all' | ExperienceCategory"
                            >
                                {{ label }}
                            </button>
                        </div>
                    </div>

                    <div class="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.1] dark:border-white/[0.1]">
                        <article
                            v-for="exp in filteredExperiences"
                            :key="exp.id"
                            tabindex="0"
                            role="button"
                            class="group grid cursor-pointer gap-3 py-6 transition hover:bg-[#f5f5f7]/60 focus:outline-none md:grid-cols-[210px_1fr_auto] md:items-start md:gap-6 md:px-3 dark:hover:bg-[#1c1c1e]/60"
                            @click="selectedExperience = exp"
                            @keydown.enter.prevent="selectedExperience = exp"
                            @keydown.space.prevent="selectedExperience = exp"
                        >
                            <div>
                                <div class="tabular-nums text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                                    {{ exp.period }}
                                </div>
                                <div class="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#98989d]">
                                    {{ exp.badge }}
                                </div>
                            </div>

                            <div>
                                <h3 class="text-[17px] font-semibold tracking-tight">{{ exp.role }}</h3>
                                <p class="mt-0.5 text-[13.5px] font-medium text-[#0071e3] dark:text-[#0a84ff]">
                                    {{ exp.org }}
                                    <span class="font-normal text-[#6e6e73] dark:text-[#98989d]">· {{ exp.location }}</span>
                                </p>
                                <p class="mt-2 text-[14px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                                    {{ exp.summary }}
                                </p>
                                <p class="mt-2.5 text-[12px] text-[#86868b]">
                                    {{ exp.skills.join(' · ') }}
                                </p>
                            </div>

                            <div class="flex items-center gap-1 text-[13px] font-semibold text-[#0071e3] md:pt-1 dark:text-[#0a84ff]">
                                <span>{{ t.experienceSection.viewDetail }}</span>
                                <ChevronRight class="h-4 w-4 transition group-hover:translate-x-0.5" />
                            </div>
                        </article>
                    </div>
                </section>

                <!-- 4. FEATURED RESEARCH (Solid Surface, Map Preview + Link to /research) -->
                <section id="research" class="scroll-mt-20">
                    <div data-reveal class="reveal-pop rounded-xl border border-black/[0.08] bg-[#f5f5f7] p-7 sm:p-9 dark:border-white/[0.1] dark:bg-[#1c1c1e]">
                        <div class="grid items-center gap-8 lg:grid-cols-[1.2fr_0.9fr]">
                            <div>
                                <div class="text-[12px] font-semibold text-[#0071e3] dark:text-[#0a84ff]">
                                    {{ t.researchSection.eyebrow }}
                                </div>
                                <h2 class="mt-2 text-2xl font-bold tracking-[-0.02em] sm:text-[28px]">
                                    {{ t.researchSection.title }}
                                </h2>
                                <p class="mt-3 text-[15px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
                                    {{ t.researchSection.subtitle }}
                                </p>

                                <div class="mt-5 grid grid-cols-3 gap-4 border-y border-black/[0.08] py-4 dark:border-white/[0.1]">
                                    <div>
                                        <div class="tabular-nums text-[18px] font-bold">135,0</div>
                                        <div class="text-[11.5px] text-[#6e6e73] dark:text-[#98989d]">
                                            {{ lang === 'id' ? 'partikel/kg (Tepi Jalan)' : 'particles/kg (Roadside)' }}
                                        </div>
                                    </div>
                                    <div>
                                        <div class="tabular-nums text-[18px] font-bold">237</div>
                                        <div class="text-[11.5px] text-[#6e6e73] dark:text-[#98989d]">
                                            {{ lang === 'id' ? 'partikel / 24 titik' : 'particles / 24 points' }}
                                        </div>
                                    </div>
                                    <div>
                                        <div class="tabular-nums text-[18px] font-bold text-[#0071e3] dark:text-[#0a84ff]">p = 0,012</div>
                                        <div class="text-[11.5px] text-[#6e6e73] dark:text-[#98989d]">
                                            {{ lang === 'id' ? 'Kruskal–Wallis' : 'Kruskal–Wallis' }}
                                        </div>
                                    </div>
                                </div>

                                <div class="no-print mt-6">
                                    <Link
                                        href="/research"
                                        class="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#0077ed] dark:bg-[#0a84ff] dark:hover:bg-[#1e8eff]"
                                    >
                                        <span>{{ lang === 'id' ? 'Lihat Ringkasan & Hasil Skripsi' : 'Explore Full Thesis & Results' }}</span>
                                        <ChevronRight class="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>

                            <Link
                                href="/research"
                                class="group block overflow-hidden rounded-xl border border-black/[0.08] bg-white transition hover:border-black/[0.2] dark:border-white/[0.1] dark:hover:border-white/[0.25]"
                            >
                                <img
                                    src="/images/thesis/map-abundance.jpg"
                                    :alt="lang === 'id' ? 'Peta Distribusi Kelimpahan Mikroplastik Kec. Pakal' : 'Microplastic Abundance Distribution Map — Pakal District'"
                                    loading="lazy"
                                    decoding="async"
                                    class="aspect-[4/3] w-full object-contain transition duration-500 group-hover:scale-[1.02]"
                                />
                                <div class="border-t border-black/[0.08] bg-white px-4 py-2.5 text-[12px] font-medium text-[#424245] dark:border-white/[0.1] dark:bg-[#2c2c2e] dark:text-[#d2d2d7]">
                                    {{ lang === 'id' ? 'Peta Distribusi Kelimpahan Mikroplastik — Kec. Pakal' : 'Microplastic Abundance Map — Pakal District' }}
                                </div>
                            </Link>
                        </div>

                        <div class="mt-8 grid gap-6 border-t border-black/[0.08] pt-6 sm:grid-cols-2 lg:grid-cols-4 dark:border-white/[0.1]">
                            <div v-for="step in t.researchSection.steps" :key="step.num">
                                <div class="tabular-nums text-[12px] font-bold text-[#0071e3] dark:text-[#0a84ff]">
                                    {{ step.num }}
                                </div>
                                <h3 class="mt-1 text-[14px] font-semibold">{{ step.title }}</h3>
                                <p class="mt-1 text-[13px] leading-relaxed text-[#6e6e73] dark:text-[#98989d]">
                                    {{ step.desc }}
                                </p>
                            </div>
                        </div>

                        <div class="mt-6 border-t border-black/[0.08] pt-4 text-[12.5px] font-medium text-[#424245] dark:border-white/[0.1] dark:text-[#d2d2d7]">
                            {{ t.researchSection.tools.join(' · ') }}
                        </div>
                    </div>
                </section>

                <!-- 5. EDUCATION & GRADUATION GALLERY -->
                <section id="education" class="scroll-mt-20">
                    <div data-reveal class="reveal mb-7">
                        <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                            {{ t.educationSection.title }}
                        </h2>
                    </div>

                    <div class="grid gap-10 lg:grid-cols-[1.2fr_0.9fr]">
                        <div>
                            <div class="text-[13px] font-semibold text-[#0071e3] dark:text-[#0a84ff]">
                                {{ t.educationSection.gpa }}
                            </div>
                            <h3 class="mt-2 text-[20px] font-semibold tracking-tight">{{ t.educationSection.degree }}</h3>
                            <p class="mt-1 text-[14px] font-medium text-[#424245] dark:text-[#d2d2d7]">{{ t.educationSection.school }}</p>
                            <p class="text-[13px] text-[#6e6e73] dark:text-[#98989d]">{{ t.educationSection.period }}</p>

                            <h4 class="mt-6 text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                                {{ t.educationSection.coursesTitle }}
                            </h4>
                            <ul class="mt-2.5 grid gap-x-6 gap-y-1.5 text-[13.5px] text-[#424245] sm:grid-cols-2 dark:text-[#d2d2d7]">
                                <li v-for="course in t.educationSection.courses" :key="course">
                                    · {{ course }}
                                </li>
                            </ul>

                            <div class="mt-7 border-t border-black/[0.08] pt-6 dark:border-white/[0.1]">
                                <h4 class="text-[13px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                                    {{ t.educationSection.langTitle }}
                                </h4>
                                <div class="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 text-[13.5px]">
                                    <div v-for="language in t.educationSection.languages" :key="language.name">
                                        <strong>{{ language.name }}</strong>
                                        <span class="text-[#6e6e73] dark:text-[#98989d]"> — {{ language.level }}</span>
                                    </div>
                                </div>
                                <p class="mt-3 text-[13px] text-[#6e6e73] dark:text-[#98989d]">
                                    {{ t.educationSection.softSkills.join(' · ') }}
                                </p>
                            </div>
                        </div>

                        <div>
                            <div class="overflow-hidden rounded-xl border border-black/[0.08] bg-[#f5f5f7] dark:border-white/[0.1] dark:bg-[#1c1c1e]">
                                <img
                                    :src="PORTFOLIO_META.photos.gradBanner"
                                    :alt="PORTFOLIO_META.fullName"
                                    class="aspect-[16/10] w-full cursor-pointer object-cover object-center transition hover:opacity-95"
                                    @click="selectedPhoto = t.educationSection.gallery[1]"
                                />
                            </div>
                            <div class="mt-3 grid grid-cols-4 gap-2.5">
                                <button
                                    v-for="photo in t.educationSection.gallery"
                                    :key="photo.src"
                                    type="button"
                                    class="overflow-hidden rounded-lg border border-black/[0.08] bg-[#f5f5f7] focus:ring-2 focus:ring-[#0071e3] focus:outline-none dark:border-white/[0.1] dark:bg-[#1c1c1e]"
                                    @click="selectedPhoto = photo"
                                >
                                    <img
                                        :src="photo.src"
                                        :alt="photo.title"
                                        class="aspect-[3/4] h-full w-full object-cover object-top transition hover:scale-105"
                                    />
                                </button>
                            </div>
                            <p class="mt-2 text-[12px] text-[#86868b]">{{ t.educationSection.gallerySubtitle }}</p>
                        </div>
                    </div>
                </section>

                <!-- 6. LEADERSHIP & AWARDS (Typographic 2-Col List) -->
                <section id="leadership" class="scroll-mt-20">
                    <div data-reveal class="reveal mb-7">
                        <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[32px]">
                            {{ t.leadershipSection.title }}
                        </h2>
                    </div>

                    <div class="grid gap-x-10 gap-y-8 border-t border-black/[0.08] pt-8 sm:grid-cols-2 dark:border-white/[0.1]">
                        <article v-for="item in t.leadershipSection.items" :key="item.title">
                            <div class="tabular-nums text-[12px] font-semibold text-[#0071e3] dark:text-[#0a84ff]">
                                {{ item.year }}
                            </div>
                            <h3 class="mt-1 text-[16px] font-semibold tracking-tight">{{ item.title }}</h3>
                            <p class="mt-0.5 text-[13px] font-medium text-[#6e6e73] dark:text-[#98989d]">{{ item.org }}</p>
                            <p class="mt-2 text-[14px] leading-relaxed text-[#424245] dark:text-[#a1a1a6]">{{ item.desc }}</p>
                        </article>
                    </div>
                </section>

                <!-- 7. CONTACT -->
                <section id="contact" data-reveal class="reveal scroll-mt-20 border-t border-black/[0.08] pt-12 pb-6 dark:border-white/[0.1]">
                    <div class="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
                        <div>
                            <h2 class="text-2xl font-bold tracking-[-0.02em] sm:text-[30px]">
                                {{ t.contactSection.title }}
                            </h2>
                            <p class="mt-2.5 max-w-md text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">
                                {{ t.contactSection.desc }}
                            </p>
                        </div>

                        <div class="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.1] dark:border-white/[0.1]">
                            <div class="flex items-center justify-between gap-4 py-3.5">
                                <div class="flex items-center gap-3">
                                    <Mail class="h-4 w-4 text-[#6e6e73]" />
                                    <div>
                                        <div class="text-[11px] font-semibold text-[#6e6e73] uppercase">{{ t.contactSection.emailLabel }}</div>
                                        <div class="text-[14px] font-medium">{{ PORTFOLIO_META.email }}</div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    class="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0071e3] hover:underline dark:text-[#0a84ff]"
                                    @click="copyEmail"
                                >
                                    <Check v-if="emailCopied" class="h-3.5 w-3.5" />
                                    <Copy v-else class="h-3.5 w-3.5" />
                                    <span>{{ emailCopied ? t.contactSection.copied : t.contactSection.copyBtn }}</span>
                                </button>
                            </div>

                            <div class="flex items-center justify-between gap-4 py-3.5">
                                <div class="flex items-center gap-3">
                                    <MessageCircle class="h-4 w-4 text-[#6e6e73]" />
                                    <div>
                                        <div class="text-[11px] font-semibold text-[#6e6e73] uppercase">{{ t.contactSection.waLabel }}</div>
                                        <div class="text-[14px] font-medium">{{ PORTFOLIO_META.phoneDisplay }}</div>
                                    </div>
                                </div>
                                <a
                                    :href="`https://wa.me/${PORTFOLIO_META.phoneWa}`"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0071e3] hover:underline dark:text-[#0a84ff]"
                                >
                                    <span>{{ t.contactSection.waBtn }}</span>
                                    <ExternalLink class="h-3 w-3" />
                                </a>
                            </div>

                            <div class="flex items-center justify-between gap-4 py-3.5">
                                <div class="flex items-center gap-3">
                                    <ExternalLink class="h-4 w-4 text-[#6e6e73]" />
                                    <div>
                                        <div class="text-[11px] font-semibold text-[#6e6e73] uppercase">{{ t.contactSection.liLabel }}</div>
                                        <div class="text-[14px] font-medium">aprilia-dwi-nadiana</div>
                                    </div>
                                </div>
                                <a
                                    :href="PORTFOLIO_META.linkedin"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0071e3] hover:underline dark:text-[#0a84ff]"
                                >
                                    <span>{{ t.contactSection.liBtn }}</span>
                                    <ExternalLink class="h-3 w-3" />
                                </a>
                            </div>

                            <div class="flex items-center gap-3 py-3.5">
                                <MapPin class="h-4 w-4 text-[#6e6e73]" />
                                <div>
                                    <div class="text-[11px] font-semibold text-[#6e6e73] uppercase">{{ t.contactSection.locLabel }}</div>
                                    <div class="text-[14px] font-medium">{{ PORTFOLIO_META.location }}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <footer class="mt-10 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#86868b]">
                        <span>© 2026 {{ PORTFOLIO_META.fullName }}</span>
                        <span>{{ t.contactSection.footerNote }}</span>
                    </footer>
                </section>
            </div>
        </main>

        <!-- Experience Detail Modal (Glass surface #2) -->
        <Transition name="sheet">
            <div
                v-if="selectedExperience"
                class="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                @click.self="selectedExperience = null"
            >
                <div class="sheet-panel relative max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-black/[0.1] bg-white p-6 shadow-2xl sm:p-8 dark:border-white/[0.14] dark:bg-[#1c1c1e]">
                <button
                    type="button"
                    aria-label="Close modal"
                    class="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-black/[0.06] text-[#1d1d1f] transition hover:bg-black/[0.12] dark:bg-white/[0.1] dark:text-white"
                    @click="selectedExperience = null"
                >
                    <X class="h-4 w-4" />
                </button>

                <div class="text-[12px] font-semibold text-[#0071e3] dark:text-[#0a84ff]">
                    {{ selectedExperience.badge }}
                </div>
                <h3 class="mt-1.5 text-2xl font-bold tracking-tight">{{ selectedExperience.role }}</h3>
                <p class="mt-1 text-[14px] font-medium text-[#6e6e73] dark:text-[#98989d]">
                    {{ selectedExperience.org }} · {{ selectedExperience.location }} · {{ selectedExperience.period }}
                </p>

                <div class="mt-6 space-y-5">
                    <div>
                        <h4 class="text-[12px] font-semibold text-[#86868b]">
                            {{ t.experienceSection.modalLabels.context }}
                        </h4>
                        <p class="mt-1.5 text-[14px] leading-relaxed text-[#424245] dark:text-[#d2d2d7]">
                            {{ selectedExperience.context }}
                        </p>
                    </div>

                    <div>
                        <h4 class="text-[12px] font-semibold text-[#86868b]">
                            {{ t.experienceSection.modalLabels.responsibilities }}
                        </h4>
                        <ul class="mt-2 space-y-2">
                            <li
                                v-for="resp in selectedExperience.responsibilities"
                                :key="resp"
                                class="flex items-start gap-2 text-[14px] text-[#1d1d1f] dark:text-[#f5f5f7]"
                            >
                                <Check class="mt-1 h-4 w-4 shrink-0 text-[#0071e3] dark:text-[#0a84ff]" />
                                <span>{{ resp }}</span>
                            </li>
                        </ul>
                    </div>

                    <div class="rounded-lg border border-black/[0.08] bg-[#f5f5f7] p-4 dark:border-white/[0.1] dark:bg-white/[0.05]">
                        <h4 class="text-[12px] font-semibold text-[#0071e3] dark:text-[#5ac8fa]">
                            {{ t.experienceSection.modalLabels.compliance }}
                        </h4>
                        <p class="mt-1 text-[13.5px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                            {{ selectedExperience.complianceFocus }}
                        </p>
                    </div>

                    <div class="text-[13px] text-[#6e6e73] dark:text-[#98989d]">
                        <span class="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">{{ t.experienceSection.modalLabels.skills }}: </span>
                        {{ selectedExperience.skills.join(' · ') }}
                    </div>
                </div>
            </div>
        </div>
        </Transition>

        <!-- Clean Lightbox for Graduation Photos -->
        <Transition name="sheet">
            <div
                v-if="selectedPhoto"
                class="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                @click.self="selectedPhoto = null"
            >
                <div class="sheet-panel relative w-full max-w-3xl overflow-hidden rounded-xl border border-white/15 bg-[#1c1c1e] text-white shadow-2xl">
                <div class="flex items-center justify-between border-b border-white/10 px-4 py-3">
                    <span class="text-[13px] font-semibold">{{ selectedPhoto.title }}</span>
                    <button
                        type="button"
                        aria-label="Close Quick Look"
                        class="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
                        @click="selectedPhoto = null"
                    >
                        <X class="h-4 w-4" />
                    </button>
                </div>
                <div class="flex max-h-[75vh] items-center justify-center bg-black">
                    <img :src="selectedPhoto.src" :alt="selectedPhoto.title" class="max-h-[75vh] w-auto object-contain" />
                </div>
                <div class="px-4 py-3 text-[13px] text-white/75">
                    {{ selectedPhoto.caption }}
                </div>
            </div>
        </div>
        </Transition>
    </div>
</template>
