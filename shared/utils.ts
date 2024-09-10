import * as os from 'os'

export function expandHome(path: string): string {
    return path.replace(/^~($|\/)/, `${os.homedir()}$1`)
}

export type ArrayWithLength<
    Len extends number,
    T extends unknown,
    Occ extends T[] = [],
> = Occ['length'] extends Len ? Occ : ArrayWithLength<Len, T, [T, ...Occ]>

export function createStruct<T>(type: new (...args: any[]) => T, args: any[]): T {
    return new type(...args)
}
