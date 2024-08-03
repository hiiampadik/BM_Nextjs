'use client'
import {useEffect, useState} from 'react';
import {ZonedDateTime, ZoneId} from '@js-joda/core';
import cs from '@/components/Languages/cs';
import en from '@/components/Languages/en';
import {useRouter} from 'next/router';
import {usePathname} from 'next/navigation';

export const useWorking = () => {
    const router = useRouter();
    const pathname = usePathname()
    const t = router.locale === "cs" ? cs : en;

    const [time, setTime] = useState<undefined | string>()
    const [working, setWorking] = useState<undefined | boolean>();
    const [nextWorkingDay, setNextWorkingDay] = useState<undefined | string>()
    const [dayOfWeek, setDayOfWeek] = useState<undefined | string>()

    const [loading, setLoading] = useState(true)


    useEffect(() => {
        if (loading && pathname !== null && pathname === '/'){
            setLoading(false)
        }
    }, [loading, pathname]);

    const convertToTwoDigit = (number: number) => {
        return number.toLocaleString('en-US', {
            minimumIntegerDigits: 2
        })
    }

    useEffect(() => {
        const intervalId = setInterval(() => {
            const date = ZonedDateTime.now(ZoneId.of("Europe/Prague"))
            
            // WORKING
            if (date.dayOfWeek().value() < 6 &&
                date.hour() >= 9 && date.hour() < 18) {
                setWorking(true);
            } else {
                setWorking(false);
            }

            const minutes = convertToTwoDigit(date.minute());
            const hours = convertToTwoDigit(date.hour());
            const seconds = convertToTwoDigit(date.second());

            // TIME
            setTime(`${hours}:${minutes}:${seconds}`)

        }, 1000)

        return () => clearInterval(intervalId);
    }, [])

    useEffect(() => {
        // NEXT WORKING DAY
        const date = ZonedDateTime.now(ZoneId.of("Europe/Prague"))

        if (date.dayOfWeek().value() < 6) {
            if (date.hour() >= 18) {
                // too late. call tomorrow
                switch (date.dayOfWeek().value()){
                    case 1:
                        setNextWorkingDay(t.Tue)
                        return;
                    case 2:
                        setNextWorkingDay(t.Wed)
                        return;
                    case 3:
                        setNextWorkingDay(t.Thu)
                        return;
                    case 4:
                        setNextWorkingDay(t.Fri)
                        return;
                    case 5:
                        setNextWorkingDay(t.Mon)
                        return;
                }
            } else {
                // too soon to work OR working now
                switch (date.dayOfWeek().value()){
                    case 1:
                        setNextWorkingDay(t.Mon)
                        return;
                    case 2:
                        setNextWorkingDay(t.Tue)
                        return;
                    case 3:
                        setNextWorkingDay(t.Wed)
                        return;
                    case 4:
                        setNextWorkingDay(t.Thu)
                        return;
                    case 5:
                        setNextWorkingDay(t.Fri)
                        return;
                }
            }
        } else {
            // it is weekend
            setNextWorkingDay(t.Mon)
        }
    }, [working, t]);

    useEffect(() => {
        // NAME OF THIS DAY
        const date = ZonedDateTime.now(ZoneId.of("Europe/Prague"))

        switch (date.dayOfWeek().value()){
            case 1:
                setDayOfWeek(t.ShortMon)
                return;
            case 2:
                setDayOfWeek(t.ShortTue)
                return;
            case 3:
                setDayOfWeek(t.ShortWed)
                return;
            case 4:
                setDayOfWeek(t.ShortThu)
                return;
            case 5:
                setDayOfWeek(t.ShortFri)
                return;
            case 6:
                setDayOfWeek(t.ShortSat)
                return;
            case 7:
                setDayOfWeek(t.ShortSun)
                return;
        }
    }, [t]);

    useEffect(() => {
        if (loading
            && time !== undefined
            && working !== undefined
            && nextWorkingDay !== undefined
            && dayOfWeek !== undefined
        ){
            setLoading(false)
        }
    }, [loading, time, working, nextWorkingDay, dayOfWeek]);

    return {loading, time, working, nextWorkingDay, dayOfWeek };
};
