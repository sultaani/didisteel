import { PageHeader, Card, TextInput, Flash, SubmitButton } from '@/components/admin/ui';
import { changePasswordAction } from '../../actions';

export default async function Account({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <PageHeader title="Account" subtitle="Change your administrator password." />
      <Flash {...sp} />
      <Card title="Change password">
        <form action={changePasswordAction} className="max-w-md">
          <TextInput name="current" label="Current password" type="password" required />
          <TextInput name="next" label="New password" type="password" required help="At least 10 characters." />
          <TextInput name="confirm" label="Confirm new password" type="password" required />
          <SubmitButton>Update password</SubmitButton>
        </form>
      </Card>
    </>
  );
}
