import React from 'react';
import { BaseStorybookFrame, type StorybookTone } from '../../components/StorybookFrame';
import {
  SOCIAL_STORYBOOK_ASSETS,
  type SocialStorybookAssetKey,
} from './socialStorybookAssets';

export type { StorybookTone };

export interface StorybookFrameProps {
  assetKey: SocialStorybookAssetKey;
  alt: string;
  tone?: StorybookTone;
  caption?: string;
  objectPositionClass?: string;
  className?: string;
  testId?: string;
}

/**
 * 社會科 U3／U4 繪本場景相框（委派至共用 BaseStorybookFrame，維持既有介面相容）
 */
export const StorybookFrame: React.FC<StorybookFrameProps> = ({
  assetKey,
  alt,
  tone = 'neutral',
  caption,
  objectPositionClass = 'object-center',
  className = '',
  testId,
}) => (
  <BaseStorybookFrame
    src={SOCIAL_STORYBOOK_ASSETS[assetKey]}
    alt={alt}
    tone={tone}
    caption={caption}
    objectPositionClass={objectPositionClass}
    className={className}
    testId={testId}
    dataAssetKey={assetKey}
  />
);
