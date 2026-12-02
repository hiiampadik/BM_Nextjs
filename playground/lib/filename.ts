/** `<prefix>_<YYYY-MM-DD>_<HH-MM-SS>` in local time, e.g. `sketch_01_2026-12-02_14-05-09`, without an extension */
export const timestampedName = (prefix: string, date: Date): string => {
    const pad = (value: number) => String(value).padStart(2, '0');
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const time = `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
    return `${prefix}_${day}_${time}`;
};
