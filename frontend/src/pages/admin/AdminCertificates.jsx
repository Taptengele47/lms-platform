import { useQuery } from '@tanstack/react-query';
import { Award } from 'lucide-react';
import { adminApi } from '../../api/extras.api';

export default function AdminCertificates() {
  const { data: certificates, isLoading } = useQuery({
    queryKey: ['admin-certificates'],
    queryFn: () => adminApi.listAllCertificates().then((r) => r.data.data),
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-ink-900">Certificates</h1>
      <p className="mt-1 text-sm text-ink-500">
        Automatic issuance on course completion isn't built yet (see the
        README roadmap) - this list will populate once that ships.
      </p>

      {isLoading && <p className="mt-6 text-sm text-ink-500">Loading…</p>}

      {!isLoading && certificates?.length === 0 && (
        <div className="mt-6 rounded-xl2 border border-dashed border-chalk-300 p-8 text-center text-sm text-ink-500">
          No certificates issued yet.
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {certificates?.map((cert) => (
          <div key={cert.id} className="flex items-center gap-4 rounded-xl2 border border-chalk-200 bg-white p-5">
            <Award className="h-8 w-8 shrink-0 text-marigold-500" />
            <div>
              <p className="font-medium text-ink-900">{cert.course?.title}</p>
              <p className="text-xs text-ink-500">{cert.user?.firstName} {cert.user?.lastName}</p>
              <p className="font-mono text-xs text-ink-500">{cert.certificateNo}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
