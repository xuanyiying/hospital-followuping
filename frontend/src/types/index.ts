// ========== 通用 ==========
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ========== 用户 ==========
export interface User {
  id: number;
  username: string;
  realName: string;
  phone?: string;
  email?: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  realName: string;
}

// ========== 患者 ==========
export interface Patient {
  id: number;
  name: string;
  gender?: string;
  birthDate?: string;
  idCard?: string;
  phone?: string;
  address?: string;
  contactName?: string;
  contactPhone?: string;
  contactRelation?: string;
  medicalInsuranceNo?: string;
  remark?: string;
  createdAt: string;
  updatedAt: string;
  tasks?: FollowUpTask[];
  tags?: PatientTag[];
}

export interface PatientCreateRequest {
  name: string;
  gender?: string;
  birthDate?: string;
  idCard?: string;
  phone?: string;
  address?: string;
  contactName?: string;
  contactPhone?: string;
  contactRelation?: string;
  medicalInsuranceNo?: string;
  remark?: string;
}

export type PatientUpdateRequest = Partial<PatientCreateRequest>;

// ========== 随访计划 ==========
export interface FollowUpPlan {
  id: number;
  name: string;
  description?: string;
  planType: string;
  method: string;
  startDate: string;
  endDate: string;
  frequencyDays?: number;
  department?: string;
  disease?: string;
  surgery?: string;
  medication?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  tasks?: FollowUpTask[];
}

export interface FollowUpPlanCreateRequest {
  name: string;
  description?: string;
  planType?: string;
  method?: string;
  startDate: string;
  endDate: string;
  frequencyDays?: number;
  department?: string;
  disease?: string;
  surgery?: string;
  medication?: string;
  status?: string;
}

export type FollowUpPlanUpdateRequest = Partial<FollowUpPlanCreateRequest>;

// ========== 随访任务 ==========
export interface FollowUpTask {
  id: number;
  planId: number;
  patientId: number;
  scheduledDate: string;
  completedDate?: string;
  status: string;
  result?: string;
  notes?: string;
  operator?: string;
  abnormal: boolean;
  abnormalReason?: string;
  createdAt: string;
  updatedAt: string;
  plan?: FollowUpPlan;
  patient?: Patient;
}

export interface FollowUpTaskCreateRequest {
  planId: number;
  patientId: number;
  scheduledDate: string;
}

export interface FollowUpTaskExecuteRequest {
  result: string;
  notes?: string;
  operator?: string;
}

export interface FollowUpTaskAbnormalRequest {
  reason: string;
}

// ========== 调查计划 ==========
export interface SurveyPlan {
  id: number;
  name: string;
  description?: string;
  method: string;
  startDate: string;
  endDate: string;
  department?: string;
  disease?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  tasks?: SurveyTask[];
}

export interface SurveyPlanCreateRequest {
  name: string;
  description?: string;
  method?: string;
  startDate: string;
  endDate: string;
  department?: string;
  disease?: string;
  status?: string;
}

export type SurveyPlanUpdateRequest = Partial<SurveyPlanCreateRequest>;

// ========== 调查任务 ==========
export interface SurveyTask {
  id: number;
  planId: number;
  patientId: number;
  scheduledDate: string;
  completedDate?: string;
  status: string;
  result?: string;
  notes?: string;
  operator?: string;
  abnormal: boolean;
  abnormalReason?: string;
  createdAt: string;
  updatedAt: string;
  plan?: SurveyPlan;
  patient?: Patient;
}

export interface SurveyTaskCreateRequest {
  planId: number;
  patientId: number;
  scheduledDate: string;
}

export interface SurveyTaskExecuteRequest {
  result: string;
  notes?: string;
  operator?: string;
}

// ========== 通话记录 ==========
export interface CallRecord {
  id: number;
  patientId?: number;
  callType: string;
  direction: string;
  phone?: string;
  duration?: number;
  recordingUrl?: string;
  notes?: string;
  operator?: string;
  category?: string;
  createdAt: string;
  patient?: Patient;
}

export interface CallRecordCreateRequest {
  patientId?: number;
  callType: string;
  direction: string;
  phone?: string;
  duration?: number;
  recordingUrl?: string;
  notes?: string;
  operator?: string;
  category?: string;
}

