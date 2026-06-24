'use client';

import React, { useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import type { Chapter, Subject, Difficulty, ChapterStatus } from '@/types';

const chapterSchema = z.object({
  name: z.string().min(2, 'Chapter name must be at least 2 characters').max(100, 'Name is too long'),
  subjectId: z.string().uuid('Please select a subject'),
  status: z.enum(['not_started', 'in_progress', 'completed'] as const),
  completionPercentage: z.coerce.number().min(0).max(100),
  difficulty: z.enum(['easy', 'medium', 'hard'] as const),
  estimatedHours: z.coerce.number().min(0.5, 'Must be at least 0.5 hours').max(500, 'Too many hours'),
  notes: z.string().max(10000, 'Notes are too long').default(''),
});

type ChapterFormValues = z.infer<typeof chapterSchema>;

interface ChapterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  chapter?: Chapter | null;
  subjects: Subject[];
}

export function ChapterModal({ isOpen, onClose, onSuccess, chapter, subjects }: ChapterModalProps) {
  const isEdit = !!chapter;
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChapterFormValues>({
    resolver: zodResolver(chapterSchema) as any,
    defaultValues: {
      name: '',
      subjectId: '',
      status: 'not_started',
      completionPercentage: 0,
      difficulty: 'medium',
      estimatedHours: 5,
      notes: '',
    },
  });

  const selectedStatus = watch('status');
  const selectedDifficulty = watch('difficulty');

  // Auto-set completion percentage to 100% on Completed status
  useEffect(() => {
    if (selectedStatus === 'completed') {
      setValue('completionPercentage', 100);
    } else if (selectedStatus === 'not_started') {
      setValue('completionPercentage', 0);
    }
  }, [selectedStatus, setValue]);

  // Sync fields when opening modal in edit mode
  useEffect(() => {
    if (isOpen) {
      if (chapter) {
        reset({
          name: chapter.name,
          subjectId: chapter.subjectId,
          status: chapter.status,
          completionPercentage: chapter.completionPercentage,
          difficulty: chapter.difficulty,
          estimatedHours: chapter.estimatedHours,
          notes: chapter.notes || '',
        });
      } else {
        reset({
          name: '',
          subjectId: subjects[0]?.id || '',
          status: 'not_started',
          completionPercentage: 0,
          difficulty: 'medium',
          estimatedHours: 5,
          notes: '',
        });
      }
    }
  }, [isOpen, chapter, reset, subjects]);

  const onSubmit = async (values: ChapterFormValues) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('You must be logged in to modify chapters');
        return;
      }

      const chapterPayload = {
        name: values.name,
        subject_id: values.subjectId,
        user_id: user.id,
        status: values.status,
        completion_percentage: values.completionPercentage,
        difficulty: values.difficulty,
        estimated_hours: values.estimatedHours,
        notes: values.notes,
        updated_at: new Date().toISOString(),
      };

      if (isEdit && chapter) {
        const { error } = await supabase
          .from('chapters')
          .update(chapterPayload)
          .eq('id', chapter.id)
          .eq('user_id', user.id);

        if (error) throw error;
        toast.success('Chapter updated successfully!');
      } else {
        const { error } = await supabase
          .from('chapters')
          .insert({
            ...chapterPayload,
            revision_count: 0,
            actual_hours: 0,
          });

        if (error) throw error;
        toast.success('Chapter created successfully!');
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || 'Something went wrong');
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl transition-all duration-300 focus:outline-none max-h-[90vh] overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <Dialog.Title className="text-xl font-semibold text-white">
              {isEdit ? 'Edit Chapter' : 'Add New Chapter'}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            {/* Chapter Name */}
            <div>
              <label htmlFor="chapterName" className="block text-xs font-medium text-zinc-400 mb-1">
                Chapter Name
              </label>
              <input
                id="chapterName"
                type="text"
                placeholder="e.g. Limits and Derivatives, Cell Division"
                {...register('name')}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
              )}
            </div>

            {/* Subject Selector */}
            <div>
              <label htmlFor="subjectSelect" className="block text-xs font-medium text-zinc-400 mb-1">
                Subject
              </label>
              <select
                id="subjectSelect"
                {...register('subjectId')}
                className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
              >
                <option value="" disabled className="text-zinc-500">Select Subject</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id} className="bg-[#120c24] text-white">
                    {sub.name}
                  </option>
                ))}
              </select>
              {errors.subjectId && (
                <p className="mt-1 text-xs text-rose-500">{errors.subjectId.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Status */}
              <div>
                <label htmlFor="statusSelect" className="block text-xs font-medium text-zinc-400 mb-1">
                  Status
                </label>
                <select
                  id="statusSelect"
                  {...register('status')}
                  className="w-full rounded-xl border border-white/10 bg-[#120c24] px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Completion % */}
              <div>
                <label htmlFor="completionPercentage" className="block text-xs font-medium text-zinc-400 mb-1">
                  Completion Percentage ({watch('completionPercentage')}%)
                </label>
                <input
                  id="completionPercentage"
                  type="range"
                  min="0"
                  max="100"
                  disabled={selectedStatus === 'completed' || selectedStatus === 'not_started'}
                  {...register('completionPercentage')}
                  className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 mt-4 disabled:opacity-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Difficulty */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Difficulty</label>
                <div className="grid grid-cols-3 gap-1">
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setValue('difficulty', d)}
                      className={`rounded-xl border py-2.5 text-xs font-semibold capitalize transition ${
                        selectedDifficulty === d
                          ? d === 'easy'
                            ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                            : d === 'medium'
                            ? 'border-amber-500/50 bg-amber-500/10 text-amber-400'
                            : 'border-rose-500/50 bg-rose-500/10 text-rose-400'
                          : 'border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Estimated Hours */}
              <div>
                <label htmlFor="estimatedHours" className="block text-xs font-medium text-zinc-400 mb-1">
                  Est. Study Hours
                </label>
                <input
                  id="estimatedHours"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="500"
                  {...register('estimatedHours')}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                />
                {errors.estimatedHours && (
                  <p className="mt-1 text-xs text-rose-500">{errors.estimatedHours.message}</p>
                )}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="chapterNotes" className="block text-xs font-medium text-zinc-400 mb-1">
                Chapter Notes (Formulas, concepts, etc.)
              </label>
              <textarea
                id="chapterNotes"
                rows={4}
                placeholder="Write quick notes, topics to review, key formulas..."
                {...register('notes')}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
              />
              {errors.notes && (
                <p className="mt-1 text-xs text-rose-500">{errors.notes.message}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-sm font-medium text-zinc-400 hover:bg-white/5 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-50 transition-all duration-150"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : isEdit ? (
                  'Save Changes'
                ) : (
                  'Add Chapter'
                )}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
