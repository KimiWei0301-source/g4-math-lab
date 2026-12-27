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
import {
  FEYNMAN_LESSONS,
  FeynmanHub,
  FeynmanStage,
  getFeynmanLessonById,
  getNextFeynmanLessonId,
  getTaughtFeynmanCount,
  loadFeynmanStore,
  markFeynmanParentStamped,
  markFeynmanTaught,
  resetFeynmanStore,
  saveFeynmanStore,
  type FeynmanLessonId,
  type FeynmanStore,
} from './components/feynman';
import {
  getCompletedMockExamSubjectCount,
  isMockExamSubject,
  loadMockExamStore,
  MOCK_EXAM_SUBJECT_ORDER,
  MockExamHub,
  MockExamStage,
  recordMockExamResult,
  resetMockExamStore,
  saveMockExamStore,
  type MockExamResult,
  type MockExamStore,
  type MockExamSubject,
} from './components/mock-exam';
import { HomePage } from './pages/HomePage';
import { ProgressProvider } from './storage/ProgressContext';
import type { SubjectId } from './types/unit';
import {
  renderEnglishAtlasHeaderAudio,
  renderEnglishAtlasSpeakSlot,
} from './units/english-shared/EnglishAtlasAudio';
import {
  renderEnglishFeynmanHeaderAudio,
  renderEnglishFeynmanSpeakSlot,
} from './units/english-shared/EnglishFeynmanAudio';
import {
  renderEnglishMockExamHeaderAudio,
  renderEnglishMockExamSpeakSlot,
} from './units/english-shared/EnglishMockExamAudio';
import { getRegisteredUnit } from './units/registry';

