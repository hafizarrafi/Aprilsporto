import { defineComponent, h, ref, watch } from 'vue';

export const currentPath = ref<string>(
    typeof window !== 'undefined' ? window.location.pathname : '/',
);

export const navigate = (href: string) => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname !== href) {
        window.history.pushState({}, '', href);
        currentPath.value = href;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
};

if (typeof window !== 'undefined') {
    window.addEventListener('popstate', () => {
        currentPath.value = window.location.pathname;
    });
}

export const Head = defineComponent({
    name: 'Head',
    props: {
        title: {
            type: String,
            default: '',
        },
    },
    setup(props) {
        watch(
            () => props.title,
            (nextTitle) => {
                if (typeof document !== 'undefined' && nextTitle) {
                    document.title = nextTitle;
                }
            },
            { immediate: true },
        );

        return () => null;
    },
});

export const Link = defineComponent({
    name: 'Link',
    props: {
        href: {
            type: String,
            required: true,
        },
    },
    setup(props, { slots, attrs }) {
        const onClick = (e: MouseEvent) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                return;
            }
            if (props.href.startsWith('/')) {
                e.preventDefault();
                navigate(props.href);
            }
        };

        return () =>
            h(
                'a',
                {
                    ...attrs,
                    href: props.href,
                    onClick,
                },
                slots.default?.(),
            );
    },
});
