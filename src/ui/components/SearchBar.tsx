import { useState, useEffect, ChangeEvent } from 'react';
import './SearchBar.css';

interface SearchBarProps {
    value: string;
    onSearch: (query: string) => void;
    selectedTags: string[];
    onTagsChange: (tags: string[]) => void;
    availableTags: string[];
    placeholder?: string;
}

export function SearchBar({
    value,
    onSearch,
    selectedTags,
    onTagsChange,
    availableTags,
    placeholder = 'Search studies...',
}: SearchBarProps) {
    const [localValue, setLocalValue] = useState(value);
    const [showTagDropdown, setShowTagDropdown] = useState(false);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            onSearch(localValue);
        }, 300);

        return () => clearTimeout(timer);
    }, [localValue, onSearch]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        setLocalValue(e.target.value);
    };

    const toggleTag = (tag: string) => {
        if (selectedTags.includes(tag)) {
            onTagsChange(selectedTags.filter((t) => t !== tag));
        } else {
            onTagsChange([...selectedTags, tag]);
        }
    };

    const clearFilters = () => {
        setLocalValue('');
        onSearch('');
        onTagsChange([]);
    };

    const hasFilters = localValue || selectedTags.length > 0;

    return (
        <div className="search-bar">
            <div className="search-input-wrapper">
                <span className="search-icon">🔍</span>
                <input
                    type="text"
                    className="search-input"
                    value={localValue}
                    onChange={handleInputChange}
                    placeholder={placeholder}
                />
                {hasFilters && (
                    <button
                        type="button"
                        className="search-clear"
                        onClick={clearFilters}
                    >
                        ×
                    </button>
                )}
            </div>

            <div className="search-filters">
                <div className="tag-filter-container">
                    <button
                        type="button"
                        className={`btn btn-secondary tag-filter-btn ${showTagDropdown ? 'active' : ''
                            }`}
                        onClick={() => setShowTagDropdown(!showTagDropdown)}
                    >
                        <span>🏷️</span>
                        <span>Tags</span>
                        {selectedTags.length > 0 && (
                            <span className="tag-count">{selectedTags.length}</span>
                        )}
                    </button>

                    {showTagDropdown && (
                        <div
                            className="tag-dropdown"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {availableTags.length === 0 ? (
                                <div className="tag-dropdown-empty">No tags available</div>
                            ) : (
                                availableTags.map((tag) => (
                                    <label key={tag} className="tag-dropdown-item">
                                        <input
                                            type="checkbox"
                                            checked={selectedTags.includes(tag)}
                                            onChange={() => toggleTag(tag)}
                                        />
                                        <span>{tag}</span>
                                    </label>
                                ))
                            )}
                        </div>
                    )}
                </div>

                {selectedTags.length > 0 && (
                    <div className="selected-tags">
                        {selectedTags.map((tag) => (
                            <span key={tag} className="tag tag-removable">
                                {tag}
                                <button
                                    type="button"
                                    className="tag-remove"
                                    onClick={() => toggleTag(tag)}
                                >
                                    ×
                                </button>
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
