import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  target?: string; // CSS selector for highlighting
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: 'click' | 'build' | 'wait';
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Water City Simulator\'a Hoş Geldiniz!',
    description: 'Bu rehber oyunu oynamayı öğrenmenize yardımcı olacak. İstediğiniz zaman ESC tuşuna basarak rehberi atlayabilirsiniz.',
    position: 'center',
  },
  {
    id: 'budget',
    title: 'Bütçe Yönetimi',
    description: 'Bütçeniz $5,000 ile başlıyor. Bina inşa etmek para harcar, ancak binalar her gün gelir sağlar. Bütçenizi dikkatli yönetin!',
    target: '.budget-indicator',
    position: 'bottom',
  },
  {
    id: 'water-tower',
    title: 'Su Kulesi İnşa Edin',
    description: 'İlk adım: Bir su kulesi inşa edin. Su kuleleri şehrinize su sağlar. Soldaki menüden "Su Kulesi" seçeneğine tıklayın.',
    target: '.building-menu-water-tower',
    position: 'right',
    action: 'click',
  },
  {
    id: 'place-tower',
    title: 'Kulenizi Yerleştirin',
    description: 'Şimdi grid üzerinde yeşil bir hücreye tıklayarak su kulenizi yerleştirin. Kırmızı hücreler dolu, yeşil hücreler boş.',
    position: 'center',
    action: 'build',
  },
  {
    id: 'water-supply',
    title: 'Su Arzı',
    description: 'Harika! Su kuleniz artık su üretiyor. Üstteki su dengesi göstergesine bakın - artık su arzınız var.',
    target: '.water-indicator',
    position: 'bottom',
    action: 'wait',
  },
  {
    id: 'residential',
    title: 'Konut İnşa Edin',
    description: 'Şimdi konut binası ekleyin. Konutlar su tüketir ama günlük gelir sağlar. Menüden "Konut" seçeneğini seçin.',
    target: '.building-menu-residential',
    position: 'right',
    action: 'click',
  },
  {
    id: 'place-residential',
    title: 'Konutu Yerleştirin',
    description: 'Konut binanızı grid üzerine yerleştirin. Su kulenizin yakınına koyun - su akışını göreceksiniz!',
    position: 'center',
    action: 'build',
  },
  {
    id: 'water-balance',
    title: 'Su Dengesi',
    description: 'Su arzı ve talebi arasındaki dengeye dikkat edin. Yeşil (+) değer iyi, kırmızı (-) değer tehlikelidir. Su talebi arzdan çok fazla büyürse oyun biter!',
    target: '.water-indicator',
    position: 'bottom',
    action: 'wait',
  },
  {
    id: 'pollution',
    title: 'Kirlilik Yönetimi',
    description: 'Binalar kirlilik üretir. Kirlilik %100\'ü geçerse oyun biter. Arıtma tesisleri kirliliği azaltır.',
    target: '.pollution-indicator',
    position: 'bottom',
    action: 'wait',
  },
  {
    id: 'weather',
    title: 'Hava Durumu Etkileri',
    description: 'Hava durumu oyunu etkiler: Yağmur su arzını artırır, fırtına hem arzı artırır hem kirliliği azaltır, kuraklık ise su arzını düşürür ve talebi artırır.',
    target: '.weather-indicator',
    position: 'bottom',
    action: 'wait',
  },
  {
    id: 'upgrade',
    title: 'Bina Yükseltme',
    description: 'Bir binaya tıklayıp seçtikten sonra "Yükselt" butonuna basarak seviyesini artırabilirsiniz. Bu, binanın üretimini/tüketimini artırır.',
    position: 'center',
    action: 'wait',
  },
  {
    id: 'strategy',
    title: 'Kazanma Stratejisi',
    description: 'Başarılı olmak için: 1) Su arzını talepten yüksek tutun, 2) Kirliliği düşük tutun, 3) Dengeyi korurken büyüyün, 4) Hava durumunu izleyin!',
    position: 'center',
    action: 'wait',
  },
  {
    id: 'complete',
    title: 'Rehber Tamamlandı!',
    description: 'Artık oynamaya hazırsınız! Başarılar dileriz ve eğlenceli bir oyun geçirin!',
    position: 'center',
  },
];

interface TutorialState {
  isActive: boolean;
  currentStepIndex: number;
  completedSteps: string[];
  hasCompletedTutorial: boolean;
  
  startTutorial: () => void;
  nextStep: () => void;
  skipTutorial: () => void;
  completeTutorial: () => void;
  resetTutorial: () => void;
  
  getCurrentStep: () => TutorialStep | null;
  isStepCompleted: (stepId: string) => boolean;
}

export const useTutorialStore = create<TutorialState>()(
  persist(
    (set, get) => ({
      isActive: false,
      currentStepIndex: 0,
      completedSteps: [],
      hasCompletedTutorial: false,
      
      startTutorial: () => {
        set({
          isActive: true,
          currentStepIndex: 0,
          completedSteps: [],
        });
      },
      
      nextStep: () => {
        const state = get();
        const currentStep = TUTORIAL_STEPS[state.currentStepIndex];
        
        if (currentStep) {
          const newCompletedSteps = [...state.completedSteps, currentStep.id];
          const nextIndex = state.currentStepIndex + 1;
          
          if (nextIndex >= TUTORIAL_STEPS.length) {
            // Tutorial completed
            set({
              completedSteps: newCompletedSteps,
              hasCompletedTutorial: true,
              isActive: false,
            });
          } else {
            set({
              currentStepIndex: nextIndex,
              completedSteps: newCompletedSteps,
            });
          }
        }
      },
      
      skipTutorial: () => {
        set({
          isActive: false,
          hasCompletedTutorial: true,
        });
      },
      
      completeTutorial: () => {
        set({
          isActive: false,
          hasCompletedTutorial: true,
          completedSteps: TUTORIAL_STEPS.map(s => s.id),
        });
      },
      
      resetTutorial: () => {
        set({
          isActive: false,
          currentStepIndex: 0,
          completedSteps: [],
          hasCompletedTutorial: false,
        });
      },
      
      getCurrentStep: () => {
        const state = get();
        if (!state.isActive) return null;
        return TUTORIAL_STEPS[state.currentStepIndex] || null;
      },
      
      isStepCompleted: (stepId: string) => {
        return get().completedSteps.includes(stepId);
      },
    }),
    {
      name: 'water-city-tutorial',
    }
  )
);
