import { defineComponent, watch } from 'vue';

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
