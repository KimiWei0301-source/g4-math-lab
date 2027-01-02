import React, { useCallback, useEffect, useState } from 'react';
import {
  getAtlasCatalogBySemester,
  getAtlasSemesterId,
  getMasteredAtlasCount,
  getNextVisualAtlasId,
  getVisualAtlasById,
  loadVisualAtlasStore,
  markVisualAtlasMastered,
  resetVisualAtlasStore,
  saveVisualAtlasStore,
  VisualAtlasHub,
  VisualAtlasStage,
  type VisualAtlasId,
  type VisualAtlasStore,
} from './components/atlas';
import {
  FeynmanHub,
  FeynmanStage,
  getFeynmanLessonById,
  getFeynmanLessonsBySemester,
  getFeynmanLessonSemesterId,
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
  getMockExamSubjectSpec,
  getMockExamSubjectSpecsBySemester,
  isMockExamSubject,
  loadMockExamStore,
  MockExamHub,
  MockExamStage,
  recordMockExamResult,
  resetMockExamStore,
  saveMockExamStore,
  type MockExamResult,
  type MockExamStore,
  type MockExamSubject,
} from './components/mock-exam';
import { PROGRESS_SYNC_UPDATED_EVENT } from './core/progressSync';
import {
  DEFAULT_SEMESTER_ID,
  loadActiveSemesterId,
  saveActiveSemesterId,
  type SemesterId,
} from './core/semesterPacks';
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
import { getUnitSemesterId } from './units/manifests';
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
  /** 直連具體資源網址（單元／圖鑑／費曼／模擬考）時自動推導所屬學期 ID */
  semesterHint?: SemesterId;
}