// ========== 知识库 ==========
export interface CallKnowledge {
  id: number;
  title: string;
  content: string;
  category?: string;
  keywords?: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CallKnowledgeCreateRequest {
  title: string;
  content: string;
  category?: string;
  keywords?: string;
  enabled?: boolean;
}

// ========== 患者分组 ==========
export interface PatientGroup {
  id: number;
  name: string;
  description?: string;
  criteria?: string;
  managedBy?: string;
  createdAt: string;
  updatedAt: string;
  members?: PatientGroupMember[];
}

export interface PatientGroupCreateRequest {
  name: string;
  description?: string;
  criteria?: string;
  managedBy?: string;
}

export type PatientGroupUpdateRequest = Partial<PatientGroupCreateRequest>;

export interface PatientGroupMember {
  id: number;
  groupId: number;
  patientId: number;
  patient?: Patient;
}

// ========== 患者标签 ==========
export interface PatientTag {
  id: number;
  patientId: number;
  name: string;
  status: string;
  remark?: string;
  createdAt: string;
}

export interface PatientTagCreateRequest {
  patientId: number;
  name: string;
  status?: string;
  remark?: string;
}

// ========== 健康宣教 ==========
export interface HealthEducation {
  id: number;
  title: string;
  content: string;
  category?: string;
  sendMethod: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  logs?: HealthEducationLog[];
}

export interface HealthEducationCreateRequest {
  title: string;
  content: string;
  category?: string;
  sendMethod?: string;
  status?: string;
}

export type HealthEducationUpdateRequest = Partial<HealthEducationCreateRequest>;

export interface HealthEducationLog {
  id: number;
  educationId: number;
  patientId: number;
  sendMethod: string;
  sendStatus: string;
  sentAt?: string;
  createdAt: string;
  education?: HealthEducation;
  patient?: Patient;
}

// ========== 表单模板 ==========
export interface FormTemplate {
  id: number;
  name: string;
  description?: string;
  formType: string;
  scoringEnabled: boolean;
  totalScore?: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
  questions?: FormQuestion[];
}

export interface FormTemplateCreateRequest {
  name: string;
  description?: string;
  formType?: string;
  scoringEnabled?: boolean;
  totalScore?: number;
  enabled?: boolean;
  questions?: FormQuestionCreateRequest[];
}

export interface FormQuestion {
  id: number;
  templateId: number;
  title: string;
  questionType: string;
  sortOrder?: number;
  required: boolean;
  score?: number;
  defaultValue?: string;
  options?: FormOption[];
}

export interface FormQuestionCreateRequest {
  title: string;
  questionType: string;
  sortOrder?: number;
  required?: boolean;
  score?: number;
  defaultValue?: string;
  options?: FormOptionCreateRequest[];
}

export interface FormOption {
  id: number;
  questionId: number;
  label: string;
  value?: string;
  sortOrder?: number;
  score?: number;
  abnormal: boolean;
  abnormalPrompt?: string;
}

export interface FormOptionCreateRequest {
  label: string;
  value?: string;
  sortOrder?: number;
  score?: number;
  abnormal?: boolean;
  abnormalPrompt?: string;
}

// ========== 病种管理 ==========
export interface Disease {
  id: number;
  name: string;
  department?: string;
  description?: string;
  followUpMethod?: string;
  frequencyDays?: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiseaseCreateRequest {
  name: string;
  department?: string;
  description?: string;
  followUpMethod?: string;
  frequencyDays?: number;
  enabled?: boolean;
}

// ========== 枚举映射 ==========
export const FollowUpStatusMap: Record<string, { color: string; text: string }> = {
  PENDING: { color: 'orange', text: '待随访' },
  IN_PROGRESS: { color: 'blue', text: '随访中' },
  COMPLETED: { color: 'green', text: '已完成' },
  EXPIRED: { color: 'red', text: '已过期' },
  CANCELLED: { color: 'gray', text: '已取消' },
};

export const FollowUpResultMap: Record<string, { color: string; text: string }> = {
  NORMAL: { color: 'green', text: '正常' },
  ABNORMAL: { color: 'red', text: '异常' },
  NO_ANSWER: { color: 'orange', text: '未接通' },
  WRONG_NUMBER: { color: 'gray', text: '号码错误' },
  REFUSED: { color: 'default', text: '拒绝' },
};

export const PlanStatusMap: Record<string, { color: string; text: string }> = {
  DRAFT: { color: 'default', text: '草稿' },
  ACTIVE: { color: 'green', text: '进行中' },
  PAUSED: { color: 'orange', text: '暂停' },
  COMPLETED: { color: 'blue', text: '已完成' },
  ARCHIVED: { color: 'gray', text: '已归档' },
};

export const MethodMap: Record<string, string> = {
  PHONE: '电话',
  SMS: '短信',
  WECHAT: '微信',
  VISIT: '上门',
};

export const DirectionMap: Record<string, { color: string; text: string }> = {
  OUTGOING: { color: 'blue', text: '去电' },
  INCOMING: { color: 'green', text: '来电' },
};

export const CallTypeMap: Record<string, string> = {
  FOLLOW_UP: '随访',
  CONSULTATION: '咨询',
  COMPLAINT: '投诉',
  SATISFACTION: '满意度',
};

export const FormTypeMap: Record<string, string> = {
  FOLLOW_UP: '随访表单',
  SURVEY: '满意度表单',
  ASSESSMENT: '评估表单',
};

export const QuestionTypeMap: Record<string, string> = {
  SINGLE_CHOICE: '单选题',
  MULTI_CHOICE: '多选题',
  TEXT: '文本题',
  NUMBER: '数字题',
  DATE: '日期题',
  SCALE: '量表题',
  DROPDOWN: '下拉题',
  RATING: '评分题',
};

export const SendMethodMap: Record<string, string> = {
  SMS: '短信',
  WECHAT: '微信',
};
