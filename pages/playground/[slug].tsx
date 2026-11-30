import React, {useEffect, useMemo, useRef, useState} from 'react';
import Image from 'next/image';
import {useLocale} from '@/utils/locale';
import {GetStaticPaths, GetStaticProps} from 'next';
import Layout from '@/components/Layout';
import SketchCanvas from '@/components/Playground/SketchCanvas';
import ColorPicker from '@/components/Playground/ColorPicker';
import Slider from '@/components/Playground/Slider';
import BrushPicker from '@/components/Playground/BrushPicker';
import Checkbox from '@/components/Playground/Checkbox';
import Pad from '@/components/Playground/Pad';
import {defaultParams} from '@/playground/types';
import {findSketch, sketchSourceUrl, sketches} from '@/playground/registry';
import {classNames} from '@/utils/classNames';
import styles from './index.module.scss';

type ViewMode ='default' | 'panelHidden' | 'fullscreen';

interface PlaygroundSketchProps {
    readonly slug: string;
}

// _app.tsx předává props stránkám zabalené v `pageProps`.
export default function PlaygroundSketch({pageProps}: { pageProps: PlaygroundSketchProps }) {
    const isCs = useLocale() === 'cs';
    const entry = findSketch(pageProps.slug);

    const stageRef = useRef<HTMLElement>(null);

    // The sketch fills this with the handlers of its actions, a new object per sketch so none are left over
    const actions = useMemo<Record<string, () => void | Promise<void>>>(() => ({}), [entry?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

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

    // The button cycles default → panel hidden → fullscreen → default.
    // iPhone Safari can't put an element into fullscreen, so there it only toggles the panel.
    const [mode, setMode] = useState<ViewMode>('default');
    const [canFullscreen, setCanFullscreen] = useState(false);
    useEffect(() => {
        setCanFullscreen(document.fullscreenEnabled);
    }, []);

    // Esc leaves fullscreen without the button, so the mode follows the browser
    useEffect(() => {
        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                setMode((current) => current === 'fullscreen' ? 'default' : current);
                // Safari animates the page back after its own close button and the size the sketch
                // reads right after the change is still the fullscreen one – resize once more when it settles
                setTimeout(() => window.dispatchEvent(new Event('resize')), 500);
            }
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    useEffect(() => {
        // Back and language buttons live in components/Navigation and hide together with the panel
        const root = document.documentElement;
        if (mode === 'default') {
            delete root.dataset.playgroundPanel;
        } else {
            root.dataset.playgroundPanel = 'hidden';
        }
        // Sketches resize their canvas in p.windowResized, but hiding the panel changes only the stage
        window.dispatchEvent(new Event('resize'));
    }, [mode]);

    useEffect(() => () => {
        delete document.documentElement.dataset.playgroundPanel;
    }, []);

    const switchMode = () => {
        if (mode === 'default') {
            setMode('panelHidden');
        } else if (mode === 'panelHidden' && canFullscreen) {
            stageRef.current?.requestFullscreen().then(() => setMode('fullscreen'), () => setMode('default'));
        } else if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            setMode('default');
        }
    };

    const modeLabel = {
        default: isCs ? 'Skrýt panel' : 'Hide panel',
        panelHidden: canFullscreen ? (isCs ? 'Celá obrazovka' : 'Fullscreen') : (isCs ? 'Zobrazit panel' : 'Show panel'),
        fullscreen: isCs ? 'Ukončit celou obrazovku' : 'Exit fullscreen',
    }[mode];

    if (!entry) {
        return null;
    }

    const actionEntries = Object.entries(entry.actions ?? {});
    const topActions = actionEntries.filter(([, action]) => !action.section);
    // Sections in the order of their first action
    const sections = [...new Set(actionEntries.flatMap(([, action]) => action.section ? [action.section.cs] : []))]
        .map((cs) => actionEntries.filter(([, action]) => action.section?.cs === cs));

    const controlEntries = Object.entries(entry.controls ?? {});
    // Checkboxes sit in the row of the top actions and pads under it, the rest of the controls below the section
    const checkboxes = controlEntries.filter(([, control]) => control.type === 'checkbox');
    const pads = controlEntries.flatMap(([key, control]) => {
        if (control.type !== 'pad') {
            return [];
        }
        const visible = controlVisibility[entry.slug]?.[key] ?? !control.hidden;
        const shown = visible && (!control.showWhen || params[control.showWhen] === 'true');
        return shown ? [[key, control] as const] : [];
    });
    const panelControls = controlEntries.filter(([, control]) => control.type !== 'checkbox' && control.type !== 'pad');

    const renderActions = (list: typeof actionEntries, extra?: React.ReactNode) => (
        <div className={classNames([styles.actions, extra !== undefined && styles.actionsWithExtra])}>
            {list.map(([key, action]) => (
                <button key={key} className={styles.actionButton} onClick={() => actions[key]?.()}>
                    {isCs ? action.label.cs : action.label.en}
                </button>
            ))}
            {extra}
        </div>
    );

    return (
        <Layout title={isCs ? entry.title.cs : entry.title.en}>
            <section className={classNames([styles.info, mode !== 'default' && styles.infoHidden])}>
                <div className={styles.titleContainer}>
                    <h1>{isCs ? entry.title.cs : entry.title.en}</h1>
                </div>
                {(topActions.length > 0 || checkboxes.length > 0) &&
                    <div className={styles.section}>
                        {renderActions(topActions, checkboxes.length > 0 ? checkboxes.map(([key, control]) => (
                            <Checkbox key={key}
                                      label={isCs ? control.label.cs : control.label.en}
                                      checked={params[key] === 'true'}
                                      onChange={(checked) => setParam(key, String(checked))}
                            />
                        )) : undefined)}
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
                            if (control.type === 'checkbox' || control.type === 'pad') {
                                return null;
                            }
                            if (control.type === 'brush') {
                                return <BrushPicker key={key}
                                                    label={label}
                                                    labels={isCs
                                                        ? {size: 'Velikost štětce', round: 'Kulatý', square: 'Hranatý'}
                                                        : {size: 'Brush size', round: 'Round', square: 'Square'}}
                                                    value={params[key]}
                                                    minSize={control.minSize}
                                                    maxSize={control.maxSize}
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
                                               onChange={(value) => setParam(key, value)}
                                />;
                        })}
                    </div>
                }
                {sections.map((list) => (
                    <div key={list[0][1].section?.cs} className={styles.section}>
                        <h2>{isCs ? list[0][1].section?.cs : list[0][1].section?.en}</h2>
                        {renderActions(list)}
                    </div>
                ))}
                <div className={styles.meta}>
                    <a href={sketchSourceUrl(entry.slug)} target={'_blank'} rel={'noreferrer'}>
                        GitHub
                    </a>
                </div>
            </section>
            <section ref={stageRef} className={classNames([styles.stage, mode !== 'default' && styles.stageExpanded])}>
                <SketchCanvas key={entry.slug} entry={entry} params={params} actions={actions} onControlVisible={setControlVisible} className={styles.canvas}/>
                <button className={styles.fullscreenButton}
                        onClick={switchMode}
                        aria-label={modeLabel}
                        title={modeLabel}
                >
                    <Image src={'/fullScreen.svg'} alt={''} width={0} height={0}/>
                </button>
            </section>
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
