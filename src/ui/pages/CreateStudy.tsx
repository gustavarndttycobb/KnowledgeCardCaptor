import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { studyService } from '../../core/study.service';
import { StudyEditor, StudyFormData } from '../components/StudyEditor';
import './CreateStudy.css';

export function CreateStudy() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [availableTags, setAvailableTags] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);

    const loadTags = useCallback(async () => {
        try {
            const tags = await studyService.getAllTags();
            setAvailableTags(tags);
        } catch (err) {
            console.error('Error loading tags:', err);
        }
    }, []);

    useEffect(() => {
        loadTags();
    }, [loadTags]);

    const handleSubmit = async (data: StudyFormData) => {
        setIsSubmitting(true);
        setError(null);

        try {
            const study = await studyService.createStudy({
                title: data.title,
                content: data.content,
                summary: data.summary,
                tags: data.tags,
            });
            navigate(`/study/${study.id}`);
        } catch (err) {
            setError('Failed to create study. Please try again.');
            console.error('Error creating study:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = () => {
        navigate('/');
    };

    return (
        <div className="create-study">
            <header className="create-study-header">
                <h1>Create New Study</h1>
                <p className="text-secondary">
                    Capture your knowledge with a new study card.
                </p>
            </header>

            {error && (
                <div className="create-study-error">
                    <p>{error}</p>
                </div>
            )}

            <div className="create-study-form card">
                <StudyEditor
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    isSubmitting={isSubmitting}
                    availableTags={availableTags}
                    submitLabel="Create Study"
                />
            </div>
        </div>
    );
}
