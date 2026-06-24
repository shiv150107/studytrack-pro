'use client';

import React, { useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { SUBJECT_COLORS } from '@/lib/utils';
import type { Subject, Difficulty } from '@/types';

const subjectSchema = z.object({
  name: z.string().min(2, 'Subject name must be at least 2 characters').max(50, 'Name is too long'),
  totalChapters: z.coerce.number().min(1, 'Must have at least 1 chapter').max(200, 'Too many chapters'),
  difficulty: z.enum(['easy', 'medium', 'hard'] as const),
  color: z.string().regex(/^#([0-9a-fA-F]{3}){1,2}$/, 'Must be a valid hex color'),
});

type SubjectFormValues = z.infer<typeof subjectSchema>;

interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  subject?: Subject | null; // Pass subject for editing
}

export function SubjectModal({ isOpen, onClose, onSuccess, subject }: SubjectModalProps) {
  const isEdit = !!subject;
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectSchema) as any,
    defaultValues: {
      name: '',
      totalChapters: 10,
      difficulty: 'medium',
      color: SUBJECT_COLORS[0],
    },
  });

  const selectedColor = watch('color');
  const selectedDifficulty = watch('difficulty');

  // Sync edit mode fields
  useEffect(() => {
    if (isOpen) {
      if (subject) {
        reset({
          name: subject.name,
          totalChapters: subject.totalChapters,
          difficulty: subject.difficulty,
          color: subject.color,
        });
      } else {
        reset({
          name: '',
          totalChapters: 10,
          difficulty: 'medium',
          color: SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)],
        });
      }
    }
  }, [isOpen, subject, reset]);

  const onSubmit = async (values: SubjectFormValues) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error('You must be logged in to modify subjects');
        return;
      }

      if (isEdit && subject) {
        const { error } = await supabase
          .from('subjects')
          .update({
            name: values.name,
            total_chapters: values.totalChapters,
            difficulty: values.difficulty,
            color: values.color,
            updated_at: new Date().toISOString(),
          })
          .eq('id', subject.id)
          .eq('user_id', user.id);

        if (error) throw error;
        toast.success('Subject updated successfully!');
      } else {
        const { error } = await supabase.from('subjects').insert({
          user_id: user.id,
          name: values.name,
          total_chapters: values.totalChapters,
          completed_chapters: 0,
          difficulty: values.difficulty,
          color: values.color,
        });

        if (error) throw error;
        toast.success('Subject created successfully!');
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
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#120c24] p-6 shadow-2xl transition-all duration-300 focus:outline-none">
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <Dialog.Title className="text-xl font-semibold text-white">
              {isEdit ? 'Edit Subject' : 'Add New Subject'}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="rounded-lg p-1 text-zinc-400 hover:bg-white/5 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
            {/* Subject Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-zinc-400 mb-1">
                Subject Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="e.g. Mathematics, Organic Chemistry"
                {...register('name')}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
              )}
            </div>

            {/* Total Chapters */}
            <div>
              <label htmlFor="totalChapters" className="block text-xs font-medium text-zinc-400 mb-1">
                Total Chapters
              </label>
              <input
                id="totalChapters"
                type="number"
                min={1}
                max={200}
                {...register('totalChapters')}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
              />
              {errors.totalChapters && (
                <p className="mt-1 text-xs text-rose-500">{errors.totalChapters.message}</p>
              )}
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Difficulty</label>
              <div className="grid grid-cols-3 gap-2">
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

            {/* Color Picker */}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-2">Subject Color</label>
              <div className="grid grid-cols-6 gap-2">
                {SUBJECT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setValue('color', color)}
                    style={{ backgroundColor: color }}
                    className={`h-8 rounded-lg transition-transform focus:outline-none ${
                      selectedColor === color ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#120c24]' : 'hover:scale-105'
                    }`}
                  />
                ))}
              </div>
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
                  'Add Subject'
                )}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
