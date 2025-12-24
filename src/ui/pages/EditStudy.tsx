import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studyService } from '../../core/study.service';
import { Study } from '../../core/study.model';
import { StudyEditor, StudyFormData } from '../components/StudyEditor';
import './EditStudy.css';

export function EditStudy() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [study, setStudy] = useState<Study | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [availableTags, setAvailableTags] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);

    const loadStudy = useCallback(async () => {
        if (!id) return;

        setIsLoading(true);
        setError(null);

        try {
            const loadedStudy = await studyService.getStudy(id);
            setStudy(loadedStudy);
        } catch (err) {
            setError('Study not found or failed to load.');
            console.error('Error loading study:', err);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    const loadTags = useCallback(async () => {
        try {
            const tags = await studyService.getAllTags();
            setAvailableTags(tags);
        } catch (err) {
            console.error('Error loading tags:', err);
        }
    }, []);

    useEffect(() => {
        loadStudy();
        loadTags();
    }, [loadStudy, loadTags]);

    const handleSubmit = async (data: StudyFormData) => {
        if (!id) return;

        setIsSubmitting(true);
        setError(null);

        try {
            await studyService.updateStudy(id, {
                title: data.title,
                content: data.content,
                summary: data.summary,
                tags: data.tags,
            });
            navigate(`/study/${id}`);
        } catch (err) {
            setError('Failed to update study. Please try again.');
            console.error('Error updating study:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        if (id) {
            navigate(`/study/${id}`);
        } else {
            navigate('/');
        }
    };

    if (isLoading) {
        return (
            <div className="edit-study-loading">
                <div className="loading-spinner" />
                <span>Loading study...</span>
            </div>
        );
    }

    if (error && !study) {
        return (
            <div className="edit-study-error">
                <p>{error}</p>
                <button className="btn btn-secondary" onClick={() => navigate('/')}>
                    Back to Home
                </button>
            </div>
        );
    }

    return (
        <div className="edit-study">
            <header className="edit-study-header">
                <h1>Edit Study</h1>
                <p className="text-secondary">Update your study card.</p>
            </header>

            {error && study && (
                <div className="edit-study-error-banner">
                    <p>{error}</p>
                </div>
            )}

            {study && (
                <div className="edit-study-form card">
                    <StudyEditor
                        initialData={{
                            title: study.title,
                            content: study.content,
                            summary: study.summary,
                            tags: study.tags,
                        }}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                        isSubmitting={isSubmitting}
                        availableTags={availableTags}
                        submitLabel="Save Changes"
                    />
                </div>
            )}
        </div>
    );
}
