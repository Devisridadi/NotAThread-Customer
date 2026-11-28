import type { Metadata } from 'next';
import { AddMobileForm, AuthCard, getAuthPanel, LinkGoogleForm, LoginForm } from '@/modules/identity';

export const metadata: Metadata = { title: 'Sign in' };

/**
 * `?step=` shows the two screens a Google sign-in can lead to. Once the API exists, the Google
 * callback sends the customer to them.
 */
const STEPS = {
  'link-google': {
    title: 'Link your Google account',
    description: 'An account with this email already exists. Enter its password to link Google to it.',
    Form: LinkGoogleForm,
  },
  'add-mobile': {
    title: 'Add your mobile number',
    description: 'We need it before your first order.',
    Form: AddMobileForm,
  },
};

const SIGN_IN = { title: 'Sign in', description: 'Use your mobile number and password, or Google.', Form: LoginForm };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ step?: string | string[] }> }) {
  const [panel, { step }] = await Promise.all([getAuthPanel(), searchParams]);
  const { title, description, Form } = step === 'link-google' || step === 'add-mobile' ? STEPS[step] : SIGN_IN;

  return (
    <AuthCard title={title} description={description} panel={panel}>
      <Form />
    </AuthCard>
  );
}
