/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AIAgentPage from './pages/AIAgentPage';
import agentdatabaseTsx from './pages/AgentDatabase.tsx';

import agentonboardingTsx from './pages/AgentOnboarding.tsx';
import Analytics from './pages/Analytics';
import Billing from './pages/Billing';
import ComingSoon from './pages/ComingSoon';
import Dashboard from './pages/Dashboard';
import Disputes from './pages/Disputes';
import EmailDesign from './pages/EmailDesign';


import Inbox from './pages/Inbox';
import Posteingang from './pages/Posteingang';
import InboxNew from './pages/InboxNew';
import Integrations from './pages/Integrations';
import Logs from './pages/Logs';
import OnboardingFragebogen from './pages/OnboardingFragebogen';
import OutlookSetup from './pages/OutlookSetup';
import Profile from './pages/Profile';
import Referral from './pages/Referral';
import Retouren from './pages/Retouren';
import RetourenAnmeldung from './pages/RetourenAnmeldung';
import ReturnDetail from './pages/ReturnDetail';
import Returns from './pages/Returns';
import ReturnsAnalytics from './pages/ReturnsAnalytics';
import ReturnsEmailTemplates from './pages/ReturnsEmailTemplates';
import ReturnsLastChance from './pages/ReturnsLastChance';
import ReturnsPortal from './pages/ReturnsPortal';
import ReturnsPortalDashboard from './pages/ReturnsPortalDashboard';
import ReturnsPortalEditor from './pages/ReturnsPortalEditor';
import ReturnsRules from './pages/ReturnsRules';
import returnsrulesTsx from './pages/ReturnsRules.tsx';
import ReturnsSettings from './pages/ReturnsSettings';
import ReturnsSettingsCustomerFields from './pages/ReturnsSettingsCustomerFields';
import ReturnsSettingsInstructions from './pages/ReturnsSettingsInstructions';
import ReturnsSettingsLanguage from './pages/ReturnsSettingsLanguage';
import ReturnsSettingsOptions from './pages/ReturnsSettingsOptions';
import ReturnsSettingsPartialRefund from './pages/ReturnsSettingsPartialRefund';
import ReturnsSettingsRestrictions from './pages/ReturnsSettingsRestrictions';
import ReturnsSettingsStrategy from './pages/ReturnsSettingsStrategy';
import ReturnsSheet from './pages/ReturnsSheet';
import ReturnsShipping from './pages/ReturnsShipping';
import SOPEditor from './pages/SOPEditor';
import Settings from './pages/Settings';
import Team from './pages/Team';
import TenantIsolationCheck from './pages/TenantIsolationCheck';
import TestPreview from './pages/TestPreview';
import Register from './pages/Register';
import Help from './pages/Help';
import Notifications from './pages/Notifications';
import Comments from './pages/Comments';
import CommentsAutoHide from './pages/CommentsAutoHide';
import CommentsAutoReply from './pages/CommentsAutoReply';
import CommentsKI from './pages/CommentsKI';
import CommentsTemplates from './pages/CommentsTemplates';
import CommentsAccounts from './pages/CommentsAccounts';
import CommentsSettings from './pages/CommentsSettings';
import LiveChat from './pages/LiveChat';
import Supplier from './pages/Supplier';
import SLAPriority from './pages/SLAPriority';
import __Layout from './Layout.jsx';


export const PAGES = {
    "SLAPriority": SLAPriority,
    "AIAgentPage": AIAgentPage,
    "AgentDatabase.tsx": agentdatabaseTsx,

    "AgentOnboarding.tsx": agentonboardingTsx,
    "Analytics": Analytics,
    "Billing": Billing,
    "ComingSoon": ComingSoon,
    "Dashboard": Dashboard,
    "Disputes": Disputes,
    "EmailDesign": EmailDesign,


    "Inbox": Inbox,
    "Posteingang": Posteingang,
    "InboxNew": InboxNew,
    "Integrations": Integrations,
    "Logs": Logs,
    "OnboardingFragebogen": OnboardingFragebogen,
    "OutlookSetup": OutlookSetup,
    "Profile": Profile,
    "Referral": Referral,
    "Retouren": Retouren,
    "RetourenAnmeldung": RetourenAnmeldung,
    "ReturnDetail": ReturnDetail,
    "Returns": Returns,
    "ReturnsAnalytics": ReturnsAnalytics,
    "ReturnsEmailTemplates": ReturnsEmailTemplates,
    "ReturnsLastChance": ReturnsLastChance,
    "ReturnsPortal": ReturnsPortal,
    "ReturnsPortalDashboard": ReturnsPortalDashboard,
    "ReturnsPortalEditor": ReturnsPortalEditor,
    "ReturnsRules": ReturnsRules,
    "ReturnsRules.tsx": returnsrulesTsx,
    "ReturnsSettings": ReturnsSettings,
    "ReturnsSettingsCustomerFields": ReturnsSettingsCustomerFields,
    "ReturnsSettingsInstructions": ReturnsSettingsInstructions,
    "ReturnsSettingsLanguage": ReturnsSettingsLanguage,
    "ReturnsSettingsOptions": ReturnsSettingsOptions,
    "ReturnsSettingsPartialRefund": ReturnsSettingsPartialRefund,
    "ReturnsSettingsRestrictions": ReturnsSettingsRestrictions,
    "ReturnsSettingsStrategy": ReturnsSettingsStrategy,
    "ReturnsSheet": ReturnsSheet,
    "ReturnsShipping": ReturnsShipping,
    "SOPEditor": SOPEditor,
    "Settings": Settings,
    "Team": Team,
    "TenantIsolationCheck": TenantIsolationCheck,
    "TestPreview": TestPreview,
    "Register": Register,
    "Comments": Comments,
    "CommentsAutoHide": CommentsAutoHide,
    "CommentsAutoReply": CommentsAutoReply,
    "CommentsKI": CommentsKI,
    "CommentsTemplates": CommentsTemplates,
    "CommentsAccounts": CommentsAccounts,
    "CommentsSettings": CommentsSettings,
    "LiveChat": LiveChat,
    "Supplier": Supplier,
    "Integrations": Integrations,
    "Help": Help,
    "Notifications": Notifications,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};