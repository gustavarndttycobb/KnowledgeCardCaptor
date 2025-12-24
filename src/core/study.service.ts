import { studyRepository } from '../infra/study.repository';
import {
    Study,
    CreateStudyInput,
    UpdateStudyInput,
    PaginatedStudies,
} from './study.model';

/**
 * Study service - Business logic layer
 * Contains validation and business rules
 */
export const studyService = {
    /**
     * Create a new study
     */
    createStudy: async (input: CreateStudyInput): Promise<Study> => {
        // Validate input
        if (!input.title.trim()) {
            throw new Error('Title is required');
        }
        if (!input.content.trim()) {
            throw new Error('Content is required');
        }

        // Clean up tags
        const cleanedInput: CreateStudyInput = {
            ...input,
            title: input.title.trim(),
            content: input.content.trim(),
            summary: input.summary?.trim() || undefined,
            tags: input.tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
        };

        return studyRepository.create(cleanedInput);
    },

    /**
     * Update an existing study
     */
    updateStudy: async (id: string, input: UpdateStudyInput): Promise<Study> => {
        if (!input.title.trim()) {
            throw new Error('Title is required');
        }
        if (!input.content.trim()) {
            throw new Error('Content is required');
        }

        const cleanedInput: UpdateStudyInput = {
            ...input,
            title: input.title.trim(),
            content: input.content.trim(),
            summary: input.summary?.trim() || undefined,
            tags: input.tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
        };

        return studyRepository.update(id, cleanedInput);
    },

    /**
     * Delete a study
     */
    deleteStudy: async (id: string): Promise<void> => {
        return studyRepository.delete(id);
    },

    /**
     * Get a single study by ID
     */
    getStudy: async (id: string): Promise<Study> => {
        return studyRepository.getById(id);
    },

    /**
     * List studies with pagination
     */
    listStudies: async (
        page: number = 1,
        perPage: number = 12
    ): Promise<PaginatedStudies> => {
        return studyRepository.list(page, perPage);
    },

    /**
     * Search studies by query and/or tags
     */
    searchStudies: async (
        query: string = '',
        tags: string[] = [],
        page: number = 1,
        perPage: number = 12
    ): Promise<PaginatedStudies> => {
        const cleanedTags = tags.map((t) => t.trim().toLowerCase()).filter(Boolean);
        return studyRepository.search(query.trim(), cleanedTags, page, perPage);
    },

    /**
     * Get related studies based on shared tags
     */
    getRelatedStudies: async (
        study: Study,
        limit: number = 5
    ): Promise<Study[]> => {
        if (study.tags.length === 0) {
            return [];
        }

        const result = await studyRepository.search('', study.tags, 1, limit + 1);
        return result.studies.filter((s) => s.id !== study.id).slice(0, limit);
    },

    /**
     * Get all unique tags from all studies
     */
    getAllTags: async (): Promise<string[]> => {
        return studyRepository.getAllTags();
    },
};
