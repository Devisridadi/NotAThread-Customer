import type { Metadata } from 'next';
import { AddMobileForm, AuthCard, LinkGoogleForm, LoginForm } from '@/modules/identity';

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

/** Only a path on this site may be opened after signing in. */
function safePath(value: string | string[] | undefined): string | null {
  if (typeof value !== 'string' || !value.startsWith('/')) return null;
  const url = new URL(value, 'http://site.invalid');
  return url.host === 'site.invalid' ? `${url.pathname}${url.search}` : null;
}

type Props = { searchParams: Promise<{ step?: string | string[]; next?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { step, next } = await searchParams;

  if (step === 'link-google' || step === 'add-mobile') {
    const { title, description, Form } = STEPS[step];
    return (
      <AuthCard title={title} description={description}>
        <Form />
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Welcome back" description="Use your mobile number and password, or Google." tab="sign-in">
      <LoginForm next={safePath(next)} />
    </AuthCard>
  );
}
