import {PointerEvent, useRef, useState} from 'react';

export interface Position {
    readonly x: number;
    readonly y: number;
}

/**
 * Moves a floating element by dragging its handle (e.g. a header) – spread `handlers` on the handle.
 * `getPosition` gives the top left corner at the press, null when the element can't be moved now.
 * `clamp` keeps the new position where the element may be. Links, buttons and inputs inside the handle keep working.
 */
export const useDrag = (getPosition: () => Position | null, clamp: (position: Position) => Position, onMove: (position: Position) => void) => {
    // Pointer and element position at the press, the drag moves the element by the distance from them
    const start = useRef<{ pointerX: number, pointerY: number, position: Position } | null>(null);
    const [dragging, setDragging] = useState(false);

    const end = () => {
        start.current = null;
        setDragging(false);
    };

    const handlers = {
        onPointerDown: (event: PointerEvent<HTMLElement>) => {
            const position = getPosition();
            if (!position || (event.target as HTMLElement).closest('a, button, input')) {
                return;
            }
            event.currentTarget.setPointerCapture(event.pointerId);
            start.current = {pointerX: event.clientX, pointerY: event.clientY, position};
            setDragging(true);
        },
        onPointerMove: (event: PointerEvent<HTMLElement>) => {
            if (start.current) {
                const {pointerX, pointerY, position} = start.current;
                onMove(clamp({x: position.x + event.clientX - pointerX, y: position.y + event.clientY - pointerY}));
            }
        },
        onPointerUp: end,
        onPointerCancel: end,
    };

    return {dragging, handlers};
};
