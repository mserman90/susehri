import { useEffect, useState } from 'react';
import { useTutorialStore } from '@/stores/useTutorialStore';
import { useGameStore } from '@/stores/useGameStore';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, X, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

export const TutorialOverlay = () => {
  const { isActive, getCurrentStep, nextStep, skipTutorial, currentStepIndex } = useTutorialStore();
  const { buildings, selectedBuildingType } = useGameStore();
  const [highlightElement, setHighlightElement] = useState<HTMLElement | null>(null);
  
  const currentStep = getCurrentStep();
  
  // Auto-advance logic for certain steps
  useEffect(() => {
    if (!currentStep || !isActive) return;
    
    // Auto-advance when user completes required action
    if (currentStep.action === 'build') {
      // Check if a building was placed
      const stepId = currentStep.id;
      if (stepId === 'place-tower' && buildings.some(b => b.type === 'water_tower')) {
        setTimeout(() => nextStep(), 1500);
      } else if (stepId === 'place-residential' && buildings.some(b => b.type === 'residential')) {
        setTimeout(() => nextStep(), 1500);
      }
    } else if (currentStep.action === 'click') {
      // Check if user selected building type
      const stepId = currentStep.id;
      if (stepId === 'water-tower' && selectedBuildingType === 'water_tower') {
        setTimeout(() => nextStep(), 1000);
      } else if (stepId === 'residential' && selectedBuildingType === 'residential') {
        setTimeout(() => nextStep(), 1000);
      }
    }
  }, [currentStep, buildings, selectedBuildingType, nextStep, isActive]);
  
  // Find and highlight target element
  useEffect(() => {
    if (!currentStep?.target) {
      setHighlightElement(null);
      return;
    }
    
    const element = document.querySelector(currentStep.target) as HTMLElement;
    setHighlightElement(element);
    
    // Scroll element into view
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentStep]);
  
  if (!isActive || !currentStep) return null;
  
  const progress = ((currentStepIndex + 1) / 13) * 100;
  
  const getCardPosition = () => {
    if (currentStep.position === 'center' || !highlightElement) {
      return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
    }
    
    const rect = highlightElement.getBoundingClientRect();
    
    switch (currentStep.position) {
      case 'top':
        return `top-[${rect.top - 200}px] left-[${rect.left + rect.width / 2}px] -translate-x-1/2`;
      case 'bottom':
        return `top-[${rect.bottom + 20}px] left-[${rect.left + rect.width / 2}px] -translate-x-1/2`;
      case 'left':
        return `top-[${rect.top + rect.height / 2}px] left-[${rect.left - 320}px] -translate-y-1/2`;
      case 'right':
        return `top-[${rect.top + rect.height / 2}px] left-[${rect.right + 20}px] -translate-y-1/2`;
      default:
        return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
    }
  };
  
  return (
    <>
      {/* Overlay backdrop */}
      <div className="fixed inset-0 bg-black/60 z-40 pointer-events-none" />
      
      {/* Highlight target element */}
      {highlightElement && (
        <div
          className="fixed z-50 pointer-events-none border-4 border-primary rounded-lg animate-pulse"
          style={{
            top: highlightElement.getBoundingClientRect().top - 4,
            left: highlightElement.getBoundingClientRect().left - 4,
            width: highlightElement.getBoundingClientRect().width + 8,
            height: highlightElement.getBoundingClientRect().height + 8,
          }}
        />
      )}
      
      {/* Tutorial card */}
      <Card 
        className={cn(
          "fixed z-50 pointer-events-auto max-w-md shadow-2xl",
          currentStep.position === 'center' ? getCardPosition() : ''
        )}
        style={
          currentStep.position !== 'center' && highlightElement
            ? {
                top: (() => {
                  const rect = highlightElement.getBoundingClientRect();
                  switch (currentStep.position) {
                    case 'top': return rect.top - 200;
                    case 'bottom': return rect.bottom + 20;
                    case 'left':
                    case 'right': return rect.top + rect.height / 2 - 100;
                    default: return '50%';
                  }
                })(),
                left: (() => {
                  const rect = highlightElement.getBoundingClientRect();
                  switch (currentStep.position) {
                    case 'left': return rect.left - 400;
                    case 'right': return rect.right + 20;
                    case 'top':
                    case 'bottom': return rect.left + rect.width / 2 - 200;
                    default: return '50%';
                  }
                })(),
              }
            : undefined
        }
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-primary" />
              <Badge variant="secondary">
                Adım {currentStepIndex + 1} / 13
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={skipTutorial}
              className="h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {/* Content */}
          <h3 className="text-xl font-bold mb-3">{currentStep.title}</h3>
          <p className="text-muted-foreground mb-6">{currentStep.description}</p>
          
          {/* Progress bar */}
          <div className="w-full bg-secondary h-2 rounded-full mb-4 overflow-hidden">
            <div 
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          {/* Actions */}
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={skipTutorial}
              size="sm"
            >
              Rehberi Atla
            </Button>
            
            {currentStep.action !== 'build' && currentStep.action !== 'click' && (
              <Button
                onClick={nextStep}
                size="sm"
                className="gap-2"
              >
                {currentStepIndex === 12 ? 'Bitir' : 'Devam'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            )}
            
            {(currentStep.action === 'build' || currentStep.action === 'click') && (
              <Badge variant="outline" className="text-xs">
                Devam etmek için eylemi tamamlayın
              </Badge>
            )}
          </div>
        </div>
      </Card>
    </>
  );
};
