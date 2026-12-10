import React from 'react';
import { BaseStorybookFrame, type StorybookTone } from '../../components/StorybookFrame';
import {
  ENGLISH_STORYBOOK_ASSETS,
  type EnglishStorybookAssetKey,
} from './englishStorybookAssets';

export interface EnglishStorybookFrameProps {
  assetKey: EnglishStorybookAssetKey;
  alt: string;
  tone?: StorybookTone;
  caption?: string;
  objectPositionClass?: string;
  className?: string;
  testId?: string;
}

/**
 * 英語科 U3／U4 繪本場景相框（委派至共用 BaseStorybookFrame，零 tooltip、零自動語音）
 */
export const EnglishStorybookFrame: React.FC<EnglishStorybookFrameProps> = ({
  assetKey,
  alt,
  tone = 'neutral',
  caption,
  objectPositionClass = 'object-center',
  className = '',
  testId,
}) => (
  <BaseStorybookFrame
    src={ENGLISH_STORYBOOK_ASSETS[assetKey]}
    alt={alt}
    tone={tone}
    caption={caption}
    objectPositionClass={objectPositionClass}
    className={className}
    testId={testId}
    dataAssetKey={assetKey}
  />
);
