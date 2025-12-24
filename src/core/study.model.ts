/**
 * Study model - Core domain entity
 */
export interface Study {
    id: string;
    title: string;
    content: string;
    summary?: string;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Input for creating a new study
 */
export interface CreateStudyInput {
    title: string;
    content: string;
    summary?: string;
    tags: string[];
}

/**
 * Input for updating an existing study
 */
export interface UpdateStudyInput {
    title: string;
    content: string;
    summary?: string;
    tags: string[];
}

/**
 * Paginated response for studies list
 */
export interface PaginatedStudies {
    studies: Study[];
    total: number;
    page: number;
    perPage: number;
}

/**
 * Raw study data from the backend (dates as strings)
 */
export interface StudyDTO {
    id: string;
    title: string;
    content: string;
    summary?: string;
    tags: string[];
    created_at: string;
    updated_at: string;
}

/**
 * Convert a StudyDTO to a Study
 */
export function studyFromDTO(dto: StudyDTO): Study {
    return {
        id: dto.id,
        title: dto.title,
        content: dto.content,
        summary: dto.summary,
        tags: dto.tags,
        createdAt: new Date(dto.created_at),
        updatedAt: new Date(dto.updated_at),
    };
}

/**
 * Paginated response DTO from backend
 */
export interface PaginatedStudiesDTO {
    studies: StudyDTO[];
    total: number;
    page: number;
    per_page: number;
}

/**
 * Convert PaginatedStudiesDTO to PaginatedStudies
 */
export function paginatedStudiesFromDTO(dto: PaginatedStudiesDTO): PaginatedStudies {
    return {
        studies: dto.studies.map(studyFromDTO),
        total: dto.total,
        page: dto.page,
        perPage: dto.per_page,
    };
}
