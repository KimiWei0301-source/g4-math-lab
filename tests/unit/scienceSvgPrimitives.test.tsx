import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  BasicCircuitBenchSvg,
  MaterialItemSvg,
  MiniDiagramSvg,
  RecycleItemSvg,
  SafetyScenarioSvg,
  StadiumLightingSvg,
} from '../../src/units/science-4a-unit04/components/CircuitVisuals';
import {
  EnergySourceSvg,
  SolarRacerTrackSvg,
} from '../../src/units/science-4a-unit03/components/OpticsVisuals';
import {
  ScienceUnit03HeroSvg,
} from '../../src/units/science-4a-unit03/components/ScienceBadges';
import {
  ScienceUnit04HeroSvg,
} from '../../src/units/science-4a-unit04/components/CircuitBadges';
import {
  GlassBulb3D,
  ScienceCircuitDefs,
} from '../../src/units/science-shared/ScienceSvgPrimitives';
import {
  evaluateBasicCircuit,
  MATERIAL_CATALOG,
  type BasicCircuitConfig,
  type BulbBrightness,
} from '../../src/utils/circuitEngine';

describe('自然 U3 與 U4 精繪動態發光 SVG 元件', () => {
  it('11 種生活材質皆輸出專屬實物 SVG，且鉛筆芯凸顯外露石墨筆尖', () => {
    const { container } = render(
      <div>
        {MATERIAL_CATALOG.map((item) => (
          <MaterialItemSvg key={item.id} materialId={item.id} />
        ))}
      </div>
    );

    expect(MATERIAL_CATALOG.length).toBe(11);
    for (const item of MATERIAL_CATALOG) {
      expect(container.querySelector(`[data-testid="material-icon-${item.id}"]`)).not.toBeNull();
    }
    expect(
      container.querySelector('[data-testid="material-icon-pencil_lead"] [data-material-detail="exposed-graphite-tip"]')
    ).not.toBeNull();
  });

  it('7 種能源項目與 4 種第 5 關設施皆輸出專屬 EnergySourceSvg', () => {
    const ids = [
      'en-solar',
      'en-wind',
      'en-hydro',
      'en-geo',
      'en-coal',
      'en-oil',
      'en-gas',
      'solar',
      'wind',
      'hydro',
      'coal',
    ];
    const { container } = render(
      <div>
        {ids.map((id) => (
          <EnergySourceSvg key={id} energyId={id} />
        ))}
      </div>
    );

    for (const id of ids) {
      expect(container.querySelector(`[data-testid="energy-icon-${id}"]`)).not.toBeNull();
    }
  });

  it('6 種回收物品與 5 種用電安全情境皆輸出專屬插畫 SVG', () => {
    const recIds = ['rec-dry', 'rec-recharge', 'rec-button', 'rec-bottle', 'rec-paper', 'rec-peel'];
    const safeIds = ['safe-wet-hand', 'safe-overload', 'safe-unplug', 'safe-broken-wire', 'safe-socket-cover'];
    const { container } = render(
      <div>
        {recIds.map((id) => (
          <RecycleItemSvg key={id} itemId={id} />
        ))}
        {safeIds.map((id) => (
          <SafetyScenarioSvg key={id} scenarioId={id} />
        ))}
      </div>
    );

    for (const id of recIds) {
      expect(container.querySelector(`[data-testid="recycle-icon-${id}"]`)).not.toBeNull();
    }
    for (const id of safeIds) {
      expect(container.querySelector(`[data-testid="safety-scene-${id}"]`)).not.toBeNull();
    }
  });

  it('GlassBulb3D 正確標示 off / dim / normal / bright / removed 狀態', () => {
    const states: BulbBrightness[] = ['off', 'dim', 'normal', 'bright'];
    const { container } = render(
      <svg>
        <defs>
          <ScienceCircuitDefs prefix="test-bulb" />
        </defs>
        {states.map((b, i) => (
          <GlassBulb3D key={b} prefix="test-bulb" cx={50 + i * 60} cy={60} brightness={b} />
        ))}
        <GlassBulb3D prefix="test-bulb" cx={320} cy={60} brightness="off" removed />
      </svg>
    );

    for (const b of states) {
      expect(container.querySelector(`[data-bulb-brightness="${b}"]`)).not.toBeNull();
    }
    expect(container.querySelector('[data-bulb-brightness="removed"]')).not.toBeNull();
  });

  it('短路時僅於送出後顯示溫和琥珀過熱警告，絕不含紅叉符號且未測試前不暴雷', () => {
    const shortConfig: BasicCircuitConfig = {
      wireA: { batteryEnd: 'positive', bulbEnd: 'direct_other_pole' },
      wireB: { batteryEnd: 'disconnected', bulbEnd: 'disconnected' },
    };
    const shortEval = evaluateBasicCircuit(shortConfig);

    const beforeTest = render(<BasicCircuitBenchSvg config={shortConfig} evalResult={null} />);
    expect(beforeTest.container.querySelector('[data-testid="battery-overheat-warning"]')).toBeNull();
    beforeTest.unmount();

    const afterTest = render(<BasicCircuitBenchSvg config={shortConfig} evalResult={shortEval} />);
    expect(afterTest.container.querySelector('[data-testid="battery-overheat-warning"]')).not.toBeNull();
    expect(afterTest.container.textContent ?? '').not.toMatch(/[❌✖✗]/);
  });

  it('太陽能賽車未發動前動能條維持待機 0 格，不提前暴雷', () => {
    const idleView = render(
      <SolarRacerTrackSvg
        sunDir="top"
        panelTilt="flat"
        shadeRemoved={true}
        shadeLabel="遮陽帆布"
        raceStatus="idle"
        onRemoveShade={() => {}}
      />
    );
    const bar = idleView.container.querySelector('[data-testid="solar-energy-bar"]');
    expect(bar?.getAttribute('data-level')).toBe('0');
  });

  it('同畫面掛載多個 SVG 實例時絕無重複 defs ID，且零 SVG title／tooltip', () => {
    const litConfig: BasicCircuitConfig = {
      wireA: { batteryEnd: 'positive', bulbEnd: 'bottom_tip' },
      wireB: { batteryEnd: 'negative', bulbEnd: 'side_thread' },
    };
    const litEval = evaluateBasicCircuit(litConfig);

    const { container } = render(
      <div>
        <ScienceUnit03HeroSvg />
        <ScienceUnit04HeroSvg />
        <MiniDiagramSvg config={litConfig} revealedEval={litEval} />
        <MiniDiagramSvg config={litConfig} revealedEval={null} />
        <MiniDiagramSvg config={litConfig} revealedEval={litEval} />
        <StadiumLightingSvg batteryWiring="single" bulbWiring="two_series" bulbBrightness={['dim', 'dim']} />
        <StadiumLightingSvg batteryWiring="two_series" bulbWiring="two_parallel" bulbBrightness={['bright', 'bright']} />
      </div>
    );

    const ids = Array.from(container.querySelectorAll('[id]')).map((el) => el.getAttribute('id'));
    const duplicates = ids.filter((id, idx) => id && ids.indexOf(id) !== idx);
    expect(duplicates).toEqual([]);
    expect(container.querySelectorAll('svg title, svg [title], [data-tooltip]').length).toBe(0);
  });
});
