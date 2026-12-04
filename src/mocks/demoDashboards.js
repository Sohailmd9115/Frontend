export const DEMO_DASHBOARDS = {
  MASTER_ADMIN: {
    title: 'Platform overview',
    stats: [
      { label: 'Registered companies', value: '24' },
      { label: 'Active companies', value: '21' },
      { label: 'Interviews this month', value: '1,284' },
      { label: 'Revenue this month', value: '₹4,82,000' },
    ],
    activity: [
      { text: 'Orbit Labs registered as a new company', time: '2 hours ago' },
      { text: 'Brightpath Hiring was suspended', time: 'Yesterday' },
      { text: '500 credits added to Technova Solutions', time: '2 days ago' },
    ],
  },
  SUPER_ADMIN: {
    title: 'Company dashboard',
    stats: [
      { label: 'Admins', value: '6' },
      { label: 'Candidates', value: '312' },
      { label: 'Interviews completed', value: '148' },
      { label: 'Credits remaining', value: '860' },
    ],
    activity: [
      { text: 'Priya Nair was added as an Admin', time: '3 hours ago' },
      { text: 'Backend engineer results reached 40 candidates', time: 'Yesterday' },
      { text: 'Subscription renews in 12 days', time: '2 days ago' },
    ],
  },
  ADMIN: {
    title: 'Recruitment dashboard',
    stats: [
      { label: 'Open jobs', value: '5' },
      { label: 'Interviews in progress', value: '12' },
      { label: 'Awaiting review', value: '27' },
      { label: 'Qualified this week', value: '9' },
    ],
    activity: [
      { text: 'Daniel Okafor completed an interview', time: '40 minutes ago' },
      { text: 'Bulk upload finished: 58 added, 3 rows had errors', time: 'Yesterday' },
      { text: 'Mei Tanaka was marked as rejected', time: '2 days ago' },
    ],
  },
};