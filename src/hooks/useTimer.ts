'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { TimerMode, TimerState, TimerSession } from '@/types';

interface UseTimerOptions {
  onSessionComplete?: (session: TimerSession & { durationMinutes: number }) => void;
}

const POMODORO_STUDY_DURATION = 25 * 60; // 25 min in seconds
const POMODORO_SHORT_BREAK = 5 * 60;    // 5 min
const POMODORO_LONG_BREAK = 15 * 60;    // 15 min after 4 pomodoros

export function useTimer({ onSessionComplete }: UseTimerOptions = {}) {
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [timeLeft, setTimeLeft] = useState(POMODORO_STUDY_DURATION);
  const [totalSeconds, setTotalSeconds] = useState(POMODORO_STUDY_DURATION);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const [isBreak, setIsBreak] = useState(false);
  const [customStudyMinutes, setCustomStudyMinutes] = useState(60);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [chapterId, setChapterId] = useState<string | null>(null);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const notificationPermission = useRef<NotificationPermission>('default');

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission().then((perm) => {
        notificationPermission.current = perm;
      });
    }
  }, []);

  const sendNotification = useCallback((title: string, body: string) => {
    if (notificationPermission.current === 'granted') {
      new Notification(title, {
        body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-96.png',
      });
    }
  }, []);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const handleTimerComplete = useCallback(() => {
    stopTimer();

    if (mode === 'pomodoro') {
      if (!isBreak) {
        // Study session complete
        const newCount = pomodoroCount + 1;
        setPomodoroCount(newCount);

        // Calculate session duration (25 min for pomodoro)
        const durationMinutes = 25;
        if (onSessionComplete && sessionStartTime) {
          onSessionComplete({
            mode: 'pomodoro',
            studyDuration: 25,
            breakDuration: newCount % 4 === 0 ? 15 : 5,
            completedPomodoros: newCount,
            subjectId,
            chapterId,
            durationMinutes,
          });
        }

        sendNotification(
          '🍅 Pomodoro Complete!',
          newCount % 4 === 0
            ? 'Great work! Time for a 15-minute long break.'
            : 'Time for a 5-minute break.'
        );

        // Switch to break
        setIsBreak(true);
        const breakDuration = newCount % 4 === 0 ? POMODORO_LONG_BREAK : POMODORO_SHORT_BREAK;
        setTimeLeft(breakDuration);
        setTotalSeconds(breakDuration);
        setTimerState('break');

        // Auto-start break
        const breakInterval = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              clearInterval(breakInterval);
              sendNotification('⏰ Break Over!', 'Ready to study again?');
              setIsBreak(false);
              setTimeLeft(POMODORO_STUDY_DURATION);
              setTotalSeconds(POMODORO_STUDY_DURATION);
              setTimerState('idle');
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
        intervalRef.current = breakInterval;
      }
    } else {
      // Custom timer complete
      const durationMinutes = Math.round((totalSeconds - timeLeft) / 60 + customStudyMinutes);
      if (onSessionComplete && sessionStartTime) {
        onSessionComplete({
          mode: 'custom',
          studyDuration: customStudyMinutes,
          breakDuration: 0,
          completedPomodoros: 0,
          subjectId,
          chapterId,
          durationMinutes: customStudyMinutes,
        });
      }
      sendNotification('⏰ Study Session Complete!', `You studied for ${customStudyMinutes} minutes. Great job!`);
      setTimerState('idle');
      setTimeLeft(customStudyMinutes * 60);
    }
  }, [mode, isBreak, pomodoroCount, totalSeconds, customStudyMinutes, subjectId, chapterId, sessionStartTime, onSessionComplete, sendNotification, stopTimer, timeLeft]);

  useEffect(() => {
    if (timerState === 'running') {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      stopTimer();
    }

    return () => stopTimer();
  }, [timerState, handleTimerComplete, stopTimer]);

  const start = useCallback(() => {
    setSessionStartTime(new Date());
    setTimerState('running');
  }, []);

  const pause = useCallback(() => {
    setTimerState('paused');
  }, []);

  const resume = useCallback(() => {
    setTimerState('running');
  }, []);

  const reset = useCallback(() => {
    stopTimer();
    setTimerState('idle');
    setIsBreak(false);
    setSessionStartTime(null);
    if (mode === 'pomodoro') {
      setTimeLeft(POMODORO_STUDY_DURATION);
      setTotalSeconds(POMODORO_STUDY_DURATION);
    } else {
      setTimeLeft(customStudyMinutes * 60);
      setTotalSeconds(customStudyMinutes * 60);
    }
  }, [mode, customStudyMinutes, stopTimer]);

  const switchMode = useCallback((newMode: TimerMode) => {
    stopTimer();
    setMode(newMode);
    setTimerState('idle');
    setIsBreak(false);
    setPomodoroCount(0);
    setSessionStartTime(null);
    if (newMode === 'pomodoro') {
      setTimeLeft(POMODORO_STUDY_DURATION);
      setTotalSeconds(POMODORO_STUDY_DURATION);
    } else {
      setTimeLeft(customStudyMinutes * 60);
      setTotalSeconds(customStudyMinutes * 60);
    }
  }, [customStudyMinutes, stopTimer]);

  const setCustomDuration = useCallback((minutes: number) => {
    setCustomStudyMinutes(minutes);
    if (timerState === 'idle') {
      setTimeLeft(minutes * 60);
      setTotalSeconds(minutes * 60);
    }
  }, [timerState]);

  const skip = useCallback(() => {
    stopTimer();
    if (mode === 'pomodoro' && isBreak) {
      setIsBreak(false);
      setTimeLeft(POMODORO_STUDY_DURATION);
      setTotalSeconds(POMODORO_STUDY_DURATION);
      setTimerState('idle');
      sendNotification('⏰ Break Skipped', 'Ready to study again?');
    } else {
      handleTimerComplete();
    }
  }, [mode, isBreak, stopTimer, handleTimerComplete, sendNotification]);

  const progressPercent = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0;

  return {
    mode,
    timerState,
    timeLeft,
    totalSeconds,
    pomodoroCount,
    isBreak,
    customStudyMinutes,
    subjectId,
    chapterId,
    progressPercent,
    start,
    pause,
    resume,
    reset,
    switchMode,
    setCustomDuration,
    setSubjectId,
    setChapterId,
    skip,
  };
}
