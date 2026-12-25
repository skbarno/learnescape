import { TeacherValidationPublicView } from "@/components/teacher/TeacherValidationPublicView";

export const metadata = {
  title: "Teacher Validation Framework | Learnescape",
  description:
    "Structured content validation (Criteria A-J), live-tested application review, immutable issue tracking, and independent re-validation for 2-3 teacher reviewers.",
};

export default function TeacherValidationPage() {
  return <TeacherValidationPublicView />;
}
