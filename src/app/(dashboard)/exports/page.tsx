'use client';

import React, { useState } from 'react';
import { Download, FileText, Grid, Database, Loader2, Sparkles, Calendar, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

export default function ExportsPage() {
  const supabase = createClient();
  const { profile } = useAuth();
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const isPremium = profile?.plan === 'premium';

  // Export 1: CSV Export (Free & Premium)
  const handleCSVExport = async () => {
    setIsExporting('csv');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: logs, error } = await supabase
        .from('study_logs')
        .select('*')
        .eq('user_id', user.id);

      if (error || !logs || logs.length === 0) {
        toast.error('No study logs found to export');
        return;
      }

      // Format CSV string
      const headers = ['Date', 'Subject', 'Chapter', 'Duration (mins)', 'Session Type', 'Productivity Rating', 'Notes'];
      const rows = logs.map((l) => [
        l.date,
        l.subject_name,
        l.chapter_name || '',
        l.duration,
        l.session_type,
        l.productivity_rating || '',
        `"${(l.notes || '').replace(/"/g, '""')}"`,
      ]);

      const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `studytrack_pro_logs_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('CSV report exported successfully!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to export CSV report');
    } finally {
      setIsExporting(null);
    }
  };

  // Export 2: PDF Export (Premium Only)
  const handlePDFExport = async () => {
    if (!isPremium) {
      toast.error('PDF Export is a premium feature. Please upgrade.');
      return;
    }
    setIsExporting('pdf');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [logsRes, subjectsRes] = await Promise.all([
        supabase.from('study_logs').select('*').eq('user_id', user.id).order('date', { ascending: false }),
        supabase.from('subjects').select('*').eq('user_id', user.id),
      ]);

      const doc = new jsPDF();
      doc.setFont('Helvetica');

      // Title
      doc.setFontSize(22);
      doc.setTextColor(99, 102, 241); // indigo
      doc.text('StudyTrack Pro Report', 14, 20);

      // Student Info
      doc.setFontSize(12);
      doc.setTextColor(30, 30, 30);
      doc.text(`Student: ${profile?.name || 'User'}`, 14, 30);
      doc.text(`Class: ${profile?.class || '10'} | Exam Target: ${profile?.targetExam || 'CBSE'}`, 14, 37);
      doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 14, 44);

      // Subject summary
      doc.setFontSize(16);
      doc.setTextColor(99, 102, 241);
      doc.text('Subjects Tracker', 14, 60);

      let y = 68;
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      (subjectsRes.data || []).forEach((sub) => {
        doc.text(`- ${sub.name}: ${sub.completed_chapters}/${sub.total_chapters} chapters completed. (Difficulty: ${sub.difficulty})`, 14, y);
        y += 7;
      });

      // Study Logs
      doc.setFontSize(16);
      doc.setTextColor(99, 102, 241);
      doc.text('Recent Study Sessions', 14, y + 10);
      y += 18;

      doc.setFontSize(9);
      doc.setTextColor(80, 80, 80);
      (logsRes.data || []).slice(0, 15).forEach((log) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        doc.text(`${log.date} | ${log.subject_name} | ${log.duration} mins | Notes: ${log.notes || '—'}`, 14, y);
        y += 7;
      });

      doc.save(`studytrack_pro_report_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF report exported successfully!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to export PDF report');
    } finally {
      setIsExporting(null);
    }
  };

  // Export 3: Excel Export (Premium Only)
  const handleExcelExport = async () => {
    if (!isPremium) {
      toast.error('Excel Export is a premium feature. Please upgrade.');
      return;
    }
    setIsExporting('xlsx');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [logsRes, chaptersRes] = await Promise.all([
        supabase.from('study_logs').select('*').eq('user_id', user.id),
        supabase.from('chapters').select('*').eq('user_id', user.id),
      ]);

      // Sheet 1: Logs
      const logsSheetData = (logsRes.data || []).map((l) => ({
        Date: l.date,
        Subject: l.subject_name,
        Chapter: l.chapter_name || '',
        'Duration (Minutes)': l.duration,
        Type: l.session_type,
        Rating: l.productivity_rating || '',
        Notes: l.notes || '',
      }));

      // Sheet 2: Chapters
      const chaptersSheetData = (chaptersRes.data || []).map((c) => ({
        Name: c.name,
        Status: c.status,
        'Completion %': c.completion_percentage,
        Difficulty: c.difficulty,
        Notes: c.notes || '',
      }));

      const wb = XLSX.utils.book_new();
      const wsLogs = XLSX.utils.json_to_sheet(logsSheetData);
      const wsChapters = XLSX.utils.json_to_sheet(chaptersSheetData);

      XLSX.utils.book_append_sheet(wb, wsLogs, 'Study Logs');
      XLSX.utils.book_append_sheet(wb, wsChapters, 'Syllabus Chapter Progress');

      XLSX.writeFile(wb, `studytrack_pro_excel_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Excel workbook exported successfully!');
    } catch (e) {
      console.error(e);
      toast.error('Failed to export Excel report');
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-6 lg:p-8 space-y-6">
      {/* Title */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent flex items-center gap-2">
          <Download className="h-8 w-8 text-indigo-400" />
          Export Reports
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Download your study progress, chapter syllabi, and productivity analytics in multiple standard formats.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Card 1: CSV */}
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-indigo-400">
              <Database className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-white">Export to CSV</h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Raw comma-separated value database file containing your complete logged study sessions. Useful for custom spreadsheets.
            </p>
          </div>
          <button
            onClick={handleCSVExport}
            disabled={isExporting !== null}
            className="w-full rounded-xl bg-white/5 border border-white/10 py-2.5 text-xs text-white font-semibold flex items-center justify-center gap-2 hover:bg-white/10 transition"
          >
            {isExporting === 'csv' ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download CSV (Free)
          </button>
        </div>

        {/* Card 2: PDF */}
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5 space-y-4 flex flex-col justify-between relative overflow-hidden">
          {!isPremium && (
            <div className="absolute top-2.5 right-2.5 text-zinc-500">
              <Lock className="h-4 w-4" />
            </div>
          )}
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-purple-400">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-white flex items-center gap-1.5">
              Export to PDF
              {!isPremium && <Sparkles className="h-3.5 w-3.5 text-purple-400 animate-pulse" />}
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Stunning clean document layout featuring a summary of subjects completion rate, target countdowns, and recent study logs.
            </p>
          </div>
          <button
            onClick={handlePDFExport}
            disabled={isExporting !== null}
            className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 text-xs text-white font-semibold flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 disabled:opacity-50 transition"
          >
            {isExporting === 'pdf' ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF Report
          </button>
        </div>

        {/* Card 3: Excel */}
        <div className="rounded-xl border border-white/5 bg-white/[0.01] p-5 space-y-4 flex flex-col justify-between relative overflow-hidden">
          {!isPremium && (
            <div className="absolute top-2.5 right-2.5 text-zinc-500">
              <Lock className="h-4 w-4" />
            </div>
          )}
          <div className="space-y-2">
            <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-emerald-400">
              <Grid className="h-5 w-5" />
            </div>
            <h3 className="font-semibold text-white flex items-center gap-1.5">
              Export to Excel
              {!isPremium && <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />}
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              Multi-sheet Excel workbook containing study logs on the first sheet, and syllabus/chapter progress stats on the second.
            </p>
          </div>
          <button
            onClick={handleExcelExport}
            disabled={isExporting !== null}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-xs text-white font-semibold flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 disabled:opacity-50 transition"
          >
            {isExporting === 'xlsx' ? (
              <Loader2 className="h-4 w-4 animate-spin text-white" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download Excel Workbook
          </button>
        </div>
      </div>
    </div>
  );
}
