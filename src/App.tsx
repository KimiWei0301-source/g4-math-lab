import React, { useCallback, useEffect, useState } from 'react';
import { HomePage } from './pages/HomePage';
import { ProgressProvider } from './storage/ProgressContext';
import { getRegisteredUnit } from './units/registry';

interface RouteState {
  /** null 表示位於多單元學習大廳 */
  unitId: string | null;
  stageId: string | null;
}

function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  // 支援格式：#/ (學習大廳)、#/unit/<unitId> (單元大廳)、#/unit/<unitId>/stage/<stageId> (關卡)
  if (parts[0] === 'unit' && parts[1]) {
    const unitId = parts[1];
    if (parts[2] === 'stage' && parts[3]) {
      return { unitId, stageId: parts[3] };
    }
    return { unitId, stageId: null };
  }
  return {
    unitId: null,
    stageId: null,
  };
}

export const AppContent: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateLobby = useCallback(() => {
    window.location.hash = '/';
    setRoute({ unitId: null, stageId: null });
  }, []);

  const navigateUnitHub = useCallback((unitId: string) => {
    window.location.hash = `/unit/${unitId}`;
    setRoute({ unitId, stageId: null });
  }, []);

  const navigateStage = useCallback((unitId: string, stageId: string) => {
    window.location.hash = `/unit/${unitId}/stage/${stageId}`;
    setRoute({ unitId, stageId });
  }, []);

  if (route.unitId && route.stageId) {
    const unitEntry = getRegisteredUnit(route.unitId);
    if (unitEntry) {
      const StageComponent = unitEntry.stageComponents[route.stageId];
      if (StageComponent) {
        const stages = unitEntry.manifest.stages;
        const idx = stages.findIndex((s) => s.id === route.stageId);
        const nextStage = idx >= 0 && idx < stages.length - 1 ? stages[idx + 1] : undefined;

        return (
          <StageComponent
            key={`${unitEntry.manifest.id}-${route.stageId}`}
            unit={unitEntry.manifest}
            onBackToHub={() => navigateUnitHub(unitEntry.manifest.id)}
            onNextStage={
              nextStage
                ? () => navigateStage(unitEntry.manifest.id, nextStage.id)
                : undefined
            }
          />
        );
      }
    }
  }

  return (
    <HomePage
      activeUnitId={route.unitId}
      onBackToLobby={navigateLobby}
      onSelectUnit={navigateUnitHub}
      onSelectStage={navigateStage}
    />
  );
};

export const App: React.FC = () => {
  return (
    <ProgressProvider>
      <AppContent />
    </ProgressProvider>
  );
};

export default App;
