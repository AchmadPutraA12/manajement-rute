import { Head } from '@inertiajs/react';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFoundPage({
    status = 404,
    message = 'Halaman yang Anda cari tidak ditemukan.',
}: {
    status?: number;
    message?: string;
}) {
    return (
        <>
            <Head title="404 - Halaman Tidak Ditemukan" />

            <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.16),_transparent_42%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)] px-6 py-16">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:48px_48px]" />

                <div className="relative z-10 w-full max-w-3xl rounded-[2rem] border border-white/70 bg-white/90 p-8 shadow-2xl shadow-blue-100 backdrop-blur md:p-12">
                    <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
                        <div className="max-w-xl space-y-5">
                            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
                                <Compass className="size-4" />
                                Error {status}
                            </div>

                            <div className="space-y-3">
                                <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
                                    Halaman Tidak Ditemukan
                                </h1>
                                <p className="text-base leading-7 text-slate-600 md:text-lg">{message}</p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Button
                                    type="button"
                                    className="rounded-xl bg-blue-600 px-6 text-white hover:bg-blue-700"
                                    onClick={() => window.history.back()}
                                >
                                    <ArrowLeft className="mr-2 size-4" />
                                    Kembali
                                </Button>
                            </div>
                        </div>

                        <div className="flex items-center justify-center">
                            <div className="flex size-40 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-sky-400 text-6xl font-bold text-white shadow-lg shadow-blue-200 md:size-48 md:text-7xl">
                                404
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
