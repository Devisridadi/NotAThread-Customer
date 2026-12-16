import { routes } from '@nat/contracts/routes';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyPage, type PolicySection } from '@/shared/ui/policy-page';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What Not a Thread collects, why, who receives it and how long it is kept.',
  alternates: { canonical: routes.privacy() },
};

/*
 * Every statement here describes how the shop actually behaves. When the behaviour changes (what is
 * stored, a new outside service, how long something is kept), change this page and its date.
 */
const SECTIONS: PolicySection[] = [
  {
    title: 'What we collect',
    points: [
      'When you order on WhatsApp, Instagram, by phone or in person, we enter your name, mobile number, delivery address, order and payments ourselves, and your email address if you give it.',
      'We do not ask for or store card numbers or banking passwords.',
      'Custom and bulk orders: what you ask for, your contact number, reference photos, and the messages you and we send about them.',
      'Reviews and review photos you send.',
      'Messages you send through the contact form: your name, email address, mobile number if you give it, and the message.',
      'Security records: a scrambled form of your internet address when you use a form, and a log of important actions on orders.',
    ],
  },
  {
    title: 'Why we use it',
    points: [
      'To make, deliver and support your orders.',
      'To prepare quotations and answer your questions.',
      'To tell you about the progress of an order.',
      'To keep the website safe and to prevent misuse.',
      'To keep the business, accounting and tax records we have to keep.',
      'We do not sell your information, show third-party advertising or use tracking cookies.',
    ],
  },
  {
    title: 'Photos you send',
    points: [
      'Reference photos for custom and bulk orders are private. We do not use them in our own publicity without your permission.',
      'Photos in a review are shown publicly only while that review is approved.',
      'We remove the hidden details a camera adds to a photo, such as the place and time it was taken.',
      'Please send only photos you have the right to share, and ask the people in them first.',
    ],
  },
  {
    title: 'What is shown publicly',
    points: [
      'An approved review shows your first name and initial, your rating, your words and any photos you added to it.',
      'Your orders, requests, addresses and contact details are never shown publicly.',
    ],
  },
  {
    title: 'What stays on your device',
    points: [
      'Your cart is kept in your own browser. It reaches us only when you send it to us on WhatsApp.',
      'A few choices on a page may be remembered by your browser until you close the tab.',
    ],
  },
  {
    title: 'Services that handle information for us',
    points: [
      'Vercel runs the website.',
      'Railway runs our server and database.',
      'Cloudflare stores pictures, receipts and backups.',
      'An email delivery service sends our emails, so it receives your email address and the contents of the email.',
      'These services may store or process information on servers outside India. We may also give information to a delivery service to reach you, or to an authority when the law requires it.',
      'Links to WhatsApp, Instagram and other websites take you to services with their own privacy policies.',
    ],
  },
  {
    title: 'How long we keep it',
    points: [
      'Your name and contact details: until you ask us to remove them.',
      'Orders, payments, refunds and receipts, including the delivery address on them: 8 years, for accounting, tax and legal reasons.',
      'Reference photos of a custom or bulk request: removed 2 years after the request is closed.',
      'Messages sent through the contact form: removed 2 years after you send them.',
      'Backups of our database: up to 12 months. Something we have removed can remain in a backup until that backup is replaced.',
      'Security and activity records are kept as long as the business records they belong to.',
    ],
  },
  {
    title: 'Your choices',
    points: [
      'You can ask us for a copy of your information, to correct it or to remove it. Write to us from the mobile number or email address we have for you.',
      'We remove your details once your orders and refunds are finished. Records we must keep by law stay for the period above.',
      'If you are not satisfied with how we have handled your information, tell us through the Contact page and we will look into it.',
    ],
  },
  {
    title: 'Children',
    points: ['Orders are taken from people aged 18 or over. A younger person may order only through a parent or guardian.'],
  },
  {
    title: 'Changes to this policy',
    points: ['When this policy changes we update this page and the date at the top.'],
  },
];

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy policy"
      updated="16 December 2026"
      intro="Not a Thread makes and sells handmade tufted pieces from Visakhapatnam and Anakapalli, India. This page explains what we know about you when you use the website."
      sections={SECTIONS}
    >
      <p className="mt-9">
        Questions about your information?{' '}
        <Link href={routes.contact()} className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4">
          Contact us
        </Link>
      </p>
    </PolicyPage>
  );
}

// PHASE 2: code replaced by WhatsApp ordering, kept for when accounts and payments return.
// --- was at line 20 ---
//       'Account details: your name, mobile number and email address. Your password is stored only in a scrambled form that we cannot read back.',
//       'If you sign in with Google: your name, your email address and the identifier Google gives your account.',
//       'Delivery addresses you save, with the name and phone number of the person receiving.',
//       'If you order from us on WhatsApp, Instagram, by phone or in person, we enter your name, mobile number, delivery address, order and payments ourselves, and your email address if you give it.',
//       'Your cart, wishlist, orders, receipts, and the payments and refunds we record against them. We do not ask for or store card numbers or banking passwords.',
//       'Custom and bulk requests: what you ask for, your contact number, reference photos, and the messages you and we send about them.',

// --- was at line 28 ---
//       'Security records: when you sign in, the type of browser used and a scrambled form of your internet address, and a log of important actions on accounts and orders.',

// --- was at line 36 ---
//       'To tell you about the progress of an order or request, on the website and by email.',
//       'To keep your account safe and to prevent misuse.',

// --- was at line 45 ---
//       'Reference photos for custom and bulk requests are private: only you and Not a Thread can see them. We do not use them in our own publicity without your permission.',

// --- was at line 61 ---
//       'Before you sign in, your cart is kept in your own browser.',
//       'When you are signed in, cookies keep you signed in and protect the forms you send. They are needed for the website to work.',

// --- was at line 73 ---
//       'Google, only if you choose to sign in with Google.',

// --- was at line 81 ---
//       'Your account details, addresses, wishlist and cart: until you ask us to close your account.',
//       'Orders, payments, refunds and receipts, including the delivery address on them: 8 years, for accounting, tax and legal reasons, even if the account is closed.',

// --- was at line 92 ---
//       'You can see and change your profile and addresses in your account.',
//       'You can ask us for a copy of your information, to correct it, or to close your account and remove your details. Write to us through the Contact page from the email address of your account, or from the mobile number we have for you.',
//       'We close an account once its orders, requests and refunds are finished. Records we must keep by law stay for the period above.',

// --- was at line 100 ---
//     points: ['Accounts are for people aged 18 or over. A younger person may order only through a parent or guardian.'],

// --- was at line 112 ---
//       updated="3 December 2026"
