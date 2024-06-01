import {FunctionComponent, PropsWithChildren, useContext} from 'react';
import {CursorContext, CursorSVG} from '@/components/CustomStyles';
import Link, {LinkProps} from 'next/link';

interface LinkComponentProps extends LinkProps {
    readonly className?: string
}

const LinkComponent: FunctionComponent<PropsWithChildren<LinkComponentProps>> = (
    {children,
        className,
        ...props
    }) => {

    const {setCursorType } = useContext(CursorContext);

    return (
        <Link  {...props}
               className={className}
               onMouseEnter={() => setCursorType(CursorSVG.LINK)}
               onMouseLeave={() => setCursorType(undefined)}
        >
            {children}
        </Link>
    )
}

export default LinkComponent