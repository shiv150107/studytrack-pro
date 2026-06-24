'use client';

import React, { useState } from 'react';
import { Plus, BookOpen, Layers, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSubjects } from '@/hooks/useFirestore';
import { SubjectCard } from '@/components/subjects/SubjectCard';
import { SubjectModal } from '@/components/subjects/SubjectModal';
import type { Subject } from '@/types';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

export default function SubjectsPage() {
  const { subjects, loading, deleteSubject, refetch } = useSubjects();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const handleEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this subject? All chapters and study logs under it will also be affected.')) {
      await deleteSubject(id);
    }
  };

  const handleCloseModal = () => {
    setEditingSubject(null);
    setModalOpen(false);
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            Subject Manager
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Organize your subjects, set targets, and track your chapter syllabus completion.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-95 transition-all duration-150 sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add Subject
        </button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02]">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-500" />
            <p className="mt-2 text-sm text-zinc-400">Loading subjects...</p>
          </div>
        </div>
      ) : subjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center text-center rounded-2xl border border-white/5 bg-white/[0.02] p-8 md:p-16"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 mb-4 border border-indigo-500/20">
            <Layers className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-semibold text-white">No Subjects Added Yet</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
            Get started by adding subjects you need to prepare for (e.g. Chemistry, Biology, Physics, Calculus).
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-6 flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white border border-white/10 hover:bg-white/15 active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4" />
            Create Your First Subject
          </button>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {subjects.map((subj) => (
            <motion.div key={subj.id} variants={itemVariants}>
              <SubjectCard
                subject={subj}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Subject Modal */}
      <SubjectModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSuccess={refetch}
        subject={editingSubject}
      />
    </div>
  );
}
