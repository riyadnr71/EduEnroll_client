import CourseEditor from '../../../../../components/instructor/CourseEditor';
export default async function EditCoursePage({ params }) {
  const { id } = await params;
  return <CourseEditor courseId={id} />;
}
