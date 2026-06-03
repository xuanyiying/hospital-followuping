-- CreateTable
CREATE TABLE "sys_user" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "realName" VARCHAR(50),
    "phone" VARCHAR(20),
    "email" VARCHAR(100),
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sys_user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sys_role" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "description" VARCHAR(100),

    CONSTRAINT "sys_role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "gender" VARCHAR(20),
    "birth_date" TIMESTAMP(3),
    "id_card" VARCHAR(18),
    "phone" VARCHAR(20),
    "address" VARCHAR(200),
    "contact_name" VARCHAR(50),
    "contact_phone" VARCHAR(20),
    "contact_relation" VARCHAR(50),
    "medical_insurance_no" VARCHAR(20),
    "remark" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "followup_plan" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" VARCHAR(500),
    "plan_type" VARCHAR(20) NOT NULL DEFAULT 'REGULAR',
    "method" VARCHAR(20) NOT NULL DEFAULT 'PHONE',
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "frequency_days" INTEGER,
    "department" VARCHAR(50),
    "disease" VARCHAR(50),
    "surgery" VARCHAR(100),
    "medication" VARCHAR(100),
    "status" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "followup_plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "followup_task" (
    "id" SERIAL NOT NULL,
    "plan_id" INTEGER NOT NULL,
    "patient_id" INTEGER NOT NULL,
    "scheduled_date" TIMESTAMP(3) NOT NULL,
    "completed_date" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "result" VARCHAR(20),
    "notes" VARCHAR(2000),
    "operator" VARCHAR(50),
    "abnormal" BOOLEAN NOT NULL DEFAULT false,
    "abnormal_reason" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "followup_task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_template" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" VARCHAR(500),
    "form_type" VARCHAR(20) NOT NULL DEFAULT 'FOLLOW_UP',
    "scoring_enabled" BOOLEAN NOT NULL DEFAULT false,
    "total_score" INTEGER,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "form_template_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_question" (
    "id" SERIAL NOT NULL,
    "template_id" INTEGER NOT NULL,
    "title" VARCHAR(500) NOT NULL,
    "question_type" VARCHAR(20) NOT NULL,
    "sort_order" INTEGER,
    "required" BOOLEAN NOT NULL DEFAULT true,
    "score" INTEGER,
    "default_value" VARCHAR(500),

    CONSTRAINT "form_question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_option" (
    "id" SERIAL NOT NULL,
    "question_id" INTEGER NOT NULL,
    "label" VARCHAR(500) NOT NULL,
    "value" VARCHAR(100),
    "sort_order" INTEGER,
    "score" INTEGER,
    "abnormal" BOOLEAN NOT NULL DEFAULT false,
    "abnormal_prompt" VARCHAR(500),

    CONSTRAINT "form_option_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survey_plan" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" VARCHAR(500),
    "method" VARCHAR(20) NOT NULL DEFAULT 'PHONE',
    "start_date" TIMESTAMP(3) NOT NULL,
    "end_date" TIMESTAMP(3) NOT NULL,
    "department" VARCHAR(50),
    "disease" VARCHAR(50),
    "status" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "survey_plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survey_task" (
    "id" SERIAL NOT NULL,
    "plan_id" INTEGER NOT NULL,
    "patient_id" INTEGER NOT NULL,
    "scheduled_date" TIMESTAMP(3) NOT NULL,
    "completed_date" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "result" VARCHAR(20),
    "notes" VARCHAR(2000),
    "operator" VARCHAR(50),
    "abnormal" BOOLEAN NOT NULL DEFAULT false,
    "abnormal_reason" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "survey_task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "call_record" (
    "id" SERIAL NOT NULL,
    "patient_id" INTEGER,
    "call_type" VARCHAR(20) NOT NULL,
    "direction" VARCHAR(20) NOT NULL,
    "phone" VARCHAR(20),
    "duration" INTEGER,
    "recording_url" VARCHAR(500),
    "notes" VARCHAR(2000),
    "operator" VARCHAR(50),
    "category" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "call_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "call_knowledge" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "content" VARCHAR(2000) NOT NULL,
    "category" VARCHAR(50),
    "keywords" VARCHAR(500),
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "call_knowledge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_group" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "description" VARCHAR(500),
    "criteria" VARCHAR(500),
    "managed_by" VARCHAR(50),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "patient_group_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_group_member" (
    "id" SERIAL NOT NULL,
    "group_id" INTEGER NOT NULL,
    "patient_id" INTEGER NOT NULL,

    CONSTRAINT "patient_group_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_tag" (
    "id" SERIAL NOT NULL,
    "patient_id" INTEGER NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "remark" VARCHAR(500),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patient_tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disease" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "department" VARCHAR(50),
    "description" VARCHAR(500),
    "follow_up_method" VARCHAR(20),
    "frequency_days" INTEGER,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disease_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_education" (
    "id" SERIAL NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "content" VARCHAR(5000) NOT NULL,
    "category" VARCHAR(50),
    "send_method" VARCHAR(20) NOT NULL DEFAULT 'SMS',
    "status" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "health_education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_education_log" (
    "id" SERIAL NOT NULL,
    "education_id" INTEGER NOT NULL,
    "patient_id" INTEGER NOT NULL,
    "send_method" VARCHAR(20) NOT NULL,
    "send_status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "sent_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "health_education_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_RoleToUser" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_RoleToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "sys_user_username_key" ON "sys_user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "sys_role_name_key" ON "sys_role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "patient_id_card_key" ON "patient"("id_card");

-- CreateIndex
CREATE UNIQUE INDEX "patient_group_member_group_id_patient_id_key" ON "patient_group_member"("group_id", "patient_id");

-- CreateIndex
CREATE INDEX "_RoleToUser_B_index" ON "_RoleToUser"("B");

-- AddForeignKey
ALTER TABLE "followup_task" ADD CONSTRAINT "followup_task_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "followup_plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "followup_task" ADD CONSTRAINT "followup_task_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_question" ADD CONSTRAINT "form_question_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "form_template"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_option" ADD CONSTRAINT "form_option_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "form_question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_task" ADD CONSTRAINT "survey_task_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "survey_plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_task" ADD CONSTRAINT "survey_task_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "call_record" ADD CONSTRAINT "call_record_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_group_member" ADD CONSTRAINT "patient_group_member_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "patient_group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_group_member" ADD CONSTRAINT "patient_group_member_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_tag" ADD CONSTRAINT "patient_tag_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_education_log" ADD CONSTRAINT "health_education_log_education_id_fkey" FOREIGN KEY ("education_id") REFERENCES "health_education"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_education_log" ADD CONSTRAINT "health_education_log_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RoleToUser" ADD CONSTRAINT "_RoleToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "sys_role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RoleToUser" ADD CONSTRAINT "_RoleToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "sys_user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
