import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import MDEditor from '@uiw/react-md-editor';
import { TagInput } from './TagInput';
import './StudyEditor.css';

const studySchema = z.object({
    title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
    content: z.string().min(1, 'Content is required'),
    summary: z.string().max(500, 'Summary is too long').optional(),
    tags: z.array(z.string()),
});

export type StudyFormData = z.infer<typeof studySchema>;

interface StudyEditorProps {
    initialData?: Partial<StudyFormData>;
    onSubmit: (data: StudyFormData) => Promise<void>;
    onCancel: () => void;
    isSubmitting?: boolean;
    availableTags?: string[];
    submitLabel?: string;
}

export function StudyEditor({
    initialData,
    onSubmit,
    onCancel,
    isSubmitting = false,
    availableTags = [],
    submitLabel = 'Save',
}: StudyEditorProps) {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<StudyFormData>({
        resolver: zodResolver(studySchema),
        defaultValues: {
            title: initialData?.title ?? '',
            content: initialData?.content ?? '',
            summary: initialData?.summary ?? '',
            tags: initialData?.tags ?? [],
        },
    });

    const onFormSubmit = async (data: StudyFormData) => {
        await onSubmit(data);
    };

    return (
        <form className="study-editor" onSubmit={handleSubmit(onFormSubmit)}>
            <div className="form-group">
                <label htmlFor="title" className="form-label">
                    Title <span className="required">*</span>
                </label>
                <input
                    id="title"
                    type="text"
                    className={`input ${errors.title ? 'input-error' : ''}`}
                    placeholder="Enter a title for your study..."
                    disabled={isSubmitting}
                    {...register('title')}
                />
                {errors.title && (
                    <span className="form-error">{errors.title.message}</span>
                )}
            </div>

            <div className="form-group">
                <label htmlFor="summary" className="form-label">
                    Summary
                </label>
                <textarea
                    id="summary"
                    className={`input textarea ${errors.summary ? 'input-error' : ''}`}
                    placeholder="Brief summary of the study (optional)..."
                    rows={2}
                    disabled={isSubmitting}
                    {...register('summary')}
                />
                {errors.summary && (
                    <span className="form-error">{errors.summary.message}</span>
                )}
            </div>

            <div className="form-group">
                <label className="form-label">Tags</label>
                <Controller
                    name="tags"
                    control={control}
                    render={({ field }) => (
                        <TagInput
                            value={field.value}
                            onChange={field.onChange}
                            suggestions={availableTags}
                            placeholder="Add tags..."
                            disabled={isSubmitting}
                        />
                    )}
                />
            </div>

            <div className="form-group form-group-content">
                <label className="form-label">
                    Content <span className="required">*</span>
                </label>
                <Controller
                    name="content"
                    control={control}
                    render={({ field }) => (
                        <div data-color-mode="dark">
                            <MDEditor
                                value={field.value}
                                onChange={(value) => field.onChange(value || '')}
                                height={400}
                                preview="live"
                                className={errors.content ? 'md-editor-error' : ''}
                            />
                        </div>
                    )}
                />
                {errors.content && (
                    <span className="form-error">{errors.content.message}</span>
                )}
            </div>

            <div className="study-editor-actions">
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <span className="loading-spinner" />
                            <span>Saving...</span>
                        </>
                    ) : (
                        submitLabel
                    )}
                </button>
            </div>
        </form>
    );
}
