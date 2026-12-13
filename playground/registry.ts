import type {PlaygroundEntry} from './types';

/**
 * Seznam projektů na /playground — v tomhle pořadí se zobrazují.
 * Nový sketch = nová složka v ./sketches + záznam sem.
 */
export const sketches: PlaygroundEntry[] = [
    {
        slug: 'sketch_01',
        title: {cs: 'Sketch_01', en: 'Sketch_01'},
        cover: '/playground/sketch_01/cover.png',
        actions: {
            clear: {label: {cs: 'Vymazat', en: 'Clear'}, icon: '/trash.svg'},
            download: {label: {cs: 'SVG', en: 'SVG'}, section: {cs: 'Stažení', en: 'Download'}},
            copy: {label: {cs: 'Kopírovat SVG', en: 'Copy SVG'}, section: {cs: 'Stažení', en: 'Download'}},
            downloadPng: {label: {cs: 'PNG', en: 'PNG'}, section: {cs: 'Stažení', en: 'Download'}},
        },
        controls: {
            // Dragging over the canvas moves the whole drawing instead of painting
            move: {type: 'toggle', label: {cs: 'Posunout', en: 'Move'}, icon: '/move.svg', default: false},
            animate: {type: 'checkbox', label: {cs: 'Animovat', en: 'Animate'}, icon: '/animate.svg', default: false},
            grid: {type: 'checkbox', label: {cs: 'Mřížka', en: 'Grid'}, icon: '/grid.svg', default: true},
            // Stands in for the tilt of the device when the animation runs on a computer
            tilt: {type: 'pad', label: {cs: 'Náklon', en: 'Tilt'}, default: '0,0', showWhen: 'animate', hidden: true},
            color: {type: 'color', label: {cs: 'Barva čtverečků', en: 'Tile color'}, default: '#a6ff00'},
            // Only on the canvas, the SVG and PNG downloads stay transparent
            background: {type: 'color', label: {cs: 'Barva pozadí', en: 'Background color'}, default: '#000000'},
            tileSize: {type: 'slider', label: {cs: 'Velikost čtverečku', en: 'Tile size'}, min: 2, max: 20, step: 1, default: 12},
            tileRatio: {type: 'ratio', label: {cs: 'Poměr čtverečku', en: 'Tile ratio'}, options: [0.5, 1, 1.5], default: 1},
            brushSize: {type: 'slider', label: {cs: 'Velikost štětce', en: 'Brush size'}, min: 1, max: 12, step: 1, default: 1},
            // Tiles in a row of one shade at the steepest tilt
            mostRepeats: {type: 'slider', label: {cs: 'Délka trailu', en: 'Trail length'}, min: 1, max: 12, step: 1, default: 6},
            shadeMode: {
                type: 'select',
                label: {cs: 'Stopa', en: 'Trail'},
                options: {
                    lighten: {cs: 'Zesvětlovat', en: 'Lighten'},
                    darken: {cs: 'Ztmavovat', en: 'Darken'},
                    complementary: {cs: 'Komplementární barva', en: 'Complementary color'},
                },
                default: 'lighten',
            },
            shadeParts: {
                type: 'slider', label: {cs: 'Počet odstínů', en: 'Shade count'}, min: 2, max: 10, step: 1, default: 4,
                showWhen: {key: 'shadeMode', values: ['lighten', 'darken']},
            },
        },
        load: () => import('./sketches/sketch_01/sketch'),
    },
    {
        slug: 'sketch_03',
        title: {cs: 'Sketch_03', en: 'Sketch_03'},
        cover: '/playground/sketch_03/cover.png',
        // three.js, the images are extruded into rings in 3D
        runtime: 'dom',
        actions: {
            removeLast: {label: {cs: 'Odebrat poslední', en: 'Remove last'}},
            clear: {label: {cs: 'Vymazat vrstvu', en: 'Clear layer'}, icon: '/trash.svg'},
            downloadPng: {label: {cs: 'PNG', en: 'PNG'}, section: {cs: 'Stažení', en: 'Download'}},
        },
        controls: {
            // Where uploaded and dropped images go; the top actions work on it too
            layer: {
                type: 'select',
                label: {cs: 'Vrstva', en: 'Layer'},
                options: {
                    '1': {cs: '1 – Proti směru, opakuje se', en: '1 – Counter-clockwise, repeated'},
                    '2': {cs: '2 – Po směru hodin, spojuje se', en: '2 – Clockwise, joined'},
                    '3': {cs: '3 – Proti směru, náhodně', en: '3 – Counter-clockwise, random'},
                },
                default: '2',
            },
            images: {
                type: 'upload',
                label: {cs: 'Obrázky', en: 'Images'},
                hint: {cs: 'Přetáhni sem nebo vyber soubory', en: 'Drop here or pick files'},
                accept: 'image/*',
                target: 'layer',
            },
            background: {type: 'color', label: {cs: 'Barva pozadí', en: 'Background color'}, default: '#000000'},
            // Height of layer 2 in pixels, every image is scaled to it without smoothing.
            // Keys aren't plain numbers, JS would list those before `auto`.
            resolution: {
                type: 'select',
                label: {cs: 'Rozlišení vrstvy 2 (px na výšku)', en: 'Resolution of layer 2 (px of height)'},
                options: {
                    auto: {cs: 'Podle prvního obrázku', en: 'From the first image'},
                    '16px': {cs: '16 px', en: '16 px'},
                    '32px': {cs: '32 px', en: '32 px'},
                    '48px': {cs: '48 px', en: '48 px'},
                    '64px': {cs: '64 px', en: '64 px'},
                    '96px': {cs: '96 px', en: '96 px'},
                    '128px': {cs: '128 px', en: '128 px'},
                },
                default: 'auto',
            },
            // How deep every ring is extruded towards the axis, in % of the radius of layer 2. The rings don't overlap,
            // layer 1 sits inside layer 2 and ends at the axis at the latest.
            depth1: {type: 'slider', label: {cs: 'Hloubka vrstvy 1 (% poloměru)', en: 'Depth of layer 1 (% of radius)'}, min: 0, max: 100, step: 1, default: 6},
            depth2: {type: 'slider', label: {cs: 'Hloubka vrstvy 2 (% poloměru)', en: 'Depth of layer 2 (% of radius)'}, min: 0, max: 100, step: 1, default: 30},
            depth3: {type: 'slider', label: {cs: 'Hloubka vrstvy 3 (% poloměru)', en: 'Depth of layer 3 (% of radius)'}, min: 0, max: 100, step: 1, default: 6},
            // In heights of layer 2
            spacing: {type: 'slider', label: {cs: 'Rozestup vrstvy 1', en: 'Spacing of layer 1'}, min: 0.5, max: 12, step: 0.5, default: 3},
            speed1: {type: 'slider', label: {cs: 'Rychlost vrstvy 1 (°/s)', en: 'Speed of layer 1 (°/s)'}, min: 0, max: 90, step: 1, default: 4},
            speed2: {type: 'slider', label: {cs: 'Rychlost vrstvy 2 (°/s)', en: 'Speed of layer 2 (°/s)'}, min: 0, max: 90, step: 1, default: 10},
            speed3: {type: 'slider', label: {cs: 'Rychlost vrstvy 3 (°/s)', en: 'Speed of layer 3 (°/s)'}, min: 0, max: 90, step: 1, default: 6},
        },
        load: () => import('./sketches/sketch_03/sketch'),
    },
    // Hidden for now
    // {
    //     slug: 'gyroscope',
    //     title: {cs: 'Sketch_02', en: 'Sketch_02'},
    //     controls: {
    //         tileSize: {type: 'slider', label: {cs: 'Velikost čtverečku', en: 'Tile size'}, min: 2, max: 20, step: 1, default: 20},
    //         tileRatio: {type: 'ratio', label: {cs: 'Poměr čtverečku', en: 'Tile ratio'}, options: [0.5, 1, 1.5], default: 1},
    //     },
    //     load: () => import('./sketches/gyroscope/sketch'),
    // },
];

const REPOSITORY_URL = 'https://github.com/hiiampadik/BM_Nextjs';

/** Složka se všemi sketchi na GitHubu */
export const SOURCE_URL = `${REPOSITORY_URL}/tree/main/playground/sketches`;

/** Zdroják jednoho sketche na GitHubu — počítá s konvencí sketches/<slug>/sketch.ts */
export const sketchSourceUrl = (slug: string): string =>
    `${REPOSITORY_URL}/blob/main/playground/sketches/${slug}/sketch.ts`;

export const findSketch = (slug: string): PlaygroundEntry | undefined =>
    sketches.find((sketch) => sketch.slug === slug);
