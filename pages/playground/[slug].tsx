import React, {CSSProperties, useEffect, useMemo, useRef, useState} from 'react';
import Image from 'next/image';
import {useLocale} from '@/utils/locale';
import {GetStaticPaths, GetStaticProps} from 'next';
import Layout from '@/components/Layout';
import SketchCanvas from '@/components/Playground/SketchCanvas';
import ColorPicker from '@/components/Playground/ColorPicker';
import ColorPopover, {POPOVER_WIDTH} from '@/components/Playground/ColorPopover';
import {type Position, useDrag} from '@/components/Playground/useDrag';
import Slider from '@/components/Playground/Slider';
import RatioPicker from '@/components/Playground/RatioPicker';
import Select from '@/components/Playground/Select';
import Pad from '@/components/Playground/Pad';
import Upload from '@/components/Playground/Upload';
import IconPicker from '@/components/Playground/IconPicker';
import Gallery, {GALLERY_WIDTH} from '@/components/Playground/Gallery';
import {PageLinks} from '@/components/Navigation';
import {type Action, type Control, defaultParams, type Localized} from '@/playground/types';
import {GALLERY_DRAG_TYPE, GALLERY_TARGET_TYPE, galleryFile} from '@/playground/lib/gallery';
import {findSketch, sketchSourceUrl, sketches} from '@/playground/registry';
import {classNames} from '@/utils/classNames';
import styles from './index.module.scss';

interface PlaygroundSketchProps {
    readonly slug: string;
}

// Sides (width, height) of the frames that can be shown over the sketch, the full height of the stage
const FRAMES: readonly (readonly [number, number])[] = [[9, 16], [4, 5]];

