import React, { useCallback, useEffect, useState } from 'react';
import { HomePage } from './pages/HomePage';
import { ProgressProvider } from './storage/ProgressContext';
import type { SubjectId } from './types/unit';
import { getRegisteredUnit } from './units/registry';

interface RouteState {
  /** null 表示位於跨科學習大廳 */
  unitId: string | null;
  stageId: string | null;
  subjectHint?: SubjectId;
}

function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  // 支援格式：#/、#/subject/<subjectId>、#/unit/<unitId>、#/unit/<unitId>/stage/<stageId>
  if (
    parts[0] === 'subject' &&
    (parts[1] === 'math' ||
      parts[1] === 'science' ||
      parts[1] === 'social' ||
      parts[1] === 'english')
  ) {
    return { unitId: null, stageId: null, subjectHint: parts[1] };
  }
  if (parts[0] === 'unit' && parts[1]) {
    const unitId = parts[1];
    const entry = getRegisteredUnit(unitId);
    if (parts[2] === 'stage' && parts[3]) {
      return { unitId, stageId: parts[3], subjectHint: entry?.manifest.subject };
    }
    return { unitId, stageId: null, subjectHint: entry?.manifest.subject };
  }
  return {
    unitId: null,
    stageId: null,
  };
}

export const AppContent: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute(window.location.hash));
  const [activeSubject, setActiveSubject] = useState<SubjectId>(
    () => parseHashRoute(window.location.hash).subjectHint ?? 'math'
  );

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      if (next.subjectHint) {
        setActiveSubject(next.subjectHint);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateLobby = useCallback(() => {
    window.location.hash = '/';
    setRoute({ unitId: null, stageId: null });
  }, []);

  const handleSelectSubject = useCallback((subj: SubjectId) => {
    setActiveSubject(subj);
    window.location.hash = subj === 'math' ? '/' : `/subject/${subj}`;
    setRoute({ unitId: null, stageId: null, subjectHint: subj });
  }, []);

  const navigateUnitHub = useCallback((unitId: string) => {
    const entry = getRegisteredUnit(unitId);
    if (entry) {
      setActiveSubject(entry.manifest.subject);
    }
    window.location.hash = `/unit/${unitId}`;
    setRoute({ unitId, stageId: null, subjectHint: entry?.manifest.subject });
  }, []);

  const navigateStage = useCallback((unitId: string, stageId: string) => {
    const entry = getRegisteredUnit(unitId);
    if (entry) {
      setActiveSubject(entry.manifest.subject);
    }
    window.location.hash = `/unit/${unitId}/stage/${stageId}`;
    setRoute({ unitId, stageId, subjectHint: entry?.manifest.subject });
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
      activeSubject={activeSubject}
      onSelectSubject={handleSelectSubject}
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