function parseHashRoute(hash: string): RouteState {
  const cleaned = hash.replace(/^#\/?/, '');
  const parts = cleaned.split('/').filter(Boolean);
  // 獨立圖鑑路由：#/atlas、#/atlas/<atlasId>
  if (parts[0] === 'atlas') {
    const atlasId = parts[1] ?? null;
    const atlas = getVisualAtlasById(atlasId);
    return {
      view: 'atlas',
      atlasId,
      feynmanId: null,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
      semesterHint: atlas ? getAtlasSemesterId(atlas.id) : undefined,
    };
  }
  // 獨立費曼特訓室路由：#/feynman、#/feynman/<lessonId>
  if (parts[0] === 'feynman') {
    const feynmanId = parts[1] ?? null;
    const lesson = getFeynmanLessonById(feynmanId);
    return {
      view: 'feynman',
      atlasId: null,
      feynmanId,
      mockExamSubject: null,
      unitId: null,
      stageId: null,
      semesterHint: lesson ? getFeynmanLessonSemesterId(lesson.id) : undefined,
    };
  }
  // 獨立期末實戰模擬考路由：#/mock-exam、#/mock-exam/<subject>
  if (parts[0] === 'mock-exam') {
    const subject = isMockExamSubject(parts[1]) ? parts[1] : null;
    const spec = subject ? getMockExamSubjectSpec(subject) : undefined;
    return {
      view: 'mock-exam',
      atlasId: null,
      feynmanId: null,
      mockExamSubject: subject,
      unitId: null,
      stageId: null,
      semesterHint: spec ? (spec.semesterId ?? DEFAULT_SEMESTER_ID) : undefined,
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
    const semesterHint = entry ? getUnitSemesterId(unitId) : undefined;
    if (parts[2] === 'stage' && parts[3]) {
      return {
        view: 'main',
        atlasId: null,
        feynmanId: null,
        mockExamSubject: null,
        unitId,
        stageId: parts[3],
        subjectHint: entry?.manifest.subject,
        semesterHint,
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
      semesterHint,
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

function resolveInitialSemesterId(): SemesterId {
  const initialRoute = parseHashRoute(window.location.hash);
  if (initialRoute.semesterHint) {
    return initialRoute.semesterHint;
  }
  return loadActiveSemesterId();
}

export interface AppContentProps {
  activeSemesterId?: SemesterId;
  onSelectSemester?: (semesterId: SemesterId) => void;
}

export const AppContent: React.FC<AppContentProps> = ({
  activeSemesterId: controlledSemesterId,
  onSelectSemester: controlledOnSelectSemester,
}) => {
  const [internalSemesterId, setInternalSemesterId] = useState<SemesterId>(() =>
    resolveInitialSemesterId()
  );
  const activeSemesterId = controlledSemesterId ?? internalSemesterId;

  const syncSemesterId = useCallback(
    (nextSemester: SemesterId, persist: boolean = true) => {
      if (controlledOnSelectSemester) {
        controlledOnSelectSemester(nextSemester);
      } else {
        setInternalSemesterId(nextSemester);
        if (persist) {
          saveActiveSemesterId(nextSemester);
        }
      }
    },
    [controlledOnSelectSemester]
  );

  const [route, setRoute] = useState<RouteState>(() => parseHashRoute(window.location.hash));
  const [activeSubject, setActiveSubject] = useState<SubjectId>(
    () => parseHashRoute(window.location.hash).subjectHint ?? 'math'
  );
  const [atlasStore, setAtlasStore] = useState<VisualAtlasStore>(() =>
    loadVisualAtlasStore(undefined, activeSemesterId)
  );
  const [feynmanStore, setFeynmanStore] = useState<FeynmanStore>(() =>
    loadFeynmanStore(undefined, activeSemesterId)
  );
  const [mockExamStore, setMockExamStore] = useState<MockExamStore>(() =>
    loadMockExamStore(undefined, activeSemesterId)
  );

  useEffect(() => {
    const reloadStores = () => {
      setAtlasStore(loadVisualAtlasStore(undefined, activeSemesterId));
      setFeynmanStore(loadFeynmanStore(undefined, activeSemesterId));
      setMockExamStore(loadMockExamStore(undefined, activeSemesterId));
    };
    reloadStores();
    window.addEventListener(PROGRESS_SYNC_UPDATED_EVENT, reloadStores);
    return () => window.removeEventListener(PROGRESS_SYNC_UPDATED_EVENT, reloadStores);
  }, [activeSemesterId]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      if (next.subjectHint) {
        setActiveSubject(next.subjectHint);
      }
      const targetSemester = next.semesterHint ?? activeSemesterId;
      if (next.semesterHint && next.semesterHint !== activeSemesterId) {
        syncSemesterId(next.semesterHint, true);
      }
      setAtlasStore(loadVisualAtlasStore(undefined, targetSemester));
      setFeynmanStore(loadFeynmanStore(undefined, targetSemester));
      setMockExamStore(loadMockExamStore(undefined, targetSemester));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [activeSemesterId, syncSemesterId]);

  const handleSelectSemester = useCallback(
    (nextSemester: SemesterId) => {
      syncSemesterId(nextSemester, true);
      if (nextSemester === 'g4s2') {
        setActiveSubject('math');
      }
      if (window.location.hash !== '#/' && window.location.hash !== '') {
        window.location.hash = '/';
      }
      setRoute((prev) =>
        prev.view === 'main' && prev.unitId === null && prev.stageId === null
          ? prev
          : {
              view: 'main',
              atlasId: null,
              feynmanId: null,
              mockExamSubject: null,
              unitId: null,
              stageId: null,
            }
      );
    },
    [syncSemesterId]
  );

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

  const navigateAtlasStage = useCallback(
    (atlasId: VisualAtlasId) => {
      const targetSem = getAtlasSemesterId(atlasId);
      if (targetSem !== activeSemesterId) {
        syncSemesterId(targetSem, true);
      }
      window.location.hash = `/atlas/${atlasId}`;
      setRoute({
        view: 'atlas',
        atlasId,
        feynmanId: null,
        mockExamSubject: null,
        unitId: null,
        stageId: null,
        semesterHint: targetSem,
      });
    },
    [activeSemesterId, syncSemesterId]
  );

  const handleAtlasMastered = useCallback(
    (atlasId: VisualAtlasId, attempts: number) => {
      setAtlasStore((prev) => {
        const next = markVisualAtlasMastered(prev, atlasId, attempts);
        saveVisualAtlasStore(next, undefined, activeSemesterId);
        return next;
      });
    },
    [activeSemesterId]
  );

  const handleResetAtlasProgress = useCallback(() => {
    setAtlasStore(resetVisualAtlasStore(undefined, activeSemesterId));
  }, [activeSemesterId]);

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

  const navigateFeynmanStage = useCallback(
    (lessonId: FeynmanLessonId) => {
      const targetSem = getFeynmanLessonSemesterId(lessonId);
      if (targetSem !== activeSemesterId) {
        syncSemesterId(targetSem, true);
      }
      window.location.hash = `/feynman/${lessonId}`;
      setRoute({
        view: 'feynman',
        atlasId: null,
        feynmanId: lessonId,
        mockExamSubject: null,
        unitId: null,
        stageId: null,
        semesterHint: targetSem,
      });
    },
    [activeSemesterId, syncSemesterId]
  );

  const handleFeynmanTaught = useCallback(
    (lessonId: FeynmanLessonId) => {
      const targetSem = getFeynmanLessonSemesterId(lessonId);
      setFeynmanStore((prev) => {
        const next = markFeynmanTaught(prev, lessonId);
        saveFeynmanStore(next, undefined, targetSem);
        return next;
      });
    },
    []
  );

  const handleFeynmanParentStamped = useCallback(
    (lessonId: FeynmanLessonId) => {
      const targetSem = getFeynmanLessonSemesterId(lessonId);
      setFeynmanStore((prev) => {
        const next = markFeynmanParentStamped(prev, lessonId);
        saveFeynmanStore(next, undefined, targetSem);
        return next;
      });
    },
    []
  );

  const handleResetFeynmanProgress = useCallback(() => {
    setFeynmanStore(resetFeynmanStore(undefined, activeSemesterId));
  }, [activeSemesterId]);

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

  const handleMockExamCompleted = useCallback(
    (result: MockExamResult) => {
      setMockExamStore((prev) => {
        const next = recordMockExamResult(prev, result);
        saveMockExamStore(next, undefined, activeSemesterId);
        return next;
      });
    },
    [activeSemesterId]
  );

  const handleResetMockExamHistory = useCallback(() => {
    setMockExamStore(resetMockExamStore(undefined, activeSemesterId));
  }, [activeSemesterId]);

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

  const navigateUnitHub = useCallback(
    (unitId: string) => {
      const entry = getRegisteredUnit(unitId);
      if (entry) {
        setActiveSubject(entry.manifest.subject);
        const targetSem = getUnitSemesterId(unitId);
        if (targetSem !== activeSemesterId) {
          syncSemesterId(targetSem, true);
        }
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
        semesterHint: entry ? getUnitSemesterId(unitId) : undefined,
      });
    },
    [activeSemesterId, syncSemesterId]
  );

  const navigateStage = useCallback(
    (unitId: string, stageId: string) => {
      const entry = getRegisteredUnit(unitId);
      if (entry) {
        setActiveSubject(entry.manifest.subject);
        const targetSem = getUnitSemesterId(unitId);
        if (targetSem !== activeSemesterId) {
          syncSemesterId(targetSem, true);
        }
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
        semesterHint: entry ? getUnitSemesterId(unitId) : undefined,
      });
    },
    [activeSemesterId, syncSemesterId]
  );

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
          onNextLesson={() =>
            navigateFeynmanStage(getNextFeynmanLessonId(lesson.id, activeSemesterId))
          }
          onMarkTaught={handleFeynmanTaught}
          onMarkParentStamped={handleFeynmanParentStamped}
          renderHeaderAudio={isEnglish ? renderEnglishFeynmanHeaderAudio : undefined}
          renderAudioSlot={isEnglish ? renderEnglishFeynmanSpeakSlot : undefined}
        />
      );
    }

    return (
      <FeynmanHub
        key={activeSemesterId}
        semesterId={activeSemesterId}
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
          onNextAtlas={() =>
            navigateAtlasStage(getNextVisualAtlasId(atlas.id, activeSemesterId))
          }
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

  const atlasTotalCount = getAtlasCatalogBySemester(activeSemesterId).length;
  const feynmanTotalCount = getFeynmanLessonsBySemester(activeSemesterId).length;
  const mockExamTotalSubjects = getMockExamSubjectSpecsBySemester(activeSemesterId).length;

  return (
    <HomePage
      activeUnitId={route.unitId}
      activeSubject={activeSubject}
      activeSemesterId={activeSemesterId}
      onSelectSemester={handleSelectSemester}
      onSelectSubject={handleSelectSubject}
      onBackToLobby={navigateLobby}
      onSelectUnit={navigateUnitHub}
      onSelectStage={navigateStage}
      atlasMasteredCount={getMasteredAtlasCount(atlasStore, activeSemesterId)}
      atlasTotalCount={atlasTotalCount}
      onOpenVisualAtlas={atlasTotalCount > 0 ? navigateAtlasHub : undefined}
      feynmanTaughtCount={getTaughtFeynmanCount(feynmanStore, activeSemesterId)}
      feynmanTotalCount={feynmanTotalCount}
      onOpenFeynmanLab={feynmanTotalCount > 0 ? navigateFeynmanHub : undefined}
      mockExamCompletedCount={getCompletedMockExamSubjectCount(mockExamStore, activeSemesterId)}
      mockExamTotalSubjects={mockExamTotalSubjects}
      onOpenMockExam={mockExamTotalSubjects > 0 ? navigateMockExamHub : undefined}
    />
  );
};

export const App: React.FC = () => {
  const [activeSemesterId, setActiveSemesterId] = useState<SemesterId>(() => {
    const initialRoute = parseHashRoute(window.location.hash);
    const stored = loadActiveSemesterId();
    if (initialRoute.semesterHint && initialRoute.semesterHint !== stored) {
      saveActiveSemesterId(initialRoute.semesterHint);
      return initialRoute.semesterHint;
    }
    return initialRoute.semesterHint ?? stored;
  });

  const handleSelectSemester = useCallback((nextSemester: SemesterId) => {
    setActiveSemesterId(nextSemester);
    saveActiveSemesterId(nextSemester);
  }, []);

  useEffect(() => {
    const handleSyncUpdated = () => {
      const nextSem = loadActiveSemesterId();
      setActiveSemesterId((prev) => (prev === nextSem ? prev : nextSem));
    };
    window.addEventListener(PROGRESS_SYNC_UPDATED_EVENT, handleSyncUpdated);
    return () => window.removeEventListener(PROGRESS_SYNC_UPDATED_EVENT, handleSyncUpdated);
  }, []);

  return (
    <ProgressProvider semesterId={activeSemesterId}>
      <AppContent
        activeSemesterId={activeSemesterId}
        onSelectSemester={handleSelectSemester}
      />
    </ProgressProvider>
  );
};

export default App;
