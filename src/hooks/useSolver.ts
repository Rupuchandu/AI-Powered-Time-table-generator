import { useState, useRef, useEffect, useCallback } from 'react';
import { Teacher, Subject, Room, Section, TimeSlot, SolverConfig, SolverProgress } from '../types';

export const useSolver = () => {
  const [isSolving, setIsSolving] = useState(false);
  const [progress, setProgress] = useState<SolverProgress | null>(null);
  const [fitnessHistory, setFitnessHistory] = useState<number[]>([]);
  const workerRef = useRef<Worker | null>(null);

  const stopSolver = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.postMessage({ type: 'STOP' });
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setIsSolving(false);
  }, []);

  const startSolver = useCallback(
    (
      teachers: Teacher[],
      subjects: Subject[],
      sections: Section[],
      rooms: Room[],
      timeSlots: TimeSlot[],
      config: SolverConfig
    ) => {
      // Clean up any existing solver first
      stopSolver();

      setFitnessHistory([]);
      setProgress(null);
      setIsSolving(true);

      // Create Web Worker using modern URL syntax supported by Vite
      const worker = new Worker(
        new URL('../solver/solver.worker.ts', import.meta.url),
        { type: 'module' }
      );
      workerRef.current = worker;

      worker.onmessage = (event: MessageEvent) => {
        const { type, data } = event.data;

        if (type === 'PROGRESS' || type === 'SUCCESS') {
          const solverProgress = data as SolverProgress;
          setProgress(solverProgress);
          setFitnessHistory((prev) => [...prev, solverProgress.fitness]);

          if (solverProgress.isFinished) {
            setIsSolving(false);
            if (workerRef.current) {
              workerRef.current.terminate();
              workerRef.current = null;
            }
          }
        }
      };

      worker.onerror = (error) => {
        console.error('Solver worker error:', error);
        setIsSolving(false);
        stopSolver();
      };

      // Send start message with current data configuration
      worker.postMessage({
        type: 'START',
        data: {
          teachers,
          subjects,
          sections,
          rooms,
          timeSlots,
          config,
        },
      });
    },
    [stopSolver]
  );

  useEffect(() => {
    // Clean up worker on unmount
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  return {
    isSolving,
    progress,
    fitnessHistory,
    startSolver,
    stopSolver,
  };
};
