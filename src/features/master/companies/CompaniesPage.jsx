import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import { useCompanies, useSetCompanyStatus } from '@/api/masteradmin.hooks';
import { COMPANY_STATUS } from '@/utils/constants';
import { titleCase } from '@/utils/formatters';
import { Page, PageHeader, Pagination, Select, StatusBadge, TD, TH } from '../components/ui';
import { BlockSkeleton, EmptyState, ErrorState, Modal } from '../components/feedback';

const PAGE_SIZE = 10;

const TABS = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Suspended', value: 'SUSPENDED' },
  { label: 'Inactive', value: 'INACTIVE' },
];

const EMPTY_FILTERS = { search: '' };

export default function CompaniesPage() {
  const [tab, setTab] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const debouncedSearch = useDebouncedValue(filters.search);
  const query = useCompanies({
    status: tab,
    search: debouncedSearch,
    page,
    page_size: PAGE_SIZE,
  });
  const setStatus = useSetCompanyStatus();

  const rows = query.data?.data ?? [];
  const meta = query.data?.meta;

  const setFilter = (key) => (e) => {
    setFilters((prev) => ({ ...prev, [key]: e.target.value }));
    setPage(1);
  };
  const hasFilters = Object.values(filters).some(Boolean) || tab;
  const reset = () => {
    setFilters(EMPTY_FILTERS);
    setTab('');
    setPage(1);
  };

  const openStatusModal = (company) => {
    setSelectedCompany(company);
    setStatusModalOpen(true);
  };

  const closeStatusModal = () => {
    setStatusModalOpen(false);
    setSelectedCompany(null);
  };

  const handleStatusChange = async (status, reason) => {
    if (!selectedCompany) return;
    try {
      await setStatus.mutateAsync({ companyId: selectedCompany.id, status, reason });
      closeStatusModal();
    } catch (error) {
      // Error handled by mutation
      console.error('Failed to update company status:', error);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Company Management"
        subtitle="Manage platform companies, view details, and change status."
        action={
          <Button variant="primary">
            <span className="flex items-center gap-2">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Add Company
            </span>
          </Button>
        }
      />

      <div role="group" aria-label="Company status" className="mt-6 flex flex-wrap gap-2">
        {TABS.map(({ label, value }) => {
          const active = tab === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTab(value);
                setPage(1);
              }}
              className={`h-9 rounded-full px-4 text-sm font-medium transition-colors ${
                active
                  ? 'bg-primary text-white'
                  : 'border border-line bg-surface text-ink hover:bg-canvas'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 rounded-card border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input
          label="Search"
          type="search"
          placeholder="Company name or email"
          value={filters.search}
          onChange={setFilter('search')}
        />
        {hasFilters && (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button variant="secondary" onClick={reset}>
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-surface">
        {query.isPending ? (
          <BlockSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState error={query.error} onRetry={() => query.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No companies found" message="Try changing the filters or search term." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px]">
                <thead className="border-b border-line bg-canvas">
                  <tr>
                    <th scope="col" className={TH}>Company</th>
                    <th scope="col" className={TH}>Contact</th>
                    <th scope="col" className={TH}>Status</th>
                    <th scope="col" className={TH}>Timezone</th>
                    <th scope="col" className={TH}>Created</th>
                    <th scope="col" className={`${TH} text-right`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td className={TD}>
                        <p className="font-medium text-ink">{row.name}</p>
                        {row.legal_name && row.legal_name !== row.name && (
                          <p className="text-xs text-ink-soft">{row.legal_name}</p>
                        )}
                      </td>
                      <td className={TD}>
                        <p className="text-sm text-ink">{row.email}</p>
                        {row.phone && <p className="text-xs text-ink-soft">{row.phone}</p>}
                      </td>
                      <td className={TD}>
                        <StatusBadge status={row.status} />
                      </td>
                      <td className={TD}>{row.timezone}</td>
                      <td className={TD}>{formatDate(row.created_at)}</td>
                      <td className={`${TD} text-right`}>
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/master/companies/${row.id}`}
                            className="text-sm font-medium text-primary hover:underline"
                          >
                            View
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openStatusModal(row)}
                          >
                            Status
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Status Change Modal */}
      <Modal
        open={statusModalOpen}
        onClose={closeStatusModal}
        title="Change Company Status"
        description={selectedCompany ? `Update status for ${selectedCompany.name}` : ''}
      >
        <StatusChangeForm
          company={selectedCompany}
          onSubmit={handleStatusChange}
          onClose={closeStatusModal}
          isLoading={setStatus.isPending}
        />
      </Modal>
    </Page>
  );
}

function StatusChangeForm({ company, onSubmit, onClose, isLoading }) {
  const [status, setStatus] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status && reason.trim()) {
      onSubmit(status, reason.trim());
    }
  };

  if (!company) return null;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink">New Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-lg border bg-surface px-3 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary h-10"
          disabled={isLoading}
        >
          <option value="">Select status</option>
          {COMPANY_STATUS.map((s) => (
            <option key={s} value={s} disabled={s === company.status}>
              {titleCase(s)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink">Reason</label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          placeholder="Reason for status change..."
          className="w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft focus:outline-none focus:ring-2 focus:ring-primary"
          disabled={isLoading}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-line">
        <Button type="button" variant="secondary" onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isLoading || !status || !reason.trim()}>
          {isLoading ? 'Updating...' : 'Update Status'}
        </Button>
      </div>
    </form>
  );
}