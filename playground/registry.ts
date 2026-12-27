import type {PlaygroundEntry} from './types';
import {overheadLineImages, throwupImages, trainImages} from './sketches/sketch_03/gallery.ts';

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
            download: {label: {cs: 'SVG', en: 'SVG'}, icon: '/download.svg', section: {cs: 'Stažení', en: 'Download'}},
            copy: {label: {cs: 'Kopírovat SVG', en: 'Copy SVG'}, icon: '/copy.svg', section: {cs: 'Stažení', en: 'Download'}},
            downloadPng: {label: {cs: 'PNG', en: 'PNG'}, icon: '/download.svg', section: {cs: 'Stažení', en: 'Download'}},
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
        centersRightOfPanel: true,
        actions: {
            // The image added last, whatever layer it's in
            removeLast: {label: {cs: 'Odebrat poslední', en: 'Remove last'}},
            // One for every layer. Short labels, so the three fit on one line with their icons.
            clear1: {label: {cs: 'Vedení', en: 'Lines'}, icon: '/trash.svg', section: {cs: 'Vymazat', en: 'Clear'}, sectionOnTop: true},
            clear2: {label: {cs: 'Vlaky', en: 'Trains'}, icon: '/trash.svg', section: {cs: 'Vymazat', en: 'Clear'}, sectionOnTop: true},
            clear3: {label: {cs: 'Throw-upy', en: 'Throw-ups'}, icon: '/trash.svg', section: {cs: 'Vymazat', en: 'Clear'}, sectionOnTop: true},
            downloadPng: {label: {cs: 'PNG', en: 'PNG'}, icon: '/download.svg', section: {cs: 'Stažení', en: 'Download'}},
        },
        controls: {
            scene: {
                type: 'select',
                label: {cs: 'Scéna', en: 'Scene'},
                options: {
                    ring: {cs: 'Kruh', en: 'Ring'},
                    tracks: {cs: 'Koleje', en: 'Tracks'},
                },
                default: 'ring',
            },
            images: {
                type: 'upload',
                label: {cs: 'Obrázky', en: 'Images'},
                hint: {cs: 'Vyber soubory', en: 'Pick files'},
                accept: 'image/*',
                gallery: [
                    {label: {cs: 'Trolejové vedení', en: 'Overhead lines'}, target: '1', images: overheadLineImages},
                    {label: {cs: 'Vlaky', en: 'Trains'}, target: '2', images: trainImages},
                    {label: {cs: 'Throwupy', en: 'Throw-ups'}, target: '3', images: throwupImages},
                ],
            },
            background: {type: 'color', label: {cs: 'Barva pozadí', en: 'Background color'}, default: '#000000'},
            speed2: {
                type: 'slider', label: {cs: 'Vlaky', en: 'Trains'}, min: 0, max: 90, step: 1, default: 10, ticks: false,
                group: {cs: 'Rychlost (°/s)', en: 'Speed (°/s)'}, showWhen: {key: 'scene', values: ['ring']},
            },
            speed3: {
                type: 'slider', label: {cs: 'Throw-upy', en: 'Throw-ups'}, min: 0, max: 90, step: 1, default: 6, ticks: false,
                group: {cs: 'Rychlost (°/s)', en: 'Speed (°/s)'}, showWhen: {key: 'scene', values: ['ring']},
            },
            // The trains on the tracks, each in the direction of its track; the overhead lines and throw-ups stand there
            speedTracks: {
                type: 'slider', label: {cs: 'Vlaky', en: 'Trains'}, min: 0, max: 300, step: 5, default: 40, ticks: false,
                group: {cs: 'Rychlost (px/s)', en: 'Speed (px/s)'}, showWhen: {key: 'scene', values: ['tracks']},
            },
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
