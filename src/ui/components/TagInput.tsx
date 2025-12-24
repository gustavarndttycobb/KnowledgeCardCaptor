import { useState, useRef, KeyboardEvent, useEffect } from 'react';
import './TagInput.css';

interface TagInputProps {
    value: string[];
    onChange: (tags: string[]) => void;
    suggestions?: string[];
    placeholder?: string;
    disabled?: boolean;
}

export function TagInput({
    value,
    onChange,
    suggestions = [],
    placeholder = 'Add tags (comma separated)...',
    disabled = false,
}: TagInputProps) {
    const [inputValue, setInputValue] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Filter suggestions based on input (last tag being typed)
    const currentTag = inputValue.split(',').pop()?.trim() || '';
    const filteredSuggestions = suggestions.filter(
        (s) =>
            s.toLowerCase().includes(currentTag.toLowerCase()) &&
            !value.includes(s.toLowerCase()) &&
            currentTag.length > 0
    );

    const addTags = (input: string) => {
        // Split by comma and add each tag
        const newTags = input
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter((t) => t && !value.includes(t));

        if (newTags.length > 0) {
            onChange([...value, ...newTags]);
        }
        setInputValue('');
        setShowSuggestions(false);
        inputRef.current?.focus();
    };

    const addTag = (tag: string) => {
        const normalizedTag = tag.trim().toLowerCase();
        if (normalizedTag && !value.includes(normalizedTag)) {
            onChange([...value, normalizedTag]);
        }
        setInputValue('');
        setShowSuggestions(false);
        inputRef.current?.focus();
    };

    const removeTag = (tagToRemove: string) => {
        onChange(value.filter((tag) => tag !== tagToRemove));
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && inputValue.trim()) {
            e.preventDefault();
            addTags(inputValue);
        } else if (e.key === ',' && inputValue.trim()) {
            // When comma is pressed, add tags immediately
            e.preventDefault();
            addTags(inputValue);
        } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
            removeTag(value[value.length - 1]);
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
        }
    };

    const handleBlur = () => {
        // Add any remaining tags when losing focus
        if (inputValue.trim()) {
            addTags(inputValue);
        }
    };

    // Close suggestions when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setShowSuggestions(false);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <div className="tag-input-container" onClick={(e) => e.stopPropagation()}>
            <div className="tag-input-wrapper">
                {value.map((tag) => (
                    <span key={tag} className="tag tag-removable">
                        {tag}
                        <button
                            type="button"
                            className="tag-remove"
                            onClick={() => removeTag(tag)}
                            disabled={disabled}
                        >
                            ×
                        </button>
                    </span>
                ))}
                <input
                    ref={inputRef}
                    type="text"
                    className="tag-input"
                    value={inputValue}
                    onChange={(e) => {
                        setInputValue(e.target.value);
                        setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onKeyDown={handleKeyDown}
                    onBlur={handleBlur}
                    placeholder={value.length === 0 ? placeholder : ''}
                    disabled={disabled}
                />
            </div>

            {showSuggestions && filteredSuggestions.length > 0 && (
                <div className="tag-suggestions">
                    {filteredSuggestions.slice(0, 5).map((suggestion) => (
                        <button
                            key={suggestion}
                            type="button"
                            className="tag-suggestion"
                            onMouseDown={(e) => {
                                e.preventDefault(); // Prevent blur
                                addTag(suggestion);
                            }}
                        >
                            {suggestion}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
