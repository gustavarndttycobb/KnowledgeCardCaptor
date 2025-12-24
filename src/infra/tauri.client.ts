import { invoke } from '@tauri-apps/api/core';

/**
 * Tauri client wrapper
 * Provides a type-safe interface for invoking Tauri commands
 */
export const tauriClient = {
    /**
     * Invoke a Tauri command
     * @param cmd - The command name
     * @param args - The command arguments
     * @returns Promise with the result
     */
    invoke: <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
        return invoke<T>(cmd, args);
    },
};
