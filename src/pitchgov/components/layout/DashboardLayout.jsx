import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import MetricStrip from '../sections/MetricStrip';
import OpportunitySection from '../sections/OpportunitySection';
import IdeaSubmissionSection from '../sections/IdeaSubmissionSection';
import AIMatchingSection from '../sections/AIMatchingSection';
import ApplicationTimelineSection from '../sections/ApplicationTimelineSection';
import ActiveProjectSection from '../sections/ActiveProjectSection';
import QuickActionsSection from '../sections/QuickActionsSection';
import FinalCTASection from '../sections/FinalCTASection';
import OpportunityModal from '../ui/OpportunityModal';
import NotificationDrawer from '../ui/NotificationDrawer';
import { recommendedOpportunities, notificationsList as defaultNotifications } from '../../data/startupData';

export default function DashboardLayout({
  activeStartup,
  submissions = [],
  notifications: storeNotifications,
  onSwitchToGovernment,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState([]);

  const activeNotifications = (storeNotifications || defaultNotifications).map((n) =>
    readIds.includes(n.id) ? { ...n, read: true } : n
  );
  const unreadCount = activeNotifications.filter((n) => !n.read).length;

  const startupSubmissions = submissions.filter(
    (s) => s.startupId === activeStartup?.id || (!s.isUserSubmitted && activeStartup?.id === 'startup-ecotech-demo')
  );

  const handleMarkAllRead = () => {
    setReadIds(activeNotifications.map((n) => n.id));
  };

  const handleSelectOpportunity = (opp) => {
    setSelectedOpportunity(opp);
  };

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  const scrollToSection = (selector) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleActionClick = (action) => {
    if (action.id === 'action-1') {
      scrollToSection('.opportunity-section');
    } else if (action.id === 'action-3') {
      scrollToSection('#submit-idea-section');
    } else {
      setSelectedOpportunity(recommendedOpportunities[0]);
    }
  };

  return (
    <div className={`app-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Fixed Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        unreadCount={unreadCount}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebarCollapse={toggleSidebarCollapse}
        onOpenNotifications={() => setIsNotifOpen(true)}
        activeStartup={activeStartup}
        applicationsCount={startupSubmissions.length || 2}
        onNavigateSection={scrollToSection}
        onLogout={onLogout}
      />

      {/* Main Page Layout Wrapper */}
      <div className="main-wrapper">
        <main className="content-area">
          {/* Top Bar Header */}
          <Topbar
            onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)}
            onOpenNotifications={() => setIsNotifOpen(true)}
            unreadCount={unreadCount}
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebarCollapse={toggleSidebarCollapse}
            activeStartup={activeStartup}
          />

          {/* Vertical Scroll-Driven Storytelling Experience */}
          <div className="dashboard-scroll-flow">
            {/* SECTION 01: INTRODUCTION & HORIZONTAL METRIC SYSTEM */}
            <MetricStrip />

            <hr className="section-divider" />

            {/* SECTION 02: SUBMIT IDEA (PDF + PITCHING VIDEO TO GOVERNMENT) */}
            <IdeaSubmissionSection
              activeStartup={activeStartup}
              onSwitchToGovernment={onSwitchToGovernment}
            />

            <hr className="section-divider" />

            {/* SECTION 03: RECOMMENDED OPPORTUNITIES */}
            <OpportunitySection onSelectOpportunity={handleSelectOpportunity} />

            <hr className="section-divider" />

            {/* SECTION 04: DEEP AI MATCHING SHOWCASE */}
            <AIMatchingSection />

            <hr className="section-divider" />

            {/* SECTION 05: APPLICATION TIMELINE */}
            <ApplicationTimelineSection
              submissions={startupSubmissions}
              onSelectApplication={() => handleSelectOpportunity(recommendedOpportunities[0])}
            />

            <hr className="section-divider" />

            {/* SECTION 06: ACTIVE PROJECT & DEPLOYMENT KPI IMPACT */}
            <ActiveProjectSection />

            <hr className="section-divider" />

            {/* SECTION 07: QUICK ACTIONS */}
            <QuickActionsSection onActionClick={handleActionClick} />

            <hr className="section-divider" />

            {/* FINAL EDITORIAL CTA */}
            <FinalCTASection
              onExploreClick={() => scrollToSection('.opportunity-section')}
              onViewMatchesClick={() => scrollToSection('.ai-matching-section')}
            />
          </div>
        </main>
      </div>

      {/* Interactive Overlays */}
      {selectedOpportunity && (
        <OpportunityModal
          opportunity={selectedOpportunity}
          onClose={() => setSelectedOpportunity(null)}
        />
      )}

      {isNotifOpen && (
        <NotificationDrawer
          notifications={activeNotifications}
          onClose={() => setIsNotifOpen(false)}
          onMarkAllRead={handleMarkAllRead}
        />
      )}
    </div>
  );
}
