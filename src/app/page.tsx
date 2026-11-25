'use client';

import React from 'react';
import { useAppState } from '@/components/AppContext';
import { OverviewView } from '@/components/views/OverviewView';
import { CampaignsView } from '@/components/views/CampaignsView';
import { FunnelView } from '@/components/views/FunnelView';
import { ExperimentsView } from '@/components/views/ExperimentsView';
import { TasksView } from '@/components/views/TasksView';
import { AnalystView } from '@/components/views/AnalystView';
import { MethodologyView } from '@/components/views/MethodologyView';

export default function Home() {
  const { activeTab } = useAppState();

  switch (activeTab) {
    case 'overview':
      return <OverviewView />;
    case 'campaigns':
      return <CampaignsView />;
    case 'funnel':
      return <FunnelView />;
    case 'experiments':
      return <ExperimentsView />;
    case 'tasks':
      return <TasksView />;
    case 'analyst':
      return <AnalystView />;
    case 'methodology':
      return <MethodologyView />;
    default:
      return <OverviewView />;
  }
}
