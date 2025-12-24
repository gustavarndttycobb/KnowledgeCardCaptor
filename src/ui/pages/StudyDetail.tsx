import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studyService } from '../../core/study.service';
import { Study } from '../../core/study.model';
import { StudyViewer } from '../components/StudyViewer';
import { ConfirmDialog } from '../components/ConfirmDialog';
import './StudyDetail.css';

export function StudyDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [study, setStudy] = useState<Study | null>(null);
    const [relatedStudies, setRelatedStudies] = useState<Study[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const loadStudy = useCallback(async () => {
        if (!id) return;

        setIsLoading(true);
        setError(null);

        try {
            const loadedStudy = await studyService.getStudy(id);
            setStudy(loadedStudy);

            // Load related studies
            const related = await studyService.getRelatedStudies(loadedStudy, 5);
            setRelatedStudies(related);
        } catch (err) {
            setError('Study not found or failed to load.');
            console.error('Error loading study:', err);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadStudy();
    }, [loadStudy]);

    const handleEdit = () => {
        if (id) {
            navigate(`/edit/${id}`);
        }
    };

    const handleDelete = async () => {
        if (!id) return;

        setIsDeleting(true);

        try {
            await studyService.deleteStudy(id);
            navigate('/');
        } catch (err) {
            console.error('Error deleting study:', err);
            setError('Failed to delete study. Please try again.');
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    if (isLoading) {
        return (
            <div className="study-detail-loading">
                <div className="loading-spinner" />
                <span>Loading study...</span>
            </div>
        );
    }

    if (error || !study) {
        return (
            <div className="study-detail-error">
                <p>{error || 'Study not found'}</p>
                <button className="btn btn-secondary" onClick={() => navigate('/')}>
                    Back to Home
                </button>
            </div>
        );
    }

    return (
        <div className="study-detail">
            <StudyViewer
                study={study}
                relatedStudies={relatedStudies}
                onEdit={handleEdit}
                onDelete={() => setShowDeleteConfirm(true)}
            />

            <ConfirmDialog
                isOpen={showDeleteConfirm}
                title="Delete Study"
                message={`Are you sure you want to delete "${study.title}"? This action cannot be undone.`}
                confirmLabel={isDeleting ? 'Deleting...' : 'Delete'}
                cancelLabel="Cancel"
                onConfirm={handleDelete}
                onCancel={() => setShowDeleteConfirm(false)}
                variant="danger"
            />
        </div>
    );
}
