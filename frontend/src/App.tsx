import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import MainLayout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PatientList from './pages/PatientList';
import PatientDetail from './pages/PatientDetail';
import FollowUpPlanList from './pages/FollowUpPlanList';
import FollowUpTaskList from './pages/FollowUpTaskList';
import FollowUpExecute from './pages/FollowUpExecute';
import AbnormalTaskList from './pages/AbnormalTaskList';
import DiseaseManagement from './pages/DiseaseManagement';
import SurveyPlanList from './pages/SurveyPlanList';
import SurveyTaskList from './pages/SurveyTaskList';
import SurveyStatistics from './pages/SurveyStatistics';
import FormTemplateList from './pages/FormTemplateList';
import FormTemplateEdit from './pages/FormTemplateEdit';
import FormTemplatePreview from './pages/FormTemplatePreview';
import CallSystem from './pages/CallSystem';
import PatientGroupList from './pages/PatientGroupList';
import HealthEducationList from './pages/HealthEducationList';
import BatchManagement from './pages/BatchManagement';
import StatisticsPage from './pages/StatisticsPage';
import IntegrationPage from './pages/IntegrationPage';

import { useAuthStore } from './store/authStore';

function App() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard />} />
          <Route path="patients" element={<PatientList />} />
          <Route path="patients/:id" element={<PatientDetail />} />
          <Route path="followup-plans" element={<FollowUpPlanList />} />
          <Route path="followup-tasks" element={<FollowUpTaskList />} />
          <Route path="followup-tasks/:id/execute" element={<FollowUpExecute />} />
          <Route path="abnormal-tasks" element={<AbnormalTaskList />} />
          <Route path="diseases" element={<DiseaseManagement />} />
          <Route path="survey-plans" element={<SurveyPlanList />} />
          <Route path="survey-tasks" element={<SurveyTaskList />} />
          <Route path="survey-statistics" element={<SurveyStatistics />} />
          <Route path="forms" element={<FormTemplateList />} />
          <Route path="forms/new" element={<FormTemplateEdit />} />
          <Route path="forms/:id/edit" element={<FormTemplateEdit />} />
          <Route path="forms/:id/preview" element={<FormTemplatePreview />} />
          <Route path="calls" element={<CallSystem />} />
          <Route path="patient-groups" element={<PatientGroupList />} />
          <Route path="health-education" element={<HealthEducationList />} />
          <Route path="batch-management" element={<BatchManagement />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="integration" element={<IntegrationPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;