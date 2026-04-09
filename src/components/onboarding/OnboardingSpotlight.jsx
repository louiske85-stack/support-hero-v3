import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { X, ArrowRight, ArrowLeft, Check } from 'lucide-react';

export default function OnboardingSpotlight({
  targetId,
  title,
  description,
  position = 'auto',
  step,
  totalSteps,
  onNext,
  onPrev,
  onSkip,
  onComplete,
}) {
  const [targetRect, setTargetRect] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [actualPosition, setActualPosition] = useState('bottom');
  const tooltipRef = useRef(null);

  useEffect(() => {
    const updatePosition = () => {
      const element = document.getElementById(targetId);
      if (!element) return;

      const rect = element.getBoundingClientRect();
      setTargetRect(rect);

      // Wait for tooltip to render to get its actual size
      requestAnimationFrame(() => {
        if (!tooltipRef.current) return;

        const tooltipRect = tooltipRef.current.getBoundingClientRect();
        const tooltipWidth = tooltipRect.width || 380;
        const tooltipHeight = tooltipRect.height || 200;

        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const padding = 20;
        const offset = 24;

        // Calculate available space in all directions
        const spaceTop = rect.top;
        const spaceBottom = viewportHeight - rect.bottom;
        const spaceLeft = rect.left;
        const spaceRight = viewportWidth - rect.right;

        let top, left, finalPosition;

        // Determine best position based on available space
        if (position === 'auto') {
          // Priority: bottom > top > right > left
          if (spaceBottom >= tooltipHeight + offset + padding) {
            finalPosition = 'bottom';
          } else if (spaceTop >= tooltipHeight + offset + padding) {
            finalPosition = 'top';
          } else if (spaceRight >= tooltipWidth + offset + padding) {
            finalPosition = 'right';
          } else if (spaceLeft >= tooltipWidth + offset + padding) {
            finalPosition = 'left';
          } else {
            // Fallback: use the side with most space
            const maxSpace = Math.max(spaceTop, spaceBottom, spaceLeft, spaceRight);
            if (maxSpace === spaceBottom) finalPosition = 'bottom';
            else if (maxSpace === spaceTop) finalPosition = 'top';
            else if (maxSpace === spaceRight) finalPosition = 'right';
            else finalPosition = 'left';
          }
        } else {
          finalPosition = position;
        }

        // Calculate position based on final placement
        switch (finalPosition) {
          case 'bottom':
            top = rect.bottom + offset;
            left = rect.left + rect.width / 2 - tooltipWidth / 2;
            // Keep within horizontal bounds
            if (left < padding) left = padding;
            if (left + tooltipWidth > viewportWidth - padding) {
              left = viewportWidth - tooltipWidth - padding;
            }
            // Ensure it fits in viewport
            if (top + tooltipHeight > viewportHeight - padding) {
              top = viewportHeight - tooltipHeight - padding;
            }
            break;

          case 'top':
            top = rect.top - tooltipHeight - offset;
            left = rect.left + rect.width / 2 - tooltipWidth / 2;
            // Keep within horizontal bounds
            if (left < padding) left = padding;
            if (left + tooltipWidth > viewportWidth - padding) {
              left = viewportWidth - tooltipWidth - padding;
            }
            // Ensure it doesn't go above viewport
            if (top < padding) top = padding;
            break;

          case 'right':
            top = rect.top + rect.height / 2 - tooltipHeight / 2;
            left = rect.right + offset;
            // Keep within vertical bounds
            if (top < padding) top = padding;
            if (top + tooltipHeight > viewportHeight - padding) {
              top = viewportHeight - tooltipHeight - padding;
            }
            // Ensure it fits in viewport
            if (left + tooltipWidth > viewportWidth - padding) {
              left = viewportWidth - tooltipWidth - padding;
            }
            break;

          case 'left':
            top = rect.top + rect.height / 2 - tooltipHeight / 2;
            left = rect.left - tooltipWidth - offset;
            // Keep within vertical bounds
            if (top < padding) top = padding;
            if (top + tooltipHeight > viewportHeight - padding) {
              top = viewportHeight - tooltipHeight - padding;
            }
            // Ensure it doesn't go off left edge
            if (left < padding) left = padding;
            break;
        }

        setTooltipPosition({ top, left });
        setActualPosition(finalPosition);
      });
    };

    // Initial update
    updatePosition();

    // Add listeners
    const timeout = setTimeout(updatePosition, 100); // Delay for DOM updates
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [targetId, position]);

  if (!targetRect) return null;

  const isLastStep = step === totalSteps - 1;

  return (
    <>
      {/* Dark overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9998] bg-black/60"
        onClick={onSkip}
      />

      {/* Spotlight highlight */}
      <div
        className="fixed z-[9999] pointer-events-none"
        style={{
          top: targetRect.top - 8,
          left: targetRect.left - 8,
          width: targetRect.width + 16,
          height: targetRect.height + 16,
        }}
      >
        <div className="absolute inset-0 rounded-xl bg-white/5 shadow-[0_0_0_4px_rgba(59,130,246,0.5),0_0_0_9999px_rgba(0,0,0,0.6)]" />
        <motion.div
          className="absolute inset-0 rounded-xl border-2 border-blue-400"
          animate={{
            scale: [1, 1.03, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Tooltip */}
      <motion.div
        ref={tooltipRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed z-[10000]"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
        }}
      >
        <Card className="w-[380px] shadow-2xl border-2 border-blue-500/30 bg-white">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 pr-2">
                <h3 className="font-bold text-lg text-slate-900 mb-2 leading-tight">
                  {title}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {description}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 -mt-1 flex-shrink-0 hover:bg-slate-100"
                onClick={onSkip}
              >
                <X className="w-4 h-4 text-slate-500" />
              </Button>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalSteps }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === step
                            ? 'w-6 bg-blue-600'
                            : idx < step
                            ? 'w-1.5 bg-blue-400'
                            : 'w-1.5 bg-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    {step + 1}/{totalSteps}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {step > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onPrev}
                      className="h-8"
                    >
                      <ArrowLeft className="w-3 h-3 mr-1" />
                      Zurück
                    </Button>
                  )}
                  {isLastStep ? (
                    <Button
                      size="sm"
                      onClick={onComplete}
                      className="bg-green-600 hover:bg-green-700 h-8"
                    >
                      <Check className="w-3 h-3 mr-1" />
                      Fertig
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={onNext}
                      className="bg-blue-600 hover:bg-blue-700 h-8"
                    >
                      Weiter
                      <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
}