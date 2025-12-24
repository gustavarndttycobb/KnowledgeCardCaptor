import { Link } from 'react-router-dom';
import { Study } from '../../core/study.model';
import './StudyCard.css';

interface StudyCardProps {
    study: Study;
}

/**
 * Format a date for display
 */
function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(date);
}

/**
 * Get a preview of the content
 */
function getPreview(content: string, maxLength: number = 150): string {
    // Remove markdown syntax for cleaner preview
    const cleaned = content
        .replace(/#{1,6}\s/g, '')
        .replace(/\*\*|__/g, '')
        .replace(/\*|_/g, '')
        .replace(/`{1,3}/g, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\n/g, ' ')
        .trim();

    if (cleaned.length <= maxLength) {
        return cleaned;
    }

    return cleaned.slice(0, maxLength).trim() + '...';
}

export function StudyCard({ study }: StudyCardProps) {
    return (
        <Link to={`/study/${study.id}`} className="study-card card card-interactive">
            <div className="study-card-content">
                <h3 className="study-card-title">{study.title}</h3>
                <p className="study-card-preview">{getPreview(study.content)}</p>

                {study.tags.length > 0 && (
                    <div className="study-card-tags">
                        {study.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="tag">
                                {tag}
                            </span>
                        ))}
                        {study.tags.length > 3 && (
                            <span className="tag tag-more">+{study.tags.length - 3}</span>
                        )}
                    </div>
                )}
            </div>

            <div className="study-card-footer">
                <span className="study-card-date">{formatDate(study.updatedAt)}</span>
            </div>
        </Link>
    );
}
