// app/dashboard/page.js
import DashboardHeader from '../../components/DashboardHeader';
import DigestsList from '../../components/DigestsList';

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader />
      <DigestsList />
    </>
  );
}
