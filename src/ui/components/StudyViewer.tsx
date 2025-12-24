import { Link } from 'react-router-dom';
import MDEditor from '@uiw/react-md-editor';
import { Study } from '../../core/study.model';
import './StudyViewer.css';

interface StudyViewerProps {
    study: Study;
    relatedStudies?: Study[];
    onEdit?: () => void;
    onDelete?: () => void;
}

function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function StudyViewer({
    study,
    relatedStudies = [],
    onEdit,
    onDelete,
}: StudyViewerProps) {
    return (
        <article className="study-viewer">
            <header className="study-viewer-header">
                <div className="study-viewer-meta">
                    <Link to="/" className="back-link">
                        ← Back to Studies
                    </Link>
                    <div className="study-viewer-dates">
                        <span>Created: {formatDate(study.createdAt)}</span>
                        {study.updatedAt.getTime() !== study.createdAt.getTime() && (
                            <span>Updated: {formatDate(study.updatedAt)}</span>
                        )}
                    </div>
                </div>

                <h1 className="study-viewer-title">{study.title}</h1>

                {study.summary && (
                    <p className="study-viewer-summary">{study.summary}</p>
                )}

                {study.tags.length > 0 && (
                    <div className="study-viewer-tags">
                        {study.tags.map((tag) => (
                            <span key={tag} className="tag">
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                <div className="study-viewer-actions">
                    {onEdit && (
                        <button className="btn btn-secondary" onClick={onEdit}>
                            ✏️ Edit
                        </button>
                    )}
                    {onDelete && (
                        <button className="btn btn-ghost" onClick={onDelete}>
                            🗑️ Delete
                        </button>
                    )}
                </div>
            </header>

            <div className="study-viewer-content" data-color-mode="dark">
                <MDEditor.Markdown source={study.content} />
            </div>

            {relatedStudies.length > 0 && (
                <aside className="study-viewer-related">
                    <h2>Related Studies</h2>
                    <div className="related-studies-list">
                        {relatedStudies.map((related) => (
                            <Link
                                key={related.id}
                                to={`/study/${related.id}`}
                                className="related-study-card card"
                            >
                                <h4>{related.title}</h4>
                                <div className="related-study-tags">
                                    {related.tags.slice(0, 3).map((tag) => (
                                        <span key={tag} className="tag">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </Link>
                        ))}
                    </div>
                </aside>
            )}
        </article>
    );
}
