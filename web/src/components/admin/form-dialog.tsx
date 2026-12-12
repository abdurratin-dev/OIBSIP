'use client';

import React, { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FormDialogProps<T> {
  open: boolean;
  onClose: () => void;
  onSubmit?: (data: T) => void | Promise<void>;
  title: string;
  submitLabel?: string;
  initialData?: Partial<T>;
  fields: Array<{
    key: keyof T;
    label: string;
    type?: 'text' | 'email' | 'number' | 'password' | 'select' | 'textarea';
    placeholder?: string;
    options?: Array<{ label: string; value: unknown }>;
    required?: boolean;
  }>;
  loading?: boolean;
  className?: string;
}

export function FormDialog<T>({
  open,
  onClose,
  onSubmit,
  title,
  submitLabel = 'Save',
  initialData = {} as Partial<T>,
  fields,
  loading = false,
  className,
}: FormDialogProps<T>) {
  const [formData, setFormData] = useState<T>((initialData ?? {}) as T);

  const handleFieldChange = useCallback(
    (key: keyof T, value: unknown) => {
      setFormData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      await onSubmit(formData);
    }
  };

  if (!open) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center px-4',
        className
      )}
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-card border border-border shadow-xl p-6 animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => {
            const inputType = field.type ?? 'text';
            const isSelect = inputType === 'select';
            const isTextarea = inputType === 'textarea';
            return (
              <div key={String(field.key)} className="space-y-1">
                <label
                  className="text-sm font-medium text-foreground"
                  htmlFor={`field-${String(field.key)}`}
                >
                  {field.label}
                  {field.required && (
                    <span className="text-rose-500">*</span>
                  )}
                </label>
                {isSelect ? (
                  <select
                    id={`field-${String(field.key)}`}
                    value={String(formData[field.key] ?? '')}
                    onChange={(e) =>
                      handleFieldChange(field.key, e.target.value as T[keyof T])
                    }
                    className="w-full px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  >
                    <option value="">{field.placeholder || 'Select an option'}</option>
                    {field.options?.map((opt) => (
                      <option
                        key={String(opt.value)}
                        value={String(opt.value)}
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : isTextarea ? (
                  <textarea
                    id={`field-${String(field.key)}`}
                    value={String(formData[field.key] ?? '')}
                    onChange={(e) =>
                      handleFieldChange(field.key, e.target.value as T[keyof T])
                    }
                    rows={3}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  />
                ) : (
                  <input
                    id={`field-${String(field.key)}`}
                    type={inputType}
                    value={String(formData[field.key] ?? '')}
                    onChange={(e) =>
                      handleFieldChange(field.key, e.target.value as T[keyof T])
                    }
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-input bg-input/50 text-sm focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
                  />
                )}
              </div>
            );
          })}

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 text-sm font-medium transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-medium transition-colors disabled:opacity-60 disabled:pointer-events-none"
            >
              {loading ? 'Saving...' : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
