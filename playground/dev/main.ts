/// <reference types="vite/client" />
import type p5 from 'p5';
import {sketches} from '../registry';
import {mountSketch} from '../mount';

const list = document.getElementById('list')!;
const stage = document.getElementById('stage')!;

let current: p5 | undefined;
let mountToken = 0;

const currentSlug = () => decodeURIComponent(location.hash.slice(1)) || sketches[0]?.slug;

function renderList(activeSlug: string | undefined) {
    list.replaceChildren(
        ...sketches.map((entry) => {
            const link = document.createElement('a');
            link.href = `#${entry.slug}`;
            link.className = entry.slug === activeSlug ? 'active' : '';
            link.innerHTML = `<span></span><span>${entry.year}</span>`;
            link.firstElementChild!.textContent = entry.title.cs;
            return link;
        }),
    );
}

async function show(slug: string | undefined) {
    const token = ++mountToken;
    current?.remove();
    current = undefined;
    stage.replaceChildren();
    renderList(slug);

    const entry = sketches.find((sketch) => sketch.slug === slug);
    if (!entry) {
        stage.innerHTML = `<pre>Sketch „${slug ?? ''}“ není v playground/registry.ts.</pre>`;
        return;
    }
    document.title = `${entry.title.cs} — Playground dev`;

    try {
        const instance = await mountSketch(entry, stage);
        if (token !== mountToken) {
            instance.remove();
        } else {
            current = instance;
        }
    } catch (e) {
        console.error(e);
        const pre = document.createElement('pre');
        pre.textContent = e instanceof Error ? (e.stack ?? e.message) : String(e);
        stage.replaceChildren(pre);
    }
}

const onHashChange = () => show(currentSlug());
const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === '\\') {
        document.body.classList.toggle('solo');
        // Canvas se přizpůsobí novému místu přes p.windowResized.
        window.dispatchEvent(new Event('resize'));
    }
};

window.addEventListener('hashchange', onHashChange);
window.addEventListener('keydown', onKeyDown);
show(currentSlug());

// Hot reload: změna sketche (nebo registry) se probublá až sem — starou instanci uklidíme
// a modul se spustí znovu, takže sketch naběhne s novým kódem bez reloadu stránky.
if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        mountToken++;
        current?.remove();
        window.removeEventListener('hashchange', onHashChange);
        window.removeEventListener('keydown', onKeyDown);
    });
    import.meta.hot.accept();
}
