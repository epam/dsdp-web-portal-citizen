import React from 'react';
import { FaqBlockData } from 'api/cms';
import { FaqSection } from 'pages/ServiceDescription/components';

export type FaqBlockProps = {
  block: FaqBlockData;
};

export default function FaqBlock({ block }: Readonly<FaqBlockProps>) {
  if (!block.questions?.length) return null;

  return <FaqSection faq={block} landing />;
}
