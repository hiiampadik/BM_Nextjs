import type {PlaygroundEntry} from './types';
import {overheadLineImages, throwupImages, trainImages} from './sketches/sketch_03/gallery';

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
            track: {type: 'checkbox', label: {cs: 'Koleje', en: 'Track'}, default: true},
            // Where uploaded and dropped images go; the top actions work on it too
            layer: {
                type: 'choice',
                label: {cs: 'Vrstva', en: 'Layer'},
                options: {
                    '1': {label: {cs: 'Trakční vedení', en: 'Overhead lines'}, icon: '/layerOverhead.svg'},
                    '2': {label: {cs: 'Vlaky', en: 'Trains'}, icon: '/layerTrain.svg'},
                    '3': {label: {cs: 'Throw-upy', en: 'Throw-ups'}, icon: '/layerThrowup.svg'},
                },
                default: '2',
            },
            images: {
                type: 'upload',
                label: {cs: 'Obrázky', en: 'Images'},
                hint: {cs: 'Přetáhni sem nebo vyber soubory', en: 'Drop here or pick files'},
                accept: 'image/*',
                target: 'layer',
                gallery: [
                    {label: {cs: 'Trolejové vedení', en: 'Overhead lines'}, images: overheadLineImages},
                    {label: {cs: 'Vlaky', en: 'Trains'}, images: trainImages},
                    {label: {cs: 'Throwupy', en: 'Throw-ups'}, images: throwupImages},
                ],
            },
            background: {type: 'color', label: {cs: 'Barva pozadí', en: 'Background color'}, default: '#000000'},
            // In heights of layer 1
            spacing: {type: 'slider', label: {cs: 'Rozestup trakčního vedení', en: 'Spacing of overhead lines'}, min: 0.25, max: 4, step: 0.25, default: 1},
            // How deep every ring is extruded towards the axis, in % of the radius of the trains. The rings don't overlap,
            // the overhead lines sit inside the trains and end at the axis at the latest.
            depth1: {type: 'slider', label: {cs: 'Trakční vedení', en: 'Overhead lines'}, min: 0, max: 100, step: 1, default: 4, group: {cs: 'Hloubka (% poloměru)', en: 'Depth (% of radius)'}},
            depth2: {type: 'slider', label: {cs: 'Vlaky', en: 'Trains'}, min: 0, max: 100, step: 1, default: 30, group: {cs: 'Hloubka (% poloměru)', en: 'Depth (% of radius)'}},
            depth3: {type: 'slider', label: {cs: 'Throw-upy', en: 'Throw-ups'}, min: 0, max: 100, step: 1, default: 2, group: {cs: 'Hloubka (% poloměru)', en: 'Depth (% of radius)'}},
            speed2: {type: 'slider', label: {cs: 'Vlaky', en: 'Trains'}, min: 0, max: 90, step: 1, default: 10, group: {cs: 'Rychlost (°/s)', en: 'Speed (°/s)'}},
            speed3: {type: 'slider', label: {cs: 'Throw-upy', en: 'Throw-ups'}, min: 0, max: 90, step: 1, default: 6, group: {cs: 'Rychlost (°/s)', en: 'Speed (°/s)'}},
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
