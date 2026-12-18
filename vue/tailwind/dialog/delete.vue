<template>
    <div
        id="myModalDelete"
        ref="modal"
        class="dialog-overlay"
        :route="route"
        :class="{ hidden: anfangsVersteckt }"
        @click.self="close"
    >
        <div class="dialog-content">
            <!-- Header -->
            <div class="dialog-header">
                <h5 class="dialog-title">{{ titel }}</h5>
                <button
                    type="button"
                    class="dialog-close-btn"
                    @click="close"
                    aria-label="Schließen"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                </button>
            </div>
            <!-- Body -->
            <div class="dialog-body">
                <div class="dialog-icon-container">
                    <svg class="dialog-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.834-1.964-.834-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/>
                    </svg>
                </div>
                <p class="dialog-text">{{ body }}</p>
            </div>
            <!-- Footer -->
            <div class="dialog-footer">
                <button
                    id="DialogDeleteButton1"
                    ref="knopfAbbrechen"
                    type="button"
                    class="dialog-btn-cancel"
                    @click="close"
                >
                    {{ btn1text }}
                </button>
                <button
                    id="DialogDeleteButton2"
                    ref="knopfLoeschen"
                    type="button"
                    class="dialog-btn-confirm"
                    @click="confirm"
                >
                    {{ btn2text }}
                </button>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { erzeugeLoeschDialog, kanalPasst, onLoeschen } from '../../../js/loeschen.js';

const props = withDefaults(defineProps<{
    titel?: string;
    body?: string;
    btn1text?: string;
    btn2text?: string;
    route?: string;
    kanal?: string;
}>(), {
    titel: 'Löschen',
    body: 'Wollen Sie den Datensatz wirklich löschen?',
    btn1text: 'Abbruch',
    btn2text: 'Löschen',
    route: '',
    kanal: ''
});

defineOptions({ inheritAttrs: false });

// Konstant: Vue schreibt die Klasse nie neu, so bleibt classList.remove('hidden') von außen wirksam.
const anfangsVersteckt = true;
const modal = ref<HTMLElement | null>(null);
const knopfAbbrechen = ref<HTMLElement | null>(null);
const knopfLoeschen = ref<HTMLElement | null>(null);

// Mit Kanal (mehrere Dialoge je Seite) bekommen Overlay, Buttons und Formular den Zusatz -<kanal>.
// Die IDs im Template bleiben statisch (ohne Kanal wie bisher) und werden beim Mounten ergänzt.
const mitKanal = (id: string) => (props.kanal ? `${id}-${props.kanal}` : id);

function setzeKanalIds() {
    if (!props.kanal) return;
    if (modal.value) modal.value.id = mitKanal('myModalDelete');
    if (knopfAbbrechen.value) knopfAbbrechen.value.id = mitKanal('DialogDeleteButton1');
    if (knopfLoeschen.value) knopfLoeschen.value.id = mitKanal('DialogDeleteButton2');
}

// Zustand (welche Route gilt, offen/zu) liegt in js/loeschen.js; die Komponente verdrahtet nur.
let dialog: ReturnType<typeof erzeugeLoeschDialog> | null = null;
let abmelden: (() => void) | null = null;

function close() {
    dialog?.schliessen();
}

function confirm() {
    dialog?.bestaetigen();
}

function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
        close();
    }
}

onMounted(() => {
    setzeKanalIds();
    dialog = erzeugeLoeschDialog({
        route: () => props.route,
        overlay: modal.value,
        formular: () => document.getElementById(mitKanal('formDelete')) as HTMLFormElement | null,
        // Der alte Öffnungsweg (globale ID) gilt nur für den Dialog ohne Kanal.
        globalThis: props.kanal ? null : globalThis,
    });
    document.addEventListener('keydown', handleKeydown);
    // Ein Klick auf button-delete (data-kit-delete) meldet die ID über das Kit-Ereignis.
    abmelden = onLoeschen(({ id, kanal }) => {
        if (kanalPasst(props.kanal, kanal)) dialog?.oeffnenPerEreignis(id);
    });
});

onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown);
    abmelden?.();
    dialog = null;
});
</script>
