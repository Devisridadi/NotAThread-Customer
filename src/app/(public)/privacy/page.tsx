import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyPage, type PolicySection } from '@/shared/ui/policy-page';

export const metadata: Metadata = {
  title: 'Privacy policy',
  alternates: { canonical: routes.privacy() },
  robots: { index: false },
};

/* DRAFT built from the product plan (PRD 5, 8.5 and 12). The owner must approve it before launch. */
const SECTIONS: PolicySection[] = [
  {
    title: 'What we collect',
    points: [
      'Your name, mobile number and email address.',
      'Delivery addresses you save.',
      'Your orders, cart and wishlist.',
      'Custom and bulk requests, including the details and reference photos you send.',
      'Reviews and review photos you submit.',
      'Messages you send through the contact form.',
      'If you sign in with Google, the name and email address Google shares with us.',
    ],
  },
  {
    title: 'Why we use it',
    points: [
      'To make, deliver and support your orders.',
      'To prepare quotations and answer your questions.',
      'To tell you about the progress of an order or request.',
      'To keep the business records an order needs.',
    ],
  },
  {
    title: 'What stays on your device',
    points: [
      'Before you sign in, your cart is kept in your own browser.',
      'When you are signed in, a cookie keeps you signed in.',
    ],
  },
  {
    title: 'Who can see it',
    points: ['Your orders and requests are private to your account and to Not a Thread.'],
    undecided: [
      'Which delivery, email, hosting and sign-in services receive your information, and what each one receives.',
    ],
  },
  {
    title: 'How long we keep it',
    points: ['Deleting an account is not available on the website yet.'],
    undecided: ['How long records are kept, and how you can ask for your information to be corrected or removed.'],
  },
];

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy policy" sections={SECTIONS}>
      <p className="mt-9">
        Questions about your information?{' '}
        <Link href={routes.contact()} className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">
          Contact us
        </Link>
      </p>
    </PolicyPage>
  );
}
