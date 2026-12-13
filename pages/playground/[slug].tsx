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
import {PageLinks} from '@/components/Navigation';
import {type Action, defaultParams} from '@/playground/types';
import {findSketch, sketchSourceUrl, sketches} from '@/playground/registry';
import {classNames} from '@/utils/classNames';
import styles from './index.module.scss';

interface PlaygroundSketchProps {
    readonly slug: string;
}

// _app.tsx předává props stránkám zabalené v `pageProps`.
export default function PlaygroundSketch({pageProps}: { pageProps: PlaygroundSketchProps }) {
    const isCs = useLocale() === 'cs';
    const entry = findSketch(pageProps.slug);

    // The sketch fills this with the handlers of its actions, a new object per sketch so none are left over
    const actions = useMemo<Record<string, () => void | Promise<void>>>(() => ({}), [entry?.slug]); // eslint-disable-line react-hooks/exhaustive-deps
    // The same for the handlers of the upload controls
    const uploads = useMemo<Record<string, (files: File[]) => void | Promise<void>>>(() => ({}), [entry?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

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

    // Images dropped anywhere on the page go to the first upload control of the sketch.
    // The counter follows dragenter/dragleave of the nested elements, the overlay hides only when the drag leaves the window.
    const uploadKey = Object.entries(entry?.controls ?? {}).find(([, control]) => control.type === 'upload')?.[0];
    const [draggingFiles, setDraggingFiles] = useState(false);
    useEffect(() => {
        if (!uploadKey) {
            return;
        }
        let depth = 0;
        const hasFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false;
        const handleEnter = (event: DragEvent) => {
            if (hasFiles(event)) {
                depth++;
                setDraggingFiles(true);
            }
        };
        const handleLeave = (event: DragEvent) => {
            if (hasFiles(event) && --depth <= 0) {
                depth = 0;
                setDraggingFiles(false);
            }
        };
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
            depth = 0;
            setDraggingFiles(false);
            const files = [...(event.dataTransfer?.files ?? [])];
            if (files.length > 0) {
                uploads[uploadKey]?.(files);
            }
        };
        window.addEventListener('dragenter', handleEnter);
        window.addEventListener('dragleave', handleLeave);
        window.addEventListener('dragover', handleOver);
        window.addEventListener('drop', handleDrop);
        return () => {
            window.removeEventListener('dragenter', handleEnter);
            window.removeEventListener('dragleave', handleLeave);
            window.removeEventListener('dragover', handleOver);
            window.removeEventListener('drop', handleDrop);
        };
    }, [uploadKey, uploads]);

    if (!entry) {
        return null;
    }

    const actionEntries = Object.entries(entry.actions ?? {});
    const topActions = actionEntries.filter(([, action]) => !action.section);
    // Sections in the order of their first action
    const sections = [...new Set(actionEntries.flatMap(([, action]) => action.section ? [action.section.cs] : []))]
        .map((cs) => actionEntries.filter(([, action]) => action.section?.cs === cs));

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

    // While files are dragged over the page, the overlay names where they go, e.g. the current option of the layer select
    const upload = uploadKey ? entry.controls?.[uploadKey] : undefined;
    const dropTargetKey = upload?.type === 'upload' ? upload.target : undefined;
    const dropTargetControl = dropTargetKey ? entry.controls?.[dropTargetKey] : undefined;
    const dropTarget = dropTargetKey && dropTargetControl?.type === 'select' ? dropTargetControl.options[params[dropTargetKey]] : undefined;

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
                    {panelControls.length > 0 &&
                        <div className={styles.controls}>
                            {panelControls.map(([key, control]) => {
                                const label = isCs ? control.label.cs : control.label.en;
                                if (control.type === 'pad' || control.type === 'checkbox' || control.type === 'toggle') {
                                    return null;
                                }
                                if (control.type === 'upload') {
                                    return <Upload key={key}
                                                   label={label}
                                                   hint={isCs ? control.hint.cs : control.hint.en}
                                                   accept={control.accept}
                                                   onFiles={(files) => uploads[key]?.(files)}
                                    />;
                                }
                                if (control.type === 'select') {
                                    return <Select key={key}
                                                   label={label}
                                                   value={params[key]}
                                                   options={Object.entries(control.options).map(([option, optionLabel]) => [option, isCs ? optionLabel.cs : optionLabel.en] as const)}
                                                   onChange={(value) => setParam(key, value)}
                                    />;
                                }
                                if (control.type === 'ratio') {
                                    return <RatioPicker key={key}
                                                        label={label}
                                                        value={params[key]}
                                                        options={control.options}
                                                        onChange={(value) => setParam(key, value)}
                                    />;
                                }
                                return control.type === 'slider'
                                    ? <Slider key={key}
                                              label={label}
                                              value={Number(params[key])}
                                              min={control.min}
                                              max={control.max}
                                              step={control.step}
                                              onChange={(value) => setParam(key, String(value))}
                                    />
                                    : <ColorPicker key={key}
                                                   label={label}
                                                   value={params[key]}
                                                   open={colorPopover === key}
                                                   onToggle={() => toggleColorPopover(key)}
                                    />;
                            })}
                        </div>
                    }
                    {sections.map((list) => (
                        <div key={list[0][1].section?.cs} className={styles.section}>
                            <h2>{isCs ? list[0][1].section?.cs : list[0][1].section?.en}</h2>
                            <div className={styles.actions}>
                                {list.map(([key, action]) => renderAction(key, action))}
                            </div>
                        </div>
                    ))}
                    <div className={styles.meta}>
                        <a href={sketchSourceUrl(entry.slug)} target={'_blank'} rel={'noreferrer'}>
                            GitHub
                        </a>
                    </div>
                </div>
            </section>
            <section className={styles.stage}>
                <SketchCanvas key={entry.slug} entry={entry} params={params} actions={actions} uploads={uploads} onControlVisible={setControlVisible} className={styles.canvas}/>
                {draggingFiles &&
                    <div className={styles.dropOverlay} aria-hidden={true}>
                        <span>{isCs ? 'Pusť obrázky' : 'Drop the images'}</span>
                        {dropTarget && <span>→ {isCs ? dropTarget.cs : dropTarget.en}</span>}
                    </div>
                }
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
