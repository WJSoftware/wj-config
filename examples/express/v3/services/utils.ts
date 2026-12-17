import type { SvcResult } from '../types.ts';

export function serviceResult<E extends Error>(error: E): SvcResult;
export function serviceResult<T>(data: T): SvcResult<T>;
export function serviceResult<T>(data: T | Error) {
    if (data instanceof Error) {
        return {
            success: false,
            error: data
        } satisfies SvcResult;
    }
    return {
        success: true,
        data
    } satisfies SvcResult<T>;
}