// _app.tsx předává props stránkám zabalené v `pageProps`.
export default function PlaygroundSketch({pageProps}: { pageProps: PlaygroundSketchProps }) {
    const isCs = useLocale() === 'cs';
    const entry = findSketch(pageProps.slug);

    // The sketch fills this with the handlers of its actions, a new object per sketch so none are left over
    const actions = useMemo<Record<string, () => void | Promise<void>>>(() => ({}), [entry?.slug]); // eslint-disable-line react-hooks/exhaustive-deps
    // The same for the handlers of the upload controls
    const uploads = useMemo<Record<string, (files: File[], target?: string) => void | Promise<void>>>(() => ({}), [entry?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

    // Space at the left edge of the sketch that the panel covers, the sketch centers its picture in the rest
    const viewInset = useMemo(() => ({left: 0}), [entry?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

    // Control values per sketch, so moving to another sketch starts from its own defaults
    const [changedParams, setChangedParams] = useState<Record<string, Record<string, string>>>({});
    const params = useMemo(
        () => entry ? {...defaultParams(entry), ...changedParams[entry.slug]} : {},
        [entry, changedParams],
    );
    const setParam = (key: string, value: string) => {
        if (entry) {
            setChangedParams((current) => ({...current, [entry.slug]: {...current[entry.slug], [key]: value}}));
        }
    };

    // Controls the sketch showed or hid (ctx.setControlVisible), per sketch like the params
    const [controlVisibility, setControlVisibility] = useState<Record<string, Record<string, boolean>>>({});
    const setControlVisible = (key: string, visible: boolean) => {
        if (entry) {
            setControlVisibility((current) => ({...current, [entry.slug]: {...current[entry.slug], [key]: visible}}));
        }
    };

    // The panel floats over the sketch; minimized, only the button to bring it back stays in the corner of the stage
    const [panelMinimized, setPanelMinimized] = useState(false);
    const minimizeLabel = isCs ? 'Minimalizovat panel' : 'Minimize panel';
    const showLabel = isCs ? 'Zobrazit panel' : 'Show panel';

    // The panel is dragged by its header, until then it sits in the corner given by the styles.
    // It moves only where it floats (from the small tablet up), on the phone it lies in the page.
    const panelRef = useRef<HTMLElement>(null);
    const [panelPosition, setPanelPosition] = useState<Position | null>(null);
    const panelDrag = useDrag(() => {
        const panel = panelRef.current;
        if (!panel || getComputedStyle(panel).position !== 'fixed') {
            return null;
        }
        const {left, top} = panel.getBoundingClientRect();
        return {x: left, y: top};
    }, ({x, y}) => {
        const panel = panelRef.current!;
        const style = getComputedStyle(panel);
        // Lower down the panel gets shorter to keep the inset from the bottom edge, down to its minimum height
        const lowest = window.innerHeight - parseFloat(style.minHeight) - parseFloat(style.getPropertyValue('--panel-inset'));
        return {
            x: Math.min(Math.max(0, window.innerWidth - panel.offsetWidth), Math.max(0, x)),
            y: Math.min(Math.max(0, lowest), Math.max(0, y)),
        };
    }, setPanelPosition);

    // The same inset for the page, the frames follow it
    const [panelInset, setPanelInset] = useState(0);
    useEffect(() => {
        const update = () => {
            const panel = panelRef.current;
            // Only where the panel floats over the sketch, on the phone it lies above it
            viewInset.left = panel && !panelMinimized && getComputedStyle(panel).position === 'fixed' ? panel.getBoundingClientRect().right : 0;
            setPanelInset(viewInset.left);
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, [viewInset, panelMinimized, panelPosition]);

    // Frames of a picture of these sides (width, height) over the sketch, the same for all sketches
    const [shownFrames, setShownFrames] = useState<Record<string, boolean>>({});
    const toggleFrame = (key: string) => setShownFrames((current) => ({...current, [key]: !current[key]}));
    // Moved like the picture of a sketch that centers it right of the panel (the same limit as in sketch_03)
    const [stageWidth, setStageWidth] = useState(0);
    useEffect(() => {
        const update = () => setStageWidth(window.innerWidth);
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);
    const frameShift = entry?.centersRightOfPanel ? Math.min(panelInset, stageWidth * 0.8) / 2 : 0;

    // The color of one control is picked in a popover. It's independent of the panel, minimizing the panel leaves it open.
    // It keeps its position once dragged, also when another color control opens it. Another click on the color closes it.
    const [colorPopover, setColorPopover] = useState<string | null>(null);
    const [popoverPosition, setPopoverPosition] = useState<Position | null>(null);
    const toggleColorPopover = (key: string) => {
        if (colorPopover === key) {
            setColorPopover(null);
            return;
        }
        setColorPopover(key);
        if (!popoverPosition) {
            // Right of the panel at its top, or inside the window when there's no room
            const panel = panelRef.current?.getBoundingClientRect();
            const gap = 16;
            setPopoverPosition({
                x: Math.max(0, Math.min((panel?.right ?? 0) + gap, window.innerWidth - POPOVER_WIDTH - gap)),
                y: Math.max(gap, panel?.top ?? 0),
            });
        }
    };

    // The gallery of the upload control floats like the color popover, in a window of its own that keeps its position once dragged
    const [galleryOpen, setGalleryOpen] = useState(false);
    const [galleryPosition, setGalleryPosition] = useState<Position | null>(null);
    const toggleGallery = () => {
        if (galleryOpen) {
            setGalleryOpen(false);
            return;
        }
        setGalleryOpen(true);
        if (!galleryPosition) {
            // Right of the panel at its top, or inside the window when there's no room
            const panel = panelRef.current?.getBoundingClientRect();
            const gap = 16;
            setGalleryPosition({
                x: Math.max(0, Math.min((panel?.right ?? 0) + gap, window.innerWidth - GALLERY_WIDTH - gap)),
                y: Math.max(gap, panel?.top ?? 0),
            });
        }
    };

    // Fullscreen of the whole page, so the panel stays over the sketch and can still be minimized.
    // iPhone Safari can't put an element into fullscreen, there the button is left out.
    const [canFullscreen, setCanFullscreen] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    useEffect(() => {
        setCanFullscreen(document.fullscreenEnabled);
        // Esc and the browser's own close button leave fullscreen without the button, so the state follows the browser
        const handleFullscreenChange = () => {
            setFullscreen(document.fullscreenElement !== null);
            if (!document.fullscreenElement) {
                // Safari animates the page back after its own close button and the size the sketch
                // reads right after the change is still the fullscreen one – resize once more when it settles
                setTimeout(() => window.dispatchEvent(new Event('resize')), 500);
            }
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);
    const toggleFullscreen = () => {
        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            document.documentElement.requestFullscreen();
        }
    };
    const fullscreenLabel = fullscreen
        ? (isCs ? 'Ukončit celou obrazovku' : 'Exit fullscreen')
        : (isCs ? 'Celá obrazovka' : 'Fullscreen');

    // Images dragged out of the gallery and dropped anywhere on the page go to the first upload control of the sketch.
    // Files from the computer are switched off (commented out below). Nothing is shown while an image is dragged.
    const uploadKey = Object.entries(entry?.controls ?? {}).find(([, control]) => control.type === 'upload')?.[0];
    useEffect(() => {
        if (!uploadKey) {
            return;
        }
        // An image dragged out of the gallery; dropping files from the computer ('Files') is switched off
        const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes(GALLERY_DRAG_TYPE) ?? false;
        const handleOver = (event: DragEvent) => {
            if (hasFiles(event)) {
                // Without it the browser opens the dropped file instead of handing it over
                event.preventDefault();
            }
        };
        const handleDrop = (event: DragEvent) => {
            if (!hasFiles(event)) {
                return;
            }
            event.preventDefault();
            // Files from the computer:
            // const files = [...(event.dataTransfer?.files ?? [])];
            // if (files.length > 0) {
            //     uploads[uploadKey]?.(files);
            //     return;
            // }
            const url = event.dataTransfer?.getData(GALLERY_DRAG_TYPE);
            const target = event.dataTransfer?.getData(GALLERY_TARGET_TYPE) || undefined;
            if (url) {
                galleryFile(url).then((file) => file && uploads[uploadKey]?.([file], target));
            }
        };
        window.addEventListener('dragover', handleOver);
        window.addEventListener('drop', handleDrop);
        return () => {
            window.removeEventListener('dragover', handleOver);
            window.removeEventListener('drop', handleDrop);
        };
    }, [uploadKey, uploads]);

    if (!entry) {
        return null;
    }

    const actionEntries = Object.entries(entry.actions ?? {});
    const topActions = actionEntries.filter(([, action]) => !action.section);
    // Sections in the order of their first action, some of them above the controls
    const sections = [...new Set(actionEntries.flatMap(([, action]) => action.section ? [action.section.cs] : []))]
        .map((cs) => actionEntries.filter(([, action]) => action.section?.cs === cs));
    const topSections = sections.filter((list) => list[0][1].sectionOnTop);
    const bottomSections = sections.filter((list) => !list[0][1].sectionOnTop);
    // Without a heading, the buttons say what they do with their icons
    const renderSection = (list: (readonly [string, Action])[], className?: string) => (
        <div key={list[0][1].section?.cs}
             className={classNames([styles.section, className])}
             role={'group'}
             aria-label={isCs ? list[0][1].section?.cs : list[0][1].section?.en}
        >
            <div className={styles.actions}>
                {list.map(([key, action]) => renderAction(key, action))}
            </div>
        </div>
    );

    const controlEntries = Object.entries(entry.controls ?? {});
    // Toggles and checkboxes sit after the top actions in a grid of two columns and pads under them,
    // the rest of the controls below the section
    const toggles = controlEntries.flatMap(([key, control]) => control.type === 'toggle' ? [[key, control] as const] : []);
    const checkboxes = controlEntries.flatMap(([key, control]) => control.type === 'checkbox' ? [[key, control] as const] : []);
    const pads = controlEntries.flatMap(([key, control]) => {
        if (control.type !== 'pad') {
            return [];
        }
        const visible = controlVisibility[entry.slug]?.[key] ?? !control.hidden;
        const shown = visible && (!control.showWhen || params[control.showWhen] === 'true');
        return shown ? [[key, control] as const] : [];
    });
    const panelControls = controlEntries.filter(([, control]) => control.type !== 'checkbox' && control.type !== 'toggle' && control.type !== 'pad'
        && (control.type !== 'slider' || !control.showWhen || control.showWhen.values.includes(params[control.showWhen.key])));

    const upload = uploadKey ? entry.controls?.[uploadKey] : undefined;
    const gallery = upload?.type === 'upload' ? upload.gallery : undefined;

    // Neighbouring sliders of one group are put into a section that can be collapsed, the other controls stand alone
    const controlGroups = panelControls.reduce<{ group?: Localized, controls: (readonly [string, Control])[] }[]>((items, [key, control]) => {
        const group = control.type === 'slider' ? control.group : undefined;
        const last = items[items.length - 1];
        if (group && last?.group?.cs === group.cs) {
            last.controls.push([key, control]);
        } else {
            items.push({group, controls: [[key, control]]});
        }
        return items;
    }, []);

    const renderControl = (key: string, control: Control) => {
        const label = isCs ? control.label.cs : control.label.en;
        switch (control.type) {
            case 'pad':
            case 'checkbox':
            case 'toggle':
                return null;
            case 'upload':
                return <Upload key={key}
                               label={label}
                               hint={isCs ? control.hint.cs : control.hint.en}
                               accept={control.accept}
                               onFiles={(files) => uploads[key]?.(files)}
                               galleryLabel={control.gallery ? (isCs ? 'Galerie' : 'Gallery') : undefined}
                               onOpenGallery={toggleGallery}
                />;
            case 'select':
                return <Select key={key}
                               label={label}
                               value={params[key]}
                               options={Object.entries(control.options).map(([option, optionLabel]) => [option, isCs ? optionLabel.cs : optionLabel.en] as const)}
                               onChange={(value) => setParam(key, value)}
                />;
            case 'choice':
                return <IconPicker key={key}
                                   label={label}
                                   value={params[key]}
                                   options={Object.entries(control.options).map(([option, {label: optionLabel, icon}]) => [option, isCs ? optionLabel.cs : optionLabel.en, icon] as const)}
                                   onChange={(value) => setParam(key, value)}
                />;
            case 'ratio':
                return <RatioPicker key={key}
                                    label={label}
                                    value={params[key]}
                                    options={control.options}
                                    onChange={(value) => setParam(key, value)}
                />;
            case 'slider':
                return <Slider key={key}
                               label={label}
                               value={Number(params[key])}
                               min={control.min}
                               max={control.max}
                               step={control.step}
                               ticks={control.ticks}
                               onChange={(value) => setParam(key, String(value))}
                />;
            case 'color':
                return <ColorPicker key={key}
                                    label={label}
                                    value={params[key]}
                                    open={colorPopover === key}
                                    onToggle={() => toggleColorPopover(key)}
                />;
        }
    };

    const renderAction = (key: string, action: Action) => (
        <button key={key} className={styles.actionButton} onClick={() => actions[key]?.()}>
            {action.icon && <Image src={action.icon} alt={''} width={12} height={12}/>}
            {isCs ? action.label.cs : action.label.en}
        </button>
    );

    // Toggles and checkboxes look the same: a button that stays pressed (inverted) until clicked again
    const renderToggle = (key: string, label: string, icon?: string) => {
        const pressed = params[key] === 'true';
        return (
            <button key={key}
                    className={classNames([styles.actionButton, pressed && styles.actionButtonPressed])}
                    onClick={() => setParam(key, String(!pressed))}
                    aria-pressed={pressed}
            >
                {icon && <Image src={icon} alt={''} width={12} height={12}/>}
                {label}
            </button>
        );
    };

    return (
        <Layout title={isCs ? entry.title.cs : entry.title.en}>
            <section ref={panelRef}
                     className={classNames([styles.info, panelMinimized && styles.infoHidden])}
                     style={panelPosition ? {'--panel-left': `${panelPosition.x}px`, '--panel-top': `${panelPosition.y}px`} as CSSProperties : undefined}
            >
                {/* Stays at the top of the panel, only the content under it scrolls. The panel is dragged by it. */}
                <header className={classNames([styles.panelHeader, panelDrag.dragging && styles.panelHeaderDragging])} {...panelDrag.handlers}>
                    <PageLinks inPanel={true}/>
                    <h1 className={styles.panelTitle}>{isCs ? entry.title.cs : entry.title.en}</h1>
                    {canFullscreen &&
                        <button className={classNames([styles.panelButton, styles.headerButton])}
                                onClick={toggleFullscreen}
                                aria-label={fullscreenLabel}
                                title={fullscreenLabel}
                        >
                            <Image src={'/fullScreen.svg'} alt={''} width={12} height={12} className={styles.fullscreenIcon}/>
                        </button>
                    }
                    <button className={classNames([styles.panelButton, styles.headerButton])}
                            onClick={() => setPanelMinimized(true)}
                            aria-label={minimizeLabel}
                            title={minimizeLabel}
                    >
                        <span className={styles.dash}/>
                    </button>
                </header>
                <div className={styles.panelBody}>
                    {(topActions.length > 0 || toggles.length > 0 || checkboxes.length > 0) &&
                        <div className={styles.section}>
                            {/* Actions, then toggles, then checkboxes, two in a row */}
                            <div className={styles.topActions}>
                                {topActions.map(([key, action]) => renderAction(key, action))}
                                {[...toggles, ...checkboxes].map(([key, control]) => renderToggle(key, isCs ? control.label.cs : control.label.en, control.icon))}
                            </div>
                            {pads.map(([key, control]) => (
                                <Pad key={key}
                                     label={isCs ? control.label.cs : control.label.en}
                                     value={params[key]}
                                     onChange={(value) => setParam(key, value)}
                                />
                            ))}
                        </div>
                    }
                    {topSections.map((list) => renderSection(list, styles.topSection))}
                    {panelControls.length > 0 &&
                        <div className={styles.controls}>
                            {controlGroups.map((item) => item.group
                                ? (
                                    <details key={item.group.cs} className={styles.group}>
                                        <summary className={styles.groupSummary}>
                                            <span>{isCs ? item.group.cs : item.group.en}</span>
                                            <svg className={styles.groupChevron} viewBox={'0 0 20 12'} aria-hidden={true}>
                                                <polyline points={'1,1 10,10 19,1'}/>
                                            </svg>
                                        </summary>
                                        <div className={styles.groupBody}>
                                            {item.controls.map(([key, control]) => renderControl(key, control))}
                                        </div>
                                    </details>
                                )
                                : item.controls.map(([key, control]) => renderControl(key, control)))}
                        </div>
                    }
                    {bottomSections.map((list) => renderSection(list))}
                    {/* Not a control of the sketch, the page draws it over any sketch */}
                    <div className={styles.section}>
                        <div className={styles.topActions}>
                            {FRAMES.map(([width, height]) => {
                                const key = `${width}:${height}`;
                                return (
                                    <button key={key}
                                            className={classNames([styles.actionButton, shownFrames[key] && styles.actionButtonPressed])}
                                            onClick={() => toggleFrame(key)}
                                            aria-pressed={shownFrames[key] ?? false}
                                    >
                                        {isCs ? `Rámeček ${key}` : `${key} frame`}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <div className={styles.meta}>
                        <a href={sketchSourceUrl(entry.slug)} target={'_blank'} rel={'noreferrer'}>
                            GitHub
                        </a>
                    </div>
                </div>
            </section>
            <section className={styles.stage}>
                <SketchCanvas key={entry.slug} entry={entry} params={params} actions={actions} uploads={uploads} viewInset={viewInset} onControlVisible={setControlVisible} className={styles.canvas}/>
                {/* Blended as one, so the edges the frames share don't cancel each other out */}
                <div className={styles.frames} style={{'--frame-shift': `${frameShift}px`} as CSSProperties} aria-hidden={true}>
                    {FRAMES.filter(([width, height]) => shownFrames[`${width}:${height}`]).map(([width, height]) => (
                        <div key={`${width}:${height}`} className={styles.frame} style={{aspectRatio: `${width} / ${height}`}}/>
                    ))}
                </div>
                {panelMinimized &&
                    <button className={classNames([styles.panelButton, styles.showButton])}
                            onClick={() => setPanelMinimized(false)}
                            aria-label={showLabel}
                            title={showLabel}
                    >
                        <span aria-hidden={true}>+</span>
                    </button>
                }
            </section>
            {colorPopover && popoverPosition && entry.controls?.[colorPopover] &&
                <ColorPopover title={isCs ? entry.controls[colorPopover].label.cs : entry.controls[colorPopover].label.en}
                              closeLabel={isCs ? 'Zavřít' : 'Close'}
                              value={params[colorPopover]}
                              onChange={(value) => setParam(colorPopover, value)}
                              onClose={() => setColorPopover(null)}
                              position={popoverPosition}
                              onMove={setPopoverPosition}
                />
            }
            {galleryOpen && galleryPosition && gallery &&
                <Gallery title={isCs ? 'Galerie' : 'Gallery'}
                         closeLabel={isCs ? 'Zavřít' : 'Close'}
                         tabs={gallery.map((tab) => ({label: isCs ? tab.label.cs : tab.label.en, images: tab.images, target: tab.target}))}
                         onAdd={uploadKey
                             ? (url, target) => galleryFile(url).then((file) => file && uploads[uploadKey]?.([file], target))
                             : undefined}
                         position={galleryPosition}
                         onMove={setGalleryPosition}
                         onClose={() => setGalleryOpen(false)}
                />
            }
        </Layout>
    );
}

export const getStaticPaths: GetStaticPaths = async () => ({
    paths: sketches.map(({slug}) => ({params: {slug}})),
    fallback: false,
});

export const getStaticProps: GetStaticProps<PlaygroundSketchProps> = async (context) => {
    const slug = context.params?.slug;
    if (typeof slug !== 'string' || !findSketch(slug)) {
        return {notFound: true};
    }
    return {props: {slug}};
};
