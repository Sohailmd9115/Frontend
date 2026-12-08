import Button from '@/components/ui/Button';
import { useInvoice } from '@/api/super-admin.hooks';
import { formatCurrency, formatDateTime } from '@/utils/formatters';
import { DetailList, Modal } from '../components/ui';
import { QueryBoundary } from '../components/feedback';

export default function InvoiceModal({ invoiceId, onClose }) {
  const query = useInvoice(invoiceId);

  return (
    <Modal open={Boolean(invoiceId)} onClose={onClose} title="Invoice">
      <QueryBoundary query={query}>
        {(invoice) => (
          <>
            <DetailList
              items={[
                { label: 'Invoice number', value: invoice.invoice_number },
                { label: 'Amount', value: formatCurrency(invoice.amount, invoice.currency) },
                { label: 'Issued', value: formatDateTime(invoice.issued_at) },
                { label: 'Payment ID', value: `#${invoice.payment_id}` },
                { label: 'Company ID', value: invoice.company_id },
                { label: 'Invoice ID', value: invoice.id },
                { label: 'Created', value: formatDateTime(invoice.created_at) },
              ]}
            />
            <div className="mt-5 flex justify-end">
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
            </div>
          </>
        )}
      </QueryBoundary>
    </Modal>
  );
}