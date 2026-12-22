import { redirect } from 'next/navigation';

/** /admin goes straight to the orders page. */
export default function AdminIndexPage() {
  redirect('/admin/orders');
}