interface RouteState {
  /** 'atlas' 表示圖像記憶圖鑑；'feynman' 表示星狐小老師費曼特訓室；'mock-exam' 表示期末實戰模擬考；'main' 表示原有五科學習網 */
  view: 'main' | 'atlas' | 'feynman' | 'mock-exam';
  atlasId: string | null;
  feynmanId: string | null;
  mockExamSubject: MockExamSubject | null;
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
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    };
  }
  // 獨立費曼特訓室路由：#/feynman、#/feynman/<lessonId>
  if (parts[0] === 'feynman') {
    return {
      view: 'feynman',
      atlasId: null,
      feynmanId: parts[1] ?? null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    };
  }
  // 獨立期末實戰模擬考路由：#/mock-exam、#/mock-exam/<subject>
  if (parts[0] === 'mock-exam') {
    return {
      view: 'mock-exam',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: isMockExamSubject(parts[1]) ? parts[1] : null,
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
      parts[1] === 'english' ||
      parts[1] === 'mandarin')
  ) {
    return {
      view: 'main',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
      subjectHint: parts[1],
    };
  }
  if (parts[0] === 'unit' && parts[1]) {
    const unitId = parts[1];
    const entry = getRegisteredUnit(unitId);
    if (parts[2] === 'stage' && parts[3]) {
      return {
        view: 'main',
        atlasId: null,
        feynmanId: null,
        mockExamSubject: null,
        unitId,
        stageId: parts[3],
        subjectHint: entry?.manifest.subject,
      };
    }
    return {
      view: 'main',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: null,
      unitId,
      stageId: null,
      subjectHint: entry?.manifest.subject,
    };
  }
  return {
    view: 'main',
    atlasId: null,
    feynmanId: null,
    mockExamSubject: null,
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
  const [feynmanStore, setFeynmanStore] = useState<FeynmanStore>(() => loadFeynmanStore());
  const [mockExamStore, setMockExamStore] = useState<MockExamStore>(() => loadMockExamStore());

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      if (next.subjectHint) {
        setActiveSubject(next.subjectHint);
      }
      setAtlasStore(loadVisualAtlasStore());
      setFeynmanStore(loadFeynmanStore());
      setMockExamStore(loadMockExamStore());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateLobby = useCallback(() => {
    window.location.hash = '/';
    setRoute({
      view: 'main',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    });
  }, []);

  const navigateAtlasHub = useCallback(() => {
    window.location.hash = '/atlas';
    setRoute({
      view: 'atlas',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    });
  }, []);

  const navigateAtlasStage = useCallback((atlasId: VisualAtlasId) => {
    window.location.hash = `/atlas/${atlasId}`;
    setRoute({
      view: 'atlas',
      atlasId,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    });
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

  const navigateFeynmanHub = useCallback(() => {
    window.location.hash = '/feynman';
    setRoute({
      view: 'feynman',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    });
  }, []);

  const navigateFeynmanStage = useCallback((lessonId: FeynmanLessonId) => {
    window.location.hash = `/feynman/${lessonId}`;
    setRoute({
      view: 'feynman',
      atlasId: null,
      feynmanId: lessonId,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    });
  }, []);

  const handleFeynmanTaught = useCallback((lessonId: FeynmanLessonId) => {
    setFeynmanStore((prev) => {
      const next = markFeynmanTaught(prev, lessonId);
      saveFeynmanStore(next);
      return next;
    });
  }, []);

  const handleFeynmanParentStamped = useCallback((lessonId: FeynmanLessonId) => {
    setFeynmanStore((prev) => {
      const next = markFeynmanParentStamped(prev, lessonId);
      saveFeynmanStore(next);
      return next;
    });
  }, []);

  const handleResetFeynmanProgress = useCallback(() => {
    setFeynmanStore(resetFeynmanStore());
  }, []);

  const navigateMockExamHub = useCallback(() => {
    window.location.hash = '/mock-exam';
    setRoute({
      view: 'mock-exam',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
    });
  }, []);

  const navigateMockExamStage = useCallback((subject: MockExamSubject) => {
    window.location.hash = `/mock-exam/${subject}`;
    setRoute({
      view: 'mock-exam',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: subject,
      unitId: null,
      stageId: null,
    });
  }, []);

  const handleMockExamCompleted = useCallback((result: MockExamResult) => {
    setMockExamStore((prev) => {
      const next = recordMockExamResult(prev, result);
      saveMockExamStore(next);
      return next;
    });
  }, []);

  const handleResetMockExamHistory = useCallback(() => {
    setMockExamStore(resetMockExamStore());
  }, []);

  const handleSelectSubject = useCallback((subj: SubjectId) => {
    setActiveSubject(subj);
    window.location.hash = subj === 'math' ? '/' : `/subject/${subj}`;
    setRoute({
      view: 'main',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
      subjectHint: subj,
    });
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
      feynmanId: null,
      mockExamSubject: null,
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
      feynmanId: null,
      mockExamSubject: null,
      unitId,
      stageId,
      subjectHint: entry?.manifest.subject,
    });
  }, []);

  if (route.view === 'mock-exam') {
    if (route.mockExamSubject) {
      const isEnglish = route.mockExamSubject === 'english';
      return (
        <MockExamStage
          key={route.mockExamSubject}
          subject={route.mockExamSubject}
          onBackToHub={navigateMockExamHub}
          onExamCompleted={handleMockExamCompleted}
          onNavigateFeynman={navigateFeynmanStage}
          onNavigateAtlas={navigateAtlasStage}
          onNavigateUnit={navigateUnitHub}
          renderHeaderAudio={isEnglish ? renderEnglishMockExamHeaderAudio : undefined}
          renderAudioSlot={isEnglish ? renderEnglishMockExamSpeakSlot : undefined}
        />
      );
    }

    return (
      <MockExamHub
        store={mockExamStore}
        onBackToLobby={navigateLobby}
        onSelectSubjectExam={navigateMockExamStage}
        onResetHistory={handleResetMockExamHistory}
      />
    );
  }

  if (route.view === 'feynman') {
    const lesson = getFeynmanLessonById(route.feynmanId);
    if (lesson) {
      const isEnglish = lesson.subject === 'english';
      const entry = feynmanStore.lessons[lesson.id];
      return (
        <FeynmanStage
          key={lesson.id}
          lesson={lesson}
          isTaught={entry?.taught === true}
          isParentStamped={entry?.parentStamped === true}
          onBackToHub={navigateFeynmanHub}
          onNextLesson={() => navigateFeynmanStage(getNextFeynmanLessonId(lesson.id))}
          onMarkTaught={handleFeynmanTaught}
          onMarkParentStamped={handleFeynmanParentStamped}
          renderHeaderAudio={isEnglish ? renderEnglishFeynmanHeaderAudio : undefined}
          renderAudioSlot={isEnglish ? renderEnglishFeynmanSpeakSlot : undefined}
        />
      );
    }

    return (
      <FeynmanHub
        store={feynmanStore}
        onBackToLobby={navigateLobby}
        onSelectLesson={navigateFeynmanStage}
        onResetProgress={handleResetFeynmanProgress}
      />
    );
  }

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
      feynmanTaughtCount={getTaughtFeynmanCount(feynmanStore)}
      feynmanTotalCount={FEYNMAN_LESSONS.length}
      onOpenFeynmanLab={navigateFeynmanHub}
      mockExamCompletedCount={getCompletedMockExamSubjectCount(mockExamStore)}
      mockExamTotalSubjects={MOCK_EXAM_SUBJECT_ORDER.length}
      onOpenMockExam={navigateMockExamHub}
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
