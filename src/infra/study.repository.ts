import { tauriClient } from './tauri.client';
import {
    Study,
    CreateStudyInput,
    UpdateStudyInput,
    PaginatedStudies,
    StudyDTO,
    PaginatedStudiesDTO,
    studyFromDTO,
    paginatedStudiesFromDTO,
} from '../core/study.model';

/**
 * Study repository - Data access layer
 * Communicates with the Tauri backend
 */
export const studyRepository = {
    /**
     * Create a new study
     */
    create: async (input: CreateStudyInput): Promise<Study> => {
        const dto = await tauriClient.invoke<StudyDTO>('create_study', { input });
        return studyFromDTO(dto);
    },

    /**
     * Update an existing study
     */
    update: async (id: string, input: UpdateStudyInput): Promise<Study> => {
        const dto = await tauriClient.invoke<StudyDTO>('update_study', { id, input });
        return studyFromDTO(dto);
    },

    /**
     * Delete a study
     */
    delete: async (id: string): Promise<void> => {
        await tauriClient.invoke<void>('delete_study', { id });
    },

    /**
     * Get a study by ID
     */
    getById: async (id: string): Promise<Study> => {
        const dto = await tauriClient.invoke<StudyDTO>('get_study', { id });
        return studyFromDTO(dto);
    },

    /**
     * List studies with pagination
     */
    list: async (page: number, perPage: number): Promise<PaginatedStudies> => {
        const dto = await tauriClient.invoke<PaginatedStudiesDTO>('list_studies', {
            page,
            perPage,
        });
        return paginatedStudiesFromDTO(dto);
    },

    /**
     * Search studies by query and tags
     */
    search: async (
        query: string,
        tags: string[],
        page: number,
        perPage: number
    ): Promise<PaginatedStudies> => {
        const dto = await tauriClient.invoke<PaginatedStudiesDTO>('search_studies', {
            query,
            tags,
            page,
            perPage,
        });
        return paginatedStudiesFromDTO(dto);
    },

    /**
     * Get all unique tags
     */
    getAllTags: async (): Promise<string[]> => {
        return tauriClient.invoke<string[]>('get_all_tags');
    },
};
