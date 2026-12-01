import React, {useEffect, useMemo, useState} from 'react';
import Image from 'next/image';
import {useLocale} from '@/utils/locale';
import {GetStaticPaths, GetStaticProps} from 'next';
import Layout from '@/components/Layout';
import SketchCanvas from '@/components/Playground/SketchCanvas';
import ColorPicker from '@/components/Playground/ColorPicker';
import Slider from '@/components/Playground/Slider';
import RatioPicker from '@/components/Playground/RatioPicker';
import Select from '@/components/Playground/Select';
import Checkbox from '@/components/Playground/Checkbox';
import Pad from '@/components/Playground/Pad';
import {PageLinks} from '@/components/Navigation';
import {defaultParams} from '@/playground/types';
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

    if (!entry) {
        return null;
    }

    const actionEntries = Object.entries(entry.actions ?? {});
    const topActions = actionEntries.filter(([, action]) => !action.section);
    // Sections in the order of their first action
    const sections = [...new Set(actionEntries.flatMap(([, action]) => action.section ? [action.section.cs] : []))]
        .map((cs) => actionEntries.filter(([, action]) => action.section?.cs === cs));

    const controlEntries = Object.entries(entry.controls ?? {});
    // Checkboxes sit in the row of the top actions (unless inControls) and pads under it, the rest of the controls below the section
    const checkboxes = controlEntries.filter(([, control]) => control.type === 'checkbox' && !control.inControls);
    const pads = controlEntries.flatMap(([key, control]) => {
        if (control.type !== 'pad') {
            return [];
        }
        const visible = controlVisibility[entry.slug]?.[key] ?? !control.hidden;
        const shown = visible && (!control.showWhen || params[control.showWhen] === 'true');
        return shown ? [[key, control] as const] : [];
    });
    const panelControls = controlEntries.filter(([, control]) => (control.type !== 'checkbox' || control.inControls) && control.type !== 'pad'
        && (control.type !== 'slider' || !control.showWhen || control.showWhen.values.includes(params[control.showWhen.key])));

    const renderActions = (list: typeof actionEntries, extra?: React.ReactNode) => (
        <div className={classNames([styles.actions, extra !== undefined && styles.actionsWithExtra])}>
            {list.map(([key, action]) => (
                <button key={key} className={styles.actionButton} onClick={() => actions[key]?.()}>
                    {action.icon && <Image src={action.icon} alt={''} width={12} height={12}/>}
                    {isCs ? action.label.cs : action.label.en}
                </button>
            ))}
            {extra}
        </div>
    );

    return (
        <Layout title={isCs ? entry.title.cs : entry.title.en}>
            <section className={classNames([styles.info, panelMinimized && styles.infoHidden])}>
                {/* Stays at the top of the panel, only the content under it scrolls */}
                <header className={styles.panelHeader}>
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
                                if (control.type === 'pad') {
                                    return null;
                                }
                                if (control.type === 'checkbox') {
                                    return <Checkbox key={key}
                                                     label={label}
                                                     checked={params[key] === 'true'}
                                                     onChange={(checked) => setParam(key, String(checked))}
                                                     className={styles.controlCheckbox}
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
                </div>
            </section>
            <section className={styles.stage}>
                <SketchCanvas key={entry.slug} entry={entry} params={params} actions={actions} onControlVisible={setControlVisible} className={styles.canvas}/>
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
