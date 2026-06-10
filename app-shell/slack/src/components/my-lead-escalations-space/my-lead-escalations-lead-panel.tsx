import { memo } from 'react';
import { DetailPanel, type LeadDetailData } from '@slack/components/detail-panel/detail-panel';

interface MyLeadEscalationsLeadPanelProps {
  lead: LeadDetailData;
  onClose: () => void;
}

function MyLeadEscalationsLeadPanel({ lead, onClose }: MyLeadEscalationsLeadPanelProps) {
  return <DetailPanel lead={lead} onClose={onClose} />;
}

export default memo(MyLeadEscalationsLeadPanel);
