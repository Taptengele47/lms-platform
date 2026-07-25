import { useQuery } from '@tanstack/react-query';
import { Award, Download } from 'lucide-react';
import { certificatesApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

export default function Certificates() {
  const { data: certificates, isLoading } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: () => certificatesApi.mine().then((r) => r.data.data),
  });

  const download = async (cert) => {
    const res = await certificatesApi.downloadPdf(cert.id);
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cert.certificateNo}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Certificates</h1>

      {isLoading && <p className="mt-6 text-sm text-ink-500">Loading…</p>}

      {!isLoading && certificates?.length === 0 && (
        <div className="mt-6 rounded-xl2 border border-dashed border-chalk-300 p-8 text-center text-sm text-ink-500">
          Complete a course to earn your first certificate - it's issued
          automatically the moment your progress hits 100%.
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {certificates?.map((cert) => (
          <div key={cert.id} className="flex items-center gap-4 rounded-xl2 border border-chalk-200 bg-white p-5">
            <Award className="h-8 w-8 shrink-0 text-marigold-500" />
            <div className="flex-1">
              <p className="font-medium text-ink-900">{cert.course.title}</p>
              <p className="font-mono text-xs text-ink-500">
                {cert.certificateNo} &middot; {new Date(cert.issuedAt).toLocaleDateString()}
              </p>
            </div>
            <Button variant="secondary" onClick={() => download(cert)}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
