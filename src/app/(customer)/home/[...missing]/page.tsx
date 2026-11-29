import { notFound } from 'next/navigation';

/** An unknown address under /home shows "not found" inside the customer pages. */
export default function MissingCustomerPage() {
  notFound();
}
