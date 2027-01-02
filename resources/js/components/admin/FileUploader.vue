<script setup lang="ts">
import 'filepond/dist/filepond.min.css';
import type { ActualFileObject } from 'filepond';
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{ folder: string; accept: string; maxMb?: number }>();
const emit = defineEmits<{
    picked: [file: File];
    uploaded: [url: string];
    busy: [change: 1 | -1];
}>();

// Small pieces so uploads work even on servers with the default (small) PHP limits.
const CHUNK = 1.5 * 1024 * 1024;
const input = ref<HTMLInputElement | null>(null);
const message = ref('');
let pond: any = null;
let active: AbortController | null = null;
let gone = false;

const xsrf = () =>
    decodeURIComponent(
        document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)?.[1] ?? '',
    );

const send = async (url: string, init: RequestInit) => {
    const res = await fetch(url, {
        ...init,
        credentials: 'same-origin',
        headers: { Accept: 'application/json', 'X-XSRF-TOKEN': xsrf() },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok)
        throw new Error(body.message || `Upload failed (${res.status})`);
    return body;
};

// Each piece is tried 3 times, so a short network drop does not restart the file
const retry = async (url: string, init: RequestInit) => {
    for (let attempt = 1; ; attempt++) {
        try {
            return await send(url, init);
        } catch (e) {
            if (attempt === 3 || init.signal?.aborted) throw e;
            await new Promise((r) => setTimeout(r, attempt * 2000));
        }
    }
};

const process = (
    _field: string,
    file: ActualFileObject,
    _meta: unknown,
    load: (id: string) => void,
    error: (text: string) => void,
    progress: (known: boolean, done: number, total: number) => void,
    abort: () => void,
) => {
    if (props.maxMb && file.size > props.maxMb * 1024 * 1024) {
        const mb = (file.size / 1024 / 1024).toFixed(0);
        message.value = `This video is ${mb} MB. The limit is ${props.maxMb} MB. Please make it smaller, or paste a YouTube link instead.`;
        error(message.value);
        return { abort: () => abort() };
    }

    emit('picked', file as File);
    const controller = new AbortController();
    active = controller;
    const id = crypto.randomUUID();
    const total = Math.max(1, Math.ceil(file.size / CHUNK));
    message.value = '';
    emit('busy', 1);

    (async () => {
        try {
            for (let i = 0; i < total; i++) {
                const data = new FormData();
                data.append('upload_id', id);
                data.append('index', String(i));
                data.append(
                    'chunk',
                    file.slice(i * CHUNK, (i + 1) * CHUNK),
                    'chunk',
                );
                await retry('/admin/uploads/chunk', {
                    method: 'POST',
                    body: data,
                    signal: controller.signal,
                });
                progress(true, Math.min((i + 1) * CHUNK, file.size), file.size);
            }

            const data = new FormData();
            data.append('upload_id', id);
            data.append('total', String(total));
            data.append('name', file.name);
            data.append('folder', props.folder);
            const result = await send('/admin/uploads/finish', {
                method: 'POST',
                body: data,
                signal: controller.signal,
            });
            load(id);
            emit('uploaded', result.url);
        } catch (e) {
            if (!controller.signal.aborted) {
                message.value = (e as Error).message;
                error(message.value);
            }
        } finally {
            emit('busy', -1);
        }
    })();

    return {
        abort: () => {
            controller.abort();
            abort();
        },
    };
};

const revert = (
    id: string,
    load: () => void,
    error: (text: string) => void,
) => {
    send(`/admin/uploads/${id}`, { method: 'DELETE' })
        .then(() => {
            emit('uploaded', '');
            load();
        })
        .catch((e) => error(e.message));
};

onMounted(async () => {
    const FilePond = await import('filepond');
    if (gone || !input.value) return;
    pond = FilePond.create(input.value, {
        credits: false,
        labelIdle:
            'Drop a file here or <span class="filepond--label-action">browse</span>',
        server: { process, revert },
    });
});

onBeforeUnmount(() => {
    gone = true;
    active?.abort();
    pond?.destroy();
});
</script>

<template>
    <div>
        <input ref="input" type="file" :accept="accept" />
        <span v-if="message" class="a-error">{{ message }}</span>
    </div>
</template>
