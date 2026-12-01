import type { Metadata } from 'next';
import { getCurrentUser, PasswordForm, ProfileForm } from '@/modules/identity';
import { PageHeader } from '@/shared/ui/page-header';

export const metadata: Metadata = { title: 'Profile' };

export default async function ProfilePage() {
  const user = await getCurrentUser();

  return (
    <>
      <PageHeader title="Profile" description="Your name, contact details and password." />
      <div className="grid items-start gap-6 @5xl:grid-cols-2">
        <ProfileForm user={user} />
        <PasswordForm hasPassword={user.hasPassword} />
      </div>
    </>
  );
}
