import DashboardHeader from '../../../../components/DashboardHeader';
import EditDigestForm from '../../../../components/EditDigestForm';

export default async function EditDigestPage({ params }) {
  const { id } = await params;

  return (
    <>
      <DashboardHeader />
      <EditDigestForm digestId={id} />
    </>
  );
}
