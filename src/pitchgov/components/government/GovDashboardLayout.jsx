import React, { useState } from 'react';
import GovSidebar from './GovSidebar';
import GovTopbar from './GovTopbar';
import GovOverviewSection from './sections/GovOverviewSection';
import GovChallengesSection from './sections/GovChallengesSection';
import GovAIMatchCenterpiece from './sections/GovAIMatchCenterpiece';
import GovApplicationsSection from './sections/GovApplicationsSection';
import GovFundedProjectsSection from './sections/GovFundedProjectsSection';
import GovImpactSection from './sections/GovImpactSection';
import GovFinalSection from './sections/GovFinalSection';
import OpportunityModal from '../ui/OpportunityModal';
import GovSubmissionReviewModal from './GovSubmissionReviewModal';
import NotificationDrawer from '../ui/NotificationDrawer';
import { recommendedOpportunities, notificationsList as defaultNotifications } from '../../data/startupData';

export default function GovDashboardLayout({
  govtProfile,
  submissions = [],
  notifications: storeNotifications,
  onSwitchToStartupView,
  onLogout,
}) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedEval, setSelectedEval] = useState(null);
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState([]);

  const activeNotifications = (storeNotifications || defaultNotifications).map((n) =>
    readIds.includes(n.id) ? { ...n, read: true } : n
  );
  const unreadCount = activeNotifications.filter((n) => !n.read).length;

  // Keep modal reactive when status updates inside the store
  const activeSubmission = submissions.find((s) => s.id === selectedSubmissionId) || null;

  const handleMarkAllRead = () => {
    setReadIds(activeNotifications.map((n) => n.id));
  };

  const handleSelectFullEvaluation = () => {
    setSelectedEval(recommendedOpportunities[0]);
  };

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  const scrollToSection = (selector) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className={`app-container ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Government Navigation Sidebar */}
      <GovSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebarCollapse={toggleSidebarCollapse}
        onSwitchToStartupView={onSwitchToStartupView}
        onOpenNotifications={() => setIsNotifOpen(true)}
        govtProfile={govtProfile}
        applicationsCount={submissions.length}
        unreadCount={unreadCount}
        onNavigateSection={scrollToSection}
        onLogout={onLogout}
      />

      {/* Main Page Layout Wrapper */}
      <div className="main-wrapper">
        <main className="content-area">
          {/* Top Bar Header */}
          <GovTopbar
            onToggleMobileMenu={() => setIsMobileOpen(!isMobileOpen)}
            onOpenNotifications={() => setIsNotifOpen(true)}
            unreadCount={unreadCount}
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebarCollapse={toggleSidebarCollapse}
            govtProfile={govtProfile}
          />

          {/* Vertical Scroll Storytelling Command Center */}
          <div className="dashboard-scroll-flow">
            {/* SECTION 01: GOVERNMENT OVERVIEW */}
            <GovOverviewSection />

            <hr className="section-divider" />

            {/* SECTION 02: ACTIVE GOVERNMENT CHALLENGES */}
            <GovChallengesSection onSelectChallenge={() => setSelectedEval(recommendedOpportunities[0])} />

            <hr className="section-divider" />

            {/* SECTION 03: MAGNIFICENT AI MATCHING CENTERPIECE */}
            <GovAIMatchCenterpiece onSelectFullEvaluation={handleSelectFullEvaluation} />

            <hr className="section-divider" />

            {/* SECTION 04: APPLICATIONS REVIEW QUEUE */}
            <GovApplicationsSection
              submissions={submissions}
              onReviewApplication={(sub) => setSelectedSubmissionId(sub.id)}
            />

            <hr className="section-divider" />

            {/* SECTION 05: FUNDED PROJECTS & MILESTONES */}
            <GovFundedProjectsSection />

            <hr className="section-divider" />

            {/* SECTION 06: IMPACT & ANALYTICS */}
            <GovImpactSection />

            <hr className="section-divider" />

            {/* FINAL INSTITUTIONAL STATEMENT */}
            <GovFinalSection onSwitchToStartupView={onSwitchToStartupView} />
          </div>
        </main>
      </div>

      {/* Interactive Overlays */}
      {selectedEval && (
        <OpportunityModal
          opportunity={selectedEval}
          onClose={() => setSelectedEval(null)}
        />
      )}

      {activeSubmission && (
        <GovSubmissionReviewModal
          submission={activeSubmission}
          onClose={() => setSelectedSubmissionId(null)}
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
