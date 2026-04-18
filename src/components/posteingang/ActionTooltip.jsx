import React from 'react';
import Tooltip from '@/components/shared/Tooltip';

export default function ActionTooltip({ text, children }) {
  return <Tooltip label={text}>{children}</Tooltip>;
}
