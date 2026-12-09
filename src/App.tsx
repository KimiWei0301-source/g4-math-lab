import React, { useCallback, useEffect, useState } from 'react';
import {
  getMasteredAtlasCount,
  getNextVisualAtlasId,
  getVisualAtlasById,
  loadVisualAtlasStore,
  markVisualAtlasMastered,
  resetVisualAtlasStore,
  saveVisualAtlasStore,
  VISUAL_ATLAS_CATALOG,
  VisualAtlasHub,
  VisualAtlasStage,
  type VisualAtlasId,
  type VisualAtlasStore,
} from './components/atlas';
import { HomePage } from './pages/HomePage';
import { ProgressProvider } from './storage/ProgressContext';
import type { SubjectId } from './types/unit';
import {
  renderEnglishAtlasHeaderAudio,
  renderEnglishAtlasSpeakSlot,
} from './units/english-shared/EnglishAtlasAudio';
import { getRegisteredUnit } from './units/registry';

interface RouteState {
  /** 'atlas' 表示考前 3 分鐘互動圖像記憶圖鑑；'main' 表示原有四科學習網 */
  view: 'main' | 'atlas';
  atlasId: string | null;
  /** null 表示位於跨科學習大廳 */
  unitId: string | null;
  stageId: string | null;
  subjectHint?: SubjectId;
}

function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  // 獨立圖鑑路由：#/atlas、#/atlas/<atlasId>
  if (parts[0] === 'atlas') {
    return {
      view: 'atlas',
      atlasId: parts[1] ?? null,
      unitId: null,
      stageId: null,
    };
  }
  // 原有路由格式：#/、#/subject/<subjectId>、#/unit/<unitId>、#/unit/<unitId>/stage/<stageId>
  if (
    parts[0] === 'subject' &&
    (parts[1] === 'math' ||
      parts[1] === 'science' ||
      parts[1] === 'social' ||
      parts[1] === 'english')
  ) {
    return { view: 'main', atlasId: null, unitId: null, stageId: null, subjectHint: parts[1] };
  }
  if (parts[0] === 'unit' && parts[1]) {
    const unitId = parts[1];
    const entry = getRegisteredUnit(unitId);
    if (parts[2] === 'stage' && parts[3]) {
      return {
        view: 'main',
        atlasId: null,
        unitId,
        stageId: parts[3],
        subjectHint: entry?.manifest.subject,
      };
    }
    return {
      view: 'main',
      atlasId: null,
      unitId,
      stageId: null,
      subjectHint: entry?.manifest.subject,
    };
  }
  return {
    view: 'main',
    atlasId: null,
    unitId: null,
    stageId: null,
  };
}

export const AppContent: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => parseHashRoute(window.location.hash));
  const [activeSubject, setActiveSubject] = useState<SubjectId>(
    () => parseHashRoute(window.location.hash).subjectHint ?? 'math'
  );
  const [atlasStore, setAtlasStore] = useState<VisualAtlasStore>(() => loadVisualAtlasStore());

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      if (next.subjectHint) {
        setActiveSubject(next.subjectHint);
      }
      setAtlasStore(loadVisualAtlasStore());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateLobby = useCallback(() => {
    window.location.hash = '/';
    setRoute({ view: 'main', atlasId: null, unitId: null, stageId: null });
  }, []);

  const navigateAtlasHub = useCallback(() => {
    window.location.hash = '/atlas';
    setRoute({ view: 'atlas', atlasId: null, unitId: null, stageId: null });
  }, []);

  const navigateAtlasStage = useCallback((atlasId: VisualAtlasId) => {
    window.location.hash = `/atlas/${atlasId}`;
    setRoute({ view: 'atlas', atlasId, unitId: null, stageId: null });
  }, []);

  const handleAtlasMastered = useCallback((atlasId: VisualAtlasId, attempts: number) => {
    setAtlasStore((prev) => {
      const next = markVisualAtlasMastered(prev, atlasId, attempts);
      saveVisualAtlasStore(next);
      return next;
    });
  }, []);

  const handleResetAtlasProgress = useCallback(() => {
    setAtlasStore(resetVisualAtlasStore());
  }, []);

  const handleSelectSubject = useCallback((subj: SubjectId) => {
    setActiveSubject(subj);
    window.location.hash = subj === 'math' ? '/' : `/subject/${subj}`;
    setRoute({ view: 'main', atlasId: null, unitId: null, stageId: null, subjectHint: subj });
  }, []);

  const navigateUnitHub = useCallback((unitId: string) => {
    const entry = getRegisteredUnit(unitId);
    if (entry) {
      setActiveSubject(entry.manifest.subject);
    }
    window.location.hash = `/unit/${unitId}`;
    setRoute({
      view: 'main',
      atlasId: null,
      unitId,
      stageId: null,
      subjectHint: entry?.manifest.subject,
    });
  }, []);

  const navigateStage = useCallback((unitId: string, stageId: string) => {
    const entry = getRegisteredUnit(unitId);
    if (entry) {
      setActiveSubject(entry.manifest.subject);
    }
    window.location.hash = `/unit/${unitId}/stage/${stageId}`;
    setRoute({
      view: 'main',
      atlasId: null,
      unitId,
      stageId,
      subjectHint: entry?.manifest.subject,
    });
  }, []);

  if (route.view === 'atlas') {
    const atlas = getVisualAtlasById(route.atlasId);
    if (atlas) {
      const isEnglish = atlas.subject === 'english';
      return (
        <VisualAtlasStage
          key={atlas.id}
          atlas={atlas}
          isMastered={atlasStore.atlases[atlas.id]?.mastered === true}
          onBackToHub={navigateAtlasHub}
          onNextAtlas={() => navigateAtlasStage(getNextVisualAtlasId(atlas.id))}
          onMastered={handleAtlasMastered}
          renderHeaderAudio={isEnglish ? renderEnglishAtlasHeaderAudio : undefined}
          renderNodeAudio={isEnglish ? renderEnglishAtlasSpeakSlot : undefined}
        />
      );
    }

    return (
      <VisualAtlasHub
        store={atlasStore}
        onBackToLobby={navigateLobby}
        onSelectAtlas={navigateAtlasStage}
        onResetAtlasProgress={handleResetAtlasProgress}
      />
    );
  }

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
      atlasMasteredCount={getMasteredAtlasCount(atlasStore)}
      atlasTotalCount={VISUAL_ATLAS_CATALOG.length}
      onOpenVisualAtlas={navigateAtlasHub}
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
