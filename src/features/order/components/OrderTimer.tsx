'use client';

import { useState, useEffect } from 'react';
import { AlertCircle, Clock } from 'lucide-react';

interface OrderTimerProps {
    startDate: Date;
    thresholdMinutes: number;
    alertMessage?: string;
}

export function OrderTimer({ startDate, thresholdMinutes, alertMessage }: OrderTimerProps) {
    const [elapsed, setElapsed] = useState<number>(0);

    useEffect(() => {
        const calculateElapsed = () => {
            const now = new Date().getTime();
            const start = new Date(startDate).getTime();
            const diffMinutes = (now - start) / 60000;
            setElapsed(diffMinutes);
        };

        calculateElapsed();
        const interval = setInterval(calculateElapsed, 30000); // Update every 30s
        return () => clearInterval(interval);
    }, [startDate]);

    const isOverThreshold = elapsed > thresholdMinutes;

    return (
        <div className={`flex items-center gap-2 text-xs font-semibold px-2 py-1 rounded-md transition-colors ${isOverThreshold
                ? 'bg-red-100 text-red-700 animate-pulse border border-red-200'
                : 'bg-slate-100 text-slate-600'
            }`}>
            {isOverThreshold ? (
                <AlertCircle className="h-3.5 w-3.5" />
            ) : (
                <Clock className="h-3.5 w-3.5" />
            )}

            <span>
                {isOverThreshold ? alertMessage || `Excede tiempo (+${Math.floor(elapsed - thresholdMinutes)}m)` : `${Math.floor(elapsed)} min`}
            </span>
        </div>
    );
}
