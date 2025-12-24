import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { studyService } from '../../core/study.service';
import { Study, PaginatedStudies } from '../../core/study.model';
import { StudyCard } from '../components/StudyCard';
import { SearchBar } from '../components/SearchBar';
import { Pagination } from '../components/Pagination';
import './Home.css';

const PER_PAGE = 12;

export function Home() {
    const [studies, setStudies] = useState<Study[]>([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [availableTags, setAvailableTags] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const totalPages = Math.ceil(total / PER_PAGE);

    // Load studies
    const loadStudies = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            let result: PaginatedStudies;

            if (searchQuery || selectedTags.length > 0) {
                result = await studyService.searchStudies(
                    searchQuery,
                    selectedTags,
                    currentPage,
                    PER_PAGE
                );
            } else {
                result = await studyService.listStudies(currentPage, PER_PAGE);
            }

            setStudies(result.studies);
            setTotal(result.total);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setError(`Failed to load studies: ${errorMessage}`);
            console.error('Error loading studies:', err);
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, searchQuery, selectedTags]);

    // Load available tags
    const loadTags = useCallback(async () => {
        try {
            const tags = await studyService.getAllTags();
            setAvailableTags(tags);
        } catch (err) {
            console.error('Error loading tags:', err);
        }
    }, []);

    useEffect(() => {
        loadStudies();
    }, [loadStudies]);

    useEffect(() => {
        loadTags();
    }, [loadTags]);

    // Reset to page 1 when search/filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedTags]);

    const handleSearch = useCallback((query: string) => {
        setSearchQuery(query);
    }, []);

    const handleTagsChange = useCallback((tags: string[]) => {
        setSelectedTags(tags);
    }, []);

    return (
        <div className="home">
            <div className="home-header">
                <h1>My Studies</h1>
                <p className="home-subtitle">
                    {total} {total === 1 ? 'study' : 'studies'}
                </p>
            </div>

            <SearchBar
                value={searchQuery}
                onSearch={handleSearch}
                selectedTags={selectedTags}
                onTagsChange={handleTagsChange}
                availableTags={availableTags}
            />

            {isLoading ? (
                <div className="home-loading">
                    <div className="loading-spinner" />
                    <span>Loading studies...</span>
                </div>
            ) : error ? (
                <div className="home-error">
                    <p>{error}</p>
                    <button className="btn btn-secondary" onClick={loadStudies}>
                        Try Again
                    </button>
                </div>
            ) : studies.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">📚</div>
                    <h2 className="empty-state-title">
                        {searchQuery || selectedTags.length > 0
                            ? 'No studies found'
                            : 'No studies yet'}
                    </h2>
                    <p className="empty-state-description">
                        {searchQuery || selectedTags.length > 0
                            ? 'Try adjusting your search or filters.'
                            : 'Start capturing your knowledge by creating your first study card.'}
                    </p>
                    {!searchQuery && selectedTags.length === 0 && (
                        <Link to="/create" className="btn btn-primary mt-lg">
                            Create Your First Study
                        </Link>
                    )}
                </div>
            ) : (
                <>
                    <div className="studies-grid grid grid-cols-3">
                        {studies.map((study) => (
                            <StudyCard key={study.id} study={study} />
                        ))}
                    </div>

                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </>
            )}
        </div>
    );
}
